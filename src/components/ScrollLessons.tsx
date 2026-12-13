import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { QubiMascot, type QubiMood } from './QubiMascot';
import { TermTooltip } from './TermTooltip';
import { SectionDetails } from './SectionDetails';
import {
  applyCNOT,
    applySingleQubitMatrix,
    cAbsSq,
    createZeroState,
    getGateMatrix,
    isStateEntangled,
    type Complex,
  } from '../quantum/simulator';

gsap.registerPlugin(ScrollTrigger);

interface StoryBeat {
  title: string;
  body: string;
  mood: QubiMood;
  visualLabel: string;
  bar0: number;
  bar1: number;
  highlight: string;
}

interface ConceptStory {
  id: 'superposition' | 'entanglement' | 'interference' | 'measurement';
  title: string;
  tint: string;
  beats: StoryBeat[];
  miniTaskPrompt: string;
  recap: string;
}

const STORIES: ConceptStory[] = [
  {
    id: 'superposition',
    title: 'Superposition',
    tint: 'tint-mint',
    beats: [
      {
        title: '1. Meet Classical vs. Quantum',
        body: 'A regular bit is like a light switch—strictly 0 or 1. Right now Qubi is resting peacefully at |0⟩.',
        mood: 'sleepy',
        visualLabel: 'State: |0⟩ (100% certain)',
        bar0: 100,
        bar1: 0,
        highlight: 'Resting at North Pole',
      },
      {
        title: '2. Spin the Coin with Hadamard (H)',
        body: 'Apply an H gate and Qubi spins! While spinning, Qubi isn’t strictly 0 or 1—it holds both possibilities at once.',
        mood: 'superposition',
        visualLabel: 'State: (|0⟩ + |1⟩) / √2',
        bar0: 50,
        bar1: 50,
        highlight: 'Halfway on the Equator!',
      },
      {
        title: '3. Tilt the Odds with Angles',
        body: 'Superposition doesn’t have to be 50/50. Tilting Qubi gently creates 75/25 or 25/75 odds—more control over probabilities.',
        mood: 'superposition',
        visualLabel: 'State: √0.75|0⟩ + √0.25|1⟩',
        bar0: 75,
        bar1: 25,
        highlight: 'Custom probability blend',
      },
    ],
    miniTaskPrompt: 'Mini-task: Click "Apply H Gate" below to put Qubi into 50/50 superposition!',
    recap: 'Superposition lets a qubit hold a smooth blend of |0⟩ and |1⟩ until you measure it.',
  },
  {
    id: 'entanglement',
    title: 'Entanglement',
    tint: 'tint-mint',
    beats: [
      {
        title: '1. Two Separate Qubits',
        body: 'Before linking them, Qubi and its friend flip independently—knowing one tells you nothing about the other.',
        mood: 'sleepy',
        visualLabel: 'State: |00⟩ (Independent)',
        bar0: 100,
        bar1: 0,
        highlight: 'No connection yet',
      },
      {
        title: '2. Spin One, Link with CNOT',
        body: 'First spin Qubi with H. Then use a CNOT gate: "If Qubi is 1, flip your friend too!" Now they hold hands as one shared state.',
        mood: 'entangled',
        visualLabel: 'Bell Pair: (|00⟩ + |11⟩) / √2',
        bar0: 50,
        bar1: 50,
        highlight: 'Only 00 and 11 can occur!',
      },
      {
        title: '3. Instant Match',
        body: 'Even if you put Qubi and its friend miles apart, measuring one immediately tells you the other’s result.',
        mood: 'entangled',
        visualLabel: '100% Correlated Outcomes',
        bar0: 50,
        bar1: 50,
        highlight: 'Shared quantum fate',
      },
    ],
    miniTaskPrompt: 'Mini-task: Flip Qubi with H, then click "Link with CNOT" to entangle!',
    recap: 'Entangled qubits act like one shared coin toss—measuring one decides its partner.',
  },
  {
    id: 'interference',
    title: 'Interference',
    tint: 'tint-sky',
    beats: [
      {
        title: '1. Why Quantum Isn’t Just Random',
        body: 'If qubits only rolled dice, they wouldn’t beat regular computers. The secret weapon is wave phase (+ vs −).',
        mood: 'superposition',
        visualLabel: '|+⟩ = (|0⟩ + |1⟩) / √2',
        bar0: 50,
        bar1: 50,
        highlight: 'Positive phase (+)',
      },
      {
        title: '2. Flip the Hidden Phase with Z',
        body: 'Applying Z turns +|1⟩ into −|1⟩. Notice the 50/50 bar chart doesn’t move yet—the sign is hidden!',
        mood: 'superposition',
        visualLabel: '|−⟩ = (|0⟩ − |1⟩) / √2',
        bar0: 50,
        bar1: 50,
        highlight: 'Hidden minus sign (−)',
      },
      {
        title: '3. Waves Cancel & Amplify!',
        body: 'Apply a second H gate: the |0⟩ waves cancel to zero, while the |1⟩ waves double up—landing at 100% |10⟩ (first qubit 1)!',
                mood: 'awake',
                visualLabel: 'H · Z · H |00⟩ = |10⟩ (100% on q0)',
                bar0: 0,
                bar1: 100,
                highlight: 'Constructive interference!',
              },
            ],
            miniTaskPrompt: 'Mini-task: Click Apply H Gate, then Apply Z (Phase Flip), then Apply H Gate again to steer the first qubit to 100% |10⟩!',
    recap: 'Quantum algorithms choreograph interference so wrong answers cancel out and the right answer wins.',
  },
  {
    id: 'measurement',
    title: 'Measurement',
    tint: 'tint-violet',
    beats: [
      {
        title: '1. Before You Peek',
        body: 'While unobserved, Qubi stays in a smooth wave of possibilities with phase and interference intact.',
        mood: 'superposition',
        visualLabel: 'Unmeasured Superposition',
        bar0: 50,
        bar1: 50,
        highlight: 'Smooth quantum wave',
      },
      {
        title: '2. The Tap of Measurement',
        body: 'Measuring forces nature to pick one classical answer: 0 (sleepy) or 1 (wide awake).',
                mood: 'awake',
                visualLabel: 'Collapsed to |10⟩ or |00⟩!',
                bar0: 0,
                bar1: 100,
                highlight: 'Wave collapsed',
              },
      {
        title: '3. Why We Run Many Shots',
        body: 'Because one measurement gives only a single 0 or 1, quantum computers run the circuit hundreds of times to see the pattern.',
        mood: 'cheering',
        visualLabel: '1000 shots reveal true odds',
        bar0: 50,
        bar1: 50,
        highlight: 'Probabilities emerge',
      },
    ],
    miniTaskPrompt: 'Mini-task: Spin Qubi with H, then click "Measure!" to watch it collapse to |10⟩ or |00⟩.',
        recap: 'Measurement turns fragile quantum possibilities into a single solid classical 0 or 1.',
  },
];

interface ScrollLessonsProps {
  completedLessons: string[];
  onCompleteLesson: (lessonId: string) => void;
}

export const ScrollLessons: React.FC<ScrollLessonsProps> = ({
  completedLessons,
  onCompleteLesson,
}) => {
  const [activeStoryId, setActiveStoryId] = useState<ConceptStory['id']>('superposition');
  const [activeBeat, setActiveBeat] = useState(0);
  const beatRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Mini-task live state
    const [miniState, setMiniState] = useState<Complex[]>(() => createZeroState(2));
    const [miniMeasured, setMiniMeasured] = useState<0 | 1 | null>(null);
    const [miniLog, setMiniLog] = useState<string[]>([]);

  const story = STORIES.find((s) => s.id === activeStoryId) ?? STORIES[0];
  const beat = story.beats[activeBeat] ?? story.beats[0];

  // Reset mini-task on story switch
  useEffect(() => {
    setActiveBeat(0);
    setMiniState(createZeroState(2));
        setMiniMeasured(null);
    setMiniLog([]);
  }, [activeStoryId]);

  // GSAP ScrollTrigger wiring across story beats
  useEffect(() => {
    const ctx = gsap.context(() => {
      beatRefs.current.forEach((el, idx) => {
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 62%',
          end: 'bottom 38%',
          onEnter: () => setActiveBeat(idx),
          onEnterBack: () => setActiveBeat(idx),
        });
      });
    });
    return () => ctx.revert();
  }, [activeStoryId]);

  const p0 = Math.round((cAbsSq(miniState[0]) + cAbsSq(miniState[1])) * 100);
    const p1 = Math.round((cAbsSq(miniState[2]) + cAbsSq(miniState[3])) * 100);
    const miniIsEntangled = isStateEntangled(miniState, 2);

    const isMiniComplete =
      (story.id === 'superposition' && Math.abs(p0 - 50) <= 2) ||
      (story.id === 'entanglement' && miniIsEntangled) ||
      (story.id === 'interference' && p1 >= 98 && miniLog.includes('Z')) ||
      (story.id === 'measurement' && miniMeasured !== null);

  useEffect(() => {
    if (isMiniComplete && !completedLessons.includes(story.id)) {
      onCompleteLesson(story.id);
    }
  }, [isMiniComplete, completedLessons, story.id, onCompleteLesson]);

  return (
    <div className="space-y-5">
      {/* Story Selector Pills */}
      <div className="sage-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-black">Scroll-Driven Concept Stories</h2>
            <SectionDetails
              label="Scroll-driven concept stories"
              details="Scroll gently through each story—or click any beat—to watch Qubi and the circuit stage react. There are four stories: superposition, entanglement, interference, and measurement."
            />
          </div>
          <p className="text-xs opacity-75">
            Scroll gently through each story—or click any beat—to watch Qubi &amp; the circuit stage react!
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {STORIES.map((s) => {
            const done = completedLessons.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveStoryId(s.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition ${
                  activeStoryId === s.id
                    ? 'bg-[#1F5A4A] text-white'
                    : 'bg-[var(--sage-card-alt)] hover:bg-[#1F5A4A]/15'
                }`}
              >
                {done && <CheckCircle2 size={13} className="text-emerald-300" />}
                {s.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scroll-Driven Split View */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left: Scrollable Story Beats */}
        <div className="lg:col-span-6 space-y-5">
          {story.beats.map((b, idx) => (
            <div
              key={b.title}
              ref={(el) => {
                beatRefs.current[idx] = el;
              }}
              onClick={() => setActiveBeat(idx)}
              className={`sage-card p-6 cursor-pointer transition-all ${
                activeBeat === idx
                  ? 'ring-2 ring-[#1F5A4A] shadow-lg'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${story.tint} text-[#1E2A26] dark:text-slate-100 mb-2`}>
                Beat {idx + 1} of {story.beats.length}
              </span>
              <h3 className="text-lg font-extrabold mb-2">{b.title}</h3>
              <p className="text-sm leading-relaxed opacity-90">{b.body}</p>
            </div>
          ))}

          {/* Hands-on Mini-Task */}
          <div className="sage-card p-6 border-2 border-[#1F5A4A]/30">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles size={17} className="text-violet-500" />
              <h3 className="text-base font-extrabold">Hands-on Mini-Task</h3>
            </div>
            <p className="text-sm opacity-85 mb-4">{story.miniTaskPrompt}</p>

            <div className="flex flex-wrap gap-2 mb-4">
              {(story.id === 'superposition' || story.id === 'interference' || story.id === 'measurement') && (
                <button
                  type="button"
                  onClick={() => {
                    setMiniMeasured(null);
                    setMiniState((prev) => applySingleQubitMatrix(prev, 2, 0, getGateMatrix('H')));
                    setMiniLog((l) => [...l, 'H']);
                  }}
                  className="btn-sage px-4 py-2 text-xs"
                >
                  Apply H Gate
                </button>
              )}
              {story.id === 'interference' && (
                <button
                  type="button"
                  onClick={() => {
                    setMiniState((prev) => applySingleQubitMatrix(prev, 2, 0, getGateMatrix('Z')));
                    setMiniLog((l) => [...l, 'Z']);
                  }}
                  className="px-4 py-2 rounded-full bg-violet-700 text-white text-xs font-bold hover:brightness-110"
                >
                  Apply Z (Phase Flip)
                </button>
              )}
              {story.id === 'entanglement' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMiniState((prev) => applySingleQubitMatrix(prev, 2, 0, getGateMatrix('H')));
                      setMiniLog((l) => [...l, 'H']);
                    }}
                    className="btn-sage px-4 py-2 text-xs"
                  >
                    1. Spin Qubi (H)
                  </button>
                  <button
                                      type="button"
                                      onClick={() => {
                                        if (!miniLog.includes('H')) return;
                                        setMiniState((prev) => applyCNOT(prev, 2, 0, 1));
                                                                                setMiniLog((l) => [...l, 'CNOT']);
                                                                              }}
                                      disabled={!miniLog.includes('H')}
                                      className="btn-violet px-4 py-2 text-xs disabled:opacity-40 disabled:cursor-not-allowed"
                                    >
                                      2. Link with CNOT
                                    </button>
                </>
              )}
              {story.id === 'measurement' && (
                <button
                  type="button"
                  onClick={() => {
                                      const outcome: 0 | 1 = Math.random() * 100 < p0 ? 0 : 1;
                                      const collapsed = createZeroState(2);
                                      collapsed[outcome === 0 ? 0 : 2] = { re: 1, im: 0 };
                                      setMiniState(collapsed);
                                      setMiniMeasured(outcome);
                                      setMiniLog((l) => [...l, 'M']);
                                    }}
                  className="btn-violet px-4 py-2 text-xs"
                >
                  Measure!
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMiniState(createZeroState(2));
                      setMiniMeasured(null);
                  setMiniLog([]);
                }}
                className="px-3.5 py-2 rounded-full border border-[var(--sage-border)] text-xs font-bold"
              >
                Reset
              </button>
            </div>

            <div className="text-xs font-mono-code bg-[var(--sage-card-alt)] p-3 rounded-xl flex flex-wrap justify-between gap-2">
              <span>|0⟩: {miniMeasured !== null ? (miniMeasured === 0 ? '100%' : '0%') : `${p0}%`}</span>
              <span>|1⟩: {miniMeasured !== null ? (miniMeasured === 1 ? '100%' : '0%') : `${p1}%`}</span>
              {miniLog.length > 0 && <span>Gates: {miniLog.join(' → ')}</span>}
            </div>

            {isMiniComplete && (
              <div className="mt-4 p-3.5 rounded-2xl bg-[#1F5A4A]/12 border border-[#1F5A4A]/30 flex items-center gap-3">
                <QubiMascot mood="cheering" size={56} className="shrink-0" />
                <div className="text-xs leading-relaxed">
                  <strong className="block text-sm text-[#1F5A4A] dark:text-emerald-300">
                    Qubi Recap (+40 XP unlocked!)
                  </strong>
                  {story.recap}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Sticky Visual Stage */}
        <div className="lg:col-span-6 lg:sticky lg:top-6 lab-panel p-6 flex flex-col items-center text-center gap-5">
          <div className="w-full flex justify-between items-center text-xs">
            <span className="font-bold uppercase tracking-wider text-violet-400">
              <TermTooltip term={story.title}>{story.title}</TermTooltip> Stage
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-violet-400/15 text-violet-300 font-semibold">
              {beat.highlight}
            </span>
          </div>

          <QubiMascot mood={beat.mood} size={130} className="qubi-float" />

          <div className="font-mono-code text-sm font-bold text-violet-300 bg-[#0C0814] px-4 py-2 rounded-full border border-violet-500/25">
            {beat.visualLabel}
          </div>

          {/* Live animated dual probability bar */}
          <div className="w-full space-y-2.5 text-left text-xs">
            <div>
              <div className="flex justify-between font-mono-code mb-1">
                <span className="text-emerald-300">{story.id === 'entanglement' && activeBeat > 0 ? '|00⟩' : '|0⟩'}</span>
                <span className="text-violet-300">{beat.bar0}%</span>
              </div>
              <div className="h-3 rounded-full bg-[#0C0814] overflow-hidden border border-violet-500/20">
                <div
                  className="h-full rounded-full bg-[#469A82] transition-all duration-500"
                  style={{ width: `${beat.bar0}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between font-mono-code mb-1">
                <span className="text-violet-300">{story.id === 'entanglement' && activeBeat > 0 ? '|11⟩' : '|1⟩'}</span>
                <span className="text-violet-300">{beat.bar1}%</span>
              </div>
              <div className="h-3 rounded-full bg-[#0C0814] overflow-hidden border border-violet-500/20">
                <div
                  className="h-full rounded-full bg-[#A855F7] transition-all duration-500"
                  style={{ width: `${beat.bar1}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            {story.beats.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveBeat(idx)}
                aria-label={`Jump to beat ${idx + 1}`}
                className={`h-2.5 rounded-full transition-all ${
                  activeBeat === idx ? 'w-8 bg-violet-400' : 'w-2.5 bg-violet-500/30'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
