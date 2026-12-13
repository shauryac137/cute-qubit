import React, { useState } from 'react';
import { Moon, RotateCcw, Sun } from 'lucide-react';
import { t, type Language } from '../data/i18n';
import { SectionDetails } from './SectionDetails';
import type { UserProgress } from '../data/progress';

interface SettingsViewProps {
  theme: 'sage' | 'dark';
  lang: Language;
  progress: UserProgress;
  onToggleTheme: () => void;
    onToggleReducedMotion: () => void;
  onResetProgress: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  theme,
  lang,
  progress,
  onToggleTheme,
  onToggleReducedMotion,
  onResetProgress,
  }) => {
    const [confirmReset, setConfirmReset] = useState(false);

    return (
    <div className="max-w-2xl space-y-4">
      <div className="sage-card p-6 space-y-5">
        <div>
                  <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-black">{t(lang, 'settingsTitle')}</h2>
                  <SectionDetails
                    label="Settings"
                    details="Choose Sage or dark mode, turn off motion if you prefer, and reset progress only when you are sure. Changes apply immediately."
                  />
                </div>
                  <p className="text-xs opacity-75">{t(lang, 'settingsSubtitle')}</p>
                </div>

                <div className="flex items-center justify-between gap-4 py-3 border-b border-[var(--sage-border)]">
                  <div>
                    <div className="text-sm font-bold">{t(lang, 'themeLabel')}</div>
                    <div className="text-xs opacity-75">{t(lang, 'themeHint')}</div>
                  </div>
                  <button
                    type="button"
                    onClick={onToggleTheme}
                    className="btn-sage inline-flex items-center gap-2 px-4 py-2 text-xs"
                  >
                    {theme === 'sage' ? <Moon size={14} /> : <Sun size={14} />}
                    {theme === 'sage' ? t(lang, 'switchToDark') : t(lang, 'switchToSage')}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-4 py-3 border-b border-[var(--sage-border)]">
                          <div>
                                      <div className="text-sm font-bold">{t(lang, 'reduceMotionLabel')}</div>
                      <div className="text-xs opacity-75">{t(lang, 'reduceMotionHint')}</div>
                    </div>
                    <button
                      type="button"
                      onClick={onToggleReducedMotion}
                      className={`px-4 py-2 rounded-full text-xs font-bold border ${
                        progress.reducedMotionOverride
                          ? 'bg-[#1F5A4A] text-white border-[#1F5A4A]'
                          : 'bg-[var(--sage-card-alt)] border-[var(--sage-border)]'
                      }`}
                    >
                      {t(lang, 'reduceMotionLabel')}: {progress.reducedMotionOverride ? t(lang, 'active') : t(lang, 'inactive')}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-4 pt-2">
                    <div>
                      <div className="text-sm font-bold text-rose-800 dark:text-rose-300">{t(lang, 'resetProgressLabel')}</div>
                      <div className="text-xs opacity-75">{t(lang, 'resetProgressHint')}</div>
                    </div>
                    {!confirmReset ? (
                                <button
                                  type="button"
                                  onClick={() => setConfirmReset(true)}
                                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-rose-700/60 text-rose-800 dark:text-rose-300 text-xs font-bold hover:bg-rose-500/10"
                                >
                                  <RotateCcw size={13} /> {t(lang, 'resetAll')}
                                </button>
                              ) : (
                                <div className="flex flex-col items-end gap-2">
                                  <span className="text-xs font-bold text-rose-800 dark:text-rose-300">
                                    {t(lang, 'confirmResetQuestion')}
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setConfirmReset(false);
                                        onResetProgress();
                                      }}
                                      className="px-3 py-1.5 rounded-full bg-rose-600 text-white text-xs font-black"
                                    >
                                      {t(lang, 'confirmReset')}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmReset(false)}
                                      className="px-3 py-1.5 rounded-full border border-[var(--sage-border)] text-xs font-bold"
                                    >
                                      {t(lang, 'cancel')}
                                    </button>
                                  </div>
                                </div>
                              )}
        </div>
      </div>
    </div>
  );
};
