import { describe, expect, it } from 'vitest';
import { runQiskitCode } from './qiskitRunner';

const bell = `from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister

q = QuantumRegister(2, 'q')
c = ClassicalRegister(2, 'c')
qc = QuantumCircuit(q, c)
qc.h(q[0])
qc.cx(q[0], q[1])
qc.measure(q, c)`;

const xPlusCnot = `from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister

q = QuantumRegister(2, 'q')
c = ClassicalRegister(2, 'c')
qc = QuantumCircuit(q, c)
qc.x(q[0])
qc.cx(q[0], q[1])
qc.measure(q, c)`;

describe('browser Qiskit runner', () => {
  it('simulates Bell and measures 00/11', () => {
    const result = runQiskitCode(bell);
    expect(result.ok).toBe(true);
    expect(result.probabilities?.find((item) => item.basis === '00')?.prob).toBeCloseTo(0.5);
    expect(result.probabilities?.find((item) => item.basis === '11')?.prob).toBeCloseTo(0.5);
    expect(result.counts?.['00']).toBeGreaterThan(0);
    expect(result.counts?.['11']).toBeGreaterThan(0);
    expect(result.counts?.['01']).toBe(0);
    expect(result.counts?.['10']).toBe(0);
  });

  it('simulates X then CNOT into |11>', () => {
    const result = runQiskitCode(xPlusCnot);
    expect(result.ok).toBe(true);
    expect(result.probabilities?.find((item) => item.basis === '11')?.prob).toBeCloseTo(1);
    expect(result.counts?.['11']).toBe(1024);
  });

  it('supports the exported QuantumCircuit(n, n) + measure_all form', () => {
    const result = runQiskitCode(`from qiskit import QuantumCircuit
qc = QuantumCircuit(1, 1)
qc.h(0)
qc.measure_all()`);
    expect(result.ok).toBe(true);
    expect(result.probabilities?.find((item) => item.basis === '0')?.prob).toBeCloseTo(0.5);
    expect(result.probabilities?.find((item) => item.basis === '1')?.prob).toBeCloseTo(0.5);
    expect(result.counts?.['0']).toBeGreaterThan(0);
    expect(result.counts?.['1']).toBeGreaterThan(0);
  });

  it('rejects unsupported methods with a useful message', () => {
    const result = runQiskitCode(`from qiskit import QuantumCircuit\nqc = QuantumCircuit(1)\nqc.unitary([[1,0],[0,1]], [0])`);
    expect(result.ok).toBe(false);
    expect(result.output).toContain('does not support unitary');
  });

  it('supports real-world Google/Qiskit snippets with AerSimulator, lists, np.pi, and qc.draw()', () => {
    const snippet = `from qiskit import QuantumCircuit, transpile
from qiskit_aer import AerSimulator
import numpy as np

qr = QuantumRegister(2)
qc = QuantumCircuit(2, 2)
qc.h([0, 1])
qc.rz(np.pi / 2, 0)
qc.measure([0, 1], [0, 1])
qc.draw('mpl')

simulator = AerSimulator()
compiled = transpile(qc, simulator)
job = simulator.run(compiled, shots=1000)
result = job.result()
counts = result.get_counts(qc)`;
    const result = runQiskitCode(snippet);
    expect(result.ok).toBe(true);
    expect(result.probabilities?.length).toBe(4);
    expect(result.counts).toBeDefined();
  });
});