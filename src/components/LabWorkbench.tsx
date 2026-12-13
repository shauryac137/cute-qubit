import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Code2, Copy, Play, RotateCcw } from 'lucide-react';
import {
  exportToQiskit,
  getProbabilities,
  isStateEntangled,
  simulateCircuit,
  stepThroughCircuit,
  type CircuitOp,
  type Complex,
} from '../quantum/simulator';
import { runQiskitCode } from '../quantum/qiskitRunner';
import { t, type Language } from '../data/i18n';
import { CircuitCanvas } from './CircuitCanvas';
import { ProbabilityChart } from './ProbabilityChart';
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
      return (
        Math.abs(p[0] - 0.5) < 0.02 &&
        Math.abs(p[3] - 0.5) < 0.02 &&
        isStateEntangled(state, numQubits)
      );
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
  {
    id: 'interference',
    title: 'Interference',
    goal: 'Use H, Z, and H to turn a 50/50 superposition into a definite outcome.',
    numQubits: 1,
    ops: [
      { id: 'in1', gate: 'H', target: 0, step: 0 },
      { id: 'in2', gate: 'Z', target: 0, step: 1 },
      { id: 'in3', gate: 'H', target: 0, step: 2 },
    ],
    expected: 'P(1) = 100%; the second H interferes away P(0).',
    check: (state) => {
      const p = getProbabilities(state);
      return p[1] > 0.98;
    },
  },
  {
    id: 'ghz',
    title: '3-Qubit GHZ',
    goal: 'Create a three-qubit Greenberger–Horne–Zeilinger state.',
    numQubits: 3,
    ops: [
      { id: 'gh1', gate: 'H', target: 0, step: 0 },
      { id: 'gh2', gate: 'CNOT', control: 0, target: 1, step: 1 },
      { id: 'gh3', gate: 'CNOT', control: 1, target: 2, step: 2 },
    ],
    expected: 'P(000) = P(111) = 50%, and the state is entangled.',
    check: (state, numQubits) => {
      const p = getProbabilities(state);
      return (
        Math.abs(p[0] - 0.5) < 0.02 &&
        Math.abs(p[7] - 0.5) < 0.02 &&
        isStateEntangled(state, numQubits)
      );
    },
  },
];

interface LabWorkbenchProps {
  lang: Language;
  numQubits: number;
  ops: CircuitOp[];
  onChangeNumQubits: (numQubits: number) => void;
  onChangeOps: (ops: CircuitOp[]) => void;
}

const sameOps = (a: CircuitOp[], b: CircuitOp[]) =>
  a.length === b.length &&
  a.every(
    (op, index) =>
      op.gate === b[index].gate &&
      op.target === b[index].target &&
      (op.control ?? null) === (b[index].control ?? null),
  );

export function LabWorkbench({
  lang,
  numQubits,
  ops,
  onChangeNumQubits,
  onChangeOps,
}: LabWorkbenchProps) {
  const [labIndex, setLabIndex] = useState(() =>
    Math.max(0, LABS.findIndex((lab) => lab.numQubits === numQubits && sameOps(lab.ops, ops))),
  );
  const [checked, setChecked] = useState(false);
  const [stepMode, setStepMode] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);

  const lab = LABS[labIndex];
  const snapshots = useMemo(() => stepThroughCircuit(numQubits, ops), [numQubits, ops]);
  const safeStepIdx = Math.min(stepIdx, Math.max(0, snapshots.length - 1));
  const state = useMemo(
    () => (stepMode ? snapshots[safeStepIdx].state : simulateCircuit(numQubits, ops)),
    [stepMode, snapshots, safeStepIdx, numQubits, ops],
  );
  const passed = lab.check(state, numQubits);

  const selectLab = (index: number) => {
    const next = LABS[index];
    setLabIndex(index);
    setChecked(false);
    setStepMode(false);
    setStepIdx(0);
    onChangeNumQubits(next.numQubits);
    onChangeOps(next.ops.map((op) => ({ ...op })));
  };

  const handleNumQubits = (next: number) => {
    onChangeNumQubits(next);
    onChangeOps(
      ops.filter(
        (op) => op.target < next && (op.control === undefined || op.control < next),
      ),
    );
    setStepMode(false);
    setStepIdx(0);
  };

  const handleOpsChange = (next: CircuitOp[]) => {
    onChangeOps(next);
    setStepIdx(0);
  };

  return (
    <div>
      <header className="sage-card p-5 sm:p-6 space-y-4 mb-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-700 dark:text-violet-300 text-xs font-bold">
              <Code2 size={13} /> Interactive lab
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl sm:text-3xl font-black mt-3">Circuit &amp; Code Lab</h2>
              <SectionDetails
                label="Circuit and code lab"
                details="Build or load a circuit, watch the simulated probabilities, and see the Qiskit code generated from the same circuit. The circuit editor and the code panel share one state."
              />
            </div>
            <p className="text-sm opacity-80 mt-1 max-w-3xl">
              Choose a guided lab or edit the circuit directly. The circuit builder and
              the Qiskit code panel stay in sync, so a gate change updates both the
              probabilities and the exported code.
            </p>
          </div>
          <div className="text-xs opacity-70">
            <div>{t(lang, 'codeLabQiskit')}</div>
            <div className="font-mono-code">1 shared circuit • {LABS.length} guided labs</div>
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

      <div className="space-y-5">
        <section className="sage-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider opacity-60 mb-1">
                {lab.goal}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-xl font-black">{lab.title}</h3>
                <SectionDetails
                  label={lab.title}
                  details={`${lab.goal} This lab has ${numQubits} qubit${numQubits > 1 ? 's' : ''}. Run the local check and compare the probabilities with the expected result.`}
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => setChecked((value) => !value)}
              className="btn-violet inline-flex items-center gap-2 px-4 py-2 text-xs"
            >
              {checked ? (
                <>
                  <RotateCcw size={14} /> {t(lang, 'codeLabTryAgain')}
                </>
              ) : (
                <>
                  <Play size={14} /> {t(lang, 'codeLabRun')}
                </>
              )}
            </button>
          </div>
        </section>

        <CircuitCanvas
          numQubits={numQubits}
          numSteps={7}
          ops={ops}
          activeOpId={stepMode ? snapshots[safeStepIdx].opId : null}
          stepMode={stepMode}
          stepLabel={
            stepMode
              ? `Step ${safeStepIdx + 1}/${snapshots.length}: ${snapshots[safeStepIdx].label}`
              : undefined
          }
          onChangeNumQubits={handleNumQubits}
          onChangeOps={handleOpsChange}
          onRun={stepMode ? () => setStepMode(false) : undefined}
          onReset={() => {
            onChangeOps([]);
            setStepMode(false);
            setStepIdx(0);
          }}
          onToggleStepMode={() => {
            setStepMode((value) => !value);
            setStepIdx(0);
          }}
          onPrevStep={() => setStepIdx((index) => Math.max(0, index - 1))}
          onNextStep={() => setStepIdx((index) => Math.min(snapshots.length - 1, index + 1))}
        />

        <div
          className={`rounded-2xl border p-4 text-sm ${
            checked
              ? passed
                ? 'border-emerald-400/40 bg-emerald-500/10'
                : 'border-violet-400/30 bg-violet-500/10'
              : 'border-[var(--sage-border)] bg-[var(--sage-card-alt)]'
          }`}
        >
          <div className="flex items-start gap-2">
            {checked ? (
              <CheckCircle2
                size={18}
                className={`mt-0.5 shrink-0 ${passed ? 'text-emerald-300' : 'text-violet-300'}`}
              />
            ) : (
              <Play size={18} className="mt-0.5 shrink-0 text-violet-300" />
            )}
            <div>
              <div className="font-black">
                {!checked
                  ? t(lang, 'codeLabExpected')
                  : passed
                    ? t(lang, 'codeLabPassed')
                    : t(lang, 'codeLabFailed')}
              </div>
              <p className="mt-1 text-xs opacity-85">{lab.expected}</p>
            </div>
          </div>
        </div>

        <div className="grid xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-5 items-start">
          <ProbabilityChart numQubits={numQubits} state={state} />
          <QiskitCodePanel numQubits={numQubits} ops={ops} lang={lang} />
        </div>
      </div>
    </div>
  );
}

function QiskitCodePanel({
  numQubits,
  ops,
  lang,
}: {
  numQubits: number;
  ops: CircuitOp[];
  lang: Language;
}) {
  const code = useMemo(() => exportToQiskit(numQubits, ops), [numQubits, ops]);
  const [draft, setDraft] = useState(code);
  const [result, setResult] = useState<ReturnType<typeof runQiskitCode> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setDraft(code);
    setResult(null);
    setError(null);
  }, [code]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(draft);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const run = () => {
    try {
      const next = runQiskitCode(draft);
      setResult(next);
      setError(next.ok ? null : next.error ?? next.output ?? 'The browser runner could not execute this circuit.');
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <section className="sage-card p-5 sm:p-6 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="text-[11px] font-black uppercase tracking-wider text-violet-700 dark:text-violet-300 mb-1">
            {t(lang, 'codeLabQiskit')}
          </div>
          <h3 className="text-sm font-black">Qiskit generated from this circuit</h3>
          <p className="mt-1 text-[11px] leading-5 opacity-70">
            The code updates as the circuit changes. Edit it if you want, then run it in
            the browser runner or in a Python/Qiskit environment.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/40 px-3 py-1.5 text-[11px] font-bold text-violet-300"
          >
            <Copy size={13} /> {copied ? 'Copied' : 'Copy Qiskit'}
          </button>
          <button
            type="button"
            onClick={run}
            className="inline-flex items-center gap-1.5 rounded-full bg-violet-400 px-3 py-1.5 text-[11px] font-black text-[#06040C] hover:bg-violet-300"
          >
            <Play size={13} /> Run
          </button>
        </div>
      </div>

      <textarea
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        spellCheck={false}
        aria-label="Qiskit code generated from the circuit"
        className="qiskit-code-editor min-h-[280px] w-full resize-y rounded-2xl border border-white/10 bg-[#06040C] p-4 font-mono-code text-[11.5px] leading-5 text-emerald-100 outline-none focus:border-violet-300/60"
      />

      {error && (
        <div className="flex items-start gap-2 rounded-2xl border border-rose-500/40 bg-rose-500/15 p-3 text-xs leading-5 text-rose-900 dark:text-rose-100">
          <Code2 size={16} className="mt-0.5 shrink-0" />
          <span className="whitespace-pre-wrap">{error}</span>
        </div>
      )}

      {result?.ok && result.output && (
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-3 py-1 text-[11px] font-black text-emerald-900 dark:text-emerald-200">
            <CheckCircle2 size={14} className="text-emerald-700 dark:text-emerald-300" />
            Simulation result
          </div>
          <pre className="max-h-[420px] overflow-auto rounded-2xl border border-emerald-400/35 bg-[#0B0816]/95 p-4 font-mono-code text-[11.5px] leading-5 text-emerald-100 shadow-inner">
            {result.output}
          </pre>
        </div>
      )}

      <p className="text-[11px] opacity-60">
        The local check uses the app simulator. The browser runner supports a documented
        Qiskit-style subset; full Qiskit features and real hardware still need a Python
        environment with Qiskit installed.
      </p>
    </section>
  );
}