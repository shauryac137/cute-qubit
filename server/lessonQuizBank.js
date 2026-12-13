/**
 * Server-owned lesson quizzes for the research-aligned courses.
 *
 * The existing LESSON_QUIZZES map is merged with this bank. Each lesson has at
 * least one question; the university and advanced courses use two. Correct
 * indices are never sent to the browser. A lesson is marked complete only when
 * every question in its quiz is correct.
 */
function q(id, question, options, correctIndex, explanation) {
  return { id, question, options, correctIndex, explanation };
}

function quiz(lessonId, questions) {
  return { quizId: `lesson-${lessonId}`, questions };
}

export const LESSON_QUIZ_BANK = {
  // Existing foundational lessons: one focused check each.
  'foundations-1-1': quiz('foundations-1-1', [
    q('fq1', 'A classical bit can hold what values?', ['Only 0', 'Only 1', '0 or 1', 'Both 0 and 1 at the same time'], 2, 'A classical bit is one definite value, 0 or 1.'),
    q('fq1b', 'In the state (|0⟩+|1⟩)/√2, what is the probability of measuring 0 in the Z basis?', ['0%', '25%', '50%', '100%'], 2, 'Both amplitudes have magnitude 1/√2, so |1/√2|² = 1/2.'),
  ]),
  'foundations-1-2': quiz('foundations-1-2', [
    q('fq2', 'If amplitudes are (1/√2, i/√2), what is the probability of measuring 1?', ['0%', '25%', '50%', '100%'], 2, '|i/√2|² = 1/2, so the probability is 50%.'),
  ]),
  'foundations-2-1': quiz('foundations-2-1', [
    q('fq3', 'Why is a quantum superposition not just classical ignorance?', ['The amplitudes can interfere', 'The qubit always has a definite value', 'There are no probabilities', 'Measurement is impossible'], 0, 'Relative phases can affect later interference, which a classical unknown value does not reproduce.'),
  ]),
  'foundations-2-2': quiz('foundations-2-2', [
    q('fq4', 'What can interference do to amplitudes that reach the same outcome?', ['They always add', 'They can cancel or reinforce', 'They become classical', 'They disappear forever'], 1, 'Amplitudes add before squaring; opposite signs cancel and same signs reinforce.'),
  ]),
  'gates-1-1': quiz('gates-1-1', [
    q('gq1', 'What is H|0⟩?', ['|1⟩', '(|0⟩+|1⟩)/√2', '(|0⟩−|1⟩)/√2', '|0⟩'], 1, 'H|0⟩ = (|0⟩+|1⟩)/√2 = |+⟩.'),
  ]),
  'gates-1-2': quiz('gates-1-2', [
    q('gq2', 'A 2π rotation of a single qubit returns the state to itself up to what?', ['A global phase', 'A bit flip', 'An entanglement', 'A measurement outcome'], 0, 'A 2π rotation returns the state up to a global phase; relative phases can still matter.'),
  ]),
  'gates-2-1': quiz('gates-2-1', [
    q('gq3', 'Starting from |+⟩|0⟩, CNOT with the first qubit as control produces what?', ['|00⟩', '|11⟩', 'A Bell state', 'A product state'], 2, 'The state becomes (|00⟩+|11⟩)/√2, a Bell state.'),
  ]),
  'gates-2-2': quiz('gates-2-2', [
    q('gq4', 'What does a mid-circuit measurement generally do?', ['It creates entanglement', 'It updates the state and can change later gates', 'It is always reversible', 'It deletes the qubit'], 1, 'Measurement produces a classical outcome and updates the state; later gates act on the updated state.'),
  ]),
  'algorithms-1-1': quiz('algorithms-1-1', [
    q('aq1', 'Deutsch–Jozsa relies mainly on what?', ['A global property revealed by interference', 'Classical brute force', 'Entanglement alone', 'Thermodynamic equilibrium'], 0, 'It uses superposition and interference to extract a global property of the oracle.'),
  ]),
  'algorithms-1-2': quiz('algorithms-1-2', [
    q('aq2', 'Grover unstructured search scales as what?', ['N', '√N', 'log N', 'N²'], 1, 'Grover needs about √N iterations for one marked item.'),
  ]),
  'algorithms-1-3': quiz('algorithms-1-3', [
    q('aq3', 'Why can a quantum algorithm not simply read all oracle answers from a superposition?', ['Measurement gives one classical outcome', 'The oracle is too slow', 'There is no superposition', 'No-cloning only applies to photons'], 0, 'The state contains many amplitudes, but measurement yields one outcome; algorithms must arrange useful amplitudes.'),
  ]),
  'algorithms-2-1': quiz('algorithms-2-1', [
    q('aq4', 'The quantum Fourier transform is especially useful for what?', ['Local properties only', 'Global period or phase structure', 'Classical randomness', 'Error correction only'], 1, 'The QFT converts period/phase information into a measurable frequency-like pattern.'),
  ]),
  'algorithms-2-2': quiz('algorithms-2-2', [
    q('aq5', 'Shor’s algorithm threatens RSA because it can factor large integers in what?', ['Polynomial time on a fault-tolerant quantum computer', 'Classical polynomial time', 'Constant time', 'No time at all'], 0, 'Shor reduces factoring to period finding and extracts the period efficiently.'),
  ]),
  'algorithms-2-3': quiz('algorithms-2-3', [
    q('aq6', 'Which problem is not known to give an exponential quantum speedup?', ['Factoring', 'Discrete logarithms', 'Unstructured search', 'Simulating a generic quantum system'], 2, 'Unstructured search has a quadratic Grover speedup, not exponential; other listed problems have known exponential advantages.'),
  ]),
  'ent-1-1': quiz('ent-1-1', [
    q('eq1', 'The state (|00⟩+|11⟩)/√2 is what kind of state?', ['A product state', 'A maximally entangled state', 'A classical mixture', 'An unknown state'], 1, 'It cannot be written as a product state and is maximally entangled.'),
  ]),
  'ent-1-2': quiz('ent-1-2', [
    q('eq2', 'What does entanglement by itself allow?', ['Faster-than-light signaling', 'No signaling without classical communication', 'Perfect cloning', 'Automatic error correction'], 1, 'Correlations are nonlocal only when results are compared classically; no local signaling.'),
  ]),
  'ent-2-1': quiz('ent-2-1', [
    q('eq3', 'Quantum teleportation requires how many classical bits to reconstruct the state?', ['One', 'Two', 'Three', 'None'], 1, 'Two classical bits specify the Pauli correction; entanglement alone is not enough.'),
  ]),
  'ent-2-2': quiz('ent-2-2', [
    q('eq4', 'BB84 security relies fundamentally on what?', ['The no-cloning theorem and quantum measurement statistics', 'Classical encryption alone', 'Very long classical keys', 'Error-free quantum channels'], 0, 'An eavesdropper cannot perfectly copy unknown states, so tampering produces detectable errors.'),
  ]),
  'ent-2-3': quiz('ent-2-3', [
    q('eq5', 'The no-cloning theorem says that what?', ['An unknown quantum state cannot be copied perfectly', 'All states can be copied', 'Classical bits cannot be copied', 'Qubits disappear after measurement'], 0, 'No unitary can clone an unknown non-orthogonal quantum state.'),
  ]),
  'err-1-1': quiz('err-1-1', [
    q('hq1', 'Decoherence is best described as what?', ['Interaction with an environment that destroys coherence', 'A classical wire failure', 'A gate timing error', 'A measurement that always succeeds'], 0, 'Decoherence is the loss of quantum coherence due to environmental interaction.'),
  ]),
  'err-1-2': quiz('err-1-2', [
    q('hq2', 'Which set is the standard Pauli error set?', ['I, X, Y, Z', 'H, T only', 'Classical bits', 'Photon polarizations only'], 0, 'Pauli errors are tensor products of I, X, Y, and Z; they form a basis for single-qubit errors.'),
  ]),
  'err-2-1': quiz('err-2-1', [
    q('hq3', 'The three-qubit bit-flip repetition code can correct how many bit flips?', ['Zero', 'One', 'Two', 'Any number'], 1, 'It detects and corrects a single bit flip; two errors can confuse the majority vote.'),
  ]),
  'err-2-2': quiz('err-2-2', [
    q('hq4', 'Stabilizer codes are defined using what?', ['Commuting Pauli operators', 'Only X gates', 'Classical copies of the state', 'Classical error-correcting codes only'], 0, 'The code space is the +1 eigenspace of commuting Pauli stabilizers.'),
  ]),
  'err-3-1': quiz('err-3-1', [
    q('hq5', 'Which of the following is not a qubit hardware modality?', ['Superconducting circuits', 'Trapped ions', 'Photonic systems', 'Classical RAM'], 3, 'Classical RAM is not a quantum hardware modality.'),
  ]),
  'err-3-2': quiz('err-3-2', [
    q('hq6', 'Calibration in quantum hardware is primarily what?', ['Tuning control and readout and tracking drift', 'Setting the clock only', 'Writing application software', 'Deleting all errors'], 0, 'Calibration tunes qubits, gates, readout, and timing, and must track drift.'),
  ]),
  'chem-1-1': quiz('chem-1-1', [
    q('iq1', 'Fermion-to-qubit mapping is needed because what?', ['Qubits are two-level systems while fermions obey antisymmetry', 'Qubits are classical bits', 'Molecules are already qubits', 'No mapping is ever needed'], 0, 'Molecular fermionic Hamiltonians must be mapped to qubit operators while preserving statistics.'),
  ]),
  'chem-1-2': quiz('chem-1-2', [
    q('iq2', 'The variational quantum eigensolver (VQE) is what?', ['A hybrid variational energy minimization', 'A fault-tolerant factoring algorithm', 'A classical optimizer only', 'A hardware calibration routine'], 0, 'VQE minimizes a Hamiltonian expectation over a parameterized circuit using a classical optimizer.'),
  ]),
  'chem-2-1': quiz('chem-2-1', [
    q('iq3', 'Quantum simulation of materials aims to what?', ['Simulate quantum many-body systems more efficiently than classical methods', 'Replace all classical physics', 'Factor RSA', 'Build a classical chip'], 0, 'The goal is to use a quantum system to simulate another quantum system and extract materials properties.'),
  ]),
  'chem-2-2': quiz('chem-2-2', [
    q('iq4', 'A claimed quantum machine-learning advantage is what?', ['Task-specific and not automatic', 'Guaranteed for every dataset', 'Always classical', 'Always exponential'], 0, 'Advantage depends on data, model, hardware, and a fair classical baseline.'),
  ]),

  // University Quantum Mechanics: two questions per lesson.
  'uqm-1-1': quiz('uqm-1-1', [
    q('u1a', 'Which experiment most directly showed that light has particle-like energy quanta?', ['The photoelectric effect', 'Young’s double slit', 'The Hall effect', 'Rutherford scattering'], 0, 'The photoelectric threshold frequency and instantaneous emission are explained by photons of energy hν.'),
    q('u1b', 'de Broglie’s hypothesis assigns a particle momentum p a wavelength of what?', ['λ = hp', 'λ = h/p', 'λ = p/h', 'λ = h²p'], 1, 'de Broglie wavelength is λ = h/p.'),
  ]),
  'uqm-1-2': quiz('uqm-1-2', [
    q('u2a', 'In the time-independent Schrödinger equation Ĥψ = Eψ, what is E?', ['An energy eigenvalue', 'A probability', 'A potential barrier', 'A measurement outcome'], 0, 'E is the energy eigenvalue of the Hamiltonian.'),
    q('u2b', 'For a normalized wavefunction, what does |ψ(x)|²dx represent?', ['The probability of finding the particle in dx', 'The particle’s exact position', 'The momentum', 'The energy'], 0, '|ψ|² is a probability density; normalization makes the total probability one.'),
  ]),
  'uqm-2-1': quiz('uqm-2-1', [
    q('u3a', 'Why does the infinite square well have a nonzero ground-state energy?', ['Confinement forces a nonzero momentum spread', 'The particle has charge', 'The walls push the particle', 'The potential is zero everywhere'], 0, 'Boundary conditions force a standing wave with nonzero kinetic energy.'),
    q('u3b', 'For a finite well, the wavefunction inside a classically forbidden region behaves how?', ['As an exponential decay', 'As a sine wave with infinite energy', 'As a constant', 'As a delta function'], 0, 'In a classically forbidden region the wavefunction decays exponentially (for a barrier).'),
  ]),
  'uqm-2-2': quiz('uqm-2-2', [
    q('u4a', 'The ground-state energy of a quantum harmonic oscillator is what?', ['Zero', 'ħω/2', 'ħω', '2ħω'], 1, 'E_n = ħω(n + 1/2), so E_0 = ħω/2.'),
    q('u4b', 'Tunnelling probability through a barrier generally how changes as barrier width increases?', ['Increases exponentially', 'Decreases exponentially', 'Stays constant', 'Becomes exactly one'], 1, 'Thicker barriers suppress transmission exponentially in the usual regime.'),
  ]),
  'uqm-3-1': quiz('uqm-3-1', [
    q('u5a', 'For hydrogen, the energy depends mainly on which quantum number?', ['n', 'l only', 'm', 's'], 0, 'E_n = −13.6 eV/n² in the ideal Coulomb problem.'),
    q('u5b', 'The angular part of the hydrogen wavefunction is described by what?', ['Spherical harmonics', 'Bessel functions only', 'Chebyshev polynomials', 'Fourier series only'], 0, 'Separation gives spherical harmonics Y_lm for the angular part.'),
  ]),
  'uqm-3-2': quiz('uqm-3-2', [
    q('u6a', 'For a particle with orbital quantum number l, the magnitude of angular momentum is what?', ['lħ', '√(l(l+1))ħ', '(l+1)ħ', 'ħ²/l'], 1, 'L² eigenvalue is ħ²l(l+1).'),
    q('u6b', 'Two spin-½ particles combine into what total spin states?', ['S = 1 and S = 0 only', 'S = 1/2 only', 'S = 3/2 only', 'S = 2 only'], 0, 'The triplet (S=1) and singlet (S=0).'),
  ]),
  'uqm-4-1': quiz('uqm-4-1', [
    q('u7a', 'Identical fermions require a many-body wavefunction that is what under exchange?', ['Symmetric', 'Antisymmetric', 'Always zero', 'Unchanged'], 1, 'Fermions have antisymmetric wavefunctions; bosons have symmetric ones.'),
    q('u7b', 'The Pauli exclusion principle implies that no two electrons can occupy what?', ['The same quantum state', 'Different spin states', 'Different orbitals with opposite spin', 'Any state with nonzero energy'], 0, 'The antisymmetry forces the wavefunction to vanish when two fermions share the same quantum state.'),
  ]),
  'uqm-4-2': quiz('uqm-4-2', [
    q('u8a', 'The Heisenberg uncertainty relation ΔxΔp ≥ ħ/2 is best understood as what?', ['A fundamental property of quantum states', 'Only a measurement-disturbance effect', 'A classical friction effect', 'A rule that applies only to photons'], 0, 'It follows from non-commuting observables and state preparation, not just clumsy measurement.'),
    q('u8b', 'Which statement about the measurement problem is correct?', ['All interpretations agree on what happens between measurements', 'Interpretations disagree about the ontology of the formalism', 'The wavefunction is always classical', 'Measurement does not update anything'], 1, 'Decoherence and measurement are well understood operationally, but the interpretation of measurement remains debated.'),
  ]),

  // Quantum Information Science: two questions per lesson.
  'qis-1-1': quiz('qis-1-1', [
    q('qi1a', 'A pure qubit state has von Neumann entropy of what?', ['0', '1/2', '1', '2'], 0, 'Pure states have S=0.'),
    q('qi1b', 'The equal classical mixture of |0⟩ and |1⟩ has density matrix what?', ['|0⟩⟨0|', 'I/2', '|1⟩⟨1|', '|＋⟩⟨＋|'], 1, 'The maximally mixed qubit is ρ = I/2.'),
  ]),
  'qis-1-2': quiz('qis-1-2', [
    q('qi2a', 'A projective measurement is characterized by what?', ['Projectors satisfying P_iP_j = δ_ijP_i and sum to I', 'Only classical bits', 'Operators that do not sum to I', 'Always a unitary operation'], 0, 'Projective measurements are orthogonal projectors summing to the identity.'),
    q('qi2b', 'A POVM consists of what?', ['Positive operators E_m ≥ 0 summing to I', 'Only rank-one projectors', 'Only unitary matrices', 'Only classical probabilities'], 0, 'POVM effects are positive operators with sum I; outcomes can be fuzzy.'),
  ]),
  'qis-2-1': quiz('qis-2-1', [
    q('qi3a', 'A two-qubit pure state is entangled if what?', ['It cannot be written as a product |a⟩|b⟩', 'It is a product state', 'It has maximum entropy', 'It is mixed'], 0, 'Entanglement means the state is not a product state.'),
    q('qi3b', 'The CHSH inequality is used to test what?', ['Local hidden-variable models', 'The speed of light directly', 'The mass of the electron', 'The classical limit of gravity'], 0, 'Bell/CHSH inequalities test local realism; quantum correlations can violate them.'),
  ]),
  'qis-2-2': quiz('qis-2-2', [
    q('qi4a', 'Superdense coding can send how many classical bits using one qubit plus pre-shared entanglement?', ['One', 'Two', 'Four', 'Zero'], 1, 'One qubit plus entanglement can carry two classical bits.'),
    q('qi4b', 'In BB84, what do Alice and Bob do after the quantum transmission?', ['Sift matching bases and estimate an error rate', 'Immediately use all bits as a key', 'Measure everything in the Z basis', 'Send the key publicly'], 0, 'They sift bases, compare a sample, and estimate eavesdropping/errors.'),
  ]),
  'qis-3-1': quiz('qis-3-1', [
    q('qi5a', 'A universal gate set can do what?', ['Approximate any unitary to desired precision', 'Only do X gates', 'Copy arbitrary states', 'Avoid measurement'], 0, 'Universality means efficient approximation of any unitary.'),
    q('qi5b', 'Why is measurement a special operation in a quantum circuit?', ['It is non-unitary and can update the state', 'It is always reversible', 'It creates entanglement', 'It is the same as a unitary gate'], 0, 'Measurement produces a classical outcome and is not a unitary evolution.'),
  ]),
  'qis-3-2': quiz('qis-3-2', [
    q('qi6a', 'Grover’s algorithm provides what speedup for unstructured search?', ['Exponential', 'Quadratic', 'Linear', 'No speedup'], 1, 'About √N iterations, a quadratic speedup over N.'),
    q('qi6b', 'Deutsch–Jozsa’s advantage is in the what model?', ['Quantum query/oracle model', 'Classical circuit model', 'Thermodynamic model', 'Optical-fiber model'], 0, "The algorithm's advantage is usually stated in the query complexity/oracle model."),
  ]),
  'qis-4-1': quiz('qis-4-1', [
    q('qi7a', 'The QFT maps a computational basis state |x⟩ to what kind of object?', ['A superposition of phases over output basis states', 'A single basis state', 'A classical number', 'A mixed state'], 0, 'The QFT is a unitary change of basis with phases e^{2πixy/2^n}.'),
    q('qi7b', 'Shor’s algorithm reduces integer factoring to what?', ['Period finding', 'Linear regression', 'Graph coloring', 'Random sampling only'], 0, 'Factoring is reduced to finding the period of a modular exponential function.'),
  ]),
  'qis-4-2': quiz('qis-4-2', [
    q('qi8a', 'The no-cloning theorem implies that what?', ['An unknown quantum state cannot be copied perfectly', 'Classical bits can be cloned', 'All quantum states can be copied', 'Measurement creates a copy'], 0, 'No universal unitary can clone an unknown quantum state.'),
    q('qi8b', 'Teleportation of one qubit requires how many bits of classical communication?', ['Zero', 'One', 'Two', 'Four'], 2, 'Two classical bits are needed to specify the Pauli correction.'),
  ]),

  // Quantum Error Correction: two questions per lesson.
  'qec-1-1': quiz('qec-1-1', [
    q('qe1a', 'A depolarizing Pauli error set includes which operations?', ['I, X, Y, Z', 'H, S only', 'Classical bits only', 'Only Z'], 0, 'Depolarizing noise is often modeled as random I/X/Y/Z errors.'),
    q('qe1b', 'Fault tolerance requires that a single physical failure not what?', ['Spread to too many logical errors', 'Occur at all', 'Be measured', 'Use a gate'], 0, 'Fault-tolerant circuits are designed so failures do not cascade beyond correction capacity.'),
  ]),
  'qec-1-2': quiz('qec-1-2', [
    q('qe2a', 'The bit-flip repetition code encodes a logical qubit into how many physical qubits?', ['Two', 'Three', 'Four', 'One'], 1, 'The simplest repetition code uses three qubits.'),
    q('qe2b', 'A syndrome measurement is designed to reveal what?', ['Error information without revealing the encoded logical state', 'The full quantum state', 'The classical key only', 'The Hamiltonian'], 0, 'Syndromes identify error locations/classes without collapsing the logical information.'),
  ]),
  'qec-2-1': quiz('qec-2-1', [
    q('qe3a', 'The Knill–Laflamme conditions are what kind of condition for correctability?', ['Necessary and sufficient (for perfect recovery)', 'Sufficient but not necessary', 'Only necessary for classical codes', 'A hardware requirement'], 0, 'They are necessary and sufficient for correctability under the stated error model.'),
    q('qe3b', 'In the Knill–Laflamme condition P E_a† E_b P = c_ab P, the matrix c_ab should not depend on what?', ['The encoded logical state', 'The number of physical qubits', 'The decoder', 'The measurement basis only'], 0, 'The constants must be independent of the logical state for correctability.'),
  ]),
  'qec-2-2': quiz('qec-2-2', [
    q('qe4a', 'A stabilizer code’s code space is the what of its stabilizer generators?', ['Simultaneous +1 eigenspace', 'Simultaneous −1 eigenspace', 'Kernel of the Hamiltonian', 'Classical code'], 0, 'Stabilizer code states are +1 eigenstates of the commuting generators.'),
    q('qe4b', 'Shor’s nine-qubit code is designed to correct what?', ['Arbitrary single-qubit errors', 'Only bit flips', 'Only phase flips', 'No errors'], 0, 'It concatenates bit- and phase-flip codes to correct arbitrary single-qubit errors.'),
  ]),
  'qec-3-1': quiz('qec-3-1', [
    q('qe5a', 'In a surface code, errors typically create what?', ['Anyon pairs', 'Classical bits only', 'Photons only', 'Direct logical errors'], 0, 'Errors create anyon/defect pairs on the lattice.'),
    q('qe5b', 'The threshold theorem says that below a threshold, what can happen as code size grows?', ['Logical error rate can be driven down', 'Physical error rate rises', 'No correction is possible', 'Qubits must be classical'], 0, 'Below threshold, increasing code size can suppress logical errors.'),
  ]),
  'qec-3-2': quiz('qec-3-2', [
    q('qe6a', 'Clifford gates alone are what for universal quantum computation?', ['Not universal', 'Fully universal', 'Only classical', 'Only for error correction'], 0, 'Clifford gates alone are not universal; non-Clifford gates/magic states are needed.'),
    q('qe6b', 'Bosonic codes encode a qubit in what?', ['A harmonic-oscillator state', 'A classical capacitor', 'A single photon only', 'A superconducting wire only'], 0, 'Bosonic codes use oscillator states such as cat or GKP codes.'),
  ]),

  // Quantum Algorithms Research: two questions per lesson.
  'qar-1-1': quiz('qar-1-1', [
    q('qa1a', 'The Grover iteration combines what two operations?', ['An oracle mark and inversion about the average', 'A Hadamard and a measurement', 'A CNOT and a reset', 'A Hamiltonian and a cooling step'], 0, 'Oracle marking plus inversion about the average amplifies the marked amplitude.'),
    q('qa1b', 'For one marked item among N, Grover’s optimal iteration count is about what?', ['(π/4)√N', '(π/4)N', 'log N', 'N²'], 0, 'The optimal count scales as (π/4)√N.'),
  ]),
  'qar-1-2': quiz('qar-1-2', [
    q('qa2a', 'Quantum phase estimation estimates what?', ['The phase φ in U|ψ⟩ = e^{2πiφ}|ψ⟩', 'The mass of the particle', 'The classical temperature', 'The number of qubits only'], 0, 'QPE estimates the phase associated with an eigenstate of U.'),
    q('qa2b', 'Trotterization is used for what in Hamiltonian simulation?', ['Approximating e^{-iHt} by splitting H into terms', 'Measuring the exact Hamiltonian', 'Compiling classical code', 'Creating entanglement only'], 0, 'Trotterization approximates the time evolution by alternating terms of H.'),
  ]),
  'qar-2-1': quiz('qar-2-1', [
    q('qa3a', 'HHL outputs what?', ['A quantum state proportional to the solution', 'The full classical vector explicitly', 'A classical key', 'A Hamiltonian spectrum only'], 0, 'The output is a quantum state; reading the full vector is expensive.'),
    q('qa3b', 'Which of the following is a major caveat of HHL?', ['Condition number and state-preparation assumptions', 'It works only for classical matrices', 'It requires no input state', 'It solves all linear algebra problems'], 0, 'Sparsity, conditioning, state preparation, and output requirements dominate.'),
  ]),
  'qar-2-2': quiz('qar-2-2', [
    q('qa4a', 'A variational quantum algorithm alternates what?', ['A quantum circuit and a classical optimizer', 'Only a classical computer', 'Only a hardware calibration', 'A quantum memory and a hard drive'], 0, 'The quantum device prepares/measures; the classical optimizer updates parameters.'),
    q('qa4b', 'What is a barren plateau?', ['A flat optimization landscape where gradients vanish', 'A type of quantum gate', 'A code distance', 'A hardware cooling method'], 0, 'Barren plateaus are regions of exponentially small gradients, hard to train.'),
  ]),
  'qar-3-1': quiz('qar-3-1', [
    q('qa5a', 'Quantum advantage is best described as what?', ['Task-specific and dependent on a fair comparison', 'A universal speed limit', 'The same as quantum supremacy', 'Guaranteed by more qubits'], 0, 'Advantage is task-specific; comparisons and definitions matter.'),
    q('qa5b', 'Which resource is important in fault-tolerant resource estimation?', ['Magic-state distillation overhead', 'Classical RAM size only', 'The color of the cryostat', 'The number of windows'], 0, 'Magic-state factories and distillation are major overhead in fault-tolerant architectures.'),
  ]),
  'qar-3-2': quiz('qar-3-2', [
    q('qa6a', 'What can erase a proposed QML advantage?', ['Expensive data loading and strong classical baselines', 'More qubits always', 'A deeper circuit always', 'A larger classical dataset never'], 0, 'Data loading, trainability, and classical baselines can eliminate the advantage.'),
    q('qa6b', 'Barren plateaus are especially problematic for what?', ['Training parameterized quantum circuits', 'Measuring Pauli operators only', 'Error-correcting codes', 'Cooling qubits'], 0, 'They make gradients vanish, hampering variational training.'),
  ]),
};