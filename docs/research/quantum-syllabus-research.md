# Quantum Curricula Around the World: A Research Brief and Course-Build Brief

**Prepared for:** Cute Qubit course expansion  
**Research date:** 7 December 2026  
**Scope:** undergraduate, postgraduate, and professional quantum science/engineering curricula from local/state universities through MIT-level and international graduate programmes; representative research papers and assessment patterns.

> **How to audit this document.** Claims about what a syllabus teaches are attached to bracketed source IDs from the citation ledger. The ledger is the authority for `url → [n]`; this document is a synthesis. Where a public page changed between fetch and use, the fetched page is the evidence. This is a **representative survey**, not a global census: public syllabi are unevenly archived, and institutions revise courses yearly.

---

## 1. What the research shows

The biggest finding is not that universities disagree about “what quantum is”. They agree on a fairly stable conceptual core — states, measurement, superposition, entanglement, and the mathematics of Hilbert space — and differ mainly in **how much formalism before applications**, and **how much engineering/algorithm theory is mixed in**.

Three patterns repeat across the surveyed institutions:

1. **A linear-algebra-first gate.** Nearly every serious quantum course assumes or teaches linear algebra: vector spaces, inner products, matrices, tensor products, eigenvalues, and Dirac notation. MIT 8.04 assumes 8.01/8.02/8.03 and a good grasp of mechanics, E&M, and waves; 8.05 then adds the general formalism [1][2]. The Indian advanced-quantum syllabi are even more explicit: Delhi University’s DSE 13 requires Quantum Mechanics I and Mathematical Physics III and calls linear algebra helpful [17]; BHU’s M.Sc. course starts with linear vector and representation theory [18]; Mumbai’s M.Sc. QM I explicitly covers matrix formulation, Dirac notation, and angular-momentum operators [19].
2. **Three distinct “quantum” courses, not one.** A physics major takes a **quantum mechanics** sequence (states and dynamics), then often an **advanced/approximation** course (perturbation theory, scattering, identical particles). A computing/engineering student takes a **quantum information/computing** course (qubits, gates, algorithms, error correction). A mathematics/CS graduate takes **quantum information theory** or **mathematical foundations** (channels, entropy, complexity). These overlap but are not interchangeable. MIT’s MAS.865J is a graduate quantum computation/information course that assumes a prior quantum computation course [12]; Stanford’s PHYS 472 is a research seminar on quantum information theory and many-body physics [5]; IIT Madras’s PH5840 is a senior-undergraduate computation/information course that spends as much time on protocols and QEC as on algorithm design [21].
3. **Assessment is increasingly “do something” oriented.** Problem sets dominate in MIT and IIT Madras; Georgia Tech uses paper reviews, knowledge checks, problem sets, a midterm, a final, and labs; Colorado’s advanced QEC course is 100% homework; the Cambridge Mathematical Tripos is examination-heavy with computational projects; Oxford uses written exams plus tutorials, a third-year project, and a fourth-year options/project structure [7][11][12][16][21][23][24]. The practical implication for an online course: **theory pages alone will not meet the standard**. The course needs worked problems, a separate graded test, lab/simulator activities, and a short research-style deliverable.

### The level map

| Level | What a student is expected to bring | Typical quantum content | Typical assessment |
|---|---|---|---|
| Introductory / “why quantum” | Trigonometry, algebra, basic waves; sometimes only high-school physics | Photoelectric effect, Bohr atom, wave–particle duality, qubits, gates, Bell/teleportation at a conceptual level | Short tests, projects, simulations |
| Undergraduate core | Calculus, differential equations, vector calculus, linear algebra, E&M, mechanics | Schrödinger equation, 1D/3D bound states, harmonic oscillator, angular momentum, spin, hydrogen, identical particles | Problem sets, midterm, final, labs |
| Major / senior undergraduate | The core plus a serious linear-algebra/ODE base | Abstract formalism, density matrices, addition of angular momentum, perturbation theory, scattering, entanglement, quantum algorithms, basic QEC | Problem sets, exams, project, programming labs |
| Graduate / research | QM core, linear algebra, statistical mechanics/advanced methods as needed | Quantum information theory, many-body entanglement, QEC/fault tolerance, quantum algorithms and complexity, quantum field theory/relativistic QM | Research papers, problem sets, qualifying/comprehensive exams, oral exams/supervisions |
| Professional / applied | CS, EE, physics, or materials background | Device physics, control/calibration, error decoding, architecture, NISQ benchmarking, variational algorithms | Industry-style projects, benchmarks, design reviews |

---

## 2. Institution profiles

### 2.1 MIT (Cambridge, MA, USA): the canonical undergraduate ladder

MIT’s quantum physics sequence is the clearest example of a **build-the-fundamentals-first** ladder.

**8.04 Quantum Physics I** covers the experimental basis — photoelectric effect, Compton scattering, photons, Franck–Hertz, the Bohr atom, electron diffraction, de Broglie waves, and wave–particle duality — then wave mechanics: Schrödinger’s equation, wave functions, wave packets, probability amplitudes, stationary states, uncertainty, and zero-point energy. In one dimension it treats transmission/reflection at a barrier, barrier penetration, potential wells, and the simple harmonic oscillator; in three dimensions it treats central potentials and an introduction to hydrogenic systems. It is aimed at students with 8.01/8.02/8.03-level Newtonian mechanics, E&M, and waves [1].

**8.05 Quantum Physics II** is the formal second half: general structure of quantum mechanics, quantum dynamics, two-state systems, angular momentum and spin, the radial equation and operator methods, addition of angular momentum, and an introduction to identical-particle quantum mechanics. It requires 8.04 with a C or better [2].

**8.06 Quantum Physics III** continues with natural units and microscopic scales, two-dimensional electron systems, the fine structure of hydrogen, lasers, and particle scattering. It uses Griffiths/Schroeter as the required text and offers nine graded problem sets, a 1.5-hour closed-book midterm, a three-hour final, and a term paper that must earn a C or better for the communication-intensive requirement; grading is 25% problem sets, 15% midterm, 25% term paper, 35% final [11].

**MAS.865J Quantum Information Science** (graduate, instructors Chuang and Shor) assumes prior quantum computation and covers models of quantum computation, advanced quantum error-correction codes, fault tolerance, quantum algorithms beyond factoring, properties of entanglement, and quantum protocols and communication complexity. Assessment is four problem sets (40%), a project presentation (20%), and a project paper (40%) [12].

**What to copy:** the explicit prerequisite chain, the separation between “experimental basis” and “formal dynamics”, the inclusion of a term paper as a first-rate research-writing exercise, and the habit of naming the mathematical prerequisite rather than hiding it.

---

### 2.2 Stanford (CA, USA): from a “trig-only” introduction to a research seminar

**PHYSICS 19N “Quantum Information and Computing, Entangled and Unscrambled”** is an Introductory Seminar aimed at students with only trigonometry. It covers classical bits and logic gates; qubits and superpositions; imaging and measurement of quantum states; physical qubits; the Bloch sphere; reversibility; quantum gates and circuits; developing linear algebra from algebra and state space; entanglement; no-cloning and no-signaling; universal quantum gates; decoherence and error correction; superdense coding; teleportation; entanglement protocols and algorithms; and optional quantum programming tools [4].

**PHYSICS 472 “Quantum Information Theory and Many-Body Physics”** is a PhD completion requirement and a research-topics course. It has three parts: (i) classical and quantum information theory, quantum channels and measurements, quantum relative entropy, mutual information, quantum error correction, and teleportation; (ii) entanglement properties in many-body systems such as free fermions and free bosons, stabilizer states, conformal field theory, and random states; and (iii) a brief overview of relations to spacetime and quantum gravity [5].

**What to copy:** a deliberately low-math on-ramp that still teaches the full conceptual arc, and a clearly separate advanced/graduate course that moves into channels, entropy, many-body entanglement, and quantum gravity. This is the model for a two-tier “intro + advanced” course pair rather than one giant course.

---

### 2.3 Cambridge (UK): a tightly specified mathematics-and-physics Tripos

Cambridge’s Mathematical Tripos publishes formal schedules: each lecture course has a syllabus specification, and some topics are “starred” (lecturers must cover them; examiners may only set questions on unstarred topics). The Mathematical Tripos schedule includes a Quantum Mechanics course, and the assessment model is written papers plus computational projects for Parts IB/II [7]. For physics, the Part II **Advanced Quantum Physics** core course revisits foundations in greater depth and adds angular momentum and spin, perturbation theory, symmetries and conservation laws, identical particles, atomic and molecular structure, scattering and time-dependent perturbations, and an introduction to field quantisation through the electromagnetic field [15].

The Cambridge **Theoretical Physics II: Topics in Quantum Theory** handout is a particularly useful map of an advanced, proof-flavoured course. Its seven parts are: (1) quantum dynamics — Schrödinger/Heisenberg/interaction pictures, evolution operators and time ordering, driven oscillator, coherent states, a spin-1/2 in a field, the adiabatic approximation, Landau–Zener transitions, Berry’s phase; (2) path integrals — propagator and Green’s function, free particle and harmonic oscillator, stationary phase, WKB, semiclassical limit; (3) scattering — 1D scattering, amplitude and cross section, optical theorem, Lippmann–Schwinger equation, Born series, partial-wave analysis, bound states; (4) identical particles — second quantization for bosons and fermions, single-particle density matrix and density–density correlation, Bose–Hubbard model, Bogoliubov transformation, interference of condensates; (5) density matrices — properties, statistical mechanics, subsystems and entanglement, quantum damping; (6) Lie groups — symmetries as groups, Lie algebras, rotations, SO(3), SU(2), Lorentz group SO(1,3), SL(2,C); (7) relativistic quantum physics — Klein–Gordon, antiparticles, spinors and the Dirac equation, relativistic covariance [14].

**What to copy:** the “schedule” mindset — a precise topic list, explicit examinable/non-examinable distinctions, and a progression from formalism to approximations to second quantization and relativity. Even if an online course cannot replicate supervision-style oral exams, it can replicate the **topic checklist** and the **exam-style problem sets**.

---

### 2.4 Oxford (UK): a broad physics degree with a strong quantum core

Oxford’s physics degree is a 3- or 4-year MPhys/BA with A*AA (A* in Physics, Maths, or Further Maths). The department describes a common core in the second year, with quantum physics and thermal physics taught “in some depth”, electromagnetics/optics and mathematical methods extended, a short optional subject towards the end of the year, practicals two days a fortnight in years 2–3, a third-year teaching project, and a large fourth-year MPhys option/project space. The second-year part A exam comprises three written papers on core topics, a short-option paper, an individual presentation, and practical work [6][16].

**What to copy:** the **tutorial** model — small-group, expert-led problem discussion — and the idea that quantum physics is not an isolated course but a core thread through a broad physics degree. For an online product, the closest analogue is short, scaffolded problem clinics after each theory segment, not a passive reading course.

---

### 2.5 India: a long, modular undergraduate-to-M.Sc. ladder

Indian syllabi are especially useful because they make the **prerequisite chain and unit hours** explicit. The surveyed examples run from a B.Sc. Hons advanced-quantum elective to M.Sc. core courses and a 40-lecture NPTEL video course.

#### IIT Madras — PH5840 Quantum Computation and Quantum Information
This senior-undergraduate course assumes basic linear algebra and probability and follows most of Kaye–Laflamme–Mosca with additional Nielsen–Chuang. Its outline has ten parts: (1) introduction, Turing machines, Church–Turing thesis, physics and computation; (2) linear algebra review, Dirac notation, Hilbert space, unitary matrices, tensor products, spectral theorem, Hermitian operators, projectors; (3) quantum mechanics — postulates, pure/entangled states, evolution, composite systems, measurement/Born rule, Heisenberg vs Schrödinger picture, density operator, mixed states, reduced density operator, Schmidt decomposition, EPR/Bell inequality; (4) the circuit model — qubits, Bloch sphere, single- and multi-qubit gates, universal gate sets, Solovay–Kitaev; (5) simple protocols — superdense coding, teleportation, QKD; (6) simple algorithms — Deutsch, Deutsch–Jozsa, Bernstein–Vazirani, Simon; (7) fast algorithms — Shor, discrete log, hidden subgroup problem, Grover, amplitude amplification; (8) quantum complexity — classes and lower/upper bounds; (9) quantum information theory — Shannon and von Neumann entropy, entropic inequalities, channels, Schumacher compression, capacities; (10) quantum error correction — noise, Shor’s code, Steane’s code, stabilizer codes, encoding/decoding, fault tolerance, threshold theorem; plus optional quantum walks, measurement-based computing, and cryptography. Grading is 35% homework/quizzes, 35% project, 30% end-semester [21].

#### IIT Tirupati — PH515L Basics of Quantum Computing
This 3-credit course deliberately bridges theory and hardware: linear algebra for matrix mechanics, quantum mechanics, and Python; qubits, one/two-qubit gates, entanglement, measurement; algorithms, complexity classes, the software landscape, and adiabatic quantum computation; then light–matter interactions for a two-level system, an anharmonic simple harmonic oscillator, and the Jaynes–Cummings Hamiltonian. It covers qubit implementations using cold atoms, molecules, quantum dots, superconducting circuits, trapped ions, photons, and nuclear-spin ensembles through the DiVincenzo criteria, plus state initialisation, tomography, coherence time, gate operations, static-to-flying qubit transfer, efficiency, and fidelity [22].

#### NIT Rourkela — CS3091 Introduction to Quantum Computation
A 3-0-0 theory course with five modules: (I) linear algebra and classical vs quantum computing — vector spaces, matrices, inner products, tensor products, Dirac notation; (II) quantum fundamentals — wave–particle duality, superposition, interference, coherence, decoherence, entanglement, Bell states, postulates; (III) gates and circuits — reversible Toffoli/Fredkin gates, qubit representation, multi-qubit systems, H/Pauli/CNOT/SWAP/phase gates, circuits, no-cloning, Bloch sphere; (IV) algorithms and protocols — Deutsch–Jozsa, Grover, QFT, Shor, BB84, teleportation; (V) QEC and applications — codes, fault-tolerant computation, quantum supremacy, cryptography, optimisation. Essential reading is Nielsen–Chuang and Mermin; supplementary readings include Rieffel–Polak and Preskill’s lecture notes [9].

#### NPTEL Quantum Mechanics I (IIT Madras)
This 40-lecture video course is a full first-course map: motivations; basic principles, probabilities, and probability amplitudes; linear vector spaces and bra–ket vectors; completeness, orthonormality, basis vectors; orthogonal/Hermitian/unitary operators and change of basis; eigenvalues, expectation values, position and momentum representations; measurement and the generalised uncertainty principle; Schrödinger’s equation and plane waves; probability density and current; wavepackets and time evolution; Ehrenfest relations; 1D wells and particle in a box; tunnelling; the linear harmonic oscillator via operators and Hermite polynomials; coherent states and squeezed light; 3D central potentials; orbital angular momentum and spherical harmonics; the hydrogen atom and its additional symmetries; the deuteron and isotropic oscillator; invariance principles and conservation laws; spin and Pauli matrices; addition of angular momentum; spin–orbit coupling; a charged particle in a magnetic field; Schrödinger/Heisenberg/interaction pictures; the density operator for pure/mixed states; and perturbation theory (non-degenerate, degenerate, and time-dependent with the dipole approximation). References include Sakurai, Merzbacher, Shankar, Feynman, Schiff, Landau, and Mathews–Venkatesan [10].

#### NPTEL Quantum Information and Computing (IIT Bombay)
A 40-topic course for physics/engineering students with basic QM and linear algebra. It runs from why quantum computing; the postulates; qubits and the Bloch sphere; basic gates; circuits; no-cloning, teleportation, dense coding; density matrices; projective measurement and POVMs; EPR and Bell inequalities; Deutsch; Deutsch–Jozsa; Simon; Grover (four lectures); the QFT (two); period finding and continued fractions; Shor (two); quantum error-correcting codes; classical information theory (Shannon entropy, von Neumann entropy); classical cryptography and RSA; BB84, B-92, and the Eckart protocol; and practical realisations of a quantum computer (two lectures). References are Nielsen–Chuang, Nakahara–Ohmi, and Mermin [20].

#### University of Delhi — B.Sc. (Hons) Physics, DSE 13 and DSE 18
Delhi University’s B.Sc. Hons curriculum uses a discipline-specific elective (DSE) model. **DSE 13, Advanced Quantum Mechanics I** (4 credits; 3 lecture, 1 tutorial, 0 practical; prerequisite QM I and Mathematical Physics III) has three units: (I) abstract formulation — motivation for linear vector-space formalism, Dirac notation, inner products/norms, Schwarz inequality, bra vectors, orthonormal bases, Hilbert space, completeness, observables as Hermitian operators, eigenvalues/eigenvectors, projection operators, matrix representation, unitary operators/change of basis, postulates, continuous bases, position/momentum representations, degenerate eigenvalues and complete sets of commuting observables, the generalised uncertainty principle; (II) quantum dynamics — unitary time evolution, Schrödinger equation in ket notation, momentum as generator of translation, Hamiltonian as generator of time translation, Schrödinger vs Heisenberg pictures, the simple harmonic oscillator in the Heisenberg picture, the classical limit, and the density-matrix formalism (pure/mixed states, expectation values, time evolution, reduced density matrix for an entangled spin-½ pair); (III) angular momentum — abstract operator approach, commutation relations, ladder operators, matrix representations, eigenvalues/eigenvectors, Pauli matrices, spin-½ and spin-1 operators, general spin states, addition of angular momentum with Clebsch–Gordan coefficients for ½⊗½, ½⊗1, and 1⊗1, identical particles, exchange degeneracy, parity, symmetric/antisymmetric wavefunctions, and the Pauli exclusion principle [17].

**DSE 18, Advanced Quantum Mechanics II** (4 credits; 3 lecture, 1 tutorial, 0 practical; prerequisite QM I and DSE 13) covers (I) stationary approximation methods — second-order non-degenerate perturbation theory, degenerate perturbation theory (spin–orbit coupling, hydrogenic fine structure, weak/strong Zeeman effect), the variational method (harmonic oscillator, helium, excited states); (II) time-dependent methods — the interaction picture, first-order time-dependent perturbation theory, transition probabilities to continua, Fermi’s golden rule, constant/harmonic perturbations, sudden and adiabatic approximations; and (III) scattering — wave-packet description, scattering amplitude, differential/total cross section, Lippmann–Schwinger equations, Green’s-function methods, the Born approximation, S-matrix properties, partial-wave analysis, phase shifts, the optical theorem, and conservation of probability [17]. Essential readings are Griffiths, Shankar, Bransden–Joachain, Sakurai, and Ghatak–Lokanathan; additional readings include Cohen-Tannoudji, Dirac, Merzbacher, Schiff, Greiner, Liboff, Edmonds, and Rose.

#### Banaras Hindu University — M.Sc. Physics, MPC-103 Quantum Mechanics–I
BHU’s M.Sc. course is not an introductory course. It assumes a physics background and begins with **linear vector and representation theory** (bra–ket notation, matrix representation of observables/states, eigenvalues/eigenvectors, change of representation, unitary transformations, coordinate and momentum representations). It then covers **theory of angular momentum** (symmetry, invariance, conservation laws, rotation–angular-momentum relations, commutation rules, matrix representations) and **scattering theory** (differential/total cross sections, partial-wave analysis, Green functions, Born approximation validity and simple applications). Finally it covers **approximation methods**: non-degenerate and degenerate time-independent perturbation theory, normal Zeeman and Stark effects, the variational method (helium and simple cases), WKB, time-dependent perturbation theory, and Fermi’s golden rule. References include Schiff, Sakurai, Bransden–Joachain, Griffiths, Dirac, Mathews–Venkatesan, Shankar, and Ballentine [18].

#### University of Mumbai — M.Sc. Physics, Quantum Mechanics I and II
Mumbai’s M.Sc. QM I introduces the postulates of wave mechanics, the matrix formulation, Dirac notation, and operators for quantum angular momenta. It discusses the 1D Schrödinger equation at length — particle in a box, harmonic oscillator, unbound states, potential wells, the two-particle problem, the radial equation, and the complete hydrogen-atom solution using spherical harmonics and other special functions. QM II focuses on angular momentum of electrons, addition of angular momenta, Clebsch–Gordan coefficients, scattering amplitude, time-independent and time-dependent perturbation theory, the Ritz variational method, and WKB. The programme is explicit about course outcomes: understanding the need for the formalism, the uncertainty principle and Schrödinger equation, Dirac formalism/vector spaces and barrier/well problems, special functions in the hydrogen atom, and boundary-value problems [19].

**What to copy from the Indian ladder:** the explicit “prerequisite → unit hours → learning outcomes → references” structure; the distinction between a **first course** (NPTEL QM I) and an **advanced/approximation course** (DSE 18, BHU MPC-103, M.Sc. QM II); and the integration of **linear algebra, density matrices, angular momentum, and approximation methods** as core rather than optional.

---

### 2.6 Computer-science and engineering programmes: algorithms, systems, and NISQ

**Georgia Tech CS 7400 (Introduction to Quantum Computing)** is an online M.S. CS course organised in three parts. Part A, basics, covers superposition and single qubits (including polarisation, Bloch sphere, measurement, BB84), gates and circuits (X/Y/Z/H, CNOT/Toffoli/Fredkin, SWAP, reversible circuits, quantum adder), linear algebra (Dirac notation, vectors, norms, Pauli gates, tensor products), entanglement (Bell states, EPR/Bell theorem, teleportation, superdense coding), simple algorithms (Deutsch, Deutsch–Jozsa, Bernstein–Vazirani, Grover), and advanced algorithms (Simon, period finding, Shor, QFT basics). Part B, near-term quantum computing, covers errors/metrics/benchmarking, the NISQ model (5–50-qubit machines), qubit mapping/allocation, error mitigation, and QAOA (MaxCut). Part C, fault-tolerant quantum computing, covers QEC challenges, Shor’s bit-flip/phase-flip/9-qubit codes, the Steane code, concatenation, the threshold theorem, surface codes, syndrome extraction cycles, lookup-table decoders, and scalable decoders. Grading: paper reviews 5, knowledge checks 15 (best 10 of 12), problem sets 15, midterm 15, final 45, plus labs; students review five recent papers [23].

**Colorado PHYS 7810 Quantum Error Correction** is a graduate course (prerequisites PHYS 4230 and PHYS 5260 or equivalent) built around themes: codes encode logical qubits redundantly in entangled physical-qubit states; the Knill–Laflamme conditions are necessary and sufficient; the Ising model is a classical parity-check code; surface codes are a leading candidate and exemplify a topological quantum phase; error correction is itself noisy, requiring fault tolerance; LDPC codes are candidates for fault-tolerant computation; a universal gate set must be fault-tolerant; and bosonic codes are an alternative for some hardware, especially superconducting circuits. Assessment is 100% homework, with six assignments and an A-range cutoff of 80%; solutions are posted three days late [24].

**TU Delft’s “Quantum Error Correction and Algorithms”** is a free, instructor-paced, four-week course at 6–8 hours per week. Its stated outcomes include the compilation procedure for running algorithms on real hardware, factoring integers with Shor’s algorithm, fault-tolerant computation via QEC, and identifying promising scalable hardware technologies and recent breakthroughs [25].

**Chalmers MCC155 “Quantum computing”** is a 7.5-credit second-cycle course. It aims at modern algorithms (QFT, phase estimation, Shor, VQE, QAOA), variational quantum algorithms, quantum machine learning, and practical programming on a quantum computer. Content includes elementary gates and formalism, the circuit model, Solovay–Kitaev and Gottesman–Knill, Grover, QEC, QFT/phase estimation, Shor, QML, and a quantum-cloud exercise [26].

**Illinois CS 598 “Quantum Computing: Foundations and Programming”** covers the axioms of quantum information; qubits and entanglement; gates and measurement; teleportation and superdense coding; Simon; the QFT; phase estimation; Shor; Grover and amplitude amplification; and advanced topics in complexity, cryptography, and error correction. It uses three written problem sets and three programming assignments, including Grover under noise and elementary error-detection/correction circuits, and a final. Learning outcomes include deriving correctness/resource requirements for teleportation/superdense coding, proving no-cloning and information-extraction bounds, and using density matrices, reduced states, channels, and elementary codes [27].

**What to copy from the CS/engineering programmes:** a clear three-part structure (basics → near-term → fault-tolerant); explicit attention to **hardware error models, benchmarking, qubit mapping, and error mitigation**, not just unitary circuits; programming assignments with visible tests; and a final that tests theory separately from implementation.

---

## 3. The shared topic spine

Across the institutions, the following topics recur. The table is a design tool: it shows what to include in a “university-aligned” course and which level it belongs to.

| Topic cluster | Introductory | Undergraduate core | Advanced/graduate | Representative sources |
|---|---|---|---|---|
| Experimental basis / motivation | Photoelectric effect, Compton, Bohr, de Broglie, electron diffraction | — | — | [1] |
| States, Hilbert space, Dirac notation | Qubits, Bloch sphere, amplitudes | Vector spaces, inner products, tensor products, operators, Hermiticity, spectral theorem | Density matrices, channels, subsystems, reduced states | [1][2][9][10][17][19][21] |
| Measurement | “One definite outcome”; probabilities | Projective measurement, Born rule, bases, uncertainty | POVMs, generalised measurements, quantum channels, relative entropy | [1][4][9][10][17][21][23] |
| Schrödinger equation / dynamics | Wavefunction, stationary states, 1D wells | Time evolution, Heisenberg vs Schrödinger, perturbation theory | Interaction picture, Fermi’s golden rule, time ordering, path integrals | [1][2][10][14][17][19][21] |
| 1D / 3D bound states | Particle in a box, tunnelling | Wells, barriers, harmonic oscillator, central potentials, hydrogen | Degenerate/variational methods, scattering, fine structure | [1][2][10][17][18][19][21] |
| Angular momentum / spin | Qubit as spin-½ | Commutation relations, ladder operators, Pauli matrices, addition of angular momentum | Spin–orbit, continuous spin, Lie groups, Dirac spinors | [2][10][14][17][19][21] |
| Identical particles / statistics | — | Pauli exclusion, bosons/fermions | Second quantization, Bose–Hubbard, Bogoliubov, density–density correlations | [2][14][17] |
| Entanglement / Bell | Bell states, nonclassical correlations | Entanglement vs classical correlation, Bell inequalities, teleportation, superdense coding | Entanglement in many-body systems, stabilizer states, CFT, random states, quantum gravity | [4][5][9][10][21][23] |
| Quantum gates / circuits | Qubit gates, Bloch sphere, circuits | Universal gates, Solovay–Kitaev, reversible circuits, circuit model | Fault-tolerant gate sets, transpilation, architecture | [4][9][10][21][22][23][26] |
| Algorithms | Deutsch–Jozsa, Grover at a high level | Deutsch, Deutsch–Jozsa, Bernstein–Vazirani, Simon, Grover, QFT, Shor | Phase estimation, Hamiltonian simulation, HHL, complexity, lower bounds | [9][10][21][22][23][26][27] |
| Information theory | — | Shannon/von Neumann entropy, channels, capacities | Quantum relative entropy, mutual information, Schumacher compression, quantum communication complexity | [5][12][20][21] |
| Error correction | — | Repetition codes, Shor/Steane, stabilizer codes | Knill–Laflamme, surface codes, LDPC, fault tolerance, threshold, bosonic codes | [4][9][12][20][21][23][24][25] |
| Hardware / devices | Physical qubits, why they are hard | Superconducting, trapped-ion, photonic, neutral-atom, semiconductor spin | Control/calibration, decoherence, benchmarking, architectures, scaling | [9][22][23][25][45][46] |
| Chemistry / materials | — | Molecular Hamiltonians, fermion-to-qubit mapping, VQE | QPE-based chemistry, quantum simulation, error mitigation, materials | [22][26][27] |
| Foundations / interpretation | — | — | Bell inequalities, no-signaling, interpretations, quantum gravity | [4][5][14][58][59] |

---

## 4. What “level” really changes

A useful way to compare courses is by **the first theorem or construction a student is expected to reproduce**, not by the words “intro/advanced”.

- **Introductory level:** the student can explain a measurement outcome, draw a Bloch sphere, apply a Hadamard/phase gate, and describe entanglement and teleportation conceptually. The maths is vectors, probabilities, and a little matrix algebra. Stanford PHYS 19N is the clearest “trig-only” example [4].
- **Undergraduate core:** the student can solve the Schrödinger equation for common 1D and 3D potentials, use Dirac notation, compute spin/angular-momentum eigenstates, and explain why identical particles require symmetry constraints. MIT 8.04/8.05 and the NPTEL QM I syllabus are the reference points [1][2][10].
- **Major/senior:** the student can work with density matrices, add angular momentum with Clebsch–Gordan coefficients, apply first-order perturbation theory, and design a simple quantum circuit/algorithm. Delhi DSE 13 and IIT Madras PH5840 are good templates [17][21].
- **Advanced/graduate:** the student can derive the Knill–Laflamme conditions, work with stabilizer/surface codes, explain fault tolerance and the threshold, use perturbation theory and scattering theory, and read a research paper. Colorado, Cambridge TP2, and MAS.865J are representative [12][14][24].
- **Research/professional:** the student can read a paper, design an experiment or algorithm, estimate resources, and distinguish a genuine advantage from a demo. Georgia Tech’s paper-review requirement, MIT’s term paper, and Colorado’s homework-only advanced course all push this direction [11][23][24].

---

## 5. Assessment patterns and what they imply for an online course

| Pattern | Example evidence | Implication |
|---|---|---|
| Problem-set-heavy with weekly/biweekly deadlines | MIT 8.06: nine graded sets; MAS.865J: four sets; IIT Madras PH5840: ~10 homeworks; Colorado: six assignments [11][12][21][24] | Use short, frequent problem sets with immediate feedback; make the “test” a separate page from theory so learners must re-enter the material. |
| Midterm + final | MIT 8.06 (1.5h midterm, 3h final); Georgia Tech (midterm 15, final 45) [11][23] | A mixed theory test (short answer, derivation, conceptual) plus a separate practical/programming test. |
| Project / term paper | MIT 8.06 term paper (C or better for CI-M); MAS.865J project paper 40%; IIT Madras project 35% [11][12][21] | A short “research note” or lab report with a stated question, method, result, and limitation. |
| Labs / programming | Georgia Tech labs and programming assignments; IIT Tirupati hardware/DiVincenzo content; Illinois programming assignments [22][23][27] | Simulate circuits, compare with a real/ideal device, and ask for a results table, not just a quiz score. |
| Oral / supervision / presentation | Oxford tutorials and individual presentation; Cambridge supervisions; MAS.865J project presentation [12][16] | A short recorded or live “explain your answer” checkpoint; at minimum, a written “why this is correct” explanation. |
| Exam-only advanced course | Colorado 100% homework, six assignments, A-range 80% [24] | A single large problem set can be the whole assessment; for online, use a proctored-style offline test plus a detailed solution review. |

**Design rule:** every theory page should end with a **“close the loop” test on a separate page** that asks for at least one calculation, one conceptual explanation, and one “what would change if…” question. A pure recall quiz is not enough for a university-aligned course.

---

## 6. Research papers: the reading spine

The following papers are the canonical backbone for the topics above. They are grouped by the course stage where they fit. Full texts vary in access; arXiv links are provided where available. The point is not to make learners read all of these, but to let a well-designed course point to the right paper at the right moment.

| Paper | Why it matters | Where it lands |
|---|---|---|
| Einstein, Podolsky & Rosen, “Can Quantum-Mechanical Description of Physical Reality Be Considered Complete?”, Phys. Rev. 47, 777 (1935) | The EPR argument: completeness, locality, and the reality of distant elements | Entanglement, foundations, Bell [58] |
| Bell, “On the Einstein Podolsky Rosen paradox”, Physics Physique Fizika 1, 195 (1964) | Turns the EPR debate into an experimentally testable inequality | Entanglement, Bell tests, foundations [63] |
| Deutsch, “Quantum theory, the Church–Turing principle and the universal quantum computer”, Proc. R. Soc. A (1985) | The universal quantum computer and the physical Church–Turing thesis | Models of computation, universality [59] |
| Shor, “Polynomial-Time Algorithms for Prime Factorization and Discrete Logarithms on a Quantum Computer” (1994/1997) | Factoring/discrete log in polynomial time; the threat model behind post-quantum cryptography | QFT, period finding, Shor, cryptography [29] |
| Grover, “A fast quantum mechanical algorithm for database search” (1996) | Quadratic unstructured search; amplitude amplification | Search, oracles, interference [30] |
| Steane, “Multiple Particle Interference and Quantum Error Correction” (1996) | Early systematic connection between interference, codes, and correction | QEC, stabilizers [31] |
| Knill & Laflamme, “A Theory of Quantum Error-Correcting Codes” (1996/2000) | Necessary-and-sufficient conditions for perfect recovery | QEC theory, Colorado/Gottesman [36] |
| Gottesman, “Stabilizer Codes and Quantum Error Correction” (1997) | The group-theoretic code framework used by most teaching and much hardware work | QEC, surface codes [37] |
| Calderbank & Shor, “Good Quantum Error-Correcting Codes Exist” (1996/1997) | Classical coding theory meets quantum codes; good QEC codes | QEC, codes [50] |
| DiVincenzo, “The Physical Implementation of Quantum Computation” (2000) | The five/seven criteria for a physical quantum computer; the architecture map | Hardware, qubit requirements [28] |
| Bennett et al., “Teleporting an Unknown Quantum State Via Dual Classical and Einstein-Podolsky-Rosen Channels” (1993) | Quantum teleportation as a protocol, not a “teleportation” of matter | Protocols, entanglement [61] |
| Brassard et al., “Quantum Amplitude Amplification and Estimation” (2000) | Generalises Grover’s amplification | Grover, amplitude amplification [55] |
| Cleve, Ekert, Macchiavello & Mosca, “Quantum Algorithms Revisited” (1998) | Interference as the core resource; algorithms revisited | Algorithm design patterns [56] |
| Harrow, Hassidim & Lloyd, “Quantum Algorithm for Linear Systems of Equations” (2009) | The HHL algorithm; exponential speedup under strong assumptions | Quantum linear algebra, QML/chemistry [54] |
| Peruzzo et al., “A variational eigenvalue solver on a photonic quantum processor” (2014) | Early VQE demonstration; hybrid quantum-classical optimization | VQE, chemistry [34] |
| Fowler, Mariantoni, Martinis & Cleland, “Surface codes: Towards practical large-scale quantum computation” (2012) | The surface code as a practical QEC roadmap | QEC, hardware, fault tolerance [32] |
| Preskill, “Quantum Computing in the NISQ era and beyond” (2018) | The noisy intermediate-scale quantum era and its engineering reality | NISQ, hardware, roadmap [33] |
| Arute et al. (Google), “Quantum supremacy using a programmable superconducting processor” (2019) | A large-scale random-circuit sampling demo; the “supremacy” debate | Quantum advantage, benchmarking [40] |
| Zhong et al., “Quantum computational advantage using photons” (2020) | Photonic Gaussian-boson sampling advantage claim | Quantum advantage, photonics [41] |
| Montanaro, “Quantum algorithms: an overview” (2016) | A readable overview of the algorithm landscape | Algorithms, survey [42] |
| Bauer et al., “Quantum algorithms for quantum chemistry and materials science” (2020) | A review of chemistry/materials algorithms and resource estimates | Chemistry, simulation [43] |
| Reiher et al., “Elucidating reaction mechanisms on quantum computers” (2017) | A concrete molecular-mechanism case study with resource analysis | Chemistry, VQE/QPE [44] |
| Kjaergaard et al., “Superconducting qubits: current state of play” (2020) | Superconducting qubit hardware, coherence, gates, and scaling | Hardware [45] |
| Blais et al., “Quantum information processing with superconducting circuits: a review” (2021) | Circuit-QED architecture, resonators, gates, readout | Hardware/architecture [46] |
| Terhal, “Quantum Error Correction for Quantum Memories” (2015) | A broad review of QEC for memory, including codes and challenges | QEC review [52] |
| Campbell, Terhal & Gottesman, “Roads towards fault-tolerant universal quantum computation” (2017) | A roadmap of fault-tolerance strategies and universality | Fault tolerance, universality [53] |

**Reading note:** some links are to preprints whose journal versions may differ in pagination or minor content. Cite the journal version in formal work; use the preprint for accessibility. The list is deliberately selective: it covers foundations, algorithms, QEC, hardware, and applications, not every paper on every topic.

---

## 7. What this means for the course set

A university-aligned Cute Qubit library should not be one giant “quantum” course. It should be a **small ladder with a shared spine**:

1. **Foundations (beginner):** qubits, measurement, superposition, phase, interference, entanglement, no-cloning. Existing `foundations` and `gates-circuits` fit here.
2. **University quantum mechanics (intermediate):** the MIT/NPTEL/DU/Mumbai core — experimental basis, Schrödinger equation, 1D/3D bound states, oscillator, angular momentum/spin, hydrogen, identical particles, and an introduction to approximation methods. This is the biggest missing course and should be built first.
3. **Quantum information science (advanced):** density matrices, measurement/POVMs, Bell inequalities, gates/universality, teleportation/superdense coding/QKD, Deutsch–Jozsa/Simon/Grover/QFT/Shor, information theory, and an overview of QEC. NITRKL CS3091, IIT Madras PH5840, and Stanford PHYS 19N/472 are the reference points [4][9][12][21][23].
4. **Quantum algorithms and research (advanced):** algorithm design patterns, phase estimation, Hamiltonian simulation, HHL, VQE/QAOA/QML, quantum advantage, and resource estimation. Chalmers, Illinois, TU Delft, and Georgia Tech Part B/C are the reference points [23][25][26][27].
5. **Quantum error correction (advanced):** noise models, repetition codes, stabilizers, Shor/Steane, surface codes, LDPC, threshold/fault tolerance, bosonic codes. Colorado, MAS.865J, and Georgia Tech Part C are the reference points [12][23][24].
6. **Hardware and labs (advanced):** qubit requirements, architectures, decoherence, calibration, benchmarking, and a design/debugging project. DiVincenzo, the superconducting reviews, and TU Delft’s hardware outcomes are the reference points [25][28][45][46].

Each course should have, for every lesson:
- a **theory page** with a concrete analogy, a worked example, a “why it matters” note, and common misconceptions;
- a **separate test page** with at least one calculation, one conceptual question, and one “what would change if…” question;
- a **study pack** with a printable theory sheet, a formula/definition sheet, flashcards, a worksheet with space to work, and a downloadable test paper plus a separate answer-key page;
- a **lab/simulator connection** where possible (Bloch sphere, circuit lab, noise simulator, entanglement playground).

### Proposed first batch

Given the current catalog (6 courses / 29 lessons), the highest-value first batch is:

- **University Quantum Mechanics** (intermediate; prerequisite Foundations): 8 lessons — experimental basis; Schrödinger equation and wave mechanics; 1D bound states and tunnelling; harmonic oscillator and zero-point energy; 3D central potentials and hydrogen; angular momentum, spin, and addition; identical particles and Pauli; measurement, uncertainty, and interpretations.
- **Quantum Information Science** (advanced; prerequisite University Quantum Mechanics + Gates): 8 lessons — density matrices and mixed states; measurement, projective measurements, and POVMs; entanglement, Bell states, and Bell inequalities; gates, circuits, and universality; teleportation, superdense coding, and QKD; Deutsch–Jozsa, Simon, and Grover; QFT, phase estimation, and Shor; information theory, no-cloning/no-signaling, and the limits of quantum information.
- **Quantum Error Correction** (advanced; prerequisite Quantum Information Science): 6 lessons — error models and fault-tolerant goals; repetition codes and syndrome measurement; the stabilizer formalism; Shor and Steane codes; surface codes, decoders, and the threshold; fault tolerance, universal gate sets, and bosonic codes.
- **Quantum Algorithms Research** (advanced; prerequisite Quantum Information Science): 6 lessons — oracles, interference, and algorithm design; phase estimation; Hamiltonian simulation; HHL and quantum linear algebra; VQE, QAOA, and variational algorithms; quantum advantage, benchmarking, and resource estimation.

That is 28 new lessons, with a separate test and a downloadable study pack for each. It covers the two largest gaps in the current catalog: a full university quantum-mechanics sequence and a rigorous quantum-information/QEC layer.

---

## 8. Limitations, verification, and next passes

- **This is a survey, not a complete census.** It uses public syllabi, course handouts, and catalogue pages that were fetched for this brief. It does not claim to include every college, state university, or professional programme. “Local” is represented by Indian state-level/NIT/IIT/DU/BHU/Mumbai examples, not by every local institution.
- **Syllabi change.** Terms, credit structures, and exam formats vary by year. The document records what the fetched pages said; a production catalog should carry an “as of” date and a review cadence.
- **Access varies.** Some course pages are PDFs, some are dynamic bulletin pages, and some papers are paywalled. The research brief prefers primary syllabi and arXiv preprints, with journal versions where known.
- **The next research pass** should add: (a) more non-Western and community-college/technical-college examples; (b) explicit lab/kit curricula; (c) teacher-training and pedagogical literature; (d) a formal prerequisite graph with credit hours; and (e) a paper-by-paper annotation for each course module.
- **Product verification:** the app should add automated tests that (i) every lesson has a theory body and an exercise, (ii) every lesson in the new advanced courses has a server-owned quiz, (iii) the theory and test are separate routes/pages, and (iv) every study-pack download contains the lesson title, the test questions, and a clearly separated answer key.

---

## 9. Source ledger

The sources below are the fetched evidence behind this brief. IDs match the citation ledger; the generated block is authoritative. Preprints are used for access; formal citations should use the journal version where available.

## Sources

[1] https://ocw.mit.edu/courses/8-04-quantum-physics-i-spring-2013/pages/syllabus
[2] https://ocw.mit.edu/courses/8-05-quantum-physics-ii-fall-2013/pages/syllabus
[4] https://bulletin.stanford.edu/courses/2273291
[5] https://bulletin.stanford.edu/courses/2254411
[6] https://www.ox.ac.uk/admissions/undergraduate/courses/course-listing/physics
[7] https://www.maths.cam.ac.uk/undergrad/files/schedules.pdf
[9] https://www.nitrkl.ac.in/Academic/Syllabus/?id=181&sid=19260
[10] https://archive.nptel.ac.in/content/syllabus_pdf/115106066.pdf
[11] https://ocw.mit.edu/courses/8-06-quantum-physics-iii-spring-2018/pages/syllabus
[12] https://ocw.mit.edu/courses/mas-865j-quantum-information-science-spring-2006/pages/syllabus
[14] http://www.tcm.phy.cam.ac.uk/~rjs269/TP2/TP2.pdf
[15] https://www.phy.cam.ac.uk/study/undergraduate/undergraduate-courses
[16] https://www.physics.ox.ac.uk/undergraduates/ba-honours-physics/second-year
[17] https://www.dr.du.ac.in/sites/default/files/2026-07/Phy%20Hons_Sem%20VII_VIII%20Syllabus.pdf
[18] https://www.bhu.ac.in/Content/Syllabus/Syllabus_3319420210914061009.pdf
[19] https://mu.ac.in/old/wp-content/uploads/2023/09/6.4-N-M.Sc.-Physics-Sem.I-II.pdf
[20] https://archive.nptel.ac.in/content/syllabus_pdf/115101092.pdf
[21] https://www.ee.iitm.ac.in/~pradeep/teaching/outline-ph5840.pdf
[22] https://files.iittp.ac.in/pdfs/syllabus/2022_NewCourses/PH/PH515L.pdf
[23] https://omscs.gatech.edu/sites/default/files/documents/Syllabi/CS%207400%202025-1.pdf
[24] https://www.alucasphys.com/p7810f2026/p7810f2026_syllabus.pdf
[25] https://learningforlife.tudelft.nl/quantum-error-correction-and-algorithms
[26] https://www.chalmers.se/en/education/your-studies/find-course-and-programme-syllabi/course-syllabus/MCC155
[27] https://courses.grainger.illinois.edu/CS598QC2/fa2026/CS_598_Quantum_Computing_Fall_2026_Syllabus.pdf
[28] https://arxiv.org/abs/quant-ph/0002077
[29] https://arxiv.org/abs/quant-ph/9508027
[30] https://arxiv.org/abs/quant-ph/9605043
[31] https://arxiv.org/abs/quant-ph/9601029
[32] https://arxiv.org/abs/1208.0928
[33] https://arxiv.org/abs/1801.00862
[34] https://arxiv.org/abs/1304.3061
[36] https://arxiv.org/abs/quant-ph/9604034
[37] https://arxiv.org/abs/quant-ph/9705052
[40] https://arxiv.org/abs/1910.11331
[41] https://arxiv.org/abs/2012.04613
[42] https://arxiv.org/abs/1601.06343
[43] https://arxiv.org/abs/2001.03622
[44] https://arxiv.org/abs/1702.01438
[45] https://arxiv.org/abs/2003.10648
[46] https://arxiv.org/abs/2005.14119
[50] https://arxiv.org/abs/quant-ph/9608006
[52] https://arxiv.org/abs/1302.3428
[53] https://arxiv.org/abs/1612.07330
[54] https://arxiv.org/abs/0811.3171
[55] https://arxiv.org/abs/quant-ph/0005055
[56] https://arxiv.org/abs/quant-ph/9708016
[58] https://journals.aps.org/pr/abstract/10.1103/PhysRev.47.777
[59] https://royalsocietypublishing.org/doi/10.1098/rspa.1985.0070
[61] https://journals.aps.org/prl/abstract/10.1103/PhysRevLett.70.1895
[63] https://journals.aps.org/ppf/abstract/10.1103/PhysicsPhysiqueFizika.1.195
