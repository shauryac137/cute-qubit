import React, { useEffect, useState } from 'react';
import { Play, RotateCcw, SkipBack, SkipForward, Trash2 } from 'lucide-react';
import type { CircuitOp, GateType } from '../quantum/simulator';
import { GATE_META, GateTile } from './GateTile';
import { SectionDetails } from './SectionDetails';

interface CircuitCanvasProps {
  numQubits: number;
  numSteps?: number;
  ops: CircuitOp[];
  allowedGates?: GateType[];
  activeOpId?: string | null;
  stepMode?: boolean;
  onChangeNumQubits?: (n: number) => void;
  onChangeOps: (ops: CircuitOp[]) => void;
  onRun?: () => void;
  onReset?: () => void;
  onToggleStepMode?: () => void;
  onPrevStep?: () => void;
  onNextStep?: () => void;
  stepLabel?: string;
}

const DEFAULT_GATES: GateType[] = [
  'H',
  'X',
  'Y',
  'Z',
  'S',
  'T',
  'RX',
  'RY',
  'RZ',
  'CNOT',
  'CZ',
  'SWAP',
  'MEASURE',
];

const TWO_QUBIT_GATES = new Set<GateType>(['CNOT', 'CZ', 'SWAP']);

export const CircuitCanvas: React.FC<CircuitCanvasProps> = ({
  numQubits,
  numSteps = 6,
  ops,
  allowedGates = DEFAULT_GATES,
  activeOpId = null,
  stepMode = false,
  onChangeNumQubits,
  onChangeOps,
  onRun,
  onReset,
  onToggleStepMode,
  onPrevStep,
  onNextStep,
  stepLabel,
}) => {
  const [selectedGate, setSelectedGate] = useState<GateType>(allowedGates[0] ?? 'H');
  const [rotationDeg, setRotationDeg] = useState(90);
  const [pendingControl, setPendingControl] = useState<{ step: number; qubit: number; gate: GateType } | null>(null);
    const [dragHoverCell, setDragHoverCell] = useState<string | null>(null);
    const [conflict, setConflict] = useState<string | null>(null);

    // External lab changes (presets, switching puzzles) must not leave a stale
    // two-qubit gate placement or conflict message behind.
    useEffect(() => {
      setPendingControl(null);
      setConflict(null);
    }, [ops]);

    const activeGate = allowedGates.includes(selectedGate) ? selectedGate : allowedGates[0];
    const isRotationSelected = activeGate === 'RX' || activeGate === 'RY' || activeGate === 'RZ';

    const opQubits = (op: CircuitOp): number[] =>
      op.control !== undefined ? [op.control, op.target] : [op.target];

    const conflictsInStep = (step: number, qubits: number[], excludeId?: string): CircuitOp[] =>
      ops.filter(
        (op) =>
          op.id !== excludeId &&
          op.step === step &&
          opQubits(op).some((qubit) => qubits.includes(qubit)),
      );

    const clampQubit = (value: number): number => Math.max(0, Math.min(numQubits - 1, value));

  const getOpAt = (step: number, qubit: number): CircuitOp | undefined =>
    ops.find((o) => o.step === step && (o.target === qubit || o.control === qubit));

  const placeGateAt = (gate: GateType, step: number, qubit: number, customAngle?: number) => {
    if (TWO_QUBIT_GATES.has(gate)) {
          if (numQubits < 2) return;
          if (pendingControl && pendingControl.step === step && pendingControl.gate === gate) {
            if (pendingControl.qubit === qubit) {
              setPendingControl(null);
              setConflict(null);
              return;
            }
            const conflicts = conflictsInStep(step, [pendingControl.qubit, qubit]);
            if (conflicts.length > 0) {
              setConflict(
                `Step ${step + 1}: q${pendingControl.qubit} and q${qubit} are not both free in the same step. Choose another step.`,
              );
              return;
            }
            onChangeOps([
              ...ops,
              {
                id: `${Date.now()}-${Math.random()}`,
                gate,
                control: pendingControl.qubit,
                target: qubit,
                step,
              },
            ]);
            setPendingControl(null);
            setConflict(null);
            return;
          }
          if (conflictsInStep(step, [qubit]).length > 0) {
            setConflict(
              `Step ${step + 1}: q${qubit} already has an operation. Choose an empty step for the two-qubit gate.`,
            );
            return;
          }
          setPendingControl({ step, qubit, gate });
          setConflict(null);
          return;
        }

    setPendingControl(null);
        setConflict(null);
        const existing = getOpAt(step, qubit);
    const cleaned = existing ? ops.filter((o) => o.id !== existing.id) : ops;
    const angle =
      gate === 'RX' || gate === 'RY' || gate === 'RZ'
        ? customAngle ?? (rotationDeg * Math.PI) / 180
        : undefined;

    onChangeOps([
      ...cleaned,
      {
        id: `${Date.now()}-${Math.random()}`,
        gate,
        target: qubit,
        angle,
        step,
      },
    ]);
  };

  const handleCellClick = (step: number, qubit: number) => {
      const existing = getOpAt(step, qubit);
      if (existing && !pendingControl) {
        if (TWO_QUBIT_GATES.has(activeGate)) {
          setConflict(
            `Step ${step + 1}: q${qubit} already has an operation. Choose an empty step for the two-qubit gate.`,
          );
          return;
        }
        // Clicking an occupied cell clears a single-qubit placement cleanly.
        onChangeOps(ops.filter((o) => o.id !== existing.id));
        setConflict(null);
        return;
      }
      setConflict(null);
      placeGateAt(activeGate, step, qubit);
    };

  const handleDropOnCell = (e: React.DragEvent<HTMLButtonElement>, step: number, qubit: number) => {
    e.preventDefault();
    setDragHoverCell(null);
    const payload = e.dataTransfer.getData('text/plain');
    if (!payload) return;

    if (payload.startsWith('MOVE:')) {
          const [opId, dragRole = 'control'] = payload.slice(5).split(':');
          const moving = ops.find((o) => o.id === opId);
          if (!moving) return;

          if (moving.control !== undefined) {
            const isControlDrag = dragRole !== 'target';
            let nextControl = isControlDrag
              ? qubit
              : clampQubit(moving.control + (qubit - moving.target));
            let nextTarget = isControlDrag
              ? clampQubit(moving.target + (qubit - moving.control))
              : qubit;

            if (nextControl === nextTarget) {
              if (isControlDrag) {
                if (nextTarget + 1 < numQubits) nextTarget += 1;
                else if (nextTarget - 1 >= 0) nextTarget -= 1;
                else return;
              } else {
                if (nextControl + 1 < numQubits) nextControl += 1;
                else if (nextControl - 1 >= 0) nextControl -= 1;
                else return;
              }
            }

            const conflicts = conflictsInStep(step, [nextControl, nextTarget], opId);
            if (conflicts.length > 0) {
              setConflict(
                `Step ${step + 1}: the destination has another operation on q${nextControl} or q${nextTarget}. Choose an empty step.`,
              );
              return;
            }

            onChangeOps([
              ...ops.filter((o) => o.id !== opId),
              { ...moving, step, control: nextControl, target: nextTarget },
            ]);
            setPendingControl(null);
            setConflict(null);
            return;
          }

          // Single-qubit moves replace whatever occupies the destination slot.
          const withoutTarget = ops.filter(
            (o) =>
              o.id !== opId &&
              !(o.step === step && (o.target === qubit || o.control === qubit)),
          );
          onChangeOps([...withoutTarget, { ...moving, step, target: qubit }]);
                setConflict(null);
                return;
              }

        if (payload.startsWith('NEW:')) {
          const gate = payload.slice(4) as GateType;
          if (TWO_QUBIT_GATES.has(gate)) {
            if (numQubits < 2) return;
            const partner = qubit + 1 < numQubits ? qubit + 1 : 0;
            if (conflictsInStep(step, [qubit, partner]).length > 0) {
              setConflict(
                `Step ${step + 1}: q${qubit} and q${partner} are not both free. Choose an empty step for the two-qubit gate.`,
              );
              return;
            }
            onChangeOps([
              ...ops,
              { id: `${Date.now()}-${Math.random()}`, gate, control: qubit, target: partner, step },
            ]);
            setConflict(null);
          } else {
            placeGateAt(gate, step, qubit);
          }
        }
      };

  return (
    <div className="lab-panel p-5">
      {/* Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-violet-400">
            Circuit Lab Canvas
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-extrabold text-white">Quantum Circuit Builder</h2>
            <SectionDetails
              label="Quantum Circuit Builder"
              details="Build a circuit qubit by qubit: place gates, set the number of qubits, and press run to see the probability distribution."
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onChangeNumQubits && (
            <div className="flex items-center gap-1 bg-[#0C0814] border border-violet-500/20 rounded-full p-0.5 text-xs">
              {[1, 2, 3, 4].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => onChangeNumQubits(q)}
                  className={`px-2.5 py-1 rounded-full font-bold transition ${
                    numQubits === q ? 'bg-violet-400 text-[#06040C]' : 'text-slate-300 hover:text-white'
                  }`}
                  aria-label={`Use ${q}Q — ${q} qubit${q > 1 ? 's' : ''}`}
                >
                  {q}Q
                </button>
              ))}
            </div>
          )}

          {onRun && (
            <button
              type="button"
              onClick={onRun}
              className="btn-violet inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs"
            >
              <Play size={13} /> Run
            </button>
          )}

          {onToggleStepMode && (
            <button
              type="button"
              onClick={onToggleStepMode}
              className={`px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                stepMode
                  ? 'bg-violet-400/20 border-violet-400 text-violet-300'
                  : 'bg-[#0C0814] border-violet-500/25 text-slate-200 hover:border-violet-400'
              }`}
            >
              {stepMode ? 'Exit Step-Through' : 'Step Through'}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setPendingControl(null);
              if (onReset) onReset();
              else onChangeOps([]);
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-[#0C0814] border border-violet-500/25 text-slate-300 hover:text-white"
          >
            <RotateCcw size={13} /> Reset
          </button>
        </div>
      </div>

      {/* Step-through Controller */}
      {stepMode && (
        <div className="circuit-subpanel px-3.5 py-2.5 mb-4 flex flex-wrap items-center justify-between gap-2 border-violet-400/40">
          <span className="text-xs text-violet-300 font-semibold">
            {stepLabel ?? 'Stepping through circuit...'}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPrevStep}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#06040C] border border-violet-500/30 text-xs font-bold text-violet-300 hover:border-violet-400"
              aria-label="Back — previous step"
            >
              <SkipBack size={13} /> Back
            </button>
            <button
              type="button"
              onClick={onNextStep}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-violet-400 text-[#06040C] text-xs font-bold hover:brightness-110"
              aria-label="Next — next step"
            >
              Next <SkipForward size={13} />
            </button>
          </div>
        </div>
      )}

      {/* Draggable Gate Palette */}
      <div className="flex flex-wrap gap-2 mb-3">
        {allowedGates.map((g) => (
          <GateTile
            key={g}
            gate={g}
            selected={activeGate === g}
            onClick={() => {
                          setSelectedGate(g);
                          setPendingControl(null);
                          setConflict(null);
                        }}
            onDragStart={(e) => {
              e.dataTransfer.setData('text/plain', `NEW:${g}`);
              setSelectedGate(g);
            }}
          />
        ))}
      </div>

      {/* Angle selector for RX/RY/RZ */}
      {isRotationSelected && (
        <div className="circuit-subpanel px-3 py-2 mb-3 flex flex-wrap items-center gap-3 text-xs">
          <span className="text-violet-300 font-bold">Rotation angle θ:</span>
          <input
            type="range"
            min={15}
            max={360}
            step={15}
            value={rotationDeg}
            onChange={(e) => setRotationDeg(Number(e.target.value))}
            className="w-40 accent-violet-400"
            aria-label="Rotation angle in degrees"
          />
          <span className="font-mono-code text-violet-300">{rotationDeg}°</span>
        </div>
      )}

      {/* Helper Bar */}
      <div className="text-xs text-slate-300 bg-[#0C0814]/90 border-l-4 border-violet-400 px-3 py-2 rounded-r-lg mb-4">
        <strong className="text-violet-300">{GATE_META[activeGate].label}:</strong>{' '}
        {GATE_META[activeGate].short}. Drag a gate onto any wire, or click a wire slot!
        {TWO_QUBIT_GATES.has(activeGate) && (
                  <span className="block text-emerald-300 font-semibold mt-0.5">
                    {pendingControl
                      ? `Now click an empty second qubit in Step ${pendingControl.step + 1} to complete ${pendingControl.gate}.`
                      : `Click an empty first qubit, then an empty second qubit in the same step (or drag & drop onto an empty pair).`}
                  </span>
                )}
                {conflict && <span className="block text-rose-300 font-semibold mt-1">{conflict}</span>}
      </div>

      {/* Circuit Wire Grid */}
      <div className="overflow-x-auto pb-1">
        <div
          className="grid gap-y-2 items-center min-w-[440px]"
          style={{ gridTemplateColumns: `72px repeat(${numSteps}, minmax(56px, 1fr))` }}
        >
          <div />
          {Array.from({ length: numSteps }, (_, s) => (
            <div key={s} className="text-center text-[11px] font-bold text-slate-400 pb-1">
              Step {s + 1}
            </div>
          ))}

          {Array.from({ length: numQubits }, (_, q) => (
            <React.Fragment key={q}>
              <div className="flex items-center gap-1.5 pr-2">
                <span className="font-mono-code text-xs font-bold text-violet-300">q{q}</span>
                <span className="font-mono-code text-[11px] px-1.5 py-0.5 rounded bg-violet-500/10 text-violet-300/80 border border-violet-500/20">
                  |0⟩
                </span>
              </div>

              {Array.from({ length: numSteps }, (_, s) => {
                const op = getOpAt(s, q);
                const cellKey = `${s}-${q}`;
                const isHover = dragHoverCell === cellKey;
                const isPending = pendingControl?.step === s && pendingControl?.qubit === q;
                const isActiveStep = op && activeOpId === op.id;

                const multiOpInStep = ops.find((o) => o.step === s && o.control !== undefined);
                const minQ = multiOpInStep ? Math.min(multiOpInStep.control ?? 0, multiOpInStep.target) : -1;
                const maxQ = multiOpInStep ? Math.max(multiOpInStep.control ?? 0, multiOpInStep.target) : -1;
                const isCtrl = op?.control === q;
                                const isTarg = op?.target === q && op?.control !== undefined;
                                const cellGlyph = op
                                  ? op.gate === 'MEASURE'
                                    ? 'M'
                                    : op.gate === 'CNOT'
                                      ? '⊕'
                                      : op.gate === 'CZ'
                                        ? 'Z'
                                        : op.gate === 'SWAP'
                                          ? '×'
                                          : op.gate
                                  : '+';

                return (
                  <button
                    key={cellKey}
                    type="button"
                    onClick={() => handleCellClick(s, q)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (dragHoverCell !== cellKey) setDragHoverCell(cellKey);
                    }}
                    onDragLeave={() => setDragHoverCell(null)}
                    onDrop={(e) => handleDropOnCell(e, s, q)}
                    aria-label={`Qubit ${q}, Step ${s + 1}, ${cellGlyph}${op ? ` (${op.gate})` : ' — empty'}`}
                    className={`relative h-14 grid place-items-center rounded-xl transition ${
                      isHover
                        ? 'bg-violet-400/20 ring-2 ring-violet-400'
                        : isPending
                          ? 'bg-emerald-400/15 ring-2 ring-emerald-400'
                          : 'hover:bg-violet-500/10'
                    }`}
                  >
                    {/* Wire */}
                                        <span className="absolute left-0 right-0 h-[2px] bg-[#A855F7]/70" />

                                        {/* Two-qubit vertical connector */}
                                        {multiOpInStep && q >= minQ && q <= maxQ && (
                                          <span
                                            className="absolute left-1/2 -translate-x-1/2 w-[2.5px] bg-emerald-400"
                        style={{
                          top: q === minQ ? '50%' : '-6px',
                          bottom: q === maxQ ? '50%' : '-6px',
                        }}
                      />
                    )}

                    {isPending && (
                      <span className="relative z-10 w-4 h-4 rounded-full bg-emerald-400 animate-ping" />
                    )}

                    {/* Control Dot / SWAP X */}
                                        {isCtrl && op && (
                                          <span
                                            draggable
                                            onDragStart={(e) => {
                                              e.stopPropagation();
                                              e.dataTransfer.setData('text/plain', `MOVE:${op.id}:control`);
                                            }}
                        className={`relative z-10 grid place-items-center ${
                          op.gate === 'SWAP'
                            ? 'w-7 h-7 rounded-full bg-[#06040C] border-2 border-sky-400 text-sky-300 font-bold text-xs'
                                                        : 'w-4 h-4 rounded-full bg-emerald-400'
                        } ${isActiveStep ? 'ring-4 ring-violet-300' : ''}`}
                      >
                        {op.gate === 'SWAP' ? '×' : ''}
                      </span>
                    )}

                    {/* Target Node for CNOT / CZ / SWAP */}
                                        {isTarg && op && (
                                          <span
                                            draggable
                                            onDragStart={(e) => {
                                              e.stopPropagation();
                                              e.dataTransfer.setData('text/plain', `MOVE:${op.id}:target`);
                                            }}
                        className={`relative z-10 w-8 h-8 rounded-full bg-[#06040C] border-2 grid place-items-center font-bold text-sm ${
                          op.gate === 'SWAP'
                            ? 'border-sky-400 text-sky-300'
                            : op.gate === 'CZ'
                              ? 'border-teal-400 text-teal-200'
                              : 'border-emerald-400 text-emerald-300'
                        } ${isActiveStep ? 'ring-4 ring-violet-300' : ''}`}
                      >
                        {op.gate === 'SWAP' ? '×' : op.gate === 'CZ' ? 'Z' : '⊕'}
                      </span>
                    )}

                    {/* Single-Qubit / Measure Gate Tile */}
                    {op && op.control === undefined && (
                      <span
                        draggable
                        onDragStart={(e) => {
                          e.stopPropagation();
                          e.dataTransfer.setData('text/plain', `MOVE:${op.id}`);
                        }}
                        className={`group relative z-10 min-w-[38px] h-9 px-2 rounded-xl font-extrabold text-xs text-[#06040C] grid place-items-center shadow-lg cursor-grab active:cursor-grabbing ${
                          isActiveStep ? 'ring-4 ring-white scale-110' : ''
                        }`}
                        style={{ backgroundColor: GATE_META[op.gate].badgeBg }}
                      >
                        {op.gate === 'MEASURE' ? 'M' : op.gate}
                        <Trash2
                          size={10}
                          className="hidden group-hover:block absolute -top-1.5 -right-1.5 bg-[#06040C] text-rose-400 rounded-full p-0.5"
                        />
                      </span>
                    )}
                  </button>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};
