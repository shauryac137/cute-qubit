export interface SkillNode {
  id: string;
  title: string;
  desc: string;
  xpRequired: number;
  icon: string;
  tint: 'violet' | 'mint' | 'sky';
}

export interface BadgeDef {
  id: string;
  name: string;
  desc: string;
  icon: string;
}

export interface UserProgress {
  xp: number;
  streakDays: number;
  lastVisitDate: string;
  completedLessons: string[];
  completedQuizzes: string[];
  puzzleStars: Record<string, number>; // puzzleId -> 1..3 stars
  unlockedBadges: string[];
  reducedMotionOverride: boolean;
}

export const SKILL_TREE: SkillNode[] = [
  {
    id: 'skill-bits',
    title: 'Qubit Basics',
    desc: 'Meet Qubi & explore |0⟩, |1⟩, and the Bloch sphere.',
    xpRequired: 0,
    icon: '🫧',
    tint: 'mint',
  },
  {
    id: 'skill-superposition',
    title: 'Superposition',
    desc: 'Spin Qubi halfway with Hadamard & understand probabilities.',
    xpRequired: 40,
    icon: '🪙',
    tint: 'violet',
  },
  {
    id: 'skill-interference',
    title: 'Phase & Interference',
    desc: 'Steer quantum waves with Z, S, and T gates.',
    xpRequired: 100,
    icon: '🌊',
    tint: 'sky',
  },
  {
    id: 'skill-entanglement',
    title: 'Entanglement',
    desc: 'Link qubits with CNOT & test Bell pair correlations.',
    xpRequired: 160,
    icon: '🤝',
    tint: 'violet',
  },
  {
    id: 'skill-algorithms',
    title: 'Quantum Algorithms',
    desc: "Step through Deutsch-Jozsa, Grover's Search, and Shor's.",
    xpRequired: 240,
    icon: '🧭',
    tint: 'mint',
  },
  {
    id: 'skill-noise',
    title: 'Noise & Error Correction',
    desc: 'Tame decoherence with the 3-qubit repetition code.',
    xpRequired: 320,
    icon: '🛡️',
    tint: 'sky',
  },
];

export const BADGES: BadgeDef[] = [
  { id: 'first-spin', name: 'First Spin', desc: 'Complete your first interactive lesson', icon: '🌟' },
  { id: 'bloch-pilot', name: 'Bloch Pilot', desc: 'Rotate the 3D Bloch sphere & try gates', icon: '🧭' },
  { id: 'entangler', name: 'Quantum Matchmaker', desc: 'Create an entangled Bell pair', icon: '💞' },
  { id: 'quiz-whiz', name: 'Quiz Whiz', desc: 'Answer 3 quiz questions correctly', icon: '🎓' },
  { id: 'puzzle-master', name: '3-Star Tactician', desc: 'Earn 3 stars on any circuit puzzle', icon: '🏆' },
  { id: 'noise-buster', name: 'Error Buster', desc: 'Test the Pauli noise simulator', icon: '🛡️' },
  { id: 'lab-pilot', name: 'Lab Pilot', desc: 'Complete a guided lab practice', icon: '🧪' },
  { id: 'cryo-explorer', name: 'Cryo Explorer', desc: 'Tour all 5 thermal layers of the 3D dilution refrigerator', icon: '❄️' },
];

export const STORAGE_KEY = 'cute_qubit_progress_v1';
export const CORRUPT_PROGRESS_KEY = 'cute_qubit_progress_v1.corrupt';

function todayStr(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function toFiniteNumber(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value === 'string' && value.trim() !== '') {
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

function asNonNegativeNumber(value: unknown, fallback: number): number {
  const n = toFiniteNumber(value);
  return n !== null && n >= 0 ? n : fallback;
}

function asIntegerInRange(
  value: unknown,
  min: number,
  max: number,
  fallback: number,
): number {
  const n = toFiniteNumber(value);
  if (n === null) return fallback;
  const rounded = Math.round(n);
  return rounded >= min && rounded <= max ? rounded : fallback;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string' && item.length > 0);
}

function asUniqueStringArray(value: unknown): string[] {
  return [...new Set(asStringArray(value))];
}

function sanitizePuzzleStars(value: unknown): Record<string, number> {
  if (!isRecord(value)) return {};
  const out: Record<string, number> = {};
  for (const [key, raw] of Object.entries(value)) {
    const stars = asIntegerInRange(raw, 1, 3, 0);
    if (stars > 0) out[key] = stars;
  }
  return out;
}

function sanitizeProgress(parsed: unknown): UserProgress {
  const defaults = getDefaultProgress();
  if (!isRecord(parsed)) return defaults;

  const lastVisitDate =
    typeof parsed.lastVisitDate === 'string' && !Number.isNaN(Date.parse(parsed.lastVisitDate))
      ? parsed.lastVisitDate
      : defaults.lastVisitDate;

  return {
    xp: asNonNegativeNumber(parsed.xp, defaults.xp),
    streakDays: asIntegerInRange(parsed.streakDays, 0, 3650, defaults.streakDays),
    lastVisitDate,
    completedLessons: asUniqueStringArray(parsed.completedLessons),
        completedQuizzes: asUniqueStringArray(parsed.completedQuizzes),
        puzzleStars: sanitizePuzzleStars(parsed.puzzleStars),
        unlockedBadges: asUniqueStringArray(parsed.unlockedBadges).filter((id) =>
          BADGES.some((badge) => badge.id === id),
        ),
    reducedMotionOverride: parsed.reducedMotionOverride === true,
  };
}

export function getDefaultProgress(): UserProgress {
  return {
    xp: 0,
    streakDays: 0,
    lastVisitDate: todayStr(),
    completedLessons: [],
    completedQuizzes: [],
    puzzleStars: {},
    unlockedBadges: [],
    reducedMotionOverride: false,
  };
}

export function loadProgress(): UserProgress {
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return getDefaultProgress();
  }
  if (!raw) return getDefaultProgress();

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    // Preserve the unreadable payload so a corrupt save can be inspected or
    // restored manually instead of being overwritten by the next autosave.
    try {
      window.localStorage.setItem(CORRUPT_PROGRESS_KEY, raw);
    } catch {
      // Best-effort backup only.
    }
    return getDefaultProgress();
  }

  try {
      const clean = sanitizeProgress(parsed);
      const today = todayStr();
      const isLegacyGuestDefault =
        clean.xp === 20 &&
        clean.streakDays === 1 &&
        clean.completedLessons.length === 0 &&
        clean.completedQuizzes.length === 0 &&
        Object.keys(clean.puzzleStars).length === 0 &&
        clean.unlockedBadges.length === 0;
      if (isLegacyGuestDefault) {
        clean.xp = 0;
        clean.streakDays = 0;
        clean.lastVisitDate = today;
        saveProgress(clean);
      } else if (clean.lastVisitDate !== today) {
        const prev = new Date(`${clean.lastVisitDate}T00:00:00`).getTime();
        const now = new Date(`${today}T00:00:00`).getTime();
        const diffDays = Math.round((now - prev) / (1000 * 60 * 60 * 24));
        clean.streakDays = diffDays === 1 ? clean.streakDays + 1 : 1;
        clean.lastVisitDate = today;
      }
      return clean;
    } catch {
      return getDefaultProgress();
    }
  }

export function saveProgress(progress: UserProgress): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

export function getLevelInfo(xp: number): {
  level: number;
  title: string;
  intoLevel: number;
  levelSpan: number;
} {
  const levelSpan = 100;
  const level = Math.floor(xp / levelSpan) + 1;
  const titles = [
    'Curious Sprout',
    'Qubit Friend',
    'Wave Rider',
    'Gate Crafter',
    'Entanglement Guide',
    'Quantum Pathfinder',
  ];
  const index = Math.min(level - 1, titles.length - 1);
  return {
    level,
    title: titles[index],
    intoLevel: xp % levelSpan,
    levelSpan,
  };
}
