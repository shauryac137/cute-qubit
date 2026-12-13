import type { QubiMood } from '../components/QubiMascot';

export type StageId = 'room' | '4k' | '1k' | '100mk' | '10mk';
export type ChapterFocus = StageId | 'overview';
export type ExplorerViewMode = 'explorer' | 'sage';
export type FinaleChipType = 'transmon' | 'majorana';

export const HARDWARE_MODE_KEY = 'cute_qubit_hardware_mode';
export const HARDWARE_LESSON_ID = 'hardware-cryostat';

export function loadHardwareMode(): ExplorerViewMode {
  try {
    const saved = window.localStorage.getItem(HARDWARE_MODE_KEY);
    return saved === 'sage' ? 'sage' : 'explorer';
  } catch {
    return 'explorer';
  }
}

export interface ThermalStage {
  id: StageId;
  order: number;
  title: string;
  explorerTitle: string;
  explorerText: string;
  explorerFunFact: string;
  sageText: string;
  sageSignalNote: string;
  qubiMood: QubiMood;
  temperature: string;
  celsius: string;
  accentHex: string;
  badgeTextHex: string;
  y3d: number;
  radius3d: number;
  cameraTargetY: number;
  cameraDistance: number;
}

export interface ScrollChapter {
  id: string;
  focus: ChapterFocus;
  eyebrow: string;
  explorerHeading: string;
  explorerBody: string;
  explorerFunFact?: string;
  sageHeading: string;
  sageBody: string;
  sageDetail?: string;
  isFinale?: boolean;
}

export interface SignalStep {
  id: string;
  stageId: StageId;
  direction: 'down' | 'qubit' | 'up';
  t: number;
}

export const THERMAL_STAGES: ThermalStage[] = [
  {
    id: 'room',
    order: 1,
    title: 'Room Temperature Layer',
    explorerTitle: 'Mission Control',
    explorerText:
      "This is where the computer's brain sends instructions down to the qubits, like a coach calling plays from the sideline.",
    explorerFunFact:
      "Even though it's room temperature here, the qubits way down below are colder than outer space!",
    sageText:
      'Classical host computers, FPGAs, DACs/ADCs, and microwave generators synthesize nanosecond 4–8 GHz control pulses and run DSP demodulation on returning readout shots.',
    sageSignalNote:
      'Downlink: Shapes microwave gate pulses · Uplink: Digitizes I/Q echoes into 0 or 1.',
    qubiMood: 'awake',
    temperature: '300 K',
    celsius: '27 °C',
    accentHex: '#F59E0B',
    badgeTextHex: '#FDE68A',
    y3d: 2.55,
    radius3d: 2.02,
    cameraTargetY: 2.45,
    cameraDistance: 5.8,
  },
  {
    id: '4k',
    order: 2,
    title: '4K Stage',
    explorerTitle: 'The Freezer Room',
    explorerText:
      "It's about as cold as liquid air here! This layer cleans up the signals so no noisy 'static' sneaks down and confuses the qubits.",
    explorerFunFact:
      '4 Kelvin is colder than anywhere on Earth — even colder than Antarctica in winter.',
    sageText:
      'A pulse-tube cryocooler anchors input coaxial lines at 4 K, while -20 dB attenuators and band-pass RF filters suppress room-temperature thermal photons before they reach lower stages.',
    sageSignalNote:
      'Downlink: -20 dB attenuation & RF band-pass filtering · Uplink: Thermalized coax feedthrough.',
    qubiMood: 'superposition',
    temperature: '4 K',
    celsius: '-269 °C',
    accentHex: '#FBBF24',
    badgeTextHex: '#FEF3C7',
    y3d: 1.4,
    radius3d: 1.84,
    cameraTargetY: 1.38,
    cameraDistance: 5.5,
  },
  {
    id: '1k',
    order: 3,
    title: '1K Stage',
    explorerTitle: 'The Deep Freeze',
    explorerText:
      'Colder than space itself. This layer blocks invisible heat glow that could bump the qubits out of their quantum state.',
    explorerFunFact:
      "Even a tiny bit of stray warmth here could accidentally 'wake up' a qubit before it's supposed to.",
    sageText:
      'The helium-3/helium-4 still plate thermally anchors inner and outer coax conductors and uses Eccosorb infrared filters to absorb high-frequency radiation that could break Cooper pairs and cause decoherence.',
    sageSignalNote:
      'Downlink: Thermal anchoring & IR photon absorption · Uplink: Low-thermal-load return coax.',
    qubiMood: 'superposition',
    temperature: '1 K',
    celsius: '-272 °C',
    accentHex: '#38BDF8',
    badgeTextHex: '#BAE6FD',
    y3d: 0.2,
    radius3d: 1.6,
    cameraTargetY: 0.22,
    cameraDistance: 5.1,
  },
  {
    id: '100mk',
    order: 4,
    title: '100 mK Stage',
    explorerTitle: 'The Quiet Zone',
    explorerText:
      "Signals get a boost here from super-sensitive amplifiers, and one-way 'doors' make sure signals don't bounce back and cause trouble.",
    explorerFunFact: 'This is 3,000 times colder than a winter day.',
    sageText:
      'Lossless superconducting NbTi wiring carries microwave pulses without ohmic heating, while magnetic isolation circulators route ultra-faint readout echoes into cryogenic HEMT amplifiers and block back-noise.',
    sageSignalNote:
      'Downlink: Lossless NbTi superconducting feedlines · Uplink: Circulator isolation + HEMT boost.',
    qubiMood: 'sleepy',
    temperature: '100 mK',
    celsius: '-273.05 °C',
    accentHex: '#2DD4BF',
    badgeTextHex: '#99F6E4',
    y3d: -0.95,
    radius3d: 1.38,
    cameraTargetY: -0.92,
    cameraDistance: 4.7,
  },
  {
    id: '10mk',
    order: 5,
    title: '10 mK Stage (Core Quantum Layer)',
    explorerTitle: 'Where the Magic Happens',
    explorerText:
      "This is home for the qubits themselves — the tiny switches that do the quantum computing. It's the coldest, quietest spot in the whole machine.",
    explorerFunFact:
      'This spot is colder than deep outer space — one of the coldest places in the entire universe!',
    sageText:
      'Inside the magnetically shielded mixing chamber at 10 mK (~270× colder than deep space), Josephson-junction transmons, coupling buses, and readout resonators execute entangled gates with k_B T ≪ ℏω.',
    sageSignalNote:
      'Downlink: Drives |0⟩ ↔ |1⟩ & entangling gates · Uplink: Resonator shift imprints readout echo.',
    qubiMood: 'cheering',
    temperature: '10 mK',
    celsius: '-273.14 °C',
    accentHex: '#A855F7',
    badgeTextHex: '#E9D5FF',
    y3d: -2.05,
    radius3d: 1.15,
    cameraTargetY: -2.28,
    cameraDistance: 4.2,
  },
];

export const STAGE_BY_ID: Record<StageId, ThermalStage> = THERMAL_STAGES.reduce(
  (acc, stage) => {
    acc[stage.id] = stage;
    return acc;
  },
  {} as Record<StageId, ThermalStage>,
);

export const SCROLL_CHAPTERS: ScrollChapter[] = [
  {
    id: 'hook-scale',
    focus: 'overview',
    eyebrow: 'Scale · Millimetres → Metres → Room Size',
    explorerHeading: 'A quantum computer is mostly a very cold, very wired lab.',
    explorerBody:
      'The actual qubit chip is only millimetres wide—smaller than your fingernail. Surrounding it are metres of golden chandelier fridge and room-sized racks, all built to keep a tiny quantum core cold and quiet.',
    explorerFunFact:
      'Real machines like IBM Quantum System One and Microsoft Majorana 1 & 2 pack a fingernail-sized chip inside a multi-metre freezer.',
    sageHeading: 'A quantum computer is mostly a very cold, very wired lab.',
    sageBody:
      'From a millimetre-scale superconducting or topological die (IBM Quantum System One, Microsoft Majorana 1 & 2) up through a two-metre dilution cryostat to room-sized FPGA racks, nearly the entire machine is thermal and electromagnetic shielding.',
    sageDetail:
      'Scroll down to descend the thermal ladder from 300 K room temperature to the 10 mK quantum core.',
  },
  ...THERMAL_STAGES.map((stage) => ({
    id: `stage-${stage.id}`,
    focus: stage.id as ChapterFocus,
    eyebrow: `Layer ${stage.order} of ${THERMAL_STAGES.length} · ${stage.temperature}`,
    explorerHeading: stage.explorerTitle,
    explorerBody: stage.explorerText,
    explorerFunFact: stage.explorerFunFact,
    sageHeading: `${stage.title} (${stage.celsius})`,
    sageBody: stage.sageText,
    sageDetail: stage.sageSignalNote,
  })),
  {
    id: 'finale-whole-machine',
    focus: 'overview',
    eyebrow: 'The Full Picture · Millimetres to Metres',
    explorerHeading: "You've seen the whole machine.",
    explorerBody:
      'Five golden layers working together—from Mission Control at room temperature all the way down to the quietest, coldest corner of the lab—just so a handful of tiny qubits can compute.',
    explorerFunFact:
      'Every single golden plate and curly copper wire exists to protect fragile quantum states for a fraction of a second.',
    sageHeading: 'End-to-End Quantum Architecture.',
    sageBody:
      'Classical 300 K pulse control, 4 K attenuation, 1 K IR shielding, 100 mK HEMT amplification, and 10 mK Josephson coherence operate as one coupled thermal-microwave system.',
    sageDetail:
      'Watch the full round-trip microwave pulse travel from 300 K down to the 10 mK chip and back up.',
    isFinale: true,
  },
];

export const SIGNAL_STEPS: SignalStep[] = [
  { id: 'drive-300k', stageId: 'room', direction: 'down', t: 0.02 },
  { id: 'atten-4k', stageId: '4k', direction: 'down', t: 0.16 },
  { id: 'ir-1k', stageId: '1k', direction: 'down', t: 0.28 },
  { id: 'sc-100mk', stageId: '100mk', direction: 'down', t: 0.4 },
  { id: 'gate-10mk', stageId: '10mk', direction: 'qubit', t: 0.52 },
  { id: 'hemt-100mk', stageId: '100mk', direction: 'up', t: 0.68 },
  { id: 'return-4k', stageId: '4k', direction: 'up', t: 0.84 },
  { id: 'dsp-300k', stageId: 'room', direction: 'up', t: 0.98 },
];

export const FINALE_CHIPS: Record<
  FinaleChipType,
  { label: string; explorerNote: string; sageNote: string }
> = {
  transmon: {
    label: 'IBM Transmon',
    explorerNote:
      'Used inside IBM Quantum System One: tiny superconducting loops sit on a violet-lit chip at ~15 mK inside this golden fridge.',
    sageNote:
      'Fixed-frequency Al/AlOₓ/Al Josephson-junction transmons coupled by coplanar microwave resonators inside a multi-stage dilution cryostat.',
  },
  majorana: {
    label: 'Microsoft Majorana',
    explorerNote:
      'Used in Microsoft Majorana 1 & 2: special cyan nanowire bars act like armored qubits, tucked inside the same ultra-cold freezer.',
    sageNote:
      'InAs/Al topoconductor nanowire arrays hosting Majorana zero modes for topological parity protection, still requiring millikelvin cryogenics.',
  },
};

export function getNearestStepIndex(t: number): number {
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < SIGNAL_STEPS.length; i++) {
    const d = Math.abs(SIGNAL_STEPS[i].t - t);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  return bestIdx;
}
