import { describe, expect, it } from 'vitest';
import {
  collapseSingleQubit,
    c,
    exportToQiskit,
    explainCircuitForTutor,
    getBlochCoordinates,
    getGateMatrix,
    getGroverIterations,
    getOptimalGroverIterations,
    getProbabilities,
    isStateEntangled,
    simulateCircuit,
    simulateNoisyShots,
    simulateRepetitionCode,
    stateFromBlochAngles,
    stepThroughCircuit,
    tensorProduct,
    type CircuitOp,
  } from './simulator';

describe('Cute Qubit Quantum Simulator', () => {
  it('computes tensor product I ⊗ X accurately', () => {
    const I = [
      [c(1), c(0)],
      [c(0), c(1)],
    ];
    const X = getGateMatrix('X');
    const IX = tensorProduct(I, X);
    expect(IX.length).toBe(4);
    expect(IX[0][1].re).toBeCloseTo(1, 6);
    expect(IX[1][0].re).toBeCloseTo(1, 6);
    expect(IX[2][3].re).toBeCloseTo(1, 6);
    expect(IX[3][2].re).toBeCloseTo(1, 6);
  });

  it('performs CNOT, CZ, and SWAP two-qubit gates', () => {
    // Bell state via H + CNOT
    const bell = simulateCircuit(2, [
      { id: '1', gate: 'H', target: 0, step: 0 },
      { id: '2', gate: 'CNOT', control: 0, target: 1, step: 1 },
    ]);
    const bellProbs = getProbabilities(bell);
    expect(bellProbs[0]).toBeCloseTo(0.5, 6);
    expect(bellProbs[3]).toBeCloseTo(0.5, 6);
    expect(isStateEntangled(bell, 2)).toBe(true);

    // CZ flips sign of |11>
    const cz = simulateCircuit(2, [
      { id: '1', gate: 'X', target: 0, step: 0 },
      { id: '2', gate: 'X', target: 1, step: 0 },
      { id: '3', gate: 'CZ', control: 0, target: 1, step: 1 },
    ]);
    expect(cz[3].re).toBeCloseTo(-1, 6);

    // SWAP moves |10> to |01>
    const swapped = simulateCircuit(2, [
      { id: '1', gate: 'X', target: 0, step: 0 },
      { id: '2', gate: 'SWAP', control: 0, target: 1, step: 1 },
    ]);
    const swapProbs = getProbabilities(swapped);
    expect(swapProbs[1]).toBeCloseTo(1, 6);
    expect(swapProbs[2]).toBeCloseTo(0, 6);
  });

  it('produces step-through snapshots for each gate', () => {
    const ops: CircuitOp[] = [
      { id: 'a', gate: 'H', target: 0, step: 0 },
      { id: 'b', gate: 'Z', target: 0, step: 1 },
      { id: 'c', gate: 'H', target: 0, step: 2 },
    ];
    const steps = stepThroughCircuit(1, ops);
    expect(steps.length).toBe(4);
    expect(steps[0].probabilities[0]).toBeCloseTo(1, 6);
    expect(steps[1].probabilities[0]).toBeCloseTo(0.5, 6);
    expect(steps[3].probabilities[1]).toBeCloseTo(1, 6);
  });

  it('maps Bloch angles <-> statevector consistently', () => {
    const plus = stateFromBlochAngles(Math.PI / 2, 0);
    const coords = getBlochCoordinates(plus);
    expect(coords.x).toBeCloseTo(1, 5);
    expect(coords.z).toBeCloseTo(0, 5);
  });

  it('models Pauli noise and 3-qubit repetition error correction', () => {
    const ops: CircuitOp[] = [{ id: 'x', gate: 'X', target: 0, step: 0 }];
    const clean = simulateNoisyShots(1, ops, 0, 200);
    expect(clean.probabilities[1]).toBeCloseTo(1, 5);

    const noisy = simulateNoisyShots(1, ops, 0.4, 400);
    expect(noisy.probabilities[0]).toBeGreaterThan(0.05);

    const qec = simulateRepetitionCode(0.08, 3000);
        expect(qec.correctedErrorPct).toBeLessThan(qec.rawErrorPct);

        const zeroQec = simulateRepetitionCode(0, 500);
        expect(zeroQec.rawErrorPct).toBe(0);
        expect(zeroQec.correctedErrorPct).toBe(0);
      });

  it('amplifies target probability in Grover iterations', () => {
    const grover = getGroverIterations(3, 5, 2);
    expect(grover[0].probabilities[5]).toBeCloseTo(1 / 8, 5);
    expect(grover[2].probabilities[5]).toBeGreaterThan(0.9);
  });

  it('exports valid Qiskit Python code', () => {
    const code = exportToQiskit(2, [
      { id: '1', gate: 'H', target: 0, step: 0 },
      { id: '2', gate: 'CNOT', control: 0, target: 1, step: 1 },
    ]);
    expect(code).toContain('QuantumCircuit(2, 2)');
    expect(code).toContain('qc.h(0)');
    expect(code).toContain('qc.cx(0, 1)');
      });

      it('collapses mid-circuit measurements before later gates', () => {
        const ops: CircuitOp[] = [
          { id: 'h', gate: 'H', target: 0, step: 0 },
          { id: 'm', gate: 'MEASURE', target: 0, step: 1 },
          { id: 'z', gate: 'Z', target: 0, step: 2 },
          { id: 'h2', gate: 'H', target: 0, step: 3 },
        ];
        const state = simulateCircuit(1, ops);
        const probs = getProbabilities(state);
        expect(probs[0]).toBeCloseTo(0.5, 5);
        expect(probs[1]).toBeCloseTo(0.5, 5);

        const steps = stepThroughCircuit(1, ops);
        const measureSnap = steps.find((s) => s.opId === 'm')!;
        expect(measureSnap.label).toContain('collapsed');
        expect(steps[steps.length - 1].probabilities[1]).not.toBeCloseTo(1, 3);
      });

      it('validates simulator inputs and special-cases N=2', () => {
        expect(() => getGroverIterations(3, 8)).toThrow(RangeError);
        expect(() => getGroverIterations(3, -1)).toThrow(RangeError);
        expect(() => getGroverIterations(3, 1.5)).toThrow(RangeError);
        expect(getGroverIterations(1, 0)).toHaveLength(1);
        expect(getGroverIterations(1, 0)[0].caption).toContain('N=2');

        expect(() => simulateNoisyShots(1, [], 0, 0)).toThrow(RangeError);
        expect(() => simulateRepetitionCode(0.1, 0)).toThrow(RangeError);

        const bell = simulateCircuit(2, [
          { id: 'h', gate: 'H', target: 0, step: 0 },
          { id: 'cx', gate: 'CNOT', control: 0, target: 1, step: 1 },
        ]);
        expect(() => collapseSingleQubit(bell, 2, 2)).toThrow(RangeError);
      });

      it('exports a single final measurement for circuits with MEASURE', () => {
        const code = exportToQiskit(1, [
          { id: 'h', gate: 'H', target: 0, step: 0 },
          { id: 'm', gate: 'MEASURE', target: 0, step: 1 },
        ]);
        expect(code).toContain('qc.measure_all()');
        expect(code).not.toContain('qc.measure(0, 0)');
        expect(code).toContain('data.meas.get_counts()');
      });

      it('uses the optimal Grover count and honest captions', () => {
        const optimal = getGroverIterations(3, 5);
        expect(optimal).toHaveLength(3);
        expect(optimal[2].probabilities[5]).toBeGreaterThan(0.9);
        expect(optimal[2].caption).toContain('boosting');

        const over = getGroverIterations(3, 5, 3);
        expect(over[3].caption).toContain('over-rotated');
        expect(over[3].caption).not.toContain('boosting');
        expect(getOptimalGroverIterations(3)).toBe(2);

        const n2 = getGroverIterations(1, 0);
        expect(n2).toHaveLength(1);
        expect(n2[0].caption).toContain('N=2');
      });

      it('does not claim a split when the final state is deterministic', () => {
    const ops: CircuitOp[] = [
      { id: 'h1', gate: 'H', target: 0, step: 0 },
      { id: 'z', gate: 'Z', target: 0, step: 1 },
      { id: 'h2', gate: 'H', target: 0, step: 2 },
    ];
    const state = simulateCircuit(1, ops);
    const answer = explainCircuitForTutor(1, ops, state, 'Why did my output split 50/50?');
    expect(answer).toContain('deterministic');
    expect(answer).not.toContain('splits probabilities');
  });

  it('does not treat ordinary z-containing words as phase queries', () => {
        const stateH = simulateCircuit(1, [{ id: 'h', gate: 'H', target: 0, step: 0 }]);
        const emptyAnswer = explainCircuitForTutor(1, [], stateH, 'Analyze my circuit');
        expect(emptyAnswer).toContain('currently empty');
        expect(emptyAnswer).not.toContain('Phase is like');

        const phaseOps: CircuitOp[] = [{ id: 'h', gate: 'H', target: 0, step: 0 }];
            const phaseAnswer = explainCircuitForTutor(1, phaseOps, stateH, 'What about the phase gate?');
            expect(phaseAnswer).toContain('Phase is like');
      });
    });
