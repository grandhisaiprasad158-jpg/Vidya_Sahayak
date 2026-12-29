import { CheckCircle2, RotateCcw, XCircle, FileText } from 'lucide-react';
import { DEMO_STUDENT_PROFILE, INDIAN_STATES } from '../data/scholarships';
import type {
  EducationLevel,
  ScholarshipScheme,
  SocialCategory,
  StudentProfile,
} from '../types';
import { evaluateAllScholarships, formatINR } from '../utils/eligibility';

interface CalculatorViewProps {
  profile: StudentProfile;
  schemes: ScholarshipScheme[];
  onChangeProfile: (next: StudentProfile) => void;
  onSaveProfile: () => void;
  onStartApplication: (scheme: ScholarshipScheme) => void;
}

const SOCIAL_CATEGORIES: SocialCategory[] = ['General', 'OBC', 'SC', 'ST', 'EWS', 'Minority'];
const EDU_LEVELS: EducationLevel[] = ['Class 11-12', 'Diploma', 'UG', 'PG'];

export function CalculatorView({
  profile,
  schemes,
  onChangeProfile,
  onSaveProfile,
  onStartApplication,
}: CalculatorViewProps) {
  const { results, eligibleResults, totalAnnualMoney } = evaluateAllScholarships(schemes, profile);
  const ineligibleResults = results.filter((r) => !r.eligible);

  const update = <K extends keyof StudentProfile>(key: K, value: StudentProfile[K]) => {
    onChangeProfile({ ...profile, [key]: value });
  };

  return (
    <div className="space-y-8 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-parchment-line pb-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-gold-royal">
            Eligibility &amp; Annual Funding Estimator
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-emerald-royal">
            Total Annual Money Calculator
          </h1>
          <p className="text-sm text-ink-muted max-w-2xl leading-relaxed">
            Seeded with demo profile {DEMO_STUDENT_PROFILE.fullName} (Andhra Pradesh, OBC, B.Tech
            2nd year, 84%, {formatINR(DEMO_STUDENT_PROFILE.annualIncome)} income). Adjust any field
            to recalculate your total annual grant immediately.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onChangeProfile({ ...DEMO_STUDENT_PROFILE })}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium border border-parchment-line bg-white text-ink rounded-lg hover:bg-parchment-deep transition-colors whitespace-nowrap royal-focus"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo
          </button>
          <button
            type="button"
            onClick={onSaveProfile}
            className="px-4 py-2.5 text-xs font-semibold bg-emerald-royal text-parchment rounded-lg hover:bg-emerald-mid transition-colors whitespace-nowrap royal-focus"
          >
            Save to Profile
          </button>
        </div>
      </div>

      {/* Two-zone calculator layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Input Controls */}
        <section className="lg:col-span-5 bg-white border border-parchment-line rounded-2xl p-6 space-y-5">
          <h2 className="font-display text-xl font-semibold text-emerald-royal">
            Student Profile Parameters
          </h2>

          <div className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink-muted">Student Name</span>
              <input
                type="text"
                value={profile.fullName}
                onChange={(e) => update('fullName', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-parchment/50 border border-parchment-line rounded-lg text-ink royal-focus"
              />
            </label>

            <div className="grid grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-ink-muted">Domicile State</span>
                <select
                  value={profile.state}
                  onChange={(e) => update('state', e.target.value)}
                  className="w-full px-3 py-2.5 text-sm bg-parchment/50 border border-parchment-line rounded-lg text-ink royal-focus"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-ink-muted">Category</span>
                <select
                  value={profile.category}
                  onChange={(e) => update('category', e.target.value as SocialCategory)}
                  className="w-full px-3 py-2.5 text-sm bg-parchment/50 border border-parchment-line rounded-lg text-ink royal-focus"
                >
                  {SOCIAL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-ink-muted">Education Level</span>
                <select
                  value={profile.educationLevel}
                  onChange={(e) => update('educationLevel', e.target.value as EducationLevel)}
                  className="w-full px-3 py-2.5 text-sm bg-parchment/50 border border-parchment-line rounded-lg text-ink royal-focus"
                >
                  {EDU_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-ink-muted">Gender</span>
                <select
                  value={profile.gender}
                  onChange={(e) =>
                    update('gender', e.target.value as StudentProfile['gender'])
                  }
                  className="w-full px-3 py-2.5 text-sm bg-parchment/50 border border-parchment-line rounded-lg text-ink royal-focus"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </label>
            </div>

            <label className="block space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-ink-muted">Annual Family Income</span>
                <span className="font-mono font-semibold text-emerald-royal tabular-nums">
                  {formatINR(profile.annualIncome)}
                </span>
              </div>
              <input
                type="range"
                min={50000}
                max={900000}
                step={10000}
                value={profile.annualIncome}
                onChange={(e) => update('annualIncome', Number(e.target.value))}
                className="w-full accent-emerald-royal"
              />
              <div className="flex justify-between text-[11px] text-ink-muted tabular-nums">
                <span>₹50,000</span>
                <span>₹4,50,000</span>
                <span>₹9,00,000</span>
              </div>
            </label>

            <label className="block space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-ink-muted">Previous Exam Percentage</span>
                <span className="font-mono font-semibold text-emerald-royal tabular-nums">
                  {profile.percentage}%
                </span>
              </div>
              <input
                type="range"
                min={40}
                max={100}
                step={1}
                value={profile.percentage}
                onChange={(e) => update('percentage', Number(e.target.value))}
                className="w-full accent-emerald-royal"
              />
              <div className="flex justify-between text-[11px] text-ink-muted tabular-nums">
                <span>40%</span>
                <span>70%</span>
                <span>100%</span>
              </div>
            </label>

            <div className="flex items-center justify-between pt-2 border-t border-parchment-line">
              <label className="inline-flex items-center gap-2.5 text-sm text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile.hostelResident}
                  onChange={(e) => update('hostelResident', e.target.checked)}
                  className="w-4 h-4 accent-emerald-royal"
                />
                Staying in hostel / paying guest
              </label>
            </div>
          </div>
        </section>

        {/* Right: Results Stage */}
        <section className="lg:col-span-7 space-y-6">
          <div className="bg-emerald-royal text-parchment rounded-2xl p-7 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-gold-bright">
                Total Estimated Annual Benefit
              </p>
              <p className="font-display text-4xl sm:text-5xl font-semibold text-parchment tabular-nums">
                {formatINR(totalAnnualMoney)}
              </p>
              <p className="text-xs text-parchment/80">
                {eligibleResults.length} eligible scheme{eligibleResults.length === 1 ? '' : 's'} for{' '}
                {profile.state} · {profile.category} · {profile.educationLevel}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs text-parchment/75">4-Year Degree Projection</p>
              <p className="font-mono text-2xl font-semibold text-gold-bright tabular-nums">
                {formatINR(totalAnnualMoney * 4)}
              </p>
            </div>
          </div>

          {/* Eligible Breakdown */}
          <div className="space-y-3">
            <h3 className="font-display text-xl font-semibold text-emerald-royal">
              Matched Scholarships ({eligibleResults.length})
            </h3>
            {eligibleResults.length === 0 ? (
              <div className="bg-white border border-parchment-line rounded-xl p-6 text-sm text-ink-muted">
                No scholarships matched this exact combination. Try lowering family income or
                checking another state.
              </div>
            ) : (
              <div className="bg-white border border-parchment-line rounded-xl divide-y divide-parchment-line">
                {eligibleResults.map(({ scheme, estimatedAmount }) => (
                  <div
                    key={scheme.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <p className="text-xs text-emerald-mid font-medium inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Eligible · {scheme.state} · {scheme.categoryType}
                      </p>
                      <h4 className="font-semibold text-emerald-royal text-sm sm:text-base">
                        {scheme.title}
                      </h4>
                      <p className="text-xs text-ink-muted">{scheme.benefitSummary}</p>
                    </div>
                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                      <span className="font-mono text-lg font-semibold text-emerald-royal tabular-nums">
                        {formatINR(estimatedAmount)}/yr
                      </span>
                      <button
                        type="button"
                        onClick={() => onStartApplication(scheme)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-royal hover:text-emerald-royal transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        Auto-fill
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Non-matching reasons */}
          {ineligibleResults.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-display text-lg font-semibold text-ink-muted">
                Other Schemes ({ineligibleResults.length})
              </h3>
              <div className="bg-parchment-deep/55 border border-parchment-line rounded-xl divide-y divide-parchment-line">
                {ineligibleResults.slice(0, 6).map(({ scheme, reasons }) => (
                  <div key={scheme.id} className="p-4 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-ink">{scheme.title}</p>
                      <p className="text-xs text-ink-muted inline-flex items-start gap-1.5">
                        <XCircle className="w-3.5 h-3.5 text-gold-royal shrink-0 mt-0.5" />
                        <span>{reasons.join(' · ')}</span>
                      </p>
                    </div>
                    <span className="font-mono text-xs text-ink-muted tabular-nums shrink-0">
                      {formatINR(scheme.annualAmount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
