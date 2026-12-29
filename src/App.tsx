import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Compass, Calculator, FileText, Bell, Mic } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomeView } from './components/HomeView';
import { DiscoverView } from './components/DiscoverView';
import { CalculatorView } from './components/CalculatorView';
import { ApplicationsView } from './components/ApplicationsView';
import { AlertsView } from './components/AlertsView';
import { VoiceStageView } from './components/VoiceStageView';
import { ProfileView } from './components/ProfileView';
import {
  DEMO_STUDENT_PROFILE,
  INITIAL_DEMO_APPLICATIONS,
  SCHOLARSHIPS,
  SCHEME_ALERTS,
} from './data/scholarships';
import {
  auth,
  deleteUserApplication,
  loadUserApplications,
  loadUserProfile,
  saveUserApplication,
  saveUserProfile,
  signInWithGoogle,
  signOutUser,
  testConnection,
} from './firebase';
import type {
  ApplicationRecord,
  NavSection,
  ScholarshipScheme,
  StudentProfile,
  VoiceLanguageCode,
} from './types';
import { evaluateAllScholarships } from './utils/eligibility';

const LS_PROFILE_KEY = 'vidya_sahayak_profile_v1';
const LS_APPS_KEY = 'vidya_sahayak_applications_v1';
const LS_READ_ALERTS_KEY = 'vidya_sahayak_read_alerts_v1';

const NAV_LINKS: { id: NavSection; label: string }[] = [
  { id: 'discover', label: 'Discover' },
  { id: 'calculator', label: 'Calculator' },
  { id: 'applications', label: 'Applications' },
  { id: 'alerts', label: 'Alerts' },
  { id: 'voice', label: 'Voice AI' },
];

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [section, setSection] = useState<NavSection>('home');
  const [profile, setProfile] = useState<StudentProfile>(() =>
    readJson<StudentProfile>(LS_PROFILE_KEY, DEMO_STUDENT_PROFILE)
  );
  const [applications, setApplications] = useState<ApplicationRecord[]>(() =>
    readJson<ApplicationRecord[]>(LS_APPS_KEY, INITIAL_DEMO_APPLICATIONS)
  );
  const [readAlertIds, setReadAlertIds] = useState<string[]>(() =>
    readJson<string[]>(LS_READ_ALERTS_KEY, [])
  );
  const [selectedScheme, setSelectedScheme] = useState<ScholarshipScheme | null>(null);
  const [draftScheme, setDraftScheme] = useState<ScholarshipScheme | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    void testConnection();
  }, []);

  // Optional Google Auth state listener — NEVER blocks Live Demo Mode
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthLoading(false);
      if (user) {
        try {
          const [remoteProfile, remoteApps] = await Promise.all([
            loadUserProfile(user.uid),
            loadUserApplications(user.uid),
          ]);
          if (remoteProfile) {
            setProfile((prev) => ({
              ...prev,
              ...remoteProfile,
              email: user.email || remoteProfile.email || prev.email,
            }));
          }
          if (remoteApps.length > 0) {
            setApplications(remoteApps);
          }
        } catch (err) {
          console.error('Could not sync cloud data:', err);
        }
      }
    });
    return unsubscribe;
  }, []);

  // Persist demo state to localStorage when updated
  useEffect(() => {
    try {
      window.localStorage.setItem(LS_PROFILE_KEY, JSON.stringify(profile));
    } catch {
      // ignore storage quota errors
    }
  }, [profile]);

  useEffect(() => {
    try {
      window.localStorage.setItem(LS_APPS_KEY, JSON.stringify(applications));
    } catch {
      // ignore
    }
  }, [applications]);

  useEffect(() => {
    try {
      window.localStorage.setItem(LS_READ_ALERTS_KEY, JSON.stringify(readAlertIds));
    } catch {
      // ignore
    }
  }, [readAlertIds]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  const { eligibleResults, totalAnnualMoney } = useMemo(
    () => evaluateAllScholarships(SCHOLARSHIPS, profile),
    [profile]
  );

  const unreadAlertsCount = useMemo(
    () => SCHEME_ALERTS.filter((a) => !readAlertIds.includes(a.id)).length,
    [readAlertIds]
  );

  const navigateTo = (target: NavSection) => {
    setSection(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInspectScheme = (scheme: ScholarshipScheme) => {
    setSelectedScheme(scheme);
    navigateTo('discover');
  };

  const handleInspectSchemeById = (id: string) => {
    const found = SCHOLARSHIPS.find((s) => s.id === id);
    if (found) handleInspectScheme(found);
  };

  const handleStartApplication = (scheme: ScholarshipScheme) => {
    setDraftScheme(scheme);
    navigateTo('applications');
  };

  const handleSaveProfile = async () => {
    if (firebaseUser) {
      await saveUserProfile(firebaseUser.uid, profile);
      showToast('Profile synced to your Google account.');
    } else {
      showToast('Profile saved locally in Live Demo Mode.');
    }
  };

  const handleSaveApplication = async (record: ApplicationRecord) => {
    setApplications((prev) => {
      const idx = prev.findIndex((a) => a.id === record.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = record;
        return next;
      }
      return [record, ...prev];
    });
    if (firebaseUser) {
      await saveUserApplication(firebaseUser.uid, record);
    }
  };

  const handleDeleteApplication = async (id: string) => {
    setApplications((prev) => prev.filter((a) => a.id !== id));
    if (firebaseUser) {
      await deleteUserApplication(firebaseUser.uid, id);
    }
    showToast('Draft deleted.');
  };

  const handleToggleAlertRead = (id: string) => {
    setReadAlertIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleMarkAllRead = () => {
    setReadAlertIds(SCHEME_ALERTS.map((a) => a.id));
    showToast('All alerts marked as read.');
  };

  const handleLanguageChange = (code: VoiceLanguageCode) => {
    setProfile((prev) => ({ ...prev, preferredLanguage: code }));
  };

  const handleGoogleSignIn = async () => {
    const user = await signInWithGoogle();
    setFirebaseUser(user);
    const existingProfile = await loadUserProfile(user.uid);
    if (!existingProfile) {
      await saveUserProfile(user.uid, {
        ...profile,
        email: user.email || profile.email,
      });
    }
  };

  const handleGoogleSignOut = async () => {
    await signOutUser();
    setFirebaseUser(null);
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-parchment text-ink flex flex-col">
        {/* Strict 3-Zone Top Bar Contract */}
        <header className="sticky top-0 z-40 bg-parchment/95 backdrop-blur-sm border-b border-parchment-line">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
            {/* Zone 1: Single text element wordmark */}
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="font-display text-lg sm:text-xl font-semibold tracking-tight text-emerald-royal whitespace-nowrap shrink-0 royal-focus rounded"
            >
              Vidya Sahayak AI
            </button>

            {/* Zone 2: 5 concise single-line nav links */}
            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-6 text-sm font-medium"
            >
              {NAV_LINKS.map((link) => {
                const active = section === link.id;
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => navigateTo(link.id)}
                    className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 royal-focus ${
                      active
                        ? 'text-emerald-royal border-gold-royal'
                        : 'text-ink-muted border-transparent hover:text-emerald-royal hover:border-parchment-line'
                    }`}
                  >
                    {link.label}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: 1 primary action button */}
            <div className="flex items-center shrink-0">
              <button
                type="button"
                onClick={() => navigateTo('profile')}
                className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 royal-focus ${
                  section === 'profile'
                    ? 'bg-gold-royal text-white'
                    : 'bg-emerald-royal text-parchment hover:bg-emerald-mid'
                }`}
              >
                {firebaseUser
                  ? firebaseUser.displayName?.split(' ')[0] || 'Account'
                  : 'Profile'}
              </button>
            </div>
          </div>
        </header>

        {/* Subtle Transient Toast */}
        {toast && (
          <div className="fixed top-20 right-4 z-50 bg-emerald-royal text-parchment text-xs font-medium px-4 py-2.5 rounded-lg border border-gold-bright/40">
            {toast}
          </div>
        )}

        {/* Main Content Canvas */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-20 md:pb-8">
          {section === 'home' && (
            <HomeView
              profile={profile}
              eligibleResults={eligibleResults}
              totalAnnualMoney={totalAnnualMoney}
              applications={applications}
              unreadAlertsCount={unreadAlertsCount}
              isSignedIn={Boolean(firebaseUser)}
              onNavigate={navigateTo}
              onInspectScheme={handleInspectScheme}
              onStartApplication={handleStartApplication}
            />
          )}

          {section === 'discover' && (
            <DiscoverView
              schemes={SCHOLARSHIPS}
              profile={profile}
              selectedScheme={selectedScheme}
              onSelectScheme={setSelectedScheme}
              onStartApplication={handleStartApplication}
            />
          )}

          {section === 'calculator' && (
            <CalculatorView
              profile={profile}
              schemes={SCHOLARSHIPS}
              onChangeProfile={setProfile}
              onSaveProfile={() => void handleSaveProfile()}
              onStartApplication={handleStartApplication}
            />
          )}

          {section === 'applications' && (
            <ApplicationsView
              profile={profile}
              schemes={SCHOLARSHIPS}
              applications={applications}
              draftScheme={draftScheme}
              onClearDraftScheme={() => setDraftScheme(null)}
              onSaveApplication={handleSaveApplication}
              onDeleteApplication={handleDeleteApplication}
            />
          )}

          {section === 'alerts' && (
            <AlertsView
              alerts={SCHEME_ALERTS}
              schemes={SCHOLARSHIPS}
              readAlertIds={readAlertIds}
              onToggleRead={handleToggleAlertRead}
              onMarkAllRead={handleMarkAllRead}
              onOpenScheme={handleInspectScheme}
            />
          )}

          {section === 'voice' && (
            <VoiceStageView
              profile={profile}
              schemes={SCHOLARSHIPS}
              preferredLanguage={profile.preferredLanguage}
              onChangeLanguage={handleLanguageChange}
              onOpenSchemeById={handleInspectSchemeById}
            />
          )}

          {section === 'profile' && (
            <ProfileView
              profile={profile}
              firebaseUser={firebaseUser}
              authLoading={authLoading}
              onChangeProfile={setProfile}
              onSaveProfile={handleSaveProfile}
              onGoogleSignIn={handleGoogleSignIn}
              onGoogleSignOut={handleGoogleSignOut}
            />
          )}
        </main>

        {/* Quiet Editorial Footer */}
        <footer className="hidden md:block border-t border-parchment-line bg-parchment-deep/45">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ink-muted">
            <p>
              Vidya Sahayak AI · Multilingual scholarship companion across Indian state portals.
            </p>
            <div className="flex items-center gap-5">
              <button type="button" onClick={() => navigateTo('discover')} className="hover:text-emerald-royal">
                Discover
              </button>
              <button type="button" onClick={() => navigateTo('calculator')} className="hover:text-emerald-royal">
                Calculator
              </button>
              <button type="button" onClick={() => navigateTo('voice')} className="hover:text-emerald-royal">
                Voice AI
              </button>
              <button type="button" onClick={() => navigateTo('profile')} className="hover:text-emerald-royal">
                Profile
              </button>
            </div>
          </div>
        </footer>

        {/* Compact Mobile Bottom Navigation (<= 56px, respects 15% mobile sticky cap) */}
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-parchment/95 backdrop-blur-sm border-t border-parchment-line grid grid-cols-5"
        >
          {(
            [
              { id: 'discover', label: 'Discover', Icon: Compass },
              { id: 'calculator', label: 'Calc', Icon: Calculator },
              { id: 'applications', label: 'Forms', Icon: FileText },
              { id: 'alerts', label: 'Alerts', Icon: Bell },
              { id: 'voice', label: 'Voice', Icon: Mic },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = section === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => navigateTo(id)}
                className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                  active ? 'text-emerald-royal' : 'text-ink-muted'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </ErrorBoundary>
  );
}
