import { Cookie } from 'lucide-react';

export function SiteFooter() {
  const openCookieSettings = () => {
    window.dispatchEvent(new Event('cute-qubit:open-cookie-settings'));
  };

  return (
    <footer className="flex flex-col gap-3 border-t border-[var(--sage-border)] pt-4 text-xs text-[var(--sage-muted)] sm:flex-row sm:items-center sm:justify-between">
      <span>© 2026 Cute Qubit · Hackathon prototype</span>
      <nav className="flex flex-wrap items-center gap-x-4 gap-y-2" aria-label="Legal and privacy">
        <a className="font-bold hover:underline" href="/privacy-policy">Privacy policy</a>
        <a className="font-bold hover:underline" href="/terms-and-conditions">Terms</a>
        <button className="inline-flex items-center gap-1 font-bold hover:underline" type="button" onClick={openCookieSettings}>
          <Cookie size={13} /> Cookie preferences
        </button>
      </nav>
    </footer>
  );
}
