import React, { useState } from 'react';
import { Dices, Link2, RotateCcw, Scissors, Sparkles } from 'lucide-react';
import {
  collapseSingleQubit,
  isStateEntangled,
  sampleShots,
  simulateCircuit,
  type CircuitOp,
  type Complex,
} from '../quantum/simulator';
import { QubiMascot } from './QubiMascot';
import { TermTooltip } from './TermTooltip';
import { SectionDetails } from './SectionDetails';

interface EntanglementPlaygroundProps {
  onEntangleAchieved?: () => void;
}

export const EntanglementPlayground: React.FC<EntanglementPlaygroundProps> = ({
  onEntangleAchieved,
}) => {
  const [ops, setOps] = useState<CircuitOp[]>([
    { id: 'e1', gate: 'H', target: 0, step: 0 },
    { id: 'e2', gate: 'CNOT', control: 0, target: 1, step: 1 },
  ]);
  const [liveState, setLiveState] = useState<Complex[]>(() =>
    simulateCircuit(2, [
      { id: 'e1', gate: 'H', target: 0, step: 0 },
      { id: 'e2', gate: 'CNOT', control: 0, target: 1, step: 1 },
    ]),
  );
  const [measuredA, setMeasuredA] = useState<0 | 1 | null>(null);
  const [measuredB, setMeasuredB] = useState<0 | 1 | null>(null);
  const [tally, setTally] = useState<{ '00': number; '01': number; '10': number; '11': number }>({
    '00': 0,
    '01': 0,
    '10': 0,
    '11': 0,
  });
  const [brokenMode, setBrokenMode] = useState<'bell' | 'no-cnot' | 'scramble-b'>('bell');

  const buildSetup = (mode: 'bell' | 'no-cnot' | 'scramble-b') => {
    let nextOps: CircuitOp[] = [];
    if (mode === 'bell') {
      nextOps = [
        { id: 'e1', gate: 'H', target: 0, step: 0 },
        { id: 'e2', gate: 'CNOT', control: 0, target: 1, step: 1 },
      ];
      onEntangleAchieved?.();
    } else if (mode === 'no-cnot') {
      nextOps = [
        { id: 'e1', gate: 'H', target: 0, step: 0 },
        { id: 'e2', gate: 'H', target: 1, step: 0 },
      ];
    } else {
      nextOps = [
        { id: 'e1', gate: 'H', target: 0, step: 0 },
        { id: 'e2', gate: 'CNOT', control: 0, target: 1, step: 1 },
        { id: 'e3', gate: 'H', target: 1, step: 2 },
      ];
    }
    setBrokenMode(mode);
    setOps(nextOps);
    setLiveState(simulateCircuit(2, nextOps));
    setMeasuredA(null);
    setMeasuredB(null);
    setTally({ '00': 0, '01': 0, '10': 0, '11': 0 });
  };

  const resetCurrentTrial = () => {
    setLiveState(simulateCircuit(2, ops));
    setMeasuredA(null);
    setMeasuredB(null);
    setTally({ '00': 0, '01': 0, '10': 0, '11': 0 });
  };

  const measureQubit = (q: 0 | 1) => {
    let working = liveState;
    if (measuredA !== null && measuredB !== null) {
          const freshState = simulateCircuit(2, ops);
          const { outcome, nextState } = collapseSingleQubit(freshState, 2, q);
          setLiveState(nextState);
          setMeasuredA(q === 0 ? outcome : null);
          setMeasuredB(q === 1 ? outcome : null);
          setTally({ '00': 0, '01': 0, '10': 0, '11': 0 });
          return;
        }
    const { outcome, nextState } = collapseSingleQubit(working, 2, q);
    setLiveState(nextState);
    if (q === 0) {
      setMeasuredA(outcome);
      if (measuredB !== null) {
        const key = `${outcome}${measuredB}` as keyof typeof tally;
        setTally((prev) => ({ ...prev, [key]: prev[key] + 1 }));
      }
    } else {
      setMeasuredB(outcome);
      if (measuredA !== null) {
        const key = `${measuredA}${outcome}` as keyof typeof tally;
        setTally((prev) => ({ ...prev, [key]: prev[key] + 1 }));
      }
    }
  };

  const runTrials = (count: number) => {
    const freshState = simulateCircuit(2, ops);
    const counts = sampleShots(freshState, 2, count);
    setMeasuredA(null);
    setMeasuredB(null);
    setTally((prev) => ({
      '00': prev['00'] + (counts['00'] ?? 0),
      '01': prev['01'] + (counts['01'] ?? 0),
      '10': prev['10'] + (counts['10'] ?? 0),
      '11': prev['11'] + (counts['11'] ?? 0),
    }));
  };

  const entangledNow = isStateEntangled(liveState, 2);
  const totalTrials = tally['00'] + tally['01'] + tally['10'] + tally['11'];
  const samePct = totalTrials > 0 ? Math.round(((tally['00'] + tally['11']) / totalTrials) * 100) : 0;

  return (
    <div className="space-y-5">
      {/* Top Controls */}
      <div className="sage-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-black">
                      <TermTooltip term="Entanglement">Entanglement</TermTooltip> Playground
                    </h2>
                    <SectionDetails
                      label="Entanglement Playground"
                      details="Build a Bell pair in one click, measure Qubit A and Qubit B separately, and test what breaks the bond."
                    />
                  </div>
          <p className="text-xs opacity-80 mt-0.5">
            Build a Bell pair in one click, measure Qubit A and Qubit B separately, and test what breaks the bond.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => buildSetup('bell')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition ${
              brokenMode === 'bell' ? 'btn-sage' : 'bg-[var(--sage-card-alt)] border border-[var(--sage-border)]'
            }`}
          >
            <Link2 size={14} /> One-Click Bell Pair
          </button>
          <button
            type="button"
            onClick={() => buildSetup('no-cnot')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition ${
              brokenMode === 'no-cnot' ? 'bg-rose-700 text-white' : 'bg-[var(--sage-card-alt)] border border-[var(--sage-border)]'
            }`}
          >
            <Scissors size={14} /> Break It: Remove CNOT
          </button>
          <button
            type="button"
            onClick={() => buildSetup('scramble-b')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition ${
              brokenMode === 'scramble-b' ? 'bg-violet-600 text-white' : 'bg-[var(--sage-card-alt)] border border-[var(--sage-border)]'
            }`}
          >
            <Sparkles size={14} /> Scramble Basis: H on B
          </button>
        </div>
      </div>

      {/* Main Playground Grid */}
      <div className="grid lg:grid-cols-12 gap-5">
        {/* Left: Dual-Qubit Stage */}
        <div className="lg:col-span-7 lab-panel p-6 flex flex-col justify-between gap-6">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold uppercase tracking-wider text-violet-400">
              {brokenMode === 'scramble-b' ? 'Rotated Bell State — entangled; 00/11 correlations scrambled' : entangledNow ? 'Linked Bell State (|00⟩ + |11⟩)/√2' : brokenMode === 'bell' ? 'Collapsed / Ready for Next Trial' : 'Unentangled / Decorrelated'}
            </span>
            <button
              type="button"
              onClick={resetCurrentTrial}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#0C0814] border border-violet-500/30 text-violet-300 hover:border-violet-400"
            >
              <RotateCcw size={12} /> Fresh Pair
            </button>
          </div>

          {/* Two Qubits + Link */}
          <div className="relative grid grid-cols-2 gap-6 items-center py-4">
            {/* Link Line */}
            <div
              aria-hidden="true"
              className={`absolute left-1/4 right-1/4 top-1/2 -translate-y-1/2 h-1 rounded-full transition-all duration-300 ${
                entangledNow
                  ? 'bg-[#A855F7] opacity-100'
                  : 'bg-slate-600/30 border border-dashed border-slate-500/40 opacity-50'
              }`}
            />

            {/* Qubit A */}
            <div className="relative z-10 circuit-subpanel p-4 flex flex-col items-center gap-3">
              <span className="text-xs font-bold text-violet-300">Qubit A (q0)</span>
              <QubiMascot
                mood={measuredA === 0 ? 'sleepy' : measuredA === 1 ? 'awake' : entangledNow ? 'entangled' : 'superposition'}
                size={84}
              />
              <div className="font-mono-code text-sm font-bold text-white">
                {measuredA === null ? 'Unmeasured (?)' : `Measured: |${measuredA}⟩`}
              </div>
              <button
                type="button"
                onClick={() => measureQubit(0)}
                disabled={measuredA !== null}
                className="btn-violet px-4 py-2 text-xs disabled:opacity-45"
              >
                Measure Qubit A
              </button>
            </div>

            {/* Qubit B */}
            <div className="relative z-10 circuit-subpanel p-4 flex flex-col items-center gap-3">
              <span className="text-xs font-bold text-violet-300">Qubit B (q1)</span>
              <QubiMascot
                mood={measuredB === 0 ? 'sleepy' : measuredB === 1 ? 'awake' : 'superposition'}
                size={84}
              />
              <div className="font-mono-code text-sm font-bold text-white">
                {measuredB === null ? 'Unmeasured (?)' : `Measured: |${measuredB}⟩`}
              </div>
              <button
                type="button"
                onClick={() => measureQubit(1)}
                disabled={measuredB !== null}
                className="btn-violet px-4 py-2 text-xs disabled:opacity-45"
              >
                Measure Qubit B
              </button>
            </div>
          </div>

          {/* Insight Box */}
          <div className="circuit-subpanel p-3.5 text-xs text-slate-200 leading-relaxed">
            {brokenMode === 'bell' ? (
              <>
                <strong className="text-violet-300">Try measuring Qubit A first, then Qubit B:</strong>{' '}
                Notice that the instant Qubit A collapses to 0 or 1, Qubit B is <em>already</em> locked to
                the exact same value!
              </>
            ) : brokenMode === 'no-cnot' ? (
              <>
                <strong className="text-rose-300">Link broken (no CNOT):</strong> Both qubits spin
                independently, so you’ll see all four outcomes (<code>00</code>, <code>01</code>,{' '}
                <code>10</code>, <code>11</code>) roughly 25% each!
              </>
            ) : (
              <>
                <strong className="text-violet-300">Bell correlation scrambled!</strong> Adding an extra{' '}
                <code>H</code> gate to Qubit B rotates it onto a different measurement axis, rotating the
                00/11 lock. Entanglement is preserved; only the computational-basis match
                rate changes (~50%).
              </>
            )}
          </div>
        </div>

        {/* Right: Correlation Tally */}
        <div className="lg:col-span-5 sage-card p-5 flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-lg font-extrabold mb-1">Correlation Tally</h3>
            <p className="text-xs opacity-75 mb-4">
              Run repeated trials to see how often Qubit A and Qubit B agree.
            </p>

            <div className="flex flex-wrap gap-2 mb-4">
              <button
                type="button"
                onClick={() => runTrials(10)}
                className="btn-sage inline-flex items-center gap-1.5 px-4 py-2 text-xs"
              >
                <Dices size={14} /> Run 10 Trials
              </button>
              <button
                type="button"
                onClick={() => runTrials(100)}
                className="px-4 py-2 rounded-full border border-[#1F5A4A]/25 text-xs font-bold hover:bg-[#1F5A4A]/10"
              >
                Run 100 Trials
              </button>
              <button
                type="button"
                onClick={() => setTally({ '00': 0, '01': 0, '10': 0, '11': 0 })}
                className="px-3 py-2 rounded-full border border-[var(--sage-border)] text-xs font-bold opacity-75"
              >
                Clear
              </button>
            </div>

            <div className="space-y-2.5">
              {(['00', '11', '01', '10'] as const).map((pair) => {
                const count = tally[pair];
                const pct = totalTrials > 0 ? (count / totalTrials) * 100 : 0;
                const isMatched = pair === '00' || pair === '11';
                return (
                  <div key={pair} className="p-2.5 rounded-xl bg-[var(--sage-card-alt)]">
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="font-mono-code">
                        |{pair}⟩ {isMatched ? '(Match ✓)' : '(Mismatch)'}
                      </span>
                      <span>
                        {count} ({pct.toFixed(0)}%)
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#1F5A4A]/10 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isMatched ? 'bg-[#1F5A4A]' : 'bg-rose-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl tint-mint text-[#1E2A26] dark:text-slate-100 text-xs leading-relaxed">
            <strong>Match Rate: {totalTrials > 0 ? `${samePct}%` : '—'}</strong> ({totalTrials} total
            measurements). In a true Bell pair, match rate stays at <strong>100%</strong>!
          </div>
        </div>
      </div>
    </div>
  );
};
