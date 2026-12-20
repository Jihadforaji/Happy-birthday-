import * as THREE from 'three';

export type CatAccessory = 'none' | 'flag' | 'cake' | 'sunglasses' | 'bouquet' | 'gift' | 'heart' | 'partyHat';

export interface CuteCatOptions {
  furColor: string;
  bellyColor?: string;
  earInnerColor?: string;
  accentColor?: string;
  accessory?: CatAccessory;
  scale?: number;
  withContactShadow?: boolean;
}

export interface CatRig {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  earLeft: THREE.Group;
  earRight: THREE.Group;
  eyeLeftLid: THREE.Mesh;
  eyeRightLid: THREE.Mesh;
  tailPivot: THREE.Group;
  leftPaw: THREE.Mesh;
  rightPaw: THREE.Mesh;
  accessoryGroup?: THREE.Group;
  clickableGift?: THREE.Group;
  baseY: number;
  blinkOffset: number;
  phaseOffset: number;
}

export interface GiftBoxRig {
  group: THREE.Group;
  lidGroup: THREE.Group;
  ribbonBow: THREE.Group;
  innerGlow: THREE.Mesh;
  hitProxy: THREE.Mesh;
  basePos: THREE.Vector3;
}

export interface CakeRig {
  group: THREE.Group;
  flames: THREE.Group[];
  flameLights: THREE.PointLight[];
  smokePuffs: THREE.Mesh[];
}

let cachedShadowTexture: THREE.CanvasTexture | null = null;
let cachedHeartGeometry: THREE.ExtrudeGeometry | null = null;

export function getContactShadowTexture(): THREE.CanvasTexture {
  if (cachedShadowTexture) return cachedShadowTexture;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.05, size / 2, size / 2, size * 0.48);
  grad.addColorStop(0, 'rgba(92, 46, 86, 0.36)');
  grad.addColorStop(0.55, 'rgba(92, 46, 86, 0.14)');
  grad.addColorStop(1, 'rgba(92, 46, 86, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedShadowTexture = tex;
  return tex;
}

export function getSharedHeartGeometry(): THREE.ExtrudeGeometry {
  if (cachedHeartGeometry) return cachedHeartGeometry;
  const shape = new THREE.Shape();
  const s = 0.025;
  shape.moveTo(0, 0.25 * s * 14);
  shape.bezierCurveTo(0, 0.5 * s * 14, -0.5 * s * 14, 0.7 * s * 14, -0.5 * s * 14, 0.25 * s * 14);
  shape.bezierCurveTo(-0.5 * s * 14, -0.15 * s * 14, 0, -0.45 * s * 14, 0, -0.75 * s * 14);
  shape.bezierCurveTo(0, -0.45 * s * 14, 0.5 * s * 14, -0.15 * s * 14, 0.5 * s * 14, 0.25 * s * 14);
  shape.bezierCurveTo(0.5 * s * 14, 0.7 * s * 14, 0, 0.5 * s * 14, 0, 0.25 * s * 14);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.09,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.035,
    bevelThickness: 0.035,
  });
  geo.center();
  cachedHeartGeometry = geo;
  return geo;
}

export function createContactShadow(radius = 0.85, opacity = 0.42): THREE.Mesh {
  const geo = new THREE.CircleGeometry(radius, 28);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: getContactShadowTexture(),
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.015;
  return mesh;
}

export function createSoftCloud(tint = 0xffffff, scale = 1): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: tint,
    roughness: 0.92,
    metalness: 0.0,
    emissive: new THREE.Color(tint),
    emissiveIntensity: 0.14,
  });
  const puffs = [
    { x: 0, y: 0.15, z: 0, r: 0.85 },
    { x: -0.72, y: 0, z: 0.05, r: 0.62 },
    { x: 0.75, y: -0.02, z: -0.05, r: 0.65 },
    { x: -0.32, y: 0.42, z: -0.1, r: 0.56 },
    { x: 0.36, y: 0.38, z: 0.08, r: 0.54 },
  ];
  const geo = new THREE.SphereGeometry(1, 18, 14);
  for (const p of puffs) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(p.x, p.y, p.z);
    m.scale.set(p.r, p.r * 0.72, p.r * 0.78);
    group.add(m);
  }
  group.scale.setScalar(scale);
  return group;
}

export function createBouncingArrow(): THREE.Group {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xffbe3b,
    roughness: 0.28,
    metalness: 0.25,
    emissive: 0xe68a00,
    emissiveIntensity: 0.22,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xe84888,
    roughness: 0.32,
    metalness: 0.1,
  });

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.44, 16), bodyMat);
  shaft.position.y = 0.42;
  group.add(shaft);

  const head = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.36, 18), bodyMat);
  head.rotation.x = Math.PI;
  head.position.y = 0.08;
  group.add(head);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.03, 10, 20), trimMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.62;
  group.add(ring);

  return group;
}

export function createGiftBox(boxColor = '#f46ca4', ribbonColor = '#ffe9f3', size = 0.78): GiftBoxRig {
  const group = new THREE.Group();
  const boxMat = new THREE.MeshStandardMaterial({
    color: boxColor,
    roughness: 0.48,
    metalness: 0.04,
  });
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: ribbonColor,
    roughness: 0.26,
    metalness: 0.14,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf4b63d,
    roughness: 0.24,
    metalness: 0.65,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(size, size * 0.78, size), boxMat);
  body.position.y = size * 0.39;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Vertical ribbons around body
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(size * 1.03, size * 0.79, size * 0.19), ribbonMat);
  r1.position.y = size * 0.39;
  group.add(r1);
  const r2 = new THREE.Mesh(new THREE.BoxGeometry(size * 0.19, size * 0.79, size * 1.03), ribbonMat);
  r2.position.y = size * 0.39;
  group.add(r2);

  // Glowing inner core revealed when lid opens
  const innerGlow = new THREE.Mesh(
    new THREE.SphereGeometry(size * 0.32, 16, 14),
    new THREE.MeshBasicMaterial({
      color: 0xffe49e,
      transparent: true,
      opacity: 0.0,
    }),
  );
  innerGlow.position.y = size * 0.65;
  group.add(innerGlow);

  // Separate lid group so it flies open cleanly
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, size * 0.78, 0);

  const lid = new THREE.Mesh(new THREE.BoxGeometry(size * 1.1, size * 0.22, size * 1.1), boxMat);
  lid.position.y = size * 0.11;
  lid.castShadow = true;
  lidGroup.add(lid);

  const lr1 = new THREE.Mesh(new THREE.BoxGeometry(size * 1.13, size * 0.24, size * 0.2), ribbonMat);
  lr1.position.y = size * 0.11;
  lidGroup.add(lr1);
  const lr2 = new THREE.Mesh(new THREE.BoxGeometry(size * 0.2, size * 0.24, size * 1.13), ribbonMat);
  lr2.position.y = size * 0.11;
  lidGroup.add(lr2);

  // Puffy satin bow loops on top of lid
  const ribbonBow = new THREE.Group();
  ribbonBow.position.y = size * 0.26;
  const loopGeo = new THREE.TorusGeometry(size * 0.17, size * 0.055, 10, 20);
  const leftLoop = new THREE.Mesh(loopGeo, ribbonMat);
  leftLoop.position.set(-size * 0.16, size * 0.06, 0);
  leftLoop.rotation.z = 0.45;
  ribbonBow.add(leftLoop);

  const rightLoop = new THREE.Mesh(loopGeo, ribbonMat);
  rightLoop.position.set(size * 0.16, size * 0.06, 0);
  rightLoop.rotation.z = -0.45;
  ribbonBow.add(rightLoop);

  const knot = new THREE.Mesh(new THREE.SphereGeometry(size * 0.095, 14, 12), goldMat);
  knot.position.y = size * 0.04;
  ribbonBow.add(knot);

  lidGroup.add(ribbonBow);
  group.add(lidGroup);

  // Generous invisible hit proxy for easy touch/mobile raycasting
  const hitProxy = new THREE.Mesh(
    new THREE.BoxGeometry(size * 1.5, size * 1.5, size * 1.5),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitProxy.position.y = size * 0.56;
  hitProxy.name = 'giftHitProxy';
  group.add(hitProxy);

  return {
    group,
    lidGroup,
    ribbonBow,
    innerGlow,
    hitProxy,
    basePos: new THREE.Vector3(),
  };
}

export function createBirthdayCake(scale = 1): CakeRig {
  const group = new THREE.Group();

  // Porcelain scalloped stand
  const standMat = new THREE.MeshStandardMaterial({
    color: 0xf7e7f0,
    roughness: 0.24,
    metalness: 0.08,
  });
  const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.84, 0.09, 28), standMat);
  basePlate.position.y = 0.26;
  basePlate.receiveShadow = true;
  group.add(basePlate);

  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.46, 0.22, 20), standMat);
  pedestal.position.y = 0.11;
  group.add(pedestal);

  // Three richer pastel frosted layers
  const tierData = [
    { r: 0.72, h: 0.34, y: 0.47, color: 0xf592ba, icing: 0xfff5f0 },
    { r: 0.53, h: 0.3, y: 0.79, color: 0xf7cb85, icing: 0xffd0e3 },
    { r: 0.35, h: 0.26, y: 1.07, color: 0xbba1fa, icing: 0xfff7f0 },
  ];

  const dollopGeo = new THREE.SphereGeometry(0.065, 10, 8);
  const sprinkleColors = [0xff6ba6, 0xffd166, 0x80d8ff, 0xc3a6ff];

  tierData.forEach((t, ti) => {
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(t.r, t.r * 1.03, t.h, 28),
      new THREE.MeshStandardMaterial({ color: t.color, roughness: 0.65, metalness: 0.02 }),
    );
    body.position.y = t.y;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const icingMat = new THREE.MeshStandardMaterial({ color: t.icing, roughness: 0.38, metalness: 0.02 });
    const topCap = new THREE.Mesh(new THREE.CylinderGeometry(t.r * 1.03, t.r * 1.03, 0.06, 28), icingMat);
    topCap.position.y = t.y + t.h / 2 - 0.01;
    group.add(topCap);

    // Decorative frosting dollops around base rim of each layer
    const count = 12 - ti * 2;
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2;
      const d = new THREE.Mesh(dollopGeo, icingMat);
      d.position.set(Math.cos(a) * t.r * 0.96, t.y - t.h / 2 + 0.04, Math.sin(a) * t.r * 0.96);
      d.scale.setScalar(0.9);
      group.add(d);

      // Tiny colored sprinkle pearl on rim
      const pearl = new THREE.Mesh(
        new THREE.SphereGeometry(0.032, 8, 8),
        new THREE.MeshStandardMaterial({
          color: sprinkleColors[(i + ti) % sprinkleColors.length],
          roughness: 0.25,
          metalness: 0.15,
        }),
      );
      pearl.position.set(Math.cos(a + 0.22) * t.r * 0.88, t.y + t.h / 2 + 0.035, Math.sin(a + 0.22) * t.r * 0.88);
      group.add(pearl);
    }
  });

  // 5 birthday candles with glowing flames
  const flames: THREE.Group[] = [];
  const flameLights: THREE.PointLight[] = [];
  const smokePuffs: THREE.Mesh[] = [];
  const candleColors = [0xff7eb3, 0x9bd8ff, 0xffe082, 0xc9b1ff, 0xffb38a];
  const candleGeo = new THREE.CylinderGeometry(0.032, 0.034, 0.28, 12);
  const flameOuterGeo = new THREE.ConeGeometry(0.046, 0.14, 12);
  const flameInnerGeo = new THREE.SphereGeometry(0.028, 10, 8);
  const smokeGeo = new THREE.SphereGeometry(0.055, 10, 8);

  const candlePositions = [
    [0, 0],
    [0.16, 0.06],
    [-0.16, 0.06],
    [0.11, -0.14],
    [-0.11, -0.14],
  ];

  candlePositions.forEach(([cx, cz], idx) => {
    const c = new THREE.Mesh(
      candleGeo,
      new THREE.MeshStandardMaterial({ color: candleColors[idx], roughness: 0.42 }),
    );
    c.position.set(cx, 1.35, cz);
    group.add(c);

    const flameGroup = new THREE.Group();
    flameGroup.position.set(cx, 1.54, cz);
    const outer = new THREE.Mesh(
      flameOuterGeo,
      new THREE.MeshBasicMaterial({ color: 0xffa62b }),
    );
    outer.position.y = 0.03;
    flameGroup.add(outer);

    const inner = new THREE.Mesh(
      flameInnerGeo,
      new THREE.MeshBasicMaterial({ color: 0xfff8b5 }),
    );
    inner.position.y = 0.0;
    flameGroup.add(inner);

    group.add(flameGroup);
    flames.push(flameGroup);

    const smoke = new THREE.Mesh(
      smokeGeo,
      new THREE.MeshBasicMaterial({ color: 0xefe9f7, transparent: true, opacity: 0.0 }),
    );
    smoke.position.set(cx, 1.56, cz);
    group.add(smoke);
    smokePuffs.push(smoke);
  });

  // Single warm point light for flickering glow (software-WebGL friendly budget)
  const centerLight = new THREE.PointLight(0xffb85c, 2.2, 7.5, 1.6);
  centerLight.position.set(0, 1.78, 0.25);
  group.add(centerLight);
  flameLights.push(centerLight);

  group.scale.setScalar(scale);
  return { group, flames, flameLights, smokePuffs };
}

export function createMiniPiano(scale = 1): THREE.Group {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xfff4f8, roughness: 0.26, metalness: 0.08 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf4c45d, roughness: 0.25, metalness: 0.7 });
  const whiteKeyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
  const blackKeyMat = new THREE.MeshStandardMaterial({ color: 0x38283a, roughness: 0.35 });

  // Main piano body
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.3, 0.72), bodyMat);
  base.position.set(0, 0.56, 0);
  base.castShadow = true;
  group.add(base);

  // Angled open lid
  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.04, 0.55), bodyMat);
  lid.position.set(0, 0.88, -0.14);
  lid.rotation.x = -0.52;
  group.add(lid);

  const propStick = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.35, 8), trimMat);
  propStick.position.set(0.45, 0.8, 0.0);
  group.add(propStick);

  // Keyboard tray
  const tray = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.08, 0.24), bodyMat);
  tray.position.set(0, 0.48, 0.36);
  group.add(tray);

  for (let i = 0; i < 8; i += 1) {
    const wk = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.045, 0.2), whiteKeyMat);
    wk.position.set(-0.42 + i * 0.12, 0.53, 0.37);
    group.add(wk);
    if (i !== 2 && i !== 6 && i < 7) {
      const bk = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.12), blackKeyMat);
      bk.position.set(-0.36 + i * 0.12, 0.55, 0.33);
      group.add(bk);
    }
  }

  // Three gold legs grounded at y=0
  const legGeo = new THREE.CylinderGeometry(0.036, 0.025, 0.48, 10);
  const legPos = [
    [-0.46, 0.24, 0.24],
    [0.46, 0.24, 0.24],
    [0, 0.24, -0.26],
  ];
  legPos.forEach(([x, y, z]) => {
    const leg = new THREE.Mesh(legGeo, trimMat);
    leg.position.set(x, y, z);
    group.add(leg);
  });

  group.scale.setScalar(scale);
  return group;
}

export function createCuteCat(options: CuteCatOptions): CatRig {
  const {
    furColor,
    bellyColor = '#ffffff',
    earInnerColor = '#ffb7d0',
    accentColor = '#ff7eb3',
    accessory = 'none',
    scale = 1,
    withContactShadow = true,
  } = options;

  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  const furMat = new THREE.MeshStandardMaterial({
    color: furColor,
    roughness: 0.78,
    metalness: 0.02,
  });
  const bellyMat = new THREE.MeshStandardMaterial({
    color: bellyColor,
    roughness: 0.85,
    metalness: 0.0,
  });
  const pinkMat = new THREE.MeshStandardMaterial({
    color: earInnerColor,
    roughness: 0.65,
    metalness: 0.02,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x261a29,
    roughness: 0.12,
    metalness: 0.15,
  });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const cheekMat = new THREE.MeshBasicMaterial({
    color: 0xff9ec2,
    transparent: true,
    opacity: 0.58,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    roughness: 0.35,
    metalness: 0.15,
  });

  if (withContactShadow) {
    group.add(createContactShadow(0.72, 0.4));
  }

  // Soft plump seated body
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.5, 22, 18), furMat);
  torso.scale.set(0.95, 1.02, 0.88);
  torso.position.set(0, 0.48, 0);
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyGroup.add(torso);

  // Cream belly patch
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 14), bellyMat);
  belly.scale.set(0.9, 1.05, 0.42);
  belly.position.set(0, 0.46, 0.34);
  bodyGroup.add(belly);

  // Cute collar with tiny bell
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.045, 10, 24), accentMat);
  collar.rotation.x = Math.PI / 2 + 0.1;
  collar.position.set(0, 0.82, 0.05);
  bodyGroup.add(collar);

  const bell = new THREE.Mesh(
    new THREE.SphereGeometry(0.068, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.2, metalness: 0.78 }),
  );
  bell.position.set(0, 0.75, 0.39);
  bodyGroup.add(bell);

  // Seated back feet
  const footGeo = new THREE.SphereGeometry(0.16, 14, 10);
  const footL = new THREE.Mesh(footGeo, furMat);
  footL.scale.set(0.95, 0.65, 1.3);
  footL.position.set(-0.28, 0.1, 0.26);
  bodyGroup.add(footL);

  const footR = new THREE.Mesh(footGeo, furMat);
  footR.scale.set(0.95, 0.65, 1.3);
  footR.position.set(0.28, 0.1, 0.26);
  bodyGroup.add(footR);

  // Front paws (pivoted slightly higher so they can wave/hold)
  const pawGeo = new THREE.SphereGeometry(0.135, 14, 12);
  const leftPaw = new THREE.Mesh(pawGeo, furMat);
  leftPaw.scale.set(0.92, 1.15, 1.05);
  leftPaw.position.set(-0.29, 0.48, 0.42);
  bodyGroup.add(leftPaw);

  const rightPaw = new THREE.Mesh(pawGeo, furMat);
  rightPaw.scale.set(0.92, 1.15, 1.05);
  rightPaw.position.set(0.29, 0.48, 0.42);
  bodyGroup.add(rightPaw);

  // Curved fluffy wagging tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.28, -0.36);
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.08, 0.22, -0.28),
    new THREE.Vector3(0.26, 0.52, -0.32),
    new THREE.Vector3(0.18, 0.78, -0.18),
  ]);
  const tailMesh = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 18, 0.088, 10, false), furMat);
  tailMesh.castShadow = true;
  tailPivot.add(tailMesh);
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), bellyMat);
  tailTip.position.set(0.18, 0.78, -0.18);
  tailPivot.add(tailTip);
  bodyGroup.add(tailPivot);

  // Head group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.18, 0.06);
  bodyGroup.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.49, 24, 20), furMat);
  head.scale.set(1.12, 0.94, 0.98);
  head.castShadow = true;
  head.receiveShadow = true;
  headGroup.add(head);

  // Articulated ears
  const buildEar = (side: -1 | 1): THREE.Group => {
    const earG = new THREE.Group();
    earG.position.set(side * 0.34, 0.33, 0.02);
    earG.rotation.z = side * -0.34;
    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.38, 16), furMat);
    outer.scale.set(1, 1, 0.62);
    outer.position.y = 0.14;
    earG.add(outer);

    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.24, 14), pinkMat);
    inner.scale.set(1, 1, 0.5);
    inner.position.set(0, 0.11, 0.045);
    earG.add(inner);
    return earG;
  };
  const earLeft = buildEar(-1);
  const earRight = buildEar(1);
  headGroup.add(earLeft, earRight);

  // Glossy eyes with catchlights + blink eyelids
  const buildEye = (side: -1 | 1): THREE.Mesh => {
    const ex = side * 0.2;
    const ey = 0.03;
    const ez = 0.42;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.088, 14, 12), eyeMat);
    eye.scale.set(0.95, 1.08, 0.72);
    eye.position.set(ex, ey, ez);
    headGroup.add(eye);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), glintMat);
    glint.position.set(ex + 0.028, ey + 0.03, ez + 0.056);
    headGroup.add(glint);

    const glint2 = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), glintMat);
    glint2.position.set(ex - 0.026, ey - 0.028, ez + 0.056);
    headGroup.add(glint2);

    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, 0.14), furMat);
    lid.position.set(ex, ey + 0.09, ez + 0.02);
    lid.scale.y = 0.05;
    headGroup.add(lid);
    return lid;
  };
  const eyeLeftLid = buildEye(-1);
  const eyeRightLid = buildEye(1);

  // Rosy cheeks
  const cheekGeo = new THREE.CircleGeometry(0.09, 16);
  const cheekL = new THREE.Mesh(cheekGeo, cheekMat);
  cheekL.position.set(-0.32, -0.08, 0.39);
  cheekL.rotation.y = -0.35;
  headGroup.add(cheekL);

  const cheekR = new THREE.Mesh(cheekGeo, cheekMat);
  cheekR.position.set(0.32, -0.08, 0.39);
  cheekR.rotation.y = 0.35;
  headGroup.add(cheekR);

  // Cute pink nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), pinkMat);
  nose.scale.set(1.2, 0.85, 0.9);
  nose.position.set(0, -0.055, 0.48);
  headGroup.add(nose);

  // Tiny "w" smile curves
  const mouthMat = new THREE.MeshBasicMaterial({ color: 0x5c3752 });
  const mL = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 12, Math.PI), mouthMat);
  mL.position.set(-0.044, -0.1, 0.465);
  mL.rotation.z = Math.PI;
  headGroup.add(mL);
  const mR = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 12, Math.PI), mouthMat);
  mR.position.set(0.044, -0.1, 0.465);
  mR.rotation.z = Math.PI;
  headGroup.add(mR);

  // Whiskers
  const whiskMat = new THREE.MeshBasicMaterial({ color: 0x8a6d85 });
  const whiskGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.24, 6);
  [-1, 1].forEach((side) => {
    [-0.08, 0.1].forEach((tilt, idx) => {
      const w = new THREE.Mesh(whiskGeo, whiskMat);
      w.position.set(side * 0.45, -0.06 - idx * 0.055, 0.31);
      w.rotation.z = Math.PI / 2 + side * tilt;
      w.rotation.y = -side * 0.35;
      headGroup.add(w);
    });
  });

  // Optional cute party hat / accessories
  let accessoryGroup: THREE.Group | undefined;
  let clickableGift: THREE.Group | undefined;

  if (accessory === 'partyHat' || accessory === 'flag') {
    const hat = new THREE.Group();
    hat.position.set(0.06, 0.46, 0.02);
    hat.rotation.z = -0.12;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 18), accentMat);
    cone.position.y = 0.2;
    hat.add(cone);
    const pom = new THREE.Mesh(
      new THREE.SphereGeometry(0.072, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xfff3b0, roughness: 0.7 }),
    );
    pom.position.y = 0.42;
    hat.add(pom);
    headGroup.add(hat);
  }

  if (accessory === 'flag') {
    accessoryGroup = new THREE.Group();
    accessoryGroup.position.set(0.46, 0.56, 0.32);
    const stick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.72, 8),
      new THREE.MeshStandardMaterial({ color: 0xd9a066, roughness: 0.6 }),
    );
    stick.position.y = 0.26;
    accessoryGroup.add(stick);

    const pennantShape = new THREE.Shape();
    pennantShape.moveTo(0, 0);
    pennantShape.lineTo(0.48, 0.14);
    pennantShape.lineTo(0, 0.28);
    pennantShape.closePath();
    const pennant = new THREE.Mesh(
      new THREE.ExtrudeGeometry(pennantShape, { depth: 0.025, bevelEnabled: false }),
      accentMat,
    );
    pennant.position.set(0, 0.34, -0.01);
    accessoryGroup.add(pennant);
    bodyGroup.add(accessoryGroup);
  }

  if (accessory === 'sunglasses') {
    const glasses = new THREE.Group();
    glasses.position.set(0, 0.05, 0.46);
    const lensMat = new THREE.MeshStandardMaterial({
      color: 0x1b1525,
      roughness: 0.08,
      metalness: 0.85,
    });
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0xf6c756,
      roughness: 0.22,
      metalness: 0.78,
    });
    const lLens = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.15, 0.06), lensMat);
    lLens.position.x = -0.19;
    glasses.add(lLens);
    const rLens = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.15, 0.06), lensMat);
    rLens.position.x = 0.19;
    glasses.add(rLens);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.032, 0.045), frameMat);
    bridge.position.y = 0.035;
    glasses.add(bridge);
    headGroup.add(glasses);
    accessoryGroup = glasses;
  }

  if (accessory === 'bouquet') {
    accessoryGroup = new THREE.Group();
    accessoryGroup.position.set(0, 0.48, 0.56);
    accessoryGroup.rotation.x = 0.28;
    const wrap = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 0.44, 16),
      new THREE.MeshStandardMaterial({ color: 0xfff1dc, roughness: 0.72 }),
    );
    wrap.rotation.x = Math.PI;
    wrap.position.y = -0.1;
    accessoryGroup.add(wrap);

    const bloomColors = [0xff6ba6, 0xc3a6ff, 0xffb38a, 0xffe066, 0xff8fbd];
    const bloomGeo = new THREE.SphereGeometry(0.095, 12, 10);
    bloomColors.forEach((c, idx) => {
      const a = (idx / bloomColors.length) * Math.PI * 2;
      const b = new THREE.Mesh(bloomGeo, new THREE.MeshStandardMaterial({ color: c, roughness: 0.55 }));
      b.position.set(Math.cos(a) * 0.14, 0.14 + (idx % 2) * 0.06, Math.sin(a) * 0.14);
      accessoryGroup!.add(b);
    });
    const centerBloom = new THREE.Mesh(
      bloomGeo,
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 }),
    );
    centerBloom.position.set(0, 0.2, 0);
    accessoryGroup.add(centerBloom);
    bodyGroup.add(accessoryGroup);
  }

  if (accessory === 'gift') {
    const mystery = createGiftBox('#b99aff', '#ffd966', 0.52);
    mystery.group.position.set(0, 0.2, 0.62);
    bodyGroup.add(mystery.group);
    accessoryGroup = mystery.group;
    clickableGift = mystery.group;
  }

  if (accessory === 'heart') {
    accessoryGroup = new THREE.Group();
    accessoryGroup.position.set(0, 0.48, 0.56);
    const heartMesh = new THREE.Mesh(
      getSharedHeartGeometry(),
      new THREE.MeshStandardMaterial({
        color: 0xff629f,
        roughness: 0.26,
        metalness: 0.1,
        emissive: 0xff3b80,
        emissiveIntensity: 0.28,
      }),
    );
    heartMesh.scale.setScalar(0.95);
    accessoryGroup.add(heartMesh);
    bodyGroup.add(accessoryGroup);
  }

  group.scale.setScalar(scale);

  return {
    group,
    bodyGroup,
    headGroup,
    earLeft,
    earRight,
    eyeLeftLid,
    eyeRightLid,
    tailPivot,
    leftPaw,
    rightPaw,
    accessoryGroup,
    clickableGift,
    baseY: 0,
    blinkOffset: Math.random() * 5,
    phaseOffset: Math.random() * Math.PI * 2,
  };
}
