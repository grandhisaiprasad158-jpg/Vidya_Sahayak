import { ArrowRight, BookOpen, Calculator, Mic, FileText, Bell } from 'lucide-react';
import {
  COURTYARD_IMAGE,
  HERO_IMAGE,
  LEDGER_IMAGE,
  VOICE_STAGE_IMAGE,
} from '../data/scholarships';
import type {
  ApplicationRecord,
  EligibilityResult,
  NavSection,
  ScholarshipScheme,
  StudentProfile,
} from '../types';
import { formatINR, formatShortDate } from '../utils/eligibility';

interface HomeViewProps {
  profile: StudentProfile;
  eligibleResults: EligibilityResult[];
  totalAnnualMoney: number;
  applications: ApplicationRecord[];
  unreadAlertsCount: number;
  isSignedIn: boolean;
  onNavigate: (section: NavSection) => void;
  onInspectScheme: (scheme: ScholarshipScheme) => void;
  onStartApplication: (scheme: ScholarshipScheme) => void;
}

export function HomeView({
  profile,
  eligibleResults,
  totalAnnualMoney,
  applications,
  unreadAlertsCount,
  isSignedIn,
  onNavigate,
  onInspectScheme,
  onStartApplication,
}: HomeViewProps) {
  const submittedCount = applications.filter((a) => a.status === 'submitted').length;
  const draftCount = applications.filter((a) => a.status === 'draft').length;

  return (
    <div className="space-y-12 pb-16">
      {/* Grand Emerald Architectural Hero */}
      <section className="relative overflow-hidden rounded-2xl bg-emerald-deep text-parchment min-h-[420px] lg:min-h-[460px] flex items-end">
        <img
          src={HERO_IMAGE}
          alt="Royal Indian university hall with emerald stone arches and golden light"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-emerald-deep/95 via-emerald-deep/65 to-emerald-deep/25"
        />
        <div className="relative z-10 w-full p-6 sm:p-10 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8 space-y-4">
            <p className="text-xs sm:text-sm font-medium text-gold-bright tracking-wide">
              {isSignedIn ? 'Cloud-Synced Profile' : 'Live Demo Mode'} · {profile.state} · {profile.category} · {profile.courseName}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.08] tracking-tight text-parchment max-w-2xl">
              Every rupee your education deserves, spoken in your language.
            </h1>
            <p className="text-sm sm:text-base text-parchment/85 max-w-xl leading-relaxed">
              Welcome, {profile.fullName}. Based on your {profile.percentage}% academic score and{' '}
              <span className="tabular-nums">{formatINR(profile.annualIncome)}</span> family income,
              we matched your profile against state and central Indian scholarship portals.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('voice')}
                className="inline-flex items-center gap-2 px-5 py-3 bg-gold-bright text-emerald-deep font-semibold text-sm rounded-lg hover:bg-gold-tint transition-colors whitespace-nowrap shrink-0 royal-focus"
              >
                <Mic className="w-4 h-4" />
                Open Voice AI Stage
              </button>
              <button
                type="button"
                onClick={() => onNavigate('discover')}
                className="inline-flex items-center gap-2 px-5 py-3 bg-parchment/12 text-parchment border border-parchment/30 font-medium text-sm rounded-lg hover:bg-parchment/20 transition-colors whitespace-nowrap shrink-0 royal-focus"
              >
                Explore All States
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 bg-emerald-deep/75 backdrop-blur-md border border-gold-bright/30 rounded-xl p-6 space-y-1">
            <p className="text-xs text-parchment/75">Estimated Annual Eligibility</p>
            <p className="font-display text-4xl font-semibold text-gold-bright tabular-nums">
              {formatINR(totalAnnualMoney)}
            </p>
            <p className="text-xs text-parchment/80 pt-1">
              Across {eligibleResults.length} matched schemes · Zero login required
            </p>
          </div>
        </div>
      </section>

      {/* Full-width 4-column summary strip directly below hero */}
      <section className="grid grid-cols-2 lg:grid-cols-4 border-y border-parchment-line divide-y lg:divide-y-0 lg:divide-x divide-parchment-line">
        <button
          type="button"
          onClick={() => onNavigate('calculator')}
          className="text-left py-5 px-4 sm:px-6 hover:bg-parchment-deep/60 transition-colors royal-focus"
        >
          <p className="text-xs text-ink-muted">Matched Funding</p>
          <p className="font-display text-2xl font-semibold text-emerald-royal tabular-nums mt-1">
            {formatINR(totalAnnualMoney)}
          </p>
          <p className="text-xs text-gold-royal mt-1 inline-flex items-center gap-1">
            <Calculator className="w-3.5 h-3.5" /> Recalculate
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('discover')}
          className="text-left py-5 px-4 sm:px-6 hover:bg-parchment-deep/60 transition-colors royal-focus"
        >
          <p className="text-xs text-ink-muted">Eligible Schemes</p>
          <p className="font-display text-2xl font-semibold text-emerald-royal tabular-nums mt-1">
            {eligibleResults.length} schemes
          </p>
          <p className="text-xs text-gold-royal mt-1 inline-flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5" /> View guides
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('applications')}
          className="text-left py-5 px-4 sm:px-6 hover:bg-parchment-deep/60 transition-colors royal-focus"
        >
          <p className="text-xs text-ink-muted">Applications</p>
          <p className="font-display text-2xl font-semibold text-emerald-royal tabular-nums mt-1">
            {submittedCount} sent · {draftCount} draft
          </p>
          <p className="text-xs text-gold-royal mt-1 inline-flex items-center gap-1">
            <FileText className="w-3.5 h-3.5" /> Manage forms
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('alerts')}
          className="text-left py-5 px-4 sm:px-6 hover:bg-parchment-deep/60 transition-colors royal-focus"
        >
          <p className="text-xs text-ink-muted">Scheme Alerts</p>
          <p className="font-display text-2xl font-semibold text-emerald-royal tabular-nums mt-1">
            {unreadAlertsCount} active
          </p>
          <p className="text-xs text-gold-royal mt-1 inline-flex items-center gap-1">
            <Bell className="w-3.5 h-3.5" /> Notifications
          </p>
        </button>
      </section>

      {/* Top Eligible Scholarships for Seeded Student */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-gold-royal">Tailored to {profile.fullName}</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-emerald-royal mt-1">
              Recommended Scholarships for {profile.state}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('discover')}
            className="text-sm font-medium text-emerald-royal hover:text-gold-royal transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            Browse all states
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {eligibleResults.slice(0, 3).map(({ scheme }) => (
            <article
              key={scheme.id}
              className="flex flex-col justify-between bg-white border border-parchment-line rounded-xl p-6 hover:border-gold-royal/60 transition-colors"
            >
              <div className="space-y-3">
                <p className="text-xs text-ink-muted">
                  {scheme.state} · {scheme.categoryType} · Due {formatShortDate(scheme.deadline)}
                </p>
                <h3 className="font-display text-xl font-semibold text-emerald-royal leading-snug">
                  {scheme.title}
                </h3>
                <p className="text-sm text-ink-muted leading-relaxed">{scheme.benefitSummary}</p>
              </div>

              <div className="pt-5 mt-5 border-t border-parchment-line space-y-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs text-ink-muted">Estimated Benefit</span>
                  <span className="font-mono text-lg font-semibold text-emerald-royal tabular-nums">
                    {formatINR(scheme.annualAmount)}/yr
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onStartApplication(scheme)}
                    className="flex-1 px-4 py-2 text-xs font-semibold bg-emerald-royal text-parchment rounded-lg hover:bg-emerald-mid transition-colors whitespace-nowrap royal-focus"
                  >
                    Auto-fill Form
                  </button>
                  <button
                    type="button"
                    onClick={() => onInspectScheme(scheme)}
                    className="px-4 py-2 text-xs font-medium text-emerald-royal border border-parchment-line rounded-lg hover:bg-parchment-deep transition-colors whitespace-nowrap royal-focus"
                  >
                    Guide
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Two-Column Editorial Spotlight: Voice AI Stage + Portal Guides */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <div className="relative overflow-hidden rounded-2xl min-h-[300px] bg-emerald-deep text-parchment flex items-end">
          <img
            src={VOICE_STAGE_IMAGE}
            alt="Serene emerald and gold Indian acoustic pavilion"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-emerald-deep/95 via-emerald-deep/60 to-transparent"
          />
          <div className="relative z-10 p-7 space-y-3">
            <p className="text-xs font-medium text-gold-bright">
              Telugu · Hindi · Tamil · Kannada · Marathi · Bengali · English
            </p>
            <h3 className="font-display text-2xl font-semibold">
              Ask in your voice, hear native answers
            </h3>
            <p className="text-sm text-parchment/85 leading-relaxed max-w-md">
              Displays friendly romanized text (Tenglish, Hinglish, Tanglish) on screen while
              streaming pure native script audio through Sarvam AI.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('voice')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-gold-bright text-emerald-deep rounded-lg hover:bg-gold-tint transition-colors royal-focus"
            >
              <Mic className="w-3.5 h-3.5" />
              Try 7-Language Voice Demos
            </button>
          </div>
        </div>

        <div className="grid grid-rows-2 gap-6">
          <div className="flex items-stretch overflow-hidden rounded-2xl bg-white border border-parchment-line">
            <div className="hidden sm:block w-2/5 relative bg-parchment-deep shrink-0">
              <img
                src={LEDGER_IMAGE}
                alt="Parchment folio bound with emerald ribbon and brass fountain pen"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex flex-col justify-between">
              <div className="space-y-1.5">
                <p className="text-xs text-gold-royal">Auto-filled Applications</p>
                <h3 className="font-display text-xl font-semibold text-emerald-royal">
                  Drafts &amp; Reference Numbers
                </h3>
                <p className="text-sm text-ink-muted leading-relaxed">
                  Skip re-typing Aadhaar last 4, income, and marks. Save drafts or submit to record
                  an official tracking reference.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('applications')}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-royal hover:text-gold-royal transition-colors self-start"
              >
                Open Applications ({applications.length})
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-stretch overflow-hidden rounded-2xl bg-white border border-parchment-line">
            <div className="hidden sm:block w-2/5 relative bg-parchment-deep shrink-0">
              <img
                src={COURTYARD_IMAGE}
                alt="South Indian palace veranda with emerald glazed tiles and golden shadows"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex flex-col justify-between">
              <div className="space-y-1.5">
                <p className="text-xs text-gold-royal">Eligibility &amp; Annual Money</p>
                <h3 className="font-display text-xl font-semibold text-emerald-royal">
                  Check Your Exact Rupee Total
                </h3>
                <p className="text-sm text-ink-muted leading-relaxed">
                  Adjust state, income, percentage, or hostel status to see unlocked scholarships in
                  real time.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('calculator')}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-royal hover:text-gold-royal transition-colors self-start"
              >
                Open Calculator
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
