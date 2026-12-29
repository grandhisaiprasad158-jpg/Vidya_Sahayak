import { useState } from 'react';
import { type User } from 'firebase/auth';
import { Cloud, LogIn, LogOut, Save, ShieldCheck } from 'lucide-react';
import { INDIAN_STATES, VOICE_LANGUAGES } from '../data/scholarships';
import type {
  EducationLevel,
  SocialCategory,
  StudentProfile,
  VoiceLanguageCode,
} from '../types';

interface ProfileViewProps {
  profile: StudentProfile;
  firebaseUser: User | null;
  authLoading: boolean;
  onChangeProfile: (next: StudentProfile) => void;
  onSaveProfile: () => Promise<void>;
  onGoogleSignIn: () => Promise<void>;
  onGoogleSignOut: () => Promise<void>;
}

const CATEGORIES: SocialCategory[] = ['General', 'OBC', 'SC', 'ST', 'EWS', 'Minority'];
const EDU_LEVELS: EducationLevel[] = ['Class 11-12', 'Diploma', 'UG', 'PG'];

export function ProfileView({
  profile,
  firebaseUser,
  authLoading,
  onChangeProfile,
  onSaveProfile,
  onGoogleSignIn,
  onGoogleSignOut,
}: ProfileViewProps) {
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const update = <K extends keyof StudentProfile>(key: K, value: StudentProfile[K]) => {
    onChangeProfile({ ...profile, [key]: value });
  };

  const handleSave = async () => {
    setBusy(true);
    setMessage(null);
    try {
      await onSaveProfile();
      setMessage(
        firebaseUser
          ? 'Profile saved to your Google-synced Firestore vault.'
          : 'Profile saved locally in Live Demo Mode. Sign in with Google to sync across devices.'
      );
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setBusy(false);
    }
  };

  const handleSignIn = async () => {
    setBusy(true);
    setMessage(null);
    try {
      await onGoogleSignIn();
      setMessage('Signed in with Google. Your profile and applications now sync to Firestore.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Google sign-in was cancelled or failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    setMessage(null);
    try {
      await onGoogleSignOut();
      setMessage('Signed out. Returned cleanly to Live Demo Mode.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Sign-out failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8 pb-16">
      <div className="border-b border-parchment-line pb-6 space-y-2">
        <p className="text-xs font-medium text-gold-royal">
          Student Profile &amp; Optional Cloud Sync
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-emerald-royal">
          Profile &amp; Account
        </h1>
        <p className="text-sm text-ink-muted max-w-2xl leading-relaxed">
          Vidya Sahayak AI opens directly in Live Demo Mode with no login wall. Optionally sign in
          with Google below to persist your profile, drafts, and submitted reference numbers across
          devices.
        </p>
      </div>

      {message && (
        <div className="bg-emerald-soft border border-emerald-mid/25 text-emerald-deep rounded-xl px-5 py-3.5 text-sm">
          {message}
        </div>
      )}

      {/* Optional Google Sign-In Card */}
      <section className="bg-emerald-royal text-parchment rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-gold-bright inline-flex items-center gap-1.5">
            <Cloud className="w-3.5 h-3.5" />
            {firebaseUser ? 'Connected via Google Account' : 'Optional Cloud Sync'}
          </p>
          <h2 className="font-display text-2xl font-semibold">
            {firebaseUser
              ? firebaseUser.displayName || firebaseUser.email
              : 'Currently in Live Demo Mode'}
          </h2>
          <p className="text-xs sm:text-sm text-parchment/80">
            {firebaseUser
              ? `Synced as ${firebaseUser.email}. Profile edits and applications are stored securely under your user account.`
              : 'All features work offline in demo mode right now. Sign in only if you want cloud backup across devices.'}
          </p>
        </div>

        <div className="shrink-0">
          {firebaseUser ? (
            <button
              type="button"
              disabled={busy || authLoading}
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-parchment/15 border border-parchment/30 text-parchment rounded-lg hover:bg-parchment/25 transition-colors whitespace-nowrap royal-focus disabled:opacity-50"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          ) : (
            <button
              type="button"
              disabled={busy || authLoading}
              onClick={() => void handleSignIn()}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-gold-bright text-emerald-deep rounded-lg hover:bg-gold-tint transition-colors whitespace-nowrap royal-focus disabled:opacity-50"
            >
              <LogIn className="w-4 h-4" />
              Sign in with Google
            </button>
          )}
        </div>
      </section>

      {/* Editable Student Profile Form */}
      <section className="bg-white border border-parchment-line rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between gap-4 border-b border-parchment-line pb-4">
          <h2 className="font-display text-xl font-semibold text-emerald-royal">
            Saved Student Details (Used to Auto-Fill Forms)
          </h2>
          <span className="text-xs text-ink-muted inline-flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-mid" />
            Only last 4 digits stored
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-ink-muted">Full Name</span>
            <input
              type="text"
              value={profile.fullName}
              onChange={(e) => update('fullName', e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-parchment/50 border border-parchment-line rounded-lg text-ink royal-focus"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-ink-muted">Domicile State</span>
            <select
              value={profile.state}
              onChange={(e) => update('state', e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-parchment/50 border border-parchment-line rounded-lg text-ink royal-focus"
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
              className="w-full px-3.5 py-2.5 text-sm bg-parchment/50 border border-parchment-line rounded-lg text-ink royal-focus"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-ink-muted">Education Level</span>
            <select
              value={profile.educationLevel}
              onChange={(e) => update('educationLevel', e.target.value as EducationLevel)}
              className="w-full px-3.5 py-2.5 text-sm bg-parchment/50 border border-parchment-line rounded-lg text-ink royal-focus"
            >
              {EDU_LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-ink-muted">Course Name</span>
            <input
              type="text"
              value={profile.courseName}
              onChange={(e) => update('courseName', e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-parchment/50 border border-parchment-line rounded-lg text-ink royal-focus"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-ink-muted">Institution / College</span>
            <input
              type="text"
              value={profile.institutionName}
              onChange={(e) => update('institutionName', e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-parchment/50 border border-parchment-line rounded-lg text-ink royal-focus"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-ink-muted">Annual Family Income (₹)</span>
            <input
              type="number"
              value={profile.annualIncome}
              onChange={(e) => update('annualIncome', Number(e.target.value) || 0)}
              className="w-full px-3.5 py-2.5 text-sm bg-parchment/50 border border-parchment-line rounded-lg text-ink font-mono tabular-nums royal-focus"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-ink-muted">Percentage (%)</span>
            <input
              type="number"
              min={0}
              max={100}
              value={profile.percentage}
              onChange={(e) => update('percentage', Number(e.target.value) || 0)}
              className="w-full px-3.5 py-2.5 text-sm bg-parchment/50 border border-parchment-line rounded-lg text-ink font-mono tabular-nums royal-focus"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-ink-muted">Aadhaar Last 4 Digits</span>
            <input
              type="text"
              maxLength={4}
              value={profile.aadhaarLast4}
              onChange={(e) =>
                update('aadhaarLast4', e.target.value.replace(/\D/g, '').slice(0, 4))
              }
              className="w-full px-3.5 py-2.5 text-sm bg-parchment/50 border border-parchment-line rounded-lg text-ink font-mono tabular-nums royal-focus"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-ink-muted">Bank Account Last 4 Digits</span>
            <input
              type="text"
              maxLength={4}
              value={profile.bankAccountLast4}
              onChange={(e) =>
                update('bankAccountLast4', e.target.value.replace(/\D/g, '').slice(0, 4))
              }
              className="w-full px-3.5 py-2.5 text-sm bg-parchment/50 border border-parchment-line rounded-lg text-ink font-mono tabular-nums royal-focus"
            />
          </label>

          <label className="block space-y-1.5 md:col-span-2">
            <span className="text-xs font-medium text-ink-muted">Preferred Voice Language</span>
            <select
              value={profile.preferredLanguage}
              onChange={(e) => update('preferredLanguage', e.target.value as VoiceLanguageCode)}
              className="w-full px-3.5 py-2.5 text-sm bg-parchment/50 border border-parchment-line rounded-lg text-ink royal-focus"
            >
              {VOICE_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.name} ({l.nativeLabel}) — {l.romanLabel}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="pt-4 border-t border-parchment-line flex justify-end">
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleSave()}
            className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold bg-emerald-royal text-parchment rounded-lg hover:bg-emerald-mid transition-colors royal-focus disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            Save Profile
          </button>
        </div>
      </section>
    </div>
  );
}
