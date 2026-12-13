import React, { useId } from 'react';

export type QubiMood = 'sleepy' | 'awake' | 'superposition' | 'entangled' | 'cheering' | 'loading';

interface QubiMascotProps {
  mood?: QubiMood;
  size?: number;
  label?: string;
  className?: string;
}

/**
 * Qubi — Cute round blobby qubit mascot in SVG.
 * Reacts to quantum states:
 * - sleepy: |0⟩ (peaceful closed eyes)
 * - awake: |1⟩ (wide awake bright eyes)
 * - superposition: violet/teal, giggly smile
 * - entangled: holding hands with a friend qubit
 */
export const QubiMascot: React.FC<QubiMascotProps> = ({
  mood = 'superposition',
  size = 96,
  label,
  className = '',
}) => {
  const isEntangled = mood === 'entangled';
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const violetId = `qubiViolet-${uid}`;
  const sageId = `qubiSage-${uid}`;
  const splitId = `qubiSplit-${uid}`;
    const viewWidth = isEntangled ? 190 : 120;
  const height = size;
  const width = isEntangled ? Math.round(size * (190 / 120)) : size;

  const altText =
    label ??
    (mood === 'sleepy'
      ? 'Qubi the qubit mascot looking sleepy in state |0⟩'
      : mood === 'awake'
        ? 'Qubi the qubit mascot wide awake in state |1⟩'
        : mood === 'entangled'
          ? 'Qubi holding hands with an entangled friend qubit'
          : 'Qubi the qubit mascot happy in superposition');

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${viewWidth} 120`}
      role="img"
      aria-label={altText}
      className={`select-none ${className}`}
    >
      <defs>
        <radialGradient id={violetId} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFE09E" />
          <stop offset="65%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#7E22CE" />
        </radialGradient>
        <radialGradient id={sageId} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#B6E3D4" />
          <stop offset="70%" stopColor="#5BB59B" />
          <stop offset="100%" stopColor="#1F5A4A" />
        </radialGradient>
        <linearGradient id={splitId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#D8B4FE" />
          <stop offset="50%" stopColor="#A855F7" />
          <stop offset="50%" stopColor="#72C9B0" />
          <stop offset="100%" stopColor="#1F5A4A" />
        </linearGradient>
              </defs>

      {/* Soft halo */}
      <circle
        cx="60"
        cy="62"
        r="44"
        fill={mood === 'sleepy' ? 'rgba(91,181,155,0.18)' : 'rgba(168, 85, 247,0.2)'}
      />

      {/* Entangled Partner Qubit + Hand-Hold */}
      {isEntangled && (
        <g>
          <path
            d="M 88 70 Q 100 58 112 70"
            fill="none"
            stroke="#D8B4FE"
            strokeWidth="4"
            strokeLinecap="round"
                      />
          <circle cx="100" cy="64" r="3.5" fill="#D8B4FE" />
          <g transform="translate(82, 12) scale(0.82)">
            <ellipse cx="60" cy="62" rx="38" ry="35" fill={`url(#${violetId})`} stroke="#FFE8B5" strokeWidth="2" />
            <circle cx="48" cy="57" r="6" fill="#1E2A26" />
            <circle cx="72" cy="57" r="6" fill="#1E2A26" />
            <circle cx="50" cy="55" r="2" fill="#FFF" />
            <circle cx="74" cy="55" r="2" fill="#FFF" />
            <path d="M 52 70 Q 60 77 68 70" fill="none" stroke="#1E2A26" strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="38" cy="66" rx="5" ry="3" fill="#FF8A80" opacity="0.55" />
            <ellipse cx="82" cy="66" rx="5" ry="3" fill="#FF8A80" opacity="0.55" />
          </g>
        </g>
      )}

      {/* Main Qubi Body */}
      <g>
        <path
          d="M 60 22 C 86 22 100 40 100 63 C 100 86 84 98 60 98 C 36 98 20 86 20 63 C 20 40 34 22 60 22 Z"
          fill={
            mood === 'sleepy'
              ? `url(#${sageId})`
              : mood === 'superposition' || mood === 'loading'
                ? `url(#${splitId})`
                : `url(#${violetId})`
          }
          stroke="#FFF8EB"
          strokeWidth="2.5"
        />
      </g>

      {/* Little Antenna */}
      <path d="M 60 22 L 60 12" stroke="#D8B4FE" strokeWidth="3" strokeLinecap="round" />
      <circle cx="60" cy="10" r="4.5" fill="#D8B4FE" />

      {/* Cheeks */}
      <ellipse cx="36" cy="68" rx="6" ry="3.5" fill="#FF8A80" opacity="0.55" />
      <ellipse cx="84" cy="68" rx="6" ry="3.5" fill="#FF8A80" opacity="0.55" />

      {/* Eyes & Mouth by Mood */}
      {mood === 'sleepy' && (
        <g>
          <path d="M 40 58 Q 46 63 52 58" fill="none" stroke="#1E2A26" strokeWidth="3" strokeLinecap="round" />
          <path d="M 68 58 Q 74 63 80 58" fill="none" stroke="#1E2A26" strokeWidth="3" strokeLinecap="round" />
          <circle cx="60" cy="72" r="3.2" fill="#1E2A26" />
          <text x="90" y="34" fill="#5BB59B" fontSize="13" fontWeight="800" fontFamily="Nunito, sans-serif">
            zZ
          </text>
        </g>
      )}

      {(mood === 'awake' || mood === 'entangled') && (
        <g>
          <circle cx="46" cy="57" r="7" fill="#1E2A26" />
          <circle cx="74" cy="57" r="7" fill="#1E2A26" />
          <circle cx="48.5" cy="54" r="2.5" fill="#FFFFFF" />
          <circle cx="76.5" cy="54" r="2.5" fill="#FFFFFF" />
          <path d="M 50 71 Q 60 79 70 71" fill="none" stroke="#1E2A26" strokeWidth="3.2" strokeLinecap="round" />
        </g>
      )}

      {(mood === 'superposition' || mood === 'loading') && (
        <g>
          <circle cx="46" cy="56" r="6.8" fill="#1E2A26" />
          <circle cx="74" cy="56" r="6.8" fill="#1E2A26" />
          <circle cx="48" cy="53.5" r="2.6" fill="#FFFFFF" />
          <circle cx="76" cy="53.5" r="2.6" fill="#FFFFFF" />
          {/* Giggly open D-smile */}
          <path d="M 50 69 Q 60 82 70 69 Z" fill="#1E2A26" />
          <path d="M 54 74 Q 60 77 66 74" fill="none" stroke="#FF8A80" strokeWidth="2.5" strokeLinecap="round" />
          <text x="95" y="34" fill="#D8B4FE" fontSize="13" fontWeight="900">✦</text>
          <text x="16" y="38" fill="#72C9B0" fontSize="12" fontWeight="900">✦</text>
        </g>
      )}

      {mood === 'cheering' && (
        <g>
          <path d="M 40 58 Q 46 50 52 58" fill="none" stroke="#1E2A26" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M 68 58 Q 74 50 80 58" fill="none" stroke="#1E2A26" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M 49 69 Q 60 83 71 69 Z" fill="#1E2A26" />
          <text x="93" y="30" fill="#D8B4FE" fontSize="14">✨</text>
        </g>
      )}
    </svg>
  );
};
