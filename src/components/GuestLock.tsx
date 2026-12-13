import React from 'react';
import { Compass, Lock, LogIn } from 'lucide-react';
import { t, type Language } from '../data/i18n';

interface GuestLockProps {
  lang: Language;
  onSignIn: () => void;
  onContinue: () => void;
}

export const GuestLock: React.FC<GuestLockProps> = ({ lang, onSignIn, onContinue }) => (
  <div className="mx-auto w-full max-w-2xl">
    <div className="sage-card p-8 text-center space-y-4">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-violet-400/20 text-violet-700 dark:text-violet-300">
        <Lock size={26} />
      </span>
      <h2 className="text-2xl font-black">{t(lang, 'guestDashboardTitle')}</h2>
      <p className="text-sm leading-6 opacity-80">{t(lang, 'guestDashboardBody')}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={onSignIn}
          className="inline-flex items-center gap-2 rounded-full bg-violet-400 px-4 py-2 text-xs font-black text-[#06040C]"
        >
          <LogIn size={15} /> {t(lang, 'guestCta')}
        </button>
        <button
          type="button"
          onClick={onContinue}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--sage-border)] px-4 py-2 text-xs font-bold hover:bg-[var(--sage-card-alt)]"
        >
          <Compass size={15} /> {t(lang, 'guestContinue')}
        </button>
      </div>
    </div>
  </div>
);