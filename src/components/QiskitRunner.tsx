import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Play, RotateCcw } from 'lucide-react';
import { runQiskitCode } from '../quantum/qiskitRunner';
import { SectionDetails } from './SectionDetails';

const DEFAULT_CODE = `from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister

q = QuantumRegister(2, 'q')
c = ClassicalRegister(2, 'c')
qc = QuantumCircuit(q, c)

qc.h(q[0])
qc.cx(q[0], q[1])
qc.measure(q, c)
print(qc.draw())`;

const EXAMPLE_CODE = `from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister

q = QuantumRegister(2, 'q')
c = ClassicalRegister(2, 'c')
qc = QuantumCircuit(q, c)

qc.x(q[0])
qc.cx(q[0], q[1])
qc.measure(q, c)`;

export function QiskitRunner() {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [result, setResult] = useState<ReturnType<typeof runQiskitCode> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = () => {
    try {
      const next = runQiskitCode(code);
      setResult(next);
      setError(next.ok ? null : next.error ?? next.output ?? 'The browser runner could not execute this circuit.');
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const loadExample = () => {
    setCode(EXAMPLE_CODE);
    setResult(null);
    setError(null);
  };

  return (
    <section className="sage-card glass-panel p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-[11px] font-black uppercase tracking-wider text-violet-700 dark:text-violet-300 mb-1">
            Browser Qiskit runner
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-black">Run Qiskit-style code locally</h3>
            <SectionDetails
              label="Browser Qiskit runner"
              details="A browser interpreter for a documented Qiskit-style subset: quantum/classical registers, common gates, barriers, and measurements. Results come from the app’s state-vector simulator, not a fake constant. Full Qiskit features and real hardware still need a Python/Qiskit environment."
            />
          </div>
          <p className="mt-1 max-w-3xl text-[11px] leading-5 opacity-70">
            Edit the code and press Run. Supported: <code className="font-mono-code">QuantumCircuit</code>, registers, H/X/Y/Z/S/T, RX/RY/RZ, CNOT/CNOT, CZ, SWAP, barriers, and measurements. Unsupported features return a clear error.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={loadExample}
            className="rounded-full border border-slate-200 bg-white/70 px-3 py-1.5 text-[11px] font-bold text-slate-600 hover:border-violet-400/60 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
          >
            Load X example
          </button>
          <button
            type="button"
            onClick={run}
            className="inline-flex items-center gap-2 rounded-full bg-violet-400 px-3 py-1.5 text-[11px] font-black text-[#06040C] hover:bg-violet-300"
          >
            <Play size={13} /> Run
          </button>
        </div>
      </div>

      <textarea
        value={code}
        onChange={(event) => setCode(event.target.value)}
        spellCheck={false}
        aria-label="Qiskit-style code to run"
        className="qiskit-code-editor min-h-[230px] w-full resize-y rounded-2xl border border-white/10 bg-[#06040C] p-4 font-mono-code text-[11.5px] leading-5 text-emerald-100 outline-none focus:border-violet-300/60"
      />

      {error && (
        <div className="flex items-start gap-2 rounded-2xl border border-rose-500/40 bg-rose-500/15 p-3 text-xs leading-5 text-rose-900 dark:text-rose-100">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" />
          <span className="whitespace-pre-wrap">{error}</span>
        </div>
      )}

      {result?.ok && result.output && (
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-3 py-1 text-[11px] font-black text-emerald-900 dark:text-emerald-200">
            <CheckCircle2 size={14} className="text-emerald-700 dark:text-emerald-300" /> Simulation result
          </div>
          <pre className="max-h-[420px] overflow-auto rounded-2xl border border-emerald-400/35 bg-[#0B0816]/95 p-4 font-mono-code text-[11.5px] leading-5 text-emerald-100 shadow-inner">
            {result.output}
          </pre>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 text-[10px] opacity-60">
        <RotateCcw size={12} />
        Counts are a seeded 1024-shot sample from the exact probabilities. No network or Qiskit installation is used.
      </div>
    </section>
  );
}