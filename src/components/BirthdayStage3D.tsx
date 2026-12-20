import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { birthdayConfig } from '../config/birthdayConfig';
import type { SceneIndex } from '../utils/birthdayLogic';
import {
  CatAccessory,
  CatRig,
  createBirthdayCake,
  createBouncingArrow,
  createCuteCat,
  createGiftBox,
  createMiniPiano,
  createSoftCloud,
  getSharedHeartGeometry,
} from '../three/proceduralModels';

export interface BirthdayStage3DProps {
  sceneIndex: SceneIndex;
  giftOpened: boolean;
  visibleCatCount: number;
  activeCatIndex: number;
  songPlaying: boolean;
  candlesBlown: boolean;
  celebrationPulse: number;
  letterMode: 'letter' | 'finale';
  onGiftTap: () => void;
  onParadeGiftTap: () => void;
}

interface BurstParticle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  rotVel: THREE.Vector3;
  life: number;
  maxLife: number;
}

const _targetVec = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _bgColorTarget = new THREE.Color();
const _floorColorTarget = new THREE.Color();
const _pointerNdc = new THREE.Vector2();

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function BirthdayStage3D(props: BirthdayStage3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  // Keep latest props & callbacks in refs so the Three.js renderer mounts strictly once
  const propsRef = useRef(props);
  propsRef.current = props;

  const lastPulseRef = useRef(props.celebrationPulse);
  const lastGiftOpenedRef = useRef(props.giftOpened);
  const lastCandlesBlownRef = useRef(props.candlesBlown);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.88;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const onContextRestored = () => {
      setWebglFailed(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f7c6dc');
    scene.fog = new THREE.Fog('#f7c6dc', 13, 30);

    // Studio environment reflection for ribbons, eyes, gold bells & piano trim
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.52;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      40,
      (container.clientWidth || window.innerWidth) / Math.max(1, container.clientHeight || window.innerHeight),
      0.1,
      80,
    );
    camera.position.set(0, 2.35, 6.2);

    // Warm/cool 3-point lighting rig balanced for rich pastel depth
    const hemiLight = new THREE.HemisphereLight(0xdbeeff, 0xd8a8d4, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff0d8, 1.05);
    keyLight.position.set(4.5, 8.5, 5.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    const d = 6;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xa892f0, 0.75);
    rimLight.position.set(-4.5, 4.2, -5.0);
    scene.add(rimLight);

    // Dreamy pastel floor disc with soft contrast gradient
    const floorCanvas = document.createElement('canvas');
    floorCanvas.width = 256;
    floorCanvas.height = 256;
    const fCtx = floorCanvas.getContext('2d')!;
    const fGrad = fCtx.createRadialGradient(128, 128, 18, 128, 128, 128);
    fGrad.addColorStop(0, '#f7d8e8');
    fGrad.addColorStop(0.55, '#e2c5f0');
    fGrad.addColorStop(1, '#c8c4f4');
    fCtx.fillStyle = fGrad;
    fCtx.fillRect(0, 0, 256, 256);
    const floorTex = new THREE.CanvasTexture(floorCanvas);
    floorTex.colorSpace = THREE.SRGBColorSpace;
    floorTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      color: 0xffffff,
      roughness: 0.94,
      metalness: 0.0,
    });
    const floorMesh = new THREE.Mesh(
      new THREE.CircleGeometry(18, 48),
      floorMat,
    );
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = 0;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    // Soft floating storybook clouds in background
    const clouds: { group: THREE.Group; baseX: number; baseY: number; speed: number; offset: number }[] = [];
    const cloudConfigs = [
      { x: -5.4, y: 3.4, z: -7.5, s: 1.15, tint: 0xfff8fb },
      { x: 5.1, y: 3.8, z: -8.2, s: 1.25, tint: 0xf4f0ff },
      { x: -2.2, y: 4.5, z: -9.5, s: 0.95, tint: 0xeaf7ff },
      { x: 2.6, y: 2.8, z: -9.0, s: 0.9, tint: 0xfff0e6 },
    ];
    cloudConfigs.forEach((cc, i) => {
      const c = createSoftCloud(cc.tint, cc.s);
      c.position.set(cc.x, cc.y, cc.z);
      scene.add(c);
      clouds.push({ group: c, baseX: cc.x, baseY: cc.y, speed: 0.14 + i * 0.04, offset: i * 1.6 });
    });

    // Instanced glowing pastel stars / sparkles floating in the sky
    const starCount = 48;
    const starGeo = new THREE.OctahedronGeometry(0.085, 0);
    const starMat = new THREE.MeshStandardMaterial({
      color: 0xfff4c2,
      emissive: 0xffd166,
      emissiveIntensity: 0.65,
      roughness: 0.25,
      metalness: 0.2,
    });
    const starMesh = new THREE.InstancedMesh(starGeo, starMat, starCount);
    const starData: { x: number; y: number; z: number; s: number; phase: number }[] = [];
    const dummy = new THREE.Object3D();
    for (let i = 0; i < starCount; i += 1) {
      const x = (Math.random() - 0.5) * 14;
      const y = 0.9 + Math.random() * 5.2;
      const z = -6.5 + Math.random() * 8.5;
      const s = 0.55 + Math.random() * 1.1;
      starData.push({ x, y, z, s, phase: Math.random() * Math.PI * 2 });
      dummy.position.set(x, y, z);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      starMesh.setMatrixAt(i, dummy.matrix);
    }
    starMesh.instanceMatrix.needsUpdate = true;
    starMesh.frustumCulled = false;
    scene.add(starMesh);

    // Hero Opening Cat + Giant Wrapped Gift Box + Bouncing Arrow (placed side-by-side so neither overlaps!)
    const heroGroup = new THREE.Group();
    scene.add(heroGroup);

    const heroCat = createCuteCat({
      furColor: '#fff2e6',
      bellyColor: '#ffffff',
      earInnerColor: '#ff9ec2',
      accentColor: '#f05a94',
      accessory: 'none',
      scale: 0.98,
    });
    heroCat.group.position.set(-0.68, 0, -0.1);
    heroCat.group.rotation.y = 0.28;
    heroGroup.add(heroCat.group);

    const heroGift = createGiftBox('#f46ca4', '#ffe9f3', 0.82);
    heroGift.group.position.set(0.66, 0, 0.35);
    heroGift.group.rotation.y = -0.26;
    heroGroup.add(heroGift.group);

    const giftArrow = createBouncingArrow();
    giftArrow.position.set(0.66, 1.38, 0.35);
    heroGroup.add(giftArrow);

    // Centerpiece 3-layer Birthday Cake & Mini Piano
    const cakeRig = createBirthdayCake(0.86);
    cakeRig.group.position.set(0, 0, 0.25);
    cakeRig.group.visible = false;
    scene.add(cakeRig.group);

    const miniPiano = createMiniPiano(0.85);
    miniPiano.position.set(2.95, 0, -0.55);
    miniPiano.rotation.y = -0.62;
    miniPiano.visible = false;
    scene.add(miniPiano);

    // Parade of 6 adorable unique cats
    const paradeAccessories: Record<string, CatAccessory> = {
      welcome: 'flag',
      cake: 'partyHat',
      dancing: 'sunglasses',
      flower: 'bouquet',
      gift: 'gift',
      baby: 'heart',
    };

    const paradeCats: CatRig[] = birthdayConfig.paradeCats.map((cfg) => {
      const cat = createCuteCat({
        furColor: cfg.furColor,
        bellyColor: cfg.bellyColor,
        earInnerColor: cfg.earInnerColor,
        accentColor: cfg.accentColor,
        accessory: paradeAccessories[cfg.id] || 'none',
        scale: cfg.id === 'baby' ? 0.64 : cfg.id === 'cake' ? 0.92 : 0.84,
      });
      cat.group.visible = false;
      scene.add(cat.group);
      return cat;
    });

    // Reusable particle burst pool (hearts, stars, confetti petals)
    const burstParticles: BurstParticle[] = [];
    const confettiGeo = new THREE.BoxGeometry(0.14, 0.03, 0.1);
    const heartGeo = getSharedHeartGeometry();
    const burstPalette = [0xff6ba6, 0xffd166, 0xc3a6ff, 0x80d8ff, 0xffb38a, 0xffffff];

    function spawnBurst(origin: THREE.Vector3, count: number, upwardBoost = 3.8, goldOnly = false) {
      const maxParticles = isSoftwareGl ? Math.min(count, 42) : count;
      for (let i = 0; i < maxParticles; i += 1) {
        const isHeart = !goldOnly && i % 3 === 0;
        const color = goldOnly
          ? i % 2 === 0 ? 0xffe082 : 0xfff8dc
          : burstPalette[i % burstPalette.length];
        const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 });
        const mesh = new THREE.Mesh(isHeart ? heartGeo : confettiGeo, mat);
        mesh.position.copy(origin);
        mesh.position.x += (Math.random() - 0.5) * 0.45;
        mesh.position.z += (Math.random() - 0.5) * 0.45;
        const s = isHeart ? 0.45 + Math.random() * 0.35 : 0.8 + Math.random() * 0.8;
        mesh.scale.setScalar(s);
        scene.add(mesh);

        const angle = Math.random() * Math.PI * 2;
        const speed = 1.6 + Math.random() * 3.4;
        burstParticles.push({
          mesh,
          vel: new THREE.Vector3(
            Math.cos(angle) * speed,
            upwardBoost + Math.random() * 3.2,
            Math.sin(angle) * speed * 0.8,
          ),
          rotVel: new THREE.Vector3(
            (Math.random() - 0.5) * 7,
            (Math.random() - 0.5) * 7,
            (Math.random() - 0.5) * 7,
          ),
          life: 0,
          maxLife: 1.9 + Math.random() * 1.1,
        });
      }
    }

    // Gentle pointer parallax & direct 3D raycasting on gift boxes
    let pointerX = 0;
    let pointerY = 0;
    const raycaster = new THREE.Raycaster();

    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointerY = -(e.clientY / Math.max(1, window.innerHeight)) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointerNdc.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      _pointerNdc.y = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      raycaster.setFromCamera(_pointerNdc, camera);

      const p = propsRef.current;
      if (p.sceneIndex === 1 && !p.giftOpened) {
        const hits = raycaster.intersectObject(heroGift.hitProxy, false);
        if (hits.length > 0) {
          p.onGiftTap();
        }
      } else if (p.sceneIndex === 2) {
        const giftCat = paradeCats[4];
        if (giftCat && giftCat.group.visible && giftCat.clickableGift) {
          const hits = raycaster.intersectObject(giftCat.clickableGift, true);
          if (hits.length > 0) {
            p.onParadeGiftTap();
          }
        }
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    // Resize observer
    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = Math.max(1, container.clientHeight || window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation state variables
    let elapsed = 0;
    let lastTime = performance.now();
    let frameId = 0;
    let disposed = false;
    let giftOpenTimer = 0;
    let candleBlowTimer = 0;

    function animateCatRig(cat: CatRig, t: number, mode: 'idle' | 'dance' | 'wave' | 'excited' | 'wish') {
      const breathe = Math.sin(t * 2.2 + cat.phaseOffset);
      const speedMult = mode === 'dance' ? 6.8 : mode === 'excited' ? 8.0 : 2.2;

      cat.bodyGroup.scale.set(
        1 + breathe * 0.018,
        1 - breathe * 0.02,
        1 + breathe * 0.018,
      );

      // Blink every ~3.5-5 seconds
      const blinkWave = (t + cat.blinkOffset) % 4.1;
      const lidScale = blinkWave > 3.92 && blinkWave < 4.06 ? 3.2 : 0.05;
      cat.eyeLeftLid.scale.y = lidScale;
      cat.eyeRightLid.scale.y = lidScale;

      // Ear twitch
      const twitch = Math.sin(t * 1.4 + cat.phaseOffset * 2) > 0.92 ? Math.sin(t * 24) * 0.16 : 0;
      cat.earLeft.rotation.z = -0.34 + twitch;
      cat.earRight.rotation.z = 0.34 - twitch * 0.5;

      // Tail wag
      cat.tailPivot.rotation.z = Math.sin(t * (mode === 'excited' || mode === 'dance' ? 7.5 : 3.2) + cat.phaseOffset) * 0.28;

      if (mode === 'dance') {
        const bounce = Math.abs(Math.sin(t * speedMult + cat.phaseOffset));
        cat.group.position.y = cat.baseY + bounce * 0.24;
        cat.headGroup.rotation.z = Math.sin(t * speedMult * 0.5 + cat.phaseOffset) * 0.22;
        cat.headGroup.rotation.y = Math.sin(t * speedMult * 0.25) * 0.28;
        cat.leftPaw.position.y = 0.48 + Math.sin(t * speedMult) * 0.12;
        cat.rightPaw.position.y = 0.48 - Math.sin(t * speedMult) * 0.12;
      } else if (mode === 'excited') {
        const hop = Math.abs(Math.sin(t * speedMult + cat.phaseOffset));
        cat.group.position.y = cat.baseY + hop * 0.34;
        cat.headGroup.rotation.z = Math.sin(t * 5) * 0.12;
        cat.leftPaw.position.y = 0.6;
        cat.rightPaw.position.y = 0.6;
      } else if (mode === 'wave') {
        cat.group.position.y = cat.baseY + Math.abs(Math.sin(t * 3.0 + cat.phaseOffset)) * 0.08;
        cat.rightPaw.position.y = 0.62 + Math.sin(t * 7.0) * 0.09;
        cat.leftPaw.position.y = 0.48;
        cat.headGroup.rotation.z = Math.sin(t * 2.2) * 0.08;
        cat.headGroup.rotation.y = pointerX * 0.22;
      } else if (mode === 'wish') {
        cat.group.position.y = cat.baseY;
        cat.headGroup.rotation.x = 0.08;
        cat.headGroup.rotation.z = Math.sin(t * 1.4 + cat.phaseOffset) * 0.05;
        cat.leftPaw.position.y = 0.54;
        cat.rightPaw.position.y = 0.54;
      } else {
        cat.group.position.y = cat.baseY + Math.sin(t * 1.8 + cat.phaseOffset) * 0.02;
        cat.headGroup.rotation.x = THREE.MathUtils.lerp(cat.headGroup.rotation.x, -pointerY * 0.12, 0.08);
        cat.headGroup.rotation.y = THREE.MathUtils.lerp(cat.headGroup.rotation.y, pointerX * 0.26, 0.08);
        cat.headGroup.rotation.z = Math.sin(t * 1.5 + cat.phaseOffset) * 0.04;
        cat.leftPaw.position.y = 0.48;
        cat.rightPaw.position.y = 0.48;
      }

      if (cat.accessoryGroup && cat.clickableGift === undefined) {
        cat.accessoryGroup.rotation.z = Math.sin(t * (mode === 'dance' ? 6.5 : 2.5) + cat.phaseOffset) * 0.1;
      }
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.ALREADY_SIGNALED;
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function tick() {
      if (disposed) return;

      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.008, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += reducedMotion ? dt * 0.25 : dt;

      const p = propsRef.current;
      const isMobile = (container?.clientWidth || window.innerWidth) < 640;

      // Detect one-shot celebration triggers
      if (p.celebrationPulse !== lastPulseRef.current) {
        lastPulseRef.current = p.celebrationPulse;
        spawnBurst(new THREE.Vector3(0, 1.35, 0.4), 38, 4.2, false);
      }
      if (p.giftOpened && !lastGiftOpenedRef.current) {
        giftOpenTimer = 0.001;
        spawnBurst(new THREE.Vector3(0, 0.85, 0.88), 58, 4.9, false);
      }
      lastGiftOpenedRef.current = p.giftOpened;

      if (p.candlesBlown && !lastCandlesBlownRef.current) {
        candleBlowTimer = 0.001;
        spawnBurst(new THREE.Vector3(0, 1.5, 0.25), 50, 3.6, true);
      }
      lastCandlesBlownRef.current = p.candlesBlown;

      // Scene sky & floor palette transitions
      if (p.sceneIndex === 1) {
        _bgColorTarget.set(p.giftOpened ? '#f9cae0' : '#f7c6dc');
        _floorColorTarget.set('#ffffff');
        hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, p.giftOpened ? 0.86 : 0.72, 3, dt);
        keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, p.giftOpened ? 1.25 : 1.05, 3, dt);
      } else if (p.sceneIndex === 6) {
        _bgColorTarget.set(p.candlesBlown ? '#4d3570' : '#2d1c48');
        _floorColorTarget.set(p.candlesBlown ? '#7d5a9e' : '#5e427c');
        hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, p.candlesBlown ? 0.62 : 0.34, 2.5, dt);
        keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, p.candlesBlown ? 0.82 : 0.28, 2.5, dt);
      } else if (p.sceneIndex === 7) {
        _bgColorTarget.set(p.letterMode === 'finale' ? '#f7bfd6' : '#f5b8cd');
        _floorColorTarget.set('#fff5f8');
        hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, p.letterMode === 'finale' ? 0.82 : 0.68, 2.5, dt);
        keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, p.letterMode === 'finale' ? 1.18 : 0.92, 2.5, dt);
      } else if (p.sceneIndex === 3) {
        _bgColorTarget.set('#dacaf7');
        _floorColorTarget.set('#fff5fc');
        hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, 0.78, 2.5, dt);
        keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, 1.08, 2.5, dt);
      } else {
        _bgColorTarget.set('#cfe6fa');
        _floorColorTarget.set('#f7f2ff');
        hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, 0.76, 2.5, dt);
        keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, 1.02, 2.5, dt);
      }
      floorMat.color.lerp(_floorColorTarget, Math.min(1, dt * 3));

      if (scene.background instanceof THREE.Color) {
        scene.background.lerp(_bgColorTarget, Math.min(1, dt * 3));
        if (scene.fog instanceof THREE.Fog) {
          scene.fog.color.copy(scene.background);
        }
      }

      // Clouds gentle drift
      clouds.forEach((c) => {
        c.group.position.x = c.baseX + Math.sin(elapsed * c.speed + c.offset) * 0.85;
        c.group.position.y = c.baseY + Math.cos(elapsed * c.speed * 0.8 + c.offset) * 0.18;
      });

      // Twinkling floating stars
      for (let i = 0; i < starCount; i += 1) {
        const sd = starData[i];
        const pulse = 0.72 + Math.sin(elapsed * 2.2 + sd.phase) * 0.32;
        dummy.position.set(sd.x, sd.y + Math.sin(elapsed * 1.1 + sd.phase) * 0.15, sd.z);
        dummy.rotation.y = elapsed * 0.8 + sd.phase;
        dummy.rotation.x = elapsed * 0.5 + sd.phase;
        dummy.scale.setScalar(sd.s * pulse);
        dummy.updateMatrix();
        starMesh.setMatrixAt(i, dummy.matrix);
      }
      starMesh.instanceMatrix.needsUpdate = true;

      // Scene 1: Hero cat & gift side-by-side (re-centers gently on mobile)
      heroGroup.visible = p.sceneIndex === 1;
      if (p.sceneIndex === 1) {
        const heroCatX = isMobile ? -0.45 : -0.68;
        const heroGiftX = isMobile ? 0.52 : 0.66;
        heroCat.group.position.x = THREE.MathUtils.damp(heroCat.group.position.x, heroCatX, 5, dt);
        heroGift.group.position.x = THREE.MathUtils.damp(heroGift.group.position.x, heroGiftX, 5, dt);
        giftArrow.position.x = heroGift.group.position.x;
        animateCatRig(heroCat, elapsed, p.giftOpened ? 'excited' : 'idle');

        if (!p.giftOpened) {
          giftOpenTimer = 0;
          heroGift.lidGroup.position.set(0, 0.82 * 0.78, 0);
          heroGift.lidGroup.rotation.set(0, 0, 0);
          heroGift.ribbonBow.scale.setScalar(1);
          heroGift.group.rotation.z = Math.sin(elapsed * 2.8) * 0.025;
          (heroGift.innerGlow.material as THREE.MeshBasicMaterial).opacity = 0;
          giftArrow.visible = true;
          giftArrow.position.y = 1.42 + Math.sin(elapsed * 4.5) * 0.16;
          giftArrow.rotation.y = elapsed * 1.1;
        } else {
          giftOpenTimer += dt;
          giftArrow.visible = false;
          // Brief exciting shake, then ribbon unties & lid flies open
          if (giftOpenTimer < 0.25) {
            heroGift.group.rotation.z = Math.sin(giftOpenTimer * 55) * 0.12;
          } else {
            heroGift.group.rotation.z = THREE.MathUtils.damp(heroGift.group.rotation.z, 0, 8, dt);
            const tFly = Math.min(1, (giftOpenTimer - 0.25) * 1.6);
            heroGift.lidGroup.position.y = 0.82 * 0.78 + tFly * 2.3;
            heroGift.lidGroup.position.x = tFly * 0.8;
            heroGift.lidGroup.rotation.z = -tFly * 1.25;
            heroGift.lidGroup.rotation.x = tFly * 0.65;
            heroGift.ribbonBow.scale.setScalar(Math.max(0.01, 1 - tFly * 0.6));
            (heroGift.innerGlow.material as THREE.MeshBasicMaterial).opacity = Math.sin(tFly * Math.PI) * 0.85;
          }
        }
      }

      // Cake & Mini Piano visibility
      const showCake = (p.sceneIndex === 2 && p.visibleCatCount >= 2) || p.sceneIndex === 3 || p.sceneIndex === 6 || (p.sceneIndex === 7 && p.letterMode === 'finale');
      cakeRig.group.visible = showCake;
      if (showCake) {
        if (p.sceneIndex === 2) {
          cakeRig.group.position.x = THREE.MathUtils.damp(cakeRig.group.position.x, -1.65, 4, dt);
          cakeRig.group.position.z = THREE.MathUtils.damp(cakeRig.group.position.z, -0.45, 4, dt);
        } else {
          cakeRig.group.position.x = THREE.MathUtils.damp(cakeRig.group.position.x, 0, 4, dt);
          cakeRig.group.position.z = THREE.MathUtils.damp(cakeRig.group.position.z, p.sceneIndex === 6 ? 0.35 : 0.1, 4, dt);
        }

        // Candle flame flicker / extinguish
        if (p.sceneIndex === 6 && p.candlesBlown) {
          candleBlowTimer += dt;
          cakeRig.flames.forEach((f) => {
            f.scale.setScalar(Math.max(0.001, 1 - candleBlowTimer * 4));
            f.visible = candleBlowTimer < 0.26;
          });
          cakeRig.flameLights.forEach((l) => {
            l.intensity = THREE.MathUtils.damp(l.intensity, 0.2, 5, dt);
          });
          cakeRig.smokePuffs.forEach((s, i) => {
            const pT = Math.min(1, Math.max(0, (candleBlowTimer - i * 0.04) * 0.55));
            s.position.y = 1.56 + pT * 1.15;
            s.position.x += Math.sin(elapsed * 3 + i) * 0.002;
            s.scale.setScalar(0.8 + pT * 1.6);
            (s.material as THREE.MeshBasicMaterial).opacity = Math.sin(pT * Math.PI) * 0.5;
          });
        } else {
          candleBlowTimer = 0;
          cakeRig.flames.forEach((f, i) => {
            f.visible = true;
            const flick = 0.88 + Math.sin(elapsed * 14 + i * 2.1) * 0.16;
            f.scale.set(flick * 0.95, flick * 1.1, flick * 0.95);
            f.rotation.z = Math.sin(elapsed * 9 + i) * 0.12;
          });
          cakeRig.flameLights.forEach((l) => {
            l.intensity = (p.sceneIndex === 6 ? 3.8 : 1.4) + Math.sin(elapsed * 12) * 0.35;
          });
          cakeRig.smokePuffs.forEach((s) => {
            (s.material as THREE.MeshBasicMaterial).opacity = 0;
          });
        }
      }

      miniPiano.visible = p.sceneIndex === 3;

      // Parade / gathered cats choreography — wide clean semicircle around cake with ZERO clipping!
      const showParadeCats = p.sceneIndex >= 2;
      const semiSlots = [
        { x: -3.55, z: -0.25, rot: 0.42 },
        { x: -2.25, z: -1.15, rot: 0.25 },
        { x: -0.88, z: -1.68, rot: 0.08 },
        { x: 0.88, z: -1.68, rot: -0.08 },
        { x: 2.25, z: -1.1, rot: -0.25 },
        { x: 3.45, z: -0.15, rot: -0.45 },
      ];

      paradeCats.forEach((cat, idx) => {
        if (!showParadeCats) {
          cat.group.visible = false;
          return;
        }
        const isUnlocked = p.sceneIndex > 2 || idx < p.visibleCatCount;
        cat.group.visible = isUnlocked;
        if (!isUnlocked) {
          cat.group.position.set(idx % 2 === 0 ? -7.5 : 7.5, 0, -0.5);
          return;
        }

        if (p.sceneIndex === 2) {
          // Highlight active parade cat in center front while others frame behind
          const isFeatured = idx === p.activeCatIndex;
          const slot = isFeatured
            ? { x: 0, z: 0.75, rot: 0 }
            : semiSlots[idx];
          cat.group.position.x = THREE.MathUtils.damp(cat.group.position.x, slot.x * (isMobile ? 0.62 : 0.9), 4.5, dt);
          cat.group.position.z = THREE.MathUtils.damp(cat.group.position.z, slot.z, 4.5, dt);
          cat.group.rotation.y = THREE.MathUtils.damp(
            cat.group.rotation.y,
            idx === 2 && isFeatured ? Math.sin(elapsed * 3.5) * 0.65 : slot.rot,
            5,
            dt,
          );
          const mode = idx === 2 ? 'dance' : idx === 0 || idx === 5 ? 'wave' : 'excited';
          animateCatRig(cat, elapsed, isFeatured ? mode : 'idle');
        } else if (p.sceneIndex === 3) {
          const songSlot = idx === 3
            ? { x: 2.1, z: -0.5, rot: 0.25 } // right beside mini piano
            : semiSlots[idx];
          cat.group.position.x = THREE.MathUtils.damp(cat.group.position.x, songSlot.x * (isMobile ? 0.65 : 0.92), 4, dt);
          cat.group.position.z = THREE.MathUtils.damp(cat.group.position.z, songSlot.z, 4, dt);
          cat.group.rotation.y = THREE.MathUtils.damp(cat.group.rotation.y, songSlot.rot, 4, dt);
          animateCatRig(cat, elapsed, p.songPlaying ? (idx === 2 || idx === 5 ? 'excited' : 'dance') : 'wave');
        } else if (p.sceneIndex === 6) {
          const wishSlot = semiSlots[idx];
          cat.group.position.x = THREE.MathUtils.damp(cat.group.position.x, wishSlot.x * (isMobile ? 0.62 : 0.78), 4, dt);
          cat.group.position.z = THREE.MathUtils.damp(cat.group.position.z, wishSlot.z * 0.95 - 0.15, 4, dt);
          cat.group.rotation.y = THREE.MathUtils.damp(cat.group.rotation.y, Math.atan2(-wishSlot.x, 0.45 - wishSlot.z), 4, dt);
          animateCatRig(cat, elapsed, p.candlesBlown ? 'excited' : 'wish');
        } else if (p.sceneIndex === 7 && p.letterMode === 'finale') {
          const fSlot = semiSlots[idx];
          cat.group.position.x = THREE.MathUtils.damp(cat.group.position.x, fSlot.x * (isMobile ? 0.62 : 0.95), 4, dt);
          cat.group.position.z = THREE.MathUtils.damp(cat.group.position.z, fSlot.z + 0.15, 4, dt);
          cat.group.rotation.y = THREE.MathUtils.damp(cat.group.rotation.y, idx === 2 ? Math.sin(elapsed * 4) * 0.8 : fSlot.rot * 0.6, 5, dt);
          animateCatRig(cat, elapsed, idx % 2 === 0 ? 'dance' : 'excited');
        } else if (p.sceneIndex === 7 && p.letterMode === 'letter') {
          // Only baby kitten peeks softly beside the letter
          cat.group.visible = idx === 5;
          if (idx === 5) {
            cat.group.position.x = THREE.MathUtils.damp(cat.group.position.x, isMobile ? 0 : -2.6, 3.5, dt);
            cat.group.position.z = THREE.MathUtils.damp(cat.group.position.z, 0.45, 3.5, dt);
            cat.group.rotation.y = THREE.MathUtils.damp(cat.group.rotation.y, 0.35, 3.5, dt);
            animateCatRig(cat, elapsed, 'wave');
          }
        } else {
          // Scenes 4 & 5: gentle cozy background silhouettes behind interactive cards
          const bgSlot = semiSlots[idx];
          cat.group.position.x = THREE.MathUtils.damp(cat.group.position.x, bgSlot.x * 1.05, 3, dt);
          cat.group.position.z = THREE.MathUtils.damp(cat.group.position.z, bgSlot.z - 2.4, 3, dt);
          cat.group.rotation.y = THREE.MathUtils.damp(cat.group.rotation.y, bgSlot.rot * 0.5, 3, dt);
          animateCatRig(cat, elapsed, 'idle');
        }
      });

      // Update burst particles
      for (let i = burstParticles.length - 1; i >= 0; i -= 1) {
        const bp = burstParticles[i];
        bp.life += dt;
        if (bp.life >= bp.maxLife) {
          scene.remove(bp.mesh);
          (bp.mesh.material as THREE.Material).dispose();
          burstParticles.splice(i, 1);
          continue;
        }
        bp.vel.y -= 5.8 * dt;
        bp.mesh.position.addScaledVector(bp.vel, dt);
        bp.mesh.rotation.x += bp.rotVel.x * dt;
        bp.mesh.rotation.y += bp.rotVel.y * dt;
        bp.mesh.rotation.z += bp.rotVel.z * dt;
        const fade = 1 - bp.life / bp.maxLife;
        (bp.mesh.material as THREE.MeshBasicMaterial).opacity = fade;
      }

      // Camera choreography per chapter (smooth exponential damping)
      const camZMobile = isMobile ? 3.55 : 0;
      if (p.sceneIndex === 1) {
        _targetVec.set(pointerX * 0.3, 2.08 + pointerY * 0.12, 5.75 + camZMobile);
        _targetLook.set(0, 0.78, 0.12);
      } else if (p.sceneIndex === 2) {
        _targetVec.set(pointerX * 0.35, 2.35, 6.8 + camZMobile);
        _targetLook.set(0, 0.65, 0.1);
      } else if (p.sceneIndex === 3) {
        _targetVec.set(Math.sin(elapsed * 0.4) * 0.45, 2.75, 7.9 + camZMobile);
        _targetLook.set(0.15, 0.85, -0.35);
      } else if (p.sceneIndex === 6) {
        _targetVec.set(pointerX * 0.25, 2.25, 6.5 + camZMobile * 0.85);
        _targetLook.set(0, 0.88, -0.2);
      } else if (p.sceneIndex === 7 && p.letterMode === 'finale') {
        _targetVec.set(Math.sin(elapsed * 0.45) * 0.6, 2.5, 7.7 + camZMobile);
        _targetLook.set(0, 0.85, -0.15);
      } else {
        _targetVec.set(pointerX * 0.28, 2.3, 7.2 + camZMobile);
        _targetLook.set(0, 0.9, -0.6);
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetVec.x, 3.2, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetVec.y, 3.2, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetVec.z, 3.2, dt);
      camera.lookAt(_targetLook);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      burstParticles.forEach((bp) => {
        scene.remove(bp.mesh);
        (bp.mesh.material as THREE.Material).dispose();
      });
      envTex.dispose();
      floorTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const fallbackBg =
    props.sceneIndex === 6
      ? 'linear-gradient(180deg, #2d1f47 0%, #5e3a73 100%)'
      : props.sceneIndex === 7
        ? 'linear-gradient(180deg, #f9c5d5 0%, #ffd6c0 55%, #dccbff 100%)'
        : 'linear-gradient(180deg, #ffdbe9 0%, #e7dcff 50%, #c9efff 100%)';

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden"
      style={{ background: fallbackBg }}
      aria-hidden="true"
    >
      <div
        ref={mountRef}
        data-testid="birthday-3d-canvas"
        className="w-full h-full"
      />
      {webglFailed && (
        <div className="pointer-events-none fixed inset-0 flex items-center justify-center">
          <div className="h-64 w-64 rounded-full bg-white/40 blur-3xl" />
        </div>
      )}
    </div>
  );
}
