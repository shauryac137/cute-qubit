import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  HelpCircle,
  Lightbulb,
  Lock,
  Sparkles,
  TestTube,
} from 'lucide-react';
import { BlochSphere } from './BlochSphere';
import { CircuitCanvas } from './CircuitCanvas';
import { EntanglementPlayground } from './EntanglementPlayground';
import { AlgorithmsView } from './AlgorithmsView';
import { NoiseSimulator } from './NoiseSimulator';
import type { CircuitOp } from '../quantum/simulator';
import { t, type Language } from '../data/i18n';
import type { UserProgress } from '../data/progress';
import { SectionDetails } from './SectionDetails';

export interface LabLesson {
  id: string;
  title: string;
  summary: string;
  exercise: string;
  labId: string;
  xp: number;
}

interface LabSessionProps {
  lesson: LabLesson;
  courseTitle: string;
  courseLevel: 'beginner' | 'intermediate' | 'advanced';
  lang: Language;
  user: { id: string; name: string; role: 'learner' | 'admin' } | null;
  progress: UserProgress;
  onBack: () => void;
  onOpenTest: () => void;
  onPracticeComplete?: (lessonId: string) => void;
}

interface LabStep {
  title: string;
  detail: string;
}

interface LabGuide {
  name: string;
  blurb: string;
  steps: LabStep[];
  hints: string[];
  defaultQubits?: number;
}

const LAB_GUIDES: Record<string, LabGuide> = {
  bloch: {
    name: 'Bloch sphere lab',
    blurb: 'Use the sphere to connect a gate to the state vector it produces.',
    steps: [
      {
        title: 'Read the starting state',
        detail: 'Note the current Bloch vector and the |0⟩/|1⟩ probabilities before changing anything.',
      },
      {
        title: 'Apply one gate at a time',
        detail: 'Try X, Y, Z, H, S, and T separately. Watch how the vector moves and which probabilities change.',
      },
      {
        title: 'Compare the math',
        detail: 'Match each gate to the rotation in the lesson. Use the amplitude table to see alpha and beta, not just the colors.',
      },
      {
        title: 'Build the lesson target',
        detail: 'Use drag-to-set or a sequence of gates to reach the state described in the exercise, then explain why it works.',
      },
      {
        title: 'Check the edge cases',
        detail: 'Try the same gate on |0⟩ and |1⟩. Note which gates change measurement probabilities and which only change phase.',
      },
    ],
    hints: [
      'X, Y, and Z are 180° rotations; H is a 180° rotation about an axis at 45° between Z and X.',
      'Z, S, and T change phase. They can leave Z-basis probabilities unchanged while changing the state.',
      'If the vector looks stuck, switch between drag-to-set and gate buttons; the drag changes the state directly.',
    ],
  },
  circuit: {
    name: 'Circuit lab',
    blurb: 'Build the circuit step by step and compare the simulated measurement probabilities with the theory.',
    steps: [
      {
        title: 'Choose the right number of qubits',
        detail: 'Start with the number of wires the lesson needs. Two-qubit gates require at least two qubits.',
      },
      {
        title: 'Place gates in the correct order',
        detail: 'Each gate sits on a wire and a time step. Use the step-through view to see the state after every gate.',
      },
      {
        title: 'Use controls and targets correctly',
        detail: 'For CNOT, CZ, and SWAP, set the control and target wires carefully. A reversed control is a different circuit.',
      },
      {
        title: 'Run and compare',
        detail: 'Run the circuit and read the final probabilities. Compare them with the worked example in the lesson.',
      },
      {
        title: 'Explain the result',
        detail: 'Identify which gates created interference, which created entanglement, and which only changed phase.',
      },
    ],
    hints: [
      'H creates superposition; Z/S/T mostly add phase; CNOT creates entanglement when the control is in superposition.',
      'If the probabilities look wrong, check the qubit order and whether a two-qubit gate is on the correct wires.',
      'Use Reset before starting a new circuit so old gates do not change the result.',
    ],
  },
  entanglement: {
    name: 'Entanglement playground',
    blurb: 'Create a Bell pair, measure it, and compare quantum correlations with classical ones.',
    steps: [
      {
        title: 'Build the Bell pair',
        detail: 'Apply H to qubit 0, then CNOT with qubit 0 as control and qubit 1 as target.',
      },
      {
        title: 'Measure both qubits',
        detail: 'Measure qubit A and qubit B. Record whether the outcomes are 00/11 or 01/10.',
      },
      {
        title: 'Repeat and tally',
        detail: 'Run several trials and compare the correlation pattern with a classical correlated state.',
      },
      {
        title: 'Break the entanglement',
        detail: 'Use the break/experiment controls and observe what happens to the correlations.',
      },
      {
        title: 'Explain nonclassical correlation',
        detail: 'Connect the observed pattern to the lesson’s Bell-state and no-signaling ideas.',
      },
    ],
    hints: [
      'A Bell pair gives perfect correlations in the Z basis: 00 or 11, never 01 or 10.',
      'Measuring one qubit does not let you send a message to the other; that is the no-signaling lesson.',
      'If the pattern looks mixed, check that the H and CNOT are on the correct qubits and in order.',
    ],
  },
  algorithms: {
    name: 'Algorithm lab',
    blurb: 'Step through the algorithm, watch the amplitudes or phases evolve, then load the circuit into the circuit lab.',
    steps: [
      {
        title: 'Pick the algorithm',
        detail: 'Choose Grover, Deutsch-Jozsa, or Shor and read the current setup before stepping.',
      },
      {
        title: 'Set the target or parameter',
        detail: 'Change the marked item, oracle type, or period parameter described by the lesson.',
      },
      {
        title: 'Step through the iterations',
        detail: 'Use the step controls to watch amplitude amplification, phase kickback, or period finding unfold.',
      },
      {
        title: 'Load the circuit and verify',
        detail: 'Use “See it as a circuit” / load-in-lab to move the circuit into the circuit workspace, then run it.',
      },
      {
        title: 'Explain the speedup',
        detail: 'Connect the observed behavior to the algorithm’s query complexity or periodicity argument.',
      },
    ],
    hints: [
      'Grover amplifies the marked amplitude; Deutsch-Jozsa uses phase kickback to distinguish constant from balanced; Shor reduces factoring to period finding.',
      'If the chart looks flat, check the number of qubits and the marked/period setting.',
      'Loading a circuit into the circuit lab does not submit the lesson quiz; the quiz is the assessment.',
    ],
  },
  noise: {
    name: 'Noise & error lab',
    blurb: 'See how noise changes ideal results, then use repetition/error-correction ideas to reduce the damage.',
    steps: [
      {
        title: 'Set the noise level and source',
        detail: 'Choose the Bell pair or the lab circuit and adjust the depolarizing error rate.',
      },
      {
        title: 'Compare ideal and noisy results',
        detail: 'Run the comparison and observe how the histogram or fidelity changes as noise increases.',
      },
      {
        title: 'Try a correction strategy',
        detail: 'Use the repetition-code/majority-vote demonstration to see how extra qubits can recover a logical bit.',
      },
      {
        title: 'Find the failure threshold',
        detail: 'Increase the error rate until the correction strategy stops helping. Note the tradeoff in qubit cost.',
      },
      {
        title: 'Connect to fault tolerance',
        detail: 'Explain why the lesson’s threshold matters for large-scale quantum computers.',
      },
    ],
    hints: [
      'Depolarizing noise pushes the state toward the maximally mixed state; more gates usually mean more noise.',
      'A repetition code protects against bit flips, not phase flips; surface codes handle both at a higher resource cost.',
      'If the noisy result looks identical to the ideal one, lower the error rate or check that the noise source is the lab circuit.',
    ],
  },
};

const LESSON_OVERRIDES: Record<string, LabGuide> = {
  'foundations-1-1': {
    name: 'Qubit states lab',
    blurb: 'Use the Bloch sphere to see |0⟩, |1⟩, and a superposition as points on the sphere.',
    defaultQubits: 1,
    steps: [
      {
        title: 'Read the two basis states',
        detail: 'Start at the north pole for |0⟩ and the south pole for |1⟩. Note the probability readout for each.',
      },
      {
        title: 'Move the needle with H',
        detail: 'Apply H to |0⟩ and watch the vector tilt halfway. Predict the |0⟩/|1⟩ probabilities before you read them.',
      },
      {
        title: 'Compare the state with the math',
        detail: 'Match the sphere position to α|0⟩ + β|1⟩. Use the amplitude table to see why the relative phase matters.',
      },
      {
        title: 'Complete the lesson target',
        detail: 'Build the state described in the lesson exercise, then explain which measurement would reveal it.',
      },
    ],
    hints: [
      'The Bloch vector points along the qubit’s expected measurement axis; the north pole is |0⟩ and the south pole is |1⟩.',
      'H creates an equal superposition, but the amplitudes still carry a relative phase. The probabilities alone do not show the phase.',
      'If the sphere looks like it is not moving, switch between drag-to-set and the gate buttons; both change the same state.',
    ],
  },
  'foundations-1-2': {
    name: 'Measurement lab',
    blurb: 'See how repeated measurements turn a superposition into a single definite outcome.',
    defaultQubits: 1,
    steps: [
      {
        title: 'Prepare a superposition',
        detail: 'Start with |0⟩ and apply H so the qubit is in a 50/50 state before measuring.',
      },
      {
        title: 'Measure and record the outcome',
        detail: 'Measure once, then repeat several times. Compare the observed frequency with the predicted probabilities.',
      },
      {
        title: 'Test a basis change',
        detail: 'Apply H before measuring to see how the same state gives different Z-basis statistics after the basis change.',
      },
      {
        title: 'Explain the collapse',
        detail: 'Connect the single outcome to the lesson’s measurement/collapse idea and note why one run is not the whole distribution.',
      },
    ],
    hints: [
      'A measurement samples the probabilities; it does not reveal a pre-existing hidden value in this lesson’s model.',
      'Repeating the same preparation many times is how the probability distribution shows up.',
      'Changing the basis changes which probabilities you see, even when the underlying state is unchanged.',
    ],
  },
  'foundations-2-1': {
    name: 'Superposition lab',
    blurb: 'Build a 50/50 superposition with H and read the probabilities before and after.',
    defaultQubits: 1,
    steps: [
      {
        title: 'Start from a definite state',
        detail: 'Reset to |0⟩ and confirm the readout is 100% |0⟩.',
      },
      {
        title: 'Apply H',
        detail: 'Apply H once. Predict the |0⟩ and |1⟩ probabilities, then read them from the simulator.',
      },
      {
        title: 'Repeat the preparation',
        detail: 'Run the same circuit several times (or step through) and compare the outcome distribution with 50/50.',
      },
      {
        title: 'Explain the coherent combination',
        detail: 'Connect the equal superposition to the lesson’s idea that the amplitudes add coherently before measurement.',
      },
    ],
    hints: [
      'H on |0⟩ gives an equal superposition; H on |1⟩ gives the opposite relative phase but the same 50/50 probabilities.',
      'The probabilities are |α|² and |β|². For H|0⟩, both are 1/2.',
      'If the readout looks deterministic, check that the circuit starts from |0⟩ and that only one H is applied.',
    ],
  },
  'foundations-2-2': {
    name: 'Interference lab',
    blurb: 'Use H, Z, and H to turn a 50/50 superposition into a definite outcome.',
    defaultQubits: 1,
    steps: [
      {
        title: 'Prepare the equal superposition',
        detail: 'Start from |0⟩ and apply H so the qubit is in |+⟩.',
      },
      {
        title: 'Add the phase gate',
        detail: 'Apply Z to change the relative phase. Predict whether the Z-basis probabilities should change.',
      },
      {
        title: 'Apply H again and run',
        detail: 'Apply H a second time, run the circuit, and read the final probabilities.',
      },
      {
        title: 'Explain the interference',
        detail: 'Connect the final outcome to destructive interference in the lesson’s worked example.',
      },
    ],
    hints: [
      'Z does not change Z-basis probabilities on its own, but it changes the relative phase that the second H can interfere.',
      'The sequence H-Z-H maps |0⟩ to |1⟩ with certainty.',
      'If the result is 50/50, check that the middle gate is Z and not a no-op or a different phase gate.',
    ],
  },
  'gates-1-1': {
    name: 'Pauli flips and phase lab',
    blurb: 'Use X, Y, Z, S, and T to compare bit flips, phase flips, and fractional phases.',
    defaultQubits: 1,
    steps: [
      {
        title: 'Set up one qubit and reset',
        detail: 'Use one qubit, start from |0⟩, and reset before each experiment so previous gates do not change the result.',
      },
      {
        title: 'Apply X and compare with Z',
        detail: 'Apply X and watch the probabilities swap. Then apply Z and confirm that the Z-basis probabilities stay the same while the phase changes.',
      },
      {
        title: 'Try Y and the fractional phases',
        detail: 'Apply Y, then S and T. Compare how each changes the state and which measurement basis would reveal the difference.',
      },
      {
        title: 'Complete the lesson exercise',
        detail: 'Apply Z to |+⟩ and then H. Predict the final state, run the circuit, and explain why Z still mattered even though it did not change the Z-basis probabilities.',
      },
    ],
    hints: [
      'X swaps the |0⟩ and |1⟩ amplitudes; Z flips the sign of the |1⟩ amplitude. Y combines a flip with a phase factor of i.',
      'Z leaves Z-basis probabilities unchanged, but it changes the relative phase. The second H in the exercise turns that phase into a different outcome.',
      'S and T are fractional Z rotations: S is a quarter turn and T is an eighth turn. They are not global phases because they act differently on |0⟩ and |1⟩.',
    ],
  },
  'gates-1-2': {
    name: 'Rotation gates lab',
    blurb: 'Use the Bloch sphere and rotation gates to explore continuous angles and the difference between π and 2π.',
    defaultQubits: 1,
    steps: [
      {
        title: 'Inspect the starting vector',
        detail: 'Open the Bloch sphere and note the current state and axis before applying any rotation.',
      },
      {
        title: 'Apply RX, RY, and RZ',
        detail: 'Try small angles first, then larger angles. Note which axis the vector rotates around and how the probabilities change.',
      },
      {
        title: 'Compare π and 2π',
        detail: 'Apply a π rotation and a 2π rotation to the same state. Compare the state vector and the measurement probabilities.',
      },
      {
        title: 'Complete the lesson target',
        detail: 'Build the angle/state described in the lesson exercise and explain the half-angle in the rotation formula.',
      },
    ],
    hints: [
      'RX rotates about x, RY about y, and RZ about z. The rotation angle is the knob in the lesson.',
      'A π rotation about an axis equals the corresponding Pauli gate up to a global phase; a 2π rotation returns the state but can flip the spinor sign.',
      'The matrix uses cos(θ/2) and sin(θ/2), so the angle in the formula is twice the angle on the Bloch sphere.',
    ],
  },
  'gates-2-1': {
    name: 'CNOT, CZ, and SWAP lab',
    blurb: 'Build a Bell pair, compare CZ with a Hadamard-conjugated CNOT, and use SWAP to move a state.',
    defaultQubits: 2,
    steps: [
      {
        title: 'Prepare two qubits',
        detail: 'Use two qubits, reset them to |00⟩, and confirm the readout before adding gates.',
      },
      {
        title: 'Create a Bell pair',
        detail: 'Apply H to qubit 0, then CNOT with qubit 0 as control and qubit 1 as target. Predict the 00/11 outcomes.',
      },
      {
        title: 'Compare CZ and SWAP',
        detail: 'Reset, apply H to both qubits or the appropriate basis change, and use CZ to see the sign flip. Then use SWAP to exchange the states.',
      },
      {
        title: 'Complete the lesson exercise',
        detail: 'Starting from |00⟩, build H + CNOT, state the two possible Z-basis outcomes and their probabilities, and explain when CNOT does not create entanglement.',
      },
    ],
    hints: [
      'CNOT flips the target only when the control is |1⟩. H on the control puts the control in superposition, so the target becomes correlated.',
      'CZ multiplies the |11⟩ amplitude by -1; it is symmetric, so either qubit can be called the control.',
      'SWAP exchanges the full states. It is useful for moving a state, but it does not by itself create entanglement from a product state.',
    ],
  },
  'gates-2-2': {
    name: 'Measurement and circuit order lab',
    blurb: 'See how measurement collapses the circuit and why gate order matters.',
    defaultQubits: 2,
    steps: [
      {
        title: 'Build a small circuit',
        detail: 'Use two qubits and a few gates. Keep the circuit short enough to follow step by step.',
      },
      {
        title: 'Insert a measurement',
        detail: 'Add a measurement, run the circuit, and observe the collapse and the final readout.',
      },
      {
        title: 'Swap the order of gates',
        detail: 'Change the order of two non-commuting gates and compare the final state or probabilities.',
      },
      {
        title: 'Complete the lesson exercise',
        detail: 'Explain why measurement ends the coherent evolution and why the order of gates changes the result.',
      },
    ],
    hints: [
      'Measurement projects the state and stops later coherent evolution from affecting that measured outcome.',
      'Gates do not always commute; changing their order can change the final state even when each gate is the same.',
      'Use the step-through view to see the state after each gate before and after a measurement.',
    ],
  },
  'algorithms-1-1': {
    name: 'Deutsch-Jozsa lab',
    blurb: 'Compare constant and balanced oracles with one quantum query and see the phase kickback.',
    defaultQubits: 2,
    steps: [
      {
        title: 'Choose the oracle type',
        detail: 'Select Constant or Balanced in the algorithm view and read the current setup before stepping.',
      },
      {
        title: 'Prepare the algorithm registers',
        detail: 'Set the number of qubits and inspect the initial state. Note the role of the ancilla/helper qubit.',
      },
      {
        title: 'Step through the query',
        detail: 'Step through the oracle and the Hadamard stage. Watch how the phases differ between constant and balanced cases.',
      },
      {
        title: 'Read the final measurement',
        detail: 'Run the circuit and compare the all-zero outcome for constant versus balanced. Explain the one-query advantage.',
      },
    ],
    hints: [
      'Deutsch-Jozsa uses phase kickback: the oracle flips a phase rather than (necessarily) a computational basis state.',
      'A constant function leaves the phase pattern uniform; a balanced function produces a different interference pattern.',
      'The final measurement is designed to distinguish the two cases with high probability; the classical query complexity is the comparison.',
    ],
  },
  'algorithms-1-2': {
    name: 'Grover amplification lab',
    blurb: 'Watch amplitude amplification increase the probability of the marked item.',
    defaultQubits: 2,
    steps: [
      {
        title: 'Set the marked item',
        detail: 'Choose the target item and inspect the initial amplitude distribution.',
      },
      {
        title: 'Step through the oracle and diffusion',
        detail: 'Use the step controls to see how the oracle marks the target and the diffusion step amplifies it.',
      },
      {
        title: 'Run and compare probabilities',
        detail: 'Run the circuit and compare the marked-item probability before and after the iteration(s).',
      },
      {
        title: 'Explain the quadratic speedup',
        detail: 'Connect the repeated amplification to Grover’s query complexity and the number of iterations needed.',
      },
    ],
    hints: [
      'The oracle flips the sign of the marked amplitude; the diffusion step reflects the amplitudes about their average, increasing the marked amplitude.',
      'More iterations are not always better; the optimal number depends on the number of items.',
      'If the chart looks flat, check the number of qubits and the marked-item setting.',
    ],
  },
  'ent-1-1': {
    name: 'Bell states lab',
    blurb: 'Create Bell pairs and compare their correlations with classical product states.',
    defaultQubits: 2,
    steps: [
      {
        title: 'Build the Bell pair',
        detail: 'Apply H to qubit 0, then CNOT with qubit 0 as control and qubit 1 as target.',
      },
      {
        title: 'Measure both qubits',
        detail: 'Measure A and B and record whether the outcomes are 00/11 or 01/10.',
      },
      {
        title: 'Repeat and tally',
        detail: 'Run several trials and compare the correlation pattern with a classical correlated state.',
      },
      {
        title: 'Explain the Bell-state correlation',
        detail: 'Connect the observed pattern to the lesson’s Bell-state and nonclassical-correlation ideas.',
      },
    ],
    hints: [
      'A Bell pair gives perfect correlations in the Z basis: 00 or 11, never 01 or 10.',
      'The two qubits are individually mixed, but the pair is correlated. That is the key distinction from a classical mixture.',
      'If the pattern looks mixed, check that H and CNOT are on the correct qubits and in order.',
    ],
  },
  'ent-1-2': {
    name: 'Entanglement vs classical lab',
    blurb: 'Compare a Bell pair with a classical correlated pair and see what quantum correlation adds.',
    defaultQubits: 2,
    steps: [
      {
        title: 'Prepare the quantum pair',
        detail: 'Build a Bell pair with H and CNOT, then measure both qubits and tally 00/11 vs 01/10.',
      },
      {
        title: 'Prepare a classical pair',
        detail: 'Use a classical correlated strategy or the playground’s comparison and repeat the same measurements.',
      },
      {
        title: 'Compare the statistics',
        detail: 'Contrast the quantum correlation pattern with the classical one and note where the classical model falls short.',
      },
      {
        title: 'Explain the difference',
        detail: 'Connect the results to the lesson’s entanglement-versus-classical-correlation argument.',
      },
    ],
    hints: [
      'A Bell pair is not just two correlated classical bits; its correlations violate the classical bounds the lesson describes.',
      'Keep the measurement basis and trial count the same when comparing the two cases.',
      'If the patterns look identical, check that the classical comparison uses the same measurement settings.',
    ],
  },
  'err-1-1': {
    name: 'Decoherence lab',
    blurb: 'See how coupling to the environment blurs a qubit’s phase and probabilities.',
    defaultQubits: 2,
    steps: [
      {
        title: 'Prepare a reference state',
        detail: 'Use a simple superposition or Bell pair as the system under study.',
      },
      {
        title: 'Increase the noise',
        detail: 'Raise the depolarizing/dephasing setting and observe how the ideal and noisy results diverge.',
      },
      {
        title: 'Compare ideal and noisy',
        detail: 'Use the comparison view to identify what the environment changes: probabilities, phase, or both.',
      },
      {
        title: 'Explain decoherence',
        detail: 'Connect the observed loss of coherence to the lesson’s environment/entanglement story.',
      },
    ],
    hints: [
      'Decoherence is the leakage of quantum coherence into the environment; it often shows up as a loss of phase contrast.',
      'More gates or longer interaction times usually mean more noise.',
      'If the noisy result looks identical to ideal, check the noise source and the error rate.',
    ],
  },
  'err-1-2': {
    name: 'Pauli noise lab',
    blurb: 'Explore bit-flip, phase-flip, and combined Pauli errors in a fault model.',
    defaultQubits: 2,
    steps: [
      {
        title: 'Choose a Pauli error',
        detail: 'Set the noise source/error type to a bit flip, phase flip, or depolarizing channel if available.',
      },
      {
        title: 'Compare the error types',
        detail: 'Run the same circuit with each error and observe how the final distribution changes.',
      },
      {
        title: 'Tune the error rate',
        detail: 'Increase the rate and find where the correction or comparison strategy stops helping.',
      },
      {
        title: 'Explain the fault model',
        detail: 'Connect the observed error patterns to the lesson’s Pauli/fault-model definitions.',
      },
    ],
    hints: [
      'A bit flip is an X-like error, a phase flip is a Z-like error, and depolarizing noise mixes both.',
      'More noisy gates generally mean a larger effective error rate.',
      'Use the step-through or comparison view to separate the effect of each gate.',
    ],
  },
  'qis-1-1': {
    name: 'Density matrix lab',
    blurb: 'Compare pure states with mixed states and their Bloch descriptions in the circuit workspace.',
    defaultQubits: 1,
    steps: [
      {
        title: 'Prepare a pure state',
        detail: 'Start from |0⟩ or apply H to make a superposition; note the pure-state description.',
      },
      {
        title: 'Create a mixed state',
        detail: 'Use the simulator’s noise/mixing controls or an ensemble comparison to produce a mixed state if available.',
      },
      {
        title: 'Compare the descriptions',
        detail: 'Compare the pure and mixed state vectors/matrices and the resulting measurement probabilities.',
      },
      {
        title: 'Complete the exercise',
        detail: 'Explain why a mixed state needs a density matrix and how it differs from a superposition.',
      },
    ],
    hints: [
      'A pure state has a single state vector (or Bloch vector); a mixed state is a statistical ensemble described by a density matrix.',
      'Mixing reduces purity and can change measurement statistics even when the basis-state probabilities look similar.',
      'If the workspace does not expose a density-matrix view, compare the repeated-measurement distributions and use the lesson’s definitions.',
    ],
  },
  'qis-1-2': {
    name: 'Measurement and POVM lab',
    blurb: 'Compare projective measurement with more general measurement choices.',
    defaultQubits: 1,
    steps: [
      {
        title: 'Prepare a superposition',
        detail: 'Start with a state that has a nontrivial probability distribution.',
      },
      {
        title: 'Measure in the standard basis',
        detail: 'Apply a projective measurement and record the outcome distribution.',
      },
      {
        title: 'Try a different measurement',
        detail: 'If the workspace exposes a basis/POVM choice, compare the outcomes; otherwise use the lesson’s examples to reason about the difference.',
      },
      {
        title: 'Complete the exercise',
        detail: 'Explain what a measurement does to the state and why a POVM generalizes projective measurement.',
      },
    ],
    hints: [
      'Projective measurement is a special case of a POVM; a POVM can use more general effects than just projecting onto basis states.',
      'Measurement changes the state and produces an outcome sampled from the associated probabilities.',
      'Keep the preparation fixed when comparing measurement choices.',
    ],
  },
  'qec-1-1': {
    name: 'Fault-tolerance goal lab',
    blurb: 'See how noise and errors motivate quantum error correction and fault tolerance.',
    defaultQubits: 2,
    steps: [
      {
        title: 'Start with a noisy circuit',
        detail: 'Use the noise simulator with a simple logical circuit and a nonzero error rate.',
      },
      {
        title: 'Increase the noise',
        detail: 'Raise the error rate and observe how the ideal and noisy results diverge.',
      },
      {
        title: 'Introduce a correction strategy',
        detail: 'Use the repetition/majority-vote demonstration if available, or compare the noisy result with the corrected idea from the lesson.',
      },
      {
        title: 'Explain the fault-tolerance goal',
        detail: 'Connect the threshold/correction ideas to the lesson’s goal of reliable large-scale computation.',
      },
    ],
    hints: [
      'Error correction protects a logical qubit by encoding it across multiple physical qubits.',
      'Fault tolerance requires the correction procedure itself to be reliable, not just the final encoding.',
      'If the noisy and corrected results look the same, check the error rate and whether the correction is actually active.',
    ],
  },
  'qec-1-2': {
    name: 'Repetition code lab',
    blurb: 'Use a repetition code and majority vote to see how a bit flip can be corrected.',
    defaultQubits: 3,
    steps: [
      {
        title: 'Prepare three qubits',
        detail: 'Use the 3-qubit repetition-code setup and initialize the logical state.',
      },
      {
        title: 'Introduce a bit flip',
        detail: 'Apply an X-like error to one physical qubit if the simulator exposes it, or use the noise control.',
      },
      {
        title: 'Measure syndromes/majority vote',
        detail: 'Use the demonstration’s syndrome/majority-vote controls to identify and correct the error.',
      },
      {
        title: 'Explain the no-cloning constraint',
        detail: 'Connect the repetition code to the lesson’s discussion of copying and the no-cloning theorem.',
      },
    ],
    hints: [
      'A repetition code protects against bit flips, not phase flips; a phase-flip code or a more general code is needed for Z errors.',
      'Majority vote works when the physical error rate is below the code’s threshold.',
      'The no-cloning theorem prevents arbitrarily copying an unknown quantum state, which shapes what a repetition code can and cannot do.',
    ],
  },
};

const LAB_NAMES: Record<string, string> = {
  bloch: 'Bloch sphere',
  circuit: 'Circuit',
  entanglement: 'Entanglement',
  algorithms: 'Algorithms',
  noise: 'Noise & error correction',
};

export const LabSession: React.FC<LabSessionProps> = ({
  lesson,
  courseTitle,
  courseLevel,
  lang,
  user,
  progress,
  onBack,
  onOpenTest,
  onPracticeComplete,
}) => {
  const guide =
    LESSON_OVERRIDES[lesson.id] ??
    LAB_GUIDES[lesson.labId] ??
    LAB_GUIDES.circuit;
  const [checked, setChecked] = useState<Set<number>>(() => new Set());
  const [practiceAwarded, setPracticeAwarded] = useState(false);
  const [numQubits, setNumQubits] = useState(() => guide.defaultQubits ?? 2);
  const [ops, setOps] = useState<CircuitOp[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const allChecked = guide.steps.every((_, index) => checked.has(index));
  const checkedCount = checked.size;

  const toggleStep = (index: number) => {
    setNotice(null);
    setChecked((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const resetChecklist = () => {
    setChecked(new Set());
    setNotice(null);
  };

  const markComplete = () => {
    if (practiceAwarded || !allChecked) return;
    setPracticeAwarded(true);
    onPracticeComplete?.(lesson.id);
    setNotice(
      user
        ? t(lang, 'labPracticeLoggedAccount')
        : t(lang, 'labPracticeLoggedGuest'),
    );
  };

  const loadCircuit = (qubits: number, nextOps: CircuitOp[]) => {
    setNumQubits(qubits);
    setOps(nextOps);
  };

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-[#1F5A4A] dark:text-slate-300 dark:hover:text-violet-300"
        >
          <ArrowLeft size={14} /> {t(lang, 'backToTheory')}
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenTest}
            className="inline-flex items-center gap-2 rounded-full border border-sky-400/40 px-3 py-1.5 text-[11px] font-bold text-sky-700 hover:bg-sky-400/10 dark:text-sky-200"
          >
            <TestTube size={13} /> {t(lang, 'openTest')}
          </button>
        </div>
      </div>

      <div className="print-only text-xs opacity-70">
        {courseTitle} • {lesson.title} • {courseLevel}
      </div>

      <div className="grid lg:grid-cols-[340px_minmax(0,1fr)] gap-5 items-start">
        <div className="space-y-4 lg:sticky lg:top-6">
          <div className="sage-card p-5 space-y-3">
            <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-wider text-violet-700 dark:text-violet-300">
              <Sparkles size={14} /> {t(lang, 'labGuide')}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl font-black leading-tight">{lesson.title}</h2>
              <SectionDetails
                label={`${lesson.title} lab`}
                details={`${lesson.summary} This lab is worth ${lesson.xp} XP. Follow the steps and complete the practice task.`}
              />
            </div>
            <p className="text-sm leading-6 opacity-80">{lesson.summary}</p>
            <div className="rounded-2xl border border-violet-400/30 bg-violet-500/10 p-3">
              <div className="text-[11px] font-black uppercase tracking-wider text-violet-700 dark:text-violet-300 mb-1">
                {t(lang, 'labPracticeTask')}
              </div>
              <p className="text-xs leading-5">{lesson.exercise}</p>
            </div>
            <div className="flex flex-wrap gap-2 text-[11px] font-bold">
              <span className="rounded-full bg-white/50 px-2 py-1 dark:bg-white/10">{courseTitle}</span>
              <span className="rounded-full bg-white/50 px-2 py-1 dark:bg-white/10">{lesson.labId}</span>
              <span className="rounded-full bg-white/50 px-2 py-1 dark:bg-white/10">{lesson.xp} XP</span>
            </div>
          </div>

          <div className="sage-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-lg font-black">{t(lang, 'labSteps')}</h3>
                            <SectionDetails
                              label="Lab steps"
                              details="Work through the lab steps in order. Each step checks a small part of the circuit or physics, and the counter shows your progress."
                            />
                            <span className="text-[11px] font-bold opacity-70">
                              {checkedCount}/{guide.steps.length}
                            </span>
                          </div>
            </div>
            <ol className="space-y-2">
              {guide.steps.map((step, index) => {
                const isChecked = checked.has(index);
                return (
                  <li key={step.title}>
                    <button
                      type="button"
                      onClick={() => toggleStep(index)}
                      className={`flex w-full items-start gap-2 rounded-2xl border p-3 text-left transition ${
                        isChecked
                          ? 'border-emerald-400/50 bg-emerald-500/10'
                          : 'border-[var(--sage-border)] bg-[var(--sage-card-alt)] hover:border-[#1F5A4A]/40'
                      }`}
                    >
                      {isChecked ? (
                        <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-300" />
                      ) : (
                        <Circle size={16} className="mt-0.5 shrink-0 opacity-50" />
                      )}
                      <span>
                        <span className="block text-xs font-bold">
                          {index + 1}. {step.title}
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-5 opacity-75">{step.detail}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={resetChecklist}
                className="rounded-full border border-[var(--sage-border)] px-3 py-1.5 text-[11px] font-bold hover:bg-[var(--sage-card-alt)]"
              >
                {t(lang, 'labReset')}
              </button>
              <button
                type="button"
                onClick={markComplete}
                disabled={!allChecked}
                className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-3 py-1.5 text-[11px] font-black text-[#06040C] disabled:opacity-40"
              >
                <CheckCircle2 size={13} />
                {practiceAwarded ? t(lang, 'labPracticeLogged') : t(lang, 'labMarkComplete')}
              </button>
            </div>
            {!allChecked && (
              <p className="text-[11px] leading-5 opacity-70">
                {t(lang, 'labCheckAllHint')}
              </p>
            )}
            {notice && <p className="text-[11px] leading-5 text-violet-700 dark:text-violet-300">{notice}</p>}
          </div>

          <details className="sage-card p-5">
            <summary className="flex cursor-pointer items-center gap-2 text-sm font-black">
              <HelpCircle size={16} /> {t(lang, 'labHints')}
            </summary>
            <ul className="mt-3 space-y-2">
              {guide.hints.map((hint, index) => (
                <li key={hint} className="flex items-start gap-2 text-[11px] leading-5 opacity-85">
                  <Lightbulb size={13} className="mt-0.5 shrink-0 text-violet-500" />
                  <span>
                    {index + 1}. {hint}
                  </span>
                </li>
              ))}
            </ul>
          </details>

          <div className="rounded-2xl border border-[var(--sage-border)] bg-[var(--sage-card-alt)] p-4 text-[11px] leading-5 opacity-80 dark:border-white/10 dark:bg-white/5">
            {!user ? (
              <span className="inline-flex items-start gap-2">
                <Lock size={14} className="mt-0.5 shrink-0" />
                <span>{t(lang, 'labGuestNote')}</span>
              </span>
            ) : (
              <span>
                {t(lang, 'labSignedIn', {
                  name: user.name,
                  badges: progress.unlockedBadges.length,
                })}
              </span>
            )}
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-black uppercase tracking-wider opacity-60">
                {t(lang, 'labWorkspace')}
              </div>
              <h3 className="text-xl font-black">{LAB_NAMES[lesson.labId] ?? guide.name}</h3>
            </div>
            <span className="rounded-full bg-white/50 px-3 py-1 text-[11px] font-bold dark:bg-white/10">
              {guide.blurb}
            </span>
          </div>

          <div className="sage-card p-4 sm:p-6">
            {lesson.labId === 'bloch' && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider opacity-60">
                  <BlochIcon /> Drag the sphere or use the gate buttons
                </div>
                <BlochSphere />
              </div>
            )}

            {lesson.labId === 'circuit' && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider opacity-60">
                  <CircuitIcon /> Build, run, reset, and step through the circuit
                </div>
                <CircuitCanvas
                  numQubits={numQubits}
                  ops={ops}
                  onChangeNumQubits={setNumQubits}
                  onChangeOps={setOps}
                />
              </div>
            )}

            {lesson.labId === 'entanglement' && (
              <EntanglementPlayground
                onEntangleAchieved={() => setNotice('Bell pair detected. Try measuring both qubits and tallying the correlations.')}
              />
            )}

            {lesson.labId === 'algorithms' && (
              <AlgorithmsView onLoadCircuitInLab={loadCircuit} />
            )}

            {lesson.labId === 'noise' && (
              <NoiseSimulator
                labNumQubits={numQubits}
                labOps={ops}
                onNoiseUsed={() => setNotice('Noise exercised. Compare ideal and noisy results before changing the error rate.')}
              />
            )}
          </div>

          <p className="text-[11px] leading-5 opacity-60 no-print">
            {t(lang, 'labTip')}
          </p>
        </div>
      </div>
    </div>
  );
};

function BlochIcon() {
  return (
    <span className="grid h-5 w-5 place-items-center rounded-full bg-sky-400/20 text-sky-700 dark:text-sky-200">
      ◍
    </span>
  );
}

function CircuitIcon() {
  return (
    <span className="grid h-5 w-5 place-items-center rounded-full bg-violet-400/20 text-violet-700 dark:text-violet-300">
      ⚡
    </span>
  );
}