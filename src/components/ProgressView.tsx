import React from 'react';
import {
  Atom,
  Flame,
  FlaskConical,
  GraduationCap,
  Heart,
  Link2,
  Lock,
  Orbit,
  ShieldAlert,
  Sparkles,
  Star,
  Trophy,
  Unlock,
  Waves,
} from 'lucide-react';
import { BADGES, getLevelInfo, SKILL_TREE, type UserProgress } from '../data/progress';
import { t, type Language } from '../data/i18n';
import { SectionDetails } from './SectionDetails';
import { ProgressBar } from './ProgressBar';
import { QubiMascot } from './QubiMascot';

interface ProgressViewProps {
  lang: Language;
  progress: UserProgress;
  user: { id: string; name: string; role: 'learner' | 'admin' } | null;
}

const NODE_ICONS: Record<string, React.ReactNode> = {
  'skill-bits': <Atom size={20} />,
  'skill-superposition': <Star size={20} />,
  'skill-interference': <Waves size={20} />,
  'skill-entanglement': <Link2 size={20} />,
  'skill-algorithms': <Sparkles size={20} />,
  'skill-noise': <ShieldAlert size={20} />,
};

const BADGE_ICONS: Record<string, React.ReactNode> = {
  'first-spin': <Star size={20} />,
  'bloch-pilot': <Orbit size={20} />,
  entangler: <Heart size={20} />,
  'quiz-whiz': <GraduationCap size={20} />,
  'puzzle-master': <Trophy size={20} />,
  'noise-buster': <ShieldAlert size={20} />,
  'lab-pilot': <FlaskConical size={20} />,
};

export const ProgressView: React.FC<ProgressViewProps> = ({ lang, progress, user }) => {
  const lvl = getLevelInfo(progress.xp);
    const levelTitle = lvl.title;

  return (
    <div className="space-y-6">
      {/* Summary Header */}
      <div className="sage-card p-6 grid md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-7 space-y-3">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-bold tint-mint text-[#1E2A26] dark:text-slate-100">
                      {t(lang, 'level')} {lvl.level} • {levelTitle}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-2xl font-black">{t(lang, 'progressTitle')}</h2>
                      <SectionDetails
                        label="Progress overview"
                        details="Your level, XP, streak, badges, and completed stories are shown here. Guest progress saves on this device."
                      />
                    </div>
                    <ProgressBar
                      value={(lvl.intoLevel / lvl.levelSpan) * 100}
                      label={t(lang, 'xpTotal', {
                        xp: progress.xp,
                        remaining: lvl.levelSpan - lvl.intoLevel,
                        level: lvl.level + 1,
                      })}
                    />
                    <div className="flex flex-wrap gap-4 pt-1 text-xs font-bold">
                      <span className="inline-flex items-center gap-1.5">
                        <Flame size={15} className="text-violet-500" /> {progress.streakDays} {progress.streakDays === 1 ? t(lang, 'streakDay') : t(lang, 'streakDays')}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Trophy size={15} className="text-[#1F5A4A]" /> {t(lang, 'streakBadge', {
                          unlocked: progress.unlockedBadges.length,
                          total: BADGES.length,
                        })}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Sparkles size={15} className="text-violet-500" /> {t(lang, 'storiesDone', {
                          done: progress.completedLessons.length,
                        })}
                      </span>
                    </div>
        </div>

        <div className="md:col-span-5 flex justify-center">
          <div className="lab-panel px-8 py-4 flex flex-col items-center">
            <QubiMascot mood="cheering" size={96} className="qubi-float" />
            <span className="text-xs font-bold text-violet-300 mt-1">
                          {user ? 'Progress saved automatically!' : 'Guest progress is saved on this device.'}
                        </span>
          </div>
        </div>
      </div>

      {/* Skill Tree Map */}
      <div className="sage-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-extrabold mb-1">{t(lang, 'skillTreeTitle')}</h3>
        <SectionDetails
          label="Skill tree"
          details="Unlock nodes by earning XP. Each node unlocks a concept; the badges area shows achievements."
        />
      </div>
                <p className="text-xs mb-4">
                  {t(lang, 'skillTreeHint')}
                </p>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SKILL_TREE.map((node, idx) => {
            const unlocked = progress.xp >= node.xpRequired;
            return (
              <div
                key={node.id}
                className={`p-4 rounded-2xl border transition flex flex-col justify-between gap-3 ${
                  unlocked
                    ? 'bg-[var(--sage-card-alt)] border-[#1F5A4A]/35'
                    : 'bg-[var(--sage-card-alt)]/50 border-[var(--sage-border)]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className={`w-11 h-11 rounded-2xl tint-${node.tint} grid place-items-center text-xl`}>
                                      {NODE_ICONS[node.id] ?? <Atom size={20} />}
                                    </span>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                      unlocked ? 'bg-[#1F5A4A] text-white' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {unlocked ? <Unlock size={11} /> : <Lock size={11} />}
                                        {unlocked ? t(lang, 'unlocked') : t(lang, 'xpRequired', { xp: node.xpRequired })}
                                      </span>
                                    </div>

                                    <div>
                                      <span className="text-[11px] font-bold">{t(lang, 'nodeLabel', { number: idx + 1 })}</span>
                                      <h4 className="font-extrabold text-sm">{node.title}</h4>
                                                                            <p className="text-xs mt-1">{node.desc}</p>
                                    </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Badges */}
      <div className="sage-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-extrabold mb-3">{t(lang, 'badgesTitle')}</h3>
        <SectionDetails
          label="Badges"
          details="Badges are awarded for completing lessons, quizzes, and labs. Locked badges are greyed out until you earn them."
        />
      </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {BADGES.map((b) => {
            const has = progress.unlockedBadges.includes(b.id);
            return (
              <div
                key={b.id}
                className={`p-3.5 rounded-2xl border flex items-center gap-3 ${
                  has
                    ? 'bg-[var(--sage-card-alt)] border-violet-400/60'
                    : 'border-[var(--sage-border)] grayscale'
                }`}
              >
                <span className="text-2xl text-[#1E2A26] dark:text-slate-100">
                  {BADGE_ICONS[b.id] ?? <Star size={20} />}
                </span>
                <div>
                  <div className="text-sm font-extrabold">{b.name}</div>
                                                      <div className="text-xs">{b.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
