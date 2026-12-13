import { getProbabilities, isStateEntangled, type CircuitOp, type Complex, type GateType } from '../quantum/simulator';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  xp: number;
}

export interface PuzzleChallenge {
  id: string;
  title: string;
  description: string;
  hint: string;
  numQubits: number;
  numSteps: number;
  parGates: number;
  allowedGates: GateType[];
  xp: number;
  check: (state: Complex[], numQubits: number, ops: CircuitOp[]) => {
    passed: boolean;
    message: string;
  };
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q-superposition',
    question: 'If Qubi is in a 50/50 superposition (|+⟩) and you measure it once, what do you see?',
    options: [
      'Both 0 and 1 printed on top of each other',
      'Either 0 or 1, chosen randomly (50% chance each)',
      'Always 0.5',
      'An error message',
    ],
    correctIndex: 1,
    explanation: 'Measurement collapses superposition into a single definite classical outcome (0 or 1), with probabilities given by the squared amplitudes.',
    xp: 35,
  },
  {
    id: 'q-phase',
    question: 'What happens when you apply a Z gate to the |+⟩ state?',
    options: [
      'It immediately turns into 100% |1⟩',
      'It stays 50/50 in measurement, but flips the hidden phase from + to − (making |−⟩)',
      'It deletes the qubit',
      'It entangles the qubit with itself',
    ],
    correctIndex: 1,
    explanation: 'Z rotates around the equator (phase). You do not see it in a single measurement bar chart until a follow-up gate like H causes interference!',
    xp: 35,
  },
  {
    id: 'q-entanglement',
    question: 'Which pair of gates creates a Bell entangled pair starting from |00⟩?',
    options: [
      'X on q0, then X on q1',
      'H on q0, then CNOT(q0 → q1)',
      'Z on q0, then SWAP(q0, q1)',
      'H on q0, then H on q0',
    ],
    correctIndex: 1,
    explanation: 'First H puts q0 in superposition, then CNOT(q0 → q1) entangles q0 and q1, giving (|00⟩ + |11⟩)/√2.',
    xp: 40,
  },
  {
    id: 'q-grover',
    question: "How fast does Grover's Search find a marked item among N unsorted items?",
    options: [
      'About √N steps (quadratic speedup)',
      'Always 1 step for any N',
      'N² steps (slower than classical)',
      'It only works on 1 item',
    ],
    correctIndex: 0,
    explanation: "Grover's algorithm amplifies the marked state's amplitude in O(√N) steps instead of checking all N items one by one.",
    xp: 40,
  },
  {
    id: 'q-noise',
    question: 'Why does a 3-qubit repetition code help protect against bit-flip noise?',
    options: [
      'It freezes the computer to absolute zero',
      'It stores one logical bit across 3 qubits so a single flip can be fixed by majority vote',
      'It removes all Hadamard gates automatically',
      'It doubles the speed of light',
    ],
    correctIndex: 1,
    explanation: 'If 1 of the 3 copies flips (e.g., 000 → 010), majority vote still recovers 0!',
    xp: 40,
  },
];

export const PUZZLE_CHALLENGES: PuzzleChallenge[] = [
  {
    id: 'pz-hzh',
    title: 'Turn |0⟩ into |1⟩ using 3 gates (no X allowed!)',
    description: 'Start from |0⟩ and reach 100% |1⟩ using only H and Z gates.',
    hint: 'Spin into superposition with H, flip the hidden phase with Z, then spin back with H!',
    numQubits: 1,
    numSteps: 4,
    parGates: 3,
    allowedGates: ['H', 'Z'],
    xp: 60,
    check: (state) => {
      const p = getProbabilities(state);
      const passed = p[1] > 0.98;
      return {
        passed,
        message: passed
                  ? 'Brilliant interference! H → Z → H steered Qubi straight to |1⟩.'
                  : `Currently |1⟩ is ${Math.round(p[1] * 100)}%. Goal: 100% |1⟩. Re-check the gate order and phase flips.`,
      };
    },
  },
  {
    id: 'pz-bell',
    title: 'Create an Entangled Bell Pair',
    description: 'From |00⟩, produce 50% |00⟩ and 50% |11⟩ with zero |01⟩ or |10⟩.',
    hint: 'Put q0 into superposition with H, then link q0 → q1 using CNOT.',
    numQubits: 2,
    numSteps: 4,
    parGates: 2,
    allowedGates: ['H', 'X', 'Z', 'CNOT'],
    xp: 70,
    check: (state, n) => {
      const p = getProbabilities(state);
      const ent = isStateEntangled(state, n);
      const passed = ent && Math.abs(p[0] - 0.5) < 0.02 && Math.abs(p[3] - 0.5) < 0.02;
      return {
        passed,
        message: passed
                  ? 'Qubi and friend are holding hands! Bell pair created.'
                  : 'Not a Bell pair yet. Goal: only 00 and 11 outcomes with equal probability. Re-check the entangling gates.',
      };
    },
  },
  {
    id: 'pz-anti-bell',
    title: 'Opposite Entangled Twins',
    description: 'Create an entangled state where measuring always gives 50% |01⟩ and 50% |10⟩.',
    hint: 'Build a Bell pair first (H + CNOT), then flip one qubit with X!',
    numQubits: 2,
    numSteps: 4,
    parGates: 3,
    allowedGates: ['H', 'X', 'CNOT'],
    xp: 80,
    check: (state, n) => {
      const p = getProbabilities(state);
      const ent = isStateEntangled(state, n);
      const passed = ent && Math.abs(p[1] - 0.5) < 0.02 && Math.abs(p[2] - 0.5) < 0.02;
      return {
        passed,
        message: passed
          ? 'Awesome! Now q0 and q1 always pick opposite values.'
          : `Currently |01⟩=${Math.round(p[1] * 100)}%, |10⟩=${Math.round(p[2] * 100)}%.`,
      };
    },
  },
  {
    id: 'pz-swap',
    title: 'Teleport-Style State Trade',
    description: 'Put q0 into |1⟩, then move that |1⟩ onto q2 so the final state is 100% |001⟩.',
    hint: 'Flip q0 with X, then SWAP q0 with q2 (or chain CNOTs / SWAPs).',
    numQubits: 3,
    numSteps: 4,
    parGates: 2,
    allowedGates: ['X', 'SWAP', 'CNOT'],
    xp: 85,
    check: (state) => {
      const p = getProbabilities(state);
      const passed = p[1] > 0.98; // |001> = index 1
      return {
        passed,
        message: passed
          ? 'Clean swap! The excitation moved from q0 to q2 (|001⟩).'
          : `Aim for 100% |001⟩ (currently ${Math.round(p[1] * 100)}%).`,
      };
    },
  },
  {
    id: 'pz-ghz',
    title: 'Three-Qubit GHZ Party',
    description: 'Entangle all 3 qubits so the circuit outputs 50% |000⟩ and 50% |111⟩.',
    hint: 'H on q0, CNOT(q0 → q1), and CNOT(q1 → q2).',
    numQubits: 3,
    numSteps: 4,
    parGates: 3,
    allowedGates: ['H', 'X', 'CNOT'],
    xp: 100,
    check: (state, n) => {
      const p = getProbabilities(state);
      const ent = isStateEntangled(state, n);
      const passed = ent && Math.abs(p[0] - 0.5) < 0.02 && Math.abs(p[7] - 0.5) < 0.02;
      return {
        passed,
        message: passed
                  ? '3-Qubit GHZ state unlocked! All three qubits collapse together.'
                  : 'GHZ state not reached yet. Goal: equal 50% |000⟩ and |111⟩. Re-check the entangling gates.',
      };
    },
  },
];
