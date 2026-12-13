import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  applySingleQubitMatrix,
  cAbsSq,
  createZeroState,
  formatComplex,
  getBlochCoordinates,
  getGateMatrix,
  stateFromBlochAngles,
  type Complex,
  type SingleGateType,
} from '../quantum/simulator';
import { QubiMascot, type QubiMood } from './QubiMascot';
import { RotateCcw } from 'lucide-react';

interface BlochSphereProps {
  mini?: boolean;
  cursorOffset?: { x: number; y: number }; // normalized -1..1 for mini landing sphere
  onInteract?: () => void;
}

const BUTTON_GATES: { gate: SingleGateType; desc: string }[] = [
  { gate: 'X', desc: 'Flip |0⟩ ↔ |1⟩ (180° around X)' },
  { gate: 'Y', desc: 'Flip + phase twist (180° around Y)' },
  { gate: 'Z', desc: 'Phase flip around equator (180° around Z)' },
  { gate: 'H', desc: 'Spin into 50/50 superposition' },
  { gate: 'S', desc: 'Quarter turn around equator (90° Z)' },
  { gate: 'T', desc: 'Eighth turn around equator (45° Z)' },
];

/**
 * Three.js 3D Bloch sphere with a violet state vector, smooth animated rotation,
 * interactive drag-to-set state, and reactive Qubi mascot.
 */
export const BlochSphere: React.FC<BlochSphereProps> = ({
  mini = false,
  cursorOffset,
  onInteract,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [qubitState, setQubitState] = useState<Complex[]>(() => createZeroState(1));
  const [dragMode, setDragMode] = useState<'state' | 'orbit'>('state');
  const [webglError, setWebglError] = useState(false);

  const targetVecRef = useRef(new THREE.Vector3(0, 1, 0)); // Three.js Y-up = Quantum Z
  const currentVecRef = useRef(new THREE.Vector3(0, 1, 0));
  const camAnglesRef = useRef({ yaw: 0.55, pitch: 0.35 });
  const dragRef = useRef<{ x: number; y: number; theta: number; phi: number; yaw: number; pitch: number } | null>(null);

  const bloch = getBlochCoordinates(qubitState);

  // Sync Quantum (x, y, z) -> Three.js (x: qX, y: qZ, z: qY) so North Pole |0> is +Y up
  useEffect(() => {
    if (mini && cursorOffset) {
      const nx = cursorOffset.x * 0.9;
      const nz = cursorOffset.y * 0.6;
      const ny = Math.sqrt(Math.max(0.05, 1 - nx * nx - nz * nz));
      targetVecRef.current.set(nx, ny, nz).normalize();
      return;
    }
    targetVecRef.current.set(bloch.x, bloch.z, bloch.y).normalize();
  }, [bloch.x, bloch.y, bloch.z, mini, cursorOffset]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || (mini ? 220 : 360);
    const height = container.clientHeight || (mini ? 220 : 340);
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);

    // Ambient & violet lights
    scene.add(new THREE.AmbientLight(0xf3e8ff, 0.85));
    const pointLight = new THREE.PointLight(0xa855f7, 2.5, 12);
    pointLight.position.set(2.5, 3, 2.5);
    scene.add(pointLight);

    // Translucent glass sphere
    const sphereGeo = new THREE.SphereGeometry(1, 36, 28);
    const sphereMat = new THREE.MeshPhongMaterial({
      color: 0x0c0814,
      transparent: true,
      opacity: 0.42,
      shininess: 90,
      specular: 0xd8b4fe,
    });
    scene.add(new THREE.Mesh(sphereGeo, sphereMat));

    // Wireframe latitude/longitude
    const wireGeo = new THREE.SphereGeometry(1.003, 18, 12);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x7e22ce,
      wireframe: true,
      transparent: true,
      opacity: 0.16,
    });
    scene.add(new THREE.Mesh(wireGeo, wireMat));

    // Violet equator ring
    const eqGeo = new THREE.TorusGeometry(1.005, 0.012, 12, 72);
    const eqMat = new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.72 });
    const eqRing = new THREE.Mesh(eqGeo, eqMat);
    eqRing.rotation.x = Math.PI / 2;
    scene.add(eqRing);

    // Subtle axes lines
    const makeAxis = (a: THREE.Vector3, b: THREE.Vector3, color: number) => {
      const geo = new THREE.BufferGeometry().setFromPoints([a, b]);
      const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.45 });
      scene.add(new THREE.Line(geo, mat));
    };
    makeAxis(new THREE.Vector3(0, -1.18, 0), new THREE.Vector3(0, 1.18, 0), 0xd8b4fe);
    makeAxis(new THREE.Vector3(-1.15, 0, 0), new THREE.Vector3(1.15, 0, 0), 0x72c9b0);
    makeAxis(new THREE.Vector3(0, 0, -1.15), new THREE.Vector3(0, 0, 1.15), 0x94a3b8);

    // State vector shaft + cone tip + emissive orb
    const shaftGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.85, 16);
    shaftGeo.translate(0, 0.425, 0);
    const arrowMat = new THREE.MeshStandardMaterial({
      color: 0xa855f7,
      emissive: 0xa855f7,
      emissiveIntensity: 0.65,
      roughness: 0.25,
    });
    const shaft = new THREE.Mesh(shaftGeo, arrowMat);

    const coneGeo = new THREE.ConeGeometry(0.075, 0.2, 18);
    coneGeo.translate(0, 0.92, 0);
    const cone = new THREE.Mesh(coneGeo, arrowMat);

    const tipOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xe9d5ff }),
    );
    tipOrb.position.set(0, 1.0, 0);

    const vectorGroup = new THREE.Group();
    vectorGroup.add(shaft, cone, tipOrb);
    scene.add(vectorGroup);

    const up = new THREE.Vector3(0, 1, 0);
    let animId = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);

      // Smoothly slerp/lerp current vector toward target state
      currentVecRef.current.lerp(targetVecRef.current, 0.14).normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(up, currentVecRef.current);
      vectorGroup.quaternion.copy(quat);

      // Camera placement
      const dist = mini ? 3.1 : 3.35;
      const { yaw, pitch } = camAnglesRef.current;
      camera.position.set(
        dist * Math.cos(pitch) * Math.sin(yaw),
        dist * Math.sin(pitch),
        dist * Math.cos(pitch) * Math.cos(yaw),
      );
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || width;
      const h = container.clientHeight || height;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
          cancelAnimationFrame(animId);
          window.removeEventListener('resize', handleResize);
          scene.traverse((object) => {
            if (!(object instanceof THREE.Mesh) && !(object instanceof THREE.Line) && !(object instanceof THREE.Points)) {
              return;
            }
            object.geometry?.dispose();
            const materials = Array.isArray(object.material) ? object.material : [object.material];
            materials.forEach((material) => {
              if (!material) return;
              Object.values(material).forEach((value) => {
                if (value && (value as THREE.Texture).isTexture) {
                  (value as THREE.Texture).dispose();
                }
              });
              material.dispose();
            });
          });
          renderer.dispose();
          renderer.forceContextLoss();
        };
  }, [mini]);

  const applyGate = (gate: SingleGateType) => {
    setQubitState((prev) => applySingleQubitMatrix(prev, 1, 0, getGateMatrix(gate)));
    onInteract?.();
  };

  const p0 = cAbsSq(qubitState[0]);
  const p1 = cAbsSq(qubitState[1]);

  let qubiMood: QubiMood = 'superposition';
  if (p0 > 0.94) qubiMood = 'sleepy';
  else if (p1 > 0.94) qubiMood = 'awake';

  const thetaDeg = Math.round((bloch.theta * 180) / Math.PI);
  const phiDeg = Math.round(((bloch.phi < 0 ? bloch.phi + 2 * Math.PI : bloch.phi) * 180) / Math.PI);

  if (mini) {
    return (
      <div className="relative w-52 h-52 mx-auto select-none">
              <div className="absolute inset-0 rounded-2xl bg-[#221A33]" />
              {webglError ? (
                <div className="relative z-10 w-full h-full rounded-2xl border border-violet-400/40 bg-violet-500/10 grid place-items-center text-xs text-violet-300">
                  3D Mini Bloch
                </div>
              ) : (
                <div ref={mountRef} className="relative z-10 w-full h-full" role="img" aria-label="Interactive mini Bloch sphere" />
              )}
        <span className="absolute top-1 left-1/2 -translate-x-1/2 text-[11px] font-mono-code text-violet-300/90">
          |0⟩
        </span>
        <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[11px] font-mono-code text-violet-300/75">
          |1⟩
        </span>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-12 gap-5">
      {/* Left: Three.js circuit canvas */}
      <div className="lg:col-span-7 lab-panel p-5 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-violet-400">
              3D circuit view
            </span>
            <h2 className="text-lg font-extrabold text-white">Interactive Bloch Sphere</h2>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-full bg-[#0C0814] border border-violet-500/25 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setDragMode('state')}
                className={`px-3 py-1 rounded-full font-bold transition ${
                  dragMode === 'state' ? 'bg-violet-400 text-[#06040C]' : 'text-slate-300'
                }`}
              >
                Drag Qubit
              </button>
              <button
                type="button"
                onClick={() => setDragMode('orbit')}
                className={`px-3 py-1 rounded-full font-bold transition ${
                  dragMode === 'orbit' ? 'bg-violet-400 text-[#06040C]' : 'text-slate-300'
                }`}
              >
                Orbit View
              </button>
            </div>
            <button
              type="button"
              onClick={() => setQubitState(createZeroState(1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-[#0C0814] border border-violet-500/25 text-violet-300 hover:border-violet-400"
              aria-label="Reset |0⟩ — reset the qubit"
            >
              <RotateCcw size={13} /> Reset |0⟩
            </button>
          </div>
        </div>

        <div className="relative flex-1 min-h-[320px] grid place-items-center">
          {webglError ? (
            <div className="p-6 text-center text-violet-300 text-sm">
              3D WebGL preview unavailable in this browser—use the sliders and gate buttons to explore the exact state!
            </div>
          ) : (
                      <div className="relative h-[330px] overflow-hidden rounded-2xl bg-[#221A33]">
                        <div
                          ref={mountRef}
                          className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
                            role="img"
                            aria-label="3D Bloch sphere visualization. Drag to change the qubit state or orbit view; use the sliders and gates for keyboard control."
              onPointerDown={(e) => {
                (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
                dragRef.current = {
                  x: e.clientX,
                  y: e.clientY,
                  theta: bloch.theta,
                  phi: bloch.phi,
                  yaw: camAnglesRef.current.yaw,
                  pitch: camAnglesRef.current.pitch,
                };
              }}
              onPointerMove={(e) => {
                if (!dragRef.current) return;
                const dx = e.clientX - dragRef.current.x;
                const dy = e.clientY - dragRef.current.y;
                if (dragMode === 'state') {
                  const nextTheta = Math.max(0.001, Math.min(Math.PI - 0.001, dragRef.current.theta + dy * 0.012));
                  const nextPhi = dragRef.current.phi + dx * 0.015;
                  setQubitState(stateFromBlochAngles(nextTheta, nextPhi));
                  onInteract?.();
                } else {
                  camAnglesRef.current.yaw = dragRef.current.yaw - dx * 0.01;
                  camAnglesRef.current.pitch = Math.max(-1.1, Math.min(1.1, dragRef.current.pitch + dy * 0.01));
                }
              }}
              onPointerUp={() => {
                              dragRef.current = null;
                            }}
                            />
                          </div>
                        )}

          {/* Pole Reference Badges */}
          <span className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-[#0C0814]/90 border border-violet-500/30 text-xs font-mono-code text-violet-300">
            North: |0⟩
          </span>
          <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-[#0C0814]/90 border border-violet-500/30 text-xs font-mono-code text-violet-300/80">
            South: |1⟩
          </span>
        </div>

        {/* Live Math Strip */}
        <div className="circuit-subpanel p-3.5 mt-3 grid sm:grid-cols-3 gap-3 text-xs">
          <div>
            <span className="block text-slate-400">Angles (θ, φ)</span>
            <span className="font-mono-code text-sm font-bold text-violet-300">
              θ = {thetaDeg}°, φ = {phiDeg}°
            </span>
          </div>
          <div className="sm:col-span-2">
            <span className="block text-slate-400">Live State Vector |ψ⟩ = α|0⟩ + β|1⟩</span>
            <span className="font-mono-code text-sm font-bold text-white break-all">
              ({formatComplex(qubitState[0])})|0⟩ + ({formatComplex(qubitState[1])})|1⟩
            </span>
          </div>
        </div>
      </div>

      {/* Right: Cozy Sage Controls & Reactive Qubi */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        {/* Qubi Reaction Card */}
        <div className="sage-card p-5 flex items-center gap-4">
          <QubiMascot mood={qubiMood} size={86} className="shrink-0 qubi-float" />
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold tint-mint text-[#1E2A26] dark:text-slate-100 mb-1">
              Qubi’s Reaction
            </span>
            <h3 className="font-bold text-base">
              {qubiMood === 'sleepy'
                ? 'Sleepy at |0⟩'
                : qubiMood === 'awake'
                  ? 'Wide awake at |1⟩!'
                  : 'Giggly in Superposition!'}
                              </h3>
            <p className="text-xs opacity-80 leading-relaxed mt-1">
              {qubiMood === 'sleepy'
                ? 'Qubi is resting at the North Pole (100% chance of measuring 0).'
                : qubiMood === 'awake'
                  ? 'Qubi flipped to the South Pole (100% chance of measuring 1).'
                  : `Qubi is blended between |0⟩ (${Math.round(p0 * 100)}%) and |1⟩ (${Math.round(p1 * 100)}%).`}
            </p>
          </div>
        </div>

        {/* Gate Buttons */}
        <div className="sage-card p-5">
          <h3 className="font-bold text-base mb-1">Press a Quantum Gate</h3>
          <p className="text-xs opacity-75 mb-3">
            Watch the violet arrow smoothly rotate on the sphere.
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            {BUTTON_GATES.map(({ gate, desc }) => (
              <button
                key={gate}
                type="button"
                onClick={() => applyGate(gate)}
                className="text-left p-3 rounded-2xl border border-[#1F5A4A]/15 hover:border-[#1F5A4A] bg-[var(--sage-card-alt)] transition flex items-start gap-2.5"
              >
                <span className="w-8 h-8 rounded-xl bg-[#1F5A4A] text-white font-extrabold text-sm grid place-items-center shrink-0">
                  {gate}
                </span>
                <span className="text-[11px] leading-snug opacity-90">{desc}</span>
              </button>
            ))}
          </div>

          {/* Direct θ / φ Sliders for Fine Control */}
          <div className="mt-4 pt-3 border-t border-[var(--sage-border)] space-y-2.5">
            <label className="block text-xs">
              <div className="flex justify-between font-semibold mb-1">
                <span>Tilt North ↔ South (θ)</span>
                <span className="font-mono-code">{thetaDeg}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={180}
                value={thetaDeg}
                onChange={(e) => {
                  const rad = (Number(e.target.value) * Math.PI) / 180;
                  setQubitState(stateFromBlochAngles(rad, bloch.phi));
                  onInteract?.();
                }}
                className="w-full accent-[#1F5A4A]"
                aria-label="Tilt angle theta in degrees"
              />
            </label>
            <label className="block text-xs">
              <div className="flex justify-between font-semibold mb-1">
                <span>Spin Around Equator / Phase (φ)</span>
                <span className="font-mono-code">{phiDeg}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={360}
                value={phiDeg}
                onChange={(e) => {
                  const rad = (Number(e.target.value) * Math.PI) / 180;
                  setQubitState(stateFromBlochAngles(bloch.theta, rad));
                  onInteract?.();
                }}
                className="w-full accent-[#A855F7]"
                aria-label="Phase angle phi in degrees"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};
