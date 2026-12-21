import * as THREE from 'three';

// =====================================================
// MARINE DRIVE SUNSET SCENE
// Golden-Amber Sunset Sky, Shimmering Arabian Sea,
// Malabar Hill Headland, Slowly Moving Distant Ship &
// Sitting Couple (Boy Left, Girl Right — Head on Shoulder + Holding Hands)
// =====================================================

function createMarineConcreteTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Weathered warm sunset-tinted Marine Drive concrete parapet
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, '#85776b');
  grad.addColorStop(0.45, '#6e625a');
  grad.addColorStop(1.0, '#4d4440');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Fine weathered concrete speckle & subtle vertical joint seams
  for (let i = 0; i < 4800; i++) {
    ctx.fillStyle =
      Math.random() > 0.5 ? 'rgba(255, 224, 185, 0.055)' : 'rgba(22, 16, 14, 0.065)';
    ctx.fillRect(Math.random() * 512, Math.random() * 256, 2, 2);
  }
  ctx.fillStyle = 'rgba(30, 22, 18, 0.25)';
  ctx.fillRect(168, 0, 3, 256);
  ctx.fillRect(344, 0, 3, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  return tex;
}

function createMarineSunsetBackdrop() {
  const geo = new THREE.PlaneGeometry(210, 76);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uSunUv: { value: new THREE.Vector2(0.5, 0.55) },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec2 uSunUv;
      varying vec2 vUv;

      void main() {
        // Warm golden-ochre top -> rich honey amber mid -> dusty golden-peach horizon haze
        vec3 topCol = vec3(0.56, 0.39, 0.21);
        vec3 midCol = vec3(0.76, 0.51, 0.24);
        vec3 horizonCol = vec3(0.78, 0.58, 0.37);

        vec3 col = mix(horizonCol, midCol, smoothstep(0.0, 0.48, vUv.y));
        col = mix(col, topCol, smoothstep(0.45, 1.0, vUv.y));

        // Aspect-corrected distance to the glowing sunset sun
        vec2 d = (vUv - uSunUv) * vec2(2.75, 1.0);
        float dist = length(d);

        // Wide warm orange-gold atmospheric bloom around the sun
        float wideGlow = exp(-dist * 2.4) * 0.52;
        float midGlow = exp(-dist * 7.5) * 0.58;
        float coreHalo = exp(-dist * 26.0) * 0.95;
        float sunDisc = 1.0 - smoothstep(0.032, 0.044, dist);

        col += vec3(0.95, 0.52, 0.10) * wideGlow;
        col += vec3(1.00, 0.72, 0.22) * midGlow;
        col += vec3(1.00, 0.90, 0.52) * coreHalo;
        col = mix(col, vec3(1.00, 0.99, 0.90), sunDisc);

        // Subtle warm vignette toward left/right edges
        float edgeDim = smoothstep(0.18, 0.55, abs(vUv.x - 0.5));
        col *= (1.0 - edgeDim * 0.22);

        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `,
    depthWrite: false,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(0, 14.5, -62.0);
  return mesh;
}

function createMarineArabianSea() {
  const geo = new THREE.PlaneGeometry(190, 56, 128, 64);
  geo.rotateX(-Math.PI / 2);

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying float vWave;

      void main() {
        vUv = uv;
        vec3 pos = position;

        float w1 = sin(pos.z * 0.75 - uTime * 1.15 + pos.x * 0.14) * 0.045;
        float w2 = cos(pos.z * 1.65 - uTime * 1.85 - pos.x * 0.26) * 0.022;
        float damp = smoothstep(0.0, 0.15, uv.y) * smoothstep(1.0, 0.85, uv.y);
        float h = (w1 + w2) * damp;
        pos.y += h;
        vWave = h;

        vec4 wp = modelMatrix * vec4(pos, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying float vWave;

      void main() {
        float depth = vUv.y; // 0 = near seawall, 1 = far horizon

        // Hazy warm olive-bronze sunset sea palette
        vec3 nearSea = vec3(0.42, 0.37, 0.31);
        vec3 midSea = vec3(0.54, 0.45, 0.34);
        vec3 farSea = vec3(0.69, 0.54, 0.37);

        vec3 col = mix(nearSea, midSea, smoothstep(0.0, 0.55, depth));
        col = mix(col, farSea, smoothstep(0.55, 1.0, depth));

        // Layered calm Arabian Sea ripples
        float r1 = sin(vWorldPos.z * 2.4 - uTime * 1.35 + sin(vWorldPos.x * 0.55 + uTime * 0.35) * 1.1);
        float r2 = cos(vWorldPos.z * 5.2 - uTime * 2.05 - cos(vWorldPos.x * 0.95 - uTime * 0.4) * 0.9);
        float r3 = sin(vWorldPos.z * 9.5 + vWorldPos.x * 1.8 - uTime * 2.6);
        float ripple = r1 * 0.5 + r2 * 0.35 + r3 * 0.15;

        col += vec3(0.09, 0.065, 0.03) * smoothstep(0.15, 0.85, ripple);
        col -= vec3(0.04, 0.035, 0.03) * smoothstep(0.02, -0.04, vWave);

        // Glittering golden sun reflection path straight down the water
        float distFromSunX = abs(vWorldPos.x);
        float pathWidth = mix(0.65, 3.6, 1.0 - depth);
        float coreBand = exp(-(distFromSunX * distFromSunX) / (pathWidth * pathWidth * 0.42));
        float softBand = exp(-(distFromSunX * distFromSunX) / (pathWidth * pathWidth * 2.2));

        // Dancing broken golden wave sparkles inside the sun path
        float sparkle1 = pow(max(0.0, 0.5 + 0.5 * sin(vWorldPos.z * 6.5 - uTime * 2.3 + sin(vWorldPos.x * 2.8) * 1.6)), 5.0);
        float sparkle2 = pow(max(0.0, 0.5 + 0.5 * cos(vWorldPos.z * 11.2 - uTime * 3.1 - vWorldPos.x * 2.1)), 7.0);
        float glints = clamp(sparkle1 * 0.72 + sparkle2 * 0.65, 0.0, 1.0);

        vec3 goldGlow = vec3(1.00, 0.68, 0.22);
        vec3 brightSpark = vec3(1.00, 0.90, 0.55);

        col += goldGlow * softBand * 0.34;
        col += mix(goldGlow, brightSpark, glints) * coreBand * (0.28 + 0.95 * glints);

        // Soft misty horizon blend into sunset haze
        col = mix(col, vec3(0.76, 0.57, 0.36), smoothstep(0.84, 1.0, depth) * 0.75);

        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(0, 0.02, -29.5);
  return { mesh, material: mat };
}

function createMalabarHillHeadland() {
  const shape = new THREE.Shape();
  shape.moveTo(0.0, 0.0);
  shape.quadraticCurveTo(1.2, 0.85, 2.8, 1.08);
  shape.quadraticCurveTo(6.5, 1.24, 12.0, 1.22);
  shape.quadraticCurveTo(22.0, 1.38, 36.0, 1.28);
  shape.lineTo(42.0, 1.15);
  shape.lineTo(42.0, -0.35);
  shape.lineTo(0.0, -0.35);
  shape.closePath();

  const mesh = new THREE.Mesh(
    new THREE.ShapeGeometry(shape),
    new THREE.MeshBasicMaterial({
      color: 0x62503e,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    })
  );
  mesh.position.set(4.8, 0.02, -52.5);
  return mesh;
}

function createDistantMovingShip() {
  const ship = new THREE.Group();

  const hullMat = new THREE.MeshStandardMaterial({
    color: 0x2a2426,
    roughness: 0.75,
    metalness: 0.18,
  });
  const deckMat = new THREE.MeshStandardMaterial({
    color: 0x453835,
    roughness: 0.7,
  });
  const containerRed = new THREE.MeshStandardMaterial({ color: 0x5c2f2c, roughness: 0.75 });
  const containerBlue = new THREE.MeshStandardMaterial({ color: 0x383c48, roughness: 0.75 });
  const cabinLightMat = new THREE.MeshBasicMaterial({ color: 0xffe49e });

  // Tapered elongated cargo ship hull (facing right +X)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-1.35, 0.0);
  hullShape.lineTo(1.25, 0.0);
  hullShape.lineTo(1.52, 0.34);
  hullShape.lineTo(-1.42, 0.32);
  hullShape.closePath();

  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 0.36,
    bevelEnabled: false,
  });
  hullGeo.translate(0, 0, -0.18);
  ship.add(new THREE.Mesh(hullGeo, hullMat));

  // Stacked cargo containers along mid-deck
  const cargoSpecs = [
    [-0.28, 0.42, 0.42, 0.18, containerRed],
    [0.2, 0.42, 0.46, 0.2, containerBlue],
    [0.68, 0.41, 0.38, 0.16, containerRed],
    [0.18, 0.58, 0.36, 0.14, containerRed],
  ];
  cargoSpecs.forEach(([x, y, w, h, mat]) => {
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.28), mat);
    box.position.set(x, y, 0);
    ship.add(box);
  });

  // Rear bridge superstructure & funnel
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.48, 0.3), deckMat);
  bridge.position.set(-0.92, 0.54, 0);
  const topDeck = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.24), deckMat);
  topDeck.position.set(-0.95, 0.86, 0);
  const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.26, 8), hullMat);
  funnel.position.set(-1.14, 0.9, 0);
  funnel.rotation.z = 0.18;
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.45, 6), hullMat);
  mast.position.set(-0.88, 1.15, 0);
  ship.add(bridge, topDeck, funnel, mast);

  // Subtle warm navigation & bridge lights
  [
    [-0.84, 0.72, 0.16, 0.025],
    [-0.96, 0.72, 0.16, 0.025],
    [-0.88, 1.38, 0.02, 0.024],
    [1.38, 0.36, 0.08, 0.022],
  ].forEach(([lx, ly, lz, r]) => {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(r, 6, 6), cabinLightMat);
    dot.position.set(lx, ly, lz);
    ship.add(dot);
  });

  // Faint shimmering water wake trailing behind the ship
  const wake = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 0.12),
    new THREE.MeshBasicMaterial({
      color: 0xffd596,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    })
  );
  wake.rotation.x = -Math.PI / 2;
  wake.position.set(-2.95, 0.04, 0);
  ship.add(wake);

  return ship;
}

function createMarineDriveCouple() {
  const couple = new THREE.Group();

  // Warm backlit silhouette tones with subtle sunset rim catch
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0x3b2620,
    roughness: 0.72,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x100c0d,
    roughness: 0.88,
  });
  const boyShirtMat = new THREE.MeshStandardMaterial({
    color: 0x241d20,
    roughness: 0.82,
  });
  const boyPantsMat = new THREE.MeshStandardMaterial({
    color: 0x120f12,
    roughness: 0.88,
  });
  const girlTopMat = new THREE.MeshStandardMaterial({
    color: 0x3b1b26,
    roughness: 0.78,
  });
  const girlPantsMat = new THREE.MeshStandardMaterial({
    color: 0x161218,
    roughness: 0.86,
  });

  // Helper: smooth curved 3D arm limb from shoulder -> elbow -> hand
  const addCurvedArm = (
    parent,
    points,
    radiusStart,
    radiusEnd,
    sleeveMat,
    isFullSleeve = false
  ) => {
    const curve = new THREE.CatmullRomCurve3(points);
    const midPt = curve.getPoint(isFullSleeve ? 0.88 : 0.36);

    const upperCurve = new THREE.CatmullRomCurve3([points[0], curve.getPoint(0.22), midPt]);
    const upperMesh = new THREE.Mesh(
      new THREE.TubeGeometry(upperCurve, 10, radiusStart, 10, false),
      sleeveMat
    );
    parent.add(upperMesh);

    const lowerCurve = new THREE.CatmullRomCurve3([midPt, curve.getPoint(0.72), points[2]]);
    const lowerMesh = new THREE.Mesh(
      new THREE.TubeGeometry(lowerCurve, 12, radiusEnd, 10, false),
      isFullSleeve ? sleeveMat : skinMat
    );
    parent.add(lowerMesh);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(radiusEnd * 1.12, 10, 8), skinMat);
    hand.position.copy(points[2]);
    parent.add(hand);
  };

  // ======================================================
  // 1) BOY — SITTING ON THE LEFT SIDE (Back View)
  // ======================================================
  const boy = new THREE.Group();
  const boyX = -0.34;

  const bHips = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 10), boyPantsMat);
  bHips.scale.set(1.12, 0.65, 1.05);
  bHips.position.set(boyX, 0.08, -0.02);
  boy.add(bHips);

  [-0.1, 0.1].forEach((lx) => {
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.24, 6, 10), boyPantsMat);
    thigh.rotation.x = Math.PI / 2;
    thigh.position.set(boyX + lx, 0.06, -0.22);
    boy.add(thigh);
  });

  const bTorso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.23, 0.165, 0.68, 16),
    boyShirtMat
  );
  bTorso.scale.set(1.0, 1.0, 0.64);
  bTorso.position.set(boyX, 0.42, 0);
  boy.add(bTorso);

  [-1, 1].forEach((side) => {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), boyShirtMat);
    sh.scale.set(1.05, 0.9, 0.85);
    sh.position.set(boyX + side * 0.22, 0.72, 0);
    boy.add(sh);
  });

  const bNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.072, 0.14, 12), skinMat);
  bNeck.position.set(boyX, 0.81, 0);
  boy.add(bNeck);

  const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.165, 16, 14), skinMat);
  bHead.scale.set(0.95, 1.06, 0.96);
  bHead.position.set(boyX, 0.98, 0);
  boy.add(bHead);

  const bHair = new THREE.Mesh(
    new THREE.SphereGeometry(0.178, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.72),
    hairMat
  );
  bHair.scale.set(1.02, 1.06, 1.03);
  bHair.position.set(boyX, 1.0, 0.008);
  boy.add(bHair);

  [
    [-0.14, 1.05, 0.02, 0.065],
    [0.14, 1.04, 0.02, 0.062],
    [-0.07, 1.13, 0.01, 0.068],
    [0.06, 1.13, 0.01, 0.065],
  ].forEach(([tx, ty, tz, tr]) => {
    const tuft = new THREE.Mesh(new THREE.SphereGeometry(tr, 8, 8), hairMat);
    tuft.position.set(boyX + tx, ty, tz);
    boy.add(tuft);
  });

  // Boy Left Arm — resting outward on the concrete ledge
  addCurvedArm(
    boy,
    [
      new THREE.Vector3(boyX - 0.22, 0.71, 0.0),
      new THREE.Vector3(boyX - 0.34, 0.38, 0.02),
      new THREE.Vector3(boyX - 0.42, 0.04, 0.04),
    ],
    0.064,
    0.044,
    boyShirtMat,
    false
  );

  // Boy Right Arm — reaching inward to HOLD GIRL'S HAND
  const handMeetPos = new THREE.Vector3(-0.01, 0.14, 0.05);
  addCurvedArm(
    boy,
    [
      new THREE.Vector3(boyX + 0.22, 0.71, 0.0),
      new THREE.Vector3(boyX + 0.22, 0.4, 0.04),
      handMeetPos.clone().add(new THREE.Vector3(-0.02, 0, 0)),
    ],
    0.064,
    0.044,
    boyShirtMat,
    false
  );

  couple.add(boy);

  // ======================================================
  // 2) GIRL — SITTING ON THE RIGHT SIDE
  // Head Gently Resting on Boy's Right Shoulder + Holding His Hand
  // ======================================================
  const girl = new THREE.Group();
  const girlX = 0.3;

  const gHips = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), girlPantsMat);
  gHips.scale.set(1.08, 0.62, 1.02);
  gHips.position.set(girlX, 0.075, -0.02);
  girl.add(gHips);

  [-0.085, 0.085].forEach((lx) => {
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.066, 0.22, 6, 10), girlPantsMat);
    thigh.rotation.x = Math.PI / 2;
    thigh.position.set(girlX + lx, 0.055, -0.2);
    girl.add(thigh);
  });

  // Girl's upper body leaning warmly toward the boy's shoulder
  const girlUpper = new THREE.Group();
  girlUpper.position.set(girlX, 0.11, 0);
  girlUpper.rotation.z = 0.2;

  const gTorso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.175, 0.145, 0.58, 16),
    girlTopMat
  );
  gTorso.scale.set(1.0, 1.0, 0.64);
  gTorso.position.set(0, 0.29, 0);
  girlUpper.add(gTorso);

  [-1, 1].forEach((side) => {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), girlTopMat);
    sh.scale.set(1.02, 0.88, 0.85);
    sh.position.set(side * 0.165, 0.56, 0);
    girlUpper.add(sh);
  });

  // Girl's Neck & Head — tilted warmly so her head rests on Boy's Right Shoulder
  const gNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 0.11, 10), skinMat);
  gNeck.position.set(-0.04, 0.62, 0);
  gNeck.rotation.z = 0.24;
  girlUpper.add(gNeck);

  const gHeadGroup = new THREE.Group();
  gHeadGroup.position.set(-0.12, 0.72, 0.015);
  gHeadGroup.rotation.z = 0.28;

  const gHead = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 14), skinMat);
  gHead.scale.set(0.96, 1.04, 0.96);
  gHeadGroup.add(gHead);

  const gHairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.164, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.78),
    hairMat
  );
  gHairCap.scale.set(1.02, 1.04, 1.04);
  gHairCap.position.set(0, 0.015, 0.01);
  gHeadGroup.add(gHairCap);

  // Soft long flowing hair cascading down the back of her head & shoulders
  const hairBack = new THREE.Group();
  for (let s = -2; s <= 2; s++) {
    const t = s / 2;
    const strandCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(t * 0.09, -0.02, 0.11),
      new THREE.Vector3(t * 0.12 + 0.03, -0.22, 0.14),
      new THREE.Vector3(t * 0.14 + 0.07, -0.44, 0.12),
    ]);
    const strand = new THREE.Mesh(
      new THREE.TubeGeometry(strandCurve, 12, 0.048 - Math.abs(t) * 0.01, 8, false),
      hairMat
    );
    hairBack.add(strand);
  }
  gHeadGroup.add(hairBack);

  girlUpper.add(gHeadGroup);
  girl.add(girlUpper);

  // World-space shoulder anchors for Girl's arms (with lean applied)
  const cosL = Math.cos(0.2);
  const sinL = Math.sin(0.2);
  const toGirlWorld = (lx, ly, lz = 0) =>
    new THREE.Vector3(
      girlX + lx * cosL - ly * sinL,
      0.11 + lx * sinL + ly * cosL,
      lz
    );

  const gLeftShoulder = toGirlWorld(-0.165, 0.56, 0.01);
  const gRightShoulder = toGirlWorld(0.165, 0.56, 0.0);

  // Girl Left Arm — reaching inward to HOLD BOY'S RIGHT HAND
  addCurvedArm(
    girl,
    [
      gLeftShoulder,
      new THREE.Vector3(0.11, 0.37, 0.04),
      handMeetPos.clone().add(new THREE.Vector3(0.02, 0, 0)),
    ],
    0.052,
    0.036,
    girlTopMat,
    true
  );

  // Girl Right Arm — resting naturally outward on the concrete ledge
  addCurvedArm(
    girl,
    [
      gRightShoulder,
      new THREE.Vector3(girlX + 0.24, 0.36, 0.02),
      new THREE.Vector3(girlX + 0.3, 0.04, 0.04),
    ],
    0.052,
    0.036,
    girlTopMat,
    true
  );

  // Intertwined Clasped Hands right between them
  const claspedHands = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), skinMat);
  claspedHands.scale.set(1.25, 0.85, 0.95);
  claspedHands.position.copy(handMeetPos);
  couple.add(claspedHands);

  couple.add(girl);

  couple.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  return { group: couple, hairBack };
}

export function createMarineDriveScene() {
  const root = new THREE.Group();

  // 1) Golden-Amber Sunset Sky Backdrop + Radiant Sun
  const sunsetSky = createMarineSunsetBackdrop();
  root.add(sunsetSky);

  // 2) Shimmering Arabian Sea with Dancing Golden Sun Path
  const sea = createMarineArabianSea();
  root.add(sea.mesh);

  // 3) Distant Hazy Malabar Hill Headland on Right Horizon
  const headland = createMalabarHillHeadland();
  root.add(headland);

  // 4) Slowly Moving Distant Cargo Ship Gliding Across the Ocean
  const ship = createDistantMovingShip();
  ship.scale.setScalar(0.82);
  ship.position.set(-14.0, 0.06, -34.5);
  root.add(ship);

  // 5) Marine Drive Concrete Seawall Promenade Ledge (Foreground)
  const wallTex = createMarineConcreteTexture();
  const wallMat = new THREE.MeshStandardMaterial({
    map: wallTex,
    roughness: 0.9,
    metalness: 0.04,
  });
  const seawall = new THREE.Mesh(new THREE.BoxGeometry(28, 1.5, 1.05), wallMat);
  seawall.position.set(0, 0.17, 2.72); // Top surface at y = 0.92
  seawall.receiveShadow = true;
  root.add(seawall);

  // Subtle sunset-lit beveled ocean-facing rim on the concrete parapet
  const wallLip = new THREE.Mesh(
    new THREE.BoxGeometry(28, 0.06, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xb09278, roughness: 0.82 })
  );
  wallLip.position.set(0, 0.91, 2.21);
  root.add(wallLip);

  // 6) Couple Sitting Together on Marine Drive Ledge
  const couple = createMarineDriveCouple();
  couple.group.scale.setScalar(1.16);
  couple.group.position.set(0.0, 0.92, 2.66);
  root.add(couple.group);

  // 7) Warm Golden Sunset Backlight & Soft Promenade Ambient Fill
  const sunsetRimLight = new THREE.SpotLight(0xffb552, 4.8, 45, Math.PI / 3.2, 0.55, 0.4);
  sunsetRimLight.position.set(0.0, 7.6, -14.0);
  sunsetRimLight.target.position.set(0.0, 1.2, 2.8);
  sunsetRimLight.castShadow = true;
  sunsetRimLight.shadow.mapSize.set(1024, 1024);
  sunsetRimLight.shadow.bias = -0.0005;
  root.add(sunsetRimLight, sunsetRimLight.target);

  const backFill = new THREE.PointLight(0xd99b66, 1.15, 12, 1.6);
  backFill.position.set(0.0, 2.1, 6.4);
  root.add(backFill);

  return {
    group: root,
    useCustomShadowLight: true,
    hemiIntensity: 0.58,
    dirLightIntensity: 0.22,
    skyTopColor: new THREE.Color(0x9c6c36),
    skyBottomColor: new THREE.Color(0xe09644),
    cameraPos: new THREE.Vector3(0.0, 2.02, 7.45),
    cameraLookAt: new THREE.Vector3(0.0, 2.08, -20.0),
    moonBaseX: 0.0,
    moonStartY: 8.6,
    moonEndY: 0.5,
    moonZ: -64.0,
    fireworkZ: -20.0,
    update(time) {
      sea.material.uniforms.uTime.value = time;

      // Distant ship slowly gliding left-to-right across the Arabian Sea
      const span = 44.0;
      const shipX = ((time * 0.28 + 10.0) % span) - span * 0.5;
      ship.position.x = shipX;
      ship.position.y = 0.06 + Math.sin(time * 1.1) * 0.015;
      ship.rotation.z = Math.sin(time * 0.85) * 0.012;

      // Subtle gentle sea-breeze motion in the girl's flowing hair
      couple.hairBack.rotation.z = Math.sin(time * 1.15) * 0.035;
    },
  };
}