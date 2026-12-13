import React, { useMemo, useState } from 'react';
import { GraduationCap, HelpCircle, Puzzle, RotateCcw, Star } from 'lucide-react';
import { PUZZLE_CHALLENGES, QUIZ_QUESTIONS } from '../data/challenges';
import { simulateCircuit, type CircuitOp } from '../quantum/simulator';
import { CircuitCanvas } from './CircuitCanvas';
import { ProbabilityChart } from './ProbabilityChart';
import { QubiMascot } from './QubiMascot';
import { SectionDetails } from './SectionDetails';

interface ChallengesViewProps {
  completedQuizzes: string[];
  puzzleStars: Record<string, number>;
  onQuizPassed: (quizId: string, xp: number) => void;
  onPuzzleSolved: (puzzleId: string, stars: number, xp: number) => void;
}

export const ChallengesView: React.FC<ChallengesViewProps> = ({
  completedQuizzes,
  puzzleStars,
  onQuizPassed,
  onPuzzleSolved,
}) => {
  const [mode, setMode] = useState<'puzzles' | 'quizzes'>('puzzles');

  // Puzzle state
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [puzzleOps, setPuzzleOps] = useState<CircuitOp[]>([]);
  const [showHint, setShowHint] = useState(false);

  // Quiz state
  const [quizIdx, setQuizIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  const puzzle = PUZZLE_CHALLENGES[puzzleIdx];
  const puzzleState = useMemo(
    () => simulateCircuit(puzzle.numQubits, puzzleOps),
    [puzzle.numQubits, puzzleOps],
  );
  const puzzleEval = useMemo(
    () => puzzle.check(puzzleState, puzzle.numQubits, puzzleOps),
    [puzzle, puzzleState, puzzleOps],
  );

  const earnedStars = useMemo(() => {
    if (!puzzleEval.passed) return 0;
    const count = puzzleOps.length;
    if (count <= puzzle.parGates) return 3;
    if (count <= puzzle.parGates + 1) return 2;
    return 1;
  }, [puzzleEval.passed, puzzleOps.length, puzzle.parGates]);

  const handleCheckAndSavePuzzle = () => {
    if (puzzleEval.passed) {
      onPuzzleSolved(puzzle.id, earnedStars, puzzle.xp);
    }
  };

  const quiz = QUIZ_QUESTIONS[quizIdx];
    const quizCorrect = selectedOption === quiz.correctIndex;
    const puzzleClaimed = (puzzleStars[puzzle.id] ?? 0) > 0;
    const quizCompleted = completedQuizzes.includes(quiz.id);

  return (
    <div className="space-y-5">
      {/* Header Toggle */}
      <div className="sage-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-black">Quizzes &amp; Circuit Puzzles</h2>
          <SectionDetails
            label="Quizzes & circuit puzzles"
            details="Beat the par gate count for 3 stars, or test your intuition with Qubi’s quick quizzes!"
          />
        </div>
          <p className="text-xs opacity-75">
            Beat the par gate count for 3 stars, or test your intuition with Qubi’s quick quizzes!
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setMode('puzzles')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition ${
              mode === 'puzzles' ? 'btn-sage' : 'bg-[var(--sage-card-alt)] border border-[var(--sage-border)]'
            }`}
          >
            <Puzzle size={14} /> Circuit Puzzles ({Object.keys(puzzleStars).length}/{PUZZLE_CHALLENGES.length})
          </button>
          <button
            type="button"
            onClick={() => setMode('quizzes')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition ${
              mode === 'quizzes' ? 'btn-sage' : 'bg-[var(--sage-card-alt)] border border-[var(--sage-border)]'
            }`}
          >
            <GraduationCap size={14} /> Quick Quizzes ({completedQuizzes.length}/{QUIZ_QUESTIONS.length})
          </button>
        </div>
      </div>

      {mode === 'puzzles' ? (
        <div className="space-y-5">
          {/* Puzzle Selector Strip */}
          <div className="flex flex-wrap gap-2">
            {PUZZLE_CHALLENGES.map((p, idx) => {
              const stars = puzzleStars[p.id] ?? 0;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setPuzzleIdx(idx);
                    setPuzzleOps([]);
                    setShowHint(false);
                  }}
                  className={`px-3.5 py-2 rounded-2xl text-xs font-bold border transition flex items-center gap-2 ${
                    idx === puzzleIdx
                      ? 'bg-[#1F5A4A] text-white border-[#1F5A4A]'
                      : 'sage-card hover:border-[#1F5A4A]/30'
                  }`}
                >
                  <span>Puzzle {idx + 1}</span>
                  <span className="flex items-center gap-0.5 text-violet-400">
                    {[1, 2, 3].map((s) => (
                      <Star key={s} size={11} fill={s <= stars ? 'currentColor' : 'none'} />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Puzzle Briefing */}
          <div className="sage-card p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="px-2.5 py-0.5 rounded-full tint-mint text-[#1E2A26] dark:text-slate-100">
                  Par: {puzzle.parGates} gates
                </span>
                <span className="px-2.5 py-0.5 rounded-full tint-mint text-[#1E2A26] dark:text-slate-100">
                  Used: {puzzleOps.length} gates
                </span>
                <span className="px-2.5 py-0.5 rounded-full tint-violet text-[#1E2A26] dark:text-slate-100">
                  +{puzzle.xp} XP
                </span>
              </div>
              <h3 className="text-lg font-black">{puzzle.title}</h3>
              <p className="text-sm opacity-80">{puzzle.description}</p>
              {showHint && (
                <p className="text-xs bg-violet-500/15 border border-violet-500/30 rounded-xl px-3 py-2 text-violet-800 dark:text-violet-300">
                  <strong>Hint:</strong> {puzzle.hint}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full border border-[var(--sage-border)] text-xs font-bold"
              >
                <HelpCircle size={14} /> {showHint ? 'Hide Hint' : 'Hint'}
              </button>
              <button
                type="button"
                onClick={() => setPuzzleOps([])}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full border border-[var(--sage-border)] text-xs font-bold"
              >
                <RotateCcw size={14} /> Replay
              </button>
            </div>
          </div>

          {/* Feedback Card */}
          <div
            className={`sage-card p-4 flex flex-wrap items-center justify-between gap-4 border-2 ${
              puzzleEval.passed ? 'border-emerald-500/60 bg-emerald-500/10' : 'border-[var(--sage-border)]'
            }`}
          >
            <div className="flex items-center gap-3">
              <QubiMascot mood={puzzleEval.passed ? 'cheering' : 'superposition'} size={62} />
              <div>
                <div className="text-sm font-extrabold">
                  {puzzleEval.passed ? 'Puzzle Solved!' : 'Keep tinkering!'}
                </div>
                <p className="text-xs opacity-85">{puzzleEval.message}</p>
              </div>
            </div>

            {puzzleEval.passed && (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 text-violet-400">
                  {[1, 2, 3].map((s) => (
                    <Star key={s} size={20} fill={s <= earnedStars ? 'currentColor' : 'none'} />
                  ))}
                </div>
                {puzzleClaimed ? (
                                  <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                                    Claimed — best {puzzleStars[puzzle.id] ?? 0}★
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={handleCheckAndSavePuzzle}
                                    className="btn-sage px-4 py-2 text-xs"
                                  >
                                    Claim {earnedStars}★ &amp; +{puzzle.xp} XP
                                  </button>
                                )}
              </div>
            )}
          </div>

          {/* Circuit + Probabilities */}
          <div className="grid lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7">
              <CircuitCanvas
                numQubits={puzzle.numQubits}
                numSteps={puzzle.numSteps}
                ops={puzzleOps}
                allowedGates={puzzle.allowedGates}
                onChangeOps={setPuzzleOps}
              />
            </div>
            <div className="lg:col-span-5">
              <ProbabilityChart numQubits={puzzle.numQubits} state={puzzleState} />
            </div>
          </div>
        </div>
      ) : (
        /* QUIZZES */
        <div className="grid lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 sage-card p-6 space-y-4">
            <div className="flex items-center justify-between text-xs font-bold opacity-75">
              <span>
                Question {quizIdx + 1} of {QUIZ_QUESTIONS.length}
              </span>
              <span>{quizCompleted ? 'Completed ✓' : `+${quiz.xp} XP`}</span>
            </div>

            <h3 className="text-lg font-extrabold">{quiz.question}</h3>

            <div className="space-y-2.5">
              {quiz.options.map((opt, idx) => {
                const isPicked = selectedOption === idx;
                const isRight = idx === quiz.correctIndex;
                let style = 'bg-[var(--sage-card-alt)] border-[var(--sage-border)] hover:border-[#1F5A4A]';
                                if (quizCompleted) {
                                  if (isRight) style = 'bg-emerald-500/15 border-emerald-500 text-emerald-900 dark:text-emerald-200';
                                } else if (selectedOption !== null) {
                                  if (isRight) style = 'bg-emerald-500/15 border-emerald-500 text-emerald-900 dark:text-emerald-200';
                                  else if (isPicked) style = 'bg-rose-500/15 border-rose-500 text-rose-900 dark:text-rose-200';
                                }
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                                          if (quizCompleted) return;
                                          setSelectedOption(idx);
                                          if (idx === quiz.correctIndex) {
                                            onQuizPassed(quiz.id, quiz.xp);
                                          }
                                        }}
                                        disabled={quizCompleted}
                    className={`w-full text-left p-3.5 rounded-2xl border text-sm font-semibold transition ${style}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {quizCompleted ? (
                          <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500 text-xs leading-relaxed">
                            <strong>Completed ✓</strong> Correct answer: {quiz.options[quiz.correctIndex]}. {quiz.explanation}
                          </div>
                        ) : selectedOption !== null ? (
                          <div className="p-4 rounded-2xl bg-[var(--sage-card-alt)] border border-[var(--sage-border)] text-xs leading-relaxed">
                            <strong>{quizCorrect ? 'Spot on!' : 'Almost!'}</strong>
                            {quiz.explanation}
                          </div>
                        ) : null}

            <div className="flex justify-between pt-2">
              <button
                type="button"
                disabled={quizIdx === 0}
                onClick={() => { setQuizIdx((i) => i - 1); setSelectedOption(null); }}
                className="px-4 py-2 rounded-full border border-[var(--sage-border)] text-xs font-bold disabled:opacity-40"
              >
                ← Previous
              </button>
              <button
                type="button"
                disabled={quizIdx === QUIZ_QUESTIONS.length - 1}
                onClick={() => { setQuizIdx((i) => i + 1); setSelectedOption(null); }}
                className="btn-sage px-4 py-2 text-xs disabled:opacity-40"
              >
                Next Question →
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 sage-card p-6 flex flex-col items-center text-center gap-3">
            <QubiMascot
              mood={selectedOption === null ? 'superposition' : quizCorrect ? 'cheering' : 'sleepy'}
              size={105}
            />
            <h4 className="font-extrabold text-base">
              {selectedOption === null
                ? 'Qubi is cheering for you!'
                : quizCorrect
                  ? 'Woohoo! You nailed it!'
                  : 'No worries—check the note and try the next one!'}
            </h4>
          </div>
        </div>
      )}
    </div>
  );
};
