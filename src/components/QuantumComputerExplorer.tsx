import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CheckCircle2, Compass, Flame, GraduationCap, Snowflake, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { QubiMascot } from './QubiMascot';
import {
  FINALE_CHIPS,
  HARDWARE_LESSON_ID,
  HARDWARE_MODE_KEY,
  SCROLL_CHAPTERS,
  SIGNAL_STEPS,
  STAGE_BY_ID,
  THERMAL_STAGES,
  getNearestStepIndex,
  loadHardwareMode,
  type ChapterFocus,
  type ExplorerViewMode,
  type FinaleChipType,
  type StageId,
} from '../data/cryostatStages';

gsap.registerPlugin(ScrollTrigger);

export interface QuantumComputerExplorerProps {
  completedLessons?: string[];
  onCompleteLesson?: (lessonId: string) => void;
  onNavigateToNoise?: () => void;
}

interface StageVisualTargets {
  meshes: THREE.Mesh[];
  baseColors: THREE.Color[];
  halo: THREE.Mesh | null;
}

function prefersReducedMotionActive(): boolean {
  if (typeof window === 'undefined') return false;
  const mediaReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const appReduced = Boolean(document.querySelector('.reduced-motion'));
  return mediaReduced || appReduced;
}

const STAGE_CHIME_FREQS: Record<StageId, number> = {
  room: 523.25,
  '4k': 440.0,
  '1k': 349.23,
  '100mk': 293.66,
  '10mk': 220.0,
};

function playCryoTone(
  ctxRef: React.MutableRefObject<AudioContext | null>,
  kind: 'stage' | 'warm' | 'finale',
  stageId?: StageId,
) {
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!ctxRef.current) ctxRef.current = new AudioCtx();
    const ctx = ctxRef.current;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const now = ctx.currentTime;

    const triggerNote = (freq: number, start: number, dur: number, type: OscillatorType, vol: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(vol, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    };

    if (kind === 'stage' && stageId) {
      const f = STAGE_CHIME_FREQS[stageId];
      triggerNote(f, now, 0.28, 'sine', 0.06);
      triggerNote(f * 1.5, now + 0.04, 0.22, 'triangle', 0.025);
    } else if (kind === 'warm') {
      triggerNote(145, now, 0.24, 'sawtooth', 0.035);
      triggerNote(132, now + 0.08, 0.2, 'triangle', 0.03);
    } else if (kind === 'finale') {
      [261.63, 329.63, 392.0, 523.25].forEach((freq, i) => {
        triggerNote(freq, now + i * 0.08, 0.35, 'sine', 0.05);
      });
    }
  } catch {
    // Ignore audio errors if blocked by browser autoplay policy
  }
}

function createProceduralCryoTextures(track: <T extends { dispose: () => void }>(item: T) => T) {
  // 1. Concentric lathe-turned brushed metal bump map for horizontal gold plates
  const radialCanvas = document.createElement('canvas');
  radialCanvas.width = 256;
  radialCanvas.height = 256;
  const rCtx = radialCanvas.getContext('2d');
  if (rCtx) {
    rCtx.fillStyle = '#808080';
    rCtx.fillRect(0, 0, 256, 256);
    for (let r = 4; r < 128; r += 2) {
      const shade = 105 + ((r * 37) % 48);
      rCtx.strokeStyle = `rgb(${shade},${shade},${shade})`;
      rCtx.lineWidth = 1;
      rCtx.beginPath();
      rCtx.arc(128, 128, r, 0, Math.PI * 2);
      rCtx.stroke();
    }
  }
  const radialBump = track(new THREE.CanvasTexture(radialCanvas));
  radialBump.colorSpace = THREE.NoColorSpace;

  // 2. Vertical brushed brass/copper grain for pillars & canisters
  const vertCanvas = document.createElement('canvas');
  vertCanvas.width = 128;
  vertCanvas.height = 128;
  const vCtx = vertCanvas.getContext('2d');
  if (vCtx) {
    vCtx.fillStyle = '#808080';
    vCtx.fillRect(0, 0, 128, 128);
    for (let x = 0; x < 128; x += 2) {
      const shade = 100 + ((x * 53) % 56);
      vCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
      vCtx.fillRect(x, 0, 1, 128);
    }
  }
  const verticalBump = track(new THREE.CanvasTexture(vertCanvas));
  verticalBump.wrapS = THREE.RepeatWrapping;
  verticalBump.wrapT = THREE.RepeatWrapping;
  verticalBump.colorSpace = THREE.NoColorSpace;

  // 3. Superconducting 10 mK qubit chip die pattern (gold bond pads + resonators + couplers)
  const chipCanvas = document.createElement('canvas');
  chipCanvas.width = 256;
  chipCanvas.height = 256;
  const cCtx = chipCanvas.getContext('2d');
  if (cCtx) {
    cCtx.fillStyle = '#0c0618';
    cCtx.fillRect(0, 0, 256, 256);

    // Subtle wafer grid
    cCtx.strokeStyle = 'rgba(168, 85, 247, 0.16)';
    cCtx.lineWidth = 1;
    for (let g = 16; g < 256; g += 24) {
      cCtx.beginPath();
      cCtx.moveTo(g, 0);
      cCtx.lineTo(g, 256);
      cCtx.moveTo(0, g);
      cCtx.lineTo(256, g);
      cCtx.stroke();
    }

    // Perimeter gold bond pads
    cCtx.fillStyle = '#fbbf24';
    for (let p = 24; p <= 220; p += 20) {
      cCtx.fillRect(p, 8, 10, 14);
      cCtx.fillRect(p, 234, 10, 14);
      cCtx.fillRect(8, p, 14, 10);
      cCtx.fillRect(234, p, 14, 10);
    }

    // Coplanar waveguide readout meanders (cyan/teal)
    cCtx.strokeStyle = '#2dd4bf';
    cCtx.lineWidth = 2.5;
    cCtx.beginPath();
    cCtx.moveTo(22, 128);
    for (let x = 38; x <= 218; x += 12) {
      cCtx.lineTo(x, x % 24 === 0 ? 114 : 142);
    }
    cCtx.lineTo(234, 128);
    cCtx.stroke();

    // Entanglement bus traces (violet)
    cCtx.strokeStyle = '#c084fc';
    cCtx.lineWidth = 3;
    cCtx.strokeRect(66, 66, 124, 124);
  }
  const chipMap = track(new THREE.CanvasTexture(chipCanvas));
  chipMap.colorSpace = THREE.SRGBColorSpace;

  // 4. Soft radial glow sprite for ambient cryogenic mist particles
  const dotCanvas = document.createElement('canvas');
  dotCanvas.width = 64;
  dotCanvas.height = 64;
  const dCtx = dotCanvas.getContext('2d');
  if (dCtx) {
    const grad = dCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.55)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    dCtx.fillStyle = grad;
    dCtx.fillRect(0, 0, 64, 64);
  }
  const particleMap = track(new THREE.CanvasTexture(dotCanvas));
  particleMap.colorSpace = THREE.SRGBColorSpace;

  // 5. Subtle studio backdrop gradient (deep cosmic-indigo to warm amber core haze)
  const bgCanvas = document.createElement('canvas');
  bgCanvas.width = 256;
  bgCanvas.height = 256;
  const bCtx = bgCanvas.getContext('2d');
  if (bCtx) {
    const bgGrad = bCtx.createLinearGradient(0, 0, 0, 256);
    bgGrad.addColorStop(0, '#04020a');
    bgGrad.addColorStop(0.38, '#0c081a');
    bgGrad.addColorStop(0.65, '#120b18');
    bgGrad.addColorStop(1, '#030207');
    bCtx.fillStyle = bgGrad;
    bCtx.fillRect(0, 0, 256, 256);
  }
  const backdropMap = track(new THREE.CanvasTexture(bgCanvas));
  backdropMap.colorSpace = THREE.SRGBColorSpace;

  return { radialBump, verticalBump, chipMap, particleMap, backdropMap };
}

export const QuantumComputerExplorer: React.FC<QuantumComputerExplorerProps> = ({
  completedLessons = [],
  onCompleteLesson,
  onNavigateToNoise,
}) => {
  const [viewMode, setViewMode] = useState<ExplorerViewMode>(() => loadHardwareMode());
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [finaleRotating, setFinaleRotating] = useState(false);
  const [thermalTestWarm, setThermalTestWarm] = useState(false);
  const [finaleChip, setFinaleChip] = useState<FinaleChipType>('transmon');
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [hoveredPart, setHoveredPart] = useState<{ label: string; hint: string } | null>(null);
  const [webglError, setWebglError] = useState(false);

  const chapterRefs = useRef<(HTMLElement | null)[]>([]);
  const narrativeColRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const activeChapter = SCROLL_CHAPTERS[activeChapterIdx] ?? SCROLL_CHAPTERS[0];
  const activeFocus: ChapterFocus = activeChapter.focus;
  const isFinale = Boolean(activeChapter.isFinale);
  const isCompleted = completedLessons.includes(HARDWARE_LESSON_ID);

  // Refs synced into the 60fps Three.js loop without re-creating the WebGL context
  const activeFocusRef = useRef<ChapterFocus>(activeFocus);
  const activeChapterIdxRef = useRef<number>(activeChapterIdx);
  const isFinaleRef = useRef<boolean>(isFinale);
  const viewModeRef = useRef<ExplorerViewMode>(viewMode);
  const finaleRotatingRef = useRef<boolean>(finaleRotating);
  const thermalTestWarmRef = useRef<boolean>(thermalTestWarm);
  const finaleChipRef = useRef<FinaleChipType>(finaleChip);
  const soundEnabledRef = useRef<boolean>(soundEnabled);
  const scrollRatioRef = useRef<number>(0);
  const finaleTimerRef = useRef<number | null>(null);
  const cameraGoalDirtyRef = useRef<boolean>(true);

  activeFocusRef.current = activeFocus;
  activeChapterIdxRef.current = activeChapterIdx;
  isFinaleRef.current = isFinale;
  viewModeRef.current = viewMode;
  finaleRotatingRef.current = finaleRotating;
  thermalTestWarmRef.current = thermalTestWarm && activeFocus === '10mk';
  finaleChipRef.current = finaleChip;
  soundEnabledRef.current = soundEnabled;

  // Persist mode selection
  useEffect(() => {
    try {
      window.localStorage.setItem(HARDWARE_MODE_KEY, viewMode);
    } catch {
      // Ignore storage errors
    }
  }, [viewMode]);

  // Flag camera transition & play optional audio chime when scroll chapter changes
  useEffect(() => {
    cameraGoalDirtyRef.current = true;
    if (activeFocus !== '10mk' && thermalTestWarm) {
      setThermalTestWarm(false);
    }
    if (soundEnabledRef.current && activeFocus !== 'overview') {
      playCryoTone(audioCtxRef, 'stage', activeFocus);
    }
  }, [activeChapterIdx, activeFocus, thermalTestWarm]);

  // Dramatic pause on finale before slow rotation + XP completion reward
  useEffect(() => {
    if (finaleTimerRef.current !== null) {
      window.clearTimeout(finaleTimerRef.current);
      finaleTimerRef.current = null;
    }

    if (!isFinale) {
      setFinaleRotating(false);
      return;
    }

    const delayMs = prefersReducedMotionActive() ? 150 : 750;
    finaleTimerRef.current = window.setTimeout(() => {
      setFinaleRotating(true);
      onCompleteLesson?.(HARDWARE_LESSON_ID);
      if (soundEnabledRef.current) {
        playCryoTone(audioCtxRef, 'finale');
      }
    }, delayMs);

    return () => {
      if (finaleTimerRef.current !== null) {
        window.clearTimeout(finaleTimerRef.current);
        finaleTimerRef.current = null;
      }
    };
  }, [isFinale, onCompleteLesson]);

  // GSAP ScrollTrigger across scrollytelling narrative sections + continuous scroll progress
  useEffect(() => {
    const ctx = gsap.context(() => {
      chapterRefs.current.forEach((el, idx) => {
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 58%',
          end: 'bottom 42%',
          onEnter: () => setActiveChapterIdx(idx),
          onEnterBack: () => setActiveChapterIdx(idx),
        });
      });

      if (narrativeColRef.current) {
        ScrollTrigger.create({
          trigger: narrativeColRef.current,
          start: 'top 60%',
          end: 'bottom 45%',
          onUpdate: (self) => {
            scrollRatioRef.current = self.progress;
          },
        });
      }
    });
    return () => ctx.revert();
  }, []);

  // Three.js Pinned Golden Chandelier Cryostat with scroll-driven zoom & stage spotlighting
  useEffect(() => {
    const container = canvasHostRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 540;
    const height = container.clientHeight || 560;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020105);
    scene.fog = new THREE.FogExp2(0x020105, 0.026);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.03);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.85;

    const camera = new THREE.PerspectiveCamera(37, width / height, 0.1, 60);
    camera.position.set(1.3, 0.25, 11.0);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.enableZoom = false; // Scroll drives the story rather than zooming the canvas trap
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI - 0.35;
    controls.target.set(0, -0.05, 0);
    controls.autoRotate = false;
    controls.autoRotateSpeed = 0.72;

    let userInteracting = false;
    const onControlStart = () => {
      userInteracting = true;
      cameraGoalDirtyRef.current = false;
    };
    const onControlEnd = () => {
      userInteracting = false;
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);

    // Warm golden-amber studio & core lighting
    scene.add(new THREE.AmbientLight(0x3a2608, 0.45));
    const coreAmber1 = new THREE.PointLight(0xff9e1b, 10, 9, 1.45);
    coreAmber1.position.set(0, 0.8, 0.2);
    scene.add(coreAmber1);
    const coreAmber2 = new THREE.PointLight(0xffca28, 7.5, 8, 1.45);
    coreAmber2.position.set(0, -0.85, -0.15);
    scene.add(coreAmber2);
    const keyWarm = new THREE.DirectionalLight(0xffe69a, 2.4);
    keyWarm.position.set(4.5, 5.5, 5);
    scene.add(keyWarm);
    const rimCool = new THREE.DirectionalLight(0x7dd3fc, 0.75);
    rimCool.position.set(-5, -2, -4);
    scene.add(rimCool);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const { radialBump, verticalBump, chipMap, particleMap, backdropMap } =
      createProceduralCryoTextures(track);

    // Atmospheric Dark Cryogenic Lab Backdrop Dome
    const backdropDome = new THREE.Mesh(
      track(new THREE.SphereGeometry(26, 32, 24)),
      track(
        new THREE.MeshBasicMaterial({
          map: backdropMap,
          side: THREE.BackSide,
          depthWrite: false,
        }),
      ),
    );
    scene.add(backdropDome);

    // Outer Cryostat Vacuum Chamber Enclosure (subtle dark brushed steel behind chandelier)
    const chamberGroup = new THREE.Group();
    const vacuumWall = new THREE.Mesh(
      track(new THREE.CylinderGeometry(2.65, 2.65, 6.9, 48, 1, true)),
      track(
        new THREE.MeshStandardMaterial({
          color: 0x0f172a,
          metalness: 0.82,
          roughness: 0.36,
          bumpMap: verticalBump,
          bumpScale: 0.004,
          transparent: true,
          opacity: 0.28,
          side: THREE.BackSide,
        }),
      ),
    );
    vacuumWall.position.y = -0.25;
    chamberGroup.add(vacuumWall);

    // Faint stainless weld/rib rings inside the outer vacuum vessel
    [2.65, 0.2, -2.35].forEach((ry) => {
      const rib = new THREE.Mesh(
        track(new THREE.TorusGeometry(2.62, 0.018, 10, 64)),
        track(
          new THREE.MeshBasicMaterial({
            color: 0x334155,
            transparent: true,
            opacity: 0.32,
          }),
        ),
      );
      rib.rotation.x = Math.PI / 2;
      rib.position.y = ry;
      chamberGroup.add(rib);
    });

    // Subtle concentric lab floor rings below the 10 mK shield
    [
      { r: 1.5, color: 0x7c3aed, opacity: 0.22 },
      { r: 2.3, color: 0x38bdf8, opacity: 0.16 },
      { r: 3.1, color: 0x334155, opacity: 0.2 },
    ].forEach(({ r, color, opacity }) => {
      const floorRing = new THREE.Mesh(
        track(new THREE.TorusGeometry(r, 0.012, 8, 64)),
        track(new THREE.MeshBasicMaterial({ color, transparent: true, opacity })),
      );
      floorRing.rotation.x = Math.PI / 2;
      floorRing.position.y = -3.55;
      chamberGroup.add(floorRing);
    });
    scene.add(chamberGroup);

    // Ambient Cryogenic Frost / Quantum Dust Particles drifting gently around the chamber
    const particleCount = 220;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);
    const colWarm = new THREE.Color(0xfbbf24);
    const colCool = new THREE.Color(0x38bdf8);
    const colCore = new THREE.Color(0xc084fc);

    for (let i = 0; i < particleCount; i++) {
      // Deterministic pseudo-random spread around the chandelier cylinder
      const seed1 = Math.sin(i * 12.9898) * 43758.5453;
      const seed2 = Math.sin(i * 78.233) * 19341.123;
      const seed3 = Math.sin(i * 45.164) * 91823.412;
      const u1 = seed1 - Math.floor(seed1);
      const u2 = seed2 - Math.floor(seed2);
      const u3 = seed3 - Math.floor(seed3);

      const angle = u1 * Math.PI * 2;
      const radius = 1.9 + u2 * 3.1;
      const py = -3.6 + u3 * 7.2;

      particlePositions[i * 3] = Math.cos(angle) * radius;
      particlePositions[i * 3 + 1] = py;
      particlePositions[i * 3 + 2] = Math.sin(angle) * radius;

      const c = py > 0.8 ? colWarm : py < -1.4 ? colCore : colCool;
      particleColors[i * 3] = c.r;
      particleColors[i * 3 + 1] = c.g;
      particleColors[i * 3 + 2] = c.b;
    }

    const particleGeo = track(new THREE.BufferGeometry());
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

    const particleSystem = new THREE.Points(
      particleGeo,
      track(
        new THREE.PointsMaterial({
          size: 0.14,
          map: particleMap,
          vertexColors: true,
          transparent: true,
          opacity: 0.45,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      ),
    );
    scene.add(particleSystem);

    const makeStageMaterial = (
      hex: number,
      metalness: number,
      roughness: number,
      bumpMap?: THREE.Texture,
      bumpScale = 0.008,
    ) =>
      track(
        new THREE.MeshStandardMaterial({
          color: hex,
          metalness,
          roughness,
          ...(bumpMap ? { bumpMap, bumpScale } : {}),
        }),
      );

    const stageTargets: Record<StageId, StageVisualTargets> = {
      room: { meshes: [], baseColors: [], halo: null },
      '4k': { meshes: [], baseColors: [], halo: null },
      '1k': { meshes: [], baseColors: [], halo: null },
      '100mk': { meshes: [], baseColors: [], halo: null },
      '10mk': { meshes: [], baseColors: [], halo: null },
    };

    const hoverableParts: THREE.Object3D[] = [];
    const tagPart = (obj: THREE.Object3D, label: string, hint: string) => {
      obj.userData.partLabel = label;
      obj.userData.partHint = hint;
      hoverableParts.push(obj);
    };

    const addStageMesh = (
      stageId: StageId,
      geometry: THREE.BufferGeometry,
      baseHex: number,
      metalness = 0.92,
      roughness = 0.22,
      bumpMap?: THREE.Texture,
      bumpScale = 0.006,
    ): THREE.Mesh => {
      const mat = makeStageMaterial(baseHex, metalness, roughness, bumpMap, bumpScale);
      const mesh = new THREE.Mesh(geometry, mat);
      stageTargets[stageId].meshes.push(mesh);
      stageTargets[stageId].baseColors.push(new THREE.Color(baseHex));
      return mesh;
    };

    const cryostatGroup = new THREE.Group();
    scene.add(cryostatGroup);

    const boltGeo = track(new THREE.CylinderGeometry(0.025, 0.025, 0.16, 6));
    const smaCollarGeo = track(new THREE.CylinderGeometry(0.028, 0.028, 0.07, 6));

    // Build each of the 5 machined gold-plated thermal flanges with hex fasteners & inner rings
    THERMAL_STAGES.forEach((stage, idx) => {
      const isRoom = stage.id === 'room';
      const plateHeight = isRoom ? 0.15 : 0.11;
      const plateGeo = track(
        new THREE.CylinderGeometry(stage.radius3d, stage.radius3d, plateHeight, 64),
      );
      const plateMesh = addStageMesh(
        stage.id,
        plateGeo,
        isRoom ? 0x475569 : 0xe4a524,
        isRoom ? 0.88 : 0.94,
        isRoom ? 0.26 : 0.2,
        radialBump,
        0.01,
      );
      plateMesh.position.y = stage.y3d;
      cryostatGroup.add(plateMesh);

      // Machined inner stepped collar ring on the plate face
      const innerRingGeo = track(new THREE.TorusGeometry(stage.radius3d * 0.62, 0.018, 10, 48));
      const innerRingMesh = addStageMesh(
        stage.id,
        innerRingGeo,
        isRoom ? 0x64748b : 0xf4c44e,
        0.95,
        0.18,
      );
      innerRingMesh.rotation.x = Math.PI / 2;
      innerRingMesh.position.y = stage.y3d + plateHeight * 0.5;
      cryostatGroup.add(innerRingMesh);

      const rimGeo = track(new THREE.TorusGeometry(stage.radius3d, 0.032, 16, 72));
      const rimMesh = addStageMesh(
        stage.id,
        rimGeo,
        isRoom ? 0x94a3b8 : 0xffd25a,
        0.96,
        0.15,
      );
      rimMesh.rotation.x = Math.PI / 2;
      rimMesh.position.y = stage.y3d;
      cryostatGroup.add(rimMesh);

      // Subtle glowing halo ring around the active stage
      const haloGeo = track(new THREE.TorusGeometry(stage.radius3d + 0.09, 0.028, 14, 72));
      const haloMat = track(
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(stage.accentHex),
          transparent: true,
          opacity: 0,
        }),
      );
      const haloMesh = new THREE.Mesh(haloGeo, haloMat);
      haloMesh.rotation.x = Math.PI / 2;
      haloMesh.position.y = stage.y3d;
      cryostatGroup.add(haloMesh);
      stageTargets[stage.id].halo = haloMesh;

      const boltCount = 24 - idx * 2;
      for (let b = 0; b < boltCount; b++) {
        const angle = (b / boltCount) * Math.PI * 2;
        const bolt = addStageMesh(stage.id, boltGeo, isRoom ? 0xcbd5e1 : 0xffd466, 0.95, 0.18);
        bolt.position.set(
          Math.cos(angle) * (stage.radius3d - 0.08),
          stage.y3d,
          Math.sin(angle) * (stage.radius3d - 0.08),
        );
        cryostatGroup.add(bolt);
      }
    });

    // Stage 1 (300 K): Classical control rack crown + hermetic SMA feedthrough bulkheads
    const chassisGeo = track(new THREE.BoxGeometry(0.85, 0.36, 0.56));
    const trimGeo = track(new THREE.BoxGeometry(0.86, 0.03, 0.57));
    const ledGeo = track(new THREE.SphereGeometry(0.028, 10, 10));
    const ledMatAmber = track(new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
    const ledMatCyan = track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));

    [-1.05, 0, 1.05].forEach((xPos, i) => {
      const box = addStageMesh('room', chassisGeo, 0x161b26, 0.55, 0.42, verticalBump, 0.005);
      box.position.set(xPos, 2.83, i === 1 ? -0.35 : 0.15);
      tagPart(
        box,
        '300 K Control Racks',
        i === 2 ? 'ADC + DSP digitizer decoding qubit echoes' : 'Host FPGA & microwave pulse synthesizer',
      );
      cryostatGroup.add(box);

      const trim = addStageMesh('room', trimGeo, i === 2 ? 0x38bdf8 : 0xfbbf24, 0.85, 0.2);
      trim.position.set(xPos, 3.01, i === 1 ? -0.35 : 0.15);
      cryostatGroup.add(trim);

      const led = new THREE.Mesh(ledGeo, i === 2 ? ledMatCyan : ledMatAmber);
      led.position.set(xPos - 0.3, 2.86, (i === 1 ? -0.35 : 0.15) + 0.29);
      cryostatGroup.add(led);
    });

    // Hermetic SMA feedthrough ring on 300 K top flange
    for (let s = 0; s < 16; s++) {
      const ang = (s / 16) * Math.PI * 2;
      const sma = addStageMesh('room', smaCollarGeo, 0xffcf56, 0.94, 0.18);
      sma.position.set(Math.cos(ang) * 1.48, 2.66, Math.sin(ang) * 1.48);
      cryostatGroup.add(sma);
    }

    // Central core axis, stacked golden baffle discs & helical capillary heat exchanger
    const coreAxisMat = makeStageMaterial(0xffcf56, 0.94, 0.18, verticalBump, 0.005);
    const coreAxisMesh = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.075, 0.075, 4.55, 20)),
      coreAxisMat,
    );
    coreAxisMesh.position.y = 0.25;
    cryostatGroup.add(coreAxisMesh);

    // Helical capillary heat-exchanger coil wrapping the inner mixing column (classic real cryostat detail)
    const helixPoints: THREE.Vector3[] = [];
    const helixTurns = 7;
    const helixSamples = 84;
    for (let h = 0; h <= helixSamples; h++) {
      const u = h / helixSamples;
      const ang = u * helixTurns * Math.PI * 2;
      const hy = 1.25 - u * 2.45;
      const hr = 0.24 - u * 0.05;
      helixPoints.push(new THREE.Vector3(Math.cos(ang) * hr, hy, Math.sin(ang) * hr));
    }
    const helixCurve = new THREE.CatmullRomCurve3(helixPoints);
    const helixMesh = new THREE.Mesh(
      track(new THREE.TubeGeometry(helixCurve, 110, 0.015, 7, false)),
      makeStageMaterial(0xe29930, 0.92, 0.24),
    );
    tagPart(helixMesh, 'Helical Heat Exchanger', 'Pre-cools circulating helium down the mixing column');
    cryostatGroup.add(helixMesh);

    const baffleSpecs: { y: number; stage: StageId }[] = [
      { y: 2.25, stage: 'room' },
      { y: 1.98, stage: 'room' },
      { y: 1.7, stage: '4k' },
      { y: 1.08, stage: '4k' },
      { y: 0.8, stage: '1k' },
      { y: 0.52, stage: '1k' },
      { y: -0.12, stage: '1k' },
      { y: -0.4, stage: '100mk' },
      { y: -0.66, stage: '100mk' },
      { y: -1.32, stage: '100mk' },
      { y: -1.62, stage: '10mk' },
    ];
    baffleSpecs.forEach(({ y, stage }, bi) => {
      const r = 0.42 - Math.floor(bi / 3) * 0.04;
      const discGeo = track(new THREE.CylinderGeometry(r, r, 0.04, 36));
      const disc = addStageMesh(
        stage,
        discGeo,
        bi % 2 === 0 ? 0xffcf56 : 0xe6a825,
        0.95,
        0.17,
        radialBump,
        0.008,
      );
      disc.position.y = y;
      cryostatGroup.add(disc);
    });

    // Brass vertical support pillars + machined hex mounting collars at each plate junction
    const hexCollarGeo = track(new THREE.CylinderGeometry(0.068, 0.068, 0.055, 6));
    const pillarTiers = [
      { y1: 2.55, y2: 1.4, r: 1.62, count: 6, radius: 0.042, stageId: '4k' as StageId },
      { y1: 1.4, y2: 0.2, r: 1.38, count: 6, radius: 0.038, stageId: '1k' as StageId },
      { y1: 0.2, y2: -0.95, r: 1.16, count: 6, radius: 0.034, stageId: '100mk' as StageId },
      { y1: -0.95, y2: -2.05, r: 0.94, count: 4, radius: 0.03, stageId: '10mk' as StageId },
    ];
    pillarTiers.forEach((tier) => {
      const len = tier.y1 - tier.y2;
      const geo = track(new THREE.CylinderGeometry(tier.radius, tier.radius, len, 14));
      for (let i = 0; i < tier.count; i++) {
        const angle = (i / tier.count) * Math.PI * 2 + 0.26;
        const px = Math.cos(angle) * tier.r;
        const pz = Math.sin(angle) * tier.r;
        const pillar = addStageMesh(tier.stageId, geo, 0xffcf56, 0.94, 0.18, verticalBump, 0.005);
        pillar.position.set(px, (tier.y1 + tier.y2) / 2, pz);
        cryostatGroup.add(pillar);

        const topCollar = addStageMesh(tier.stageId, hexCollarGeo, 0xe6a825, 0.95, 0.2);
        topCollar.position.set(px, tier.y1 - 0.07, pz);
        cryostatGroup.add(topCollar);

        const botCollar = addStageMesh(tier.stageId, hexCollarGeo, 0xe6a825, 0.95, 0.2);
        botCollar.position.set(px, tier.y2 + 0.07, pz);
        cryostatGroup.add(botCollar);
      }
    });

    // 360-degree chandelier coaxial curtains, SMA ferrules & teardrop service loops
    const coaxCopperMat = makeStageMaterial(0xd98a2b, 0.91, 0.24);
    const coaxGoldMat = makeStageMaterial(0xffcf56, 0.95, 0.17);
    const coaxCount = 36;
    for (let i = 0; i < coaxCount; i++) {
      const angle = (i / coaxCount) * Math.PI * 2;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const rTop = 1.46 + (i % 2) * 0.14;
      const r4k = 1.28 + (i % 2) * 0.12;
      const r1k = 1.06 + (i % 2) * 0.1;
      const r100 = 0.86 + (i % 2) * 0.08;
      const r10 = 0.66 + (i % 2) * 0.06;

      // Brass SMA pass-through collar on the 4K and 1K plates
      if (i % 2 === 0) {
        const ferrule = new THREE.Mesh(smaCollarGeo, coaxGoldMat);
        ferrule.position.set(cos * r4k, 1.45, sin * r4k);
        cryostatGroup.add(ferrule);
      }

      const points: THREE.Vector3[] = [
        new THREE.Vector3(cos * rTop, 2.55, sin * rTop),
        new THREE.Vector3(cos * r4k, 1.4, sin * r4k),
      ];
      if (i % 2 === 0) {
        const loopOut = r4k + 0.25;
        points.push(
          new THREE.Vector3(cos * (r4k - 0.02), 1.08, sin * (r4k - 0.02)),
          new THREE.Vector3(cos * loopOut, 0.85, sin * loopOut),
          new THREE.Vector3(cos * (r1k + 0.19), 0.56, sin * (r1k + 0.19)),
          new THREE.Vector3(cos * (r1k - 0.06), 0.72, sin * (r1k - 0.06)),
        );
      }
      points.push(new THREE.Vector3(cos * r1k, 0.2, sin * r1k));
      if (i % 3 === 0) {
        const loopOut2 = r1k + 0.21;
        points.push(
          new THREE.Vector3(cos * (r1k - 0.03), -0.15, sin * (r1k - 0.03)),
          new THREE.Vector3(cos * loopOut2, -0.38, sin * loopOut2),
          new THREE.Vector3(cos * (r100 + 0.12), -0.68, sin * (r100 + 0.12)),
        );
      }
      points.push(
        new THREE.Vector3(cos * r100, -0.95, sin * r100),
        new THREE.Vector3(cos * r10, -2.05, sin * r10),
      );
      const curve = new THREE.CatmullRomCurve3(points);
      cryostatGroup.add(
        new THREE.Mesh(
          track(new THREE.TubeGeometry(curve, 54, 0.012, 7, false)),
          i % 4 === 0 ? coaxGoldMat : coaxCopperMat,
        ),
      );
    }

    // Hardware details per stage
    // 4K: Pulse-tube cold head + stepped gold attenuators + RF filter barrels
    const pulseTubeHead = addStageMesh(
      '4k',
      track(new THREE.CylinderGeometry(0.16, 0.16, 0.52, 24)),
      0xcbd5e1,
      0.88,
      0.24,
      verticalBump,
      0.005,
    );
    pulseTubeHead.position.set(-0.72, 1.72, -0.58);
    tagPart(pulseTubeHead, '4 K Pulse-Tube Cold Head', 'Cryocooler intercepting most room-temp heat');
    cryostatGroup.add(pulseTubeHead);

    const attenGeo = track(new THREE.CylinderGeometry(0.055, 0.055, 0.24, 14));
    for (let a = 0; a < 6; a++) {
      const ang = (a / 6) * Math.PI * 2 + 0.12;
      const atten = addStageMesh('4k', attenGeo, 0xffcf56, 0.94, 0.18, verticalBump, 0.004);
      atten.position.set(Math.cos(ang) * 1.15, 1.18, Math.sin(ang) * 1.15);
      tagPart(atten, '4 K Attenuators', 'Steps down microwave noise so static stays out');
      cryostatGroup.add(atten);
    }

    // 1K: Still pot reservoir + matte Eccosorb IR filter canisters with gold caps
    const stillPot = addStageMesh(
      '1k',
      track(new THREE.CylinderGeometry(0.15, 0.14, 0.34, 24)),
      0xd98a2b,
      0.9,
      0.24,
      verticalBump,
      0.005,
    );
    stillPot.position.set(-0.6, 0.44, 0.48);
    tagPart(stillPot, '1 K Still Pot', 'Evaporative helium stage chilling cables to 1 K');
    cryostatGroup.add(stillPot);

    const irGeo = track(new THREE.CylinderGeometry(0.06, 0.06, 0.26, 14));
    for (let f = 0; f < 6; f++) {
      const ang = (f / 6) * Math.PI * 2 + 0.42;
      const ir = addStageMesh('1k', irGeo, 0x38bdf8, 0.72, 0.32);
      ir.position.set(Math.cos(ang) * 0.92, -0.04, Math.sin(ang) * 0.92);
      tagPart(ir, '1 K IR Filters', 'Absorbs invisible heat glow before it hits the chip');
      cryostatGroup.add(ir);
    }

    // 100 mK: 3-port isolation circulator puck + finned HEMT cryogenic amplifier block
    const circMesh = addStageMesh(
      '100mk',
      track(new THREE.CylinderGeometry(0.15, 0.15, 0.09, 24)),
      0x2dd4bf,
      0.86,
      0.22,
    );
    circMesh.position.set(0.55, -1.25, 0.55);
    tagPart(circMesh, '100 mK Isolation Circulator', 'One-way magnetic door blocking back-noise');
    cryostatGroup.add(circMesh);

    const hemtBox = addStageMesh(
      '100mk',
      track(new THREE.BoxGeometry(0.24, 0.3, 0.18)),
      0x5eead4,
      0.88,
      0.2,
      verticalBump,
      0.004,
    );
    hemtBox.position.set(0.55, -0.78, 0.55);
    tagPart(hemtBox, '100 mK HEMT Amplifier', 'Boosts ultra-faint qubit echoes on the way out');
    cryostatGroup.add(hemtBox);

    // 10 mK Mixing Chamber, Gold Interposer & Patterned Qubit Chip
    const shieldCanMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x2e1065,
        metalness: 0.78,
        roughness: 0.26,
        transparent: true,
        opacity: 0.3,
        side: THREE.DoubleSide,
      }),
    );
    const shieldCan = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.74, 0.62, 0.95, 32, 1, true)),
      shieldCanMat,
    );
    shieldCan.position.y = -2.55;
    cryostatGroup.add(shieldCan);

    const capMesh = addStageMesh(
      '10mk',
      track(new THREE.CylinderGeometry(0.62, 0.5, 0.08, 32)),
      0xffcf56,
      0.95,
      0.18,
      radialBump,
      0.006,
    );
    capMesh.position.y = -3.04;
    cryostatGroup.add(capMesh);

    // Gold-plated chip interposer carrier
    const interposerMesh = addStageMesh(
      '10mk',
      track(new THREE.BoxGeometry(0.92, 0.04, 0.92)),
      0xe6a825,
      0.94,
      0.2,
    );
    interposerMesh.position.y = -2.66;
    cryostatGroup.add(interposerMesh);

    // Patterned silicon/sapphire Qubit Chip Die
    const chipMat = track(
      new THREE.MeshStandardMaterial({
        map: chipMap,
        metalness: 0.55,
        roughness: 0.22,
        emissive: 0x4c1d95,
        emissiveIntensity: 0.35,
      }),
    );
    const chipMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.76, 0.045, 0.76)), chipMat);
    chipMesh.position.y = -2.62;
    tagPart(chipMesh, '10 mK Qubit Chip', 'Superconducting processor shielded inside the mixing chamber');
    stageTargets['10mk'].meshes.push(chipMesh);
    stageTargets['10mk'].baseColors.push(new THREE.Color(0xffffff));
    cryostatGroup.add(chipMesh);

    // IBM Transmon Pads vs Microsoft Majorana Topological Nanowire Bars (swappable in Finale)
    const transmonPads: { mesh: THREE.Mesh; baseX: number; baseZ: number }[] = [];
    const qGeo = track(new THREE.BoxGeometry(0.13, 0.075, 0.13));
    [
      [-0.19, -0.19],
      [0.19, -0.19],
      [-0.19, 0.19],
      [0.19, 0.19],
    ].forEach(([qx, qz]) => {
      const q = addStageMesh('10mk', qGeo, 0xd8b4fe, 0.7, 0.18);
      q.position.set(qx, -2.57, qz);
      tagPart(q, '10 mK Transmon Qubits', 'Josephson-junction qubits kept at 10 millikelvin');
      transmonPads.push({ mesh: q, baseX: qx, baseZ: qz });
      cryostatGroup.add(q);
    });

    const majoranaBars: { mesh: THREE.Mesh; baseX: number; baseZ: number }[] = [];
    const majGeo = track(new THREE.BoxGeometry(0.46, 0.06, 0.065));
    [-0.18, 0, 0.18].forEach((mz) => {
      const bar = addStageMesh('10mk', majGeo, 0x38bdf8, 0.78, 0.18);
      bar.position.set(0, -2.57, mz);
      bar.visible = false;
      tagPart(bar, '10 mK Majorana Nanowires', 'Topological topoconductor bars shielded at millikelvin');
      majoranaBars.push({ mesh: bar, baseX: 0, baseZ: mz });
      cryostatGroup.add(bar);
    });

    const qpuLight = new THREE.PointLight(0xa855f7, 3.2, 2.5);
    qpuLight.position.set(0, -2.55, 0);
    cryostatGroup.add(qpuLight);

    // Sage Mode Finale Signal Path Pulse Curve
    const downlinkPoints = [
      new THREE.Vector3(-0.62, 2.75, 0.72),
      new THREE.Vector3(-0.68, 1.4, 0.78),
      new THREE.Vector3(-0.74, 0.85, 0.92),
      new THREE.Vector3(-0.56, 0.2, 0.7),
      new THREE.Vector3(-0.46, -0.95, 0.58),
      new THREE.Vector3(-0.34, -2.05, 0.44),
      new THREE.Vector3(-0.18, -2.56, 0.22),
      new THREE.Vector3(0, -2.56, 0),
    ];
    const uplinkPoints = [
      new THREE.Vector3(0, -2.56, 0),
      new THREE.Vector3(0.24, -2.56, 0.24),
      new THREE.Vector3(0.42, -2.05, 0.44),
      new THREE.Vector3(0.55, -1.25, 0.55),
      new THREE.Vector3(0.55, -0.78, 0.55),
      new THREE.Vector3(0.58, 0.2, 0.7),
      new THREE.Vector3(0.68, 1.4, 0.78),
      new THREE.Vector3(0.62, 2.75, 0.72),
    ];
    const fullSignalCurve = new THREE.CatmullRomCurve3([...downlinkPoints, ...uplinkPoints.slice(1)]);

    const pulseGroup = new THREE.Group();
    const pulseCoreMat = track(new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    const pulseHaloMat = track(
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.35 }),
    );
    pulseGroup.add(new THREE.Mesh(track(new THREE.SphereGeometry(0.095, 16, 16)), pulseCoreMat));
    pulseGroup.add(new THREE.Mesh(track(new THREE.SphereGeometry(0.18, 16, 16)), pulseHaloMat));
    const pulseLight = new THREE.PointLight(0xfbbf24, 4.5, 3.2);
    pulseGroup.add(pulseLight);
    pulseGroup.visible = false;
    cryostatGroup.add(pulseGroup);

    // Hover/tap micro-labels via lightweight throttled Raycaster
    const raycaster = new THREE.Raycaster();
    let lastHoverCheck = 0;
    let lastHoverLabel: string | null = null;
    const inspectPointer = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const ndc = new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(hoverableParts, false);
      const hit = hits.find((h) => h.object.visible && h.object.userData?.partLabel);
      const nextLabel = hit ? (hit.object.userData.partLabel as string) : null;
      if (nextLabel !== lastHoverLabel) {
        lastHoverLabel = nextLabel;
        setHoveredPart(
          hit
            ? {
                label: hit.object.userData.partLabel as string,
                hint: hit.object.userData.partHint as string,
              }
            : null,
        );
      }
    };
    const onPointerMove = (e: PointerEvent) => {
      if (userInteracting) return;
      const now = performance.now();
      if (now - lastHoverCheck < 55) return;
      lastHoverCheck = now;
      inspectPointer(e.clientX, e.clientY);
    };
    const onPointerUp = (e: PointerEvent) => {
      inspectPointer(e.clientX, e.clientY);
    };
    const onPointerLeave = () => {
      lastHoverLabel = null;
      setHoveredPart(null);
    };
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
    });
    resizeObserver.observe(container);

    // Scratch objects for per-frame smooth color & camera lerping (zero per-frame allocations)
    const dimMultiplier = new THREE.Color(0x3a2b14);
    const tmpAccentColor = new THREE.Color();
    const tmpTargetColor = new THREE.Color();
    const tmpCoaxColor = new THREE.Color();
    const tmpCoaxGoldColor = new THREE.Color();
    const tmpHoriz = new THREE.Vector2();
    const goalTarget = new THREE.Vector3(0, -0.05, 0);
    const goalCamPos = new THREE.Vector3(1.3, 0.25, 11.0);
    let animId = 0;
    let lastTime = performance.now();
    let sagePulseT = 0.52;
    let smoothScrollPulseT = 0.02;

    const animate = (now: number) => {
      if (document.hidden) {
        lastTime = now;
        animId = requestAnimationFrame(animate);
        return;
      }
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      const reduced = prefersReducedMotionActive();
      const smooth = reduced ? 1 : 1 - Math.exp(-3.8 * dt);

      const focus = activeFocusRef.current;
      const finale = isFinaleRef.current;
      const warmTest = thermalTestWarmRef.current;
      const useMajorana = finaleChipRef.current === 'majorana';

      // Compute camera target & distance for current scrollytelling beat
      if (focus === 'overview') {
        goalTarget.set(0, -0.05, 0);
        const overviewDist = finale ? 11.6 : 10.8;
        if (cameraGoalDirtyRef.current && !userInteracting) {
          goalCamPos.set(1.3, 0.25, overviewDist);
          controls.target.lerp(goalTarget, smooth);
          camera.position.lerp(goalCamPos, smooth);
          if (camera.position.distanceTo(goalCamPos) < 0.04) {
            cameraGoalDirtyRef.current = false;
          }
        }
      } else {
        const st = STAGE_BY_ID[focus];
        goalTarget.set(0, st.cameraTargetY, 0);
        if (cameraGoalDirtyRef.current && !userInteracting) {
          // Keep current horizontal azimuth while zooming smoothly into the focused tier
          tmpHoriz.set(camera.position.x, camera.position.z);
          if (tmpHoriz.lengthSq() < 0.01) tmpHoriz.set(0.8, 1);
          tmpHoriz.normalize().multiplyScalar(st.cameraDistance);
          goalCamPos.set(tmpHoriz.x, st.cameraTargetY + 0.35, tmpHoriz.y);
          controls.target.lerp(goalTarget, smooth);
          camera.position.lerp(goalCamPos, smooth);
          if (camera.position.distanceTo(goalCamPos) < 0.04) {
            cameraGoalDirtyRef.current = false;
          }
        }
      }

      // Dramatic pause before final rotation: only autoRotate after finale timer fires
      controls.autoRotate = finale && finaleRotatingRef.current && !reduced;
      controls.update();

      // Gentle ambient drift for cryogenic frost particles
      if (!reduced) {
        particleSystem.rotation.y += dt * 0.035;
        const posAttr = particleGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < particleCount; i++) {
          let py = posAttr.getY(i) + dt * 0.085;
          if (py > 3.6) py = -3.6;
          posAttr.setY(i, py);
        }
        posAttr.needsUpdate = true;
      }

      // Highlight focused tier, dim non-focused tiers; in overview/finale brighten all tiers
      (Object.keys(stageTargets) as StageId[]).forEach((sid) => {
        const groupData = stageTargets[sid];
        const isLit = focus === 'overview' || focus === sid;
        tmpAccentColor.set(
          sid === '10mk' && warmTest
            ? '#EF4444'
            : sid === '10mk' && useMajorana
              ? '#38BDF8'
              : STAGE_BY_ID[sid].accentHex,
        );

        groupData.meshes.forEach((mesh, mi) => {
          const mat = mesh.material as THREE.MeshStandardMaterial;
          const base = groupData.baseColors[mi];
          if (isLit) {
            tmpTargetColor.copy(base);
          } else {
            tmpTargetColor.copy(base).multiply(dimMultiplier);
          }
          mat.color.lerp(tmpTargetColor, smooth);
          if (focus === sid || (sid === '10mk' && warmTest)) {
            mat.emissive.lerp(tmpAccentColor, smooth);
            mat.emissiveIntensity += ((warmTest ? 0.52 : 0.22) - mat.emissiveIntensity) * smooth;
          } else {
            mat.emissiveIntensity += (0 - mat.emissiveIntensity) * smooth;
          }
        });

        if (groupData.halo) {
          const haloMat = groupData.halo.material as THREE.MeshBasicMaterial;
          haloMat.color.lerp(tmpAccentColor, smooth);
          const targetOpacity = focus === sid ? 0.9 + Math.sin(now * 0.005) * 0.1 : 0;
          haloMat.opacity += (targetOpacity - haloMat.opacity) * smooth;
        }
      });

      // Swap 10 mK chip geometry between IBM Transmon pads & Microsoft Majorana nanowire bars
      transmonPads.forEach((pad, idx) => {
        pad.mesh.visible = !useMajorana;
        if (warmTest && !reduced && !useMajorana) {
          pad.mesh.position.x = pad.baseX + Math.sin(now * 0.045 + idx * 1.9) * 0.018;
          pad.mesh.position.z = pad.baseZ + Math.cos(now * 0.052 + idx * 2.3) * 0.018;
        } else {
          pad.mesh.position.x = pad.baseX;
          pad.mesh.position.z = pad.baseZ;
        }
      });
      majoranaBars.forEach((bar, idx) => {
        bar.mesh.visible = useMajorana;
        if (warmTest && !reduced && useMajorana) {
          bar.mesh.position.x = bar.baseX + Math.sin(now * 0.045 + idx * 2.1) * 0.018;
          bar.mesh.position.z = bar.baseZ + Math.cos(now * 0.052 + idx * 1.7) * 0.014;
        } else {
          bar.mesh.position.x = bar.baseX;
          bar.mesh.position.z = bar.baseZ;
        }
      });

      // Shift 10 mK QPU light between calm violet/cyan and thermal crimson heat glow
      if (warmTest) {
        qpuLight.color.setHex(0xef4444);
        qpuLight.intensity = 5.5 + (reduced ? 0 : Math.sin(now * 0.025) * 1.6);
      } else {
        qpuLight.color.setHex(useMajorana ? 0x38bdf8 : 0xa855f7);
        qpuLight.intensity = 3.2;
      }

      // Dim decorative coax slightly when zooming into a specific stage; full brightness on overview
      const coaxTarget = focus === 'overview' ? 0xd98a2b : 0x6b4518;
      coaxCopperMat.color.lerp(tmpCoaxColor.setHex(coaxTarget), smooth);
      coaxGoldMat.color.lerp(tmpCoaxGoldColor.setHex(focus === 'overview' ? 0xffcf56 : 0x8a6421), smooth);

      // Scroll-Driven Microwave Pulse: tracks scroll down 300 K -> 10 mK, then loops return in Finale
      const chapterIdx = activeChapterIdxRef.current;
      let activePulseT: number | null = null;
      if (finale) {
        if (!reduced) {
          sagePulseT = (sagePulseT + dt * 0.14) % 1;
        } else {
          sagePulseT = 0.72;
        }
        activePulseT = sagePulseT;
      } else if (chapterIdx >= 1 && chapterIdx <= 5) {
        const chapterFraction = (chapterIdx - 1) / 4; // 0 at 300K -> 1 at 10mK
        const targetDownT = 0.02 + Math.max(chapterFraction, Math.min(1, scrollRatioRef.current * 1.15)) * 0.5;
        smoothScrollPulseT += (Math.min(0.52, targetDownT) - smoothScrollPulseT) * smooth;
        activePulseT = smoothScrollPulseT;
      }

      if (activePulseT !== null) {
        pulseGroup.visible = true;
        const pos = fullSignalCurve.getPointAt(Math.max(0, Math.min(1, activePulseT)));
        pulseGroup.position.copy(pos);
        const step = SIGNAL_STEPS[getNearestStepIndex(activePulseT)];
        const colorHex =
          step.direction === 'up' ? 0x2dd4bf : step.direction === 'qubit' ? 0xc084fc : 0xfbbf24;
        pulseCoreMat.color.setHex(
          colorHex === 0x2dd4bf ? 0x99f6e4 : colorHex === 0xc084fc ? 0xf3e8ff : 0xfef08a,
        );
        pulseHaloMat.color.setHex(colorHex);
        pulseLight.color.setHex(colorHex);
      } else {
        pulseGroup.visible = false;
      }

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);
      controls.dispose();
      roomEnv.dispose();
      envRT.dispose();
      pmremGenerator.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, []);

  const activeStage = activeFocus === 'overview' ? null : STAGE_BY_ID[activeFocus];

  return (
    <div className="space-y-6">
      {/* Minimal Header with Single Explorer / Sage Mode Toggle */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.16em] text-[#1F5A4A] dark:text-violet-300">
            Inside a Quantum Computer
          </p>
          <p className="text-xs opacity-75">
            Scroll through the story — the 3D cryostat follows every step.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute cryo sound cues' : 'Enable cryo sound cues'}
            onClick={() => setSoundEnabled((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-full text-xs font-bold border transition ${
              soundEnabled
                ? 'bg-amber-400/15 border-amber-400/50 text-amber-200'
                : 'bg-[var(--sage-card)] border-[var(--sage-border)] text-[var(--sage-text)] opacity-75 hover:opacity-100'
            }`}
          >
            {soundEnabled ? (
              <Volume2 size={14} aria-hidden="true" />
            ) : (
              <VolumeX size={14} aria-hidden="true" />
            )}
            <span>{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
          </button>

          <div
            role="group"
            aria-label="Reading mode"
            className="inline-flex items-center p-1 rounded-full bg-[var(--sage-card)] border border-[var(--sage-border)]"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'explorer'}
              onClick={() => setViewMode('explorer')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-full text-xs font-bold transition ${
                viewMode === 'explorer'
                  ? 'bg-[#1F5A4A] text-white shadow-sm'
                  : 'text-[var(--sage-text)] opacity-75 hover:opacity-100'
              }`}
            >
              <Compass size={13} aria-hidden="true" />
              <span>Explorer Mode</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'sage'}
              onClick={() => setViewMode('sage')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-full text-xs font-bold transition ${
                viewMode === 'sage'
                  ? 'bg-violet-400 text-[#06040C] shadow-sm'
                  : 'text-[var(--sage-text)] opacity-75 hover:opacity-100'
              }`}
            >
              <GraduationCap size={13} aria-hidden="true" />
              <span>Sage Mode</span>
            </button>
          </div>
        </div>
      </header>

      {/* Live Screen-Reader Announcement for Scroll Sync */}
      <div className="sr-only" aria-live="polite">
        {activeStage
          ? `Focusing ${activeStage.title}, ${activeStage.temperature}`
          : activeChapter.explorerHeading}
      </div>

      {/* Unified Scrollytelling Grid: Pinned 3D Model + Scrolling Narrative */}
      <div className="grid lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Pinned 3D Cryostat Column (top-sticky on mobile, right-sticky on desktop) */}
        <div className="order-first lg:order-last lg:col-span-6 sticky top-[62px] lg:top-20 z-20 min-w-0">
          <div className="relative rounded-2xl overflow-hidden border border-amber-400/25 bg-[#020105] shadow-xl">
            {webglError ? (
              <div className="h-[240px] sm:h-[300px] lg:h-[580px] flex flex-col items-center justify-center p-6 text-center text-slate-300">
                <p className="text-sm font-bold text-amber-200">3D Cryostat view unavailable</p>
                <p className="text-xs max-w-xs mt-1">
                  Continue scrolling through the thermal layers in the narrative below.
                </p>
              </div>
            ) : (
              <div
                ref={canvasHostRef}
                className="w-full h-[240px] sm:h-[300px] lg:h-[580px] cursor-grab active:cursor-grabbing"
                aria-label="Pinned 3D golden chandelier dilution refrigerator synced with your scroll position"
              />
            )}

            {/* Subtle Temperature Ladder Readout Near Model */}
            <div
              className="pointer-events-none absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2"
              aria-hidden="true"
            >
              <div className="inline-flex flex-wrap items-center gap-1.5 px-3 py-1 rounded-full bg-black/75 border border-white/10 text-[11px] font-mono-code">
                {THERMAL_STAGES.map((stage, i) => {
                  const isActive = activeFocus === stage.id || activeFocus === 'overview';
                  const isExact = activeFocus === stage.id;
                  return (
                    <React.Fragment key={stage.id}>
                      {i > 0 && <span className="text-slate-500">→</span>}
                      <span
                        className={
                          isExact
                            ? 'font-black underline underline-offset-4'
                            : isActive
                              ? 'text-slate-200 font-semibold'
                              : 'text-slate-500'
                        }
                        style={isExact ? { color: stage.badgeTextHex } : undefined}
                      >
                        {stage.temperature}
                      </span>
                    </React.Fragment>
                  );
                })}
              </div>

              {isFinale && finaleRotating && (
                <span className="px-2.5 py-1 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-200 text-[10px] font-bold">
                  {viewMode === 'sage' ? 'Full Signal Loop · Rotating' : 'Full Machine · Rotating'}
                </span>
              )}
            </div>

            {/* Hardware Micro-Label on Hover/Tap */}
            {hoveredPart && (
              <div
                role="status"
                aria-live="polite"
                className="pointer-events-none absolute bottom-3 left-3 max-w-[calc(100%-1.5rem)] px-3 py-1.5 rounded-full bg-black/85 border border-amber-400/45 text-xs text-amber-100 shadow-lg flex items-center gap-2"
              >
                <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  <strong className="font-bold text-amber-200">{hoveredPart.label}</strong>
                  <span className="text-slate-300"> — {hoveredPart.hint}</span>
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Scrolling Narrative Column (one clean idea per screen moment) */}
        <div
          ref={narrativeColRef}
          className="order-last lg:order-first lg:col-span-6 space-y-8 lg:space-y-24 lg:pb-24 min-w-0"
        >
          {SCROLL_CHAPTERS.map((chapter, idx) => {
            const isActive = activeChapterIdx === idx;
            const stage = chapter.focus === 'overview' ? null : STAGE_BY_ID[chapter.focus];
            const heading =
              viewMode === 'explorer' ? chapter.explorerHeading : chapter.sageHeading;
            const body = viewMode === 'explorer' ? chapter.explorerBody : chapter.sageBody;

            return (
              <article
                key={chapter.id}
                ref={(el) => {
                  chapterRefs.current[idx] = el;
                }}
                className={`lab-panel p-6 sm:p-8 space-y-4 transition-opacity duration-300 lg:min-h-[54vh] flex flex-col justify-center ${
                  isActive
                    ? 'border-amber-400/45 opacity-100'
                    : 'border-white/10 opacity-55 hover:opacity-85'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold font-mono-code border border-white/15 bg-white/5 text-amber-200"
                    style={
                      stage
                        ? { borderColor: stage.accentHex, color: stage.badgeTextHex }
                        : undefined
                    }
                  >
                    {chapter.eyebrow}
                  </span>
                </div>

                {idx === 0 ? (
                  <h2 className="text-2xl sm:text-4xl font-black text-white leading-[1.12]">
                    {heading}
                  </h2>
                ) : (
                  <h3 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                    {heading}
                  </h3>
                )}

                <p className="text-base sm:text-lg text-slate-200 leading-relaxed">{body}</p>

                {/* Explorer Mode: ONE short Fun Fact per stage */}
                {viewMode === 'explorer' && chapter.explorerFunFact && (
                  <p className="text-sm text-amber-200/95 bg-amber-400/10 border border-amber-400/25 rounded-xl px-4 py-3 leading-relaxed">
                    <strong className="uppercase tracking-wider text-[11px] mr-1.5">
                      Fun fact:
                    </strong>
                    {chapter.explorerFunFact}
                  </p>
                )}

                {/* Sage Mode: Concise technical signal note inline */}
                {viewMode === 'sage' && chapter.sageDetail && (
                  <p className="text-xs font-mono-code text-teal-200 bg-teal-400/10 border border-teal-400/25 rounded-xl px-4 py-3 leading-relaxed">
                    {chapter.sageDetail}
                  </p>
                )}

                {/* 10 mK Stage: Compact Warm-vs-Cold Qubit Stability Demo */}
                {chapter.focus === '10mk' && (
                  <div className="pt-1 space-y-2.5">
                    <div
                      role="group"
                      aria-label="Test qubit temperature stability"
                      className="inline-flex flex-wrap items-center gap-2"
                    >
                      <button
                        type="button"
                        aria-pressed={!thermalTestWarm}
                        onClick={() => setThermalTestWarm(false)}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-full text-xs font-bold border transition ${
                          !thermalTestWarm
                            ? 'bg-sky-500/20 border-sky-400 text-sky-100'
                            : 'bg-white/5 border-white/15 text-slate-300 hover:text-white'
                        }`}
                      >
                        <Snowflake size={13} aria-hidden="true" />
                        <span>10 mK (Calm)</span>
                      </button>
                      <button
                        type="button"
                        aria-pressed={thermalTestWarm}
                        onClick={() => {
                          setThermalTestWarm(true);
                          if (soundEnabled) playCryoTone(audioCtxRef, 'warm');
                        }}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-full text-xs font-bold border transition ${
                          thermalTestWarm
                            ? 'bg-rose-500/20 border-rose-400 text-rose-100'
                            : 'bg-white/5 border-white/15 text-slate-300 hover:text-white'
                        }`}
                      >
                        <Flame size={13} aria-hidden="true" />
                        <span>300 K (Warm Test)</span>
                      </button>
                    </div>
                    <p
                      className={`text-xs leading-relaxed ${
                        thermalTestWarm ? 'text-rose-200' : 'text-sky-200'
                      }`}
                    >
                      {thermalTestWarm
                        ? viewMode === 'sage'
                          ? 'At 300 K, thermal photons (k_B T ≫ ℏω) swamp the Josephson junction and erase phase coherence.'
                          : 'Too warm! Heat jiggles the qubits out of their quantum state in less than a blink.'
                        : viewMode === 'sage'
                          ? 'At 10 mK, aluminum superconductors hold clean Cooper-pair states with minimal thermal excitation.'
                          : 'Ice cold and super quiet — the qubits stay balanced long enough to compute.'}
                    </p>
                  </div>
                )}

                {/* Closing Finale Payoff: Architecture Comparison + Qubi + XP Completion Reward */}
                {chapter.isFinale && (
                  <div className="pt-2 space-y-4">
                    <div className="rounded-xl bg-[#0D091A] border border-white/12 p-3.5 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-300">
                          Swap 10 mK Qubit Chip
                        </span>
                        <div
                          role="group"
                          aria-label="Compare qubit chip architectures"
                          className="inline-flex items-center gap-1.5"
                        >
                          {(['transmon', 'majorana'] as FinaleChipType[]).map((chipKey) => (
                            <button
                              key={chipKey}
                              type="button"
                              aria-pressed={finaleChip === chipKey}
                              onClick={() => setFinaleChip(chipKey)}
                              className={`px-3 py-1.5 min-h-[34px] rounded-full text-[11px] font-bold border transition ${
                                finaleChip === chipKey
                                  ? chipKey === 'transmon'
                                    ? 'bg-violet-500/25 border-violet-400 text-violet-100'
                                    : 'bg-sky-500/25 border-sky-400 text-sky-100'
                                  : 'bg-white/5 border-white/10 text-slate-300 hover:text-white'
                              }`}
                            >
                              {FINALE_CHIPS[chipKey].label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {viewMode === 'sage'
                          ? FINALE_CHIPS[finaleChip].sageNote
                          : FINALE_CHIPS[finaleChip].explorerNote}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-[#161026] border border-violet-400/35 p-4 flex items-center gap-4">
                      <QubiMascot
                        mood={finaleRotating || isCompleted ? 'cheering' : 'superposition'}
                        size={60}
                        className="shrink-0 qubi-float"
                      />
                      <div className="space-y-1">
                        <div className="inline-flex items-center gap-1.5 text-xs font-black text-violet-200">
                          {finaleRotating || isCompleted ? (
                            <CheckCircle2 size={14} className="text-emerald-300" aria-hidden="true" />
                          ) : (
                            <Sparkles size={14} className="text-amber-300" aria-hidden="true" />
                          )}
                          <span>
                            {finaleRotating || isCompleted
                              ? 'Lesson Complete · +40 XP & Cryo Explorer Badge!'
                              : 'Zooming out to reveal the whole machine…'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {finaleRotating || isCompleted
                            ? 'You toured all 5 thermal layers from 300 K down to 10 mK.'
                            : 'Pause for a moment as the full golden chandelier starts its slow spin.'}
                        </p>
                      </div>
                    </div>

                    {onNavigateToNoise && (
                      <button
                        type="button"
                        onClick={onNavigateToNoise}
                        className="btn-violet px-4 py-2.5 min-h-[42px] text-xs"
                      >
                        See what happens if it warms up (Noise Simulator) →
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
