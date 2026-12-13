import React, { useMemo, useState } from 'react';
import { Cpu, SkipBack, SkipForward } from 'lucide-react';
import {
  formatBasis,
  getGroverIterations,
  type CircuitOp,
} from '../quantum/simulator';
import { TermTooltip } from './TermTooltip';
import { SectionDetails } from './SectionDetails';

interface AlgorithmsViewProps {
  onLoadCircuitInLab: (numQubits: number, ops: CircuitOp[]) => void;
}

type AlgoKey = 'grover' | 'deutsch' | 'shor';

export const AlgorithmsView: React.FC<AlgorithmsViewProps> = ({ onLoadCircuitInLab }) => {
  const [activeAlgo, setActiveAlgo] = useState<AlgoKey>('grover');

  // Grover state
  const [groverTarget, setGroverTarget] = useState(5); // |101>
  const [groverStep, setGroverStep] = useState(0);
  const groverFrames = useMemo(() => getGroverIterations(3, groverTarget), [groverTarget]);
    const groverIterations = groverFrames.length - 1;
    const groverFrame = groverFrames[groverStep];

  // Deutsch-Jozsa state
  const [djOracle, setDjOracle] = useState<'constant' | 'balanced'>('balanced');
  const [djStep, setDjStep] = useState(0);
  const djCaptions = [
    'Step 0: Start with query qubit q0 at |0⟩ and helper qubit q1 flipped to |1⟩.',
    'Step 1: Apply H to both qubits so q0 explores 0 and 1 at the same time!',
    djOracle === 'constant'
      ? 'Step 2 (Constant Oracle): Nothing changes q0’s phase, so q0 stays |+⟩.'
      : 'Step 2 (Balanced Oracle): CNOT kicks back a minus phase onto q0, turning |+⟩ into |−⟩!',
    djOracle === 'constant'
      ? 'Step 3: Final H interferes q0 back to |0⟩ (100% Constant detected in 1 query!).'
      : 'Step 3: Final H interferes q0 straight to |1⟩ (100% Balanced detected in 1 query!).',
  ];

  // Shor conceptual state
  const [shorStep, setShorStep] = useState(0);
  const shorPowers = [1, 7, 4, 13, 1, 7, 4, 13]; // 7^x mod 15 (period r = 4)
  const shorCaptions = [
    'Goal: Factor N = 15. Pick a random guess a = 7 and look at 7ˣ mod 15.',
    'Step 1: Put x in superposition—a quantum register evaluates 7ˣ mod 15 for many x at once!',
    'Step 2: Quantum Fourier Transform detects the repeating rhythm: period r = 4 (1, 7, 4, 13, repeat!).',
    'Step 3: Classical math turns period r = 4 into factors: gcd(7² − 1, 15) = 3 and gcd(7² + 1, 15) = 5. 15 = 3 × 5!',
  ];

  const handleOpenCircuit = () => {
    if (activeAlgo === 'grover') {
      // 2-qubit Grover search for |11> (1 iteration = 100% probability!)
      onLoadCircuitInLab(2, [
        { id: 'gr1', gate: 'H', target: 0, step: 0 },
        { id: 'gr2', gate: 'H', target: 1, step: 0 },
        { id: 'gr3', gate: 'CZ', control: 0, target: 1, step: 1 },
        { id: 'gr4', gate: 'H', target: 0, step: 2 },
        { id: 'gr5', gate: 'H', target: 1, step: 2 },
        { id: 'gr6', gate: 'X', target: 0, step: 3 },
        { id: 'gr7', gate: 'X', target: 1, step: 3 },
        { id: 'gr8', gate: 'CZ', control: 0, target: 1, step: 4 },
        { id: 'gr9', gate: 'X', target: 0, step: 5 },
        { id: 'gr10', gate: 'X', target: 1, step: 5 },
        { id: 'gr11', gate: 'H', target: 0, step: 6 },
        { id: 'gr12', gate: 'H', target: 1, step: 6 },
      ]);
      return;
    }
    if (activeAlgo === 'deutsch') {
      const ops: CircuitOp[] = [
        { id: 'dj1', gate: 'X', target: 1, step: 0 },
        { id: 'dj2', gate: 'H', target: 0, step: 1 },
        { id: 'dj3', gate: 'H', target: 1, step: 1 },
      ];
      if (djOracle === 'balanced') {
        ops.push({ id: 'dj4', gate: 'CNOT', control: 0, target: 1, step: 2 });
      }
      ops.push({ id: 'dj5', gate: 'H', target: 0, step: 3 });
      onLoadCircuitInLab(2, ops);
      return;
    }
    // Conceptual Shor periodic phase-kickback style demo
    onLoadCircuitInLab(3, [
      { id: 'sh1', gate: 'H', target: 0, step: 0 },
      { id: 'sh2', gate: 'H', target: 1, step: 0 },
      { id: 'sh3', gate: 'CNOT', control: 1, target: 2, step: 1 },
      { id: 'sh4', gate: 'H', target: 0, step: 2 },
      { id: 'sh5', gate: 'H', target: 1, step: 2 },
    ]);
  };

  return (
    <div className="space-y-5">
      {/* Header & Selector */}
      <div className="sage-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black">Quantum Algorithm Walkthroughs</h2>
          <p className="text-xs opacity-75">
            Step through famous algorithms visually, then inspect their real gates inside Circuit Lab!
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'grover', label: "Grover's Search" },
              { id: 'deutsch', label: 'Deutsch-Jozsa' },
              { id: 'shor', label: "Shor's (Conceptual)" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveAlgo(tab.id)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition ${
                activeAlgo === tab.id
                  ? 'bg-[#1F5A4A] text-white'
                  : 'bg-[var(--sage-card-alt)] border border-[var(--sage-border)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* GROVER */}
      {activeAlgo === 'grover' && (
        <div className="lab-panel p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-violet-400">
                Amplitude Amplification (3 Qubits = 8 Items)
              </span>
              <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-xl font-extrabold text-white">
                                <TermTooltip term="Grover's Search">Grover’s Search</TermTooltip>
                              </h3>
                              <SectionDetails
                                label="Grover's Search"
                                details="Grover's Search finds one marked item among N by repeating a quantum search step. With 3 qubits there are 8 items, and the algorithm amplifies the answer after a small number of iterations."
                              />
                            </div>
                            </div>
                            <button
                              type="button"
                              onClick={handleOpenCircuit}
                              className="btn-violet inline-flex items-center gap-1.5 px-4 py-2 text-xs"
                              title="Loads a fixed 2-qubit |11⟩ example, separate from the 3-qubit walkthrough above"
                            >
                              <Cpu size={14} /> See 2-qubit example
                            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 circuit-subpanel p-3.5 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-slate-300 font-bold">Secret Marked Item:</span>
              <select
                value={groverTarget}
                onChange={(e) => {
                  setGroverTarget(Number(e.target.value));
                  setGroverStep(0);
                }}
                className="bg-[#06040C] border border-violet-500/35 rounded-lg px-2.5 py-1 text-violet-300 font-mono-code font-bold"
                aria-label="Choose secret target state for Grover's search"
              >
                {Array.from({ length: 8 }, (_, i) => (
                  <option key={i} value={i}>
                    |{formatBasis(i, 3)}⟩
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={groverStep === 0}
                onClick={() => setGroverStep((s) => Math.max(0, s - 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#06040C] border border-violet-500/30 text-violet-300 font-bold disabled:opacity-40"
              >
                <SkipBack size={13} /> Back
              </button>
              <span className="font-mono-code text-violet-300 font-bold px-2">
                              Iteration {groverStep} / {groverIterations}
                            </span>
                            <button
                              type="button"
                              disabled={groverStep === groverIterations}
                              onClick={() => setGroverStep((s) => Math.min(groverIterations, s + 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-violet-400 text-[#06040C] font-bold disabled:opacity-40"
              >
                Next <SkipForward size={13} />
              </button>
            </div>
          </div>

          {/* Animated Amplitude & Probability Bar Chart */}
          <div className="grid grid-cols-8 gap-2 sm:gap-3 items-end h-56 circuit-subpanel p-4">
            {groverFrame.probabilities.map((prob, idx) => {
              const isTarget = idx === groverTarget;
              const pct = Math.round(prob * 100);
              return (
                <div key={idx} className="flex flex-col items-center justify-end h-full gap-1.5">
                  <span className={`text-[11px] font-mono-code font-bold ${isTarget ? 'text-violet-300' : 'text-slate-400'}`}>
                    {pct}%
                  </span>
                  <div className="w-full flex-1 flex items-end justify-center">
                    <div
                      className={`w-full max-w-[36px] rounded-t-xl transition-all duration-500 ${
                        isTarget
                          ? 'bg-[#A855F7]'
                                                    : 'bg-slate-600/55'
                      }`}
                      style={{ height: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                  <span className={`text-[10px] font-mono-code ${isTarget ? 'text-violet-300 font-bold' : 'text-slate-400'}`}>
                    |{formatBasis(idx, 3)}⟩
                  </span>
                </div>
              );
            })}
          </div>

          <p className="text-sm text-violet-100 bg-[#0C0814] border border-violet-500/25 rounded-2xl p-4 leading-relaxed">
            {groverFrame.caption}
          </p>
        </div>
      )}

      {/* DEUTSCH-JOZSA */}
      {activeAlgo === 'deutsch' && (
        <div className="lab-panel p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-violet-400">
                1-Query Mystery Function Check
              </span>
              <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-xl font-extrabold text-white">
                                <TermTooltip term="Deutsch-Jozsa">Deutsch-Jozsa Algorithm</TermTooltip>
                              </h3>
                              <SectionDetails
                                label="Deutsch-Jozsa Algorithm"
                                details="The Deutsch-Jozsa algorithm distinguishes a constant function from a balanced one with a single query on a quantum computer. It is a teaching example of exponential-style speedup."
                              />
                            </div>
            </div>
            <button
              type="button"
              onClick={handleOpenCircuit}
              className="btn-violet inline-flex items-center gap-1.5 px-4 py-2 text-xs"
            >
              <Cpu size={14} /> See it as a circuit
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 circuit-subpanel p-3.5 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-slate-300 font-bold">Oracle Type:</span>
              <button
                type="button"
                onClick={() => { setDjOracle('constant'); setDjStep(0); }}
                className={`px-3 py-1 rounded-full font-bold ${
                  djOracle === 'constant' ? 'bg-violet-400 text-[#06040C]' : 'bg-[#06040C] text-slate-300'
                }`}
              >
                Constant
              </button>
              <button
                type="button"
                onClick={() => { setDjOracle('balanced'); setDjStep(0); }}
                className={`px-3 py-1 rounded-full font-bold ${
                  djOracle === 'balanced' ? 'bg-violet-400 text-[#06040C]' : 'bg-[#06040C] text-slate-300'
                }`}
              >
                Balanced
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={djStep === 0}
                onClick={() => setDjStep((s) => Math.max(0, s - 1))}
                className="px-3 py-1.5 rounded-full bg-[#06040C] border border-violet-500/30 text-violet-300 font-bold disabled:opacity-40"
              >
                Back
              </button>
              <span className="font-mono-code text-violet-300 font-bold">Step {djStep}/3</span>
              <button
                type="button"
                disabled={djStep === 3}
                onClick={() => setDjStep((s) => Math.min(3, s + 1))}
                className="px-3 py-1.5 rounded-full bg-violet-400 text-[#06040C] font-bold disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>

          <div className="grid sm:grid-cols-4 gap-3 text-center text-xs">
            {['Init |01⟩', 'Superpose H⊗H', `Oracle (${djOracle})`, 'Interfere H'].map((lbl, idx) => (
              <div
                key={lbl}
                className={`p-4 rounded-2xl border transition ${
                  djStep === idx
                    ? 'bg-violet-400/20 border-violet-400 text-violet-300'
                                        : 'bg-[#0C0814] border-violet-500/15 text-slate-400'
                }`}
              >
                <div className="font-bold">{lbl}</div>
              </div>
            ))}
          </div>

          <p className="text-sm text-violet-100 bg-[#0C0814] border border-violet-500/25 rounded-2xl p-4 leading-relaxed">
            {djCaptions[djStep]}
          </p>
        </div>
      )}

      {/* SHOR */}
      {activeAlgo === 'shor' && (
        <div className="lab-panel p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-violet-400">
                Conceptual Period-Finding
              </span>
              <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-xl font-extrabold text-white">
                                <TermTooltip term="Shor's Algorithm">Shor’s Algorithm</TermTooltip> (Factoring N = 15)
                              </h3>
                              <SectionDetails
                                label="Shor's Algorithm"
                                details="Shor's Algorithm factors a number using quantum period finding. For N = 15 it demonstrates how a quantum computer could break certain RSA-style factoring problems."
                              />
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={handleOpenCircuit}
                            className="btn-violet inline-flex items-center gap-1.5 px-4 py-2 text-xs"
                            title="Loads a fixed 3-qubit schematic entanglement demo, not a period-finding circuit"
                          >
                            <Cpu size={14} /> See non-representative circuit
                          </button>
                        </div>

          <div className="flex justify-end gap-2 text-xs">
            <button
              type="button"
              disabled={shorStep === 0}
              onClick={() => setShorStep((s) => Math.max(0, s - 1))}
              className="px-3 py-1.5 rounded-full bg-[#06040C] border border-violet-500/30 text-violet-300 font-bold disabled:opacity-40"
            >
              Back
            </button>
            <span className="font-mono-code text-violet-300 font-bold self-center">Step {shorStep}/3</span>
            <button
              type="button"
              disabled={shorStep === 3}
              onClick={() => setShorStep((s) => Math.min(3, s + 1))}
              className="px-3 py-1.5 rounded-full bg-violet-400 text-[#06040C] font-bold disabled:opacity-40"
            >
              Next
            </button>
          </div>

                    <p className="text-[11px] text-violet-300/80">
                      This loads a schematic entanglement demo, not a period-finding circuit; it does not factor 15.
                    </p>

                    <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 circuit-subpanel p-4 text-center">
            {shorPowers.map((val, x) => {
              const highlightPeriod = shorStep >= 2 && x % 4 === 0;
              return (
                <div
                  key={x}
                  className={`p-3 rounded-xl border transition ${
                    highlightPeriod
                      ? 'bg-violet-400/20 border-violet-400 text-violet-300'
                      : 'bg-[#06040C] border-violet-500/15 text-slate-300'
                  }`}
                >
                  <div className="text-[10px] text-slate-400">x = {x}</div>
                  <div className="font-mono-code text-base font-extrabold mt-1">{val}</div>
                </div>
              );
            })}
          </div>

          <p className="text-sm text-violet-100 bg-[#0C0814] border border-violet-500/25 rounded-2xl p-4 leading-relaxed">
            {shorCaptions[shorStep]}
          </p>
        </div>
      )}
    </div>
  );
};
