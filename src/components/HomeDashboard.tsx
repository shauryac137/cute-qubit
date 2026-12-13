import React from 'react';
import { Flame, Compass, Cpu, Link2, Sparkles, ShieldAlert, Trophy, GraduationCap, Code2, LogIn, Coins, Waves, Target, BookOpen, Microscope } from 'lucide-react';
import { QubiMascot } from './QubiMascot';
import { LessonCard } from './LessonCard';
import { ProgressBar } from './ProgressBar';
import { TermTooltip } from './TermTooltip';
import { SectionDetails } from './SectionDetails';
import { t, type Language } from '../data/i18n';
import { getLevelInfo, type UserProgress } from '../data/progress';

export type PageId =
  | 'home'
  | 'courses'
  | 'auth'
  | 'admin'
  | 'learn'
  | 'quantum-computer'
  | 'bloch'
  | 'circuit'
  | 'entanglement'
  | 'algorithms'
    | 'codelab'
    | 'challenges'
  | 'noise'
  | 'news'
  | 'progress'
  | 'glossary'
  | 'settings'
  | 'privacy'
  | 'terms'
  | 'not-found';

interface HomeDashboardProps {
  lang: Language;
  progress: UserProgress;
  user: { id: string; name: string; role: 'learner' | 'admin' } | null;
  onNavigate: (page: PageId) => void;
}

const LESSONS_META: { id: string; title: string; subtitle: string; icon: React.ReactNode; tint: 'violet' | 'mint' | 'sky' }[] = [
  { id: 'superposition', title: 'Superposition', subtitle: 'Spinning the quantum coin before looking', icon: <Coins size={20} />, tint: 'mint' },
  { id: 'entanglement', title: 'Entanglement', subtitle: 'Qubi & friend linked across any distance', icon: <Link2 size={20} />, tint: 'violet' },
  { id: 'interference', title: 'Interference', subtitle: 'Canceling wrong answers like sound waves', icon: <Waves size={20} />, tint: 'sky' },
  { id: 'measurement', title: 'Measurement', subtitle: 'Why checking collapses a qubit to 0 or 1', icon: <Target size={20} />, tint: 'mint' },
];

export const HomeDashboard: React.FC<HomeDashboardProps> = ({ lang, progress, user, onNavigate }) => {
  const lvl = getLevelInfo(progress.xp);
  const levelTitle = lvl.title;
  const completedSet = new Set(progress.completedLessons);
  const nextLesson = LESSONS_META.find((l) => !completedSet.has(l.id)) ?? LESSONS_META[0];
  const nextLessonTitle = nextLesson.title;

  const tools: { id: PageId; label: string; desc: string; icon: React.ReactNode; tint: string }[] = [
    { id: 'bloch', label: 'Bloch Sphere', desc: 'Rotate 3D qubit state', icon: <Compass size={18} />, tint: 'tint-sky' },
    { id: 'circuit', label: 'Circuit Lab', desc: 'Drag & drop gates', icon: <Cpu size={18} />, tint: 'tint-mint' },
    { id: 'quantum-computer', label: 'Quantum Computer', desc: 'Zoom cryostat → qubit', icon: <Microscope size={18} />, tint: 'tint-violet' },
    { id: 'entanglement', label: 'Entanglement', desc: 'Bell pair experiments', icon: <Link2 size={18} />, tint: 'tint-mint' },
    { id: 'algorithms', label: 'Algorithms', desc: "Grover, Deutsch-Jozsa, Shor's", icon: <Sparkles size={18} />, tint: 'tint-violet' },
    { id: 'codelab', label: 'Code Lab', desc: 'Guided Qiskit checks', icon: <Code2 size={18} />, tint: 'tint-sky' },
    { id: 'challenges', label: 'Challenges', desc: 'Puzzles & star ratings', icon: <Trophy size={18} />, tint: 'tint-mint' },
    { id: 'noise', label: 'Noise Simulator', desc: 'Pauli & QEC demo', icon: <ShieldAlert size={18} />, tint: 'tint-sky' },
  ];

  return (
      <div className="home-glass-view space-y-6">
        {!user && (
          <div className="glass-note rounded-2xl border border-violet-400/40 bg-violet-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-violet-400/20 text-violet-700 dark:text-violet-300">
                <LogIn size={20} />
              </span>
              <div>
                <div className="text-sm font-black">{t(lang, 'guestModeLabel')}</div>
                <p className="text-xs leading-5 opacity-80">{t(lang, 'guestModeBody')}</p>
              </div>
            </div>
            <button
                          type="button"
                          onClick={() => onNavigate('auth')}
                          className="btn-violet shrink-0 rounded-xl px-4 py-2 text-xs font-black"
                        >
                          {t(lang, 'guestCta')}
                        </button>
          </div>
        )}

        {/* Top Hero Row: Continue Learning + Daily Streak */}
        <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 sage-card p-6 flex flex-col sm:flex-row items-center justify-between gap-5">
          <div className="space-y-2.5 flex-1">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold tint-violet text-[#1E2A26] dark:text-slate-100">
              {t(lang, 'continueLearning')}
            </span>
            <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-2xl font-black">
                            {t(lang, 'upNextLabel')}: {nextLessonTitle}
                          </h2>
                          <SectionDetails
                            label="Continue learning"
                            details="Pick up the next lesson in your learning path. The card shows what comes next and how much of the active lessons you have finished."
                          />
                        </div>
                        <p className="text-sm opacity-80 leading-relaxed">
                          Explore <TermTooltip term={nextLessonTitle} /> with an interactive scroll story and a
                          cozy mini-task from Qubi.
                        </p>
                        <div className="pt-2 flex flex-wrap items-center gap-3">
                                                  <button
                                                    type="button"
                                                    onClick={() => onNavigate('learn')}
                                                    className="btn-sage inline-flex items-center gap-2 px-5 py-2.5 text-sm"
                                                  >
                                                    <GraduationCap size={15} /> {t(lang, 'jumpInto', { title: nextLessonTitle })}
                                                  </button>
                                                  <button
                                                    type="button"
                                                    onClick={() => onNavigate('courses')}
                                                    className="text-xs font-bold text-[#1F5A4A] dark:text-emerald-300 hover:underline"
                                                  >
                                                    {t(lang, 'browseCourses')}
                                                  </button>
                                                </div>
          </div>

          <div className="lab-panel p-4 flex flex-col items-center justify-center shrink-0 w-44">
            <QubiMascot
              mood={completedSet.size >= 2 ? 'entangled' : 'superposition'}
              size={84}
              className="qubi-float"
            />
            <span className="text-[11px] font-bold text-violet-300 mt-1">
                          {levelTitle} • Lv.{lvl.level}
                        </span>
          </div>
        </div>

        {/* Daily Streak & XP Card */}
        <div className="lg:col-span-4 sage-card p-6 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-xs font-bold uppercase tracking-wider opacity-65">
                          {t(lang, 'dailyStreak')}
                        </span>
                        <div className="text-3xl font-black mt-1 flex items-center gap-2">
                                        {progress.streakDays} {progress.streakDays === 1 ? t(lang, 'streakDay') : t(lang, 'streakDays')}
                                        <span className="w-9 h-9 rounded-2xl tint-violet grid place-items-center text-violet-600">
                                          <Flame size={20} />
                                        </span>
                                      </div>
                      </div>
                      <SectionDetails
                        label="Daily streak and XP"
                        details="Your streak counts consecutive days with activity. XP drives your level and unlocks progress in the skill tree."
                      />
                    </div>

          <div className="space-y-2">
            <ProgressBar
              value={(lvl.intoLevel / lvl.levelSpan) * 100}
              label={`Level ${lvl.level} (${progress.xp} XP)`}
            />
            <p className="text-xs opacity-75">
                          {t(lang, 'homeXpUntil', {
                            remaining: lvl.levelSpan - lvl.intoLevel,
                            level: lvl.level + 1,
                          })}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onNavigate('progress')}
                        className="text-xs font-bold text-[#1F5A4A] dark:text-emerald-300 hover:underline text-left"
                      >
                        {t(lang, 'viewSkillTree', { count: progress.unlockedBadges.length })}
                      </button>
        </div>
      </div>

      {/* Active Lessons Grid */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <h3 className="text-lg font-extrabold">{t(lang, 'activeLessons')}</h3>
                    <SectionDetails
                      label="Active lessons"
                      details="Four core concepts to build intuition: superposition, entanglement, interference, and measurement. Progress is saved per lesson."
                    />
                  </div>
                  <span className="text-xs opacity-75">
                              {t(lang, 'homeCompleted', {
                                done: progress.completedLessons.length,
                                total: LESSONS_META.length,
                              })}
                            </span>
                </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {LESSONS_META.map((lesson) => {
            const done = completedSet.has(lesson.id);
            return (
              <LessonCard
                key={lesson.id}
                title={lesson.title}
                subtitle={lesson.subtitle}
                icon={lesson.icon}
                tint={lesson.tint}
                progress={done ? 100 : 0}
                completed={done}
                onOpen={() => onNavigate('learn')}
              />
            );
          })}
        </div>
      </div>

      {/* Quick-launch Tools + Recommended Next */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 sage-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-lg font-extrabold">{t(lang, 'quickLaunch')}</h3>
          <SectionDetails
            label="Quick-launch tools"
            details="Jump straight into the Bloch sphere, circuit builder, entanglement playground, algorithms, code lab, challenges, or noise simulator."
          />
        </div>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
            {tools.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => onNavigate(tool.id)}
                className="glass-tile p-3.5 rounded-2xl border border-[var(--sage-border)] bg-[var(--sage-card-alt)] hover:border-[#1F5A4A]/25 transition text-left flex items-start gap-3"
              >
                <span className={`w-10 h-10 rounded-xl ${tool.tint} grid place-items-center text-[#1E2A26] dark:text-slate-100 shrink-0`}>
                  {tool.icon}
                </span>
                <div>
                  <strong className="block text-sm font-bold">{tool.label}</strong>
                                                      <span className="text-xs opacity-75">{tool.desc}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 sage-card p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h3 className="text-lg font-extrabold">{t(lang, 'recommendedNext')}</h3>
            <SectionDetails
              label="Recommended next"
              details="A short list of next steps suggested from your progress: challenges, algorithms, and the glossary."
            />
          </div>
            <div className="space-y-1 text-sm">
                          <button
                            type="button"
                            onClick={() => onNavigate('challenges')}
                            className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left font-semibold leading-5 text-[#1E2A26] dark:text-slate-100 hover:bg-[var(--sage-card-alt)] transition"
                          >
                            <Trophy size={16} className="shrink-0 text-[#1F5A4A] dark:text-violet-300" />
                            <span>{t(lang, 'recommendedCta1')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onNavigate('algorithms')}
                            className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left font-semibold leading-5 text-[#1E2A26] dark:text-slate-100 hover:bg-[var(--sage-card-alt)] transition"
                          >
                            <Sparkles size={16} className="shrink-0 text-[#1F5A4A] dark:text-violet-300" />
                            <span>{t(lang, 'recommendedCta2')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onNavigate('glossary')}
                            className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left font-semibold leading-5 text-[#1E2A26] dark:text-slate-100 hover:bg-[var(--sage-card-alt)] transition"
                          >
                            <BookOpen size={16} className="shrink-0 text-[#1F5A4A] dark:text-violet-300" />
                            <span>{t(lang, 'recommendedCta3')}</span>
                          </button>
                        </div>
          </div>
        </div>
      </div>
    </div>
  );
};
