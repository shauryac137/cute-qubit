export interface GlossaryEntry {
  term: string;
  category: 'Core' | 'Gates' | 'Algorithms' | 'Hardware';
  short: string;
  analogy: string;
}

export const GLOSSARY: GlossaryEntry[] = [
  {
    term: 'Qubit',
    category: 'Core',
    short: 'A quantum bit—the basic building block of a quantum computer. Unlike a regular 0/1 bit, it can exist in a blend of |0⟩ and |1⟩ until measured.',
    analogy: 'Think of Qubi spinning on a cushion: neither strictly asleep (|0⟩) nor fully awake (|1⟩) until you tap to check.',
  },
  {
    term: 'Superposition',
    category: 'Core',
    short: 'When a qubit exists in a linear combination α|0⟩ + β|1⟩ of both states at once before measurement.',
    analogy: 'Like a coin spinning in mid-air: both heads and tails are in play until it lands.',
  },
  {
    term: 'Entanglement',
    category: 'Core',
    short: 'A quantum link between two or more qubits so their states cannot be described separately—measuring one instantly reveals information about the other.',
    analogy: 'Two magic dice that always roll the exact same number, even though each die looks random by itself.',
  },
  {
    term: 'Interference',
    category: 'Core',
    short: 'Quantum probability waves combining so wrong answers cancel out and the right answer grows stronger.',
    analogy: 'Just like noise-canceling headphones cancel unwanted sound waves while keeping the music clear.',
  },
  {
    term: 'Measurement',
    category: 'Core',
    short: 'Checking a qubit’s value. It collapses superposition into a definite classical 0 or 1 according to |α|² and |β|².',
    analogy: 'Catching the spinning coin in your hand—it has to pick Heads or Tails.',
  },
  {
    term: 'Phase',
    category: 'Core',
    short: 'The hidden angle/direction of a qubit’s wave. Changing phase does not immediately change 0/1 probabilities, but strongly affects interference.',
    analogy: 'Two waves can have the same height, yet push in opposite directions—phase is which way the wave is leaning.',
  },
  {
    term: 'Bloch Sphere',
    category: 'Core',
    short: 'A 3D globe where every pure 1-qubit state lives as a point on the surface: North Pole = |0⟩, South Pole = |1⟩, Equator = 50/50 superposition.',
    analogy: 'A cozy globe map for a single qubit’s mood and spin direction.',
  },
  {
    term: 'Hadamard (H)',
    category: 'Gates',
    short: 'The most famous 1-qubit gate: takes |0⟩ into an equal 50/50 superposition (|+⟩), and applying it twice brings it back.',
    analogy: 'The "spin the coin" button.',
  },
  {
    term: 'Pauli-X',
    category: 'Gates',
    short: 'Flips |0⟩ to |1⟩ and |1⟩ to |0⟩—the quantum equivalent of a classical NOT gate.',
    analogy: 'A 180° somersault from North Pole to South Pole on the Bloch sphere.',
  },
  {
    term: 'Pauli-Z',
    category: 'Gates',
    short: 'Leaves |0⟩ unchanged and flips the sign of |1⟩ to −|1⟩ (a 180° phase flip).',
    analogy: 'Spinning the globe halfway around the equator without tilting North or South.',
  },
  {
    term: 'CNOT',
    category: 'Gates',
    short: 'Controlled-NOT: a 2-qubit gate that flips the target qubit only when the control qubit is |1⟩.',
    analogy: 'Qubi tapping a friend on the shoulder—only if Qubi is awake (|1⟩), the friend flips!',
  },
  {
    term: 'CZ',
    category: 'Gates',
    short: 'Controlled-Z: applies a phase flip (−1) only when both qubits are in state |11⟩.',
    analogy: 'A secret handshake that adds a minus sign only when both friends are |1⟩.',
  },
  {
    term: 'SWAP',
    category: 'Gates',
    short: 'Exchanges the quantum states of two qubits completely.',
    analogy: 'Two qubits trading seats cleanly.',
  },
  {
    term: 'Decoherence',
    category: 'Hardware',
    short: 'When environmental heat, vibration, or stray fields disturb fragile qubits and wash away quantum information.',
    analogy: 'A gentle breeze wobbling a spinning coin before you’re ready to read it.',
  },
  {
    term: 'Pauli Noise',
        category: 'Hardware',
        short: 'A standard error model where each gate has a small chance of accidentally scrambling the qubit with a random X, Y, or Z error.',
    analogy: 'Static fuzz occasionally nudging a gate slightly off-target.',
  },
  {
    term: 'Error Correction',
    category: 'Hardware',
    short: 'Spreading one logical qubit across multiple physical qubits (like the 3-qubit repetition code) so single errors can be spotted and fixed.',
    analogy: 'Saying "0, 0, 0" three times on a crackly phone call so your friend still hears "0" by majority vote.',
  },
  {
    term: "Grover's Search",
    category: 'Algorithms',
    short: 'A quantum search algorithm that finds a marked item among N unsorted choices in roughly √N steps instead of N.',
    analogy: 'Instead of checking every book in a library one by one, Grover’s turns up the volume on the right book until it stands out.',
  },
  {
    term: 'Deutsch-Jozsa',
    category: 'Algorithms',
    short: 'An early landmark quantum algorithm that tells whether a mystery function is constant or balanced in a single query.',
    analogy: 'Checking if a coin is fair or two-headed in one magical glance instead of flipping twice.',
  },
  {
    term: "Shor's Algorithm",
    category: 'Algorithms',
    short: 'A famous quantum algorithm that finds hidden repeating periods to factor huge numbers exponentially faster than known classical methods.',
    analogy: 'Listening for the hidden musical rhythm inside a giant number to crack it into factors.',
  },
  {
      term: 'Qiskit',
      category: 'Hardware',
      short: 'An open-source Python toolkit by IBM for writing quantum circuits, simulating them, and running them on real quantum processors.',
      analogy: 'Like PyTorch or NumPy, but for quantum circuits.',
    },
    {
      term: 'Cryostat',
      category: 'Hardware',
      short: 'The vacuum vessel and nested cold plates that keep superconducting qubits and wiring at millikelvin temperatures.',
      analogy: 'A giant, multi-stage lab fridge plus a shielded, vacuum-tight housing—not a normal PC cooler.',
    },
    {
      term: 'Dilution refrigerator',
      category: 'Hardware',
      short: 'A refrigerator that mixes helium-3 and helium-4 to cool a chip to about 10–20 mK at its mixing chamber.',
      analogy: 'A lab-scale cryogenic refrigeration plant, like a chain of cold plates, pumps, and condensers.',
    },
    {
      term: 'Majorana zero mode',
      category: 'Hardware',
      short: 'A quasiparticle trapped at a defect or end of a topological superconductor that is its own antiparticle; pairs can encode parity-based quantum information.',
      analogy: 'A knot-like, nonlocal property: harder to change accidentally than a local scratch, but still needs deliberate control.',
    },
    {
      term: 'Topological qubit',
      category: 'Hardware',
      short: 'A qubit encoded in a global/topological property, aiming for protection from local noise; Microsoft’s Majorana approaches use Majorana zero modes in tetrons.',
      analogy: 'A bit stored in the “knot” of the system rather than one fragile local switch.',
    },
  ];

export function lookupTerm(term: string): GlossaryEntry | undefined {
  const lower = term.toLowerCase();
  return GLOSSARY.find(
    (g) => g.term.toLowerCase() === lower || g.term.toLowerCase().includes(lower),
  );
}
