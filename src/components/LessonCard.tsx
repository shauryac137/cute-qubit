import React from 'react';
import { ArrowRight } from 'lucide-react';
import { ProgressBar } from './ProgressBar';

interface LessonCardProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  tint: 'violet' | 'mint' | 'sky';
  progress: number;
  completed?: boolean;
  onOpen: () => void;
}

export const LessonCard: React.FC<LessonCardProps> = ({
  title,
  subtitle,
  icon,
  tint,
  progress,
  completed = false,
  onOpen,
}) => {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="sage-card sage-card-hover p-4 text-left w-full flex flex-col justify-between gap-3"
    >
      <div className="flex items-start justify-between gap-3">
        <div className={`w-11 h-11 rounded-2xl tint-${tint} grid place-items-center text-xl shrink-0`}>
          <span aria-hidden="true">{icon}</span>
        </div>
        <span
          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
            completed
              ? 'bg-[#1F5A4A] text-white'
              : 'bg-[#1F5A4A]/10 text-[#1F5A4A] dark:text-emerald-300'
          }`}
        >
          {completed ? 'Completed ✓' : `${Math.round(progress)}%`}
        </span>
      </div>

      <div>
        <h4 className="font-bold text-base leading-snug">{title}</h4>
        <p className="text-xs opacity-75 mt-1 leading-relaxed">{subtitle}</p>
      </div>

      <div className="flex items-center gap-2 pt-1">
        <div className="flex-1">
          <ProgressBar value={progress} />
        </div>
        <ArrowRight size={15} className="opacity-60 shrink-0" />
      </div>
    </button>
  );
};
