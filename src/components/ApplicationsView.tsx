import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCopy,
  FilePlus2,
  Save,
  Send,
  Trash2,
  Clock,
  X,
} from 'lucide-react';
import type {
  ApplicationRecord,
  ScholarshipScheme,
  StudentProfile,
} from '../types';
import { formatINR, formatShortDate } from '../utils/eligibility';

interface ApplicationsViewProps {
  profile: StudentProfile;
  schemes: ScholarshipScheme[];
  applications: ApplicationRecord[];
  draftScheme: ScholarshipScheme | null;
  onClearDraftScheme: () => void;
  onSaveApplication: (record: ApplicationRecord) => Promise<void>;
  onDeleteApplication: (id: string) => Promise<void>;
}

function generateReference(state: string, isDraft: boolean): string {
  const code = state.slice(0, 2).toUpperCase().replace(/[^A-Z]/g, 'IN');
  const num = Math.floor(10000 + Math.random() * 89999);
  return isDraft ? `DRAFT-${code}-2026-${num}` : `VS-${code}-2026-${num}`;
}

export function ApplicationsView({
  profile,
  schemes,
  applications,
  draftScheme,
  onClearDraftScheme,
  onSaveApplication,
  onDeleteApplication,
}: ApplicationsViewProps) {
  const [tab, setTab] = useState<'all' | 'draft' | 'submitted'>('all');
  const [editing, setEditing] = useState<ApplicationRecord | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const buildAutoFilledRecord = (scheme: ScholarshipScheme): ApplicationRecord => {
    const now = new Date().toISOString();
    return {
      id: `app-${Date.now()}`,
      scholarshipId: scheme.id,
      scholarshipTitle: scheme.title,
      state: scheme.state,
      amount: scheme.annualAmount,
      status: 'draft',
      referenceNumber: generateReference(scheme.state, true),
      applicantName: profile.fullName,
      category: profile.category,
      annualIncome: profile.annualIncome,
      percentage: profile.percentage,
      educationLevel: profile.educationLevel,
      courseName: profile.courseName,
      institutionName: profile.institutionName,
      bankAccountLast4: profile.bankAccountLast4,
      aadhaarLast4: profile.aadhaarLast4,
      notes: '',
      createdAt: now,
      updatedAt: now,
    };
  };

  useEffect(() => {
    if (draftScheme) {
      setEditing(buildAutoFilledRecord(draftScheme));
      setFeedback(`Auto-filled from ${profile.fullName}’s profile. Review and save draft or submit.`);
      onClearDraftScheme();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftScheme]);

  const filtered = applications.filter((a) => (tab === 'all' ? true : a.status === tab));

  const handleSave = async (submitNow: boolean) => {
    if (!editing) return;
    if (!editing.applicantName.trim() || !editing.institutionName.trim()) {
      setFeedback('Please enter both Applicant Name and Institution Name before continuing.');
      return;
    }

    setSaving(true);
    setFeedback(null);
    const now = new Date().toISOString();
    const record: ApplicationRecord = {
      ...editing,
      status: submitNow ? 'submitted' : 'draft',
      referenceNumber:
        submitNow && editing.referenceNumber.startsWith('DRAFT-')
          ? generateReference(editing.state, false)
          : editing.referenceNumber,
      updatedAt: now,
      ...(submitNow ? { submittedAt: now } : {}),
    };

    try {
      await onSaveApplication(record);
      setEditing(null);
      setFeedback(
        submitNow
          ? `Application submitted. Reference ID: ${record.referenceNumber}`
          : `Draft saved (${record.referenceNumber}).`
      );
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Could not save application.');
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = async (ref: string, id: string) => {
    try {
      await navigator.clipboard.writeText(ref);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setFeedback(`Reference number: ${ref}`);
    }
  };

  const submittedCount = applications.filter((a) => a.status === 'submitted').length;
  const draftCount = applications.filter((a) => a.status === 'draft').length;

  return (
    <div className="space-y-8 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-parchment-line pb-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-gold-royal">
            Auto-filled Forms · {submittedCount} Submitted · {draftCount} Drafts
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-emerald-royal">
            Scholarship Applications
          </h1>
          <p className="text-sm text-ink-muted max-w-2xl leading-relaxed">
            Every form automatically populates from your student profile. Save drafts anytime or
            submit to generate an official tracking reference number.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            const defaultScheme =
              schemes.find((s) => s.state === profile.state) ?? schemes[0];
            setEditing(buildAutoFilledRecord(defaultScheme));
            setFeedback(null);
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-emerald-royal text-parchment rounded-lg hover:bg-emerald-mid transition-colors whitespace-nowrap shrink-0 royal-focus"
        >
          <FilePlus2 className="w-4 h-4" />
          New Auto-filled Form
        </button>
      </div>

      {feedback && (
        <div className="bg-emerald-soft border border-emerald-mid/25 text-emerald-deep rounded-xl px-5 py-3.5 text-sm flex items-center justify-between gap-4">
          <span>{feedback}</span>
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setFeedback(null)}
            className="text-emerald-royal hover:text-emerald-deep"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Auto-filled Form Editor */}
      {editing && (
        <section className="bg-white border border-gold-royal/50 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4 border-b border-parchment-line pb-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-gold-royal">
                Auto-filled Application Form · {editing.referenceNumber}
              </p>
              <h2 className="font-display text-2xl font-semibold text-emerald-royal">
                {editing.scholarshipTitle}
              </h2>
            </div>
            <button
              type="button"
              aria-label="Close form"
              onClick={() => setEditing(null)}
              className="p-2 rounded-lg text-ink-muted hover:bg-parchment-deep"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <label className="block space-y-1.5 md:col-span-2">
              <span className="text-xs font-medium text-ink-muted">Scholarship Scheme</span>
              <select
                value={editing.scholarshipId}
                onChange={(e) => {
                  const chosen = schemes.find((s) => s.id === e.target.value);
                  if (chosen) {
                    setEditing({
                      ...editing,
                      scholarshipId: chosen.id,
                      scholarshipTitle: chosen.title,
                      state: chosen.state,
                      amount: chosen.annualAmount,
                    });
                  }
                }}
                className="w-full px-3.5 py-2.5 text-sm bg-parchment/50 border border-parchment-line rounded-lg text-ink royal-focus"
              >
                {schemes.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title} ({s.state} — {formatINR(s.annualAmount)}/yr)
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink-muted">Applicant Full Name</span>
              <input
                type="text"
                value={editing.applicantName}
                onChange={(e) => setEditing({ ...editing, applicantName: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-parchment/50 border border-parchment-line rounded-lg text-ink royal-focus"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink-muted">Institution / College Name</span>
              <input
                type="text"
                value={editing.institutionName}
                onChange={(e) => setEditing({ ...editing, institutionName: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-parchment/50 border border-parchment-line rounded-lg text-ink royal-focus"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink-muted">Course Name</span>
              <input
                type="text"
                value={editing.courseName}
                onChange={(e) => setEditing({ ...editing, courseName: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-parchment/50 border border-parchment-line rounded-lg text-ink royal-focus"
              />
            </label>

            <div className="grid grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-ink-muted">Income (₹/yr)</span>
                <input
                  type="number"
                  value={editing.annualIncome}
                  onChange={(e) =>
                    setEditing({ ...editing, annualIncome: Number(e.target.value) || 0 })
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-parchment/50 border border-parchment-line rounded-lg text-ink font-mono tabular-nums royal-focus"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-ink-muted">Marks (%)</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={editing.percentage}
                  onChange={(e) =>
                    setEditing({ ...editing, percentage: Number(e.target.value) || 0 })
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-parchment/50 border border-parchment-line rounded-lg text-ink font-mono tabular-nums royal-focus"
                />
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink-muted">Aadhaar (Last 4 digits)</span>
              <input
                type="text"
                maxLength={4}
                value={editing.aadhaarLast4}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    aadhaarLast4: e.target.value.replace(/\D/g, '').slice(0, 4),
                  })
                }
                className="w-full px-3.5 py-2.5 text-sm bg-parchment/50 border border-parchment-line rounded-lg text-ink font-mono tabular-nums royal-focus"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink-muted">
                NPCI Bank Account (Last 4 digits)
              </span>
              <input
                type="text"
                maxLength={4}
                value={editing.bankAccountLast4}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    bankAccountLast4: e.target.value.replace(/\D/g, '').slice(0, 4),
                  })
                }
                className="w-full px-3.5 py-2.5 text-sm bg-parchment/50 border border-parchment-line rounded-lg text-ink font-mono tabular-nums royal-focus"
              />
            </label>

            <label className="block space-y-1.5 md:col-span-2">
              <span className="text-xs font-medium text-ink-muted">
                Verification / Document Checklist Notes
              </span>
              <textarea
                rows={2}
                value={editing.notes}
                onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
                placeholder="e.g. Income certificate uploaded; waiting on college principal signature."
                className="w-full px-3.5 py-2.5 text-sm bg-parchment/50 border border-parchment-line rounded-lg text-ink royal-focus"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-parchment-line">
            <p className="text-xs text-ink-muted">
              Estimated Grant:{' '}
              <span className="font-mono font-semibold text-emerald-royal tabular-nums">
                {formatINR(editing.amount)}/yr
              </span>
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave(false)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border border-parchment-line bg-white text-emerald-royal rounded-lg hover:bg-parchment-deep transition-colors disabled:opacity-50 royal-focus"
              >
                <Save className="w-3.5 h-3.5" />
                Save Draft
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-emerald-royal text-parchment rounded-lg hover:bg-emerald-mid transition-colors disabled:opacity-50 royal-focus"
              >
                <Send className="w-3.5 h-3.5" />
                Submit &amp; Generate Ref
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 bg-parchment-deep/70 p-1 rounded-lg w-fit">
        {(['all', 'draft', 'submitted'] as const).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-4 py-1.5 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap royal-focus ${
              tab === key
                ? 'bg-white text-emerald-royal shadow-xs'
                : 'text-ink-muted hover:text-emerald-royal'
            }`}
          >
            {key === 'all' ? `All (${applications.length})` : key === 'draft' ? `Drafts (${draftCount})` : `Submitted (${submittedCount})`}
          </button>
        ))}
      </div>

      {/* Records List */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-parchment-line rounded-xl p-10 text-center space-y-2">
          <h3 className="font-display text-xl text-emerald-royal">No applications in this view</h3>
          <p className="text-sm text-ink-muted">
            Click “New Auto-filled Form” above or pick a scholarship from Discovery.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((app) => (
            <article
              key={app.id}
              className="bg-white border border-parchment-line rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${
                      app.status === 'submitted' ? 'text-emerald-royal' : 'text-gold-royal'
                    }`}
                  >
                    {app.status === 'submitted' ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-mid" />
                        Submitted
                      </>
                    ) : (
                      <>
                        <Clock className="w-3.5 h-3.5 text-gold-royal" />
                        Draft
                      </>
                    )}
                  </span>
                  <span className="text-ink-muted">·</span>
                  <span className="font-mono text-ink tabular-nums">{app.referenceNumber}</span>
                  <span className="text-ink-muted">·</span>
                  <span className="text-ink-muted">{app.state}</span>
                  <span className="text-ink-muted">·</span>
                  <span className="text-ink-muted tabular-nums">
                    Updated {formatShortDate(app.updatedAt)}
                  </span>
                </div>

                <h3 className="font-display text-xl font-semibold text-emerald-royal">
                  {app.scholarshipTitle}
                </h3>
                <p className="text-xs text-ink-muted">
                  {app.applicantName} · {app.courseName} · {app.institutionName} · Bank ****
                  <span className="font-mono tabular-nums">{app.bankAccountLast4}</span>
                </p>
                {app.notes && <p className="text-xs text-ink pt-1">{app.notes}</p>}
              </div>

              <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
                <span className="font-mono text-lg font-semibold text-emerald-royal tabular-nums mr-2">
                  {formatINR(app.amount)}/yr
                </span>

                <button
                  type="button"
                  onClick={() => void handleCopy(app.referenceNumber, app.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-parchment-line rounded-lg text-ink hover:bg-parchment-deep transition-colors royal-focus"
                >
                  <ClipboardCopy className="w-3.5 h-3.5" />
                  {copiedId === app.id ? 'Copied' : 'Copy Ref'}
                </button>

                {app.status === 'draft' && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(app);
                        setFeedback(null);
                      }}
                      className="px-3.5 py-2 text-xs font-semibold bg-emerald-royal text-parchment rounded-lg hover:bg-emerald-mid transition-colors royal-focus"
                    >
                      Edit &amp; Submit
                    </button>
                    <button
                      type="button"
                      aria-label="Delete draft"
                      onClick={() => void onDeleteApplication(app.id)}
                      className="p-2 text-ink-muted border border-parchment-line rounded-lg hover:text-red-700 hover:border-red-200 transition-colors royal-focus"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
