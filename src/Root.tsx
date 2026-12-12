import { lazy, Suspense, useEffect, useState } from 'react';
import { LoginScreen, PendingApprovalScreen } from './components/LoginScreen';
import { CLOUD_ENABLED } from './config/cloud';
import type { Lang } from './domain/i18n';
import {
  getCloudState,
  onRemoteApplied,
  persist,
  refreshAccess,
  signOut,
  subscribeCloudState,
  type CloudState,
} from './services/cloudSync';
import { LANG_STORAGE_KEY } from './storageKeys';

// The app (and its 3D engine) is only downloaded after sign-in…
const loadApp = () => import('./App');
const App = lazy(loadApp);

function hasStoredSession(): boolean {
  try {
    return Object.keys(localStorage).some((k) => k.startsWith('sb-') && k.endsWith('-auth-token'));
  } catch {
    return false;
  }
}
// …but when this browser already holds a session, fetch it while the session is being checked.
if (!CLOUD_ENABLED || hasStoredSession()) void loadApp();

function initialLang(): Lang {
  try {
    return localStorage.getItem(LANG_STORAGE_KEY) === 'he' ? 'he' : 'en';
  } catch {
    return 'en';
  }
}

/**
 * Shows the login screen until the user is signed in (when a Supabase project is configured), then the app.
 * Remounts the app when a sign-in brought newer data from another device, so it re-reads storage.
 */
export function Root() {
  const [cloud, setCloud] = useState<CloudState>(getCloudState);
  const [dataVersion, setDataVersion] = useState(0);
  const [lang, setLang] = useState<Lang>(initialLang);
  useEffect(() => subscribeCloudState(setCloud), []);
  useEffect(() => onRemoteApplied(() => setDataVersion((v) => v + 1)), []);

  const signedIn = cloud.email != null;
  const gated = CLOUD_ENABLED && (!signedIn || cloud.access !== 'approved');
  useEffect(() => {
    if (!gated) return;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr';
  }, [gated, lang]);
  const toggleLang = () => {
    const next = lang === 'he' ? 'en' : 'he';
    persist(LANG_STORAGE_KEY, next);
    setLang(next);
  };
  if (gated && signedIn && cloud.access === 'pending') {
    return (
      <PendingApprovalScreen
        lang={lang}
        email={cloud.email ?? ''}
        error={cloud.error}
        onToggleLang={toggleLang}
        onCheckAgain={refreshAccess}
        onSignOut={() => void signOut()}
      />
    );
  }
  if (gated) {
    return (
      <LoginScreen
        lang={lang}
        onToggleLang={toggleLang}
        checking={cloud.status === 'checking' || signedIn}
        error={cloud.error}
      />
    );
  }
  return (
    <Suspense fallback={null}>
      <App key={dataVersion} />
    </Suspense>
  );
}
