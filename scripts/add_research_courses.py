import json
from pathlib import Path

ROOT = Path("C:/Users/pgyan/Documents/Cute_Qubit")
CUR = ROOT / "server/curriculum.json"


def lesson(lesson_id, title, summary, body, exercise, lab_id, xp):
    return {
        "id": lesson_id,
        "title": title,
        "summary": summary,
        "body": body,
        "exercise": exercise,
        "labId": lab_id,
        "xp": xp,
        "orderIndex": None,
    }


def module(module_id, title, description, lessons):
    return {"id": module_id, "title": title, "description": description, "lessons": lessons}


def course(course_id, slug, title, description, level, topic, icon, tint, xp_reward, modules, prereqs=None):
    return {
        "id": course_id,
        "slug": slug,
        "title": title,
        "description": description,
        "level": level,
        "topic": topic,
        "icon": icon,
        "tint": tint,
        "xpReward": xp_reward,
        "modules": modules,
        "prerequisiteCourseIds": prereqs or [],
    }


# ---------------------------------------------------------------------------
# 1. University Quantum Mechanics
# ---------------------------------------------------------------------------

uqm = course(
    "university-quantum-mechanics",
    "university-quantum-mechanics",
    "University Quantum Mechanics",
    "The standard university ladder: the experimental basis, the Schrödinger equation, 1D and 3D bound states, the harmonic oscillator, angular momentum and spin, hydrogen, identical particles, and the measurement/uncertainty problem.",
    "intermediate",
    "University quantum mechanics",
    "⚛️",
    "sky",
    340,
    [
        module(
            "uqm-1",
            "The experimental basis and the Schrödinger equation",
            "Why classical physics broke, and how the wave function describes probabilities.",
            [
                lesson(
                    "uqm-1-1",
                    "From black bodies to matter waves",
                    "The experimental cracks in classical physics: blackbody radiation, the photoelectric effect, Compton scattering, Bohr, and de Broglie.",
                    """Analogy: a classical wave is like a ripple spreading across a pond; a photon is more like a packet of energy that arrives in one lump, yet still interferes like a wave when two paths overlap. Quantum mechanics began not with a single “aha” but with a series of experiments that classical physics could not explain.

Blackbody radiation: a hot oven should radiate an infinite amount of energy at short wavelengths if classical equipartition were applied. Planck fixed this by assuming energy is exchanged in quanta, E = hν. The photoelectric effect added another clue: light below a threshold frequency ejects no electrons no matter how intense it is, while a brighter beam of the right frequency ejects more electrons. Einstein explained this with light quanta (photons) of energy hν. Compton scattering then showed that photons carry momentum, p = hν/c, and behave like particles in collisions.

The Bohr atom put quantization in the atom itself: electron orbits with quantized angular momentum produce discrete hydrogen lines, but the model was a scaffold, not a full theory. de Broglie completed the shift by giving matter a wavelength, λ = h/p. Electron diffraction then showed that electrons, like light, can produce interference patterns. The lesson is wave–particle duality: the experimental context decides whether wave-like or particle-like language is the better description, and complementarity is not a loophole but a feature.

Worked example: a photon of wavelength 500 nm has energy E = hc/λ ≈ 2.5 eV. That is the right scale for visible-light photons and for the work functions of many metals, which is why the photoelectric effect is such a sharp threshold experiment.

Common mistake: “quantum” is not a synonym for “tiny”. The quantum of action h sets a scale; when that scale is negligible compared with the action in a problem, classical physics works very well. What matters is whether hν, ħ, or action is a significant player.""",
                    "Explain, in one paragraph, why the photoelectric effect cannot be explained by treating light as a classical wave whose intensity is the only variable.",
                    "bloch",
                    30,
                ),
                lesson(
                    "uqm-1-2",
                    "Schrödinger's equation and the wave function",
                    "The wave function is a probability amplitude; the Schrödinger equation tells you how it evolves and what stationary states look like.",
                    """Analogy: the wave function is like a score for a musical instrument. The score is not the sound itself, and it can have phases and cancellations; the measurable “sound” is the probability density |ψ|², and the evolution of the score is governed by the Schrödinger equation.

The time-independent Schrödinger equation is Ĥψ = Eψ, where Ĥ is the Hamiltonian (kinetic plus potential energy) and E is an energy eigenvalue. For a particle in one dimension, −(ħ²/2m)ψ″ + V(x)ψ = Eψ. Normalizing ψ requires ∫|ψ|² dx = 1, so |ψ|² is a probability density. Boundary conditions (ψ → 0 at infinity for bound states, or continuity and derivative jumps at step potentials) select the allowed solutions. Stationary states are eigenfunctions of Ĥ with definite energy; a general state is a superposition of stationary states and evolves with relative phases.

The time-dependent Schrödinger equation iħ∂ψ/∂t = Ĥψ governs those superpositions. It is linear, so superposition is natural. The uncertainty principle is a statement about the spread of non-commuting observables, not merely a clumsy measurement story. For a minimum-uncertainty Gaussian, ΔxΔp = ħ/2; for a wide packet, Δp is smaller.

Worked example: for a particle in an infinite square well of width L, the stationary states are ψ_n(x) = sqrt(2/L) sin(nπx/L) with E_n = n²π²ħ²/(2mL²). The ground state already has nonzero energy, the zero-point energy.

Common mistake: ψ itself is not directly observable; |ψ|² is. The overall phase of ψ has no physical effect, but relative phases between components do, because they control interference.""",
                    "For an infinite square well of width L, write the ground-state wave function and energy, and explain in one sentence why the ground-state energy is not zero.",
                    "circuit",
                    35,
                ),
            ],
        ),
        module(
            "uqm-2",
            "One-dimensional bound states and tunnelling",
            "Confinement turns waves into standing waves; finite barriers let amplitude leak through.",
            [
                lesson(
                    "uqm-2-1",
                    "Wells, barriers, and the particle in a box",
                    "Bound states are standing waves; confinement quantizes energy, and a finite barrier changes the spectrum.",
                    """Analogy: a guitar string fixed at both ends can only vibrate in certain modes. The allowed wavelengths are set by the boundary conditions, and each mode is a standing wave with a definite energy.

For an infinite square well, the wavefunction must vanish at the walls. The solutions are sine waves with n half-wavelengths fitting in L, giving E_n ∝ n². The particle cannot have zero kinetic energy because a zero-momentum state would have infinite spatial extent, violating confinement. For a finite well, the wavefunction decays exponentially inside the classically forbidden region, and the bound states lie below the well top. A barrier of height V0 and width a gives a transmission probability that falls roughly exponentially with a√(2m(V0−E)) for E < V0; reflection is not total in general.

Tunnelling is not “sneaking through” in a classical trajectory sense. The wavefunction has amplitude in the barrier, and that amplitude can reappear on the other side. The effect is exponentially sensitive to width and height, which is why it matters for scanning tunnelling microscopy, tunnel diodes, and nuclear fusion, and why heavy particles tunnel far less than light ones.

Worked example: for an electron in a 1 nm infinite well, E_1 = π²ħ²/(2mL²) ≈ 0.38 eV. This is a useful scale: much larger than room-temperature thermal energy for many nanodevices, but small enough to be reachable optically or electrically in careful systems.

Common mistake: “the particle is only in one place” is wrong for a stationary state. The state is a standing wave; |ψ|² gives a probability distribution, and measurements at different positions follow that distribution.""",
                    "Explain why the infinite-square-well ground-state energy is nonzero, and sketch how a finite well changes the lowest few levels.",
                    "bloch",
                    30,
                ),
                lesson(
                    "uqm-2-2",
                    "Tunnelling, zero-point energy, and the harmonic oscillator",
                    "Quantum systems can penetrate barriers they classically cannot cross; the harmonic oscillator has a lowest energy and equally spaced levels.",
                    """Analogy: a ball rolling toward a hill may not have enough energy to go over it, but a quantum particle can sometimes appear on the other side because its wavefunction decays inside the hill rather than stopping abruptly. The tunnel is a probability amplitude, not a classical path.

Tunnelling probability depends strongly on mass, barrier height, and width. For a rectangular barrier, the transmission is suppressed exponentially when E < V0. Alpha decay, scanning tunnelling microscopy, and tunnel junctions are practical consequences. In molecular and solid-state systems, tunnelling can be faster than thermal activation at low temperature.

The quantum harmonic oscillator has energy levels E_n = ħω(n + 1/2), n = 0,1,2,…. The zero-point energy ħω/2 is the minimum allowed energy; it follows from the uncertainty principle. The ladder operators a† and a raise and lower the energy, and the ground state is annihilated by a. Coherent states are superpositions of oscillator levels that behave most classically, like a oscillating electron; squeezed states redistribute uncertainty between position and momentum.

Worked example: for an oscillator with ω = 2π × 10^14 Hz, ħω ≈ 0.41 eV. The spacing is set by the oscillator frequency, not by the amplitude of motion.

Common mistake: the zero-point energy is not a particle “jiggling” with a well-defined classical trajectory. It is the lowest eigenvalue of the Hamiltonian; the particle does not have a definite position and momentum at the same time.""",
                    "Explain why the ground state of a quantum harmonic oscillator has energy ħω/2 rather than zero, using the uncertainty principle.",
                    "circuit",
                    35,
                ),
            ],
        ),
        module(
            "uqm-3",
            "Three dimensions, angular momentum, and the hydrogen atom",
            "Central potentials separate into radial and angular parts; hydrogen is the solved 3D atom.",
            [
                lesson(
                    "uqm-3-1",
                    "Central potentials, the radial equation, and hydrogen",
                    "For a central potential, angular momentum separates; hydrogen is the solved 3D atom with spherical harmonics and Laguerre polynomials.",
                    """Analogy: a planet orbiting the Sun is a classical trajectory, but an electron in a hydrogen atom is more like a standing wave wrapped around the nucleus. The radial equation describes how the wave grows and shrinks with distance; the angular part describes the shape of the cloud.

For a central potential V(r), the Schrödinger equation separates in spherical coordinates: ψ(r,θ,φ) = R(r)Y_lm(θ,φ). The angular part is governed by spherical harmonics and the eigenvalue L² = ħ²l(l+1), with m = −l,…,l. The radial equation contains an effective centrifugal term l(l+1)ħ²/(2mr²). Boundary conditions and the requirement of normalizability restrict the energy to a discrete spectrum. For hydrogen, E_n = −13.6 eV/n². The quantum numbers are n (principal), l (orbital), and m (projection). The radial wavefunction includes Laguerre polynomials and has n−l−1 nodes.

The ground state has n=1, l=0, m=0 and a Bohr radius a_0 = 4πε₀ħ²/(me²) ≈ 0.053 nm. The first excited state n=2 is −3.4 eV, with l=0 and l=1 degeneracies in the pure Coulomb problem. Real atoms split these levels through spin–orbit coupling, fine structure, and the Lamb shift.

Worked example: the hydrogen ground-state energy is −13.6 eV, so the ionization energy is +13.6 eV. The most probable radius for the 1s state is a_0, while the expectation value ⟨r⟩ is 1.5a_0.

Common mistake: the electron does not follow a planetary orbit. The orbital is a probability distribution; “orbital” refers to the wavefunction, not a little ball on a path.""",
                    "Write the hydrogen energy formula, identify the ground-state and first-excited-state energies, and explain what the quantum number l controls.",
                    "circuit",
                    35,
                ),
                lesson(
                    "uqm-3-2",
                    "Angular momentum, spin, and addition",
                    "Angular momentum is quantized; spin is intrinsic; adding angular momenta uses Clebsch–Gordan coefficients and yields multiplets.",
                    """Analogy: a classical spinning top has angular momentum and a preferred axis; quantum angular momentum is more like a set of allowed “settings” with no continuous classical axis. The components L_x, L_y, L_z do not all commute, so they cannot all have sharp values at once.

The commutation relations [L_i, L_j] = iħε_ijk L_k imply that L² and one component, usually L_z, can be simultaneously sharp. The eigenvalues are L² = ħ²l(l+1) and L_z = mħ, with l = 0,1,2,… and m = −l,…,l. Ladder operators L± raise and lower m. For spin, the same algebra appears with spin quantum number s = 1/2 for electrons, and the spin operators are proportional to the Pauli matrices. Spin is intrinsic: it is not rotation of a small ball, and it exists for point-like particles.

Adding angular momenta uses tensor products and Clebsch–Gordan coefficients. Two spin-½ particles combine into a triplet (S=1) and a singlet (S=0). The singlet is the antisymmetric spin state (|↑↓⟩ − |↓↑⟩)/√2; the triplet states are symmetric. These combinations are essential for the Pauli exclusion principle and for quantum information.

Worked example: for two spin-½ particles, the total spin can be 1 or 0. The z-component of the triplet with m_S=0 is (|↑↓⟩ + |↓↑⟩)/√2, whereas the singlet is the minus combination. The two states have the same total S_z=0 but different S².

Common mistake: “m” is a projection, not the total angular momentum. The magnitude is √(l(l+1))ħ, which is larger than the maximum projection lħ. That difference is a purely quantum feature.""",
                    "Add two spin-½ particles and explain why the singlet is antisymmetric while the triplet is symmetric under particle exchange.",
                    "bloch",
                    35,
                ),
            ],
        ),
        module(
            "uqm-4",
            "Identical particles and measurement",
            "Indistinguishability changes the allowed states; measurement and uncertainty close the story.",
            [
                lesson(
                    "uqm-4-1",
                    "Identical particles, Pauli exclusion, and exchange",
                    "Identical particles are indistinguishable; wavefunctions must be symmetric (bosons) or antisymmetric (fermions), leading to Pauli exclusion and exchange effects.",
                    """Analogy: if two identical dancers swap places, there is no new event. For identical particles, the many-body state must either stay the same (bosons) or change sign (fermions) when the particles are exchanged. The sign is not a bookkeeping trick; it determines which states are allowed.

For N identical particles, the wavefunction must be symmetric under exchange for bosons and antisymmetric for fermions. If two fermions occupy the same single-particle state, the antisymmetric wavefunction vanishes: that is the Pauli exclusion principle. Electrons are fermions, so atomic shells fill with at most two electrons (opposite spins) per spatial orbital. This explains the periodic table, shell structure, and much of chemistry. Bosons, such as photons, can occupy the same state and can form Bose–Einstein condensates.

Exchange is not a classical force. The antisymmetrization changes the energy and correlation structure even when the particles are far apart in a first approximation. In quantum information, the no-cloning theorem is related to the fact that an unknown quantum state cannot be copied; fermionic antisymmetry and bosonic symmetry are deeper constraints on indistinguishable particles.

Worked example: two spin-½ electrons in the same spatial orbital must have opposite spins, giving the antisymmetric spin singlet. If they had parallel spins, the spatial part would have to be antisymmetric, which changes the allowed orbital and energy.

Common mistake: Pauli exclusion is often described as a “repulsive force”. It is a symmetry/statistics constraint, but it produces effective pressure and shell structure that can look force-like.""",
                    "Explain why two electrons cannot occupy the same quantum state, and connect that rule to the structure of the periodic table.",
                    None,
                    35,
                ),
                lesson(
                    "uqm-4-2",
                    "Measurement, uncertainty, and the interpretation problem",
                    "Measurement selects outcomes; uncertainty is more than ignorance; interpretations disagree about what the formalism describes.",
                    """Analogy: a classical photograph records a definite state that already existed; in the standard quantum story, measurement is an interaction that selects one outcome and updates the state. The probabilities are not just ignorance about a pre-existing value, at least not in the standard formalism.

The uncertainty principle ΔxΔp ≥ ħ/2 follows from the non-commutation of position and momentum. It is not simply “the measurement disturbed the particle”; it is a property of state preparation. Non-commuting observables are complementary: a state sharp in position is broad in momentum. Measurement in different bases reveals different information, and the order of measurements can matter.

The measurement problem is interpretive. Copenhagen-style accounts treat the formalism as predictive and avoid asking what happens between measurements; many-worlds treats the wavefunction as real and branches; pilot-wave theories add hidden variables; QBism emphasizes the agent's experience. Decoherence explains why interference becomes hard to see for macroscopic systems, but it does not by itself solve the measurement problem. There is no consensus.

Worked example: a Gaussian wave packet with position uncertainty Δx has momentum uncertainty Δp ≥ ħ/(2Δx). Making the packet narrower in space necessarily broadens it in momentum.

Common mistake: “the observer creates reality” is too strong. Measurement is a physical interaction, and interpretations differ about what is real. The safest statement is that the formalism predicts probabilities and updates them, and that the ontology is still debated.""",
                    "State the uncertainty relation, explain why it is not merely a measurement-disturbance effect, and describe one interpretation of measurement in one sentence.",
                    None,
                    35,
                ),
            ],
        ),
    ],
    ["foundations"],
)

# ---------------------------------------------------------------------------
# 2. Quantum Information Science
# ---------------------------------------------------------------------------

qis = course(
    "quantum-information-science",
    "quantum-information-science",
    "Quantum Information Science",
    "Senior-undergraduate/graduate QIS: density matrices, measurement and POVMs, entanglement and Bell inequalities, gates and universality, teleportation/superdense coding/QKD, core algorithms, information theory, and the limits of quantum information.",
    "advanced",
    "Quantum information science",
    "🛰️",
    "lavender",
    440,
    [
        module(
            "qis-1",
            "States, measurement, and mixed descriptions",
            "From pure states to density matrices and the operational meaning of measurement.",
            [
                lesson(
                    "qis-1-1",
                    "Density matrices, pure and mixed states",
                    "A pure state is a coherent recipe; a mixed state is a classical ensemble. The density matrix unifies both and handles subsystems.",
                    """Analogy: a pure state is one exact recipe; a mixed state is a bag of recipes with known probabilities. If you only measure one observable, the two can look identical. They differ in interference, entanglement, and how the state responds to coherent operations.

For a pure state |ψ⟩, ρ = |ψ⟩⟨ψ|, with ρ² = ρ and Trρ = 1. For a mixture, ρ = Σ p_i |ψ_i⟩⟨ψ_i|, with p_i ≥ 0, Σp_i = 1. A mixed state need not be a classical ignorance state in any hidden-variable sense, but operationally it is the object that predicts measurement statistics: Tr(ρO) for an observable O. The von Neumann entropy S = −Tr(ρ log₂ρ) is zero for pure states and maximal for the maximally mixed state. Partial traces give the density matrix of a subsystem of an entangled state; a mixed reduced state does not imply the whole state is mixed.

Worked example: the state |+⟩ = (|0⟩+|1⟩)/√2 has ρ = ½[[1,1],[1,1]], while the equal classical mixture of |0⟩ and |1⟩ has ρ = ½I. Both give 50/50 outcomes in the Z basis, but only |+⟩ gives 100% in the X basis.

Common mistake: “mixed” does not always mean “unknown”. A mixture can be a description of entanglement, noise, or classical ignorance. The density matrix is the operational summary; the interpretation of the mixture is a separate question.""",
                    "Distinguish a pure state from an equal classical mixture using the X-basis measurement, and explain why the density matrix is enough to predict both.",
                    "circuit",
                    35,
                ),
                lesson(
                    "qis-1-2",
                    "Projective measurement, POVMs, and what a measurement is",
                    "Projective measurements are sharp questions; POVMs are more general positive-operator measurements. Both update the state and produce outcomes.",
                    """Analogy: a projective measurement is a sharp yes/no question about a basis. A POVM is a more flexible set of fuzzy questions; each outcome has a positive operator, and the operators sum to the identity. A POVM can extract information that a projective measurement in the computational basis cannot.

A projective measurement in basis {|i⟩} has projectors P_i = |i⟩⟨i|. The probability of outcome i is ⟨ψ|P_i|ψ⟩, and the post-measurement state is P_i|ψ⟩/‖P_i|ψ⟩‖. A general POVM has effects E_m ≥ 0 with Σ_m E_m = I; the outcome probability is Tr(ρE_m). A measurement is not passive: it back-acts on the state. Repeated or weak measurements can extract partial information, and the choice of measurement affects what can be learned later.

The no-cloning theorem says an unknown quantum state cannot be copied perfectly. This is not a technical limitation; it follows from linearity and the requirement that cloning be unitary. Measurement and cloning are related: a cloning machine would let you distinguish non-orthogonal states by copying and measuring many copies, which is impossible.

Worked example: measuring |+⟩ in the Z basis gives 0 and 1 with equal probability, and the state collapses to |0⟩ or |1⟩. Measuring in the X basis instead gives |+⟩ or |−⟩ with certainty. The same state, different questions, different information.

Common mistake: “measurement just reveals a value that was already there” fails for non-commuting observables. The measurement choice defines the question, and the outcome statistics are governed by the state and the measurement operators.""",
                    "Explain the difference between a projective measurement and a POVM, and give one reason why a POVM can be useful.",
                    "circuit",
                    40,
                ),
            ],
        ),
        module(
            "qis-2",
            "Entanglement and nonclassical correlations",
            "Bell states, Bell inequalities, and the protocols that make entanglement useful.",
            [
                lesson(
                    "qis-2-1",
                    "Entanglement, Bell states, and Bell inequalities",
                    "Entanglement is nonclassical correlation. Bell inequalities test whether local hidden-variable models can reproduce the statistics.",
                    """Analogy: two magical coins always land on the same side when flipped, but neither coin carries a prewritten answer; the correlations are stronger than any local “it was decided in advance” model can produce. Bell's theorem makes that statement quantitative.

A pure two-qubit state is entangled if it cannot be written as |ψ⟩ = |a⟩|b⟩. The Bell state (|00⟩+|11⟩)/√2 is maximally entangled: measuring one qubit in the computational basis gives 0/1 with 50/50 probability, and the other qubit is immediately correlated in the same basis. But individual outcomes are random; no signal is sent. Bell inequalities, such as CHSH, bound the correlations of local hidden-variable models. Quantum mechanics can exceed the classical bound, and experiments confirm this while closing loopholes. Tsirelson's bound gives the maximum quantum value.

Entanglement is a resource: teleportation, superdense coding, QKD, and some computing models need it. Entanglement measures (concurrence, entanglement entropy) quantify it for pure states; mixed-state entanglement is richer. The no-signaling theorem ensures that local measurements alone cannot transmit information.

Worked example: for (|00⟩+|11⟩)/√2, the correlations ⟨σ_z⊗σ_z⟩ = 1 and ⟨σ_x⊗σ_x⟩ = 1. A CHSH combination can reach 2√2, above the classical bound of 2.

Common mistake: “entanglement means faster-than-light communication”. It does not. The correlations are nonlocal only when the two measurement results are brought together classically.""",
                    "Compute the ⟨σ_z⊗σ_z⟩ correlation for a Bell state and explain why the correlation does not allow signaling.",
                    "entanglement",
                    40,
                ),
                lesson(
                    "qis-2-2",
                    "Teleportation, superdense coding, and QKD",
                    "Entanglement plus classical communication can move a quantum state or double classical capacity; QKD turns correlations into key material.",
                    """Analogy: teleportation is not moving the object; it is using a shared entangled pair and two classical bits to reconstruct the state at the other end, while the original is destroyed. Superdense coding is the reverse trick: one qubit plus shared entanglement can carry two classical bits.

Teleportation: prepare an entangled pair; Bell-measure the unknown qubit with one half; send two classical bits; apply one of four corrections. The no-cloning theorem ensures the original is not copied. Superdense coding: an entangled pair plus one qubit encodes two classical bits; a Bell measurement recovers them. BB84 QKD: Alice sends qubits in one of two bases; Bob measures in a randomly chosen basis; they sift matching bases and estimate an error rate. An eavesdropper cannot perfectly copy unknown states, so tampering shows up as errors. Security also relies on device assumptions; practical systems face implementation loopholes.

Worked example: teleportation of |ψ⟩ = α|0⟩+β|1⟩ uses a Bell measurement on |ψ⟩ and one half of a Bell pair. The four outcomes correspond to Pauli corrections I, X, Z, or ZX; the classical bits tell Alice's partner which correction to apply.

Common mistake: “teleportation sends information faster than light”. The classical channel is essential; without it, the state at the other end is maximally mixed.""",
                    "Explain why teleportation requires a classical channel, and why superdense coding needs pre-shared entanglement.",
                    "entanglement",
                    45,
                ),
            ],
        ),
        module(
            "qis-3",
            "Gates, circuits, and algorithms",
            "From reversible gates to the algorithm families that make quantum computers useful.",
            [
                lesson(
                    "qis-3-1",
                    "Quantum gates, circuits, and universality",
                    "Gates are reversible unitary operations; a circuit is a recipe. A universal gate set can approximate any unitary.",
                    """Analogy: a gate is a movement of the Bloch sphere; a circuit is a sequence of movements. Reversibility is not a technical detail: it is why quantum evolution is described by unitary matrices, and why measurement and reset are special, non-unitary events.

Single-qubit gates include X, Y, Z, H, S, T, and rotations R_x, R_y, R_z. Two-qubit gates include CNOT, CZ, and SWAP. The Clifford group plus T is universal for quantum computation; Solovay–Kitaev says any unitary can be approximated efficiently to polynomial precision by a short sequence from a finite universal set. Circuits have gate count, depth, and connectivity constraints. Real hardware maps logical qubits to physical qubits and inserts swap/network operations.

A circuit is a sequence of unitaries ending in measurement. Because evolution is reversible, intermediate measurement is optional and changes the state; measurement at the end extracts classical bits. The no-cloning theorem forbids copying arbitrary states, so error correction and state preparation must be designed carefully.

Worked example: H on |0⟩ gives |+⟩; CNOT with control |+⟩ and target |0⟩ gives (|00⟩+|11⟩)/√2. This is the Bell-state preparation circuit.

Common mistake: “quantum gates can be undone by doing the inverse” is true for unitary gates, but not for measurement. Once you measure, the coherent superposition is gone; resetting and reusing the qubit is a separate physical operation.""",
                    "Show that H then CNOT creates a Bell state, and explain what it means for a gate set to be universal.",
                    "circuit",
                    40,
                ),
                lesson(
                    "qis-3-2",
                    "Deutsch–Jozsa, Simon, and Grover",
                    "Three algorithm families reveal different resources: global properties, hidden periods, and amplitude amplification.",
                    """Analogy: a magician offers a black-box function. A quantum computer can query many inputs in superposition, and interference can turn a global property into a measurable pattern. Grover's algorithm is different: it amplifies the amplitude of a marked item, like increasing the brightness of one star in a crowd.

Deutsch–Jozsa decides whether a Boolean function is constant or balanced with one quantum query (in the ideal oracle model), while classical deterministic algorithms may need many queries in the worst case. Simon's algorithm finds a hidden period using a Fourier-like interference pattern and gives a superpolynomial speedup for that hidden-subgroup problem. Grover's unstructured search finds a marked item among N with about √N iterations, a quadratic speedup; amplitude amplification generalises the idea.

The power is not that the quantum computer “reads all answers”. It manipulates amplitudes, and the final measurement returns one outcome. The algorithm must arrange for the desired answer to have high amplitude. Oracle design, query complexity, and the classical baseline matter; a speedup in the oracle model may not translate to a practical speedup.

Worked example: for N=4 marked items, Grover's initial uniform state has amplitude 1/2 on each. One Grover iteration (oracle plus inversion about the average) raises the marked amplitude to near 1; measuring yields the marked item with high probability.

Common mistake: “quantum parallelism” can mislead. The state contains 2^n amplitudes, but you cannot read them all; you get one classical outcome. The algorithm's advantage is in how the amplitudes are arranged, not in parallel reading.""",
                    "Explain why Deutsch–Jozsa needs an oracle that can be queried in superposition, and why Grover's speedup is only quadratic for unstructured search.",
                    "algorithms",
                    45,
                ),
            ],
        ),
        module(
            "qis-4",
            "Fourier methods, Shor, and information",
            "Period finding, phase estimation, and the information-theoretic limits that shape quantum communication.",
            [
                lesson(
                    "qis-4-1",
                    "The QFT, phase estimation, and Shor's algorithm",
                    "The QFT converts period/phase structure into measurable peaks; Shor uses it to factor integers.",
                    """Analogy: a prism splits light into frequencies. The quantum Fourier transform (QFT) is a change of basis that converts phase or period information into a frequency-like pattern of amplitudes. Shor's algorithm is a period-finding machine dressed in number theory.

The QFT on n qubits maps |x⟩ to (1/√(2^n)) Σ_y e^{2πixy/2^n}|y⟩. It can be implemented with O(n²) gates using Hadamard and controlled-phase rotations. Quantum phase estimation estimates the phase φ in U|ψ⟩ = e^{2πiφ}|ψ⟩ by using controlled-U operations and an inverse QFT. For Shor, the subroutine is modular exponentiation a^x mod N, which is periodic in x; the QFT extracts the period, and continued fractions recover it. Classical number theory then computes the factors.

Shor's algorithm threatens RSA and discrete-log cryptography because it solves those problems in polynomial time on a fault-tolerant quantum computer. It does not break all cryptography; symmetric keys and post-quantum schemes have different security assumptions. The practical challenge is the enormous gate/qubit overhead for large integers.

Worked example: the QFT of the uniform superposition |+⟩^n is a delta-like peak at y=0; phase estimation with a known eigenstate can read off the phase to a precision set by the number of ancilla qubits.

Common mistake: “the QFT is the classical FFT applied to 2^n amplitudes”. The QFT acts on a quantum state and can be implemented with polynomial gates for n qubits, but preparing the input and reading the output can dominate. The exponential advantage is in the transformation, not in magically accessing the full amplitude vector.""",
                    "Explain in one paragraph how Shor reduces factoring to period finding, and why the QFT is the extraction step.",
                    "algorithms",
                    45,
                ),
                lesson(
                    "qis-4-2",
                    "Information theory, no-cloning, no-signaling, and the limits of quantum information",
                    "Entropy, channels, and the fundamental limits: what can be copied, sent, and compressed.",
                    """Analogy: quantum information is a fragile currency. Entropy measures how uncertain you are; a channel moves the currency; no-cloning prevents counterfeiting; no-signaling prevents instant transfers.

Shannon entropy H(X) = −Σ p log p measures classical uncertainty. Von Neumann entropy S(ρ) = −Tr(ρ log ρ) generalizes it to quantum states; pure states have S=0, maximally mixed qubits have S=1. Mutual information quantifies correlations. Quantum channels are completely positive trace-preserving maps; capacities quantify how much classical or quantum information can be sent. Schumacher compression compresses a pure-state ensemble at its von Neumann entropy.

The no-cloning theorem forbids copying an unknown quantum state. The no-signaling theorem says local operations and classical communication cannot transmit information faster than light; entanglement alone is not a channel. Teleportation consumes entanglement and two classical bits to send one qubit. The Holevo bound limits how much classical information can be extracted from a single quantum state.

These limits are not bugs; they define the design space. Quantum advantage must be understood against these resources, and “quantum communication” means using them carefully.

Worked example: a pure qubit has S=0; the maximally mixed qubit ρ=I/2 has S=1 bit. The Holevo bound for one qubit is at most one bit of accessible classical information.

Common mistake: “quantum information is just classical bits with phases”. The phase and entanglement matter for many protocols; the capacity results are subtle, and a qubit can carry at most one bit of accessible classical information in the Holevo sense.""",
                    "State the no-cloning and no-signaling theorems, and explain why teleportation still needs a classical channel.",
                    "entanglement",
                    45,
                ),
            ],
        ),
    ],
    ["university-quantum-mechanics", "gates-circuits"],
)

# ---------------------------------------------------------------------------
# 3. Quantum Error Correction
# ---------------------------------------------------------------------------

qec = course(
    "quantum-error-correction",
    "quantum-error-correction",
    "Quantum Error Correction",
    "From Pauli noise and repetition codes to stabilizers, Shor/Steane codes, surface codes, decoders, thresholds, fault tolerance, and bosonic codes.",
    "advanced",
    "Quantum error correction",
    "🛡️",
    "peach",
    420,
    [
        module(
            "qec-1",
            "Why quantum error correction is hard",
            "Noise models, the fault-tolerance goal, and the no-cloning constraint that rules out simple copying.",
            [
                lesson(
                    "qec-1-1",
                    "Noise, decoherence, and the fault-tolerance goal",
                    "Quantum states are fragile. Error correction must protect coherent information, not just classical bits.",
                    """Analogy: a quantum state is like a soap bubble. Noise can pop it or distort its shape; error correction is a self-healing lattice that detects distortions and restores the bubble without measuring its delicate contents.

Common noise models include bit-flip errors (X), phase-flip errors (Z), combined Pauli errors (Y), amplitude damping, dephasing, leakage, and correlated noise. A depolarizing channel with probability p applies I, X, Y, or Z with equal probability. Coherent errors are unitary and can interfere; stochastic errors are probabilistic. Fault tolerance means that a computation remains reliable even though the physical components are imperfect, provided the physical error rate is below a threshold and the protocol is designed so errors do not spread.

The goal is to preserve the encoded quantum information while the environment interacts with the physical qubits. Error correction must work for unknown states, so it cannot simply measure and replace the data. It uses redundancy, entanglement, and syndrome information. The overhead can be large; the threshold theorem says that with a good code and fault-tolerant operations, arbitrarily long computations are possible in principle if the physical error rate is low enough.

Worked example: for a depolarizing channel with p = 0.01, the probability of no error is (1−p) ≈ 0.99 for a single qubit; with three qubits and a repetition code, the logical error depends on whether one or more errors occur. The point is that logical error rates fall exponentially with code distance in the ideal model, but only below threshold and with a good decoder.

Common mistake: “more qubits always help”. Overhead can hurt if the code distance is too small, the decoder is poor, or the physical error rate is above threshold. Fault tolerance is a joint property of code, circuit, and hardware.""",
                    "Define a stochastic Pauli error and explain why a quantum error-correcting code must protect unknown superpositions, not just classical bits.",
                    "noise",
                    40,
                ),
                lesson(
                    "qec-1-2",
                    "Repetition codes, syndromes, and the no-cloning constraint",
                    "The simplest quantum code uses redundancy and syndrome measurements; it cannot work by copying an unknown qubit.",
                    """Analogy: three friends each write down the same bit; a majority vote can correct one wrong answer. For quantum states, you cannot copy the unknown state, so the “three friends” must be entangled correlations, not three copies.

The bit-flip repetition code encodes |0⟩ → |000⟩ and |1⟩ → |111⟩. It corrects one X error. Ancilla qubits measure the parity checks ZZ between neighboring qubits; the syndrome tells you whether a bit flip occurred and where, without measuring the data qubits. A phase-flip code does the same in the X basis; the Shor nine-qubit code concatenates both to correct arbitrary single-qubit errors.

The no-cloning theorem is why the simple “copy the qubit three times” picture fails: an unknown state cannot be copied. The repetition code encodes the logical state into a correlated entangled state; the information is in the correlations, not in three identical copies. Syndrome measurements are designed to reveal error information without revealing the encoded quantum information.

Worked example: start with |ψ⟩ = α|0⟩+β|1⟩ and encode to α|000⟩+β|111⟩. If the second qubit suffers an X error, the state becomes α|010⟩+β|101⟩. The parity checks detect an error on qubit 2 and the correction restores the original encoded state.

Common mistake: “measure the three qubits and take the majority” destroys phase information and does not work for arbitrary superpositions. Quantum error correction uses joint parity measurements, not direct data readout.""",
                    "Explain why a repetition code cannot simply copy an unknown qubit, and describe what a syndrome measurement reveals.",
                    "noise",
                    40,
                ),
            ],
        ),
        module(
            "qec-2",
            "Codes and the stabilizer formalism",
            "The mathematical conditions for correctability and the stabilizer codes that make them practical.",
            [
                lesson(
                    "qec-2-1",
                    "The Knill–Laflamme conditions",
                    "A code corrects a set of errors if the code cannot distinguish which error occurred. The Knill–Laflamme conditions make this precise.",
                    """Analogy: a good error-correcting code is like a locked box whose contents the environment cannot infer. The code must make different error processes look identical from the perspective of the logical states.

The Knill–Laflamme conditions: for a code subspace with projector P and error operators E_a, the code is correctable for the set {E_a} if P E_a† E_b P = c_ab P for a matrix c_ab. The constants c_ab depend only on the errors, not on the encoded state. If c_ab is proportional to the identity on the code space, the errors do not reveal which logical state was present. This is necessary and sufficient for perfect recovery (with a suitable recovery operation). The conditions generalize to non-Pauli errors and can be checked with the code's logical operators.

The conditions explain why not every redundant encoding works. They also connect to the code distance: a code that detects t errors can correct floor(t/2) errors in the standard model. Degenerate codes can correct more errors than their distance in some settings, but the general condition remains the right check.

Worked example: for the bit-flip repetition code with error operators I and X_1, X_2, X_3, the conditions hold for one X error: the syndrome distinguishes the error locations, and the logical state is preserved.

Common mistake: “the code has redundancy, so it must correct errors”. The correctability conditions are restrictive; redundancy alone does not guarantee protection against arbitrary noise.""",
                    "State the Knill–Laflamme condition in words and symbols, and explain why it depends only on the code and error set, not the encoded state.",
                    "noise",
                    45,
                ),
                lesson(
                    "qec-2-2",
                    "Stabilizer codes, Shor's code, and Steane's code",
                    "Stabilizer codes describe code spaces as the +1 eigenspace of commuting Pauli operators. Shor and Steane are canonical examples.",
                    """Analogy: a stabilizer is a set of yes/no questions. The code space is the set of states that answer “yes” to all the questions. The generators must commute so that they can be measured simultaneously.

The Pauli group consists of tensor products of I, X, Y, Z. A stabilizer code is specified by an abelian subgroup S of the Pauli group that does not contain −I; the code space is the simultaneous +1 eigenspace. The number of logical qubits is k = n − rank(S). Logical operators commute with S and act nontrivially within the code space. Syndrome measurement measures the generators; errors anticommute with some generators, producing a syndrome that identifies the error class.

Shor's nine-qubit code concatenates a bit-flip repetition code with a phase-flip repetition code, correcting arbitrary single-qubit X, Y, or Z errors. Steane's seven-qubit code is a CSS code based on the classical [7,4,3] Hamming code; it corrects one arbitrary error. CSS codes separate bit-flip and phase-flip corrections. Stabilizer codes are the workhorse of both theory and hardware design.

Worked example: the three-qubit phase-flip code encodes |0⟩ → |+++⟩ and |1⟩ → |−−−⟩ and corrects Z errors using X-parity measurements. The Shor code uses the same idea in both bases.

Common mistake: “the stabilizer generators are the encoded qubits”. They are measurement operators that define the code space; the logical operators are what encode the logical information.""",
                    "Explain how a stabilizer code defines its code space, and why the generators must commute.",
                    "noise",
                    45,
                ),
            ],
        ),
        module(
            "qec-3",
            "Topological codes and fault tolerance",
            "Surface codes, thresholds, and the engineering path to reliable logical qubits.",
            [
                lesson(
                    "qec-3-1",
                    "Surface codes, anyons, and the threshold",
                    "Surface codes use a 2D lattice and local checks; errors create anyon pairs, and matching decodes the error chain.",
                    """Analogy: a surface code is a sheet of qubits with checks on the faces and vertices. A data error creates a pair of defects (anyons) on the lattice. The decoder's job is to pair up the defects along the most likely error chain.

In the toric/surface code, qubits live on edges of a lattice; stabilizer operators are face and vertex operators. The code distance is the smallest logical operator, which scales with the lattice size. A larger distance suppresses logical errors exponentially (below threshold), but increases qubit and time overhead. Syndrome extraction must be done fault-tolerantly, with ancillas and verified operations, because the measurement itself can fail. Decoders use matching, belief propagation, or neural networks; latency is a practical bottleneck.

The threshold theorem says that if the physical error rate is below a threshold, increasing the code size can drive the logical error rate down. The threshold depends on the code, noise model, decoder, and circuit. Experimental work has demonstrated small logical qubits and error suppression, but large-scale fault tolerance requires millions of physical qubits for useful algorithms, depending on the assumptions.

Worked example: on a small surface-code patch, a data error creates two anyon pairs; a matching decoder pairs them along a minimal-weight path. The correction is applied, and the logical state is preserved.

Common mistake: “surface code = no wiring or overhead”. It needs a 2D nearest-neighbor layout, many ancilla qubits, fast syndrome extraction, and a decoder that keeps up with the clock. The threshold is not a universal constant.""",
                    "Explain how anyon pairs encode errors in a surface code and why the decoder must choose a correction quickly.",
                    "noise",
                    45,
                ),
                lesson(
                    "qec-3-2",
                    "Fault tolerance, universal gate sets, and LDPC/bosonic codes",
                    "Fault tolerance is a system property. Universal computation needs more than storage, and alternative codes target different hardware.",
                    """Analogy: fault tolerance is like a chain of reliable dominoes. Each step must be reliable enough that a single failure does not start a cascade faster than the correction can catch up.

Fault-tolerant circuits use verified ancillas, flag qubits, transversal gates where possible, and magic-state distillation for non-Clifford gates. The threshold theorem guarantees scalable computation in principle, but the resource overhead is enormous. Universal quantum computation requires a universal gate set; Clifford gates alone are not universal, and magic states are one route. LDPC codes offer better encoding rates and potentially lower overhead, but decoding is harder. Bosonic codes encode a qubit in a harmonic oscillator (cat, Gottesman–Kitaev–Preskill codes), which can be attractive for superconducting hardware but require different error models and measurements.

Open challenges include making decoders fast enough, reducing overhead, testing fault-tolerant circuits at scale, and connecting software compilers to hardware constraints. A practical fault-tolerance stack spans code design, circuit compilation, control electronics, and calibration.

Worked example: a faulty CNOT can propagate an error from one qubit to another, so a fault-tolerant circuit must ensure that a single physical failure cannot spread to multiple data qubits in a way that exceeds the code distance. Flag qubits and verification are common mitigations.

Common mistake: “error correction is solved by adding a surface code”. Fault tolerance is a joint design problem; the code, the circuit, the decoder, and the hardware must all meet the threshold.""",
                    "Explain why universal quantum computation requires more than a storage code, and name one route to non-Clifford gates.",
                    "noise",
                    45,
                ),
            ],
        ),
    ],
    ["quantum-information-science"],
)

# ---------------------------------------------------------------------------
# 4. Quantum Algorithms Research
# ---------------------------------------------------------------------------

qar = course(
    "quantum-algorithms-research",
    "quantum-algorithms-research",
    "Quantum Algorithms Research",
    "Algorithm design patterns, phase estimation, Hamiltonian simulation, HHL, variational algorithms, quantum advantage, and resource estimation.",
    "advanced",
    "Quantum algorithms research",
    "🧭",
    "butter",
    400,
    [
        module(
            "qar-1",
            "Design patterns and phase estimation",
            "How algorithms are built from oracles, interference, and phase, and how phase estimation becomes a general tool.",
            [
                lesson(
                    "qar-1-1",
                    "Oracles, interference, and amplitude amplification",
                    "An oracle marks solutions; interference amplifies them. Grover is the simplest amplitude-amplification algorithm.",
                    """Analogy: an oracle is a magic marking pen that puts a phase on the correct answer. Interference is a lens that focuses that marked amplitude and scatters the rest. Amplitude amplification is the general version of Grover's rotation.

An oracle is a unitary U_f that encodes a function, often as a phase kickback: U_f|x⟩|y⟩ = |x⟩|y ⊕ f(x)⟩. With the target in |−⟩, the phase becomes (−1)^f(x). Grover's algorithm starts with a uniform superposition, applies the oracle to mark the solution, then applies inversion about the average to amplify the marked amplitude. Repeating this rotates the state toward the solution. The optimal number of iterations is about (π/4)√N for one marked item; too many iterations overshoot.

Amplitude amplification generalises the idea to any unitary that gives a good guess and a way to check. It underlies search, optimization, and some numerical algorithms. Query complexity is the right lens: Grover gives quadratic speedup for unstructured search, not exponential. The classical baseline, oracle model, and problem structure matter.

Worked example: for N=4 and one marked item, the uniform state has amplitude 1/2 on each. One Grover iteration increases the marked amplitude to about 1; measuring yields the solution with high probability.

Common mistake: “quantum parallelism” suggests the algorithm evaluates the oracle on all inputs and reads the result. It does not. The final measurement yields one outcome; the algorithm's power is in the amplitude distribution.""",
                    "Explain the Grover iteration in words, and estimate the number of iterations for N = 10^6 marked items (order of magnitude).",
                    "algorithms",
                    40,
                ),
                lesson(
                    "qar-1-2",
                    "Phase estimation and Hamiltonian simulation",
                    "Phase estimation reads the phase of an eigenstate; Hamiltonian simulation uses that tool to explore quantum dynamics.",
                    """Analogy: phase estimation is a clock that reads how much phase an eigenstate accumulates under a unitary. Hamiltonian simulation makes the system evolve under its own Hamiltonian, so the clock is the physics.

Quantum phase estimation (QPE) uses controlled-U operations and inverse QFT to estimate the phase φ in U|ψ⟩ = e^{2πiφ}|ψ⟩. The precision depends on the number of ancilla qubits; the probability of the correct estimate depends on the eigenvalue gap and the state. Kitaev's iterative phase estimation reduces the ancilla overhead. For Hamiltonian simulation, one wants to implement e^{-iHt} for a many-body Hamiltonian. Trotterization splits H into terms and approximates the evolution; qubitization/LQTA and other block-encodings give more efficient approaches under assumptions.

Applications include molecular energies, materials properties, and simulation of lattice models. The cost depends on the Hamiltonian structure, the desired precision, and the ability to prepare input states. Hamiltonian simulation is a natural quantum advantage because classically simulating generic quantum systems is hard, but real problems require resource estimates and error correction.

Worked example: for U = Z with eigenstate |1⟩, the phase is 1/2 (mod 1). A two-ancilla QPE circuit can estimate the phase with a few measurement outcomes; the exact answer depends on the precision and the state.

Common mistake: “QPE reads the eigenvalue exactly”. It gives a probabilistic estimate with finite precision; eigenstate preparation and the eigenvalue gap matter. For Hamiltonians, the evolution is not a single eigenstate in general, so the analysis is more complex.""",
                    "Explain why phase estimation needs an eigenstate, and why Hamiltonian simulation is harder than estimating one phase.",
                    "algorithms",
                    45,
                ),
            ],
        ),
        module(
            "qar-2",
            "Linear algebra and variational methods",
            "Quantum linear algebra and hybrid variational algorithms: powerful, but assumption-heavy.",
            [
                lesson(
                    "qar-2-1",
                    "HHL and quantum linear algebra",
                    "HHL solves linear systems under strong assumptions and returns a quantum state; the assumptions are the story.",
                    """Analogy: HHL is a fast recipe for solving Ax = b, but only if you can prepare b in a quantum state, simulate A efficiently, and only need a few samples of the solution. It is not a magic solver that hands you the full vector.

The Harrow–Hassidim–Lloyd algorithm uses quantum phase estimation to diagonalize A, applies a rotation whose angle encodes 1/λ, and inverts the transformation. The output is a quantum state proportional to x = A^{-1}b. The runtime can be poly(log N) for sparse, well-conditioned A with efficient state preparation. The caveats are severe: the condition number κ, sparsity, state preparation, and the fact that measuring the full solution costs as much as reading N amplitudes. Often one only needs a few observables, and the algorithm must be designed for that.

Quantum linear algebra also includes matrix inversion, eigenvalue estimation, and singular value estimation. These are building blocks for chemistry, optimization, and machine-learning proposals. The field has learned a lesson: “exponential speedup” claims must specify the input model and the output requirement.

Worked example: for a 2×2 system, the ideal HHL state can be written explicitly; measuring one qubit gives a sample from the solution distribution, not the whole vector.

Common mistake: “HHL solves linear systems in polynomial time, so quantum computers are faster for all linear algebra.” The assumptions and the output model can erase the advantage. Conditioning and data loading are often the bottleneck.""",
                    "List three assumptions behind HHL's claimed speedup, and explain why the output is a quantum state rather than a classical vector.",
                    "algorithms",
                    45,
                ),
                lesson(
                    "qar-2-2",
                    "VQE, QAOA, and variational algorithms",
                    "Variational algorithms use a parameterized quantum circuit and a classical optimizer. They are flexible but face trainability and noise challenges.",
                    """Analogy: a variational algorithm is like tuning a guitar while someone plays a note. The quantum computer prepares a state from a parameterized circuit; the classical computer measures a cost and adjusts the parameters.

In VQE, the cost is the expectation value of a molecular Hamiltonian, and the ansatz is a parameterized circuit. The classical optimizer updates parameters to minimize the energy. QAOA is a variational algorithm for combinatorial optimization: a problem Hamiltonian and a mixer Hamiltonian define alternating layers; the parameters are angles. Both are hybrid quantum-classical loops.

Challenges include ansatz expressibility, barren plateaus (gradients vanish exponentially), local minima, noise, and the cost of repeated measurements. Error mitigation can help at scale but is not a substitute for fault tolerance. Resource estimates depend on the number of qubits, circuit depth, shots, and classical optimization time. Variational algorithms are a leading near-term paradigm because they tolerate some noise, but their practical advantage is not guaranteed.

Worked example: a two-qubit VQE for a simple Hamiltonian can be optimized over two angles; the energy landscape has a minimum that the classical optimizer seeks. The exact ground energy is a useful benchmark.

Common mistake: “variational means easy”. The optimization landscape and measurement overhead are central. A flexible ansatz can be hard to train; a restrictive ansatz may not represent the target state.""",
                    "Explain the VQE loop and one reason variational quantum algorithms can suffer from barren plateaus.",
                    "algorithms",
                    40,
                ),
            ],
        ),
        module(
            "qar-3",
            "Advantage, benchmarking, and what to believe",
            "Distinguish a demonstration from a practical advantage, and learn to estimate resources honestly.",
            [
                lesson(
                    "qar-3-1",
                    "Quantum advantage, benchmarking, and resource estimation",
                    "Advantage is task-specific. Benchmarking and resource estimation are how you tell a real result from a demo.",
                    """Analogy: a quantum advantage claim is a race on a specific track. Benchmarking is the stopwatch and the rules; resource estimation is the fuel, time, and cost estimate. A fast result on one track says little about another.

Quantum advantage can mean computational advantage, sampling advantage, or practical advantage. Sampling tasks such as random circuit sampling and boson sampling are designed to be hard for classical devices, but classical algorithms and hardware improve. Claims require careful verification: cross-entropy benchmarking, statistical tests, and reproducible data. “Supremacy” is a strong word; many results are demonstrations of a task, not useful applications.

Benchmarks include quantum volume, circuit-layer operations, clock speeds, error rates, coherence times, gate fidelities, and application-specific metrics. Resource estimation for a fault-tolerant algorithm includes logical qubits, physical qubits (code distance and overhead), runtime, magic-state distillation, and classical preprocessing. The estimates are only as good as the assumptions.

Worked example: estimate the physical qubits for a surface-code algorithm with a given logical error rate, code distance, and factory overhead. Doubling the distance can reduce the logical error rate but roughly quadruples the data-qubit patch area in a 2D layout, before routing and factories.

Common mistake: “a quantum computer did a task faster, so it is broadly faster”. The comparison must include classical baselines, error correction, input/output costs, and the usefulness of the output.""",
                    "Define quantum advantage and list three benchmarks or resources you would use to evaluate a claimed advantage.",
                    None,
                    40,
                ),
                lesson(
                    "qar-3-2",
                    "Quantum machine learning: promise, limits, and honest use cases",
                    "QML is a real research area, but quantum advantage is not automatic. Data, trainability, and classical baselines decide the outcome.",
                    """Analogy: QML is a chef with a quantum oven. The oven may help for certain recipes, but the ingredients (data), the recipe (model), and the kitchen (classical preprocessing) often dominate.

Quantum machine learning explores parameterized quantum circuits, quantum kernels, quantum generative models, and hybrid training. Proposed advantages include high-dimensional feature spaces, efficient sampling of certain distributions, and speedups for specific linear-algebra tasks. The limits are equally important: data loading can be expensive, barren plateaus can kill gradients, dequantization results show that some classical algorithms can mimic quantum methods, and noise limits circuit depth. A claimed QML advantage must include a classical baseline and a clear input/output model.

Honest use cases often start with small, well-defined problems and use quantum hardware as a laboratory for learning, not as a guaranteed product. The field needs benchmarks, reproducibility, and careful comparisons. The most reliable near-term role may be scientific simulation and specialized algorithms, not general-purpose machine learning.

Worked example: a small quantum circuit classifier can be compared with a classical kernel method on the same data. If the quantum model wins only with access to a quantum feature map that is hard to compute classically, the advantage must be justified.

Common mistake: “more qubits and more layers mean better QML”. Expressibility can hurt trainability; noise can destroy the signal; and the classical baseline may be stronger than expected.""",
                    "State one proposed advantage of quantum machine learning and one practical limit that could erase it.",
                    None,
                    40,
                ),
            ],
        ),
    ],
    ["quantum-information-science"],
)

courses = [uqm, qis, qec, qar]
with open(CUR, "r", encoding="utf-8") as f:
    data = json.load(f)

existing_ids = {c["id"] for c in data["courses"]}
for c in courses:
    if c["id"] in existing_ids:
        raise SystemExit(f"course already exists: {c['id']}")
    data["courses"].append(c)

with open(CUR, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)
    f.write("\n")

print("added", len(courses), "courses and", sum(len(m["lessons"]) for c in courses for m in c["modules"]), "lessons")