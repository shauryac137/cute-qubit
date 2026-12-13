import React from 'react';
import type { GateType } from '../quantum/simulator';

export const GATE_META: Record<
  GateType,
  { label: string; short: string; colorClass: string; badgeBg: string }
> = {
  H: { label: 'Hadamard', short: '50/50 superposition spin', colorClass: 'text-violet-300', badgeBg: '#A855F7' },
  X: { label: 'Pauli-X', short: 'Flips |0⟩ ↔ |1⟩', colorClass: 'text-rose-300', badgeBg: '#FB7185' },
  Y: { label: 'Pauli-Y', short: 'Bit + phase flip', colorClass: 'text-sky-300', badgeBg: '#38BDF8' },
  Z: { label: 'Pauli-Z', short: 'Flips phase sign (+ to −)', colorClass: 'text-violet-300', badgeBg: '#C084FC' },
  S: { label: 'S Gate', short: '90° phase turn', colorClass: 'text-indigo-300', badgeBg: '#818CF8' },
  T: { label: 'T Gate', short: '45° phase turn', colorClass: 'text-sky-300', badgeBg: '#38BDF8' },
  RX: { label: 'RX(θ)', short: 'Rotate around X axis', colorClass: 'text-rose-300', badgeBg: '#F43F5E' },
  RY: { label: 'RY(θ)', short: 'Rotate around Y axis', colorClass: 'text-violet-300', badgeBg: '#A855F7' },
  RZ: { label: 'RZ(θ)', short: 'Rotate around Z axis', colorClass: 'text-violet-300', badgeBg: '#A855F7' },
  CNOT: { label: 'CNOT', short: 'Entangles Control → Target', colorClass: 'text-emerald-300', badgeBg: '#34D399' },
  CZ: { label: 'CZ', short: 'Controlled phase flip', colorClass: 'text-teal-300', badgeBg: '#2DD4BF' },
  SWAP: { label: 'SWAP', short: 'Swaps two qubits', colorClass: 'text-sky-300', badgeBg: '#38BDF8' },
  MEASURE: { label: 'Measure', short: 'Reads out 0 or 1', colorClass: 'text-yellow-200', badgeBg: '#FACC15' },
};

interface GateTileProps {
  gate: GateType;
  selected?: boolean;
  draggable?: boolean;
  onClick?: () => void;
  onDragStart?: (e: React.DragEvent<HTMLButtonElement>) => void;
}

export const GateTile: React.FC<GateTileProps> = ({
  gate,
  selected = false,
  draggable = true,
  onClick,
  onDragStart,
}) => {
  const meta = GATE_META[gate];
  return (
    <button
      type="button"
      draggable={draggable}
      onDragStart={onDragStart}
      onClick={onClick}
      aria-pressed={selected}
      title={`${meta.label} — ${meta.short} (Drag onto a wire or click to select)`}
      className={`group flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${
              selected
                ? 'bg-violet-400/20 border-violet-400 text-violet-300'
                : 'bg-[#0C0814] border-violet-500/20 text-slate-200 hover:border-violet-400/60 hover:bg-[#171021]'
            }`}
    >
      <span
        className="w-6 h-6 rounded-lg grid place-items-center text-[11px] font-extrabold text-[#06040C] shrink-0"
        style={{ backgroundColor: meta.badgeBg }}
      >
        {gate === 'MEASURE' ? 'M' : gate}
      </span>
      <span>{meta.label}</span>
    </button>
  );
};
