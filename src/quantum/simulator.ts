/**
 * Cute Qubit — Client-side State-Vector Quantum Simulator
 * Supports 1–4 qubits, complex amplitudes, single- and two-qubit gates (CNOT, CZ, SWAP),
 * step-by-step snapshots, projective measurement sampling, Monte Carlo Pauli noise,
 * 3-qubit repetition error-correction demo, Grover iteration math, and Qiskit code export.
 */

export interface Complex {
  re: number;
  im: number;
}

export type SingleGateType = 'H' | 'X' | 'Y' | 'Z' | 'S' | 'T' | 'RX' | 'RY' | 'RZ';
export type TwoQubitGateType = 'CNOT' | 'CZ' | 'SWAP';
export type GateType = SingleGateType | TwoQubitGateType | 'MEASURE';

export interface CircuitOp {
  id: string;
  gate: GateType;
  target: number;
  control?: number; // control qubit for CNOT/CZ, or second qubit for SWAP
  angle?: number;   // radians for RX, RY, RZ (defaults to pi/2)
  step: number;
}

export interface StepSnapshot {
  step: number;
  label: string;
  opId?: string;
  state: Complex[];
  probabilities: number[];
}

export interface BlochCoords {
  x: number;
  y: number;
  z: number;
  theta: number; // polar angle [0, pi]
  phi: number;   // azimuthal angle [-pi, pi]
}

const INV_SQRT2 = 1 / Math.sqrt(2);

export function c(re: number, im = 0): Complex {
  return { re, im };
}

export function cAdd(a: Complex, b: Complex): Complex {
  return { re: a.re + b.re, im: a.im + b.im };
}

export function cMul(a: Complex, b: Complex): Complex {
  return {
    re: a.re * b.re - a.im * b.im,
    im: a.re * b.im + a.im * b.re,
  };
}

export function cConj(a: Complex): Complex {
  return { re: a.re, im: -a.im };
}

export function cAbsSq(a: Complex): number {
  return a.re * a.re + a.im * a.im;
}

export function cPhase(a: Complex): number {
  return Math.atan2(a.im, a.re);
}

export function formatComplex(z: Complex, decimals = 2): string {
  const re = Math.abs(z.re) < 1e-6 ? 0 : z.re;
  const im = Math.abs(z.im) < 1e-6 ? 0 : z.im;
  if (im === 0) return re.toFixed(decimals);
  if (re === 0) return `${im.toFixed(decimals)}i`;
  const sign = im >= 0 ? '+' : '−';
  return `${re.toFixed(decimals)} ${sign} ${Math.abs(im).toFixed(decimals)}i`;
}

export type Matrix2x2 = [[Complex, Complex], [Complex, Complex]];

/**
 * Tensor product (Kronecker product) of two square matrices.
 * Included for explicit multi-qubit operator construction & verification.
 */
export function tensorProduct(a: Complex[][], b: Complex[][]): Complex[][] {
  const rowsA = a.length;
  const colsA = a[0].length;
  const rowsB = b.length;
  const colsB = b[0].length;
  const out: Complex[][] = Array.from({ length: rowsA * rowsB }, () =>
    Array.from({ length: colsA * colsB }, () => c(0)),
  );
  for (let i = 0; i < rowsA; i++) {
    for (let j = 0; j < colsA; j++) {
      for (let k = 0; k < rowsB; k++) {
        for (let l = 0; l < colsB; l++) {
          out[i * rowsB + k][j * colsB + l] = cMul(a[i][j], b[k][l]);
        }
      }
    }
  }
  return out;
}

export function getGateMatrix(gate: SingleGateType, angle = Math.PI / 2): Matrix2x2 {
  switch (gate) {
    case 'H':
      return [
        [c(INV_SQRT2), c(INV_SQRT2)],
        [c(INV_SQRT2), c(-INV_SQRT2)],
      ];
    case 'X':
      return [
        [c(0), c(1)],
        [c(1), c(0)],
      ];
    case 'Y':
      return [
        [c(0), c(0, -1)],
        [c(0, 1), c(0)],
      ];
    case 'Z':
      return [
        [c(1), c(0)],
        [c(0), c(-1)],
      ];
    case 'S':
      return [
        [c(1), c(0)],
        [c(0), c(0, 1)],
      ];
    case 'T':
      return [
        [c(1), c(0)],
        [c(0), c(INV_SQRT2, INV_SQRT2)],
      ];
    case 'RX': {
      const h = angle / 2;
      return [
        [c(Math.cos(h)), c(0, -Math.sin(h))],
        [c(0, -Math.sin(h)), c(Math.cos(h))],
      ];
    }
    case 'RY': {
      const h = angle / 2;
      return [
        [c(Math.cos(h)), c(-Math.sin(h))],
        [c(Math.sin(h)), c(Math.cos(h))],
      ];
    }
    case 'RZ': {
      const h = angle / 2;
      return [
        [c(Math.cos(h), -Math.sin(h)), c(0)],
        [c(0), c(Math.cos(h), Math.sin(h))],
      ];
    }
  }
}

export function createZeroState(numQubits: number): Complex[] {
  if (!Number.isInteger(numQubits) || numQubits <= 0 || numQubits > 20) {
    throw new RangeError('numQubits must be a positive integer no greater than 20');
  }
  const size = 1 << numQubits;
  const state = Array.from({ length: size }, () => c(0));
  state[0] = c(1);
  return state;
}

export function formatBasis(index: number, numQubits: number): string {
  return index.toString(2).padStart(numQubits, '0');
}

export function applySingleQubitMatrix(
  state: Complex[],
  numQubits: number,
  target: number,
  matrix: Matrix2x2,
): Complex[] {
  const size = state.length;
  const next = state.slice();
  const mask = 1 << (numQubits - 1 - target);
  for (let i = 0; i < size; i++) {
    if ((i & mask) === 0) {
      const j = i | mask;
      const a0 = state[i];
      const a1 = state[j];
      next[i] = cAdd(cMul(matrix[0][0], a0), cMul(matrix[0][1], a1));
      next[j] = cAdd(cMul(matrix[1][0], a0), cMul(matrix[1][1], a1));
    }
  }
  return next;
}

export function applyCNOT(
  state: Complex[],
  numQubits: number,
  control: number,
  target: number,
): Complex[] {
  if (control === target) return state;
  const next = state.slice();
  const cMask = 1 << (numQubits - 1 - control);
  const tMask = 1 << (numQubits - 1 - target);
  for (let i = 0; i < state.length; i++) {
    if ((i & cMask) !== 0 && (i & tMask) === 0) {
      const j = i | tMask;
      next[i] = state[j];
      next[j] = state[i];
    }
  }
  return next;
}

export function applyCZ(
  state: Complex[],
  numQubits: number,
  control: number,
  target: number,
): Complex[] {
  if (control === target) return state;
  const cMask = 1 << (numQubits - 1 - control);
  const tMask = 1 << (numQubits - 1 - target);
  return state.map((amp, i) =>
    (i & cMask) !== 0 && (i & tMask) !== 0 ? c(-amp.re, -amp.im) : amp,
  );
}

export function applySWAP(
  state: Complex[],
  numQubits: number,
  qA: number,
  qB: number,
): Complex[] {
  if (qA === qB) return state;
  const next = state.slice();
  const maskA = 1 << (numQubits - 1 - qA);
  const maskB = 1 << (numQubits - 1 - qB);
  for (let i = 0; i < state.length; i++) {
    const bitA = (i & maskA) !== 0 ? 1 : 0;
    const bitB = (i & maskB) !== 0 ? 1 : 0;
    if (bitA === 0 && bitB === 1) {
      const j = (i | maskA) & ~maskB;
      next[i] = state[j];
      next[j] = state[i];
    }
  }
  return next;
}

/**
 * Projectively measures a single qubit inside an n-qubit statevector and renormalizes.
 */
function probabilityOfQubitOne(state: Complex[], numQubits: number, qubit: number): number {
  const mask = 1 << (numQubits - 1 - qubit);
  let p1 = 0;
  for (let i = 0; i < state.length; i++) {
    if ((i & mask) !== 0) p1 += cAbsSq(state[i]);
  }
  return p1;
}

/**
 * Projectively measures a single qubit inside an n-qubit statevector and renormalizes.
 * If `outcome` is omitted, samples from the Born rule; otherwise collapses to the given outcome.
 */
export function collapseSingleQubit(
  state: Complex[],
  numQubits: number,
  qubit: number,
  outcome?: 0 | 1,
): { outcome: 0 | 1; nextState: Complex[] } {
  if (!Number.isInteger(numQubits) || numQubits <= 0) {
    throw new RangeError('numQubits must be a positive integer');
  }
  if (!Number.isInteger(qubit) || qubit < 0 || qubit >= numQubits) {
    throw new RangeError(`qubit must be an integer in [0, ${numQubits - 1}]`);
  }
  if (outcome !== undefined && outcome !== 0 && outcome !== 1) {
    throw new RangeError('outcome must be 0 or 1');
  }
  const mask = 1 << (numQubits - 1 - qubit);
  const p1 = probabilityOfQubitOne(state, numQubits, qubit);
  const chosen = outcome ?? (Math.random() < p1 ? 1 : 0);
  const norm = Math.sqrt(chosen === 1 ? Math.max(p1, 1e-12) : Math.max(1 - p1, 1e-12));
  const nextState = state.map((amp, i) => {
    const bit = (i & mask) !== 0 ? 1 : 0;
    return bit === chosen ? c(amp.re / norm, amp.im / norm) : c(0);
  });
  return { outcome: chosen, nextState };
}

/** Collapses to the most likely outcome (deterministic ideal-stateview behavior). */
export function collapseSingleQubitMostLikely(
  state: Complex[],
  numQubits: number,
  qubit: number,
): { outcome: 0 | 1; nextState: Complex[] } {
  return collapseSingleQubit(
    state,
    numQubits,
    qubit,
    probabilityOfQubitOne(state, numQubits, qubit) > 0.5 ? 1 : 0,
  );
}

export function applyOperation(state: Complex[], numQubits: number, op: CircuitOp): Complex[] {
  if (!Number.isInteger(numQubits) || numQubits <= 0) {
    throw new RangeError('numQubits must be a positive integer');
  }
  if (op.target < 0 || op.target >= numQubits) {
    throw new RangeError(`target qubit ${op.target} is out of range for ${numQubits} qubits`);
  }
  if (op.gate === 'MEASURE') {
    return collapseSingleQubitMostLikely(state, numQubits, op.target).nextState;
  }
  if (op.gate === 'CNOT') {
    if (op.control === undefined || op.control === op.target || op.control < 0 || op.control >= numQubits) {
      throw new RangeError(`CNOT requires a distinct control qubit in [0, ${numQubits - 1}]`);
    }
    return applyCNOT(state, numQubits, op.control, op.target);
  }
  if (op.gate === 'CZ') {
    if (op.control === undefined || op.control === op.target || op.control < 0 || op.control >= numQubits) {
      throw new RangeError(`CZ requires a distinct control qubit in [0, ${numQubits - 1}]`);
    }
    return applyCZ(state, numQubits, op.control, op.target);
  }
  if (op.gate === 'SWAP') {
    if (op.control === undefined || op.control === op.target || op.control < 0 || op.control >= numQubits) {
      throw new RangeError(`SWAP requires two distinct qubits in [0, ${numQubits - 1}]`);
    }
    return applySWAP(state, numQubits, op.control, op.target);
  }
  return applySingleQubitMatrix(state, numQubits, op.target, getGateMatrix(op.gate, op.angle));
}

export function getProbabilities(state: Complex[]): number[] {
  return state.map(cAbsSq);
}

export function simulateCircuit(numQubits: number, ops: CircuitOp[]): Complex[] {
  let state = createZeroState(numQubits);
  const sorted = [...ops].sort((a, b) => a.step - b.step || a.target - b.target);
  for (const op of sorted) {
    state = applyOperation(state, numQubits, op);
  }
  return state;
}

export function stepThroughCircuit(numQubits: number, ops: CircuitOp[]): StepSnapshot[] {
  let state = createZeroState(numQubits);
  const sorted = [...ops].sort((a, b) => a.step - b.step || a.target - b.target);
  const snapshots: StepSnapshot[] = [
    {
      step: -1,
      label: `Initial state |${'0'.repeat(numQubits)}⟩`,
      state,
      probabilities: getProbabilities(state),
    },
  ];

  for (const op of sorted) {
    state = applyOperation(state, numQubits, op);
    const label =
      op.gate === 'MEASURE'
        ? `MEASURE q${op.target} → collapsed (most likely branch)`
        : op.control !== undefined
          ? `${op.gate}(q${op.control}, q${op.target})`
          : `${op.gate} on q${op.target}`;
    snapshots.push({
      step: op.step,
      label,
      opId: op.id,
      state,
      probabilities: getProbabilities(state),
    });
  }
  return snapshots;
}

export function sampleBasisIndex(probs: number[]): number {
  const r = Math.random();
  let acc = 0;
  for (let i = 0; i < probs.length; i++) {
    acc += probs[i];
    if (r <= acc + 1e-12) return i;
  }
  return probs.length - 1;
}

export function sampleShots(state: Complex[], numQubits: number, shots: number): Record<string, number> {
  const probs = getProbabilities(state);
  const counts: Record<string, number> = {};
  for (let i = 0; i < state.length; i++) {
    counts[formatBasis(i, numQubits)] = 0;
  }
  for (let s = 0; s < shots; s++) {
    const idx = sampleBasisIndex(probs);
    const lbl = formatBasis(idx, numQubits);
    counts[lbl] = (counts[lbl] ?? 0) + 1;
  }
  return counts;
}

/**
 * Monte Carlo Pauli noise (random X/Y/Z),
 * After each non-measure gate, injects a random Pauli (X, Y, Z) error with probability `errorRate`
 * (single-qubit Pauli channel with random X/Y/Z errors), plus mid-circuit MEASURE collapse if present.
 */
export function simulateNoisyShots(
  numQubits: number,
  ops: CircuitOp[],
  errorRate: number,
  shots = 600,
): { counts: Record<string, number>; probabilities: number[] } {
  if (!Number.isInteger(numQubits) || numQubits <= 0 || numQubits > 20) {
    throw new RangeError('numQubits must be a positive integer no greater than 20');
  }
  if (!Number.isFinite(errorRate) || errorRate < 0 || errorRate > 1) {
    throw new RangeError('errorRate must be a finite number between 0 and 1');
  }
  if (!Number.isInteger(shots) || shots <= 0) {
    throw new RangeError('shots must be a positive integer');
  }
  const sorted = [...ops].sort((a, b) => a.step - b.step || a.target - b.target);
  const counts: Record<string, number> = {};
  const size = 1 << numQubits;
  for (let i = 0; i < size; i++) {
    counts[formatBasis(i, numQubits)] = 0;
  }

  const paulis: SingleGateType[] = ['X', 'Y', 'Z'];

  for (let s = 0; s < shots; s++) {
    let st = createZeroState(numQubits);
    for (const op of sorted) {
      if (op.gate === 'MEASURE') {
        st = collapseSingleQubit(st, numQubits, op.target).nextState;
        continue;
      }
      st = applyOperation(st, numQubits, op);

      if (errorRate > 0) {
        if (Math.random() < errorRate) {
          const err = paulis[Math.floor(Math.random() * 3)];
          st = applySingleQubitMatrix(st, numQubits, op.target, getGateMatrix(err));
        }
        if (op.control !== undefined && Math.random() < errorRate) {
          const err = paulis[Math.floor(Math.random() * 3)];
          st = applySingleQubitMatrix(st, numQubits, op.control, getGateMatrix(err));
        }
      }
    }
    const idx = sampleBasisIndex(getProbabilities(st));
    const lbl = formatBasis(idx, numQubits);
    counts[lbl] = (counts[lbl] ?? 0) + 1;
  }

  const probabilities = Array.from({ length: size }, (_, i) => {
    const lbl = formatBasis(i, numQubits);
    return (counts[lbl] ?? 0) / shots;
  });

  return { counts, probabilities };
}

/**
 * 3-Qubit Bit-Flip Repetition Code simulation:
 * Compares encoding logical |0⟩ -> |000⟩ and majority-vote decoding vs. an unencoded single qubit.
 */
export function simulateRepetitionCode(
  physicalErrorRate: number,
  trials = 1000,
): { rawErrorPct: number; correctedErrorPct: number } {
  if (!Number.isFinite(physicalErrorRate) || physicalErrorRate < 0 || physicalErrorRate > 1) {
    throw new RangeError('physicalErrorRate must be a finite number between 0 and 1');
  }
  if (!Number.isInteger(trials) || trials <= 0) {
    throw new RangeError('trials must be a positive integer');
  }
  let rawFailures = 0;
  let correctedFailures = 0;

  for (let t = 0; t < trials; t++) {
    // Unencoded qubit |0> experiencing bit-flip noise
    if (Math.random() < physicalErrorRate) {
      rawFailures++;
    }
    // 3-qubit repetition code |000> -> decode by majority vote
    let ones = 0;
    for (let q = 0; q < 3; q++) {
      if (Math.random() < physicalErrorRate) ones++;
    }
    if (ones >= 2) {
      correctedFailures++;
    }
  }

  return {
    rawErrorPct: (rawFailures / trials) * 100,
    correctedErrorPct: (correctedFailures / trials) * 100,
  };
}

export function getBlochCoordinates(state: Complex[]): BlochCoords {
  const a0 = state[0] ?? c(1);
  const a1 = state[1] ?? c(0);
  const rho01 = cMul(a0, cConj(a1));
  const x = 2 * rho01.re;
  const y = -2 * rho01.im;
  const z = cAbsSq(a0) - cAbsSq(a1);
  const clampedZ = Math.max(-1, Math.min(1, z));
  return {
    x,
    y,
    z,
    theta: Math.acos(clampedZ),
    phi: Math.atan2(y, x),
  };
}

export function stateFromBlochAngles(theta: number, phi: number): Complex[] {
  const half = theta / 2;
  return [
    c(Math.cos(half), 0),
    c(Math.sin(half) * Math.cos(phi), Math.sin(half) * Math.sin(phi)),
  ];
}

export function isStateEntangled(state: Complex[], numQubits: number): boolean {
  if (numQubits < 2) return false;
  for (let q = 0; q < numQubits; q++) {
    const mask = 1 << (numQubits - 1 - q);
    let rho00 = 0;
    let rho11 = 0;
    let rho01 = c(0);
    for (let i = 0; i < state.length; i++) {
      if ((i & mask) === 0) {
        const j = i | mask;
        rho00 += cAbsSq(state[i]);
        rho11 += cAbsSq(state[j]);
        rho01 = cAdd(rho01, cMul(state[i], cConj(state[j])));
      }
    }
    const purity = rho00 * rho00 + rho11 * rho11 + 2 * cAbsSq(rho01);
    if (purity < 1 - 1e-5) return true;
  }
  return false;
}

/**
 * Exact Grover's Search iteration states for N = 2^numQubits items.
 */
export function getOptimalGroverIterations(numQubits: number): number {
  if (!Number.isInteger(numQubits) || numQubits <= 0 || numQubits > 20) {
    throw new RangeError('numQubits must be a positive integer no greater than 20');
  }
  const size = 1 << numQubits;
  if (size <= 2) return 0;
  const theta = Math.asin(1 / Math.sqrt(size));
  return Math.max(0, Math.round(Math.PI / (4 * theta) - 0.5));
}

/**
 * Exact Grover's Search iteration states for N = 2^numQubits items.
 * The default iteration count is the optimal integer for N (2 for 8 items, 1 for 4, etc.).
 */
export function getGroverIterations(
  numQubits: number,
  markedIndex: number,
  iterations: number = getOptimalGroverIterations(numQubits),
): { iteration: number; amplitudes: number[]; probabilities: number[]; caption: string }[] {
  if (!Number.isInteger(numQubits) || numQubits <= 0 || numQubits > 20) {
    throw new RangeError('numQubits must be a positive integer no greater than 20');
  }
  const size = 1 << numQubits;
  if (!Number.isInteger(markedIndex) || markedIndex < 0 || markedIndex >= size) {
    throw new RangeError(`markedIndex must be an integer in [0, ${size - 1}]`);
  }
  if (!Number.isInteger(iterations) || iterations < 0) {
    throw new RangeError('iterations must be a non-negative integer');
  }

  const initialState = Array.from({ length: size }, () => c(1 / Math.sqrt(size)));
  const initial = {
    iteration: 0,
    amplitudes: initialState.map((a) => a.re),
    probabilities: getProbabilities(initialState),
    caption: `Step 0: Uniform superposition! Every item starts with equal amplitude (1/√${size}).`,
  };

  if (size <= 2) {
    return [
      {
        ...initial,
        caption: `Step 0: Uniform superposition! Every item starts with equal amplitude (1/√${size}). Note: Grover's amplification is degenerate for N=2, so the target stays at 50% and cannot be boosted further.`,
      },
    ];
  }

  const results = [initial];
  let state = initialState;
  for (let iter = 1; iter <= iterations; iter++) {
    const prevProb = iter === 1 ? 1 / size : results[iter - 1].probabilities[markedIndex];
    // 1. Oracle: flip sign of marked state
    state = state.map((amp, idx) => (idx === markedIndex ? c(-amp.re, -amp.im) : amp));
    // 2. Diffusion (inversion about the mean)
    const meanRe = state.reduce((sum, a) => sum + a.re, 0) / size;
    const meanIm = state.reduce((sum, a) => sum + a.im, 0) / size;
    state = state.map((amp) => c(2 * meanRe - amp.re, 2 * meanIm - amp.im));

    const currentProb = cAbsSq(state[markedIndex]);
    const targetProb = Math.round(currentProb * 100);
    const direction =
      currentProb > prevProb + 0.01
        ? 'boosting'
        : currentProb < prevProb - 0.01
          ? 'over-rotated; the target chance dropped to'
          : 'holding at';
    results.push({
      iteration: iter,
      amplitudes: state.map((a) => a.re),
      probabilities: getProbabilities(state),
      caption: `Iteration ${iter}: The Oracle tagged |${formatBasis(markedIndex, numQubits)}⟩ with a minus sign, and Diffusion flipped everything around the average—${direction} ${targetProb}%!`,
    });
  }
  return results;
}

export function exportToQiskit(numQubits: number, ops: CircuitOp[]): string {
  const sorted = [...ops].sort((a, b) => a.step - b.step || a.target - b.target);
  const lines = [
    'from qiskit import QuantumCircuit',
    'from qiskit.primitives import StatevectorSampler',
    '',
    `qc = QuantumCircuit(${numQubits}, ${numQubits})`,
    '# The app collapses MEASURE in its stateview; export a single final measurement of the circuit.',
  ];
  for (const op of sorted) {
    const angle = (op.angle ?? Math.PI / 2).toFixed(3);
    switch (op.gate) {
      case 'H':
      case 'X':
      case 'Y':
      case 'Z':
      case 'S':
      case 'T':
        lines.push(`qc.${op.gate.toLowerCase()}(${op.target})`);
        break;
      case 'RX':
      case 'RY':
      case 'RZ':
        lines.push(`qc.${op.gate.toLowerCase()}(${angle}, ${op.target})`);
        break;
      case 'CNOT':
        if (op.control !== undefined) lines.push(`qc.cx(${op.control}, ${op.target})`);
        break;
      case 'CZ':
        if (op.control !== undefined) lines.push(`qc.cz(${op.control}, ${op.target})`);
        break;
      case 'SWAP':
        if (op.control !== undefined) lines.push(`qc.swap(${op.control}, ${op.target})`);
        break;
      case 'MEASURE':
        // The app collapses MEASURE in its stateview; the export uses one final measurement_all.
        break;
    }
  }

  lines.push('qc.measure_all()');
  lines.push('', 'sampler = StatevectorSampler()', 'result = sampler.run([qc], shots=1000).result()', 'print(result[0].data.meas.get_counts())');
  return lines.join('\n');
}

export function explainCircuitForTutor(
  numQubits: number,
  ops: CircuitOp[],
  state: Complex[],
  question: string,
): string {
  const qLower = question.toLowerCase();
  const has = (...terms: string[]) => terms.some((term) => qLower.includes(term) || question.includes(term));
  const probs = getProbabilities(state);
  const activeStates = probs
    .map((p, i) => ({ p, label: formatBasis(i, numQubits) }))
    .filter((x) => x.p > 0.005);
  const entangled = isStateEntangled(state, numQubits);
  const gateNames = ops.map((o) => o.gate);

  if (ops.length === 0) {
    return `Your circuit is currently empty, so all ${numQubits} qubit${numQubits > 1 ? 's sit' : ' sits'} peacefully at |${'0'.repeat(numQubits)}⟩ (100% certain). Try dragging an H gate onto q0 to wake Qubi up into superposition!`;
  }

  if (has('50/50', 'split', 'superposition')) {
    const maxProb = activeStates.reduce((max, state) => Math.max(max, state.p), 0);
    const isSplit = activeStates.length > 1 && maxProb < 0.995;
    if (isSplit) {
      if (gateNames.includes('H') || gateNames.includes('RX') || gateNames.includes('RY')) {
        return `Your output splits probabilities because a rotation or Hadamard (H) gate put at least one qubit into superposition—like spinning a coin on its edge! Right now, measuring picks randomly among: ${activeStates.map((s) => `|${s.label}⟩ (${Math.round(s.p * 100)}%)`).join(', ')}.`;
      }
      return `Your circuit produces a split distribution across: ${activeStates.map((s) => `|${s.label}⟩ (${Math.round(s.p * 100)}%)`).join(', ')}.`;
    }
    return `Your current circuit is deterministic: |${activeStates[0]?.label ?? '0'}⟩ 100% of the time, so there is no 50/50 split to explain. Later gates (or a changed gate order) can undo the superposition—check the full circuit.`;
  }

  if (has('entangl', 'link', 'bell')) {
    if (entangled) {
      return `Yes! Your qubits are genuinely entangled. A CNOT or CZ gate linked a qubit that was already in superposition to another qubit, so they now behave like one shared coin toss (${activeStates.map((s) => `|${s.label}⟩`).join(' & ')}).`;
    }
    return `Not yet! To entangle two qubits, you need BOTH: (1) put one qubit into superposition (e.g., H on q0) AND (2) link them with a two-qubit gate like CNOT or CZ.`;
  }

  if (has('phase', 'rz', 'z gate', 'color')) {
    return `Phase is like the hidden angle of a spinning wave! Gates like Z, S, T, or RZ don't change the bar heights directly, which is why the probabilities stay the same—but the color wheel turns! When you follow up with another H gate, that hidden phase controls whether waves cancel out or boost each other (interference).`;
  }

  if (entangled) {
    return `Your ${ops.length}-gate circuit creates quantum entanglement! Possible outcomes are ${activeStates.map((s) => `|${s.label}⟩ (${Math.round(s.p * 100)}%)`).join(', ')}. Notice how measuring one qubit instantly tells you what the linked partner will be.`;
  }

  if (activeStates.length === 1) {
    return `Your ${ops.length}-gate circuit produces a deterministic outcome: |${activeStates[0].label}⟩ 100% of the time. Even if you passed through superposition along the way, interference steered everything into one final answer!`;
  }

  return `Your ${ops.length}-gate circuit spreads probability across ${activeStates.length} states: ${activeStates.map((s) => `|${s.label}⟩ (${Math.round(s.p * 100)}%)`).join(', ')}. Toggle "Run 1000 shots" to watch real random measurements gather around these odds!`;
}
