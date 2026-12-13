import {
  formatBasis,
  getProbabilities,
  sampleShots,
  simulateCircuit,
  type CircuitOp,
} from './simulator';

export type QiskitRunResult = {
  ok: boolean;
  output: string;
  probabilities?: { basis: string; prob: number }[];
  counts?: Record<string, number>;
  error?: string;
  line?: number;
};

type Register = { name: string; type: 'quantum' | 'classical'; size: number; offset: number };

type ParsedOperand =
  | { kind: 'qubit'; global: number }
  | { kind: 'clbit'; global: number }
  | { kind: 'register'; register: Register; all: true };

const GATE_METHODS = new Set([
  'h', 'x', 'y', 'z', 's', 't',
  'rx', 'ry', 'rz', 'cx', 'cnot', 'cz', 'swap',
]);

function stripComments(line: string): string {
  let quote: string | null = null;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (quote) {
      if (char === quote) quote = null;
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (char === '#') {
      return line.slice(0, i);
    }
  }
  return line;
}

function splitArguments(raw: string): string[] {
  const args: string[] = [];
  let current = '';
  let depth = 0;
  let quote: string | null = null;
  for (const char of raw) {
    if (quote) {
      current += char;
      if (char === quote) quote = null;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      current += char;
      continue;
    }
    if (char === '[' || char === '(') depth++;
    if (char === ']' || char === ')') depth--;
    if (char === ',' && depth === 0) {
      args.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  if (current.trim()) args.push(current.trim());
  return args;
}

function evaluateAngle(expression: string): number {
  let text = expression.replace(/\bmath\.pi\b/g, 'Math.PI').replace(/\bpi\b/g, 'Math.PI');
  text = text.replace(/\bsqrt\b/g, 'Math.sqrt');
  if (!/^[0-9Math.PI.+\-*/()\s]+$/.test(text)) {
    throw new Error(`Unsupported angle expression: ${expression}`);
  }
  // eslint-disable-next-line no-new-func
  const value = Function(`"use strict"; return (${text});`)();
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`Angle expression is not a finite number: ${expression}`);
  }
  return value;
}

function parseRegisterDeclaration(line: string): Register | null {
  const quantum = line.match(/QuantumRegister\s*\(\s*(\d+)\s*(?:,\s*['"]([^'"]*)['"])?\s*\)/);
  if (quantum) {
    return {
      name: quantum[2] || `q${quantum[1]}`,
      type: 'quantum',
      size: Number(quantum[1]),
      offset: 0,
    };
  }
  const classical = line.match(/ClassicalRegister\s*\(\s*(\d+)\s*(?:,\s*['"]([^'"]*)['"])?\s*\)/);
  if (classical) {
    return {
      name: classical[2] || `c${classical[1]}`,
      type: 'classical',
      size: Number(classical[1]),
      offset: 0,
    };
  }
  return null;
}

function parseCircuitDeclaration(
  line: string,
  quantumRegisters: Map<string, Register>,
  classicalRegisters: Map<string, Register>,
): { qubits: number; clbits: number } | null {
  const match = line.match(/(\w+)\s*=\s*QuantumCircuit\s*\((.*)\)\s*$/);
  if (!match) return null;
  const args = splitArguments(match[2]);
  let qubits = 0;
  let clbits = 0;

  args.forEach((arg, index) => {
    const quantum = quantumRegisters.get(arg);
    if (quantum) {
      qubits += quantum.size;
      return;
    }
    const classical = classicalRegisters.get(arg);
    if (classical) {
      clbits += classical.size;
      return;
    }
    if (/^\d+$/.test(arg)) {
      const value = Number(arg);
      // A bare integer in QuantumCircuit(n) adds qubits; with two integers it is qubits, clbits.
      if (index === 0) qubits = value;
      else if (index === 1 && args.length === 2) clbits = value;
    }
  });

  return { qubits, clbits };
}

function operandGlobal(
  raw: string,
  quantumRegisters: Map<string, Register>,
  classicalRegisters: Map<string, Register>,
  quantumOffsets: Map<string, number>,
  classicalOffsets: Map<string, number>,
): ParsedOperand {
  const indexed = raw.match(/^([A-Za-z_]\w*)\[(\d+)\]$/);
  if (indexed) {
    const name = indexed[1];
    const index = Number(indexed[2]);
    const quantum = quantumRegisters.get(name);
    if (quantum) {
      if (index < 0 || index >= quantum.size) throw new Error(`Qubit index ${index} is out of range for ${name}.`);
      return { kind: 'qubit', global: (quantumOffsets.get(name) ?? quantum.offset) + index };
    }
    const classical = classicalRegisters.get(name);
    if (classical) {
      if (index < 0 || index >= classical.size) throw new Error(`Classical bit index ${index} is out of range for ${name}.`);
      return { kind: 'clbit', global: (classicalOffsets.get(name) ?? classical.offset) + index };
    }
    throw new Error(`Unknown register or qubit: ${raw}`);
  }

  if (/^\d+$/.test(raw)) return { kind: 'qubit', global: Number(raw) };

  const register = quantumRegisters.get(raw) ?? classicalRegisters.get(raw);
  if (register) {
    return { kind: 'register', register, all: true };
  }

  throw new Error(`Unknown qubit or register: ${raw}`);
}

function operandsForGate(
  args: string[],
  quantumRegisters: Map<string, Register>,
  classicalRegisters: Map<string, Register>,
  quantumOffsets: Map<string, number>,
  classicalOffsets: Map<string, number>,
): ParsedOperand[] {
  return args.map((arg) => operandGlobal(arg, quantumRegisters, classicalRegisters, quantumOffsets, classicalOffsets));
}

function registerGlobals(operands: ParsedOperand[], kind: 'qubit' | 'clbit'): number[] {
  const result: number[] = [];
  for (const operand of operands) {
    if (operand.kind === kind) result.push(operand.global);
    else if (operand.kind === 'register') {
      for (let i = 0; i < operand.register.size; i++) {
        result.push((operand.register.type === 'quantum' ? operand.register.offset : operand.register.offset) + i);
      }
    }
  }
  return result;
}

export function runQiskitCode(code: string): QiskitRunResult {
  const lines = code.split(/\r?\n/);
  const quantumRegisters = new Map<string, Register>();
  const classicalRegisters = new Map<string, Register>();
  const quantumOffsets = new Map<string, number>();
  const classicalOffsets = new Map<string, number>();
  let numQubits = 0;
  let numClbits = 0;
  let circuitVariable = 'qc';
  let sawCircuit = false;
  const ops: CircuitOp[] = [];
  const measurements: { qubit: number; clbit: number }[] = [];
  const linesWithErrors: string[] = [];

  const addRegister = (register: Register) => {
    if (register.type === 'quantum') {
      register.offset = numQubits;
      quantumOffsets.set(register.name, register.offset);
      numQubits += register.size;
    } else {
      register.offset = numClbits;
      classicalOffsets.set(register.name, register.offset);
      numClbits += register.size;
    }
    if (register.type === 'quantum') quantumRegisters.set(register.name, register);
    else classicalRegisters.set(register.name, register);
  };

  for (let index = 0; index < lines.length; index++) {
    const lineNumber = index + 1;
    const raw = stripComments(lines[index]).trim();
    if (!raw) continue;

    try {
      if (/^\s*(from|import)\s+/.test(raw)) continue;

      const register = parseRegisterDeclaration(raw);
      if (register) {
        addRegister(register);
        continue;
      }

      const circuitMatch = raw.match(/(\w+)\s*=\s*QuantumCircuit\s*\((.*)\)\s*$/);
      if (circuitMatch) {
        circuitVariable = circuitMatch[1];
        sawCircuit = true;
        const declaration = parseCircuitDeclaration(raw, quantumRegisters, classicalRegisters);
        if (!declaration) throw new Error('Could not read the QuantumCircuit declaration.');
        // Bare integers are handled by the declaration; registers already contributed to totals.
        if (declaration.qubits > 0 || declaration.clbits > 0) {
          // If the circuit is built from registers, keep the register totals.
          // If it is built from bare integers, set the totals directly.
          const usesOnlyIntegers = circuitMatch[2].split(',').every((arg) => /^\d+$/.test(arg.trim()));
          if (usesOnlyIntegers) {
            numQubits = declaration.qubits;
            numClbits = declaration.clbits;
            quantumOffsets.clear();
            classicalOffsets.clear();
            quantumRegisters.clear();
            classicalRegisters.clear();
          }
        }
        continue;
      }

      if (!raw.startsWith(`${circuitVariable}.`)) {
        if (/^\w+\s*=/.test(raw)) {
          throw new Error(`Only one circuit variable (${circuitVariable}) is supported by the browser runner.`);
        }
        continue;
      }

      const methodMatch = raw.match(/^(\w+)\.(\w+)\s*\((.*)\)\s*$/);
      if (!methodMatch) {
        if (raw.includes('draw(') || raw.includes('print(')) continue;
        throw new Error(`Unsupported line: ${raw}`);
      }
      const method = methodMatch[2];
      const args = splitArguments(methodMatch[3]);

      if (method === 'barrier' || method === 'delay') continue;
      if (method === 'measure_all') {
        if (!sawCircuit) throw new Error('Call measure_all after creating a circuit.');
        for (let qubit = 0; qubit < numQubits; qubit++) {
          if (qubit < numClbits) measurements.push({ qubit, clbit: qubit });
        }
        continue;
      }

      if (method === 'measure') {
        if (args.length !== 2) throw new Error('measure needs a qubit and a classical bit.');
        const qOperands = operandsForGate(args.slice(0, 1), quantumRegisters, classicalRegisters, quantumOffsets, classicalOffsets);
        const cOperands = operandsForGate(args.slice(1, 2), quantumRegisters, classicalRegisters, quantumOffsets, classicalOffsets);
        const qubits = registerGlobals(qOperands, 'qubit');
        const clbits = registerGlobals(cOperands, 'clbit');
        if (qubits.length !== clbits.length) {
          throw new Error('measure needs the same number of qubits and classical bits.');
        }
        qubits.forEach((qubit, index) => {
          if (clbits[index] < 0 || clbits[index] >= numClbits) throw new Error(`Classical bit index ${clbits[index]} is out of range.`);
          measurements.push({ qubit, clbit: clbits[index] });
        });
        continue;
      }

      if (!GATE_METHODS.has(method)) {
        if (method === 'reset' || method === 'initialize' || method === 'unitary' || method === 'compose') {
          throw new Error(`The browser runner does not support ${method} yet. Use gates, measurements, and barriers.`);
        }
        throw new Error(`Unsupported Qiskit method: qc.${method}(...)`);
      }

      if (method === 'cx' || method === 'cnot' || method === 'cz' || method === 'swap') {
        if (args.length !== 2) throw new Error(`${method} needs two qubits.`);
        const operands = operandsForGate(args, quantumRegisters, classicalRegisters, quantumOffsets, classicalOffsets);
        const qubits = registerGlobals(operands, 'qubit');
        if (qubits.length !== 2) throw new Error(`${method} needs two qubit operands.`);
        if (qubits[0] === qubits[1]) throw new Error(`${method} needs two different qubits.`);
        ops.push({
          id: `qiskit-${ops.length}`,
          gate: method === 'cx' || method === 'cnot' ? 'CNOT' : method === 'cz' ? 'CZ' : 'SWAP',
          control: qubits[0],
          target: qubits[1],
          step: ops.length,
        });
        continue;
      }

      if (args.length < 1 || args.length > 2) throw new Error(`${method} expects one or two qubit operands.`);
      const operands = operandsForGate(args, quantumRegisters, classicalRegisters, quantumOffsets, classicalOffsets);
      const qubits = registerGlobals(operands, 'qubit');
      if (qubits.length !== 1) throw new Error(`${method} needs one qubit operand.`);
      let angle: number | undefined;
      if (method === 'rx' || method === 'ry' || method === 'rz') {
        if (args.length !== 2) throw new Error(`${method} needs an angle and one qubit.`);
        angle = evaluateAngle(args[0]);
      }
      ops.push({
        id: `qiskit-${ops.length}`,
        gate: method.toUpperCase() as CircuitOp['gate'],
        target: qubits[0],
        angle,
        step: ops.length,
      });
    } catch (error) {
      linesWithErrors.push(`Line ${lineNumber}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  if (!sawCircuit) {
    return {
      ok: false,
      output: 'No QuantumCircuit found. Start with: qc = QuantumCircuit(2)',
      line: 1,
    };
  }
  if (linesWithErrors.length) {
    return {
      ok: false,
      output: linesWithErrors.join('\n'),
      line: linesWithErrors.length,
    };
  }
  if (numQubits <= 0 || numQubits > 4) {
    return { ok: false, output: `The browser runner supports 1–4 qubits; this circuit has ${numQubits}.`, line: 1 };
  }

  const state = simulateCircuit(numQubits, ops);
  const probabilities = getProbabilities(state).map((prob, index) => ({
    basis: formatBasis(index, numQubits),
    prob,
  }));
  const shots = sampleShots(state, numQubits, 1024);
  const measured = new Map<number, number>();
  for (const measurement of measurements) measured.set(measurement.qubit, measurement.clbit);

  let counts: Record<string, number> | undefined;
  if (measurements.length > 0 && numClbits > 0) {
    counts = {};
    for (const [fullBasis, fullCount] of Object.entries(shots)) {
      let key = '';
      for (let clbit = numClbits - 1; clbit >= 0; clbit--) {
        const qubit = [...measured.entries()].find(([, target]) => target === clbit)?.[0];
        const bit = qubit === undefined ? 0 : (Number.parseInt(fullBasis, 2) >> qubit) & 1;
        key = `${bit}${key}`;
      }
      counts[key] = (counts[key] ?? 0) + fullCount;
    }
  }

  const linesOut: string[] = [];
  linesOut.push(`Browser simulation • ${numQubits} qubit${numQubits === 1 ? '' : 's'} • ${numClbits} classical bit${numClbits === 1 ? '' : 's'} • 1024 shots`);
  linesOut.push('');
  linesOut.push('Final probabilities:');
  for (const item of probabilities) {
    if (item.prob > 1e-9) linesOut.push(`  ${item.basis}: ${(item.prob * 100).toFixed(1)}%`);
  }
  if (counts) {
    linesOut.push('');
    linesOut.push('Sampled counts (seeded, mapped to classical bits):');
    for (const [key, count] of Object.entries(counts).sort((a, b) => b[1] - a[1])) {
      linesOut.push(`  ${key}: ${count}`);
    }
  } else if (measurements.length === 0) {
    linesOut.push('');
    linesOut.push('No measurements found, so Qiskit-style counts are not available. The probabilities above are exact.');
  }

  return {
    ok: true,
    output: linesOut.join('\n'),
    probabilities,
    counts,
  };
}