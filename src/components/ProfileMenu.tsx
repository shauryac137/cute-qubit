import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, Mail, Settings } from 'lucide-react';
import { t, type Language } from '../data/i18n';
import type { User } from '../lib/api';

interface ProfileMenuProps {
  user: User;
  lang: Language;
  onSettings: () => void;
  onLogout: () => void;
}

export function ProfileMenu({ user, lang, onSettings, onLogout }: ProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const initials =
    user.name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'U';

  const joined = (() => {
    if (!user.createdAt) return null;
    const date = new Date(user.createdAt);
    return Number.isNaN(date.getTime())
      ? null
      : date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  })();

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex items-center gap-2 rounded-full border border-[var(--sage-border)] bg-[var(--sage-card-alt)] py-1 pl-1 pr-2 text-xs font-bold transition hover:border-[#1F5A4A]"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Open profile menu for ${user.name}`}
      >
        <span className="grid h-7 w-7 place-items-center rounded-full bg-violet-400 text-[11px] font-black text-[#06040C]">
          {initials}
        </span>
        <span className="hidden xl:inline max-w-[11rem] truncate">{user.name}</span>
        <ChevronDown size={13} className={`shrink-0 transition ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Profile menu"
          className="absolute right-0 z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-[var(--sage-border)] bg-[var(--sage-card)] p-2 shadow-2xl"
        >
          <div className="rounded-xl bg-[var(--sage-card-alt)] p-3">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-violet-400 text-xs font-black text-[#06040C]">
                {initials}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-sm font-black">{user.name}</p>
                  {user.role === 'admin' && (
                    <span className="rounded-full bg-violet-400/20 px-2 py-0.5 text-[9px] font-black text-violet-700 dark:text-violet-300">
                      {t(lang, 'navAdmin')}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] opacity-75">
                  <Mail size={11} className="shrink-0" />
                  {user.email}
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-wider opacity-60">
                  {user.role === 'admin' ? 'Administrator' : 'Learner'}
                  {joined ? ` · Member since ${joined}` : ''}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-2 grid gap-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onSettings();
              }}
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold transition hover:bg-[var(--sage-card-alt)]"
            >
              <Settings size={14} />
              {t(lang, 'navSettings')}
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onLogout();
              }}
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold text-rose-700 transition hover:bg-rose-500/10 dark:text-rose-300"
            >
              <LogOut size={14} />
              {t(lang, 'signOut')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}