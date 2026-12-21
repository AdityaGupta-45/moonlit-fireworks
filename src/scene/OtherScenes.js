import * as THREE from 'three';

// =====================================================
// SHARED TEXTURE HELPERS
// =====================================================

// Mother's Mustard-Gold Dotted Kurta Texture (Used in Juhu Beach & Our Window)
function createMustardDottedTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#755814';
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = '#cca73c';
  for (let y = 14; y < 256; y += 22) {
    for (let x = 12; x < 256; x += 22) {
      const ox = (Math.floor(y / 22) % 2) * 11;
      ctx.beginPath();
      ctx.arc(x + ox, y, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// =====================================================
// SCENE 2: JUHU BEACH
// Seated Family with Visible Crossed Legs, Moon Shadows,
// Transparent Wave Ocean & Draped Saddle Camel
// =====================================================

function createJuhuMatTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const stripes = [
    ['#1d2c42', 14],
    ['#d95c34', 18],
    ['#f0ebd8', 14],
    ['#2a8490', 18],
    ['#e8b848', 16],
    ['#1c2e48', 14],
    ['#f2eee0', 14],
    ['#d4522e', 18],
    ['#2c7e8c', 16],
    ['#ecc252', 16],
    ['#f2eee0', 14],
    ['#1a2b44', 18],
    ['#d95a32', 18],
    ['#f0ebd8', 14],
    ['#2e8894', 18],
    ['#e6b444', 16],
    ['#1b2d46', 16],
    ['#f2eee0', 14],
    ['#d4522e', 20],
    ['#2a808e', 18],
    ['#ecc252', 16],
    ['#1d2c42', 18],
    ['#f2eee0', 16],
    ['#d95c34', 18],
    ['#2b8390', 18],
    ['#e8b848', 18],
    ['#f0ebd8', 14],
    ['#277985', 22],
    ['#162436', 28],
  ];

  const totalH = stripes.reduce((acc, s) => acc + s[1], 0);
  let y = 0;
  stripes.forEach(([col, h]) => {
    const pxH = (h / totalH) * 512;
    ctx.fillStyle = col;
    ctx.fillRect(0, y, 512, pxH + 1);
    y += pxH;
  });

  for (let x = 0; x < 512; x += 6) {
    ctx.fillStyle = x % 12 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(x, 0, 2, 512);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createRealisticLeftSkylinePair() {
  const W = 2048;
  const H = 256;

  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const bCanvas = document.createElement('canvas');
  bCanvas.width = W;
  bCanvas.height = H;
  const ctx = bCanvas.getContext('2d');
  ctx.clearRect(0, 0, W, H);

  const layers = [
    {
      minH: 85,
      maxH: 196,
      minW: 34,
      maxW: 96,
      bodyCol: '#59488b',
      sideCol: '#4b3c7a',
      winAlpha: 0.42,
      hasAntennas: true,
    },
    {
      minH: 58,
      maxH: 158,
      minW: 28,
      maxW: 84,
      bodyCol: '#4e3f80',
      sideCol: '#423470',
      winAlpha: 0.54,
      hasAntennas: true,
    },
    {
      minH: 36,
      maxH: 112,
      minW: 26,
      maxW: 78,
      bodyCol: '#473977',
      sideCol: '#3c2f69',
      winAlpha: 0.62,
      hasAntennas: false,
    },
  ];

  layers.forEach((layer, lIdx) => {
    let cursorX = -12;
    while (cursorX < W - 8) {
      const w = Math.round(layer.minW + rand() * (layer.maxW - layer.minW));
      const h = Math.round(layer.minH + rand() * (layer.maxH - layer.minH));
      const x = cursorX;
      const y = H - h;

      const sideW = Math.max(3, Math.round(w * 0.14));
      ctx.fillStyle = layer.bodyCol;
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = layer.sideCol;
      ctx.fillRect(x + w - sideW, y, sideW, h);

      const roofStyle = rand();
      if (roofStyle > 0.35) {
        const sw = Math.round(w * (0.35 + rand() * 0.35));
        const sh = Math.round(7 + rand() * 14);
        const sx = x + Math.round((w - sw) * rand());
        ctx.fillStyle = layer.bodyCol;
        ctx.fillRect(sx, y - sh, sw, sh);

        if (layer.hasAntennas && rand() > 0.52) {
          const ax = sx + Math.round(sw * (0.25 + rand() * 0.5));
          const ah = Math.round(8 + rand() * 15);
          ctx.fillStyle = layer.bodyCol;
          ctx.fillRect(ax, y - sh - ah, 2, ah);
        }
      } else if (layer.hasAntennas && rand() > 0.62) {
        const ax = x + Math.round(w * (0.3 + rand() * 0.4));
        const ah = Math.round(9 + rand() * 14);
        ctx.fillStyle = layer.bodyCol;
        ctx.fillRect(ax, y - ah, 2, ah);
      }

      const stepX = 5 + (lIdx === 0 ? 1 : 0);
      const stepY = 6 + Math.floor(rand() * 2);
      for (let wy = y + 6; wy < H - 5; wy += stepY) {
        if (rand() < 0.08) continue;
        for (let wx = x + 4; wx < x + w - sideW - 3; wx += stepX) {
          if (rand() > 0.54) {
            const warm = rand();
            if (warm > 0.35) {
              ctx.fillStyle = `rgba(218, 178, 138, ${layer.winAlpha * (0.65 + rand() * 0.35)})`;
            } else if (warm > 0.12) {
              ctx.fillStyle = `rgba(242, 206, 148, ${layer.winAlpha * (0.65 + rand() * 0.35)})`;
            } else {
              ctx.fillStyle = `rgba(176, 166, 224, ${layer.winAlpha * 0.6})`;
            }
            ctx.fillRect(wx, wy, 2.4, 2.8);
          }
        }
      }

      cursorX += Math.round(w * (0.62 + rand() * 0.42));
    }
  });

  const hazeGrad = ctx.createLinearGradient(0, H - 55, 0, H);
  hazeGrad.addColorStop(0, 'rgba(116, 90, 172, 0.0)');
  hazeGrad.addColorStop(1, 'rgba(116, 90, 172, 0.18)');
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = hazeGrad;
  ctx.fillRect(0, H - 55, W, 55);
  ctx.globalCompositeOperation = 'source-over';

  const rCanvas = document.createElement('canvas');
  rCanvas.width = W;
  rCanvas.height = H;
  const rCtx = rCanvas.getContext('2d');
  rCtx.clearRect(0, 0, W, H);

  rCtx.save();
  rCtx.translate(0, H);
  rCtx.scale(1, -1);
  rCtx.drawImage(bCanvas, 0, 0);
  rCtx.restore();

  rCtx.globalCompositeOperation = 'source-atop';
  const shadowGrad = rCtx.createLinearGradient(0, 0, 0, H);
  shadowGrad.addColorStop(0.0, 'rgba(42, 54, 138, 0.72)');
  shadowGrad.addColorStop(0.6, 'rgba(48, 56, 146, 0.62)');
  shadowGrad.addColorStop(1.0, 'rgba(60, 64, 160, 0.35)');
  rCtx.fillStyle = shadowGrad;
  rCtx.fillRect(0, 0, W, H);
  rCtx.globalCompositeOperation = 'source-over';

  const buildingTex = new THREE.CanvasTexture(bCanvas);
  buildingTex.colorSpace = THREE.SRGBColorSpace;
  buildingTex.anisotropy = 4;

  const reflectionTex = new THREE.CanvasTexture(rCanvas);
  reflectionTex.colorSpace = THREE.SRGBColorSpace;
  reflectionTex.anisotropy = 4;

  return { buildingTex, reflectionTex };
}

function createRealisticWaveOcean(reflectionTex) {
  const geo = new THREE.PlaneGeometry(180, 38, 128, 52);
  geo.rotateX(-Math.PI / 2);

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uReflectionMap: { value: reflectionTex },
      uHorizonColor: { value: new THREE.Color(0x3c4b9e) },
      uMidColor: { value: new THREE.Color(0x4e58b4) },
      uShoreColor: { value: new THREE.Color(0x6463c6) },
      uFoamColor: { value: new THREE.Color(0xdce2ff) },
      uMoonColor: { value: new THREE.Color(0xfff1ba) },
    },
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying float vWaveHeight;

      void main() {
        vUv = uv;
        vec3 pos = position;

        float w1 = sin(pos.z * 0.58 - uTime * 1.45 + pos.x * 0.09) * 0.06;
        float w2 = sin(pos.z * 1.25 - uTime * 2.15 - pos.x * 0.15) * 0.028;
        float w3 = cos(pos.x * 0.28 + pos.z * 0.9 - uTime * 1.15) * 0.02;

        float shoreDamp = smoothstep(0.0, 0.15, uv.y) * smoothstep(1.0, 0.85, uv.y);
        float h = (w1 + w2 + w3) * shoreDamp;
        pos.y += h;
        vWaveHeight = h;

        vec4 wp = modelMatrix * vec4(pos, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform sampler2D uReflectionMap;
      uniform vec3 uHorizonColor;
      uniform vec3 uMidColor;
      uniform vec3 uShoreColor;
      uniform vec3 uFoamColor;
      uniform vec3 uMoonColor;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying float vWaveHeight;

      void main() {
        float depthFactor = vUv.y;

        vec3 waterCol = mix(uShoreColor, uMidColor, smoothstep(0.0, 0.45, depthFactor));
        waterCol = mix(waterCol, uHorizonColor, smoothstep(0.45, 1.0, depthFactor));

        float waveBand1 = sin(vWorldPos.z * 1.05 - uTime * 1.65 + sin(vWorldPos.x * 0.16 + uTime * 0.4) * 0.85);
        float waveBand2 = sin(vWorldPos.z * 2.15 - uTime * 2.45 - cos(vWorldPos.x * 0.24 - uTime * 0.35) * 0.6);
        float crest = pow(0.5 + 0.5 * waveBand1, 4.0) * 0.08 + pow(0.5 + 0.5 * waveBand2, 5.0) * 0.045;
        waterCol += vec3(0.09, 0.10, 0.18) * crest;
        waterCol -= vec3(0.04, 0.04, 0.07) * smoothstep(0.02, -0.05, vWaveHeight);

        float camZ = 10.8;
        float distZ = max(1.0, camZ - vWorldPos.z);
        float horizonX = vWorldPos.x * (57.6 / distZ);

        float refU = (horizonX - (-56.0)) / 50.2;
        float refV = 27.1 * (1.0 / distZ - 1.0 / 57.6);

        if (refU >= 0.0 && refU <= 1.0 && refV >= 0.0 && refV <= 1.0) {
          float rip1 = sin(refV * 52.0 - uTime * 2.6 + horizonX * 0.55) * 0.0045;
          float rip2 = cos(refV * 95.0 - uTime * 3.4 - horizonX * 0.9) * 0.0022;
          float rippleU = (rip1 + rip2) * (0.25 + refV * 0.95);
          float rippleV = sin(horizonX * 0.75 + uTime * 2.1) * 0.008 * refV;

          vec2 sampleUv = vec2(
            clamp(refU + rippleU, 0.0, 1.0),
            clamp(1.0 - (refV + rippleV), 0.0, 1.0)
          );
          vec4 refTex = texture2D(uReflectionMap, sampleUv);

          vec3 shadowTint = mix(vec3(0.11, 0.14, 0.42), refTex.rgb, 0.55);
          float refStrength = refTex.a * 0.78 * (1.0 - smoothstep(0.82, 1.0, refV));
          waterCol = mix(waterCol, shadowTint, refStrength);
        }

        float moonDistX = abs(vWorldPos.x - 3.0);
        float moonBand = exp(-moonDistX * moonDistX * 0.05);
        float moonGlint = pow(0.5 + 0.5 * sin(vWorldPos.z * 3.8 - uTime * 3.0 + sin(vWorldPos.x * 1.4) * 2.0), 6.0);
        waterCol += uMoonColor * moonBand * (0.04 + 0.16 * moonGlint) * smoothstep(0.05, 0.55, depthFactor);

        float shoreLine1 = exp(-pow((depthFactor - 0.026 - sin(uTime * 1.15 + vWorldPos.x * 0.1) * 0.01) * 52.0, 2.0));
        float shoreLine2 = exp(-pow((depthFactor - 0.088 - sin(uTime * 1.15 - 1.5 + vWorldPos.x * 0.12) * 0.012) * 44.0, 2.0));
        float foam = clamp(shoreLine1 * 0.72 + shoreLine2 * 0.28, 0.0, 0.85);
        waterCol = mix(waterCol, uFoamColor, foam);

        float alpha = mix(0.68, 0.92, smoothstep(0.03, 0.75, depthFactor));
        alpha = max(alpha, foam * 0.88);
        alpha *= smoothstep(0.0, 0.022, depthFactor);

        gl_FragColor = vec4(waterCol, alpha);
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(0, 0.11, -28.0);
  return { mesh, material: mat };
}

function createJuhuBeachSandTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  const sandGrad = ctx.createLinearGradient(0, 0, 0, 1024);
  sandGrad.addColorStop(0.0, '#6a70a6');
  sandGrad.addColorStop(0.18, '#8d92b6');
  sandGrad.addColorStop(0.32, '#a2a5b9');
  sandGrad.addColorStop(0.68, '#9094a8');
  sandGrad.addColorStop(1.0, '#767a8e');
  ctx.fillStyle = sandGrad;
  ctx.fillRect(0, 0, 1024, 1024);

  const drawTidalPool = (cx, cy, rx, ry) => {
    ctx.fillStyle = 'rgba(112, 118, 182, 0.34)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx + 34, ry + 24, 0, 0, Math.PI * 2);
    ctx.fill();

    const pGrad = ctx.createLinearGradient(0, cy - ry, 0, cy + ry);
    pGrad.addColorStop(0.0, '#5057b4');
    pGrad.addColorStop(0.55, '#5e65c4');
    pGrad.addColorStop(1.0, '#7077d2');
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  };

  drawTidalPool(365, 210, 165, 92);
  drawTidalPool(965, 225, 145, 72);

  for (let i = 0; i < 6500; i++) {
    ctx.fillStyle =
      Math.random() > 0.5 ? 'rgba(255,255,255,0.032)' : 'rgba(20,22,42,0.042)';
    ctx.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createVintageSilhouetteLantern() {
  const lantern = new THREE.Group();
  lantern.userData.isLantern = true;

  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x16121e,
    roughness: 0.45,
    metalness: 0.6,
  });

  const basePts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.13, 0.0),
    new THREE.Vector2(0.125, 0.025),
    new THREE.Vector2(0.095, 0.048),
    new THREE.Vector2(0.108, 0.068),
    new THREE.Vector2(0.088, 0.08),
  ];
  lantern.add(new THREE.Mesh(new THREE.LatheGeometry(basePts, 16), ironMat));

  const glassPts = [
    new THREE.Vector2(0.085, 0.078),
    new THREE.Vector2(0.108, 0.145),
    new THREE.Vector2(0.11, 0.225),
    new THREE.Vector2(0.092, 0.285),
  ];
  lantern.add(
    new THREE.Mesh(
      new THREE.LatheGeometry(glassPts, 16),
      new THREE.MeshBasicMaterial({
        color: 0xfff8d2,
        transparent: true,
        opacity: 0.96,
      })
    )
  );

  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.032, 0.085, 10),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  flame.position.y = 0.18;
  lantern.add(flame);

  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(ang) * 0.09, 0.078, Math.sin(ang) * 0.09),
      new THREE.Vector3(Math.cos(ang) * 0.115, 0.18, Math.sin(ang) * 0.115),
      new THREE.Vector3(Math.cos(ang) * 0.098, 0.285, Math.sin(ang) * 0.098),
    ]);
    lantern.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.008, 6, false), ironMat));
  }

  const hoodPts = [
    new THREE.Vector2(0.132, 0.28),
    new THREE.Vector2(0.12, 0.305),
    new THREE.Vector2(0.092, 0.332),
    new THREE.Vector2(0.06, 0.368),
    new THREE.Vector2(0.028, 0.395),
    new THREE.Vector2(0.015, 0.418),
    new THREE.Vector2(0.0, 0.435),
  ];
  lantern.add(new THREE.Mesh(new THREE.LatheGeometry(hoodPts, 16), ironMat));

  const topRing = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.008, 8, 16), ironMat);
  topRing.position.y = 0.458;
  lantern.add(topRing);

  const haloCanvas = document.createElement('canvas');
  haloCanvas.width = 128;
  haloCanvas.height = 128;
  const hCtx = haloCanvas.getContext('2d');
  const hGrad = hCtx.createRadialGradient(64, 64, 4, 64, 64, 62);
  hGrad.addColorStop(0.0, 'rgba(255, 254, 224, 0.92)');
  hGrad.addColorStop(0.32, 'rgba(255, 232, 148, 0.52)');
  hGrad.addColorStop(0.68, 'rgba(255, 198, 92, 0.16)');
  hGrad.addColorStop(1.0, 'rgba(255, 186, 74, 0.0)');
  hCtx.fillStyle = hGrad;
  hCtx.fillRect(0, 0, 128, 128);

  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(haloCanvas),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  halo.scale.set(1.05, 1.05, 1);
  halo.position.y = 0.2;
  lantern.add(halo);

  const light = new THREE.PointLight(0xffdc85, 4.2, 5.2, 1.75);
  light.position.set(0, 0.3, 0.08);
  lantern.add(light);

  return { group: lantern, light, flame };
}

function addSeatedCrossedLegs(
  parent,
  { legMat, footMat, spreadX = 0.29, radius = 0.085, length = 0.24, yPos = 0.085, zOffset = -0.02 }
) {
  [-1, 1].forEach((side) => {
    const thigh = new THREE.Mesh(
      new THREE.CapsuleGeometry(radius, length, 8, 12),
      legMat
    );
    thigh.rotation.z = Math.PI / 2;
    thigh.rotation.y = side * 0.42;
    thigh.scale.set(1.0, 0.88, 1.08);
    thigh.position.set(side * spreadX, yPos, zOffset);
    parent.add(thigh);

    const foot = new THREE.Mesh(
      new THREE.CapsuleGeometry(radius * 0.72, length * 0.55, 6, 10),
      footMat
    );
    foot.rotation.z = Math.PI / 2;
    foot.rotation.y = -side * 0.55;
    foot.scale.set(1.0, 0.75, 1.0);
    foot.position.set(side * (spreadX * 0.88), yPos * 0.76, zOffset + 0.085);
    parent.add(foot);
  });
}

function createSittingFamily() {
  const family = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xa66b46,
    roughness: 0.78,
    flatShading: true,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x0b0f18,
    roughness: 0.88,
    flatShading: true,
  });
  const fatherBlueMat = new THREE.MeshStandardMaterial({
    color: 0x1d4294,
    roughness: 0.68,
    flatShading: true,
  });
  const fatherBlueHighlightMat = new THREE.MeshStandardMaterial({
    color: 0x2c59b8,
    roughness: 0.65,
    flatShading: true,
  });
  const fatherBlueDarkMat = new THREE.MeshStandardMaterial({
    color: 0x142e6c,
    roughness: 0.74,
    flatShading: true,
  });
  const fatherPantsMat = new THREE.MeshStandardMaterial({
    color: 0x0e1836,
    roughness: 0.84,
    flatShading: true,
  });
  const motherGoldMat = new THREE.MeshStandardMaterial({
    map: createMustardDottedTexture(),
    roughness: 0.68,
  });
  const motherSalwarMat = new THREE.MeshStandardMaterial({
    color: 0x3b1528,
    roughness: 0.8,
    flatShading: true,
  });
  const braidTieMat = new THREE.MeshStandardMaterial({
    color: 0xd92b6c,
    roughness: 0.45,
  });
  const daughterPurpleMat = new THREE.MeshStandardMaterial({
    color: 0x7e4c96,
    roughness: 0.62,
    flatShading: true,
  });
  const daughterLeggingsMat = new THREE.MeshStandardMaterial({
    color: 0x422159,
    roughness: 0.78,
    flatShading: true,
  });
  const daughterTrimMat = new THREE.MeshStandardMaterial({
    color: 0xe6d6f2,
    roughness: 0.55,
  });
  const pinkBandMat = new THREE.MeshStandardMaterial({
    color: 0xd95b7a,
    roughness: 0.5,
  });

  // A) FATHER
  const father = new THREE.Group();
  addSeatedCrossedLegs(father, {
    legMat: fatherPantsMat,
    footMat: skinMat,
    spreadX: 0.3,
    radius: 0.088,
    length: 0.25,
    yPos: 0.088,
    zOffset: -0.02,
  });

  const fBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.3, 0.36, 14),
    fatherBlueDarkMat
  );
  fBase.position.y = 0.2;
  father.add(fBase);

  const fTorso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.265, 0.62, 14),
    fatherBlueMat
  );
  fTorso.position.y = 0.6;
  father.add(fTorso);

  const fCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.23, 0.08, 12),
    fatherBlueHighlightMat
  );
  fCollar.position.y = 0.93;
  father.add(fCollar);

  [-1, 1].forEach((side) => {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), fatherBlueMat);
    sh.position.set(side * 0.24, 0.88, 0);
    const arm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.056, 0.42, 10),
      fatherBlueMat
    );
    arm.position.set(side * 0.295, 0.67, 0.02);
    arm.rotation.z = side * 0.19;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), skinMat);
    hand.position.set(side * 0.335, 0.47, 0.03);
    father.add(sh, arm, hand);
  });

  const fHead = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12), skinMat);
  fHead.scale.set(1.06, 0.95, 0.96);
  fHead.position.set(0, 1.37, 0);
  father.add(fHead);

  const fHair = new THREE.Mesh(
    new THREE.SphereGeometry(0.456, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.64),
    hairMat
  );
  fHair.scale.set(1.07, 1.02, 1.03);
  fHair.position.set(0, 1.39, 0.01);
  father.add(fHair);

  [-0.46, 0.46].forEach((sx) => {
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.082, 0.14, 5), hairMat);
    tuft.rotation.z = sx < 0 ? 1.08 : -1.08;
    tuft.position.set(sx, 1.28, 0.0);
    father.add(tuft);
  });

  const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.052, 0.24, 10),
    new THREE.MeshStandardMaterial({ color: 0x6e241f, roughness: 0.65 })
  );
  cup.position.set(-0.44, 0.12, -0.32);
  father.add(cup);

  father.position.set(-0.88, 0, 0.04);
  family.add(father);

  // B) MOTHER
  const mother = new THREE.Group();
  addSeatedCrossedLegs(mother, {
    legMat: motherSalwarMat,
    footMat: skinMat,
    spreadX: 0.28,
    radius: 0.08,
    length: 0.23,
    yPos: 0.082,
    zOffset: -0.02,
  });

  const mBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.23, 0.295, 0.36, 14),
    motherGoldMat
  );
  mBase.position.y = 0.2;
  mother.add(mBase);

  const mTorso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21, 0.245, 0.56, 14),
    motherGoldMat
  );
  mTorso.position.y = 0.56;
  mother.add(mTorso);

  [-1, 1].forEach((side) => {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), motherGoldMat);
    sh.position.set(side * 0.22, 0.82, 0);
    const arm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.05, 0.38, 10),
      motherGoldMat
    );
    arm.position.set(side * 0.265, 0.62, 0.02);
    arm.rotation.z = side * 0.18;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), skinMat);
    hand.position.set(side * 0.305, 0.44, 0.03);
    mother.add(sh, arm, hand);
  });

  const mHead = new THREE.Mesh(new THREE.SphereGeometry(0.385, 14, 12), skinMat);
  mHead.scale.set(1.04, 0.95, 0.96);
  mHead.position.set(0, 1.25, 0);
  mother.add(mHead);

  const mHair = new THREE.Mesh(
    new THREE.SphereGeometry(0.418, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.72),
    hairMat
  );
  mHair.scale.set(1.05, 1.02, 1.03);
  mHair.position.set(0, 1.27, 0.015);
  mother.add(mHair);

  const braidCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.94, 0.23),
    new THREE.Vector3(0, 0.64, 0.25),
    new THREE.Vector3(0, 0.34, 0.28),
    new THREE.Vector3(0, 0.05, 0.32),
  ]);
  mother.add(new THREE.Mesh(new THREE.TubeGeometry(braidCurve, 18, 0.042, 8, false), hairMat));

  for (let b = 0; b < 9; b++) {
    const t = b / 8;
    const pt = braidCurve.getPoint(t);
    const r = 0.052 * (1 - t * 0.45);
    const plait = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 8), hairMat);
    plait.scale.set(1.1, 0.78, 0.75);
    plait.position.copy(pt);
    mother.add(plait);
  }
  const endTie = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), braidTieMat);
  endTie.position.set(0, 0.038, 0.325);
  mother.add(endTie);

  mother.position.set(0.05, 0, 0.06);
  family.add(mother);

  // C) DAUGHTER
  const daughter = new THREE.Group();
  addSeatedCrossedLegs(daughter, {
    legMat: daughterLeggingsMat,
    footMat: skinMat,
    spreadX: 0.235,
    radius: 0.056,
    length: 0.16,
    yPos: 0.058,
    zOffset: -0.01,
  });

  const dSkirt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.29, 0.36, 16),
    daughterPurpleMat
  );
  dSkirt.position.y = 0.21;
  daughter.add(dSkirt);

  const dHem = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.014, 6, 18), daughterTrimMat);
  dHem.rotation.x = Math.PI / 2;
  dHem.position.y = 0.04;
  daughter.add(dHem);

  const dBodice = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.135, 0.22, 14),
    daughterPurpleMat
  );
  dBodice.position.y = 0.49;
  daughter.add(dBodice);

  const dCollar = new THREE.Mesh(
    new THREE.TorusGeometry(0.115, 0.022, 6, 14),
    daughterTrimMat
  );
  dCollar.rotation.x = Math.PI / 2;
  dCollar.position.y = 0.6;
  daughter.add(dCollar);

  const lArm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.034, 0.3, 10),
    daughterPurpleMat
  );
  lArm.position.set(-0.21, 0.65, 0.02);
  lArm.rotation.z = -0.82;
  const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), skinMat);
  lHand.position.set(-0.33, 0.76, 0.02);
  daughter.add(lArm, lHand);

  const rArm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.038, 0.032, 0.25, 10),
    daughterPurpleMat
  );
  rArm.position.set(0.16, 0.44, 0.02);
  rArm.rotation.z = 0.32;
  const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), skinMat);
  rHand.position.set(0.2, 0.32, 0.03);
  daughter.add(rArm, rHand);

  const dHead = new THREE.Mesh(new THREE.SphereGeometry(0.245, 14, 12), skinMat);
  dHead.scale.set(1.04, 0.95, 0.96);
  dHead.position.set(0, 0.83, 0);
  daughter.add(dHead);

  const dHair = new THREE.Mesh(
    new THREE.SphereGeometry(0.27, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.74),
    hairMat
  );
  dHair.scale.set(1.04, 1.02, 1.02);
  dHair.position.set(0, 0.85, 0.012);
  daughter.add(dHair);

  [-1, 1].forEach((side) => {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.013, 6, 12), pinkBandMat);
    band.position.set(side * 0.265, 0.84, 0.025);
    band.rotation.y = Math.PI / 2;

    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.2, 8), hairMat);
    tail.position.set(side * 0.355, 0.8, 0.025);
    tail.rotation.z = side * 1.18;
    daughter.add(band, tail);
  });

  daughter.position.set(0.84, 0, 0.14);
  family.add(daughter);

  [father, mother, daughter].forEach((person) => {
    person.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  });

  const lantern = createVintageSilhouetteLantern();
  lantern.group.position.set(1.24, 0, -0.34);
  lantern.group.scale.setScalar(0.95);
  family.add(lantern.group);

  return { group: family, lantern };
}

function createCamelFurTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#b57b45');
  grad.addColorStop(0.55, '#a06837');
  grad.addColorStop(1.0, '#855228');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 6000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const len = 4 + Math.random() * 10;
    ctx.strokeStyle =
      Math.random() > 0.45 ? 'rgba(235, 188, 128, 0.14)' : 'rgba(68, 38, 14, 0.14)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 4, y + len);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createTaperedOrganicTube(curve, segments, radialSegments, radiusFn) {
  const frames = curve.computeFrenetFrames(segments, false);
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const P = curve.getPointAt(u);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const [rx, ry] = radiusFn(u);

    for (let j = 0; j <= radialSegments; j++) {
      const v = j / radialSegments;
      const theta = v * Math.PI * 2;
      const sin = Math.sin(theta);
      const cos = -Math.cos(theta);

      const nx = cos * N.x * rx + sin * B.x * ry;
      const ny = cos * N.y * rx + sin * B.y * ry;
      const nz = cos * N.z * rx + sin * B.z * ry;

      positions.push(P.x + nx, P.y + ny, P.z + nz);
      const len = Math.hypot(nx, ny, nz) || 1;
      normals.push(nx / len, ny / len, nz / len);
      uvs.push(u, v);
    }
  }

  const stride = radialSegments + 1;
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

function createRealisticColorfulCamel() {
  const camel = new THREE.Group();

  const furTex = createCamelFurTexture();
  const coatMat = new THREE.MeshStandardMaterial({
    map: furTex,
    roughness: 0.82,
    metalness: 0.02,
  });
  const darkFurMat = new THREE.MeshStandardMaterial({
    color: 0x6b411e,
    roughness: 0.9,
  });
  const hoofMat = new THREE.MeshStandardMaterial({
    color: 0x3a2618,
    roughness: 0.85,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x0e0a08,
    roughness: 0.12,
    metalness: 0.25,
  });

  const ribcage = new THREE.Mesh(new THREE.SphereGeometry(0.72, 24, 20), coatMat);
  ribcage.scale.set(1.38, 0.84, 0.72);
  ribcage.position.set(0.02, 1.88, 0);
  camel.add(ribcage);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.56, 20, 16), coatMat);
  chest.scale.set(1.05, 0.94, 0.76);
  chest.position.set(0.68, 1.86, 0);
  camel.add(chest);

  const rump = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 16), coatMat);
  rump.scale.set(1.12, 0.88, 0.74);
  rump.position.set(-0.68, 1.9, 0);
  camel.add(rump);

  const hump = new THREE.Mesh(new THREE.SphereGeometry(0.64, 24, 20), coatMat);
  hump.scale.set(1.18, 1.05, 0.68);
  hump.position.set(-0.08, 2.38, 0);
  camel.add(hump);

  const maneCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.95, 1.56, 0),
    new THREE.Vector3(1.26, 1.62, 0),
    new THREE.Vector3(1.42, 2.02, 0),
  ]);
  const mane = new THREE.Mesh(
    createTaperedOrganicTube(maneCurve, 14, 8, (u) => [0.14 * (1 - u * 0.45), 0.1]),
    darkFurMat
  );
  camel.add(mane);

  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.74, 1.92, 0),
    new THREE.Vector3(1.16, 1.68, 0),
    new THREE.Vector3(1.42, 1.98, 0),
    new THREE.Vector3(1.52, 2.66, 0),
    new THREE.Vector3(1.66, 3.06, 0),
  ]);
  const neckMesh = new THREE.Mesh(
    createTaperedOrganicTube(neckCurve, 28, 14, (u) => [
      0.31 * (1 - u * 0.52),
      0.25 * (1 - u * 0.48),
    ]),
    coatMat
  );
  camel.add(neckMesh);

  const headGroup = new THREE.Group();
  headGroup.position.set(1.68, 3.08, 0);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 16), coatMat);
  cranium.scale.set(1.15, 0.92, 0.85);
  headGroup.add(cranium);

  const muzzle = new THREE.Mesh(new THREE.CapsuleGeometry(0.135, 0.34, 10, 14), coatMat);
  muzzle.rotation.z = Math.PI / 2 + 0.14;
  muzzle.scale.set(0.88, 1.0, 0.82);
  muzzle.position.set(0.32, -0.05, 0);
  headGroup.add(muzzle);

  const jaw = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.26, 8, 10), coatMat);
  jaw.rotation.z = Math.PI / 2 + 0.08;
  jaw.position.set(0.27, -0.14, 0);
  headGroup.add(jaw);

  [-1, 1].forEach((side) => {
    const brow = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), coatMat);
    brow.scale.set(1.3, 0.6, 0.8);
    brow.position.set(0.11, 0.085, side * 0.15);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), eyeMat);
    eye.position.set(0.12, 0.045, side * 0.16);

    const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), hoofMat);
    nostril.scale.set(1.4, 0.6, 0.6);
    nostril.position.set(0.49, -0.04, side * 0.07);

    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), coatMat);
    ear.scale.set(0.75, 1.35, 0.55);
    ear.position.set(-0.08, 0.19, side * 0.14);
    ear.rotation.z = 0.25;

    headGroup.add(brow, eye, nostril, ear);
  });

  const bridleRed = new THREE.MeshStandardMaterial({ color: 0xe61c5d, roughness: 0.5 });
  const bridleGold = new THREE.MeshStandardMaterial({
    color: 0xffd54f,
    roughness: 0.35,
    metalness: 0.55,
  });
  const noseStrap = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.018, 8, 16), bridleRed);
  noseStrap.rotation.y = Math.PI / 2;
  noseStrap.position.set(0.36, -0.06, 0);
  const headStrap = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.016, 8, 16), bridleGold);
  headStrap.rotation.y = Math.PI / 2;
  headStrap.position.set(0.04, 0.01, 0);
  const cheekStrap = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.025, 0.28), bridleRed);
  cheekStrap.position.set(0.2, -0.03, 0);
  headGroup.add(noseStrap, headStrap, cheekStrap);

  camel.add(headGroup);

  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.12, 1.88, 0),
    new THREE.Vector3(-1.26, 1.56, 0),
    new THREE.Vector3(-1.3, 1.14, 0),
  ]);
  const tail = new THREE.Mesh(
    createTaperedOrganicTube(tailCurve, 12, 8, (u) => [
      0.045 * (1 - u * 0.4),
      0.045 * (1 - u * 0.4),
    ]),
    coatMat
  );
  const tailTuft = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), darkFurMat);
  tailTuft.scale.set(0.85, 1.6, 0.85);
  tailTuft.position.set(-1.3, 1.06, 0);
  camel.add(tail, tailTuft);

  const legSpecs = [
    [-0.78, 1.72, 0.24, -0.94, 0.94, -0.84, true],
    [-0.64, 1.72, -0.24, -0.8, 0.94, -0.7, true],
    [0.64, 1.66, 0.24, 0.66, 0.9, 0.64, false],
    [0.78, 1.66, -0.24, 0.82, 0.9, 0.8, false],
  ];
  const ankletColors = [0xff4081, 0xffd740, 0x00e5ff, 0xff6e40];

  legSpecs.forEach(([hx, hy, lz, kx, ky, fx, isBack], idx) => {
    const thigh = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), coatMat);
    thigh.scale.set(0.95, 1.45, 0.78);
    thigh.position.set(hx, hy - 0.14, lz * 0.9);
    camel.add(thigh);

    const legCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(hx, hy, lz),
      new THREE.Vector3(isBack ? hx - 0.08 : hx + 0.02, (hy + ky) * 0.5, lz),
      new THREE.Vector3(kx, ky, lz),
      new THREE.Vector3(fx, 0.14, lz),
    ]);
    const legMesh = new THREE.Mesh(
      createTaperedOrganicTube(legCurve, 18, 10, (u) => {
        const r = u < 0.45 ? 0.125 - u * 0.11 : 0.075 - (u - 0.45) * 0.032;
        return [r, r * 0.92];
      }),
      coatMat
    );
    camel.add(legMesh);

    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.084, 10, 8), coatMat);
    knee.position.set(kx, ky, lz);
    camel.add(knee);

    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.118, 0.11, 12), hoofMat);
    foot.scale.set(1.22, 1, 0.95);
    foot.position.set(fx + 0.035, 0.055, lz);
    camel.add(foot);

    const anklet = new THREE.Mesh(
      new THREE.TorusGeometry(0.068, 0.018, 6, 12),
      new THREE.MeshBasicMaterial({ color: ankletColors[idx % ankletColors.length] })
    );
    anklet.rotation.x = Math.PI / 2;
    anklet.position.set(fx, 0.24, lz);
    camel.add(anklet);
  });

  // Draped Saddle Blanket strictly OVER hump & flanks (Zero clipping!)
  const saddleCanvas = document.createElement('canvas');
  saddleCanvas.width = 512;
  saddleCanvas.height = 256;
  const sCtx = saddleCanvas.getContext('2d');

  const bands = [
    '#e91e63',
    '#ffca28',
    '#1565c0',
    '#00bfa5',
    '#ff5722',
    '#ffca28',
    '#8e24aa',
  ];
  const bw = 512 / bands.length;
  bands.forEach((col, i) => {
    sCtx.fillStyle = col;
    sCtx.fillRect(i * bw, 0, bw + 1, 256);
  });

  sCtx.strokeStyle = '#fff5c0';
  sCtx.lineWidth = 4;
  for (let y = 38; y < 224; y += 44) {
    for (let x = 24; x < 512; x += 48) {
      sCtx.beginPath();
      sCtx.moveTo(x, y - 13);
      sCtx.lineTo(x + 13, y);
      sCtx.lineTo(x, y + 13);
      sCtx.lineTo(x - 13, y);
      sCtx.closePath();
      sCtx.stroke();
      sCtx.fillStyle = '#ffffff';
      sCtx.beginPath();
      sCtx.arc(x, y, 3.6, 0, Math.PI * 2);
      sCtx.fill();
    }
  }
  sCtx.fillStyle = '#ffd54f';
  sCtx.fillRect(0, 0, 512, 18);
  sCtx.fillRect(0, 238, 512, 18);

  const saddleTex = new THREE.CanvasTexture(saddleCanvas);
  saddleTex.colorSpace = THREE.SRGBColorSpace;
  const saddleMat = new THREE.MeshStandardMaterial({
    map: saddleTex,
    roughness: 0.62,
    side: THREE.DoubleSide,
  });

  const bodyEllipsoids = [
    { cx: 0.02, cy: 1.88, cz: 0, rx: 0.72 * 1.38, ry: 0.72 * 0.84, rz: 0.72 * 0.72 },
    { cx: 0.68, cy: 1.86, cz: 0, rx: 0.56 * 1.05, ry: 0.56 * 0.94, rz: 0.56 * 0.76 },
    { cx: -0.68, cy: 1.9, cz: 0, rx: 0.55 * 1.12, ry: 0.55 * 0.88, rz: 0.55 * 0.74 },
    { cx: -0.08, cy: 2.38, cz: 0, rx: 0.64 * 1.18, ry: 0.64 * 1.05, rz: 0.64 * 0.68 },
  ];

  const smax = (a, b, k = 0.09) => {
    const h = Math.max(k - Math.abs(a - b), 0) / k;
    return Math.max(a, b) + h * h * k * 0.25;
  };

  const rayEllipsoidT = (x, oy, dy, dz, e) => {
    const dx = (x - e.cx) / e.rx;
    if (dx * dx >= 0.999) return 0;
    const py = (oy - e.cy) / e.ry;
    const dye = dy / e.ry;
    const dze = dz / e.rz;
    const A = dye * dye + dze * dze;
    const B = 2 * py * dye;
    const C = dx * dx + py * py - 1;
    const disc = B * B - 4 * A * C;
    if (disc < 0) return 0;
    const t = (-B + Math.sqrt(disc)) / (2 * A);
    return t > 0 ? t : 0;
  };

  const sampleBlanketPoint = (u, v) => {
    const x = -0.74 + u * 1.3;
    const maxAngle = 1.9;
    const a = (v - 0.5) * 2 * maxAngle;
    const oy = 1.88;
    const dy = Math.cos(a);
    const dz = Math.sin(a);

    let tMax = 0;
    for (let i = 0; i < bodyEllipsoids.length; i++) {
      const t = rayEllipsoidT(x, oy, dy, dz, bodyEllipsoids[i]);
      tMax = i === 0 ? t : smax(tMax, t, 0.09);
    }

    const tOut = tMax + 0.055;
    return new THREE.Vector3(x, oy + dy * tOut, dz * tOut);
  };

  const uSegs = 32;
  const vSegs = 32;
  const bPos = [];
  const bUv = [];
  const bIdx = [];

  for (let i = 0; i <= uSegs; i++) {
    const u = i / uSegs;
    for (let j = 0; j <= vSegs; j++) {
      const v = j / vSegs;
      const p = sampleBlanketPoint(u, v);
      bPos.push(p.x, p.y, p.z);
      bUv.push(u, v);
    }
  }

  const bStride = vSegs + 1;
  for (let i = 0; i < uSegs; i++) {
    for (let j = 0; j < vSegs; j++) {
      const a = i * bStride + j;
      const b = (i + 1) * bStride + j;
      const c = (i + 1) * bStride + (j + 1);
      const d = i * bStride + (j + 1);
      bIdx.push(a, d, b, b, d, c);
    }
  }

  const blanketGeo = new THREE.BufferGeometry();
  blanketGeo.setAttribute('position', new THREE.Float32BufferAttribute(bPos, 3));
  blanketGeo.setAttribute('uv', new THREE.Float32BufferAttribute(bUv, 2));
  blanketGeo.setIndex(bIdx);
  blanketGeo.computeVertexNormals();

  camel.add(new THREE.Mesh(blanketGeo, saddleMat));

  const pomColors = [0xff4081, 0xffd740, 0x00e5ff, 0x69f0ae, 0xff6e40, 0xe040fb, 0xffeb3b];
  const pomGeo = new THREE.SphereGeometry(0.054, 8, 8);
  for (let i = 0; i < 9; i++) {
    const u = 0.04 + (i / 8) * 0.92;
    const hemPt = sampleBlanketPoint(u, 1.0);
    const pom = new THREE.Mesh(
      pomGeo,
      new THREE.MeshBasicMaterial({ color: pomColors[i % pomColors.length] })
    );
    pom.position.set(hemPt.x, hemPt.y - 0.045, hemPt.z + 0.008);
    camel.add(pom);
  }

  for (let c = 0; c < 6; c++) {
    const t = c / 5;
    const bead = new THREE.Mesh(
      new THREE.SphereGeometry(0.052, 8, 8),
      new THREE.MeshBasicMaterial({ color: pomColors[(c + 2) % pomColors.length] })
    );
    bead.position.set(0.88 + t * 0.42, 1.88 - Math.sin(t * Math.PI) * 0.24, 0.32);
    camel.add(bead);
  }

  camel.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  return camel;
}

export function createBeachScene() {
  const root = new THREE.Group();

  const sand = new THREE.Mesh(
    new THREE.PlaneGeometry(54, 48),
    new THREE.MeshStandardMaterial({
      map: createJuhuBeachSandTexture(),
      roughness: 0.9,
      metalness: 0.04,
    })
  );
  sand.rotation.x = -Math.PI / 2;
  sand.position.set(0, 0.06, -5.0);
  sand.receiveShadow = true;
  root.add(sand);

  const sideSandMat = new THREE.MeshStandardMaterial({ color: 0x8b8fa6, roughness: 0.94 });
  [-48, 48].forEach((sx) => {
    const apron = new THREE.Mesh(new THREE.PlaneGeometry(44, 48), sideSandMat);
    apron.rotation.x = -Math.PI / 2;
    apron.position.set(sx, 0.055, -5.0);
    apron.receiveShadow = true;
    root.add(apron);
  });

  const { buildingTex, reflectionTex } = createRealisticLeftSkylinePair();

  const waveOcean = createRealisticWaveOcean(reflectionTex);
  root.add(waveOcean.mesh);

  const skylineBuildings = new THREE.Mesh(
    new THREE.PlaneGeometry(50.2, 4.55),
    new THREE.MeshBasicMaterial({
      map: buildingTex,
      transparent: true,
      depthWrite: false,
    })
  );
  skylineBuildings.position.set(-30.9, 2.38, -46.8);
  root.add(skylineBuildings);

  const surfWave = new THREE.Mesh(
    new THREE.PlaneGeometry(180, 1.6),
    new THREE.MeshBasicMaterial({
      color: 0x7b82d6,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    })
  );
  surfWave.rotation.x = -Math.PI / 2;
  surfWave.position.set(0, 0.09, -9.2);
  root.add(surfWave);

  const surfCrest = new THREE.Mesh(
    new THREE.PlaneGeometry(180, 0.16),
    new THREE.MeshBasicMaterial({
      color: 0xe6ecff,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    })
  );
  surfCrest.rotation.x = -Math.PI / 2;
  surfCrest.position.set(0, 0.098, -8.45);
  root.add(surfCrest);

  const matMesh = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.04, 2.65),
    new THREE.MeshStandardMaterial({
      map: createJuhuMatTexture(),
      roughness: 0.88,
    })
  );
  matMesh.position.set(0.0, 0.085, 2.5);
  matMesh.castShadow = true;
  matMesh.receiveShadow = true;
  root.add(matMesh);

  const family = createSittingFamily();
  family.group.scale.setScalar(0.93);
  family.group.position.set(0.0, 0.108, 3.12);
  root.add(family.group);

  const camel = createRealisticColorfulCamel();
  camel.scale.setScalar(0.95);
  camel.position.set(3.25, 0.06, -3.55);
  root.add(camel);

  const moonShadowLight = new THREE.SpotLight(0xfff3d4, 2.1, 52, Math.PI / 3.8, 0.45, 0);
  moonShadowLight.position.set(3.6, 11.2, -7.8);
  moonShadowLight.target.position.set(0.6, 0.0, 1.3);
  moonShadowLight.castShadow = true;
  moonShadowLight.shadow.mapSize.set(2048, 2048);
  moonShadowLight.shadow.camera.near = 2;
  moonShadowLight.shadow.camera.far = 36;
  moonShadowLight.shadow.bias = -0.0004;
  moonShadowLight.shadow.normalBias = 0.02;
  moonShadowLight.shadow.radius = 2.8;
  root.add(moonShadowLight, moonShadowLight.target);

  return {
    group: root,
    useCustomShadowLight: true,
    hemiIntensity: 0.92,
    dirLightIntensity: 0.42,
    skyTopColor: new THREE.Color(0x433275),
    skyBottomColor: new THREE.Color(0x765aab),
    cameraPos: new THREE.Vector3(0.0, 2.25, 10.8),
    cameraLookAt: new THREE.Vector3(0.0, 2.95, -8.0),
    moonBaseX: 3.0,
    moonStartY: 11.4,
    moonEndY: -1.6,
    moonZ: -32.0,
    fireworkZ: -16.5,
    update(time) {
      waveOcean.material.uniforms.uTime.value = time;

      const tide = Math.sin(time * 0.85);
      waveOcean.mesh.position.y = 0.11 + tide * 0.025;

      surfWave.position.z = -9.15 + tide * 0.95;
      surfWave.material.opacity = 0.2 + (tide * 0.5 + 0.5) * 0.18;

      surfCrest.position.z = -8.4 + tide * 0.95 + Math.sin(time * 1.9) * 0.12;
      surfCrest.material.opacity = 0.45 + (tide * 0.5 + 0.5) * 0.35;

      family.lantern.light.intensity = 4.1 + Math.sin(time * 7.8) * 0.32;
      const fScale = 0.94 + Math.sin(time * 14.0) * 0.09;
      family.lantern.flame.scale.set(fScale, 0.9 + Math.cos(time * 11.0) * 0.14, fScale);
    },
  };
}

// =====================================================
// SCENE 3: OUR WINDOW
// Exact 50% Buildings / 50% Sky, Soft Bedroom Ujala,
// Non-Clipping Swaying Curtains + Realistic Fenestrated Monstera Plant,
// Exact Book Shelf & Colorful Vintage Floor Lamp!
// =====================================================

// 1) Crisp 10×3 Wrought-Iron Window Grill
function createWindowGrillTexture() {
  const W = 2048;
  const H = 1408;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, W, H);

  const cols = 10;
  const rows = 3;
  const cellW = W / cols;
  const cellH = H / rows;

  const strokeDual = (drawFn, widthCore, widthHi) => {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.strokeStyle = '#1e1c36';
    ctx.lineWidth = widthCore;
    drawFn();
    ctx.stroke();

    ctx.strokeStyle = '#68628a';
    ctx.lineWidth = widthHi;
    drawFn();
    ctx.stroke();
  };

  strokeDual(() => {
    ctx.beginPath();
    ctx.rect(7, 7, W - 14, H - 14);
  }, 15, 4.5);

  for (let c = 1; c < cols; c++) {
    const x = c * cellW;
    strokeDual(() => {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
    }, 12, 3.5);
  }

  for (let r = 1; r < rows; r++) {
    const y = r * cellH;
    strokeDual(() => {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
    }, 13, 3.8);
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x0 = c * cellW;
      const y0 = r * cellH;
      const cx = x0 + cellW * 0.5;
      const cy = y0 + cellH * 0.5;
      const halfDiag = cellW * 0.42;

      strokeDual(() => {
        ctx.beginPath();
        ctx.moveTo(cx, cy - halfDiag);
        ctx.lineTo(cx + halfDiag, cy);
        ctx.lineTo(cx, cy + halfDiag);
        ctx.lineTo(cx - halfDiag, cy);
        ctx.closePath();
      }, 9.5, 2.8);

      const sr = cellW * 0.135;
      const trX = x0 + cellW * 0.78;
      const trY = y0 + cellH * 0.14;
      strokeDual(() => {
        ctx.beginPath();
        ctx.arc(trX, trY, sr, -Math.PI * 0.15, Math.PI * 1.32, false);
      }, 8, 2.3);

      const blX = x0 + cellW * 0.22;
      const blY = y0 + cellH * 0.86;
      strokeDual(() => {
        ctx.beginPath();
        ctx.arc(blX, blY, sr, Math.PI * 0.85, Math.PI * 2.32, false);
      }, 8, 2.3);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// =====================================================
// 2) 100% REALISTIC MONSTERA DELICIOSA HOUSE PLANT
// Exact deep curved finger-lobe cutouts matching image_efcac5.png
// + Photographic deep tropical green shading, sunken veins & 3D bump relief!
// =====================================================
function createRealisticMonsteraLeafTextures(variant = 0) {
  const W = 768;
  const H = 960;

  let seed = 13901 + variant * 499;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = W;
  colorCanvas.height = H;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = W;
  bumpCanvas.height = H;
  const bCtx = bumpCanvas.getContext('2d');

  // Authentic living Monstera Deliciosa botanical green shades (never neon or plastic!)
  const palettes = [
    {
      baseTop: '#174d24',
      baseMid: '#236932',
      baseTip: '#2e7d3b',
      midrib: '#4a8540',
      vein: '#3d7a3a',
      crease: '#0d3016',
    },
    {
      baseTop: '#134220',
      baseMid: '#1d5c2c',
      baseTip: '#287035',
      midrib: '#43783b',
      vein: '#356b34',
      crease: '#0a2612',
    },
    {
      baseTop: '#1c5728',
      baseMid: '#297538',
      baseTip: '#378c43',
      midrib: '#569448',
      vein: '#478742',
      crease: '#103819',
    },
  ];
  const pal = palettes[variant % palettes.length];

  // Helper: Draw the heart-shaped Monstera leaf silhouette path
  const traceLeafOutline = (targetCtx) => {
    targetCtx.beginPath();
    // Pointed slightly acuminate apex at bottom
    targetCtx.moveTo(384, 926);
    targetCtx.bezierCurveTo(455, 892, 540, 820, 610, 710);
    targetCtx.bezierCurveTo(688, 588, 728, 438, 720, 294);
    targetCtx.bezierCurveTo(712, 148, 622, 42, 504, 42);
    targetCtx.bezierCurveTo(438, 42, 400, 92, 384, 152); // Deep heart cleft
    targetCtx.bezierCurveTo(368, 92, 330, 42, 264, 42);
    targetCtx.bezierCurveTo(146, 42, 56, 148, 48, 294);
    targetCtx.bezierCurveTo(40, 438, 80, 588, 158, 710);
    targetCtx.bezierCurveTo(228, 820, 313, 892, 384, 926);
    targetCtx.closePath();
  };

  // --- STEP 1: Base Organic Living Leaf Fill (Color + Bump) ---
  ctx.clearRect(0, 0, W, H);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, W, H);

  ctx.save();
  traceLeafOutline(ctx);
  const grad = ctx.createLinearGradient(110, 50, 660, 920);
  grad.addColorStop(0.0, pal.baseTop);
  grad.addColorStop(0.45, pal.baseMid);
  grad.addColorStop(0.82, pal.baseTip);
  grad.addColorStop(1.0, pal.baseMid);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.clip();

  // Natural organic mottled chlorophyll shading (removes any flat digital look!)
  for (let i = 0; i < 420; i++) {
    const cx = 40 + rand() * (W - 80);
    const cy = 40 + rand() * (H - 80);
    const r = 18 + rand() * 58;
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
    const bright = rand() > 0.48;
    g.addColorStop(0, bright ? 'rgba(98, 162, 68, 0.085)' : 'rgba(8, 32, 14, 0.095)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  // Subtle darker shading down the central midrib V-crease & heart sinus
  const centerShadow = ctx.createLinearGradient(320, 0, 448, 0);
  centerShadow.addColorStop(0.0, 'rgba(8, 28, 12, 0)');
  centerShadow.addColorStop(0.5, 'rgba(8, 28, 12, 0.28)');
  centerShadow.addColorStop(1.0, 'rgba(8, 28, 12, 0)');
  ctx.fillStyle = centerShadow;
  ctx.fillRect(320, 130, 128, 790);

  // Fine botanical micro-grain across leaf epidermis
  for (let i = 0; i < 2400; i++) {
    ctx.fillStyle =
      rand() > 0.5 ? 'rgba(130, 195, 95, 0.045)' : 'rgba(8, 28, 12, 0.05)';
    ctx.fillRect(rand() * W, rand() * H, 2, 3);
  }
  ctx.restore();

  // --- STEP 2: CARVE EXACT DEEP CURVED MONSTERA SPLITS (100% ALPHA CUTOUT!) ---
  // Notice: fillStyle MUST be solid opaque '#000000' for destination-out to erase 100%!
  const slitLayouts = [
    // Variant 0 (Hero broad leaf — matches top-right leaf in image_efcac5.png)
    {
      right: [
        { yIn: 140, yMid: 102, yOut: 122, xIn: 454, wIn: 10, wOut: 22 },
        { yIn: 222, yMid: 184, yOut: 238, xIn: 444, wIn: 13, wOut: 28 },
        { yIn: 322, yMid: 282, yOut: 368, xIn: 438, wIn: 15, wOut: 36 },
        { yIn: 442, yMid: 405, yOut: 520, xIn: 434, wIn: 17, wOut: 44 },
        { yIn: 576, yMid: 552, yOut: 678, xIn: 436, wIn: 16, wOut: 42 },
        { yIn: 716, yMid: 706, yOut: 806, xIn: 442, wIn: 13, wOut: 30 },
      ],
      left: [
        { yIn: 158, yMid: 118, yOut: 142, xIn: 314, wIn: 10, wOut: 22 },
        { yIn: 248, yMid: 210, yOut: 268, xIn: 322, wIn: 14, wOut: 30 },
        { yIn: 356, yMid: 316, yOut: 406, xIn: 330, wIn: 16, wOut: 38 },
        { yIn: 480, yMid: 444, yOut: 558, xIn: 332, wIn: 18, wOut: 46 },
        { yIn: 616, yMid: 594, yOut: 712, xIn: 334, wIn: 15, wOut: 38 },
        { yIn: 748, yMid: 740, yOut: 830, xIn: 342, wIn: 12, wOut: 26 },
      ],
      holes: [
        [330, 294, 15, 28, 0.25],
        [446, 384, 14, 24, -0.2],
      ],
    },
    // Variant 1 (Mid/Side sweeping leaf — deep rib splits)
    {
      right: [
        { yIn: 148, yMid: 112, yOut: 138, xIn: 452, wIn: 11, wOut: 24 },
        { yIn: 238, yMid: 202, yOut: 262, xIn: 440, wIn: 14, wOut: 32 },
        { yIn: 348, yMid: 310, yOut: 400, xIn: 436, wIn: 16, wOut: 38 },
        { yIn: 472, yMid: 440, yOut: 552, xIn: 438, wIn: 17, wOut: 42 },
        { yIn: 608, yMid: 586, yOut: 698, xIn: 440, wIn: 15, wOut: 36 },
        { yIn: 736, yMid: 726, yOut: 816, xIn: 444, wIn: 11, wOut: 25 },
      ],
      left: [
        { yIn: 136, yMid: 100, yOut: 120, xIn: 318, wIn: 10, wOut: 22 },
        { yIn: 224, yMid: 186, yOut: 242, xIn: 326, wIn: 14, wOut: 30 },
        { yIn: 332, yMid: 294, yOut: 382, xIn: 330, wIn: 17, wOut: 40 },
        { yIn: 454, yMid: 422, yOut: 534, xIn: 334, wIn: 17, wOut: 44 },
        { yIn: 590, yMid: 568, yOut: 686, xIn: 336, wIn: 15, wOut: 36 },
        { yIn: 726, yMid: 718, yOut: 810, xIn: 344, wIn: 11, wOut: 26 },
      ],
      holes: [[442, 286, 13, 24, -0.25]],
    },
    // Variant 2 (Lower foreground leaf — matches bottom-left leaf with oval hole near top!)
    {
      right: [
        { yIn: 156, yMid: 122, yOut: 148, xIn: 448, wIn: 11, wOut: 24 },
        { yIn: 254, yMid: 218, yOut: 282, xIn: 438, wIn: 15, wOut: 34 },
        { yIn: 372, yMid: 336, yOut: 428, xIn: 434, wIn: 17, wOut: 42 },
        { yIn: 504, yMid: 474, yOut: 584, xIn: 436, wIn: 17, wOut: 42 },
        { yIn: 642, yMid: 622, yOut: 730, xIn: 442, wIn: 15, wOut: 34 },
        { yIn: 760, yMid: 752, yOut: 836, xIn: 448, wIn: 11, wOut: 24 },
      ],
      left: [
        { yIn: 168, yMid: 132, yOut: 162, xIn: 318, wIn: 11, wOut: 24 },
        { yIn: 268, yMid: 232, yOut: 298, xIn: 326, wIn: 15, wOut: 34 },
        { yIn: 386, yMid: 350, yOut: 446, xIn: 332, wIn: 17, wOut: 42 },
        { yIn: 520, yMid: 492, yOut: 604, xIn: 334, wIn: 17, wOut: 42 },
        { yIn: 656, yMid: 638, yOut: 744, xIn: 338, wIn: 14, wOut: 34 },
      ],
      holes: [
        [334, 212, 16, 22, 0.3],
        [446, 434, 14, 24, -0.22],
      ],
    },
  ];

  const layout = slitLayouts[variant % slitLayouts.length];

  const traceCurvedSlitPath = (targetCtx, s, side) => {
    const xOut = side > 0 ? W + 24 : -24;
    const xMid = side > 0 ? (s.xIn + W) * 0.56 : s.xIn * 0.44;
    targetCtx.beginPath();
    // Upper curving edge of the fenestration split
    targetCtx.moveTo(xOut, s.yOut - s.wOut);
    targetCtx.quadraticCurveTo(xMid, s.yMid - s.wIn * 1.15, s.xIn, s.yIn - s.wIn);
    // Smooth rounded U-tip near midrib
    targetCtx.arc(s.xIn, s.yIn, s.wIn, -Math.PI * 0.5, Math.PI * 0.5, side > 0);
    // Lower curving edge sweeping downward out past leaf edge
    targetCtx.quadraticCurveTo(xMid, s.yMid + s.wIn * 1.25, xOut, s.yOut + s.wOut);
    targetCtx.closePath();
  };

  // Erase slits & oval fenestration holes cleanly to 0% alpha!
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = '#000000'; // Solid opaque black = 100% transparent erasure!

  layout.right.forEach((s) => {
    traceCurvedSlitPath(ctx, s, 1);
    ctx.fill();
  });
  layout.left.forEach((s) => {
    traceCurvedSlitPath(ctx, s, -1);
    ctx.fill();
  });
  layout.holes.forEach(([hx, hy, rx, ry, rot]) => {
    ctx.beginPath();
    ctx.ellipse(hx, hy, rx, ry, rot, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  // --- STEP 3: Realistic Botanical Veins, Midrib & Subtle Lobe Depth (`source-atop`) ---
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';

  // Draw realistic curving lateral veins down the middle of EACH green finger lobe!
  const drawLobeVein = (side, yStart, yMid, yEnd) => {
    const xEnd = side > 0 ? W - 28 : 28;
    const xMid = side > 0 ? 555 : 213;

    // Soft dark recessed vein groove on color map
    ctx.strokeStyle = 'rgba(10, 38, 18, 0.36)';
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(384, yStart + 2);
    ctx.quadraticCurveTo(xMid, yMid + 2, xEnd, yEnd + 2);
    ctx.stroke();

    // Subtle natural olive-green vein highlight
    ctx.strokeStyle = pal.vein;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(384, yStart);
    ctx.quadraticCurveTo(xMid, yMid, xEnd, yEnd);
    ctx.stroke();

    // Matching recessed groove + pillowed lobe ridges on bump map
    bCtx.strokeStyle = '#4c4c4c';
    bCtx.lineWidth = 8;
    bCtx.lineCap = 'round';
    bCtx.beginPath();
    bCtx.moveTo(384, yStart);
    bCtx.quadraticCurveTo(xMid, yMid, xEnd, yEnd);
    bCtx.stroke();

    // Pillowed fleshy highlight on either side of vein
    bCtx.strokeStyle = 'rgba(205, 205, 205, 0.35)';
    bCtx.lineWidth = 22;
    bCtx.beginPath();
    bCtx.moveTo(384 + side * 48, yStart - 16);
    bCtx.quadraticCurveTo(xMid, yMid - 20, xEnd - side * 30, yEnd - 18);
    bCtx.stroke();
  };

  // Place veins centered cleanly between the carved slits!
  const drawSideVeins = (slits, side) => {
    // Uppermost heart lobe vein
    drawLobeVein(side, 155, 86, 84);
    for (let i = 0; i < slits.length - 1; i++) {
      const s0 = slits[i];
      const s1 = slits[i + 1];
      drawLobeVein(
        side,
        (s0.yIn + s1.yIn) * 0.5,
        (s0.yMid + s1.yMid) * 0.5,
        (s0.yOut + s1.yOut) * 0.5
      );
    }
    const last = slits[slits.length - 1];
    drawLobeVein(side, last.yIn + 56, last.yMid + 64, last.yOut + 58);
  };
  drawSideVeins(layout.right, 1);
  drawSideVeins(layout.left, -1);

  // Tapered Natural Central Midrib Spine (thick at top heart cleft -> razor-thin at bottom tip)
  for (let i = 0; i < 40; i++) {
    const t0 = i / 40;
    const t1 = (i + 1) / 40;
    const y0 = 148 + t0 * 774;
    const y1 = 148 + t1 * 774;
    const w = 13.5 * Math.pow(1 - t0, 1.35) + 1.8;

    ctx.strokeStyle = pal.midrib;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(384, y0);
    ctx.lineTo(384, y1);
    ctx.stroke();

    // Subtle sunlit ridge along center of midrib
    ctx.strokeStyle = 'rgba(138, 198, 108, 0.38)';
    ctx.lineWidth = w * 0.36;
    ctx.beginPath();
    ctx.moveTo(383, y0);
    ctx.lineTo(383, y1);
    ctx.stroke();

    bCtx.strokeStyle = '#ececec';
    bCtx.lineWidth = w * 1.25;
    bCtx.beginPath();
    bCtx.moveTo(384, y0);
    bCtx.lineTo(384, y1);
    bCtx.stroke();
  }

  // Subtle dark botanical rim shadow around every cutout & outer edge so fingers feel thick & real
  ctx.strokeStyle = 'rgba(8, 30, 14, 0.42)';
  ctx.lineWidth = 4;
  traceLeafOutline(ctx);
  ctx.stroke();
  layout.right.forEach((s) => {
    traceCurvedSlitPath(ctx, s, 1);
    ctx.stroke();
  });
  layout.left.forEach((s) => {
    traceCurvedSlitPath(ctx, s, -1);
    ctx.stroke();
  });

  ctx.restore();

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 4;

  return { map, bumpMap };
}

// Realistic 3D Ribbed & Arching Leaf Blade Geometry (Midrib V-fold + natural botanical droop!)
function createCurvedLeafGeometry(w, h, droop = 1.0) {
  const geo = new THREE.PlaneGeometry(w, h, 14, 18);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const nx = x / (w * 0.5); // -1..+1 across leaf width
    const t = Math.max(0, Math.min(1, (h * 0.5 - y) / h)); // 0 top -> 1 pointed bottom tip

    // Origin sits right at the heart sinus cleft where the stem attaches
    const ny = y - h * 0.35;

    // Graceful outward arch & botanical droop toward tip + subtle V-trough crease along midrib
    const archZ = Math.sin(t * Math.PI) * 0.1 * droop - t * t * 0.05 * droop;
    const vFoldZ = Math.abs(nx) * 0.055 - nx * nx * 0.048;

    pos.setY(i, ny);
    pos.setZ(i, archZ + vFoldZ);
  }
  geo.computeVertexNormals();
  return geo;
}

function createTerracottaPotTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, '#c96846');
  grad.addColorStop(0.55, '#b65839');
  grad.addColorStop(1.0, '#8f4027');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Fine matte handmade clay mineral grain
  for (let i = 0; i < 3200; i++) {
    ctx.fillStyle =
      Math.random() > 0.5 ? 'rgba(255, 224, 198, 0.06)' : 'rgba(52, 20, 10, 0.07)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMonsteraHousePlant() {
  const plant = new THREE.Group();

  // 1) Natural Matte Terracotta Ceramic Pot (exact sleek tapered profile from image_efcac5.png)
  const potPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.21, 0.0),
    new THREE.Vector2(0.24, 0.03),
    new THREE.Vector2(0.26, 0.14),
    new THREE.Vector2(0.31, 0.64),
    new THREE.Vector2(0.32, 0.67),
    new THREE.Vector2(0.285, 0.67),
    new THREE.Vector2(0.275, 0.61),
  ];
  const potMat = new THREE.MeshStandardMaterial({
    map: createTerracottaPotTexture(),
    roughness: 0.78,
    metalness: 0.02,
  });
  const potMesh = new THREE.Mesh(new THREE.LatheGeometry(potPts, 32), potMat);
  potMesh.castShadow = true;
  potMesh.receiveShadow = true;
  plant.add(potMesh);

  // Natural rich dark potting soil disc inside pot
  const soil = new THREE.Mesh(
    new THREE.CircleGeometry(0.28, 24),
    new THREE.MeshStandardMaterial({ color: 0x211610, roughness: 0.96 })
  );
  soil.rotation.x = -Math.PI / 2;
  soil.position.y = 0.625;
  plant.add(soil);

  // 2) Waxy Realistic Physical Leaf Materials (alphaTest: 0.5, transparent: false -> crisp cutouts & clean 3D depth!)
  const leafMats = [0, 1, 2].map((v) => {
    const { map, bumpMap } = createRealisticMonsteraLeafTextures(v);
    return new THREE.MeshPhysicalMaterial({
      map,
      bumpMap,
      bumpScale: 0.02,
      alphaTest: 0.5,
      transparent: false,
      side: THREE.DoubleSide,
      roughness: 0.36,
      metalness: 0.02,
      clearcoat: 0.42,
      clearcoatRoughness: 0.28,
    });
  });

  const stemMat = new THREE.MeshStandardMaterial({
    color: 0x1e5c2c,
    roughness: 0.62,
  });

  // Exact 8-Leaf Arrangement Matching image_efcac5.png Structure & Silhouette!
  // [endX, endY, endZ, midX, midY, midZ, leafW, leafH, rotX, rotY, rotZ, variant, droop]
  const leafSpecs = [
    // 1. Tall Hero Leaf — Top Right (largest, arching down-slightly-left)
    [0.28, 2.02, -0.02, 0.14, 1.38, -0.02, 0.94, 1.14, -0.18, -0.14, -0.06, 0, 1.0],
    // 2. Large Sweeping Leaf — Top Left (tucked behind Hero Leaf, pointing left-down)
    [-0.1, 1.76, -0.14, -0.02, 1.28, -0.08, 0.84, 0.98, -0.18, 0.22, -0.96, 2, 0.95],
    // 3. Medium Curved Leaf — Mid Left arching outward left
    [-0.24, 1.24, 0.05, -0.1, 1.08, 0.02, 0.54, 0.68, -0.22, 0.28, -1.14, 1, 0.85],
    // 4. Center Leaf — Nestled right above the pot rim
    [0.03, 1.22, 0.16, 0.02, 0.94, 0.08, 0.58, 0.72, -0.28, 0.04, -0.12, 2, 0.9],
    // 5. Large Leaf — Mid Right cascading down-right
    [0.54, 1.26, 0.12, 0.28, 0.98, 0.06, 0.82, 0.98, -0.22, -0.22, 0.16, 1, 1.0],
    // 6. Small Leaf — Lower Left extending far left
    [-0.38, 0.86, 0.12, -0.2, 0.78, 0.06, 0.5, 0.62, -0.2, 0.28, -1.24, 0, 0.85],
    // 7. Large Draping Foreground Leaf — Bottom Left beside the pot
    [-0.32, 0.72, 0.24, -0.18, 0.74, 0.14, 0.74, 0.92, -0.16, 0.18, -0.42, 2, 1.05],
    // 8. Large Draping Foreground Leaf — Bottom Right crossing right side of pot
    [0.24, 0.74, 0.3, 0.14, 0.76, 0.18, 0.76, 0.92, -0.18, -0.18, 0.44, 0, 1.05],
  ];

  leafSpecs.forEach(([ex, ey, ez, mx, my, mz, lw, lh, rx, ry, rz, variant, droop]) => {
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(mx * 0.28, 0.59, mz * 0.28),
      new THREE.Vector3(mx, my, mz),
      new THREE.Vector3(ex, ey, ez),
    ]);
    const stem = new THREE.Mesh(
      createTaperedOrganicTube(stemCurve, 16, 8, (u) => {
        const r = 0.021 * (1 - u * 0.42);
        return [r, r];
      }),
      stemMat
    );
    stem.castShadow = true;
    plant.add(stem);

    const leaf = new THREE.Mesh(createCurvedLeafGeometry(lw, lh, droop), leafMats[variant]);
    leaf.position.set(ex, ey, ez);
    leaf.rotation.set(rx, ry, rz);
    leaf.castShadow = true;
    leaf.receiveShadow = true;
    plant.add(leaf);
  });

  return plant;
}

// =====================================================
// 3) EXACT WALL BOOK SHELF (Right Side Top)
// =====================================================
function createBookSpineTexture({
  bgHex,
  bands = [],
  circleCenterY = null,
  circleFill = '#c4946c',
  outlineHex = '#1d1c2b',
}) {
  const W = 128;
  const H = 512;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, W, H);

  bands.forEach(([yFrac, hFrac, col, strokeCol]) => {
    const y = yFrac * H;
    const h = hFrac * H;
    ctx.fillStyle = col;
    ctx.fillRect(0, y, W, h);
    if (strokeCol) {
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.moveTo(0, y + h);
      ctx.lineTo(W, y + h);
      ctx.stroke();
    }
  });

  if (circleCenterY !== null) {
    ctx.fillStyle = circleFill;
    ctx.strokeStyle = outlineHex;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(W * 0.5, circleCenterY * H, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.strokeStyle = outlineHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, W - 8, H - 8);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createHorizontalBookFrontTexture({
  coverHex,
  pageHex = '#dce0ea',
  ribbonHex = null,
  ribbonXFrac = 0.48,
  ribbonTriangle = false,
}) {
  const W = 512;
  const H = 180;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = coverHex;
  ctx.fillRect(0, 0, W, H);

  const padT = 30;
  const padL = 36;
  const padR = 20;
  ctx.fillStyle = pageHex;
  ctx.beginPath();
  ctx.moveTo(padL, padT);
  ctx.lineTo(W - padR, padT);
  ctx.quadraticCurveTo(W - padR - 22, H * 0.5, W - padR, H - padT);
  ctx.lineTo(padL, H - padT);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#3b3c4d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(padL + 22, H * 0.42);
  ctx.lineTo(W - 140, H * 0.42);
  ctx.moveTo(padL + 50, H * 0.58);
  ctx.lineTo(W - 95, H * 0.58);
  ctx.stroke();

  ctx.strokeStyle = '#1b1a29';
  ctx.lineWidth = 7;
  ctx.strokeRect(4, 4, W - 8, H - 8);
  ctx.beginPath();
  ctx.moveTo(W - padR, padT);
  ctx.lineTo(padL, padT);
  ctx.lineTo(padL, H - padT);
  ctx.lineTo(W - padR, H - padT);
  ctx.stroke();

  if (ribbonHex) {
    const rx = ribbonXFrac * W;
    ctx.fillStyle = ribbonHex;
    ctx.strokeStyle = '#1b1a29';
    ctx.lineWidth = 5;
    ctx.beginPath();
    if (ribbonTriangle) {
      ctx.moveTo(rx - 22, H - padT - 12);
      ctx.lineTo(rx + 22, H - padT - 12);
      ctx.lineTo(rx, H - 6);
      ctx.closePath();
    } else {
      ctx.moveTo(rx - 14, H - padT - 10);
      ctx.lineTo(rx + 14, H - padT - 10);
      ctx.lineTo(rx + 14, H - 4);
      ctx.lineTo(rx, H - 18);
      ctx.lineTo(rx - 14, H - 4);
      ctx.closePath();
    }
    ctx.fill();
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createWallBookshelf() {
  const shelf = new THREE.Group();

  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 128;
  const sCtx = shadowCanvas.getContext('2d');
  sCtx.clearRect(0, 0, 256, 128);
  sCtx.save();
  sCtx.filter = 'blur(12px)';
  sCtx.fillStyle = 'rgba(6, 4, 18, 0.72)';
  sCtx.fillRect(18, 22, 220, 74);
  sCtx.restore();
  const shelfShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 0.5),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(shadowCanvas),
      transparent: true,
      depthWrite: false,
    })
  );
  shelfShadow.position.set(0.06, -0.1, 0.004);
  shelf.add(shelfShadow);

  const plankW = 1.48;
  const plankH = 0.072;
  const plankD = 0.25;
  const plankCanvas = document.createElement('canvas');
  plankCanvas.width = 512;
  plankCanvas.height = 64;
  const pCtx = plankCanvas.getContext('2d');
  pCtx.fillStyle = '#a87954';
  pCtx.fillRect(0, 0, 512, 64);
  pCtx.strokeStyle = '#1b1a29';
  pCtx.lineWidth = 8;
  pCtx.strokeRect(4, 4, 504, 56);

  const plankFrontMat = new THREE.MeshStandardMaterial({
    map: new THREE.CanvasTexture(plankCanvas),
    roughness: 0.72,
  });
  plankFrontMat.map.colorSpace = THREE.SRGBColorSpace;
  const plankWoodMat = new THREE.MeshStandardMaterial({ color: 0x996d4b, roughness: 0.78 });

  const plank = new THREE.Mesh(new THREE.BoxGeometry(plankW, plankH, plankD), [
    plankWoodMat,
    plankWoodMat,
    plankWoodMat,
    plankWoodMat,
    plankFrontMat,
    plankWoodMat,
  ]);
  plank.position.set(0, 0, plankD / 2);
  plank.castShadow = true;
  plank.receiveShadow = true;
  shelf.add(plank);

  const topY = plankH / 2;

  const addUprightBook = ({ x, w, h, d = 0.19, bgHex, tex, rotZ = 0, yOverride = null }) => {
    const sideMat = new THREE.MeshStandardMaterial({ color: bgHex, roughness: 0.65 });
    const frontMat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.58,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: tex,
      emissiveIntensity: 0.14,
    });
    const book = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [
      sideMat,
      sideMat,
      sideMat,
      sideMat,
      frontMat,
      sideMat,
    ]);
    book.position.set(x, yOverride !== null ? yOverride : topY + h / 2, d / 2 + 0.03);
    book.rotation.z = rotZ;
    book.castShadow = true;
    book.receiveShadow = true;
    shelf.add(book);
    return book;
  };

  addUprightBook({
    x: -0.525,
    w: 0.148,
    h: 0.56,
    bgHex: '#3cbef0',
    tex: createBookSpineTexture({
      bgHex: '#3cbef0',
      bands: [
        [0.14, 0.09, '#f2f7fa', null],
        [0.74, 0.09, '#f2f7fa', null],
      ],
    }),
  });

  addUprightBook({
    x: -0.386,
    w: 0.124,
    h: 0.485,
    bgHex: '#ddb086',
    tex: createBookSpineTexture({
      bgHex: '#ddb086',
      bands: [
        [0.2, 0.048, '#a67b56', '#1d1c2b'],
        [0.37, 0.048, '#a67b56', '#1d1c2b'],
      ],
      circleCenterY: 0.308,
      circleFill: '#c79970',
    }),
  });

  addUprightBook({
    x: -0.274,
    w: 0.096,
    h: 0.47,
    bgHex: '#ec525f',
    tex: createBookSpineTexture({
      bgHex: '#ec525f',
      bands: [
        [0.13, 0.045, '#c93846', '#1d1c2b'],
        [0.84, 0.045, '#c93846', '#1d1c2b'],
      ],
    }),
  });

  addUprightBook({
    x: -0.068,
    w: 0.104,
    h: 0.445,
    bgHex: '#5d96d6',
    rotZ: 0.58,
    yOverride: topY + 0.214,
    tex: createBookSpineTexture({
      bgHex: '#5d96d6',
      bands: [
        [0.16, 0.032, '#4379b8', '#1d1c2b'],
        [0.83, 0.032, '#4379b8', '#1d1c2b'],
      ],
    }),
  });

  addUprightBook({
    x: 0.102,
    w: 0.048,
    h: 0.59,
    bgHex: '#6ba3e0',
    tex: createBookSpineTexture({
      bgHex: '#6ba3e0',
      bands: [[0.2, 0.54, '#59bfa0', '#1d1c2b']],
    }),
  });

  addUprightBook({
    x: 0.18,
    w: 0.102,
    h: 0.485,
    bgHex: '#ddb086',
    tex: createBookSpineTexture({
      bgHex: '#ddb086',
      bands: [
        [0.13, 0.045, '#a67b56', '#1d1c2b'],
        [0.84, 0.045, '#a67b56', '#1d1c2b'],
      ],
    }),
  });

  const stringCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.205, topY + 0.48, 0.12),
    new THREE.Vector3(0.23, topY + 0.52, 0.13),
    new THREE.Vector3(0.252, topY + 0.495, 0.13),
  ]);
  shelf.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(stringCurve, 10, 0.006, 6, false),
      new THREE.MeshBasicMaterial({ color: 0x1b1a29 })
    )
  );

  const addFlatBook = ({ x, y, w, h, d = 0.19, coverHex, tex, rotZ = 0 }) => {
    const coverMat = new THREE.MeshStandardMaterial({ color: coverHex, roughness: 0.68 });
    const frontMat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.56,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: tex,
      emissiveIntensity: 0.14,
    });
    const book = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [
      coverMat,
      coverMat,
      coverMat,
      coverMat,
      frontMat,
      coverMat,
    ]);
    book.position.set(x, y, d / 2 + 0.03);
    book.rotation.z = rotZ;
    book.castShadow = true;
    book.receiveShadow = true;
    shelf.add(book);
  };

  addFlatBook({
    x: 0.41,
    y: topY + 0.06,
    w: 0.34,
    h: 0.12,
    coverHex: '#825e49',
    tex: createHorizontalBookFrontTexture({
      coverHex: '#825e49',
      ribbonHex: '#f5d442',
      ribbonXFrac: 0.48,
    }),
  });

  addFlatBook({
    x: 0.465,
    y: topY + 0.162,
    w: 0.26,
    h: 0.084,
    coverHex: '#626c7a',
    tex: createHorizontalBookFrontTexture({
      coverHex: '#626c7a',
      ribbonHex: '#9ba3b0',
      ribbonXFrac: 0.46,
      ribbonTriangle: true,
    }),
  });

  addFlatBook({
    x: 0.39,
    y: topY + 0.282,
    w: 0.31,
    h: 0.074,
    coverHex: '#ec525f',
    rotZ: 0.48,
    tex: createHorizontalBookFrontTexture({
      coverHex: '#ec525f',
      ribbonHex: '#59bfa0',
      ribbonXFrac: 0.46,
    }),
  });

  return shelf;
}

// =====================================================
// 4) COLORFUL VINTAGE FLOOR LAMP (Right Side Floor)
// =====================================================
function createLampshadeTexture() {
  const W = 512;
  const H = 256;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0.0, '#ffdfa0');
  grad.addColorStop(0.55, '#ffd074');
  grad.addColorStop(0.88, '#ffb64c');
  grad.addColorStop(1.0, '#e35d52');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  const panels = 8;
  for (let i = 0; i < panels; i++) {
    const x = (i / panels) * W;
    ctx.fillStyle = 'rgba(138, 62, 24, 0.32)';
    ctx.fillRect(x - 3, 0, 6, H);
    ctx.fillStyle = 'rgba(255, 252, 228, 0.25)';
    ctx.fillRect(x + 4, 0, 4, H);
  }

  ctx.fillStyle = '#c47b2b';
  ctx.fillRect(0, 0, W, 12);
  ctx.fillStyle = '#b52b3b';
  ctx.fillRect(0, H - 22, W, 22);
  ctx.fillStyle = '#ffd97d';
  ctx.fillRect(0, H - 26, W, 5);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

function createVintageFloorLamp() {
  const lamp = new THREE.Group();

  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0x3b261d,
    roughness: 0.42,
    metalness: 0.55,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xdca840,
    roughness: 0.28,
    metalness: 0.78,
  });
  const tealUrnMat = new THREE.MeshPhysicalMaterial({
    color: 0x1b7c8a,
    roughness: 0.22,
    metalness: 0.12,
    clearcoat: 0.9,
    clearcoatRoughness: 0.14,
  });

  const footPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.32, 0.0),
    new THREE.Vector2(0.32, 0.045),
    new THREE.Vector2(0.28, 0.075),
    new THREE.Vector2(0.24, 0.135),
    new THREE.Vector2(0.18, 0.175),
    new THREE.Vector2(0.145, 0.205),
  ];
  const footMesh = new THREE.Mesh(new THREE.LatheGeometry(footPts, 28), bronzeMat);
  footMesh.castShadow = true;
  footMesh.receiveShadow = true;
  lamp.add(footMesh);

  const lowerRing = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.02, 10, 24), brassMat);
  lowerRing.rotation.x = Math.PI / 2;
  lowerRing.position.y = 0.21;
  lamp.add(lowerRing);

  const urnPts = [
    new THREE.Vector2(0.145, 0.21),
    new THREE.Vector2(0.225, 0.29),
    new THREE.Vector2(0.245, 0.37),
    new THREE.Vector2(0.215, 0.45),
    new THREE.Vector2(0.145, 0.51),
    new THREE.Vector2(0.095, 0.545),
  ];
  const urnMesh = new THREE.Mesh(new THREE.LatheGeometry(urnPts, 28), tealUrnMat);
  urnMesh.castShadow = true;
  lamp.add(urnMesh);

  const upperCollar = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.022, 10, 24), brassMat);
  upperCollar.rotation.x = Math.PI / 2;
  upperCollar.position.y = 0.545;
  lamp.add(upperCollar);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.044, 0.86, 16), brassMat);
  stem.position.y = 0.96;
  stem.castShadow = true;
  lamp.add(stem);

  [-1, 1].forEach((side) => {
    const curlCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.04, 0),
      new THREE.Vector3(side * 0.055, 1.18, 0),
      new THREE.Vector3(side * 0.16, 1.24, 0),
      new THREE.Vector3(side * 0.245, 1.18, 0),
      new THREE.Vector3(side * 0.24, 1.09, 0),
      new THREE.Vector3(side * 0.175, 1.08, 0),
    ]);
    const curlMesh = new THREE.Mesh(
      new THREE.TubeGeometry(curlCurve, 24, 0.019, 8, false),
      brassMat
    );
    curlMesh.castShadow = true;
    lamp.add(curlMesh);

    const tipBall = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), brassMat);
    tipBall.position.set(side * 0.175, 1.08, 0);
    lamp.add(tipBall);
  });

  const shadeProfile = [
    new THREE.Vector2(0.245, 2.08),
    new THREE.Vector2(0.265, 1.92),
    new THREE.Vector2(0.305, 1.74),
    new THREE.Vector2(0.385, 1.56),
    new THREE.Vector2(0.515, 1.4),
  ];
  const shadeGeo = new THREE.LatheGeometry(shadeProfile, 48);
  const sPos = shadeGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    const x = sPos.getX(i);
    const y = sPos.getY(i);
    const z = sPos.getZ(i);
    const vBottom = Math.max(0, 1 - (y - 1.4) / 0.22);
    if (vBottom > 0) {
      const ang = Math.atan2(z, x);
      const scallop = Math.sin(ang * 8) * 0.036 * vBottom * vBottom;
      sPos.setY(i, y + scallop);
    }
  }
  shadeGeo.computeVertexNormals();

  const shadeTex = createLampshadeTexture();
  const shadeMat = new THREE.MeshStandardMaterial({
    map: shadeTex,
    emissive: new THREE.Color(0xffb84d),
    emissiveMap: shadeTex,
    emissiveIntensity: 0.72,
    roughness: 0.52,
    side: THREE.DoubleSide,
  });
  const shadeMesh = new THREE.Mesh(shadeGeo, shadeMat);
  shadeMesh.castShadow = true;
  lamp.add(shadeMesh);

  const topCap = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.015, 8, 28), brassMat);
  topCap.rotation.x = Math.PI / 2;
  topCap.position.y = 2.08;
  lamp.add(topCap);

  const innerBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0xfff8d2 })
  );
  innerBulb.position.y = 1.56;
  lamp.add(innerBulb);

  const lampLight = new THREE.PointLight(0xffcf7a, 6.2, 8.5, 1.55);
  lampLight.position.set(0, 1.52, 0.35);
  lamp.add(lampLight);

  return { group: lamp, lampLight };
}

// 5) Soft Woven Fabric Texture for Clearly Visible Plum Curtains
function createCurtainFabricTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#46184c');
  grad.addColorStop(0.5, '#521e58');
  grad.addColorStop(1.0, '#3a1340');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);

  for (let x = 0; x < 256; x++) {
    const pleat = Math.sin((x / 256) * Math.PI * 10);
    if (pleat > 0) {
      ctx.fillStyle = `rgba(175, 92, 188, ${pleat * 0.16})`;
    } else {
      ctx.fillStyle = `rgba(18, 4, 24, ${-pleat * 0.34})`;
    }
    ctx.fillRect(x, 0, 1, 512);
  }

  for (let i = 0; i < 2400; i++) {
    ctx.fillStyle =
      Math.random() > 0.5 ? 'rgba(255,210,255,0.03)' : 'rgba(10,0,16,0.04)';
    ctx.fillRect(Math.random() * 256, Math.random() * 512, 2, 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 6) Gently Swaying 3D Pleated Curtain Cloth (Zero Wall/Sill Clipping!)
function createSwayingCurtainPanel({ width, height, x, y, z, phase = 0, curtainMat }) {
  const segX = 24;
  const segY = 24;
  const geo = new THREE.PlaneGeometry(width, height, segX, segY);
  const pos = geo.attributes.position;
  const basePos = new Float32Array(pos.array.length);

  for (let i = 0; i < pos.count; i++) {
    const lx = pos.getX(i);
    const ly = pos.getY(i);
    const u = (lx + width / 2) / width;
    const v = (ly + height / 2) / height;

    const pleatDepth = (0.075 + (1 - v) * 0.03) * Math.sin(u * Math.PI * 10);
    pos.setZ(i, pleatDepth);
    basePos[i * 3] = lx;
    basePos[i * 3 + 1] = ly;
    basePos[i * 3 + 2] = pleatDepth;
  }

  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, curtainMat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  return {
    mesh,
    update(time) {
      const arr = pos.array;
      for (let i = 0; i < pos.count; i++) {
        const bx = basePos[i * 3];
        const by = basePos[i * 3 + 1];
        const bz = basePos[i * 3 + 2];

        const u = (bx + width / 2) / width;
        const v = (by + height / 2) / height;
        const weight = Math.pow(1 - v, 1.65);

        const swayX =
          Math.sin(time * 0.72 + phase + (1 - v) * 1.45) * 0.068 * weight +
          Math.sin(time * 0.38 + phase * 1.3) * 0.028 * weight;

        const billowZ =
          Math.cos(time * 0.58 + phase + u * 3.2 + (1 - v) * 2.1) * 0.055 * weight +
          Math.sin(time * 0.95 + phase + u * 5.0) * 0.018 * weight;

        arr[i * 3] = bx + swayX;
        arr[i * 3 + 1] = by;
        arr[i * 3 + 2] = bz + billowZ;
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    },
  };
}

// 7) Outside City Building Window Grid Texture
function createCityFacadeTexture(cols, rows, seed, { baseHex = '#12122b', denseBright = false } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 512);

  const padX = 10;
  const padY = 12;
  const cellW = (256 - padX * 2) / cols;
  const cellH = (512 - padY * 2) / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const hash =
        Math.sin((r + 1) * 12.9898 + (c + 1) * 78.233 + seed * 37.719) * 43758.5453;
      const val = hash - Math.floor(hash);

      if (denseBright) {
        if (val > 0.22) {
          ctx.fillStyle =
            val > 0.75 ? '#fffef0' : val > 0.48 ? '#ffe7a6' : '#ffd285';
          const w = Math.max(3, cellW * 0.52);
          const h = Math.max(3, cellH * 0.52);
          ctx.fillRect(padX + c * cellW + (cellW - w) / 2, padY + r * cellH + (cellH - h) / 2, w, h);
        }
      } else if (val > 0.58) {
        ctx.fillStyle = val > 0.86 ? '#fff3b8' : '#ffd059';
        const w = Math.max(4, cellW * 0.46);
        const h = Math.max(5, cellH * 0.48);
        ctx.fillRect(padX + c * cellW + (cellW - w) / 2, padY + r * cellH + (cellH - h) / 2, w, h);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// 8) Outside City Skyline — Exact ~50% Building Coverage & ~50% Open Sky
function createWindowOutsideCity() {
  const city = new THREE.Group();

  const baseBackdrop = new THREE.Mesh(
    new THREE.BoxGeometry(60, 10, 2),
    new THREE.MeshBasicMaterial({ color: 0x0d0d22 })
  );
  baseBackdrop.position.set(0, -7.8, -28.5);
  city.add(baseBackdrop);

  const dome = new THREE.Mesh(
    new THREE.CircleGeometry(1.55, 24, 0, Math.PI),
    new THREE.MeshBasicMaterial({
      color: 0xb6a8d6,
      transparent: true,
      opacity: 0.42,
    })
  );
  dome.position.set(-4.35, 2.25, -28.2);
  city.add(dome);

  const sideMat = new THREE.MeshBasicMaterial({ color: 0x0d0c22 });

  const specs = [
    [-12.8, 3.1, -26.2, 3.4, 8, 18, {}],
    [-9.6, 3.65, -25.4, 3.0, 8, 20, {}],
    [-7.1, 2.55, -24.8, 2.7, 7, 17, {}],
    [-4.8, 2.2, -25.8, 2.9, 8, 17, {}],
    [-2.4, 3.55, -25.2, 2.6, 7, 20, {}],
    [-0.1, 2.7, -24.6, 2.5, 7, 18, {}],
    [2.1, 2.25, -25.6, 2.8, 8, 17, {}],
    [4.6, 2.15, -24.4, 3.3, 14, 24, { baseHex: '#6c6380', denseBright: true }],
    [6.6, 13.6, -26.4, 1.65, 10, 62, { baseHex: '#4f466b', denseBright: true }],
    [7.4, 3.25, -24.9, 2.5, 7, 19, {}],
    [9.8, 2.8, -25.4, 3.1, 8, 19, {}],
    [12.6, 3.4, -26.0, 3.2, 8, 20, {}],
    [-8.2, 3.85, -27.4, 2.6, 7, 21, { baseHex: '#191738' }],
    [-1.4, 3.8, -27.6, 2.8, 8, 21, { baseHex: '#191738' }],
    [3.6, 3.65, -27.2, 2.5, 7, 20, { baseHex: '#191738' }],
    [8.6, 3.75, -27.4, 2.8, 8, 21, { baseHex: '#191738' }],
  ];

  specs.forEach(([x, topY, z, w, cols, rows, opts], idx) => {
    const baseY = -6.5;
    const h = topY - baseY;
    const frontMat = new THREE.MeshBasicMaterial({
      map: createCityFacadeTexture(cols, rows, idx + 11, opts),
    });
    const bldg = new THREE.Mesh(new THREE.BoxGeometry(w, h, 2.2), [
      sideMat,
      sideMat,
      sideMat,
      sideMat,
      frontMat,
      sideMat,
    ]);
    bldg.position.set(x, baseY + h / 2, z);
    city.add(bldg);
  });

  return city;
}

// 9) Standing Family Inside Room (Father Left, Daughter on Stool Center, Mother Right)
function createWindowStandingFamily() {
  const family = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xa66b46,
    roughness: 0.78,
    flatShading: true,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x0a0d17,
    roughness: 0.88,
    flatShading: true,
  });
  const fatherBlueMat = new THREE.MeshStandardMaterial({
    color: 0x1e4ba6,
    roughness: 0.68,
    flatShading: true,
  });
  const fatherBlueDarkMat = new THREE.MeshStandardMaterial({
    color: 0x153478,
    roughness: 0.74,
    flatShading: true,
  });
  const motherGoldMat = new THREE.MeshStandardMaterial({
    map: createMustardDottedTexture(),
    roughness: 0.68,
  });
  const braidTieMat = new THREE.MeshStandardMaterial({
    color: 0xd92b6c,
    roughness: 0.45,
  });
  const daughterPinkMat = new THREE.MeshStandardMaterial({
    color: 0xab558c,
    roughness: 0.62,
    flatShading: true,
  });
  const daughterTrimMat = new THREE.MeshStandardMaterial({
    color: 0xeee0f0,
    roughness: 0.55,
  });
  const pinkBandMat = new THREE.MeshStandardMaterial({
    color: 0xe26282,
    roughness: 0.5,
  });
  const stoolMat = new THREE.MeshStandardMaterial({
    color: 0x362a3f,
    roughness: 0.86,
  });
  const stoolTopMat = new THREE.MeshStandardMaterial({
    color: 0x4f405c,
    roughness: 0.8,
  });

  // A) FATHER (LEFT)
  const father = new THREE.Group();
  [-0.12, 0.12].forEach((lx) => {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.075, 0.65, 10),
      fatherBlueDarkMat
    );
    leg.position.set(lx, 0.32, 0);
    father.add(leg);
  });

  const fKurta = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.31, 1.05, 14),
    fatherBlueMat
  );
  fKurta.position.y = 0.88;
  father.add(fKurta);

  [-1, 1].forEach((side) => {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), fatherBlueMat);
    sh.position.set(side * 0.25, 1.35, 0);
    const arm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.072, 0.06, 0.56, 10),
      fatherBlueMat
    );
    arm.position.set(side * 0.32, 1.07, 0.01);
    arm.rotation.z = side * 0.16;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), skinMat);
    hand.position.set(side * 0.36, 0.78, 0.02);
    father.add(sh, arm, hand);
  });

  const fHead = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12), skinMat);
  fHead.scale.set(1.06, 0.95, 0.96);
  fHead.position.set(0, 1.82, 0);
  father.add(fHead);

  const fHair = new THREE.Mesh(
    new THREE.SphereGeometry(0.456, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.65),
    hairMat
  );
  fHair.scale.set(1.07, 1.02, 1.03);
  fHair.position.set(0, 1.84, 0.01);
  father.add(fHair);

  [-0.46, 0.46].forEach((sx) => {
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.082, 0.14, 5), hairMat);
    tuft.rotation.z = sx < 0 ? 1.08 : -1.08;
    tuft.position.set(sx, 1.73, 0.0);
    father.add(tuft);
  });

  father.position.set(-0.96, 0, 0);
  family.add(father);

  // B) LITTLE DAUGHTER ON WOODEN STOOL (CENTER)
  const centerGroup = new THREE.Group();
  const stoolH = 0.62;
  const stoolBody = new THREE.Mesh(new THREE.BoxGeometry(0.62, stoolH - 0.06, 0.56), stoolMat);
  stoolBody.position.y = (stoolH - 0.06) / 2;
  const stoolTop = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.62), stoolTopMat);
  stoolTop.position.y = stoolH - 0.03;
  centerGroup.add(stoolBody, stoolTop);

  const daughter = new THREE.Group();
  daughter.position.y = stoolH;

  [-0.08, 0.08].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.24, 10), skinMat);
    leg.position.set(lx, 0.13, 0);
    const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.044, 8, 8), daughterTrimMat);
    shoe.scale.set(0.9, 0.55, 1.3);
    shoe.position.set(lx, 0.025, -0.01);
    daughter.add(leg, shoe);
  });

  const dSkirt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.34, 0.46, 16),
    daughterPinkMat
  );
  dSkirt.position.y = 0.43;
  daughter.add(dSkirt);

  const dHem = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.014, 6, 18), daughterTrimMat);
  dHem.rotation.x = Math.PI / 2;
  dHem.position.y = 0.21;
  daughter.add(dHem);

  const dBodice = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.145, 0.25, 14),
    daughterPinkMat
  );
  dBodice.position.y = 0.76;
  daughter.add(dBodice);

  const dCollar = new THREE.Mesh(
    new THREE.TorusGeometry(0.125, 0.022, 6, 14),
    daughterTrimMat
  );
  dCollar.rotation.x = Math.PI / 2;
  dCollar.position.y = 0.88;
  daughter.add(dCollar);

  const lArm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.035, 0.34, 10),
    daughterPinkMat
  );
  lArm.position.set(-0.22, 0.94, -0.02);
  lArm.rotation.z = -0.82;
  const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), skinMat);
  lHand.position.set(-0.35, 1.06, -0.04);
  daughter.add(lArm, lHand);

  const rArm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.034, 0.28, 10),
    daughterPinkMat
  );
  rArm.position.set(0.18, 0.72, 0.01);
  rArm.rotation.z = 0.28;
  const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), skinMat);
  rHand.position.set(0.22, 0.59, 0.02);
  daughter.add(rArm, rHand);

  const dHead = new THREE.Mesh(new THREE.SphereGeometry(0.265, 14, 12), skinMat);
  dHead.scale.set(1.04, 0.95, 0.96);
  dHead.position.set(0, 1.13, 0);
  daughter.add(dHead);

  const dHair = new THREE.Mesh(
    new THREE.SphereGeometry(0.292, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.74),
    hairMat
  );
  dHair.scale.set(1.04, 1.02, 1.02);
  dHair.position.set(0, 1.15, 0.012);
  daughter.add(dHair);

  [-1, 1].forEach((side) => {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.014, 6, 12), pinkBandMat);
    band.position.set(side * 0.285, 1.14, 0.025);
    band.rotation.y = Math.PI / 2;

    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.064, 0.22, 8), hairMat);
    tail.position.set(side * 0.385, 1.1, 0.025);
    tail.rotation.z = side * 1.18;
    daughter.add(band, tail);
  });

  centerGroup.add(daughter);
  centerGroup.position.set(0.02, 0, 0.04);
  family.add(centerGroup);

  // C) MOTHER (RIGHT)
  const mother = new THREE.Group();
  [-0.1, 0.1].forEach((lx) => {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.068, 0.55, 10),
      new THREE.MeshStandardMaterial({ color: 0x3b1528, roughness: 0.8 })
    );
    leg.position.set(lx, 0.28, 0);
    mother.add(leg);
  });

  const mKurta = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.3, 1.0, 14),
    motherGoldMat
  );
  mKurta.position.y = 0.8;
  mother.add(mKurta);

  [-1, 1].forEach((side) => {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.076, 10, 8), motherGoldMat);
    sh.position.set(side * 0.23, 1.24, 0);
    const arm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.064, 0.054, 0.52, 10),
      motherGoldMat
    );
    arm.position.set(side * 0.29, 0.98, 0.01);
    arm.rotation.z = side * 0.16;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.046, 8, 8), skinMat);
    hand.position.set(side * 0.33, 0.72, 0.02);
    mother.add(sh, arm, hand);
  });

  const mHead = new THREE.Mesh(new THREE.SphereGeometry(0.39, 14, 12), skinMat);
  mHead.scale.set(1.04, 0.95, 0.96);
  mHead.position.set(0, 1.66, 0);
  mother.add(mHead);

  const mHair = new THREE.Mesh(
    new THREE.SphereGeometry(0.425, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.72),
    hairMat
  );
  mHair.scale.set(1.05, 1.02, 1.03);
  mHair.position.set(0, 1.68, 0.015);
  mother.add(mHair);

  const braidCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.35, 0.23),
    new THREE.Vector3(0, 1.04, 0.26),
    new THREE.Vector3(0, 0.72, 0.28),
    new THREE.Vector3(0, 0.42, 0.3),
  ]);
  mother.add(new THREE.Mesh(new THREE.TubeGeometry(braidCurve, 18, 0.044, 8, false), hairMat));

  for (let b = 0; b < 9; b++) {
    const t = b / 8;
    const pt = braidCurve.getPoint(t);
    const r = 0.054 * (1 - t * 0.45);
    const plait = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 8), hairMat);
    plait.scale.set(1.1, 0.78, 0.75);
    plait.position.copy(pt);
    mother.add(plait);
  }
  const endTie = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), braidTieMat);
  endTie.position.set(0, 0.4, 0.305);
  mother.add(endTie);

  mother.position.set(0.96, 0, 0);
  family.add(mother);

  family.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  return family;
}

export function createWindowScene() {
  const root = new THREE.Group();

  const wallMat = new THREE.MeshStandardMaterial({ color: 0x22254a, roughness: 0.92 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x2a294d, roughness: 0.8 });
  const sillMat = new THREE.MeshStandardMaterial({ color: 0x6c6a92, roughness: 0.72 });
  const curtainMat = new THREE.MeshStandardMaterial({
    map: createCurtainFabricTexture(),
    roughness: 0.82,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });

  const winW = 4.36;
  const winH = 3.0;
  const winY = 2.76;
  const wallZ = 2.2;
  const wallFrontZ = wallZ + 0.225;

  // 1) Surrounding Bedroom Walls
  const topWall = new THREE.Mesh(new THREE.BoxGeometry(28, 8, 0.45), wallMat);
  topWall.position.set(0, winY + winH / 2 + 4, wallZ);
  topWall.receiveShadow = true;
  root.add(topWall);

  const bottomWall = new THREE.Mesh(new THREE.BoxGeometry(28, 3.2, 0.45), wallMat);
  bottomWall.position.set(0, winY - winH / 2 - 1.6, wallZ);
  bottomWall.receiveShadow = true;
  root.add(bottomWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(11.8, winH + 0.5, 0.45), wallMat);
  leftWall.position.set(-winW / 2 - 5.9, winY, wallZ);
  leftWall.receiveShadow = true;
  root.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(11.8, winH + 0.5, 0.45), wallMat);
  rightWall.position.set(winW / 2 + 5.9, winY, wallZ);
  rightWall.receiveShadow = true;
  root.add(rightWall);

  // Recessed Window Frame Border
  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.22, 0.14, 0.52), frameMat);
  topTrim.position.set(0, winY + winH / 2 + 0.03, wallZ + 0.02);
  const leftTrim = new THREE.Mesh(new THREE.BoxGeometry(0.14, winH + 0.12, 0.52), frameMat);
  leftTrim.position.set(-winW / 2 - 0.03, winY, wallZ + 0.02);
  const rightTrim = leftTrim.clone();
  rightTrim.position.x = winW / 2 + 0.03;
  root.add(topTrim, leftTrim, rightTrim);

  // Protruding Moonlit Window Sill (cleanly behind curtains -> zero clipping!)
  const sill = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.11, 0.44), sillMat);
  sill.position.set(0, winY - winH / 2 - 0.055, wallZ + 0.16);
  sill.castShadow = true;
  sill.receiveShadow = true;
  root.add(sill);

  // 2) Exact 10×3 Wrought-Iron Window Safety Grill
  const grillMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(winW, winH),
    new THREE.MeshBasicMaterial({
      map: createWindowGrillTexture(),
      transparent: true,
      alphaTest: 0.12,
      depthWrite: false,
    })
  );
  grillMesh.position.set(0, winY, wallZ - 0.02);
  root.add(grillMesh);

  // 3) Gently Swaying Pleated Plum Curtains (Zero Wall/Sill Clipping!)
  const leftCurtain = createSwayingCurtainPanel({
    width: 1.56,
    height: 4.72,
    x: -2.84,
    y: 2.72,
    z: wallZ + 0.64,
    phase: 0.0,
    curtainMat,
  });
  const rightCurtain = createSwayingCurtainPanel({
    width: 1.56,
    height: 4.72,
    x: 2.84,
    y: 2.72,
    z: wallZ + 0.64,
    phase: 1.85,
    curtainMat,
  });
  root.add(leftCurtain.mesh, rightCurtain.mesh);

  const rod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 7.6, 10),
    new THREE.MeshStandardMaterial({ color: 0x352c52, roughness: 0.55, metalness: 0.45 })
  );
  rod.rotation.z = Math.PI / 2;
  rod.position.set(0, 5.08, wallZ + 0.64);
  root.add(rod);

  // 4) ROOM DECOR PROPS (Left Floor Monstera Plant, Right Top Bookshelf, Right Floor Lamp)
  // A) Left Side Floor — 100% Realistic Fenestrated Monstera Deliciosa House Plant
  const housePlant = createMonsteraHousePlant();
  housePlant.scale.setScalar(0.96);
  housePlant.position.set(-3.98, 0, 3.08);
  root.add(housePlant);

  // Soft natural angled accent light so glossy deep-green leaves catch realistic highlights
  const leftPlantLight = new THREE.PointLight(0xe6f0ff, 3.4, 6.2, 1.5);
  leftPlantLight.position.set(-3.55, 2.85, 4.35);
  root.add(leftPlantLight);

  // B) Right Side Top Wall — Exact Floating Book Shelf (8 Books)
  const bookShelf = createWallBookshelf();
  bookShelf.scale.setScalar(1.0);
  bookShelf.position.set(4.32, 3.62, wallFrontZ + 0.01);
  root.add(bookShelf);

  const shelfLight = new THREE.PointLight(0xfff4e0, 4.4, 5.2, 1.45);
  shelfLight.position.set(4.32, 4.25, wallFrontZ + 1.05);
  root.add(shelfLight);

  // C) Right Side Floor — Colorful Vintage Bell Floor Lamp
  const floorLamp = createVintageFloorLamp();
  floorLamp.group.scale.setScalar(1.04);
  floorLamp.group.position.set(4.24, 0, 3.05);
  root.add(floorLamp.group);

  // 5) Bedroom Floor + Rug + Diagonal Moonlit Patch on Bottom-Right Floor
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 12),
    new THREE.MeshStandardMaterial({ color: 0x17162c, roughness: 0.9 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, wallZ + 5.6);
  floor.receiveShadow = true;
  root.add(floor);

  const rugCanvas = document.createElement('canvas');
  rugCanvas.width = 256;
  rugCanvas.height = 128;
  const rCtx = rugCanvas.getContext('2d');
  rCtx.fillStyle = '#24213e';
  rCtx.fillRect(0, 0, 256, 128);
  rCtx.fillStyle = '#38335c';
  for (let y = 8; y < 128; y += 16) {
    for (let x = 8; x < 256; x += 24) {
      rCtx.fillRect(x, y, 12, 6);
    }
  }
  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 2.2),
    new THREE.MeshStandardMaterial({
      map: new THREE.CanvasTexture(rugCanvas),
      roughness: 0.94,
    })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(-0.7, 0.01, 4.1);
  rug.receiveShadow = true;
  root.add(rug);

  const moonPatchShape = new THREE.Shape();
  moonPatchShape.moveTo(1.6, -2.5);
  moonPatchShape.lineTo(6.8, -2.5);
  moonPatchShape.lineTo(6.8, 3.0);
  moonPatchShape.lineTo(0.2, 3.0);
  moonPatchShape.closePath();
  const moonPatch = new THREE.Mesh(
    new THREE.ShapeGeometry(moonPatchShape),
    new THREE.MeshStandardMaterial({
      color: 0x6f6d8c,
      roughness: 0.86,
      transparent: true,
      opacity: 0.65,
    })
  );
  moonPatch.rotation.x = -Math.PI / 2;
  moonPatch.position.set(0.75, 0.014, 4.75);
  moonPatch.receiveShadow = true;
  root.add(moonPatch);

  // 6) STANDING FAMILY LOOKING OUT THE WINDOW
  const family = createWindowStandingFamily();
  family.position.set(0, 0, 3.55);
  root.add(family);

  // 7) OUTSIDE CITY BUILDINGS (~50% Window Area) + TALL SPARKLING LED TOWER
  const outsideCity = createWindowOutsideCity();
  root.add(outsideCity);

  // 8) SOFT COZY BEDROOM UJALA + COOL MOONLIGHT STREAMING IN
  const windowMoonLight = new THREE.SpotLight(0xdcdbff, 4.2, 22, Math.PI / 3.0, 0.58, 0.55);
  windowMoonLight.position.set(0.6, 4.2, -0.8);
  windowMoonLight.target.position.set(0.2, 0.6, 4.0);
  windowMoonLight.castShadow = true;
  windowMoonLight.shadow.mapSize.set(1024, 1024);
  windowMoonLight.shadow.bias = -0.0006;
  root.add(windowMoonLight, windowMoonLight.target);

  const roomFill = new THREE.PointLight(0xc2b6f0, 5.4, 20, 1.15);
  roomFill.position.set(0, 3.1, 6.8);
  root.add(roomFill);

  const leftCurtainGlow = new THREE.PointLight(0xa382cc, 2.2, 9, 1.4);
  leftCurtainGlow.position.set(-3.4, 3.0, 4.4);
  const rightCurtainGlow = new THREE.PointLight(0xa382cc, 2.2, 9, 1.4);
  rightCurtainGlow.position.set(3.4, 3.0, 4.4);
  root.add(leftCurtainGlow, rightCurtainGlow);

  return {
    group: root,
    useCustomShadowLight: true,
    hemiIntensity: 1.05,
    dirLightIntensity: 0.28,
    skyTopColor: new THREE.Color(0x3a2d73),
    skyBottomColor: new THREE.Color(0x745ba8),
    cameraPos: new THREE.Vector3(0, 2.47, 9.6),
    cameraLookAt: new THREE.Vector3(0, 2.67, -10.0),
    moonBaseX: 3.1,
    moonStartY: 7.35,
    moonEndY: -1.8,
    moonZ: -32.0,
    fireworkZ: -18.5,
    update(time) {
      leftCurtain.update(time);
      rightCurtain.update(time);
      floorLamp.lampLight.intensity = 6.0 + Math.sin(time * 2.4) * 0.22;
    },
  };
}