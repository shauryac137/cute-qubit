import React, { useMemo, useState } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import {
  formatBasis,
  getProbabilities,
  simulateCircuit,
  simulateNoisyShots,
  simulateRepetitionCode,
  type CircuitOp,
} from '../quantum/simulator';
import { TermTooltip } from './TermTooltip';
import { SectionDetails } from './SectionDetails';

const BELL_OPS: CircuitOp[] = [
  { id: 'nb1', gate: 'H', target: 0, step: 0 },
  { id: 'nb2', gate: 'CNOT', control: 0, target: 1, step: 1 },
];

interface NoiseSimulatorProps {
  labNumQubits: number;
  labOps: CircuitOp[];
  onNoiseUsed?: () => void;
}

export const NoiseSimulator: React.FC<NoiseSimulatorProps> = ({
  labNumQubits,
  labOps,
  onNoiseUsed,
}) => {
  const [errorRatePct, setErrorRatePct] = useState(12);
  const [sourceMode, setSourceMode] = useState<'bell' | 'lab'>('bell');
  // Each click re-rolls the Monte Carlo sample; it is not a reproducibility seed.
  const [sampleKey, setSampleKey] = useState(0);

  const activeNumQubits = sourceMode === 'lab' && labOps.length > 0 ? labNumQubits : 2;
  const activeOps: CircuitOp[] =
    sourceMode === 'lab' && labOps.length > 0 ? labOps : BELL_OPS;

  const errorRate = errorRatePct / 100;

  const idealProbs = useMemo(
    () => getProbabilities(simulateCircuit(activeNumQubits, activeOps)),
    [activeNumQubits, activeOps],
  );

  const noisyResult = useMemo(() => {
    return simulateNoisyShots(activeNumQubits, activeOps, errorRate, 700);
  }, [activeNumQubits, activeOps, errorRate, sampleKey]);

  const qecDemo = useMemo(() => {
    return simulateRepetitionCode(errorRate, 1500);
  }, [errorRate, sampleKey]);

  return (
    <div className="space-y-5">
      {/* Header & Slider */}
      <div className="sage-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-black">Noise, Decoherence &amp; Error Correction</h2>
            <SectionDetails
              label="Noise, decoherence, and error correction"
              details="Real quantum chips are sensitive to heat and stray signals. Slide the Pauli noise rate to watch ideal results blur—and see how error correction fights back."
            />
          </div>
            <p className="text-xs opacity-80">
              Real quantum chips are sensitive to heat and stray signals. Slide the{' '}
              <TermTooltip term="Pauli Noise">Pauli noise</TermTooltip> rate to watch ideal
              results blur—and see how error correction fights back.
            </p>
          </div>

          <div className="flex gap-2 text-xs">
            <button
              type="button"
              onClick={() => setSourceMode('bell')}
              className={`px-3.5 py-2 rounded-full font-bold ${
                sourceMode === 'bell' ? 'btn-sage' : 'bg-[var(--sage-card-alt)] border border-[var(--sage-border)]'
              }`}
            >
              Bell Pair Demo
            </button>
            <button
              type="button"
              disabled={labOps.length === 0}
              onClick={() => setSourceMode('lab')}
              className={`px-3.5 py-2 rounded-full font-bold disabled:opacity-45 ${
                sourceMode === 'lab' ? 'btn-sage' : 'bg-[var(--sage-card-alt)] border border-[var(--sage-border)]'
              }`}
            >
              Use My Circuit Lab ({labOps.length} gates)
            </button>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--sage-card-alt)] flex flex-wrap items-center justify-between gap-4">
          <div className="flex-1 min-w-[240px]">
            <div className="flex justify-between text-xs font-bold mb-1">
              <span>Gate Error / <TermTooltip term="Decoherence">Decoherence</TermTooltip> Rate</span>
              <span className="font-mono-code text-violet-800 dark:text-violet-300">{errorRatePct}% per gate</span>
            </div>
            <input
              type="range"
              min={0}
              max={40}
              step={2}
              value={errorRatePct}
              onChange={(e) => {
                setErrorRatePct(Number(e.target.value));
                onNoiseUsed?.();
              }}
              className="w-full accent-[#A855F7]"
              aria-label="Pauli gate error rate percentage"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setSampleKey((s) => s + 1);
              onNoiseUsed?.();
            }}
            className="btn-sage inline-flex items-center gap-1.5 px-4 py-2 text-xs"
          >
            <RefreshCw size={13} /> Re-simulate 700 Noisy Shots
          </button>
        </div>
      </div>

      {/* Side-by-side Ideal vs Noisy Histograms */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="lab-panel p-5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
            Perfect Simulator (0% Noise)
          </span>
          <h3 className="text-lg font-extrabold text-white mb-3">Ideal Histogram</h3>
          <div className="space-y-2 max-h-[300px] overflow-y-auto">
            {idealProbs.map((p, idx) => (
              <div key={idx} className="circuit-subpanel px-3 py-2 flex items-center gap-3 text-xs">
                <span className="font-mono-code text-emerald-300 w-12">|{formatBasis(idx, activeNumQubits)}⟩</span>
                <div className="flex-1 h-3 rounded-full bg-[#06040C] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#469A82] transition-all duration-300"
                    style={{ width: `${p * 100}%` }}
                  />
                </div>
                <span className="font-mono-code font-bold text-emerald-200 w-12 text-right">
                  {(p * 100).toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lab-panel p-5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-violet-400">
            Real-World Simulation ({errorRatePct}% Pauli Noise)
          </span>
          <h3 className="text-lg font-extrabold text-white mb-3">Noisy Histogram</h3>
          <div className="space-y-2 max-h-[300px] overflow-y-auto">
            {noisyResult.probabilities.map((p, idx) => (
              <div key={idx} className="circuit-subpanel px-3 py-2 flex items-center gap-3 text-xs">
                <span className="font-mono-code text-violet-300 w-12">|{formatBasis(idx, activeNumQubits)}⟩</span>
                <div className="flex-1 h-3 rounded-full bg-[#06040C] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#A855F7] transition-all duration-300"
                    style={{ width: `${p * 100}%` }}
                  />
                </div>
                <span className="font-mono-code font-bold text-violet-300 w-12 text-right">
                  {(p * 100).toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3-Qubit Repetition Code Demo */}
      <div className="sage-card p-6 grid md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-7 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full tint-sky text-[#1E2A26] dark:text-slate-100 text-xs font-bold">
            <ShieldCheck size={14} /> <TermTooltip term="Error Correction">3-Qubit Repetition Code</TermTooltip>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-extrabold">How Quantum Error Correction Helps</h3>
            <SectionDetails
              label="3-Qubit Repetition Code"
              details="Instead of trusting 1 fragile qubit, we copy the bit across 3 qubits. Even if noise accidentally flips 1 qubit, a majority vote still recovers the original bit."
            />
          </div>
          <p className="text-xs opacity-85 leading-relaxed">
            Instead of trusting 1 fragile qubit (<code>|0⟩</code>), we copy the bit across 3 qubits (
            <code>|000⟩</code>). Even if noise accidentally flips 1 qubit (say <code>|010⟩</code>), a
            majority vote still recovers <strong>0</strong>!
          </p>
        </div>

        <div className="md:col-span-5 grid grid-cols-2 gap-3 text-center">
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/25">
            <div className="text-[11px] font-bold opacity-75">1 Raw Qubit Failure</div>
            <div className="text-2xl font-black text-rose-700 dark:text-rose-300 mt-1">
              {qecDemo.rawErrorPct.toFixed(1)}%
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-emerald-500/12 border border-emerald-500/30">
            <div className="text-[11px] font-bold opacity-75">3-Qubit Majority Vote</div>
            <div className="text-2xl font-black text-emerald-800 dark:text-emerald-300 mt-1">
              {qecDemo.correctedErrorPct.toFixed(1)}%
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
