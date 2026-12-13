import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const vertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform float uTime;
  uniform float uLight;
  uniform vec2 uResolution;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 4; i++) {
      value += amplitude * noise(p);
      p = p * 2.03 + vec2(8.7, 3.1);
      amplitude *= 0.5;
    }
    return value;
  }

  void main() {
    vec2 uv = vUv;
    vec2 p = (uv - 0.5) * vec2(uResolution.x / uResolution.y, 1.0);
    float time = uTime * 0.045;
    float warp = fbm(p * 1.35 + vec2(time * 0.7, -time * 0.35));

    float streamA = p.y * 0.34
      + sin(p.x * 0.82 + sin(p.y * 1.2 + time) * 0.42 + warp * 1.5) * 0.78
      + sin(p.x * 0.3 - time * 0.6) * 0.32;
    float streamB = p.y * 0.48
      + sin(p.x * 0.62 - sin(p.y * 0.8 - time * 0.8) * 0.55 + warp) * 0.92
      - 1.45;

    float broadA = exp(-streamA * streamA * 1.05);
    float broadB = exp(-streamB * streamB * 0.82);
    float rimA = exp(-abs(streamA + 0.12 + warp * 0.035) * 48.0);
    float rimB = exp(-abs(streamB - 0.1 - warp * 0.03) * 42.0);
    float caustic = pow(max(0.0, sin((p.x * 1.4 + p.y * 0.7 + warp * 0.75) * 4.0)), 18.0);
    float grain = hash(uv * uResolution) - 0.5;

    vec3 darkBase = mix(vec3(0.004, 0.005, 0.009), vec3(0.014, 0.01, 0.023), smoothstep(-0.9, 0.8, p.x));
    darkBase += vec3(0.006, 0.022, 0.02) * exp(-dot(p - vec2(-0.65, 0.15), p - vec2(-0.65, 0.15)) * 0.7);
    darkBase += vec3(0.026, 0.012, 0.046) * exp(-dot(p - vec2(0.55, -0.15), p - vec2(0.55, -0.15)) * 0.9);

    vec3 lightBase = mix(vec3(0.78, 0.88, 0.86), vec3(0.9, 0.86, 0.96), smoothstep(-0.8, 0.9, p.x));
    lightBase += vec3(0.06, 0.12, 0.11) * exp(-dot(p - vec2(-0.7, 0.1), p - vec2(-0.7, 0.1)) * 0.8);
    lightBase += vec3(0.12, 0.08, 0.19) * exp(-dot(p - vec2(0.55, -0.15), p - vec2(0.55, -0.15)) * 0.9);

    vec3 darkGlass = vec3(0.12, 0.14, 0.18) * broadA
      + vec3(0.08, 0.11, 0.13) * broadB
      + vec3(0.92, 0.96, 1.0) * (rimA * 0.82 + rimB * 0.72)
      + vec3(0.12, 0.26, 0.24) * caustic * (broadA + broadB);
    vec3 lightGlass = vec3(0.19, 0.28, 0.29) * broadA
      + vec3(0.29, 0.22, 0.38) * broadB
      + vec3(1.0, 1.0, 1.0) * (rimA * 0.66 + rimB * 0.58)
      + vec3(0.24, 0.38, 0.36) * caustic * (broadA + broadB);

    vec3 color = mix(darkBase + darkGlass, lightBase + lightGlass, uLight);
    color += grain * mix(0.012, 0.018, uLight);
    color = clamp(color, 0.0, 1.0);
    gl_FragColor = vec4(color, 1.0);
  }
`;

function createEnvironmentMap(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Unable to create the liquid-glass environment map.');

  const background = context.createLinearGradient(0, 0, canvas.width, canvas.height);
  background.addColorStop(0, '#11121a');
  background.addColorStop(0.38, '#343944');
  background.addColorStop(0.62, '#171821');
  background.addColorStop(1, '#22202d');
  context.fillStyle = background;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const lights = [
    { x: 70, y: 58, w: 210, h: 20, color: 'rgba(255,255,255,0.96)' },
    { x: 430, y: 84, w: 360, h: 16, color: 'rgba(228,236,255,0.78)' },
    { x: 770, y: 180, w: 190, h: 28, color: 'rgba(190,245,232,0.62)' },
    { x: 235, y: 340, w: 330, h: 18, color: 'rgba(220,205,255,0.74)' },
    { x: 690, y: 420, w: 250, h: 14, color: 'rgba(255,255,255,0.68)' },
  ];

  for (const light of lights) {
    const glow = context.createRadialGradient(
      light.x + light.w / 2,
      light.y + light.h / 2,
      1,
      light.x + light.w / 2,
      light.y + light.h / 2,
      light.w * 0.85,
    );
    glow.addColorStop(0, light.color);
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    context.fillStyle = glow;
    context.fillRect(light.x - light.w, light.y - light.w, light.w * 3, light.w * 3);
    context.fillStyle = light.color;
    context.fillRect(light.x, light.y, light.w, light.h);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.flipY = false;
  return texture;
}

function createLiquidGeometry(width: number): THREE.BufferGeometry {
  const columns = 220;
  const rows = 30;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let column = 0; column <= columns; column += 1) {
    const u = column / columns;
    const x = (u - 0.5) * width * 1.3;
    const centerY = Math.sin(u * Math.PI * 2.15 + 0.4) * 1.1
      + Math.sin(u * Math.PI * 4.1 - 0.9) * 0.38;
    const halfWidth = 0.44 + (Math.sin(u * Math.PI * 2.4 + 0.5) + 1) * 0.25;

    for (let row = 0; row <= rows; row += 1) {
      const v = (row / rows) * 2 - 1;
      const edgeFade = 1 - v * v;
      const y = centerY + v * halfWidth;
      const z = -0.32 + edgeFade * 0.22 + Math.sin(u * Math.PI * 4.0) * 0.18;
      positions.push(x, y, z);

      if (column < columns && row < rows) {
        const index = column * (rows + 1) + row;
        indices.push(index, index + rows + 1, index + 1);
        indices.push(index + 1, index + rows + 1, index + rows + 2);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function LiquidBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      powerPreference: 'low-power',
    });
    if (!context) return;

    const renderer = new THREE.WebGLRenderer({ canvas, context });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
    camera.position.set(0, 0, 8);

    const uniforms = {
      uTime: { value: 0 },
      uLight: { value: 1 },
      uResolution: { value: new THREE.Vector2(1, 1) },
    };
    const backgroundMaterial = new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      depthWrite: false,
      depthTest: false,
    });
    const background = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), backgroundMaterial);
    background.position.z = -5;
    background.renderOrder = -1;
    scene.add(background);

    const environment = createEnvironmentMap();
    scene.environment = environment;
    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xf6f5ff,
      metalness: 0.04,
      roughness: 0.055,
      transmission: 0.94,
      thickness: 1.4,
      ior: 1.34,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      attenuationColor: new THREE.Color('#bfeee4'),
      attenuationDistance: 3.5,
      side: THREE.DoubleSide,
    });
    const liquid = new THREE.Mesh(new THREE.BufferGeometry(), glassMaterial);
    liquid.position.z = 0.2;
    scene.add(liquid);

    const droplets = [
      new THREE.Mesh(new THREE.SphereGeometry(0.48, 36, 28), glassMaterial),
      new THREE.Mesh(new THREE.SphereGeometry(0.26, 32, 24), glassMaterial),
    ];
    droplets[0].scale.set(1.18, 0.82, 0.62);
    droplets[0].position.set(0, 2.75, 0.05);
    droplets[1].position.set(0, -2.8, 0.35);
    scene.add(...droplets);

    const resize = () => {
      const width = Math.max(window.innerWidth, 1);
      const height = Math.max(window.innerHeight, 1);
      const aspect = width / height;
      const viewHeight = 10;
      const viewWidth = viewHeight * aspect;

      renderer.setSize(width, height, false);
      camera.left = -viewWidth / 2;
      camera.right = viewWidth / 2;
      camera.top = viewHeight / 2;
      camera.bottom = -viewHeight / 2;
      camera.updateProjectionMatrix();
      uniforms.uResolution.value.set(width, height);
      background.geometry.dispose();
      background.geometry = new THREE.PlaneGeometry(viewWidth + 2, viewHeight + 2);
      liquid.geometry.dispose();
      liquid.geometry = createLiquidGeometry(viewWidth);
      renderer.render(scene, camera);
    };

    let frame = 0;
    let lastFrame = 0;
    let reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let disposed = false;
    const syncTheme = () => {
      const theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'sage';
      uniforms.uLight.value = theme === 'dark' ? 0 : 1;
      reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        || document.querySelector('.reduced-motion') !== null;
    };

    const draw = (timestamp: number) => {
      frame = 0;
      if (disposed || document.hidden) return;
      if (!reducedMotion && timestamp - lastFrame < 32) {
        frame = window.requestAnimationFrame(draw);
        return;
      }
      lastFrame = timestamp;
      uniforms.uLight.value = document.documentElement.dataset.theme === 'dark' ? 0 : 1;
      uniforms.uTime.value = reducedMotion ? 0 : timestamp / 1000;
      liquid.rotation.z = reducedMotion ? 0 : Math.sin(timestamp * 0.00012) * 0.025;
      droplets[0].rotation.z = reducedMotion ? 0 : Math.sin(timestamp * 0.00018) * 0.14;
      droplets[1].rotation.z = reducedMotion ? 0 : Math.cos(timestamp * 0.00016) * 0.18;
      renderer.render(scene, camera);
      if (!reducedMotion) frame = window.requestAnimationFrame(draw);
    };

    const start = () => {
      if (!frame && !disposed && !document.hidden && !reducedMotion) {
        frame = window.requestAnimationFrame(draw);
      }
    };
    const onVisibilityChange = () => {
      if (document.hidden && frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      } else {
        start();
      }
    };
    const onMotionPreferenceChange = () => {
      syncTheme();
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      draw(performance.now());
      start();
    };
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const observer = new MutationObserver(() => {
      syncTheme();
      if (frame) return;
      renderer.render(scene, camera);
      start();
    });

    resize();
    syncTheme();
    draw(0);
    start();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibilityChange);
    motionPreference.addEventListener('change', onMotionPreferenceChange);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    observer.observe(document.getElementById('root') ?? document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
      subtree: true,
    });

    return () => {
      disposed = true;
      if (frame) window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      motionPreference.removeEventListener('change', onMotionPreferenceChange);
      background.geometry.dispose();
      backgroundMaterial.dispose();
      liquid.geometry.dispose();
      glassMaterial.dispose();
      droplets.forEach((droplet) => droplet.geometry.dispose());
      environment.dispose();
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} className="liquid-glass-backdrop" aria-hidden="true" />;
}
