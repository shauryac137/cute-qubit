import React from 'react';

interface ProgressBarProps {
  value: number; // 0..100
  label?: string;
  tone?: 'sage' | 'violet';
  heightClass?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  label,
  tone = 'sage',
  heightClass = 'h-2.5',
}) => {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className="w-full">
      {label && (
        <div className="flex justify-between text-xs font-semibold mb-1 opacity-80">
          <span>{label}</span>
          <span>{Math.round(clamped)}%</span>
        </div>
      )}
      <div
        className={`w-full ${heightClass} rounded-full overflow-hidden ${
          tone === 'violet' ? 'bg-[#A855F7]/15 border border-violet-500/20' : 'bg-[#1F5A4A]/15'
        }`}
        role="progressbar"
                aria-label={label ?? 'Progress'}
                aria-valuetext={`${Math.round(clamped)}%`}
                aria-valuenow={Math.round(clamped)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            tone === 'violet'
                          ? 'bg-[#A855F7]'
                          : 'bg-[#469A82]'
          }`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
};
