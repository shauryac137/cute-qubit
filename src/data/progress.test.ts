import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  BADGES,
  CORRUPT_PROGRESS_KEY,
  getDefaultProgress,
  loadProgress,
  saveProgress,
  STORAGE_KEY,
  type UserProgress,
} from './progress';

function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
    clear: () => map.clear(),
    key: (index) => Array.from(map.keys())[index] ?? null,
    get length() {
      return map.size;
    },
  } as Storage;
}

function localDay(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

beforeEach(() => {
  vi.stubGlobal('window', { localStorage: memoryStorage() });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('progress persistence', () => {
  it('sanitizes corrupted or wrong-typed stored progress instead of crashing', () => {
    const defaults = getDefaultProgress();
    const corrupted = {
      ...defaults,
      xp: '155',
      streakDays: null,
      lastVisitDate: 'not-a-date',
      completedLessons: null,
      completedQuizzes: {},
      puzzleStars: { p1: 5, p2: -1, p3: '2' },
      unlockedBadges: [BADGES[0].id, 'not-a-real-badge'],
      reducedMotionOverride: 'yes',
    } as unknown as UserProgress;
    saveProgress(corrupted);

    const loaded = loadProgress();
    expect(loaded.xp).toBe(155);
    expect(loaded.streakDays).toBe(0);
    expect(loaded.lastVisitDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(loaded.completedLessons).toEqual([]);
    expect(loaded.completedQuizzes).toEqual([]);
    expect(loaded.puzzleStars).toEqual({ p3: 2 });
    expect(loaded.unlockedBadges).toEqual([BADGES[0].id]);
    expect(loaded.reducedMotionOverride).toBe(false);
  });

  it('resets the old guest default instead of showing it as progress', () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        xp: 20,
        streakDays: 1,
        lastVisitDate: localDay(new Date()),
        completedLessons: [],
        completedQuizzes: [],
        puzzleStars: {},
        unlockedBadges: [],
        reducedMotionOverride: false,
      }),
    );
    const loaded = loadProgress();
    expect(loaded.xp).toBe(0);
    expect(loaded.streakDays).toBe(0);
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY)!).xp).toBe(0);
  });

  it('returns defaults for corrupt JSON and keeps a recoverable backup', () => {
    window.localStorage.setItem(STORAGE_KEY, '{not json');
    expect(loadProgress()).toEqual(getDefaultProgress());
    expect(window.localStorage.getItem(CORRUPT_PROGRESS_KEY)).toBe('{not json');
  });

  it('deduplicates repeated ids while keeping valid progress', () => {
    const defaults = getDefaultProgress();
    saveProgress({
      ...defaults,
      completedLessons: ['lesson-a', 'lesson-a', 'lesson-b'],
      completedQuizzes: ['quiz-a', 'quiz-a'],
      unlockedBadges: [BADGES[0].id, BADGES[0].id],
    } as unknown as UserProgress);
    const loaded = loadProgress();
    expect(loaded.completedLessons).toEqual(['lesson-a', 'lesson-b']);
    expect(loaded.completedQuizzes).toEqual(['quiz-a']);
    expect(loaded.unlockedBadges).toEqual([BADGES[0].id]);
  });

  it('coerces numeric strings for xp and keeps known puzzle stars', () => {
    const defaults = getDefaultProgress();
    saveProgress({
      ...defaults,
      xp: '321',
      puzzleStars: { 'puzzle-1': 3, 'puzzle-2': 0 },
    } as unknown as UserProgress);
    const loaded = loadProgress();
    expect(loaded.xp).toBe(321);
    expect(loaded.puzzleStars).toEqual({ 'puzzle-1': 3 });
  });

  it('increments a streak for yesterday and resets after a gap', () => {
    const defaults = getDefaultProgress();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    saveProgress({ ...defaults, lastVisitDate: localDay(yesterday), streakDays: 5 });
    expect(loadProgress().streakDays).toBe(6);

    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
    saveProgress({ ...defaults, lastVisitDate: localDay(twoDaysAgo), streakDays: 9 });
    expect(loadProgress().streakDays).toBe(1);
  });

  it('reports save failures instead of pretending progress was stored', () => {
    vi.stubGlobal('window', {
      localStorage: {
        getItem: () => null,
        setItem: () => {
          throw new Error('quota');
        },
        removeItem: () => undefined,
        clear: () => undefined,
        key: () => null,
        length: 0,
      } as Storage,
    });
    expect(saveProgress(getDefaultProgress())).toBe(false);
  });
});