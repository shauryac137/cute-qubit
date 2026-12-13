import { useEffect, useState } from 'react';
import { Cookie } from 'lucide-react';

type Consent = { analytics: boolean } | null;
const CONSENT_KEY = 'cute_qubit_cookie_consent_v1';
const PLAUSIBLE_DOMAIN = import.meta.env.VITE_PLAUSIBLE_DOMAIN?.trim();

function readConsent(): Consent {
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    if (
      typeof value === 'object' &&
      value !== null &&
      'analytics' in value &&
      typeof value.analytics === 'boolean'
    ) {
      return { analytics: value.analytics };
    }
  } catch {
    return null;
  }
  return null;
}

export function CookieConsentBanner() {
  const [consent, setConsent] = useState<Consent>(readConsent);
  const [editing, setEditing] = useState(false);
  const [storageNotice, setStorageNotice] = useState('');

  useEffect(() => {
    const openSettings = () => setEditing(true);
    window.addEventListener('cute-qubit:open-cookie-settings', openSettings);
    return () => window.removeEventListener('cute-qubit:open-cookie-settings', openSettings);
  }, []);

  useEffect(() => {
    if (!consent?.analytics || !PLAUSIBLE_DOMAIN) return;
    if (document.querySelector('script[data-cute-qubit-analytics]')) return;

    const script = document.createElement('script');
    script.defer = true;
    script.dataset.domain = PLAUSIBLE_DOMAIN;
    script.dataset.cuteQubitAnalytics = 'true';
    script.src = 'https://plausible.io/js/script.js';
    document.head.appendChild(script);
    return () => script.remove();
  }, [consent]);

  const saveConsent = (analytics: boolean) => {
    const revokeAnalytics = consent?.analytics === true && !analytics;
    const next = { analytics };
    setConsent(next);
    setEditing(false);
    setStorageNotice('');
    let persisted = true;
    try {
      window.localStorage.setItem(CONSENT_KEY, JSON.stringify(next));
    } catch {
      persisted = false;
      setStorageNotice('Your choice applies for this visit, but this browser could not save it.');
    }
    if (revokeAnalytics && persisted) window.location.reload();
  };

  if (consent && !editing && !storageNotice) return null;

  return (
    <aside
      className="fixed inset-x-3 bottom-3 z-[100] mx-auto max-w-xl rounded-2xl border border-white/60 bg-[var(--sage-card)] p-4 text-[var(--sage-text)] shadow-[0_20px_70px_rgba(9,8,18,0.28)] backdrop-blur-2xl sm:inset-x-auto sm:right-5 sm:bottom-5"
      aria-label="Cookie and privacy choices"
      aria-live="polite"
    >
      <div className="flex items-start gap-3">
        <Cookie size={18} className="mt-0.5 shrink-0 text-[#5e3eb8] dark:text-violet-300" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-black">Your privacy choices</h2>
          <p className="mt-1 text-xs leading-5 text-[var(--sage-muted)]">
            Necessary storage keeps the app working. Optional Plausible analytics only loads after you opt in and the site is configured for it.
          </p>
          {storageNotice && <p className="mt-2 text-xs font-semibold text-rose-800 dark:text-rose-200" role="status">{storageNotice}</p>}
          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <button type="button" onClick={() => saveConsent(false)} className="rounded-full border border-[var(--sage-border)] px-4 py-2 text-xs font-bold hover:bg-[var(--sage-card-alt)]">
              Necessary only
            </button>
            <button type="button" onClick={() => saveConsent(true)} className="btn-violet justify-center px-4 py-2 text-xs">
              Allow analytics
            </button>
            <a href="/privacy-policy" className="self-center px-2 py-1 text-xs font-bold text-[#5e3eb8] underline dark:text-violet-300">
              Privacy policy
            </a>
            {storageNotice && (
              <button type="button" onClick={() => setStorageNotice('')} className="self-center px-2 py-1 text-xs font-bold underline">
                Dismiss
              </button>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
