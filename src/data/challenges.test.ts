import { describe, expect, it } from 'vitest';
import { createZeroState } from '../quantum/simulator';
import { PUZZLE_CHALLENGES, QUIZ_QUESTIONS } from './challenges';

describe('challenge copy', () => {
  it('describes the Bell-pair CNOT direction correctly', () => {
    const quiz = QUIZ_QUESTIONS.find((q) => q.id === 'q-entanglement');
    expect(quiz?.explanation).toContain('CNOT(q0 → q1)');
    expect(quiz?.explanation).not.toContain('links q1 to q0');
  });

  it('describes the GHZ target as 50/50 |000> and |111>', () => {
    const puzzle = PUZZLE_CHALLENGES.find((p) => p.id === 'pz-ghz');
    const result = puzzle?.check(createZeroState(3), 3, []);
    expect(result?.passed).toBe(false);
    expect(result?.message).toContain('50% |000⟩ and |111⟩');
    expect(result?.message).not.toContain('011, 101');
  });
});