# Fuller Reference Curriculum — 51 Lessons

> **Research artifact, not the shipped app.** The shipped Cute Qubit catalog has 6 courses and 29 lessons. This map is the deeper target for a later expansion: it adds prerequisite linear algebra, mixed states/density matrices, stabilizer/surface-code depth, hardware and systems content, optimization/QML, networking, and advanced theory. The app's `server/curriculum.json` shape can ingest it, but this file does not change the running app by itself.

## How to use this map

- **Course level:** each course has a target level, prerequisite, estimated time, and XP budget. The app's XP and lesson estimates are intentionally smaller so a first course can be finished in one sitting.
- **Module/lesson level:** each lesson has a one-to-two sentence description, key concepts, and a lab tag. `existing` means the lesson maps to a tool already in the app (Circuit Lab, Bloch Sphere, Entanglement, Algorithms, Noise, Challenges, Glossary). `new` means the lesson needs a new simulator, worksheet, or guided notebook.
- **Assessment:** use the misconception list and assessment ideas at the end as a question bank; they are deliberately tied to common errors.
- **Next expansion order:** (1) linear-algebra prerequisite, (2) multi-qubit/mixed-state material, (3) algorithm depth, (4) QEC depth, (5) hardware/systems, (6) applications/theory depth. The shipped 29 lessons already cover a first pass through most of the high-level topics.

---

## 1. Qubit Foundations — Beginner · 600 XP · 12–15 h

**Prereq:** high-school algebra; complex numbers are introduced in 2.3.

### Module 1 — What a Qubit Is
- **1.1 Bits, States, Superposition** — A qubit is a normalized complex pair, not a hidden 0/1. *Key:* |ψ⟩ = α|0⟩ + β|1⟩, |α|² + |β|² = 1, Born rule. *Lab:* Circuit Lab (1 qubit, Measure) + Bloch Sphere.
- **1.2 The Bloch Sphere** — Every pure qubit state is a point on a unit sphere. *Key:* polar/azimuthal angles, rotations, pure vs mixed. *Lab:* Bloch Sphere.
- **1.3 Measurement and Probability** — Z-measurement yields 0/1 with fixed probabilities; repeat runs agree. *Key:* projection, basis choice, single shot vs ensemble. *Lab:* Circuit Lab (shots/histogram), Challenges.

### Module 2 — The Linear Algebra You Need
- **2.1 Vectors, Matrices, Inner Products** — States and gates are vectors/matrices; inner product is overlap. *Key:* kets/bras, normalization, multiplication, tensor-product preview. *Lab:* new — 2×2 matrix sandbox.
- **2.2 Operators, Eigenvalues, Observables** — Gates are unitary operators; observables have eigenstates and eigenvalues. *Key:* Hermiticity, ±1 outcomes, expectation value. *Lab:* Bloch Sphere + new observable-readout mini-lab.
- **2.3 Complex Numbers and Phases** — Relative phase changes interference even when probabilities look equal. *Key:* i, e^{iθ}, global vs relative phase. *Lab:* Bloch Sphere; new phase visualizer.

### Module 3 — Gates and the Circuit Model
- **3.1 The Standard Gate Set** — X/Y/Z flip bits/phases; H makes superposition; S/T add phase. *Key:* Pauli matrices, Clifford gates, T as π/4. *Lab:* Circuit Lab.
- **3.2 Circuits, Order, and Inverses** — A circuit is a time-ordered product of unitaries; order matters. *Key:* composition, U†U = I, identity. *Lab:* Circuit Lab.
- **3.3 Shots, Histograms, and Reading Results** — A device samples; many shots estimate probabilities. *Key:* statistical error, readout fairness, why one run is not a result. *Lab:* Circuit Lab; Challenges.

---

## 2. Entanglement and Quantum Algorithms — Intermediate · 1,200 XP · 20–25 h

**Prereq:** Course 1; 2×2 matrices and complex arithmetic.

### Module 1 — Many Qubits and Entanglement
- **1.1 Tensor Products and Two-Qubit States** — n qubits live in 2^n dimensions; most states are entangled. *Key:* |ab⟩, amplitudes, separability test. *Lab:* Entanglement playground.
- **1.2 Bell States and Bell Inequalities** — Bell states are maximally entangled and violate local classical bounds. *Key:* CHSH, nonlocality, correlation vs causation. *Lab:* Entanglement (CHSH mode; new if absent).
- **1.3 Teleportation, Dense Coding, No-Cloning** — Entanglement is a resource with exact costs. *Key:* 2 classical bits + 1 ebit → 1 qubit; no-cloning. *Lab:* Entanglement (teleportation); new protocol trace.

### Module 2 — Controlled Gates, Interference, Universality
- **2.1 CNOT, CZ, SWAP** — Two-qubit gates create correlation and move quantum information. *Key:* control/target, parity, circuit identities. *Lab:* Circuit Lab.
- **2.2 Interference** — Algorithms steer amplitudes so wrong answers cancel. *Key:* constructive/destructive interference, H², phase kickback. *Lab:* Circuit Lab (interference circuits).
- **2.3 Universal Gate Sets and Synthesis** — A small universal set approximates any unitary; real devices compile. *Key:* Clifford+T, depth/gate cost, Solovay–Kitaev idea. *Lab:* Circuit Lab (synthesis challenges).

### Module 3 — Core Algorithms
- **3.1 Deutsch–Jozsa** — One quantum query solves a promise problem that classically may require exponentially many. *Key:* oracle, promise, output amplitude, query-based speedup. *Lab:* Algorithms (DJ) or new.
- **3.2 Grover** — Amplitude amplification finds a marked item in ~√N queries. *Key:* oracle, diffusion, iteration count, quadratic not exponential. *Lab:* Algorithms (Grover).
- **3.3 Quantum Fourier Transform** — The QFT exposes periodic phase structure and enables phase estimation. *Key:* discrete Fourier transform, periodicity, O(n²) vs O(n2ⁿ) classical. *Lab:* Algorithms (QFT) or new QFT simulator.
- **3.4 Shor’s Algorithm** — Factoring reduces to period finding, which the QFT solves efficiently. *Key:* modular exponentiation, continued fractions, exponential speedup plus practical overhead. *Lab:* Algorithms (Shor) if present; else new period-finder lab.

---

## 3. Noise, Error Correction, and Fault Tolerance — Intermediate–Advanced · 1,100 XP · 20 h

**Prereq:** linear algebra, circuits, probability.

### Module 1 — Noise and Quantum Channels
- **1.1 Why Qubits Lose Information** — Real qubits decohere through T1/T2, gate, and readout errors. *Key:* relaxation vs dephasing, error budgets. *Lab:* Noise.
- **1.2 Density Matrices and Mixed States** — An unknown state is a mixture, not a pure vector. *Key:* ρ, purity, partial trace. *Lab:* new — density-matrix explorer.
- **1.3 Quantum Operations and Channels** — Noise is a CPTP map; depolarizing/amplitude damping are models. *Key:* Kraus operators, fault injection. *Lab:* Noise (channel selector).

### Module 2 — Error Detection and Correction
- **2.1 Repetition and Shor Codes** — Bit repetition catches flips but not phase errors; concatenation fixes that. *Key:* encoding, syndrome, logical vs physical qubit. *Lab:* Noise (repetition code).
- **2.2 Stabilizer and Surface Codes** — Stabilizers measure syndromes without collapsing encoded data. *Key:* stabilizers, distance, threshold. *Lab:* new — surface-code decoder visualizer.
- **2.3 Fault Tolerance and the Threshold Theorem** — FT computation survives below a threshold error rate. *Key:* transversal gates, magic states, resource estimates. *Lab:* new — threshold simulator.

### Module 3 — Mitigation and Benchmarks
- **3.1 Mitigation in Practice** — Calibration data corrects some errors without full codes. *Key:* readout mitigation, zero-noise extrapolation, PEC. *Lab:* Noise (mitigation).
- **3.2 Benchmarks and Advantage Claims** — Benchmarks test whole systems, not qubit counts. *Key:* fidelity, connectivity, compile time, useful scale. *Lab:* new — benchmark comparison tool.

---

## 4. Hardware: Building Qubits — Intermediate · 900 XP · 18 h

**Prereq:** Course 1; basic energy/spin physics helpful.

### Module 1 — Physical Platforms
- **1.1 Superconducting Qubits** — Transmons use anharmonic oscillator levels and microwave control. *Key:* Josephson junction, dilution fridge, readout, chip scaling. *Lab:* new — transmon explorer.
- **1.2 Trapped Ions and Neutral Atoms** — Internal states give long coherence; collective gates give connectivity. *Key:* hyperfine qubits, all-to-all vs local, speed/fidelity tradeoffs. *Lab:* new — ion/atom explorer.
- **1.3 Photonic, Spin, and Topological Qubits** — Platforms trade off links, memory, and protection. *Key:* photons for networks, spins for memory, anyons for topological order. *Lab:* new — platform comparison matrix.

### Module 2 — Control, Readout, and Calibration
- **2.1 Pulses and Calibration** — Gates are shaped pulses tuned to hardware. *Key:* OpenPulse, DRAG, frequency crowding, drift. *Lab:* new — pulse viewer.
- **2.2 Measurement and Readout** — Reading a qubit is itself an imperfect physical process. *Key:* dispersive readout, assignment fidelity, state discrimination. *Lab:* new — readout simulator.

### Module 3 — Architecture and the Software Stack
- **3.1 Connectivity, Routing, and Transpilation** — Limited couplings force SWAPs, costing depth and fidelity. *Key:* coupling map, routing, transpiler passes, qubit mapping. *Lab:* Circuit Lab (routing view) + new cost overlay.
- **3.2 Cryogenics and the Engineering Stack** — A quantum computer is a control/software system as much as a chip. *Key:* wiring, shielding, latency, co-processing. *Lab:* new — systems diagram.

---

## 5. Applications: Chemistry, Optimization, and Networks — Intermediate–Advanced · 1,100 XP · 20 h

**Prereq:** Courses 1–2; basic linear algebra; chemistry helpful for 1.2.

### Module 1 — Quantum Simulation
- **1.1 Why Simulate Quantum Systems** — Many interacting particles are classically hard; quantum hardware may be natural. *Key:* Hilbert space, Hamiltonians, materials vs chemistry. *Lab:* new — simulation motivation sandbox.
- **1.2 Mapping Chemistry to Qubits** — Fermionic operators must be encoded as qubit operators. *Key:* Jordan-Wigner, Bravyi-Kitaev, qubitization. *Lab:* new — fermion-to-qubit mapper.
- **1.3 VQE and Variational Algorithms** — Hybrid loops optimize a circuit against measured energy. *Key:* ansatz, cost function, optimizer, barren plateaus. *Lab:* new — VQE sandbox.

### Module 2 — Optimization and Quantum ML
- **2.1 QAOA and Combinatorial Optimization** — QAOA alternates cost and mixer Hamiltonians to search feasible space. *Key:* Max-Cut, cost Hamiltonian, p-layer, approximation ratio. *Lab:* new — QAOA/Max-Cut sandbox.
- **2.2 Quantum Machine Learning** — QML spans kernels, variational models, and data loading; evidence is mixed. *Key:* feature maps, trainability, dequantization. *Lab:* new — kernel/expressibility demo.
- **2.3 What “Quantum Advantage” Means for ML** — Advantage needs a practical, verifiable speedup, not a toy. *Key:* data-loading cost, benchmarking, classical baselines. *Lab:* new — advantage cost model.

### Module 3 — Networks, Cryptography, and Beyond
- **3.1 QKD and the Quantum Internet** — QKD uses measurement statistics to detect eavesdropping; networks extend entanglement. *Key:* BB84, E91, repeaters, no-cloning’s role. *Lab:* new — QKD eavesdropper simulator.
- **3.2 Teleportation Networks and Blind Quantum Computing** — Teleportation is the wiring diagram for quantum networks. *Key:* entanglement swapping, node trust, verification. *Lab:* Entanglement + new network simulator.
- **3.3 Materials and Quantum Sensing** — Quantum states probe materials and fields beyond classical sensitivity. *Key:* metrology, squeezing, magnetometry, materials Hamiltonians. *Lab:* new — sensing/simulation lab.

---

## 6. Advanced Theory and Frontiers — Advanced · 1,500 XP · 25–30 h

**Prereq:** Courses 2–3; comfort with eigenvalues and proof sketches.

### Module 1 — Quantum Information Theory
- **1.1 Entropy and Entanglement Measures** — Entropy quantifies uncertainty and entanglement. *Key:* von Neumann entropy, entanglement entropy, mutual information. *Lab:* new — entropy/state explorer.
- **1.2 No-Cloning, No-Deleting, No-Communication** — Three theorems bound copying, erasing, and signalling. *Key:* proof sketch, no-signalling, resource accounting. *Lab:* Entanglement + new theorem lab.
- **1.3 Channel Capacity and the Holevo Bound** — n qubits carry at most n classical bits; channels have capacity limits. *Key:* Holevo bound, classical capacity. *Lab:* new — capacity calculator.

### Module 2 — Complexity and Quantum Advantage
- **2.1 Circuit Model and Complexity Classes** — BQP sits with P, BPP, and NP; quantum computers don’t trivially solve NP. *Key:* reductions, containment, factoring in BQP. *Lab:* new — complexity map.
- **2.2 Algorithmic Realities** — Shor, Grover, Simon, and HHL each exploit a specific structure. *Key:* period finding, amplitude amplification, linear systems, assumptions. *Lab:* Algorithms + new “what assumption is needed?” quiz.
- **2.3 Advantage and Its Limits** — Advantage is a practical, verifiable speedup at useful scale. *Key:* sampling tasks, verification, error overhead. *Lab:* new — cost model.

### Module 3 — Frontiers
- **3.1 Error Correction at Scale** — Real FT needs logical qubits, LDPC codes, and architecture-aware design. *Key:* code families, overhead, lattice surgery, connectivity. *Lab:* new — logical-qubit designer.
- **3.2 Thermodynamics, Topology, and Emerging Topics** — Quantum information meets energy, materials, and topology. *Key:* quantum batteries, anyons, sensing. *Lab:* new — topic sandboxes.

---

## Conceptual progression

1. **State → operator → measurement:** a qubit is a vector, a gate is a unitary matrix, measurement is a projection with probabilistic outcomes.
2. **One qubit → many:** tensor products make 2^n dimensions; entanglement is correlation no local hidden variable can reproduce.
3. **Interference → algorithms:** amplitudes add and cancel; algorithms arrange cancellations so one answer dominates.
4. **Oracle structure → speedup:** Deutsch–Jozsa needs promise structure; Grover is quadratic; Shor exploits periodicity; BQP is the class.
5. **Noise → protection:** errors are quantum channels; codes encode one logical qubit in many physical ones with distance and threshold.
6. **Protection → scale:** fault tolerance pays off only below threshold with manageable overhead and architecture.
7. **Hamiltonian → application:** chemistry, materials, and optimization are low-energy/minimization problems; VQE and QAOA are heuristic hybrids.
8. **Information → limits:** entropy, capacity, no-cloning, and no-communication define what quantum resources can and cannot do.

## Common beginner misconceptions

- **“Superposition means both values at once.”** It is a complex linear combination; measurement gives one outcome with probability |amplitude|². “Both at once” implies ignorance or classical parallelism.
- **“A quantum computer tries all answers at once.”** It returns one sample. Speedup comes from interference concentrating amplitude on the answer.
- **“Entanglement means faster-than-light communication.”** Correlations are real, but no local measurement signals a message; a classical channel is required.
- **“Collapse is caused by consciousness.”** The formalism gives Born-rule probabilities; interpretations differ but lab predictions do not. Avoid collapse as a mechanism.
- **“n qubits = n bits of information.”** Holevo’s bound: n qubits carry at most n classical bits of accessible information.
- **“More qubits always means more power.”** Fidelity, connectivity, T2, and error-correction overhead often matter more.
- **“Error correction is just repeating the bit.”** Bit repetition handles only X errors; phase errors need phase-flip or concatenated/topological codes.
- **“Shor and Grover solve everything.”** Shor is specialized to factoring/discrete periodicity; Grover is quadratic and needs an oracle; neither proves NP-completeness is easy.
- **“Global phase matters.”** It affects no measurement; relative phase does.
- **“Quantum randomness means the output is useless.”** Algorithms shape the distribution; a good circuit is biased toward the answer.

## Assessment ideas

- **Predict-then-run:** predict the state vector or histogram before running a Circuit Lab circuit; score accuracy, not completion.
- **Build-to-spec:** “Make the output |+⟩,” “Create a Bell pair,” “Factor 15” — score correctness plus gate count/depth.
- **Debug-a-circuit:** one wrong gate, missing CNOT, or wrong phase; learner locates and fixes it.
- **Proof sketches:** Deutsch–Jozsa query complexity, Grover iteration count, surface-code threshold argument, no-cloning proof sketch.
- **Numerical labs:** CHSH > 2, Bell-state tomography, surface-code logical vs physical error, VQE energy convergence.
- **Capstones:** Grover for N = 4, 8, 16 with success-vs-iterations plot; 3-qubit repetition + Shor encoder/decoder; QAOA approximation ratios vs classical Max-Cut.
- **Misconception-targeted quizzes:** each distractor maps to a named misconception; spaced review for gate algebra and Born rule.

## Authoritative sources

1. IBM Quantum Learning course catalog: https://quantum.cloud.ibm.com/learning/en/courses
2. Qiskit/IBM Quantum Learning — Foundations of Quantum Error Correction: https://qiskit.qotlabs.org/learning/courses/foundations-of-quantum-error-correction
3. Qiskit textbook table of contents: https://github.com/RafeyIqbalRahman/Qiskit-Textbook
4. Nielsen & Chuang, *Quantum Computation and Quantum Information*: https://www.cambridge.org/9780521635035
5. MIT OCW 8.04 Quantum Physics I: https://ocw.mit.edu/courses/8-04-quantum-physics-i-spring-2016/
6. TU Delft/QuTech, *Fundamentals of Quantum Information*: https://learningforlife.tudelft.nl/fundamentals-of-quantum-information/
7. arXiv:2012.09629, *Teaching quantum computing with an interactive textbook*: https://arxiv.org/abs/2012.09629
8. Quanta Magazine, *What Makes Quantum Computing So Hard to Explain?*: https://www.quantamagazine.org/why-is-quantum-computing-so-hard-to-explain-20210608/
9. IBM Quantum Learning pathways blog: https://www.ibm.com/quantum/blog/learning-pathways

## Scope note

This map has **51 lessons** across 6 courses. The shipped app has **29 published lessons** plus 4 legacy scroll lessons. The difference is intentional: the app is a first interactive pass; this map is the research target for a fuller path. Expanding the app would require adding content to `server/curriculum.json`, a content pass for Hindi (`src/data/contentHi.ts`), and progress/admin expectations for the new lesson IDs.