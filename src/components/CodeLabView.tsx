import React, { useMemo, useState } from 'react';
import { CheckCircle2, Code2, Copy, Play, RotateCcw } from 'lucide-react';
import {
  exportToQiskit,
  formatBasis,
  getProbabilities,
  isStateEntangled,
  simulateCircuit,
  type CircuitOp,
  type Complex,
} from '../quantum/simulator';
import { t, type Language } from '../data/i18n';
import { QiskitRunner } from './QiskitRunner';
import { SectionDetails } from './SectionDetails';

interface Lab {
  id: string;
  title: string;
  goal: string;
  numQubits: number;
  ops: CircuitOp[];
  expected: string;
  check: (state: Complex[], numQubits: number) => boolean;
}

const LABS: Lab[] = [
  {
    id: 'superposition',
    title: 'Superposition',
    goal: 'Create an equal 50/50 superposition from |0>.',
    numQubits: 1,
    ops: [{ id: 'h1', gate: 'H', target: 0, step: 0 }],
    expected: 'P(0) = 50%, P(1) = 50%.',
    check: (state) => {
      const p = getProbabilities(state);
      return Math.abs(p[0] - 0.5) < 0.02 && Math.abs(p[1] - 0.5) < 0.02;
    },
  },
  {
    id: 'bell',
    title: 'Bell pair',
    goal: 'Entangle two qubits into (|00> + |11>) / sqrt(2).',
    numQubits: 2,
    ops: [
      { id: 'h1', gate: 'H', target: 0, step: 0 },
      { id: 'cx1', gate: 'CNOT', control: 0, target: 1, step: 1 },
    ],
    expected: 'P(00) = P(11) = 50%, and the state is entangled.',
    check: (state, numQubits) => {
      const p = getProbabilities(state);
      return Math.abs(p[0] - 0.5) < 0.02
        && Math.abs(p[3] - 0.5) < 0.02
        && isStateEntangled(state, numQubits);
    },
  },
  {
    id: 'phase-kickback',
    title: 'Phase kickback',
    goal: 'Prepare |−> on the target and use CNOT to flip the control phase.',
    numQubits: 2,
    ops: [
      { id: 'x1', gate: 'X', target: 1, step: 0 },
      { id: 'h1', gate: 'H', target: 1, step: 0 },
      { id: 'h2', gate: 'H', target: 0, step: 1 },
      { id: 'cx1', gate: 'CNOT', control: 0, target: 1, step: 2 },
      { id: 'h3', gate: 'H', target: 0, step: 3 },
    ],
    expected: 'q0 is |1> (100%); q1 is an equal |0>/|1> superposition, so P(10) = P(11) = 50%.',
    check: (state) => {
      const p = getProbabilities(state);
      return p[2] > 0.48 && p[3] > 0.48 && p[2] + p[3] > 0.96;
    },
  },
];

export const CodeLabView: React.FC<{ lang: Language }> = ({ lang }) => {
  const [labIndex, setLabIndex] = useState(0);
  const [checked, setChecked] = useState(false);
  const [copied, setCopied] = useState(false);

  const lab = LABS[labIndex];
  const state = useMemo(() => simulateCircuit(lab.numQubits, lab.ops), [lab]);
  const passed = lab.check(state, lab.numQubits);
  const qiskit = useMemo(() => exportToQiskit(lab.numQubits, lab.ops), [lab]);
  const probabilities = useMemo(() => getProbabilities(state), [state]);

  const selectLab = (index: number) => {
    setLabIndex(index);
    setChecked(false);
    setCopied(false);
  };

  const copyQiskit = async () => {
    try {
      await navigator.clipboard.writeText(qiskit);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-5">
      <header className="sage-card p-6 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-700 dark:text-violet-300 text-xs font-bold">
              <Code2 size={13} /> Qiskit
            </span>
            <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-2xl sm:text-3xl font-black mt-3">{t(lang, 'codeLabTitle')}</h2>
            <SectionDetails
              label="Qiskit Code Lab"
              details="Run a local probability check for one of three guided labs, then copy a Qiskit snippet you can run in a Python environment with Qiskit installed."
            />
          </div>
            <p className="text-sm opacity-80 mt-1 max-w-2xl">{t(lang, 'codeLabSubtitle')}</p>
          </div>
          <div className="text-xs opacity-70">
            <div>{t(lang, 'codeLabQiskit')}</div>
            <div className="font-mono-code">1 local check • 3 guided labs</div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {LABS.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => selectLab(index)}
              className={`px-3.5 py-2 rounded-full text-xs font-bold border transition ${
                index === labIndex
                  ? 'bg-violet-400 border-violet-300 text-[#06040C]'
                  : 'border-slate-200 bg-white/70 text-slate-600 hover:border-violet-400/60 dark:border-white/10 dark:bg-white/5 dark:text-slate-300'
              }`}
            >
              {index + 1}. {item.title}
            </button>
          ))}
        </div>
      </header>

      <div className="grid lg:grid-cols-[1.15fr_1fr] gap-5 items-start">
        <section className="sage-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider opacity-60 mb-1">{lab.goal}</div>
              <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xl font-black">{lab.title}</h3>
              <SectionDetails
                label={lab.title}
                details={`${lab.goal} This lab has ${lab.numQubits} qubit${lab.numQubits > 1 ? 's' : ''}. Run the local check and compare the probabilities with the expected result.`}
              />
            </div>
            </div>
            <button
              type="button"
              onClick={() => setChecked((value) => !value)}
              className="btn-violet inline-flex items-center gap-2 px-4 py-2 text-xs"
            >
              {checked ? <><RotateCcw size={14} /> {t(lang, 'codeLabTryAgain')}</> : <><Play size={14} /> {t(lang, 'codeLabRun')}</>}
            </button>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#06040C] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] uppercase tracking-wider text-slate-400 mb-3">
              <span>{t(lang, 'codeLabProbabilities')}</span>
              <span className="font-mono-code text-violet-300">
                {probabilities.map((value, index) => `${formatBasis(index, lab.numQubits)}: ${Math.round(value * 100)}%`).join('  ')}
              </span>
            </div>
            <div className="space-y-2">
              {probabilities.map((value, index) => (
                <div key={index} className="flex items-center gap-3 text-xs">
                  <span className="w-14 font-mono-code text-slate-400">{formatBasis(index, lab.numQubits)}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full ${passed ? 'bg-emerald-400' : 'bg-violet-400'}`}
                      style={{ width: `${Math.max(2, value * 100)}%` }}
                    />
                  </div>
                  <span className="w-12 text-right font-mono-code text-slate-300">{Math.round(value * 100)}%</span>
                </div>
              ))}
            </div>
          </div>

          <div className={`rounded-2xl border p-4 text-sm ${passed ? 'border-emerald-400/40 bg-emerald-500/10' : 'border-violet-400/30 bg-violet-500/10'}`}>
            <div className="flex items-start gap-2">
              {passed ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-300" /> : <Play size={18} className="mt-0.5 shrink-0 text-violet-300" />}
              <div>
                <div className="font-black">{checked ? (passed ? t(lang, 'codeLabPassed') : t(lang, 'codeLabFailed')) : t(lang, 'codeLabExpected')}</div>
                <p className="mt-1 text-xs opacity-85">{lab.expected}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="sage-card p-5 sm:p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-black">{t(lang, 'codeLabQiskit')}</h3>
                        <SectionDetails
                          label="Qiskit code"
                          details="This is the Python code for the current lab. It shows the circuit and expected measurements; run it with Qiskit for a real backend or statevector simulation."
                        />
                      </div>
            <button
              type="button"
              onClick={copyQiskit}
              className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/40 px-3 py-1.5 text-[11px] font-bold text-violet-300"
            >
              <Copy size={13} /> {copied ? t(lang, 'codeLabCopied') : t(lang, 'codeLabCopy')}
            </button>
          </div>
          <pre className="max-h-[420px] overflow-auto rounded-2xl border border-white/10 bg-[#06040C] p-4 text-[11px] leading-5 text-emerald-200">
            {qiskit}
          </pre>
          <p className="text-[11px] opacity-60">
            The local check uses the app simulator. Run the Qiskit snippet in a Python environment with Qiskit installed for a real backend or statevector simulation.
          </p>
        </section>
      </div>

            <QiskitRunner />
          </div>
        );
      };