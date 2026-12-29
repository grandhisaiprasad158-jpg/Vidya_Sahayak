import { useMemo, useState } from 'react';
import {
  Search,
  CheckCircle2,
  XCircle,
  ExternalLink,
  FileText,
  X,
  CheckSquare,
  ListOrdered,
} from 'lucide-react';
import { INDIAN_STATES } from '../data/scholarships';
import type { ScholarshipScheme, StudentProfile } from '../types';
import { evaluateEligibility, formatINR, formatShortDate } from '../utils/eligibility';

interface DiscoverViewProps {
  schemes: ScholarshipScheme[];
  profile: StudentProfile;
  selectedScheme: ScholarshipScheme | null;
  onSelectScheme: (scheme: ScholarshipScheme | null) => void;
  onStartApplication: (scheme: ScholarshipScheme) => void;
}

const CATEGORIES = [
  'All',
  'State Welfare',
  'Merit',
  'Hostel & Living',
  'Girl Child',
  'Minority',
] as const;

export function DiscoverView({
  schemes,
  profile,
  selectedScheme,
  onSelectScheme,
  onStartApplication,
}: DiscoverViewProps) {
  const [search, setSearch] = useState('');
  const [stateFilter, setStateFilter] = useState<string>('All States');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [eligibleOnly, setEligibleOnly] = useState(false);

  const evaluated = useMemo(
    () => schemes.map((scheme) => evaluateEligibility(scheme, profile)),
    [schemes, profile]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return evaluated.filter(({ scheme, eligible }) => {
      if (eligibleOnly && !eligible) return false;
      if (stateFilter !== 'All States' && scheme.state !== stateFilter && scheme.state !== 'All India') {
        return false;
      }
      if (categoryFilter !== 'All' && scheme.categoryType !== categoryFilter) {
        return false;
      }
      if (q) {
        const haystack = `${scheme.title} ${scheme.provider} ${scheme.state} ${scheme.portalName} ${scheme.benefitSummary}`.toLowerCase();
        return haystack.includes(q);
      }
      return true;
    });
  }, [evaluated, search, stateFilter, categoryFilter, eligibleOnly]);

  const activeEligibility = selectedScheme
    ? evaluateEligibility(selectedScheme, profile)
    : null;

  return (
    <div className="space-y-8 pb-16">
      <div className="space-y-2 border-b border-parchment-line pb-6">
        <p className="text-xs font-medium text-gold-royal">
          Pan-India Scholarship Archive · Matched for {profile.fullName}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-emerald-royal">
          Discover State &amp; Central Scholarships
        </h1>
        <p className="text-sm text-ink-muted max-w-2xl leading-relaxed">
          Filter across Indian states, income ceilings, and categories. Open any scholarship to view
          the required documents checklist, step-by-step official portal guide, and auto-filled form.
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="space-y-4 bg-white border border-parchment-line rounded-xl p-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search scheme, state, or portal (e.g. Vidya Deevena, NSP)"
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-parchment/50 border border-parchment-line rounded-lg text-ink placeholder:text-ink-muted/70 royal-focus"
            />
          </div>

          <div className="md:col-span-4">
            <select
              aria-label="Filter by state"
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-parchment/50 border border-parchment-line rounded-lg text-ink royal-focus"
            >
              <option value="All States">All Indian States + Central</option>
              <option value="All India">Central / All India Only</option>
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>
                  {st} (+ Central schemes)
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 flex items-center justify-between md:justify-end gap-3">
            <button
              type="button"
              onClick={() => setEligibleOnly((prev) => !prev)}
              className={`px-4 py-2.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap royal-focus ${
                eligibleOnly
                  ? 'bg-emerald-royal text-parchment border-emerald-royal'
                  : 'bg-parchment/60 text-emerald-royal border-parchment-line hover:bg-parchment-deep'
              }`}
            >
              {eligibleOnly ? 'Showing Eligible Only' : 'Eligible For Me Only'}
            </button>
          </div>
        </div>

        {/* Category segmented controls (interactive buttons) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 royal-focus ${
                categoryFilter === cat
                  ? 'bg-emerald-royal text-parchment'
                  : 'bg-parchment-deep/70 text-ink-muted hover:text-emerald-royal hover:bg-parchment-deep'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-ink-muted">
        <span className="tabular-nums">
          Showing {filtered.length} of {schemes.length} schemes
        </span>
        <button
          type="button"
          onClick={() => {
            setSearch('');
            setStateFilter('All States');
            setCategoryFilter('All');
            setEligibleOnly(false);
          }}
          className="text-gold-royal font-medium hover:underline"
        >
          Reset filters
        </button>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-parchment-line rounded-xl p-10 text-center space-y-2">
          <h3 className="font-display text-xl text-emerald-royal">No matching scholarships</h3>
          <p className="text-sm text-ink-muted">
            Try switching to “All Indian States” or turning off the Eligible Only filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map(({ scheme, eligible, reasons }) => (
            <article
              key={scheme.id}
              className="flex flex-col justify-between bg-white border border-parchment-line rounded-xl p-6 hover:border-gold-royal/60 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <p className="text-xs text-ink-muted">
                    {scheme.state} · {scheme.categoryType} · {scheme.educationLevels.join(', ')}
                  </p>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                      eligible ? 'text-emerald-royal' : 'text-ink-muted'
                    }`}
                  >
                    {eligible ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-mid" />
                        Eligible
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5 text-gold-royal" />
                        Not Matched
                      </>
                    )}
                  </span>
                </div>

                <h2 className="font-display text-xl font-semibold text-emerald-royal leading-snug">
                  {scheme.title}
                </h2>
                <p className="text-xs text-ink-muted">{scheme.provider}</p>
                <p className="text-sm text-ink leading-relaxed">{scheme.benefitSummary}</p>

                <p className="text-xs text-ink-muted pt-1">
                  Income cap{' '}
                  <span className="font-mono tabular-nums text-ink">
                    {formatINR(scheme.maxAnnualIncome)}
                  </span>{' '}
                  · Min <span className="font-mono tabular-nums text-ink">{scheme.minPercentage}%</span>{' '}
                  · Due <span className="tabular-nums text-ink">{formatShortDate(scheme.deadline)}</span>
                </p>

                {!eligible && (
                  <p className="text-xs text-gold-royal leading-relaxed pt-1">
                    Note: {reasons[0]}
                  </p>
                )}
              </div>

              <div className="pt-5 mt-5 border-t border-parchment-line flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="block text-[11px] text-ink-muted">Annual Value</span>
                  <span className="font-mono text-lg font-semibold text-emerald-royal tabular-nums">
                    {formatINR(scheme.annualAmount)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectScheme(scheme)}
                    className="px-4 py-2 text-xs font-medium text-emerald-royal border border-parchment-line rounded-lg hover:bg-parchment-deep transition-colors whitespace-nowrap royal-focus"
                  >
                    Docs &amp; Guide
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartApplication(scheme)}
                    className="px-4 py-2 text-xs font-semibold bg-emerald-royal text-parchment rounded-lg hover:bg-emerald-mid transition-colors whitespace-nowrap royal-focus"
                  >
                    Auto-fill Form
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Scheme Detail Modal / Guide Drawer */}
      {selectedScheme && activeEligibility && (
        <div
          className="fixed inset-0 z-50 bg-emerald-deep/65 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="scheme-detail-title"
          onClick={() => onSelectScheme(null)}
        >
          <div
            className="bg-parchment border border-parchment-line rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-parchment-line pb-5">
              <div className="space-y-1.5">
                <p className="text-xs text-gold-royal font-medium">
                  {selectedScheme.state} · {selectedScheme.portalName} · Deadline{' '}
                  {formatShortDate(selectedScheme.deadline)}
                </p>
                <h2
                  id="scheme-detail-title"
                  className="font-display text-2xl sm:text-3xl font-semibold text-emerald-royal leading-tight"
                >
                  {selectedScheme.title}
                </h2>
                <p className="text-xs text-ink-muted">{selectedScheme.provider}</p>
              </div>
              <button
                type="button"
                aria-label="Close guide"
                onClick={() => onSelectScheme(null)}
                className="p-2 rounded-lg text-ink-muted hover:bg-parchment-deep hover:text-emerald-royal royal-focus shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-parchment-line pb-5">
              <div>
                <p className="text-xs text-ink-muted">Annual Benefit</p>
                <p className="font-mono text-xl font-semibold text-emerald-royal tabular-nums">
                  {formatINR(selectedScheme.annualAmount)}
                </p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">Eligibility Check</p>
                <p className="text-sm font-semibold text-emerald-royal inline-flex items-center gap-1.5 mt-0.5">
                  {activeEligibility.eligible ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-mid" /> Eligible
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-gold-royal" /> Check criteria
                    </>
                  )}
                </p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">Income Ceiling</p>
                <p className="font-mono text-sm font-semibold text-ink tabular-nums mt-1">
                  {formatINR(selectedScheme.maxAnnualIncome)}
                </p>
              </div>
            </div>

            <p className="text-sm text-ink leading-relaxed">{selectedScheme.overview}</p>

            {/* Required Documents */}
            <div className="space-y-3">
              <h3 className="font-display text-lg font-semibold text-emerald-royal flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-gold-royal" />
                Required Documents Checklist
              </h3>
              <ul className="space-y-2 bg-white border border-parchment-line rounded-xl p-5">
                {selectedScheme.requiredDocuments.map((docItem) => (
                  <li key={docItem} className="text-sm text-ink flex items-start gap-2.5">
                    <span className="text-gold-royal font-mono text-xs mt-1">•</span>
                    <span>{docItem}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Step-by-Step Portal Guide */}
            <div className="space-y-3">
              <h3 className="font-display text-lg font-semibold text-emerald-royal flex items-center gap-2">
                <ListOrdered className="w-4 h-4 text-gold-royal" />
                Step-by-Step Portal Guide ({selectedScheme.portalName})
              </h3>
              <ol className="space-y-3">
                {selectedScheme.portalSteps.map((step) => (
                  <li
                    key={step.stepNumber}
                    className="flex gap-4 bg-white border border-parchment-line rounded-xl p-4"
                  >
                    <span className="font-mono text-sm font-semibold text-gold-royal tabular-nums shrink-0">
                      0{step.stepNumber}.
                    </span>
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-emerald-royal">{step.title}</p>
                      <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                        {step.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-parchment-line">
              <a
                href={selectedScheme.portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-royal hover:text-gold-royal transition-colors"
              >
                Visit official portal
                <ExternalLink className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => {
                  const target = selectedScheme;
                  onSelectScheme(null);
                  onStartApplication(target);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-emerald-royal text-parchment rounded-lg hover:bg-emerald-mid transition-colors royal-focus"
              >
                <FileText className="w-4 h-4" />
                Auto-fill In-App Form
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
