import * as THREE from 'three';
import { createUserHouse } from './UserHouse';

// Glossy Royal Ruby Red metallic clearcoat
const LUXURY_CAR_COLOR = 0xa81330;

function createAsphaltTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#424468';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 6000; i++) {
    ctx.fillStyle =
      Math.random() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(10,8,28,0.06)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 12);
  return tex;
}

function createContactShadow(w, h, opacity = 0.42) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  g.addColorStop(0, `rgba(10, 8, 28, ${opacity})`);
  g.addColorStop(0.6, `rgba(10, 8, 28, ${opacity * 0.5})`);
  g.addColorStop(1, 'rgba(10, 8, 28, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(canvas),
      transparent: true,
      depthWrite: false,
    })
  );
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

// Smooth, completely edge-free headlight beam projected flat onto the road surface
function createRoadHeadlightBeamTexture() {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(w, h);
  const data = img.data;

  const smoothstep = (e0, e1, x) => {
    const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  };

  for (let y = 0; y < h; y++) {
    const v = (y / (h - 1)) * 2 - 1; // -1..+1 across beam width
    const edgeGuard = smoothstep(1.0, 0.7, Math.abs(v));

    for (let x = 0; x < w; x++) {
      const u = x / (w - 1); // 0 near front bumper -> 1 far down road

      // Soft start just ahead of bumper & silky fade out down the road
      const fadeIn = smoothstep(0.02, 0.22, u);
      const fadeOut = Math.pow(1.0 - u, 1.45);

      // Dual headlight cones widening gently as they travel forward
      const halfWidth = 0.14 + u * 0.44;
      const beam1 = Math.exp(-Math.pow((v - 0.18) / halfWidth, 2) * 3.0);
      const beam2 = Math.exp(-Math.pow((v + 0.18) / halfWidth, 2) * 3.0);
      const combined = Math.min(1.0, (beam1 + beam2) * 0.72);

      const alpha = combined * fadeIn * fadeOut * edgeGuard * 0.42;

      const idx = (y * w + x) * 4;
      data[idx] = 255;
      data[idx + 1] = 247;
      data[idx + 2] = 224;
      data[idx + 3] = Math.round(Math.max(0, Math.min(255, alpha * 255)));
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// =====================================================
// 1) PIXEL-MATCHED STATIONARY BRIDE & GROOM
// =====================================================
function createBrideLehengaTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, '#8d091d');
  grad.addColorStop(0.55, '#9d0b22');
  grad.addColorStop(1, '#780718');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  for (let i = 0; i < 4000; i++) {
    ctx.fillStyle =
      Math.random() > 0.5 ? 'rgba(255,215,180,0.03)' : 'rgba(20,0,8,0.05)';
    ctx.fillRect(Math.random() * 1024, Math.random() * 1024, 3, 3);
  }

  const stripes = 16;
  ctx.fillStyle = '#bd9524';
  for (let i = 0; i < stripes; i++) {
    const x = Math.round(((i + 0.5) / stripes) * 1024);
    ctx.fillRect(x - 2, 280, 4, 710);
  }

  ctx.fillStyle = '#e8d8b0';
  ctx.fillRect(0, 992, 1024, 16);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

function createChoodaTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  const bands = [
    '#cfa028',
    '#9e0e20',
    '#1f070c',
    '#cfa028',
    '#b51226',
    '#1f070c',
    '#cfa028',
    '#9e0e20',
    '#cfa028',
  ];
  const h = 128 / bands.length;
  bands.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(0, i * h, 128, h + 1);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createExactChibiCouple() {
  const couple = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xad724e,
    roughness: 0.82,
    metalness: 0.0,
    flatShading: true,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x0d1019,
    roughness: 0.88,
    flatShading: true,
  });
  const eyeDarkMat = new THREE.MeshBasicMaterial({ color: 0x0a0809 });
  const eyeHighlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const blushMat = new THREE.MeshBasicMaterial({ color: 0xd9737e });
  const sherwaniMat = new THREE.MeshStandardMaterial({
    color: 0xdedad0,
    roughness: 0.72,
    flatShading: true,
  });
  const maroonStoleMat = new THREE.MeshStandardMaterial({
    color: 0x560b19,
    roughness: 0.72,
    flatShading: true,
  });
  const choliMat = new THREE.MeshStandardMaterial({
    color: 0x80091a,
    roughness: 0.68,
    flatShading: true,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0x8c6b1c,
    roughness: 0.42,
    metalness: 0.52,
    flatShading: true,
  });
  const brightGoldMat = new THREE.MeshStandardMaterial({
    color: 0xcfa42c,
    roughness: 0.35,
    metalness: 0.6,
  });
  const emeraldMat = new THREE.MeshStandardMaterial({
    color: 0x078c45,
    roughness: 0.28,
    metalness: 0.3,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0x6b4e14,
    roughness: 0.48,
    metalness: 0.38,
  });

  const addChibiEyes = (headGroup, eyeY, faceZ, eyeSep = 0.118) => {
    [-eyeSep, eyeSep].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.118, 0.025), eyeDarkMat);
      eye.position.set(ex, eyeY, faceZ);
      headGroup.add(eye);

      const dot = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.032, 0.028), eyeHighlightMat);
      dot.position.set(ex - 0.014, eyeY + 0.032, faceZ + 0.004);
      headGroup.add(dot);

      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.017, 0.024), hairMat);
      brow.position.set(ex, eyeY + 0.092, faceZ);
      brow.rotation.z = ex < 0 ? 0.05 : -0.05;
      headGroup.add(brow);
    });
  };

  // --- GROOM ---
  const groom = new THREE.Group();

  [-0.088, 0.088].forEach((fx) => {
    const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), shoeMat);
    shoe.scale.set(0.95, 0.6, 1.38);
    shoe.position.set(fx, 0.044, 0.04);
    groom.add(shoe);

    const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), brightGoldMat);
    toeCap.position.set(fx, 0.06, 0.095);
    groom.add(toeCap);
  });

  const gBody = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.295, 0.85, 16), sherwaniMat);
  gBody.position.y = 0.52;
  gBody.castShadow = true;
  groom.add(gBody);

  const gShoulderCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.45),
    sherwaniMat
  );
  gShoulderCap.scale.set(1.18, 0.42, 0.96);
  gShoulderCap.position.y = 0.92;
  groom.add(gShoulderCap);

  const gHem = new THREE.Mesh(new THREE.TorusGeometry(0.292, 0.016, 6, 20), goldMat);
  gHem.rotation.x = Math.PI / 2;
  gHem.position.y = 0.11;
  groom.add(gHem);

  const patti = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.44, 0.022), goldMat);
  patti.position.set(-0.008, 0.67, 0.226);
  groom.add(patti);

  for (let b = 0; b < 4; b++) {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 8), goldMat);
    btn.position.set(0.034, 0.85 - b * 0.13, 0.238 + b * 0.009);
    groom.add(btn);
  }

  const stoleShape = new THREE.Shape();
  stoleShape.moveTo(-0.062, 0.34);
  stoleShape.lineTo(0.062, 0.34);
  stoleShape.lineTo(0.062, -0.14);
  stoleShape.lineTo(-0.038, -0.35);
  stoleShape.lineTo(-0.062, -0.22);
  stoleShape.closePath();

  const stoleMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(stoleShape, { depth: 0.024, bevelEnabled: false }),
    maroonStoleMat
  );
  stoleMesh.position.set(-0.142, 0.58, 0.22);
  stoleMesh.rotation.x = -0.075;
  groom.add(stoleMesh);

  const stolePin = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), eyeHighlightMat);
  stolePin.position.set(-0.145, 0.885, 0.242);
  groom.add(stolePin);

  const redFlower = new THREE.MeshStandardMaterial({ color: 0xb20c20, roughness: 0.55 });
  const whiteFlower = new THREE.MeshStandardMaterial({ color: 0xf2f2f5, roughness: 0.58 });
  const beadGeo = new THREE.SphereGeometry(0.028, 10, 10);
  const pattern = [1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1];
  for (let i = 0; i < pattern.length; i++) {
    const t = i / (pattern.length - 1);
    const ang = Math.PI * t;
    const bead = new THREE.Mesh(beadGeo, pattern[i] ? redFlower : whiteFlower);
    bead.position.set(
      Math.cos(ang) * 0.155,
      0.88 - Math.sin(ang) * 0.28,
      0.242 + Math.sin(ang) * 0.032
    );
    groom.add(bead);
  }

  [-1, 1].forEach((side) => {
    const shoulderBall = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), sherwaniMat);
    shoulderBall.position.set(side * 0.235, 0.875, 0);

    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.054, 0.37, 10), sherwaniMat);
    sleeve.position.set(side * 0.275, 0.7, 0);
    sleeve.rotation.z = side * 0.17;

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.057, 0.058, 0.036, 10), goldMat);
    cuff.position.set(side * 0.305, 0.525, 0);
    cuff.rotation.z = side * 0.17;

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), skinMat);
    hand.position.set(side * 0.312, 0.468, 0.015);
    groom.add(shoulderBall, sleeve, cuff, hand);
  });

  const gHeadGroup = new THREE.Group();
  gHeadGroup.position.set(0, 1.29, 0);

  const gHead = new THREE.Mesh(new THREE.SphereGeometry(0.352, 14, 10), skinMat);
  gHead.scale.set(1.04, 0.97, 0.96);
  gHead.castShadow = true;
  gHeadGroup.add(gHead);

  addChibiEyes(gHeadGroup, -0.012, 0.336, 0.118);

  [-0.03, 0.03].forEach((mx) => {
    const stacheHalf = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.018, 0.022), hairMat);
    stacheHalf.position.set(mx, -0.145, 0.332);
    stacheHalf.rotation.z = mx < 0 ? 0.22 : -0.22;
    gHeadGroup.add(stacheHalf);
  });

  const gHairCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.398, 14, 9, 0, Math.PI * 2, 0, Math.PI * 0.34),
    hairMat
  );
  gHairCrown.scale.set(1.06, 1.08, 1.03);
  gHairCrown.position.set(0, 0.038, -0.015);
  gHeadGroup.add(gHairCrown);

  const gHairSides = new THREE.Mesh(
    new THREE.SphereGeometry(0.395, 14, 10, Math.PI * 0.74, Math.PI * 1.52, 0, Math.PI * 0.65),
    hairMat
  );
  gHairSides.scale.set(1.06, 1.04, 1.02);
  gHairSides.position.set(0, 0.015, -0.01);
  gHeadGroup.add(gHairSides);

  [-0.395, 0.395].forEach((sx) => {
    const flare = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.13, 5), hairMat);
    flare.rotation.z = sx < 0 ? 1.1 : -1.1;
    flare.position.set(sx, -0.065, 0.015);
    gHeadGroup.add(flare);
  });

  const beard = new THREE.Mesh(
    new THREE.SphereGeometry(0.356, 16, 10, 0, Math.PI * 2, Math.PI * 0.72, Math.PI * 0.28),
    hairMat
  );
  beard.scale.set(1.035, 0.98, 0.975);
  beard.position.set(0, -0.008, 0.004);
  gHeadGroup.add(beard);

  groom.add(gHeadGroup);
  groom.position.set(-0.56, 0, 0);
  couple.add(groom);

  // --- BRIDE ---
  const bride = new THREE.Group();

  const lehengaMat = new THREE.MeshStandardMaterial({
    map: createBrideLehengaTexture(),
    roughness: 0.62,
  });
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.49, 0.76, 28), lehengaMat);
  skirt.position.y = 0.435;
  skirt.castShadow = true;
  bride.add(skirt);

  const hem = new THREE.Mesh(new THREE.CylinderGeometry(0.496, 0.506, 0.075, 24), goldMat);
  hem.position.y = 0.038;
  bride.add(hem);

  const pearlMat = new THREE.MeshBasicMaterial({ color: 0xeaf0ff });
  const pearlGeo = new THREE.SphereGeometry(0.015, 8, 8);
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const pearl = new THREE.Mesh(pearlGeo, pearlMat);
    pearl.position.set(Math.cos(a) * 0.482, 0.112, Math.sin(a) * 0.482);
    bride.add(pearl);
  }

  const choli = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.174, 0.23, 16), choliMat);
  choli.position.y = 0.87;
  bride.add(choli);

  const gem = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 10), emeraldMat);
  gem.position.set(0, 0.87, 0.178);
  bride.add(gem);

  [-0.125, 0.125].forEach((sx) => {
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.013, 6, 12), brightGoldMat);
    strap.position.set(sx, 0.975, 0.02);
    strap.rotation.y = Math.PI / 2;
    bride.add(strap);
  });

  const backDupatta = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.52, 0.035), maroonStoleMat);
  backDupatta.position.set(0, 0.74, -0.17);
  backDupatta.rotation.x = 0.18;
  bride.add(backDupatta);

  const choodaMat = new THREE.MeshStandardMaterial({
    map: createChoodaTexture(),
    roughness: 0.45,
  });
  [-1, 1].forEach((side) => {
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), skinMat);
    shoulder.position.set(side * 0.21, 0.925, 0.01);

    const bArm = new THREE.Mesh(new THREE.CylinderGeometry(0.053, 0.048, 0.33, 10), skinMat);
    bArm.position.set(side * 0.242, 0.76, 0.01);
    bArm.rotation.z = side * 0.15;

    const chooda = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.053, 0.105, 14), choodaMat);
    chooda.position.set(side * 0.268, 0.645, 0.01);
    chooda.rotation.z = side * 0.15;

    const bHand = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), skinMat);
    bHand.position.set(side * 0.28, 0.56, 0.015);
    bride.add(shoulder, bArm, chooda, bHand);
  });

  const bHeadGroup = new THREE.Group();
  bHeadGroup.position.set(0, 1.19, 0);

  const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.315, 14, 10), skinMat);
  bHead.scale.set(1.04, 0.96, 0.96);
  bHead.castShadow = true;
  bHeadGroup.add(bHead);

  addChibiEyes(bHeadGroup, -0.018, 0.302, 0.112);

  [-0.205, 0.205].forEach((cx) => {
    const blush = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.02, 0.015), blushMat);
    blush.position.set(cx, -0.102, 0.266);
    blush.rotation.y = cx < 0 ? -0.45 : 0.45;
    bHeadGroup.add(blush);
  });

  const bHairCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.354, 14, 9, 0, Math.PI * 2, 0, Math.PI * 0.35),
    hairMat
  );
  bHairCrown.scale.set(1.06, 1.04, 1.02);
  bHairCrown.position.set(0, 0.025, -0.012);
  bHeadGroup.add(bHairCrown);

  const bHairSides = new THREE.Mesh(
    new THREE.SphereGeometry(0.354, 14, 10, Math.PI * 0.74, Math.PI * 1.52, 0, Math.PI * 0.66),
    hairMat
  );
  bHairSides.scale.set(1.06, 1.02, 1.02);
  bHairSides.position.set(0, 0.005, -0.01);
  bHeadGroup.add(bHairSides);

  const bHairUnder = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 14, 8, 0, Math.PI * 2, Math.PI * 0.78, Math.PI * 0.22),
    hairMat
  );
  bHairUnder.position.set(0, -0.012, -0.035);
  bHeadGroup.add(bHairUnder);

  [
    [-0.165, 0.148, 0.095],
    [-0.085, 0.155, 0.11],
    [0.0, 0.158, 0.095],
    [0.085, 0.152, 0.11],
    [0.165, 0.145, 0.095],
  ].forEach(([bx, by, bh]) => {
    const bang = new THREE.Mesh(new THREE.ConeGeometry(0.048, bh, 4), hairMat);
    bang.rotation.x = Math.PI;
    bang.position.set(bx, by, 0.285);
    bHeadGroup.add(bang);
  });

  const tikka = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.038, 4), brightGoldMat);
  tikka.position.set(0, 0.215, 0.305);
  bHeadGroup.add(tikka);

  [-0.35, 0.35].forEach((sx) => {
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.105, 5), hairMat);
    tuft.rotation.z = sx < 0 ? 1.05 : -1.05;
    tuft.position.set(sx, -0.068, 0.01);
    bHeadGroup.add(tuft);

    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.045, 8), goldMat);
    bell.position.set(sx * 0.98, -0.145, 0.04);
    bHeadGroup.add(bell);

    [-0.022, 0, 0.022].forEach((px) => {
      const drop = new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 6), eyeHighlightMat);
      drop.position.set(sx * 0.98 + px, -0.175, 0.045);
      bHeadGroup.add(drop);
    });
  });

  bride.add(bHeadGroup);
  bride.position.set(0.51, 0, 0.05);
  couple.add(bride);

  const gShadow = createContactShadow(1.05, 0.72, 0.42);
  gShadow.position.set(-0.56, 0.015, 0);
  const bShadow = createContactShadow(1.28, 0.88, 0.42);
  bShadow.position.set(0.51, 0.015, 0.05);
  couple.add(gShadow, bShadow);

  return {
    group: couple,
    update() {},
  };
}

// =====================================================
// 2) REALISTIC METALLIC LUXURY CONVERTIBLE CAR
// Clean Headlights + Realistic Road Light Projection (NO Ugly Floating Cone!)
// =====================================================
function createLuxuryWeddingCar() {
  const car = new THREE.Group();

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: LUXURY_CAR_COLOR,
    roughness: 0.2,
    metalness: 0.48,
    clearcoat: 1.0,
    clearcoatRoughness: 0.12,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xeef2f8,
    roughness: 0.1,
    metalness: 0.96,
  });
  const creamLeatherMat = new THREE.MeshStandardMaterial({ color: 0xf5ebd6, roughness: 0.6 });
  const softTopMat = new THREE.MeshStandardMaterial({ color: 0x181920, roughness: 0.82 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x13141a, roughness: 0.88 });
  const whitewallMat = new THREE.MeshStandardMaterial({ color: 0xf6f6f8, roughness: 0.5 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xaad4ff,
    transparent: true,
    opacity: 0.34,
    roughness: 0.06,
    metalness: 0.1,
    clearcoat: 1.0,
  });

  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-2.05, 0.38);
  bodyShape.lineTo(2.02, 0.38);
  bodyShape.quadraticCurveTo(2.14, 0.42, 2.12, 0.68);
  bodyShape.quadraticCurveTo(2.08, 1.02, 1.65, 1.08);
  bodyShape.lineTo(0.55, 1.12);
  bodyShape.lineTo(0.32, 0.98);
  bodyShape.lineTo(-0.98, 0.98);
  bodyShape.lineTo(-1.18, 1.1);
  bodyShape.quadraticCurveTo(-1.95, 1.08, -2.08, 0.82);
  bodyShape.quadraticCurveTo(-2.14, 0.52, -2.05, 0.38);

  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 1.54,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.08,
    bevelSegments: 4,
    curveSegments: 16,
  });
  bodyGeo.translate(0, 0, -0.77);

  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  car.add(bodyMesh);

  const hoodCrown = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.05, 8, 14), bodyMat);
  hoodCrown.rotation.z = Math.PI / 2;
  hoodCrown.scale.set(0.42, 1.0, 1.45);
  hoodCrown.position.set(1.22, 1.06, 0);
  car.add(hoodCrown);

  const ornament = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 8), chromeMat);
  ornament.rotation.z = -Math.PI / 2;
  ornament.position.set(1.94, 1.08, 0);
  car.add(ornament);

  [-0.86, 0.86].forEach((sz) => {
    const spear = new THREE.Mesh(new THREE.BoxGeometry(3.65, 0.04, 0.03), chromeMat);
    spear.position.set(-0.02, 0.78, sz);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.035, 0.045), chromeMat);
    handle.position.set(-0.22, 0.9, sz);
    car.add(spear, handle);
  });

  const cockpitWell = new THREE.Mesh(
    new THREE.BoxGeometry(1.36, 0.12, 1.32),
    new THREE.MeshStandardMaterial({ color: 0x24191e, roughness: 0.9 })
  );
  cockpitWell.position.set(-0.32, 0.97, 0);
  car.add(cockpitWell);

  const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.42, 1.28), creamLeatherMat);
  seatBack.position.set(-0.82, 1.15, 0);
  seatBack.rotation.z = 0.22;
  const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.16, 1.28), creamLeatherMat);
  seatBase.position.set(-0.5, 1.02, 0);
  car.add(seatBack, seatBase);

  const dash = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 1.32), creamLeatherMat);
  dash.position.set(0.32, 1.1, 0);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.02, 8, 18), softTopMat);
  wheel.position.set(0.15, 1.22, 0.34);
  wheel.rotation.y = Math.PI / 2;
  wheel.rotation.x = 0.35;
  car.add(dash, wheel);

  const foldedTop = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 1.24, 8, 12), softTopMat);
  foldedTop.rotation.x = Math.PI / 2;
  foldedTop.position.set(-1.14, 1.18, 0);
  car.add(foldedTop);

  const wsGroup = new THREE.Group();
  wsGroup.position.set(0.46, 1.36, 0);
  wsGroup.rotation.z = 0.34;
  const wsGlass = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.46, 1.38), glassMat);
  const wsTop = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.048, 1.48), chromeMat);
  wsTop.position.y = 0.24;
  const wsLeft = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.48, 0.048), chromeMat);
  wsLeft.position.z = 0.72;
  const wsRight = wsLeft.clone();
  wsRight.position.z = -0.72;
  const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.05, 0.16), chromeMat);
  mirror.position.set(-0.04, 0.16, 0);
  wsGroup.add(wsGlass, wsTop, wsLeft, wsRight, mirror);
  car.add(wsGroup);

  const grilleBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.25, 1.12),
    new THREE.MeshStandardMaterial({ color: 0x121318, roughness: 0.7 })
  );
  grilleBack.position.set(2.14, 0.68, 0);
  car.add(grilleBack);

  const grilleSurround = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.31, 1.22), chromeMat);
  grilleSurround.position.set(2.11, 0.68, 0);
  car.add(grilleSurround);

  for (let g = -2; g <= 2; g++) {
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.045), chromeMat);
    tooth.position.set(2.16, 0.68, g * 0.22);
    car.add(tooth);
  }
  const midGrilleBar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.048, 1.16), chromeMat);
  midGrilleBar.position.set(2.16, 0.68, 0);
  car.add(midGrilleBar);

  const frontBumper = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 1.62, 8, 12), chromeMat);
  frontBumper.rotation.x = Math.PI / 2;
  frontBumper.position.set(2.22, 0.44, 0);
  const rearBumper = frontBumper.clone();
  rearBumper.position.x = -2.18;
  car.add(frontBumper, rearBumper);

  // Clean Crisp Glowing Headlight Bulbs + Tight Subtle Gleam (no big foggy blob!)
  const hlGlow = new THREE.MeshBasicMaterial({ color: 0xfffce8 });
  const tlGlow = new THREE.MeshBasicMaterial({ color: 0xff2444 });

  const flareCanvas = document.createElement('canvas');
  flareCanvas.width = 128;
  flareCanvas.height = 128;
  const fCtx = flareCanvas.getContext('2d');
  const fGrad = fCtx.createRadialGradient(64, 64, 2, 64, 64, 60);
  fGrad.addColorStop(0.0, 'rgba(255, 255, 245, 0.95)');
  fGrad.addColorStop(0.28, 'rgba(255, 245, 200, 0.48)');
  fGrad.addColorStop(0.65, 'rgba(255, 232, 165, 0.1)');
  fGrad.addColorStop(1.0, 'rgba(255, 224, 140, 0.0)');
  fCtx.fillStyle = fGrad;
  fCtx.fillRect(0, 0, 128, 128);
  const flareTex = new THREE.CanvasTexture(flareCanvas);

  [-0.64, 0.64].forEach((hz) => {
    const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.145, 0.16, 16), chromeMat);
    bezel.rotation.z = Math.PI / 2;
    bezel.position.set(2.06, 0.92, hz);

    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.2, 14), hlGlow);
    lens.rotation.z = Math.PI / 2;
    lens.position.set(2.08, 0.92, hz);

    // Subtle crisp gleam directly on headlight glass
    const flare = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: flareTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    flare.position.set(2.2, 0.92, hz);
    flare.scale.set(0.46, 0.46, 1);

    car.add(bezel, lens, flare);

    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), tlGlow);
    tail.position.set(-2.12, 0.86, hz);
    car.add(tail);
  });

  // Realistic Soft Light Beam Projected Flat onto the Road Ahead (Matches friend's site!)
  const roadBeam = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 3.4),
    new THREE.MeshBasicMaterial({
      map: createRoadHeadlightBeamTexture(),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  roadBeam.rotation.x = -Math.PI / 2;
  roadBeam.position.set(5.45, 0.03, 0);
  car.add(roadBeam);

  // Real 3D SpotLight illuminating the asphalt road smoothly ahead of the car
  const headSpot = new THREE.SpotLight(0xfff1cc, 22, 14, Math.PI / 4.2, 0.85, 1.35);
  headSpot.position.set(2.15, 0.92, 0);
  headSpot.target.position.set(7.6, 0.0, 0);
  car.add(headSpot, headSpot.target);

  const tireGeo = new THREE.CylinderGeometry(0.37, 0.37, 0.24, 24);
  const wwGeo = new THREE.CylinderGeometry(0.27, 0.27, 0.255, 22);
  const hubGeo = new THREE.CylinderGeometry(0.165, 0.165, 0.27, 18);
  [
    [1.32, 0.37, 0.82],
    [-1.26, 0.37, 0.82],
    [1.32, 0.37, -0.82],
    [-1.26, 0.37, -0.82],
  ].forEach(([wx, wy, wz]) => {
    const t = new THREE.Mesh(tireGeo, tireMat);
    t.rotation.x = Math.PI / 2;
    t.position.set(wx, wy, wz);
    const ww = new THREE.Mesh(wwGeo, whitewallMat);
    ww.rotation.x = Math.PI / 2;
    ww.position.set(wx, wy, wz);
    const hub = new THREE.Mesh(hubGeo, chromeMat);
    hub.rotation.x = Math.PI / 2;
    hub.position.set(wx, wy, wz);
    car.add(t, ww, hub);
  });

  const floralPalette = [0xff526c, 0xff9f29, 0xfff8e7, 0x2e7d32, 0xffd166];
  const flGeo = new THREE.SphereGeometry(0.08, 10, 10);
  [
    [0, 0.04, 0],
    [0.14, 0.02, 0.14],
    [0.14, 0.02, -0.14],
    [-0.14, 0.02, 0.16],
    [-0.14, 0.02, -0.16],
    [0.02, 0.08, 0.09],
    [-0.04, 0.08, -0.08],
    [0.24, 0.0, 0.02],
    [-0.24, 0.0, -0.02],
    [0.05, 0.01, 0.28],
    [0.05, 0.01, -0.28],
  ].forEach(([bx, by, bz], idx) => {
    const f = new THREE.Mesh(
      flGeo,
      new THREE.MeshStandardMaterial({
        color: floralPalette[idx % floralPalette.length],
        roughness: 0.55,
      })
    );
    f.position.set(1.16 + bx, 1.24 + by, bz);
    car.add(f);
  });

  const shadow = createContactShadow(4.8, 2.4, 0.5);
  shadow.position.set(0, 0.015, 0);
  car.add(shadow);

  return car;
}

// =====================================================
// 3) ANAAR CONE BUILDER (Total 3 Equal-Spaced Anaars)
// =====================================================
function createAnaarCone() {
  const g = new THREE.Group();
  const coneMat = new THREE.MeshStandardMaterial({ color: 0xe6623e, roughness: 0.68 });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.135, 0.33, 16), coneMat);
  cone.position.y = 0.165;
  g.add(cone);

  const tip = new THREE.Mesh(
    new THREE.SphereGeometry(0.022, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  tip.position.y = 0.34;
  g.add(tip);

  const glow = new THREE.PointLight(0xfff1cc, 2.4, 4.6, 1.8);
  glow.position.y = 0.62;
  g.add(glow);

  return { group: g, tip, glow };
}

// =====================================================
// 4) EXACT MEASURED DISTANT CITY SKYLINE
// =====================================================
function createFineWindowTexture(cols, rows, seed) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#241e54';
  ctx.fillRect(0, 0, 256, 512);

  const padX = 12;
  const padY = 14;
  const cellW = (256 - padX * 2) / cols;
  const cellH = (512 - padY * 2) / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const hash =
        Math.sin((r + 1) * 12.9898 + (c + 1) * 78.233 + seed * 37.719) * 43758.5453;
      const val = hash - Math.floor(hash);
      if (val > 0.44) {
        ctx.fillStyle = val > 0.82 ? '#fff2b0' : '#ffcf66';
        const winW = Math.max(3, cellW * 0.42);
        const winH = Math.max(4, cellH * 0.45);
        ctx.fillRect(
          padX + c * cellW + (cellW - winW) / 2,
          padY + r * cellH + (cellH - winH) / 2,
          winW,
          winH
        );
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createExactMeasuredSkyline() {
  const skyline = new THREE.Group();
  const buildingMeshes = [];

  const horizonWall = new THREE.Mesh(
    new THREE.BoxGeometry(110, 1.08, 0.5),
    new THREE.MeshStandardMaterial({ color: 0x45476e, roughness: 0.92 })
  );
  horizonWall.position.set(0, 0.54, -12.5);
  skyline.add(horizonWall);

  const wallTop = new THREE.Mesh(
    new THREE.BoxGeometry(110, 0.06, 0.56),
    new THREE.MeshStandardMaterial({ color: 0x5c5d85, roughness: 0.85 })
  );
  wallTop.position.set(0, 1.09, -12.5);
  skyline.add(wallTop);

  const specs = [
    [-24.0, 5.2, -22.0, 3.0, 11, 22],
    [-21.2, 4.4, -21.0, 2.8, 10, 18],
    [-18.4, 5.8, -23.0, 3.2, 12, 24],
    [-15.4, 4.6, -21.5, 2.8, 10, 19],
    [-12.2, 5.2, -22.5, 3.2, 11, 20],
    [-8.8, 4.8, -22.0, 3.0, 10, 18],
    [-5.0, 5.8, -21.5, 2.6, 10, 22],
    [-2.4, 5.1, -22.0, 2.4, 9, 20],
    [0.1, 6.0, -21.2, 2.7, 10, 23],
    [2.5, 4.5, -22.2, 2.2, 9, 17],
    [5.0, 6.3, -21.5, 2.8, 11, 25],
    [7.7, 5.4, -22.0, 2.6, 10, 21],
    [10.2, 4.6, -21.4, 2.5, 9, 18],
    [12.8, 5.3, -22.2, 2.8, 11, 20],
    [15.6, 6.1, -21.6, 3.0, 12, 24],
    [18.6, 5.5, -22.0, 2.8, 11, 21],
    [21.6, 6.3, -21.5, 3.2, 12, 24],
    [24.8, 5.4, -22.2, 3.2, 12, 20],
    [-1.2, 6.4, -24.8, 3.0, 11, 24],
    [8.8, 6.2, -24.8, 3.2, 11, 23],
    [14.2, 6.5, -25.2, 3.2, 12, 25],
    [20.2, 6.5, -24.8, 3.4, 12, 24],
  ];

  const sideMat = new THREE.MeshStandardMaterial({ color: 0x1b1642, roughness: 0.95 });

  specs.forEach(([x, h, z, w, cols, rows], idx) => {
    const frontMat = new THREE.MeshBasicMaterial({
      map: createFineWindowTexture(cols, rows, idx + 1),
    });
    const bldg = new THREE.Mesh(new THREE.BoxGeometry(w, h, 2.4), [
      sideMat,
      sideMat,
      sideMat,
      sideMat,
      frontMat,
      sideMat,
    ]);
    bldg.position.set(x, h / 2, z);
    bldg.userData.isCityBuilding = true;
    skyline.add(bldg);
    buildingMeshes.push(bldg);
  });

  return { group: skyline, buildingMeshes };
}

function createCatenaryString(startVec, endVec, sag = 1.65, bulbCount = 34) {
  const group = new THREE.Group();
  const points = [];
  const bulbs = [];

  for (let i = 0; i <= 32; i++) {
    const t = i / 32;
    const p = new THREE.Vector3().lerpVectors(startVec, endVec, t);
    p.y -= Math.sin(t * Math.PI) * sag;
    points.push(p);
  }

  const curve = new THREE.CatmullRomCurve3(points);
  const wire = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 34, 0.012, 5, false),
    new THREE.MeshBasicMaterial({ color: 0x1c1938 })
  );
  group.add(wire);

  const bulbGeo = new THREE.SphereGeometry(0.055, 8, 8);
  const colors = [0xfff6c4, 0xffe066, 0xffc845, 0xff8fab, 0x8ef5a8];
  for (let i = 1; i < bulbCount; i++) {
    const t = i / bulbCount;
    const pt = curve.getPoint(t);
    const mat = new THREE.MeshBasicMaterial({
      color: colors[i % colors.length],
      transparent: true,
      opacity: 0.96,
    });
    const bulb = new THREE.Mesh(bulbGeo, mat);
    bulb.position.copy(pt);
    bulb.position.y -= 0.045;
    bulb.userData.phase = i * 0.45;
    group.add(bulb);
    bulbs.push(bulb);
  }

  return { group, bulbs };
}

export function createShaadiScene() {
  const root = new THREE.Group();

  const street = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 90),
    new THREE.MeshStandardMaterial({
      map: createAsphaltTexture(),
      roughness: 0.82,
      metalness: 0.08,
    })
  );
  street.rotation.x = -Math.PI / 2;
  street.position.y = 0;
  street.receiveShadow = true;
  root.add(street);

  const sidewalk = new THREE.Mesh(
    new THREE.BoxGeometry(70, 0.14, 9.2),
    new THREE.MeshStandardMaterial({ color: 0x8d889c, roughness: 0.88 })
  );
  sidewalk.position.set(0, 0.07, -8.2);
  sidewalk.receiveShadow = true;
  root.add(sidewalk);

  const curb = new THREE.Mesh(
    new THREE.BoxGeometry(70, 0.16, 0.24),
    new THREE.MeshStandardMaterial({ color: 0x222038, roughness: 0.9 })
  );
  curb.position.set(0, 0.08, -3.55);
  root.add(curb);

  // YOUR HOUSE
  const userHouse = createUserHouse();
  userHouse.group.scale.set(0.86, 1.12, 0.88);
  userHouse.group.position.set(-6.75, 0.14, -7.2);
  userHouse.group.rotation.y = 0.03;
  root.add(userHouse.group);

  userHouse.group.updateMatrixWorld(true);
  const houseAnchor = userHouse.roofLightAnchor
    .clone()
    .applyMatrix4(userHouse.group.matrixWorld);

  // Streetlight Pole behind the car
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x1b1526, roughness: 0.8 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.095, 7.05, 10), poleMat);
  pole.position.set(5.28, 3.52, -7.2);
  root.add(pole);

  const poleAnchor1 = new THREE.Vector3(6.65, 6.25, -7.2);
  const poleAnchor2 = new THREE.Vector3(6.25, 6.1, -7.2);
  const catenary1 = createCatenaryString(houseAnchor, poleAnchor1, 1.65, 34);
  const catenary2 = createCatenaryString(
    houseAnchor.clone().add(new THREE.Vector3(-0.2, -0.25, 0)),
    poleAnchor2,
    1.85,
    30
  );
  root.add(catenary1.group, catenary2.group);

  // EXACT STATIONARY CHIBI BRIDE & GROOM
  const couple = createExactChibiCouple();
  couple.group.position.set(-0.92, 0.02, 0.15);
  root.add(couple.group);

  const frontWarmLight = new THREE.PointLight(0xffdf99, 6.8, 12.5, 1.55);
  frontWarmLight.position.set(-0.85, 2.0, 1.45);
  root.add(frontWarmLight);

  // REALISTIC METALLIC LUXURY CONVERTIBLE CAR
  // Same exact location — noticeably angled/tedi toward bottom-right with smooth road beam!
  const luxuryCar = createLuxuryWeddingCar();
  luxuryCar.scale.setScalar(0.92);
  luxuryCar.position.set(2.95, 0.02, -0.35);
  luxuryCar.rotation.y = -0.38;
  root.add(luxuryCar);

  const carKeyLight = new THREE.PointLight(0xfff0d4, 5.2, 11, 1.5);
  carKeyLight.position.set(3.2, 2.9, 2.6);
  root.add(carKeyLight);

  // TOTAL 3 EQUAL-SPACED ANAAR (Continuous burning!)
  const anaar1 = createAnaarCone();
  anaar1.group.position.set(-4.15, 0.14, -4.1);
  root.add(anaar1.group);

  const anaar2 = createAnaarCone();
  anaar2.group.position.set(0.15, 0.14, -4.1);
  root.add(anaar2.group);

  const anaar3 = createAnaarCone();
  anaar3.group.position.set(5.28, 0.14, -6.75);
  root.add(anaar3.group);

  const anaarList = [anaar1, anaar2, anaar3];

  const skylineObj = createExactMeasuredSkyline();
  root.add(skylineObj.group);

  const allCatenaryBulbs = [...catenary1.bulbs, ...catenary2.bulbs];

  const anaarPositions = [
    new THREE.Vector3(-4.15, 0.49, -4.1),
    new THREE.Vector3(0.15, 0.49, -4.1),
    new THREE.Vector3(5.28, 0.49, -6.75),
  ];

  return {
    group: root,
    houseGroup: userHouse.group,
    cityBuildingMeshes: skylineObj.buildingMeshes,
    skyTopColor: new THREE.Color(0x2a2166),
    skyBottomColor: new THREE.Color(0x564896),
    cameraPos: new THREE.Vector3(0.0, 2.35, 11.2),
    cameraLookAt: new THREE.Vector3(0.0, 2.6, -7.0),
    moonBaseX: 3.1,
    moonStartY: 13.8,
    moonEndY: 2.2,
    moonZ: -32.0,
    fireworkZ: -13.5,
    anaarPositions,
    update(time) {
      userHouse.update(time);

      for (let i = 0; i < allCatenaryBulbs.length; i++) {
        const b = allCatenaryBulbs[i];
        b.material.opacity = 0.68 + 0.32 * Math.sin(time * 3.4 + b.userData.phase);
      }

      // Continuous steady glowing firelight on all 3 Anaars
      anaarList.forEach((anaar, idx) => {
        anaar.glow.intensity = 2.4 + Math.sin(time * 28 + idx * 2.1) * 0.35;
      });
    },
  };
}