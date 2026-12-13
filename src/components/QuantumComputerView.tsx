import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  ChevronDown,
  Cpu,
  ExternalLink,
  GitBranch,
  Layers,
  Microscope,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { SectionDetails } from './SectionDetails';
import type { PageId } from './HomeDashboard';

type LayerId = 'system' | 'cryostat' | 'dilution' | 'chip' | 'qubit';

interface Layer {
  id: LayerId;
  number: string;
  kicker: string;
  title: string;
  temp: string;
  description: string;
  does: string;
  analogy: string;
  points: string[];
}

const LAYERS: Layer[] = [
  {
    id: 'system',
    number: '01',
    kicker: 'The whole system',
    title: 'A room-sized machine built around a tiny chip',
    temp: 'Room temperature + millikelvin chip',
    description:
      'A superconducting quantum computer is a hybrid system. The quantum processing unit (QPU) chip is small—roughly the size of a CPU or GPU chip—but the machine around it is enormous: a cryostat, control electronics, microwave hardware, wiring, vacuum, shielding, and a classical host computer. The host compiles the algorithm, the control electronics turn gate instructions into precise pulses, the QPU executes them, and readout converts the results back into classical bits.',
    does:
      'Runs the full software-to-hardware stack, keeps timing and synchronization, moves data between the quantum chip and the classical computer, and turns one measurement per qubit into a usable result.',
    analogy:
      'Like a complete server: a CPU/GPU accelerator, motherboard, power and cooling, and network. The QPU is a specialized accelerator for certain workloads, not a replacement for the CPU.',
    points: [
      'The QPU chip is the “data plane”; the rest of the machine is mostly classical control and cooling.',
      'IBM notes a quantum chip can be about the size of a typical CPU/GPU chip, while the whole system can be as large as a four-door sedan.',
      'The classical host does compilation, scheduling, error correction decisions, and post-processing.',
      'Room-temperature electronics generate and amplify microwave/readout signals; the cryostat keeps the qubit cold.',
    ],
  },
  {
    id: 'cryostat',
    number: '02',
    kicker: 'The cryostat / chandelier',
    title: 'The chandelier that keeps qubits near absolute zero',
    temp: '~300 K → ~50 K → ~4 K → ~1 K → ~10 mK',
    description:
      'The cryostat is a vacuum vessel with nested metal plates and radiation shields. Each plate is thermally anchored to a colder stage. The chip sits at the mixing chamber, the coldest stage. Vacuum reduces heat conduction, shielding blocks stray radiation, and cables pass through feedthroughs with attenuators and filters so heat and noise do not reach the qubits.',
    does:
      'Cools the qubits and wiring, thermalizes signals, shields the device from heat and electromagnetic interference, and provides mechanical support for the chip and its cables.',
    analogy:
      'Like the cooling, power, and thermal-management subsystem of a server rack—but a multi-stage lab refrigerator that reaches temperatures colder than deep space. It is not a normal air conditioner or PC fan.',
    points: [
      'Nested plates are temperature stages: warm at the top, coldest at the bottom.',
      'Vacuum and shielding create an isolated environment for the quantum device.',
      'Attenuators and filters reduce thermal noise and incoming radiation before signals reach the chip.',
      'The chip is mounted near the mixing chamber, typically around 10 millikelvin (mK).',
    ],
  },
  {
    id: 'dilution',
    number: '03',
    kicker: 'The dilution refrigerator',
    title: 'How a dilution refrigerator reaches millikelvin temperatures',
    temp: '~10–20 mK at the mixing chamber',
    description:
      'A dilution refrigerator cools by mixing helium-3 and helium-4. The entropy of mixing and the separation of the two isotopes provide cooling at millikelvin temperatures. It uses cold plates, a mixing chamber, condensers, pumps, and a helium-handling system; a pulse-tube cryocooler pre-cools the stages. The chip is mounted on the coldest plate, where thermal noise is lowest.',
    does:
      'Reaches and maintains millikelvin temperatures, removes heat from the chip and wiring, keeps the vacuum system stable, and supports the helium circulation and plumbing that make the cooling possible.',
    analogy:
      'A multi-stage lab refrigeration plant—like a chain of condensers, compressors, and cold plates in a laboratory. It is the power/cooling layer that makes the quantum chip possible, not a domestic refrigerator.',
    points: [
      'Helium-3/helium-4 dilution provides cooling far below the range of ordinary cryocoolers.',
      'Pulse-tube cryocoolers pre-cool intermediate stages before the dilution unit.',
      'The mixing chamber is the coldest region; the chip lives there.',
      'Scaling is a major engineering challenge: more qubits can mean more wires, more heat load, and more cooling demand.',
    ],
  },
  {
    id: 'chip',
    number: '04',
    kicker: 'The quantum processor',
    title: 'The chip: qubits, couplers, resonators, and wiring',
    temp: '~10 mK at the mixing chamber',
    description:
      'The quantum processor is a superconducting chip/package. It contains physical qubits—often transmons—plus couplers, readout resonators, and control wiring. A transmon is an artificial atom made of superconducting circuit elements, including Josephson junctions; it is biased to a working frequency (often a few gigahertz) and read out through a resonator. The chip is packaged and mounted on the mixing chamber; wire bonds or flip-chip connections carry signals in and out.',
    does:
      'Holds the qubits and on-chip circuitry, distributes control and readout signals, enables two-qubit interactions, and provides the electrical connections between the quantum device and the cryogenic wiring.',
    analogy:
      'Like a CPU/GPU package or a motherboard: the die is the chip, the package is the assembled unit, and the pins/coax are the input/output. But the “cores” are qubits, and the chip is not a general-purpose CPU.',
    points: [
      'Transmons use Josephson junctions to create an anharmonic artificial atom; microwave pulses drive gates.',
      'Readout is usually dispersive: a resonator’s frequency shifts slightly depending on the qubit state.',
      'Qubits are arranged in a lattice; couplers enable two-qubit gates; frequency multiplexing can share readout lines.',
      'The package/wire bonds are the interface to the cryostat—not the computation itself.',
    ],
  },
  {
    id: 'qubit',
    number: '05',
    kicker: 'The qubit',
    title: 'The quantum bit: fragile, fast, and not just a faster bit',
    temp: 'Fragile; coherence time depends on design and noise',
    description:
      'A qubit is a two-level quantum system. Its state is described by amplitudes and phase; it can exist in superposition, can be entangled with other qubits, and is measured as 0 or 1. Gates are typically microwave pulses; readout is a resonator measurement. Coherence is limited by noise, which is why error correction matters for large algorithms. In a Majorana qubit, information is encoded in the parity of Majorana zero modes in a topological nanowire/tetron; protection is topological, but measurement-based control and error correction are still required.',
    does:
      'Stores and processes quantum information, gates manipulate it through quantum operations, and readout converts it into classical 0/1 data that the host computer can use.',
    analogy:
      'A classical bit is a light switch (0 or 1); a qubit is like a spinning coin or a vector on a Bloch sphere—a blend until measured. It is not two classical bits at once; the state is described by amplitudes and phase.',
    points: [
      'Superposition, entanglement, and interference are the resources quantum algorithms exploit.',
      'Measurement collapses the qubit to a definite classical 0 or 1 (with probabilities set by the state).',
      'Coherence time, gate fidelity, and readout fidelity are key hardware metrics.',
      'Majorana parity encoding is a different qubit design, not a drop-in replacement for every transmon.',
    ],
  },
];

const SOURCES = [
  {
    title: 'IBM, “What is a QPU (Quantum Processing Unit)?” (updated April 2, 2026)',
    href: 'https://www.ibm.com/think/topics/qpu',
    note: 'QPU vs CPU, chip size, cryostat/control stack, qubit types.',
  },
  {
    title: 'TU Delft, “Software and control”',
    href: 'https://www.tudelft.nl/en/about-tu-delft/strategy/vision-teams/quantum-computing/hardware-software/software-and-control',
    note: 'Five-level quantum computer stack: applications, software, electronics, refrigerator/wires, device.',
  },
  {
    title: 'Popular Science, “In photos: Journey to the center of a quantum computer”',
    href: 'https://www.popsci.com/technology/in-photos-journey-to-the-center-of-a-quantum-computer/',
    note: 'Cryostat layers, chip size, packaging, microwave control/readout, dilution refrigerator.',
  },
  {
    title: 'Microsoft Azure Quantum, “Microsoft unveils Majorana 1…” (February 19, 2025)',
    href: 'https://azure.microsoft.com/en-us/blog/quantum/2025/02/19/microsoft-unveils-majorana-1-the-worlds-first-quantum-processor-powered-by-topological-qubits/',
    note: 'Majorana 1: eight topological qubits, topoconductor, InAs/Al, tetron, measurement-based control, DARPA US2QC.',
  },
  {
    title: 'Microsoft Quantum, “Majorana 2 – Microsoft’s Scalable Quantum Processor” (June 2, 2026)',
    href: 'https://quantum.microsoft.com/en-us/insights/blogs/majorana-2-scalable-quantum-processor',
    note: 'Majorana 2: lead replaces aluminum, InAs/InAsSb, >20 s Z-parity lifetime, >1,000× improvement, 2029 target.',
  },
  {
    title: 'Microsoft Source, “Introducing Majorana 2” (June 2, 2026)',
    href: 'https://news.microsoft.com/source/features/innovation/majorana-2-microsoft-discovery-agentic-ai/',
    note: 'AI-assisted materials/fabrication/measurement, microsecond operations, ~1/100 mm qubits, 2029 roadmap.',
  },
  {
    title: 'Aghaee et al., “20 Second Parity Lifetime in an InAs–Pb Tetron Device,” arXiv:2606.03884 (2026)',
    href: 'https://arxiv.org/abs/2606.03884',
    note: 'Technical paper: Z-parity lifetime ~20 s (22 ± 1 s), >1,000× vs 1–12 ms; preprint at launch.',
  },
  {
    title: 'IEEE Spectrum, “Not Everyone Is Convinced by Microsoft’s Topological Qubits” (May 2025)',
    href: 'https://spectrum.ieee.org/topological-qubit',
    note: 'Topological qubit explanation, 2018 retraction, unresolved evidence, “concept chip” caveat.',
  },
  {
    title: 'Post Quantum, “Microsoft’s Majorana 2 Chip Achieves 20-Second Parity Lifetime — But the Topological Qubit Debate Rages On” (2026)',
    href: 'https://postquantum.com/industry-news/microsoft-majorana-2-analysis/',
    note: 'What the Majorana 2 paper does/does not show: Z-only data, no X/gates/entanglement, no peer review, open topological interpretation.',
  },
  {
    title: 'Wikimedia Commons, “IBM Q system (Fraunhofer 2).jpg”',
    href: 'https://commons.wikimedia.org/wiki/File:IBM_Q_system_(Fraunhofer_2).jpg',
    note: 'IBM Research photo, CC BY 2.0; used for the hero and layer 01, cropped for layout.',
  },
];

function WholeSystemVisual() {
  return (
    <div className="absolute inset-0">
      <img
        src="/images/ibm-quantum-system-one.jpg"
        alt=""
        className="h-full w-full object-cover opacity-95"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#07090F] via-[#07090F]/25 to-black/35" />
      <div className="absolute left-4 top-4 rounded-full border border-white/20 bg-black/50 px-3 py-1 text-[9px] font-black uppercase tracking-[0.16em] text-white/90 backdrop-blur-md">
        Actual hardware · IBM Q System One
      </div>
      <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/15 bg-black/60 p-4 text-white backdrop-blur-md">
        <p className="text-[9px] font-black uppercase tracking-[0.18em] text-violet-300">
          Layer 01 / The room around the chip
        </p>
        <p className="mt-1 text-sm font-bold sm:text-base">
          A room-sized system, a tiny qubit chip.
        </p>
        <div className="mt-3 grid grid-cols-3 gap-2 text-[10px] leading-tight text-white/75">
          <span className="rounded-lg border border-white/10 bg-white/5 px-2 py-2">
            Cryostat
            <br />
            <span className="text-white/45">cold stages</span>
          </span>
          <span className="rounded-lg border border-white/10 bg-white/5 px-2 py-2">
            Control racks
            <br />
            <span className="text-white/45">microwave electronics</span>
          </span>
          <span className="rounded-lg border border-white/10 bg-white/5 px-2 py-2">
            Classical host
            <br />
            <span className="text-white/45">normal computer</span>
          </span>
        </div>
      </div>
    </div>
  );
}

function CryostatVisual() {
  return (
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,#1b2a44,#07090F_62%)]">
      <svg
        viewBox="0 0 800 520"
        className="h-full w-full"
        role="img"
        aria-label="Cutaway of a cryostat chandelier with nested cold plates and a chip at the bottom"
      >
        <defs>
          <linearGradient id="cryoShell" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#5b6b86" />
            <stop offset="0.45" stopColor="#1b2233" />
            <stop offset="1" stopColor="#33405a" />
          </linearGradient>
          <linearGradient id="cryoPlate" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#8ea3bd" />
            <stop offset="0.5" stopColor="#3d4b63" />
            <stop offset="1" stopColor="#1a2130" />
          </linearGradient>
          <linearGradient id="cryoChip" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#c4b5fd" />
            <stop offset="1" stopColor="#7c58d6" />
          </linearGradient>
          <radialGradient id="cryoGlow" cx="50%" cy="18%" r="70%">
            <stop offset="0" stopColor="#6b5bd8" stopOpacity="0.38" />
            <stop offset="1" stopColor="#07090F" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="800" height="520" fill="url(#cryoGlow)" />
        <ellipse cx="400" cy="455" rx="285" ry="52" fill="#000000" opacity="0.42" />

        <rect x="118" y="38" width="564" height="424" rx="54" fill="none" stroke="url(#cryoShell)" strokeWidth="12" />
        <text x="400" y="70" textAnchor="middle" fill="#b9c4d6" fontSize="13" letterSpacing="1.6">
          VACUUM VESSEL · RADIATION SHIELD
        </text>

        <ellipse cx="400" cy="112" rx="274" ry="43" fill="url(#cryoPlate)" stroke="#9aabc0" strokeWidth="2" />
        <text x="145" y="108" fill="#d8e0ec" fontSize="14" fontWeight="700">
          ~300 K
        </text>
        <text x="145" y="127" fill="#93a1b7" fontSize="11">
          top plate / still
        </text>

        <ellipse cx="400" cy="180" rx="252" ry="39" fill="#1b2334" stroke="#7f8ea8" strokeWidth="2" />
        <text x="165" y="176" fill="#d8e0ec" fontSize="14" fontWeight="700">
          ~50 K
        </text>

        <ellipse cx="400" cy="248" rx="230" ry="35" fill="#263144" stroke="#a9b6c9" strokeWidth="2" />
        <text x="190" y="244" fill="#d8e0ec" fontSize="14" fontWeight="700">
          ~4 K
        </text>

        <ellipse cx="400" cy="314" rx="206" ry="31" fill="#111827" stroke="#6f7f98" strokeWidth="2" />
        <text x="220" y="310" fill="#d8e0ec" fontSize="14" fontWeight="700">
          ~1 K
        </text>

        <ellipse cx="400" cy="378" rx="176" ry="27" fill="#0b1019" stroke="#a986f8" strokeWidth="2" />
        <text x="250" y="374" fill="#d8c7ff" fontSize="14" fontWeight="700">
          ~100 mK
        </text>

        <rect x="322" y="396" width="156" height="62" rx="14" fill="url(#cryoChip)" stroke="#e9ddff" strokeWidth="2" />
        <text x="400" y="422" textAnchor="middle" fill="#120b1f" fontSize="13" fontWeight="900">
          QPU / ~10 mK
        </text>
        <text x="400" y="440" textAnchor="middle" fill="#2a1746" fontSize="10">
          mixing chamber
        </text>

        <path d="M400 42V104" stroke="#93a1b7" strokeWidth="3" strokeDasharray="5 5" />
        <path d="M400 154V232" stroke="#93a1b7" strokeWidth="3" strokeDasharray="5 5" />
        <path d="M400 286V366" stroke="#93a1b7" strokeWidth="3" strokeDasharray="5 5" />
        <path d="M400 405V396" stroke="#c4b5fd" strokeWidth="4" />

        <g fill="#9fb0c6" fontSize="11">
          <text x="438" y="92">heat lift / pulse tube</text>
          <text x="438" y="214">thermal anchoring</text>
          <text x="438" y="336">attenuators / filters</text>
          <text x="438" y="408">chip mounted below</text>
        </g>
      </svg>

      <div className="absolute left-4 top-4 rounded-full border border-white/20 bg-black/55 px-3 py-1 text-[9px] font-black uppercase tracking-[0.16em] text-white/90 backdrop-blur-md">
        Layer 02 / Cryostat
      </div>
      <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/15 bg-black/65 p-3 text-white backdrop-blur-md">
        <p className="text-[9px] font-black uppercase tracking-[0.18em] text-violet-300">
          Cold plates · vacuum · shielding · feedthroughs
        </p>
        <p className="mt-1 text-xs font-semibold sm:text-sm">
          The chip sits at the bottom, where the temperature is lowest.
        </p>
      </div>
    </div>
  );
}

function DilutionVisual() {
  return (
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_28%,#173b3b,#07090F_64%)]">
      <svg
        viewBox="0 0 800 520"
        className="h-full w-full"
        role="img"
        aria-label="Cutaway of a dilution refrigerator showing helium plumbing, cold plates, and a mixing chamber"
      >
        <defs>
          <linearGradient id="dilMetal" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#7f90a8" />
            <stop offset="0.5" stopColor="#344052" />
            <stop offset="1" stopColor="#101722" />
          </linearGradient>
          <linearGradient id="dilMixture" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#5eead4" />
            <stop offset="0.5" stopColor="#22d3ee" />
            <stop offset="1" stopColor="#818cf8" />
          </linearGradient>
          <radialGradient id="dilGlow" cx="50%" cy="72%" r="62%">
            <stop offset="0" stopColor="#2dd4bf" stopOpacity="0.24" />
            <stop offset="1" stopColor="#07090F" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="800" height="520" fill="url(#dilGlow)" />
        <ellipse cx="400" cy="455" rx="280" ry="50" fill="#000000" opacity="0.45" />

        <rect x="116" y="34" width="568" height="440" rx="52" fill="none" stroke="#63748d" strokeWidth="10" />
        <text x="400" y="66" textAnchor="middle" fill="#b9c4d6" fontSize="13" letterSpacing="1.4">
          DILUTION REFRIGERATOR · VACUUM CHAMBER
        </text>

        <rect x="244" y="122" width="312" height="250" rx="34" fill="url(#dilMetal)" stroke="#a9b6c9" strokeWidth="2" />
        <text x="400" y="156" textAnchor="middle" fill="#e7ecf4" fontSize="13" fontWeight="800">
          COLD PLATE / STACK
        </text>

        <ellipse cx="400" cy="382" rx="196" ry="66" fill="#0b111c" stroke="#5eead4" strokeWidth="3" />
        <ellipse cx="400" cy="382" rx="146" ry="46" fill="#102a2c" stroke="#2dd4bf" strokeWidth="2" />
        <text x="400" y="374" textAnchor="middle" fill="#b9fff4" fontSize="13" fontWeight="900">
          MIXING CHAMBER
        </text>
        <text x="400" y="396" textAnchor="middle" fill="#9ff4e8" fontSize="11">
          ~10–20 mK · He-3/He-4
        </text>

        <path d="M400 366V392" stroke="url(#dilMixture)" strokeWidth="4" />
        <path d="M260 382H300" stroke="#5eead4" strokeWidth="4" markerEnd="url(#arrowDil)" />
        <path d="M500 382H540" stroke="#5eead4" strokeWidth="4" markerEnd="url(#arrowDil)" />

        <g fill="#b8c2d2" fontSize="11">
          <text x="58" y="190">pulse-tube</text>
          <text x="58" y="208">cryocooler</text>
          <text x="58" y="262">pre-cool</text>
          <text x="58" y="280">stages</text>
          <text x="600" y="190">condensers /</text>
          <text x="600" y="208">pumps</text>
          <text x="600" y="252">helium</text>
          <text x="600" y="270">handling</text>
        </g>

        <path d="M154 232C154 170 202 144 250 144" fill="none" stroke="#64748b" strokeWidth="3" strokeDasharray="6 6" />
        <path d="M646 232C646 170 598 144 550 144" fill="none" stroke="#64748b" strokeWidth="3" strokeDasharray="6 6" />
        <text x="400" y="330" textAnchor="middle" fill="#a7b3c6" fontSize="12">
          dilution / separation of He-3 and He-4
        </text>

        <path d="M400 396V424" stroke="#5eead4" strokeWidth="3" strokeDasharray="4 4" />
        <rect x="340" y="424" width="120" height="34" rx="10" fill="#1b1533" stroke="#a986f8" strokeWidth="2" />
        <text x="400" y="446" textAnchor="middle" fill="#e9ddff" fontSize="11" fontWeight="800">
          QPU ON COLDEST PLATE
        </text>

        <defs>
          <marker id="arrowDil" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" fill="#5eead4" />
          </marker>
        </defs>
      </svg>

      <div className="absolute left-4 top-4 rounded-full border border-white/20 bg-black/55 px-3 py-1 text-[9px] font-black uppercase tracking-[0.16em] text-white/90 backdrop-blur-md">
        Layer 03 / Dilution cooling
      </div>
      <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/15 bg-black/65 p-3 text-white backdrop-blur-md">
        <p className="text-[9px] font-black uppercase tracking-[0.18em] text-teal-300">
          He-3/He-4 · pulse-tube pre-cool · mixing chamber
        </p>
        <p className="mt-1 text-xs font-semibold sm:text-sm">
          The coldest stage is the mixing chamber; the chip is mounted there.
        </p>
      </div>
    </div>
  );
}

function ChipVisual() {
  const qubits = Array.from({ length: 16 });
  return (
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,#2a2145,#07090F_64%)]">
      <svg
        viewBox="0 0 800 520"
        className="h-full w-full"
        role="img"
        aria-label="Schematic of a quantum processor chip with qubit array, couplers, readout resonators, and wiring"
      >
        <defs>
          <linearGradient id="chipPackage" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#4b3b78" />
            <stop offset="0.5" stopColor="#211a38" />
            <stop offset="1" stopColor="#120f20" />
          </linearGradient>
          <linearGradient id="chipDie" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#2b2148" />
            <stop offset="1" stopColor="#100d1e" />
          </linearGradient>
          <radialGradient id="qubitGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#c4b5fd" stopOpacity="0.9" />
            <stop offset="1" stopColor="#a986f8" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="800" height="520" fill="none" />
        <rect x="150" y="92" width="500" height="330" rx="34" fill="url(#chipPackage)" stroke="#c4b5fd" strokeWidth="3" />
        <text x="400" y="130" textAnchor="middle" fill="#e9ddff" fontSize="14" fontWeight="900">
          QUANTUM PROCESSOR PACKAGE
        </text>
        <text x="400" y="150" textAnchor="middle" fill="#b9a9d9" fontSize="11">
          die + wire bonds / flip-chip + I/O
        </text>

        <rect x="198" y="172" width="404" height="218" rx="20" fill="url(#chipDie)" stroke="#6b5a92" strokeWidth="2" />
        <text x="400" y="200" textAnchor="middle" fill="#c4b5fd" fontSize="12" fontWeight="800">
          CHIP DIE
        </text>

        {qubits.map((_, i) => {
          const col = i % 4;
          const row = Math.floor(i / 4);
          const x = 252 + col * 78;
          const y = 240 + row * 58;
          return (
            <g key={i}>
              <circle cx={x} cy={y} r="25" fill="url(#qubitGlow)" opacity="0.55" />
              <circle cx={x} cy={y} r="11" fill="#a986f8" stroke="#e9ddff" strokeWidth="1.5" />
              <text x={x} y={y + 4} textAnchor="middle" fill="#171027" fontSize="8" fontWeight="900">
                q{i}
              </text>
            </g>
          );
        })}

        <g fill="none" stroke="#5eead4" strokeWidth="2" opacity="0.9">
          <path d="M252 240C285 210 310 210 338 240" />
          <path d="M330 240C360 210 390 210 420 240" />
          <path d="M410 240C445 210 470 210 500 240" />
          <path d="M252 298C285 268 310 268 338 298" />
          <path d="M330 298C360 268 390 268 420 298" />
          <path d="M410 298C445 268 470 268 500 298" />
        </g>
        <text x="400" y="404" textAnchor="middle" fill="#7dd3fc" fontSize="11">
          readout resonators / couplers
        </text>

        <g stroke="#fbbf24" strokeWidth="2" opacity="0.9">
          <path d="M220 172V146" />
          <path d="M580 172V146" />
          <path d="M198 250H166" />
          <path d="M602 250H634" />
        </g>
        <text x="400" y="430" textAnchor="middle" fill="#fcd34d" fontSize="11">
          control lines / microwave wiring
        </text>

        <g fill="#d8e0ec" fontSize="11">
          <text x="190" y="470">● qubit (violet)</text>
          <text x="360" y="470">● resonator / coupler (teal)</text>
          <text x="190" y="490">● control line (amber)</text>
        </g>

        <path d="M150 410H112V300H150" fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="5 5" />
        <text x="104" y="292" textAnchor="end" fill="#b9c4d6" fontSize="11">
          mixing chamber
        </text>
        <path d="M650 410H688V300H650" fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="5 5" />
        <text x="696" y="292" fill="#b9c4d6" fontSize="11">
          cryostat
        </text>
      </svg>

      <div className="absolute left-4 top-4 rounded-full border border-white/20 bg-black/55 px-3 py-1 text-[9px] font-black uppercase tracking-[0.16em] text-white/90 backdrop-blur-md">
        Layer 04 / Quantum processor
      </div>
      <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/15 bg-black/65 p-3 text-white backdrop-blur-md">
        <p className="text-[9px] font-black uppercase tracking-[0.18em] text-violet-300">
          Qubits · couplers · resonators · package / wiring
        </p>
        <p className="mt-1 text-xs font-semibold sm:text-sm">
          The chip is the quantum data plane; the package is the interface.
        </p>
      </div>
    </div>
  );
}

function QubitVisual() {
  return (
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_35%_30%,#2a2145,#07090F_62%)]">
      <svg
        viewBox="0 0 800 520"
        className="h-full w-full"
        role="img"
        aria-label="Schematic of a transmon qubit, microwave control, resonator readout, and Bloch sphere"
      >
        <defs>
          <linearGradient id="qubitSuper" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#c4b5fd" />
            <stop offset="1" stopColor="#7c58d6" />
          </linearGradient>
          <linearGradient id="qubitResonator" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#5eead4" />
            <stop offset="1" stopColor="#22d3ee" />
          </linearGradient>
          <marker id="arrowQubit" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" fill="#fbbf24" />
          </marker>
        </defs>

        <rect x="42" y="90" width="420" height="340" rx="28" fill="#120f20" stroke="#6b5a92" strokeWidth="2" />
        <text x="252" y="130" textAnchor="middle" fill="#c4b5fd" fontSize="14" fontWeight="900">
          TRANSMON / ARTIFICIAL ATOM
        </text>

        <rect x="136" y="264" width="232" height="64" rx="22" fill="url(#qubitSuper)" stroke="#e9ddff" strokeWidth="2" />
        <text x="252" y="288" textAnchor="middle" fill="#171027" fontSize="12" fontWeight="900">
          SUPERCONDUCTING ISLAND
        </text>
        <text x="252" y="306" textAnchor="middle" fill="#2a1746" fontSize="10">
          |0⟩ / |1⟩ / |2⟩ levels
        </text>

        <rect x="210" y="204" width="84" height="44" rx="12" fill="#1b1533" stroke="#a986f8" strokeWidth="2" />
        <text x="252" y="226" textAnchor="middle" fill="#e9ddff" fontSize="11" fontWeight="800">
          CAPACITOR
        </text>

        <path d="M216 248H176V196H216" fill="none" stroke="#fbbf24" strokeWidth="5" />
        <path d="M176 196H160" stroke="#fbbf24" strokeWidth="5" markerEnd="url(#arrowQubit)" />
        <text x="132" y="176" fill="#fcd34d" fontSize="11" fontWeight="800">
          MICROWAVE PULSE
        </text>
        <text x="132" y="194" fill="#fcd34d" fontSize="10">
          ~4–8 GHz / gate
        </text>

        <path d="M380 264C420 264 442 286 452 316" fill="none" stroke="url(#qubitResonator)" strokeWidth="5" />
        <text x="386" y="246" fill="#5eead4" fontSize="11" fontWeight="800">
          READOUT RESONATOR
        </text>
        <text x="386" y="264" fill="#7dd3fc" fontSize="10">
          dispersive shift → 0/1
        </text>

        <circle cx="620" cy="250" r="118" fill="#0b0d18" stroke="#a986f8" strokeWidth="2" />
        <ellipse cx="620" cy="250" rx="82" ry="34" fill="none" stroke="#6b5a92" strokeWidth="2" />
        <line x1="620" y1="132" x2="620" y2="368" stroke="#6b5a92" strokeWidth="2" />
        <line x1="538" y1="250" x2="702" y2="250" stroke="#6b5a92" strokeWidth="2" />
        <circle cx="620" cy="180" r="10" fill="#c4b5fd" stroke="#e9ddff" strokeWidth="2" />
        <text x="620" y="112" textAnchor="middle" fill="#e9ddff" fontSize="12" fontWeight="900">
          BLOCH SPHERE
        </text>
        <text x="620" y="400" textAnchor="middle" fill="#b9c4d6" fontSize="11">
          state vector / amplitudes / phase
        </text>
        <text x="620" y="418" textAnchor="middle" fill="#8b97ab" fontSize="10">
          measured as 0 or 1
        </text>

        <text x="400" y="470" textAnchor="middle" fill="#b9c4d6" fontSize="12">
          A qubit is a physical two-level system, not a light switch.
        </text>
      </svg>

      <div className="absolute left-4 top-4 rounded-full border border-white/20 bg-black/55 px-3 py-1 text-[9px] font-black uppercase tracking-[0.16em] text-white/90 backdrop-blur-md">
        Layer 05 / Qubit
      </div>
      <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/15 bg-black/65 p-3 text-white backdrop-blur-md">
        <p className="text-[9px] font-black uppercase tracking-[0.18em] text-violet-300">
          Superposition · gates · readout · measurement
        </p>
        <p className="mt-1 text-xs font-semibold sm:text-sm">
          The qubit is where quantum information lives; the chip is where it is housed.
        </p>
      </div>
    </div>
  );
}

function TetronDiagram() {
  return (
    <svg
      viewBox="0 0 760 430"
      className="mt-4 h-auto w-full"
      role="img"
      aria-label="Schematic of a Majorana tetron: two superconducting nanowires with Majorana zero modes at the ends, a perpendicular trivial wire, and quantum dots for measurement"
    >
      <defs>
        <linearGradient id="tetronWire" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#60a5fa" />
          <stop offset="1" stopColor="#a78bfa" />
        </linearGradient>
        <linearGradient id="tetronTrivial" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#67e8f9" />
          <stop offset="1" stopColor="#5eead4" />
        </linearGradient>
        <radialGradient id="tetronGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fbbf24" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fbbf24" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect x="20" y="20" width="720" height="390" rx="26" fill="#0b0d18" stroke="#33405a" strokeWidth="2" />
      <text x="380" y="54" textAnchor="middle" fill="#e9ddff" fontSize="15" fontWeight="900">
        THE TETRON: TWO NANOWIRES, FOUR ENDS
      </text>

      <path d="M120 190H640" stroke="url(#tetronWire)" strokeWidth="16" strokeLinecap="round" />
      <path d="M120 270H640" stroke="url(#tetronWire)" strokeWidth="16" strokeLinecap="round" />
      <path d="M380 120V340" stroke="url(#tetronTrivial)" strokeWidth="12" strokeLinecap="round" />

      <g fill="#fbbf24">
        <circle cx="120" cy="190" r="15" fill="url(#tetronGlow)" />
        <circle cx="120" cy="190" r="7" />
        <circle cx="640" cy="190" r="15" fill="url(#tetronGlow)" />
        <circle cx="640" cy="190" r="7" />
        <circle cx="120" cy="270" r="15" fill="url(#tetronGlow)" />
        <circle cx="120" cy="270" r="7" />
        <circle cx="640" cy="270" r="15" fill="url(#tetronGlow)" />
        <circle cx="640" cy="270" r="7" />
      </g>
      <text x="380" y="108" textAnchor="middle" fill="#fcd34d" fontSize="12" fontWeight="900">
        MAJORANA ZERO MODES AT THE WIRE ENDS
      </text>

      <text x="380" y="218" textAnchor="middle" fill="#bae6fd" fontSize="12">
        topological superconducting nanowire
      </text>
      <text x="470" y="384" textAnchor="middle" fill="#99f6e4" fontSize="12">
        perpendicular trivial superconducting wire
      </text>

      <g>
        <rect x="156" y="154" width="104" height="58" rx="12" fill="#1b1533" stroke="#c4b5fd" strokeWidth="2" />
        <text x="208" y="178" textAnchor="middle" fill="#e9ddff" fontSize="11" fontWeight="800">
          QUANTUM DOT
        </text>
        <text x="208" y="196" textAnchor="middle" fill="#b9a9d9" fontSize="10">
          parity readout
        </text>
        <path d="M260 183H300" stroke="#c4b5fd" strokeWidth="3" strokeDasharray="5 5" />
        <path d="M300 183H326" stroke="#c4b5fd" strokeWidth="3" />
        <path d="M316 176L330 183L316 190" fill="none" stroke="#c4b5fd" strokeWidth="3" />
        <path d="M300 192H326" stroke="#c4b5fd" strokeWidth="3" />
        <path d="M316 192L330 185L316 177" fill="none" stroke="#c4b5fd" strokeWidth="3" />
        <text x="368" y="180" fill="#b9c4d6" fontSize="10">
          digital switch
        </text>
        <path d="M380 183V190" stroke="#c4b5fd" strokeWidth="3" />
      </g>

      <path d="M520 240C560 240 586 252 606 278" fill="none" stroke="#5eead4" strokeWidth="4" markerEnd="url(#arrowTetron)" />
      <text x="500" y="230" fill="#5eead4" fontSize="11" fontWeight="800">
        MICROWAVE PROBE
      </text>

      <text x="380" y="408" textAnchor="middle" fill="#b9c4d6" fontSize="12">
        Two MZMs can encode parity; measurements enable control and error correction.
      </text>

      <defs>
        <marker id="arrowTetron" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" fill="#5eead4" />
        </marker>
      </defs>
    </svg>
  );
}

function VisualLayer({ id }: { id: LayerId }) {
  switch (id) {
    case 'system':
      return <WholeSystemVisual />;
    case 'cryostat':
      return <CryostatVisual />;
    case 'dilution':
      return <DilutionVisual />;
    case 'chip':
      return <ChipVisual />;
    case 'qubit':
      return <QubitVisual />;
  }
}

export function QuantumComputerView({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  const [active, setActive] = useState(0);
  const sectionRef = useRef<HTMLElement | null>(null);
  const chapterRefs = useRef<(HTMLDivElement | null)[]>([]);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });
  const zoom = useTransform(scrollYProgress, [0, 1], [1, reduceMotion ? 1 : 1.08]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const index = Number((entry.target as HTMLElement).dataset.index);
          if (Number.isFinite(index)) setActive(index);
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 },
    );

    chapterRefs.current.forEach((chapter) => {
      if (chapter) observer.observe(chapter);
    });

    return () => observer.disconnect();
  }, []);

  const jumpToChapter = (index: number) => {
    setActive(index);
    chapterRefs.current[index]?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'center',
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate('learn')}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--sage-border)] bg-[var(--sage-card-alt)] px-4 py-2 text-xs font-bold transition hover:border-[#1F5A4A]/40"
        >
          <ArrowLeft size={14} /> Back to Learn
        </button>
        <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
          <Microscope size={13} /> Deep research · Dec 13, 2026
        </span>
      </div>

      <header className="sage-card overflow-hidden p-5 sm:p-7">
        <div className="grid items-center gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
              <Layers size={13} /> Inside the machine
            </span>
            <h1 className="max-w-3xl text-4xl font-black leading-[0.98] tracking-tight sm:text-5xl">
              A quantum computer is mostly a very cold, very wired lab.
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed opacity-85 sm:text-base">
              The qubit chip is tiny. The machine around it is not: a dilution refrigerator,
              a forest of microwave wiring, room-temperature control electronics, vacuum,
              shielding, and a classical host computer. Scroll down to zoom from the outside
              of the system to the qubit—and then look at Microsoft&apos;s Majorana 1 and
              Majorana 2, a different route to a quantum processor.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="#tour"
                className="btn-sage inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm"
              >
                Start the zoom tour
                <ChevronDown size={16} />
              </a>
              <a
                href="#majorana"
                className="inline-flex items-center gap-2 rounded-full border border-violet-400/40 bg-violet-500/10 px-5 py-3 text-sm font-bold text-violet-700 transition hover:bg-violet-500/20 dark:text-violet-300"
              >
                Jump to Majorana 1 & 2
                <GitBranch size={16} />
              </a>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-black shadow-2xl">
            <img
              src="/images/ibm-quantum-system-one.jpg"
              alt="IBM Quantum System One, a golden chandelier-like dilution refrigerator housing a superconducting quantum computer"
              className="h-[320px] w-full object-cover sm:h-[410px]"
              loading="eager"
              decoding="async"
              fetchPriority="high"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent p-4 text-white">
              <p className="text-xs font-black uppercase tracking-[0.16em] text-violet-300">
                Real hardware / one example
              </p>
              <p className="mt-1 text-sm font-bold">IBM Quantum System One</p>
              <p className="mt-1 text-[11px] leading-relaxed text-white/75">
                The golden chandelier is the dilution refrigerator; the quantum chip sits at
                the bottom. The whole system includes control electronics and a classical
                host.
              </p>
              <p className="mt-2 text-[10px] leading-relaxed text-white/55">
                Image: IBM Research, CC BY 2.0, via Wikimedia Commons. Cropped for layout.
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="sage-card p-4">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-violet-500/15 text-violet-700 dark:text-violet-300">
              <Cpu size={18} />
            </span>
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider opacity-60">Chip</p>
              <p className="mt-1 text-sm font-black">~millimetres</p>
              <p className="mt-1 text-xs leading-relaxed opacity-75">
                The qubit die/package is small; the machine around it is large.
              </p>
            </div>
          </div>
        </div>
        <div className="sage-card p-4">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-teal-500/15 text-teal-700 dark:text-teal-300">
              <Layers size={18} />
            </span>
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider opacity-60">Cryostat</p>
              <p className="mt-1 text-sm font-black">~metres / chandelier</p>
              <p className="mt-1 text-xs leading-relaxed opacity-75">
                Nested cold plates, vacuum, shielding, and wiring.
              </p>
            </div>
          </div>
        </div>
        <div className="sage-card p-4">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300">
              <Scale size={18} />
            </span>
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider opacity-60">Room</p>
              <p className="mt-1 text-sm font-black">~metres / racks + host</p>
              <p className="mt-1 text-xs leading-relaxed opacity-75">
                Control electronics and a normal classical computer.
              </p>
            </div>
          </div>
        </div>
      </div>

      <section className="sage-card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-black">The short version</h2>
            <p className="mt-1 text-sm opacity-75">
              A quantum computer is a hybrid classical-quantum system.
            </p>
          </div>
          <SectionDetails
            label="The short version"
            details="The QPU chip holds the qubits and on-chip circuitry. The cryostat cools them. Room-temperature electronics generate and measure signals. A classical host compiles the program and post-processes results."
          />
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-[var(--sage-border)] bg-[var(--sage-card-alt)] p-4">
            <p className="text-[10px] font-black uppercase tracking-wider text-violet-700 dark:text-violet-300">
              QPU chip
            </p>
            <p className="mt-1 text-sm font-black">The quantum data plane</p>
            <p className="mt-1 text-xs leading-relaxed opacity-80">
              Qubits, couplers, resonators, and wiring. It is small, cold, and fragile.
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--sage-border)] bg-[var(--sage-card-alt)] p-4">
            <p className="text-[10px] font-black uppercase tracking-wider text-teal-700 dark:text-teal-300">
              Cryostat + control
            </p>
            <p className="mt-1 text-sm font-black">The cold, wired support system</p>
            <p className="mt-1 text-xs leading-relaxed opacity-80">
              It keeps qubits cold, shields them from noise, and delivers/measures signals.
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--sage-border)] bg-[var(--sage-card-alt)] p-4">
            <p className="text-[10px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-300">
              Classical host
            </p>
            <p className="mt-1 text-sm font-black">The normal computer</p>
            <p className="mt-1 text-xs leading-relaxed opacity-80">
              It compiles algorithms, schedules control, and turns readout bits into answers.
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--sage-border)] bg-[var(--sage-card-alt)] p-4">
            <p className="text-[10px] font-black uppercase tracking-wider text-violet-700 dark:text-violet-300">
              Not a faster CPU
            </p>
            <p className="mt-1 text-sm font-black">A different kind of processor</p>
            <p className="mt-1 text-xs leading-relaxed opacity-80">
              Qubits use superposition, entanglement, and interference; useful only for
              certain problems and with error correction.
            </p>
          </div>
        </div>
        <div className="mt-4 rounded-2xl border-l-4 border-violet-400 bg-violet-500/10 p-4 text-sm leading-relaxed">
          <span className="font-black">The key mental model:</span> the chip is like a CPU/GPU
          package, the cryostat is like the cooling/power subsystem, and the control racks are
          like the motherboard and instrumentation around it. But the “cores” are qubits, and
          the chip is not a general-purpose CPU.
        </div>
      </section>

      <section id="tour" ref={sectionRef} className="scroll-mt-28 space-y-4">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
              <Microscope size={13} /> Scroll tour
            </span>
            <h2 className="mt-2 text-2xl font-black sm:text-3xl">
              Zoom from the room to the qubit
            </h2>
            <p className="mt-1 max-w-3xl text-sm opacity-75">
              On desktop, the visual stays fixed while the notes scroll. On mobile, the
              panels stack. Each layer names what the part is, what it does, and what it is
              like in a normal computer.
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-black uppercase tracking-wider opacity-60">
              Layer {active + 1} / {LAYERS.length}
            </p>
            <p className="text-xs font-bold opacity-80">{LAYERS[active]?.title}</p>
          </div>
        </header>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)]">
          <div className="space-y-3 lg:sticky lg:top-6 lg:self-start">
            <div className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-[#07090F] shadow-2xl">
              <motion.div
                style={{ scale: zoom }}
                className="absolute inset-0 will-change-transform"
              >
                {LAYERS.map((layer, index) => (
                  <div
                    key={layer.id}
                    aria-hidden={active !== index}
                    className={`absolute inset-0 transition-opacity duration-700 ${
                      active === index ? 'opacity-100' : 'pointer-events-none opacity-0'
                    }`}
                  >
                    <VisualLayer id={layer.id} />
                  </div>
                ))}
              </motion.div>
              <div className="absolute left-4 top-4 rounded-full border border-white/20 bg-black/55 px-3 py-1 text-[9px] font-black uppercase tracking-[0.16em] text-white/90 backdrop-blur-md">
                Live view · Layer {active + 1}
              </div>
              <div className="absolute inset-x-4 bottom-4 h-1 overflow-hidden rounded-full bg-white/15">
                <motion.div
                  className="h-full origin-left rounded-full bg-violet-400"
                  style={{ scaleX: scrollYProgress }}
                />
              </div>
            </div>
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => jumpToChapter(Math.max(0, active - 1))}
                disabled={active === 0}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--sage-border)] bg-[var(--sage-card-alt)] px-3 py-1.5 text-[11px] font-bold transition hover:border-[#1F5A4A]/40 disabled:opacity-40"
              >
                Previous
              </button>
              <p className="text-[10px] font-bold uppercase tracking-wider opacity-60">
                {LAYERS[active]?.kicker}
              </p>
              <button
                type="button"
                onClick={() => jumpToChapter(Math.min(LAYERS.length - 1, active + 1))}
                disabled={active === LAYERS.length - 1}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--sage-border)] bg-[var(--sage-card-alt)] px-3 py-1.5 text-[11px] font-bold transition hover:border-[#1F5A4A]/40 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {LAYERS.map((layer, index) => (
              <div
                key={layer.id}
                ref={(element) => {
                  chapterRefs.current[index] = element;
                }}
                data-index={index}
                className="sage-card p-5 transition-opacity duration-300 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-violet-700 dark:text-violet-300">
                      Layer {layer.number} / {layer.kicker}
                    </p>
                    <h3 className="mt-1 text-2xl font-black">{layer.title}</h3>
                  </div>
                  <span className="rounded-full border border-[var(--sage-border)] bg-[var(--sage-card-alt)] px-3 py-1 text-[10px] font-bold opacity-80">
                    {layer.temp}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed opacity-85">{layer.description}</p>
                <div className="mt-4 grid gap-2">
                  <div className="rounded-2xl border border-[var(--sage-border)] bg-[var(--sage-card-alt)] p-3">
                    <p className="text-[10px] font-black uppercase tracking-wider opacity-60">
                      What it does
                    </p>
                    <p className="mt-1 text-sm leading-relaxed">{layer.does}</p>
                  </div>
                  <div className="rounded-2xl border border-violet-400/30 bg-violet-500/10 p-3">
                    <p className="text-[10px] font-black uppercase tracking-wider text-violet-700 dark:text-violet-300">
                      Classical analogy
                    </p>
                    <p className="mt-1 text-sm leading-relaxed">{layer.analogy}</p>
                  </div>
                </div>
                <ul className="mt-3 grid gap-1.5 text-xs leading-relaxed opacity-80">
                  {layer.points.map((point) => (
                    <li key={point}>• {point}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="majorana" className="scroll-mt-28 space-y-4">
        <header className="sage-card p-5 sm:p-7">
          <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
            <GitBranch size={13} /> Quantum processor / topological qubits
          </span>
          <h2 className="mt-3 text-2xl font-black sm:text-3xl">
            Microsoft&apos;s Majorana 1 & 2: a different route to a qubit
          </h2>
          <p className="mt-2 max-w-4xl text-sm leading-relaxed opacity-85">
            IBM and Google use superconducting transmons. Microsoft is pursuing a different
            idea: topological superconductivity and Majorana zero modes. The promise is a
            qubit whose information is spread across a nonlocal property, so local noise is
            less likely to destroy it. The reality is that this is still an active research
            and engineering claim, with unresolved questions about whether the devices show
            Majorana zero modes.
          </p>

          <div className="mt-5 grid gap-3 lg:grid-cols-2">
            <article className="rounded-2xl border border-violet-400/30 bg-violet-500/10 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[10px] font-black uppercase tracking-wider text-violet-700 dark:text-violet-300">
                  Majorana 1
                </p>
                <span className="rounded-full border border-violet-400/30 bg-black/20 px-2 py-1 text-[10px] font-bold">
                  Announced Feb 19, 2025
                </span>
              </div>
              <h3 className="mt-2 text-lg font-black">Eight topological qubits on a path to a million</h3>
              <p className="mt-2 text-xs leading-relaxed opacity-85">
                Microsoft described Majorana 1 as the first QPU powered by a Topological Core,
                with eight topological qubits on a chip designed to scale to one million. It
                uses indium arsenide (semiconductor) and aluminum (superconductor), and a
                gate-defined device called a tetron. Control is measurement-based: digital
                pulses connect/disconnect quantum dots, and microwave reflectometry reads
                parity. Microsoft is pursuing a fault-tolerant prototype through DARPA&apos;s
                US2QC program.
              </p>
              <ul className="mt-3 grid gap-1.5 text-[11px] leading-relaxed opacity-80">
                <li>• Topoconductor / topological superconductivity; Majorana zero modes at wire ends.</li>
                <li>• 8 qubits demonstrated; chip designed for ~1 million.</li>
                <li>• Measurement-based control and single-shot parity readout.</li>
                <li>• Status: company claim under scrutiny; the 2025 Nature paper did not by itself prove the states are topological.</li>
              </ul>
            </article>

            <article className="rounded-2xl border border-teal-400/30 bg-teal-500/10 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[10px] font-black uppercase tracking-wider text-teal-700 dark:text-teal-300">
                  Majorana 2
                </p>
                <span className="rounded-full border border-teal-400/30 bg-black/20 px-2 py-1 text-[10px] font-bold">
                  Announced Jun 2, 2026
                </span>
              </div>
              <h3 className="mt-2 text-lg font-black">A longer-lived InAs–Pb tetron, with a 2029 target</h3>
              <p className="mt-2 text-xs leading-relaxed opacity-85">
                Majorana 2 replaces aluminum with lead as the superconductor and updates the
                semiconductor stack to indium arsenide / indium arsenide antimonide. Microsoft
                reports a mean Z-parity lifetime above 20 seconds (the technical paper reports
                22 ± 1 s), versus 1–12 ms for Majorana 1—more than 1,000× improvement. The
                topological gap is reported as more than double; operations are ~1 microsecond;
                qubits are ~1/100 mm. The company is aiming for a scalable quantum computer by
                2029 and continues DARPA benchmarking.
              </p>
              <ul className="mt-3 grid gap-1.5 text-[11px] leading-relaxed opacity-80">
                <li>• Lead superconductor; larger parent gap; &gt;2× topological gap in Microsoft&apos;s reported results.</li>
                <li>• &gt;20 s mean Z-parity lifetime (22 ± 1 s) vs 1–12 ms; some instances exceed a minute.</li>
                <li>• Multi-tetron device; a four-tetron array was used for the published demonstration (some reporting describes a 12-qubit chip).</li>
                <li>• AI-assisted materials/fabrication/measurement; paper is a preprint at launch, not peer-reviewed.</li>
              </ul>
            </article>
          </div>
        </header>

        <div className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="sage-card p-5">
            <h3 className="text-xl font-black">What is a Majorana zero mode?</h3>
            <p className="mt-2 text-sm leading-relaxed opacity-85">
              A Majorana zero mode is a quasiparticle trapped at a defect or end of a
              topological superconductor. It is its own antiparticle, and pairs of them can
              store quantum information in parity—whether a wire contains an even or odd
              number of electrons. Microsoft&apos;s tetron uses two topological nanowires with
              Majorana zero modes at their ends, connected by a perpendicular trivial
              superconducting wire. The goal is to encode information nonlocally so that
              local disturbances are less likely to flip it.
            </p>
            <TetronDiagram />
            <div className="mt-3 rounded-2xl border border-violet-400/30 bg-violet-500/10 p-3 text-sm leading-relaxed">
              <span className="font-black">Analogy:</span> a classical bit is a light switch;
              a Majorana qubit is more like a shared parity property spread across a pair of
              modes—more like a knot in a rope than a scratch on the rope. A knot is harder
              to change accidentally, but you still have to tie and untie it deliberately.
            </div>
          </div>

          <div className="space-y-4">
            <div className="sage-card p-5">
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-teal-500/15 text-teal-700 dark:text-teal-300">
                  <ShieldCheck size={18} />
                </span>
                <div>
                  <h3 className="text-lg font-black">What Microsoft reports</h3>
                  <p className="mt-1 text-xs leading-relaxed opacity-85">
                    A materials improvement that produces a much longer parity lifetime. The
                    Z-parity lifetime is the time an even/odd parity state survives before a
                    stray quasiparticle flips it. Microsoft says the result is more than 1,000×
                    better than Majorana 1, with microsecond operations and a topological gap
                    more than double.
                  </p>
                </div>
              </div>
            </div>
            <div className="sage-card p-5">
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300">
                  <AlertTriangle size={18} />
                </span>
                <div>
                  <h3 className="text-lg font-black">What remains open</h3>
                  <p className="mt-1 text-xs leading-relaxed opacity-85">
                    The 2026 paper reports a Z-parity lifetime in a tetron; it does not show
                    X measurements, quantum gates, entanglement, or a logical qubit. The
                    topological interpretation is still contested, and independent replication
                    is needed. A long parity lifetime is not the same as a full logical qubit,
                    and a 2029 roadmap is a target, not a guarantee.
                  </p>
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-l-4 border-amber-400 bg-amber-500/10 p-4 text-sm leading-relaxed">
              <p className="text-[10px] font-black uppercase tracking-wider text-amber-800 dark:text-amber-300">
                Research note
              </p>
              <p className="mt-1">
                The Majorana 2 technical paper was posted on arXiv and Microsoft&apos;s site in
                June 2026 and had not been peer-reviewed at launch. The Majorana 1 work was
                peer-reviewed, but independent physicists questioned whether its data
                demonstrate Majorana zero modes; Microsoft disputed that interpretation. This
                page labels company claims and keeps the verification question visible.
              </p>
            </div>
          </div>
        </div>

        <div className="sage-card overflow-hidden p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-xl font-black">Majorana 1 vs Majorana 2</h3>
              <p className="mt-1 text-xs opacity-75">
                The headline numbers are Microsoft&apos;s reported results; the caveats matter.
              </p>
            </div>
            <SectionDetails
              label="Majorana 1 vs 2"
              details="Majorana 1 (2025) used aluminum and InAs; Majorana 2 (2026) uses lead and an InAs/InAsSb stack, with a reported >20 s Z-parity lifetime and a 2029 target. Both are topological qubit efforts, not IBM/Google transmons."
            />
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--sage-border)] text-[10px] uppercase tracking-wider opacity-70">
                  <th className="py-2 pr-3 font-black">Detail</th>
                  <th className="py-2 pr-3 font-black">Majorana 1</th>
                  <th className="py-2 font-black">Majorana 2</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-[var(--sage-border)]">
                  <td className="py-3 pr-3 font-bold">Announced</td>
                  <td className="py-3 pr-3">Feb 19, 2025</td>
                  <td className="py-3">Jun 2, 2026</td>
                </tr>
                <tr className="border-b border-[var(--sage-border)]">
                  <td className="py-3 pr-3 font-bold">Qubits / scale</td>
                  <td className="py-3 pr-3">8 topological qubits on a chip designed for ~1 million</td>
                  <td className="py-3">Multi-tetron device; four-tetron array in the published demonstration (some reporting says 12 qubits)</td>
                </tr>
                <tr className="border-b border-[var(--sage-border)]">
                  <td className="py-3 pr-3 font-bold">Superconductor</td>
                  <td className="py-3 pr-3">Aluminum</td>
                  <td className="py-3">Lead</td>
                </tr>
                <tr className="border-b border-[var(--sage-border)]">
                  <td className="py-3 pr-3 font-bold">Semiconductor stack</td>
                  <td className="py-3 pr-3">Indium arsenide (InAs)</td>
                  <td className="py-3">InAs + InAsSb (with GaSb substrate in the paper)</td>
                </tr>
                <tr className="border-b border-[var(--sage-border)]">
                  <td className="py-3 pr-3 font-bold">Key reported metric</td>
                  <td className="py-3 pr-3">1–12 ms Z-parity lifetimes in earlier aluminum devices</td>
                  <td className="py-3">&gt;20 s mean Z-parity lifetime (22 ± 1 s); &gt;1,000× improvement</td>
                </tr>
                <tr className="border-b border-[var(--sage-border)]">
                  <td className="py-3 pr-3 font-bold">Topology / gap</td>
                  <td className="py-3 pr-3">Topological qubit; tetron; topological gap</td>
                  <td className="py-3">Larger topological gap (&gt;2× reported); ~70 µeV top quintile vs ~30 µeV</td>
                </tr>
                <tr className="border-b border-[var(--sage-border)]">
                  <td className="py-3 pr-3 font-bold">Control / readout</td>
                  <td className="py-3 pr-3">Measurement-based; digital pulses + microwave reflectometry</td>
                  <td className="py-3">Same measurement-based approach; magic-state preparation mentioned</td>
                </tr>
                <tr className="border-b border-[var(--sage-border)]">
                  <td className="py-3 pr-3 font-bold">Status / caveat</td>
                  <td className="py-3 pr-3">DARPA US2QC final phase; Nature paper did not by itself prove topological states; independent debate</td>
                  <td className="py-3">Preprint at launch; Z-only parity lifetime; no X/gates/entanglement in the paper; independent verification open; 2029 target</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="sage-card p-5">
            <h3 className="text-xl font-black">What would count as proof?</h3>
            <ul className="mt-3 grid gap-2 text-sm leading-relaxed opacity-85">
              <li>• Independent replication of the Majorana signatures, not only the company&apos;s proprietary protocol.</li>
              <li>• Both Z and X measurements, two-qubit gates/entanglement, and demonstrated braiding or measurement-based braiding.</li>
              <li>• A logical qubit: adding qubits for error correction reduces the logical error rate.</li>
              <li>• Peer review, transparent data, and benchmarks against other qubit modalities.</li>
              <li>• A credible path from a few devices to a scalable, wired, cooled processor.</li>
            </ul>
          </div>
          <div className="sage-card p-5">
            <h3 className="text-xl font-black">Why it matters—and why to stay skeptical</h3>
            <p className="mt-2 text-sm leading-relaxed opacity-85">
              If topological qubits deliver, they could offer hardware-level protection,
              small qubit footprints, and digital control—potentially simplifying the path to
              fault tolerance. That would be a major scientific and engineering milestone.
              But the field has a long history of extraordinary claims and contested evidence,
              including a 2018 paper that was retracted. The right posture is informed
              enthusiasm: track independent results and logical-qubit demonstrations, not just
              lifetime headlines.
            </p>
            <div className="mt-3 rounded-2xl border border-[var(--sage-border)] bg-[var(--sage-card-alt)] p-3 text-sm leading-relaxed">
              <span className="font-black">Bottom line:</span> Majorana 1 and 2 are real
              devices and real materials-science results. Whether they are topological qubits
              is still the open question.
            </div>
          </div>
        </div>
      </section>

      <section className="sage-card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-black">Sources & research notes</h2>
            <p className="mt-1 text-sm opacity-75">
              Deep research completed Dec 13, 2026. Company claims are labeled; independent
              verification is separated.
            </p>
          </div>
          <BookOpen className="h-6 w-6 opacity-60" />
        </div>
        <ol className="mt-4 grid gap-2 text-[11px] leading-relaxed">
          {SOURCES.map((source, index) => (
            <li key={source.href} className="flex gap-2">
              <span className="font-mono opacity-60">{index + 1}.</span>
              <span>
                <a
                  href={source.href}
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-violet-700 hover:underline dark:text-violet-300"
                >
                  {source.title}
                </a>{' '}
                <span className="opacity-70">— {source.note}</span>{' '}
                <ExternalLink className="ml-1 inline-block h-3 w-3 align-[-0.5em]" />
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-[10px] leading-relaxed opacity-60">
          Image credit: “IBM Q system (Fraunhofer 2).jpg” by IBM Research, via Wikimedia
          Commons, licensed CC BY 2.0. Cropped for layout. The image is an example of a
          commercial superconducting quantum computer, not a schematic of Microsoft&apos;s
          Majorana devices.
        </p>
      </section>
    </div>
  );
}