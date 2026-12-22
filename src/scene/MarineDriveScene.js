import * as THREE from 'three';

// =====================================================
// MARINE DRIVE SUNSET SCENE
// Live Ultra-Slow Real Sunset Animation,
// Smoky Golden-Bronze Sky & Wispy Clouds,
// Molten-Gold Shimmering Arabian Sea,
// 5 Sleek Seagull Silhouette Birds Flying Left -> Right,
// Malabar Hill + Mumbai Skyline Silhouettes,
// Photorealistic 2-Tier Rounded Concrete Promenade Wall,
// Distant Tall Ship SVG & Sitting Couple SVG
// =====================================================

function concreteHash(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function concreteNoise(x, y, periodX) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);

  const x0 = ((xi % periodX) + periodX) % periodX;
  const x1 = (x0 + 1) % periodX;

  const a = concreteHash(x0, yi);
  const b = concreteHash(x1, yi);
  const c = concreteHash(x0, yi + 1);
  const d = concreteHash(x1, yi + 1);

  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function createMarineParapetPBRMaterial() {
  const W = 1024;
  const H = 1024;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = W;
  albedoCanvas.height = H;
  const aCtx = albedoCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = W;
  bumpCanvas.height = H;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = W;
  roughCanvas.height = H;
  const rCtx = roughCanvas.getContext('2d');

  const aImg = aCtx.createImageData(W, H);
  const bImg = bCtx.createImageData(W, H);
  const rImg = rCtx.createImageData(W, H);
  const aData = aImg.data;
  const bData = bImg.data;
  const rData = rImg.data;

  const clamp255 = (val) => (val < 0 ? 0 : val > 255 ? 255 : val);

  for (let y = 0; y < H; y++) {
    const v = y / H;

    let baseR = 188;
    let baseG = 183;
    let baseB = 174;
    let baseRough = 218;
    let streakWeight = 0.0;

    if (v < 0.08) {
      baseR = 172;
      baseG = 167;
      baseB = 158;
      baseRough = 225;
    } else if (v < 0.44) {
      const t = (v - 0.08) / 0.36;
      baseR = 194 - t * 6;
      baseG = 189 - t * 6;
      baseB = 181 - t * 7;
      baseRough = 206;
    } else if (v < 0.52) {
      const t = Math.sin(((v - 0.44) / 0.08) * Math.PI);
      baseR = 196 + t * 10;
      baseG = 191 + t * 9;
      baseB = 182 + t * 8;
      baseRough = 182 - t * 18;
    } else if (v < 0.72) {
      const t = (v - 0.52) / 0.2;
      baseR = 166 - t * 14;
      baseG = 161 - t * 13;
      baseB = 150 - t * 14;
      baseRough = 232;
      streakWeight = 1.0;
    } else if (v < 0.75) {
      const t = Math.sin(((v - 0.72) / 0.03) * Math.PI);
      baseR = 148 - t * 44;
      baseG = 142 - t * 42;
      baseB = 132 - t * 40;
      baseRough = 245;
      streakWeight = 0.5;
    } else if (v < 0.88) {
      const t = (v - 0.75) / 0.13;
      baseR = 162 + t * 16;
      baseG = 156 + t * 15;
      baseB = 146 + t * 14;
      baseRough = 216;
      streakWeight = 0.22;
    } else if (v < 0.93) {
      const t = Math.sin(((v - 0.88) / 0.05) * Math.PI);
      baseR = 178 + t * 14;
      baseG = 172 + t * 13;
      baseB = 161 + t * 11;
      baseRough = 186 - t * 16;
    } else {
      const t = (v - 0.93) / 0.07;
      baseR = 128 - t * 52;
      baseG = 122 - t * 50;
      baseB = 113 - t * 47;
      baseRough = 242;
      streakWeight = 0.65;
    }

    for (let x = 0; x < W; x++) {
      const u = x / W;

      const n1 = concreteNoise(u * 6, v * 6, 6);
      const n2 = concreteNoise(u * 18, v * 18, 18);
      const n3 = concreteNoise(u * 54, v * 54, 54);
      const grain = concreteHash(x * 1.17, y * 1.31);

      const mottle = n1 * 0.52 + n2 * 0.32 + n3 * 0.16;

      const streakA = concreteNoise(u * 42, v * 5, 42);
      const streakB = concreteNoise(u * 110, v * 9, 110);
      const rainStreak = (streakA * 0.65 + streakB * 0.35 - 0.5) * 44 * streakWeight;

      const mossHint = Math.max(0, 0.45 - mottle) * 28 * streakWeight;
      const slabShift = x < W * 0.5 ? 3.5 : -3.5;

      const delta = (mottle - 0.5) * 46 + (grain - 0.5) * 18 - rainStreak + slabShift;

      const r = clamp255(baseR + delta - mossHint * 0.35);
      const g = clamp255(baseG + delta + mossHint * 0.15);
      const b = clamp255(baseB + delta - mossHint * 0.65);

      const idx = (y * W + x) * 4;
      aData[idx] = r;
      aData[idx + 1] = g;
      aData[idx + 2] = b;
      aData[idx + 3] = 255;

      const pit = grain < 0.045 ? -42 : 0;
      const bumpVal = clamp255(
        138 +
          (n2 - 0.5) * 34 +
          (n3 - 0.5) * 44 +
          (grain - 0.5) * 32 -
          rainStreak * 0.45 +
          pit
      );
      bData[idx] = bumpVal;
      bData[idx + 1] = bumpVal;
      bData[idx + 2] = bumpVal;
      bData[idx + 3] = 255;

      const roughVal = clamp255(baseRough + (0.5 - mottle) * 38 + Math.abs(rainStreak) * 0.5);
      rData[idx] = roughVal;
      rData[idx + 1] = roughVal;
      rData[idx + 2] = roughVal;
      rData[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const joints = [256, 768];
  joints.forEach((jx) => {
    const drawJoint = (ctx, color, width, offsetX = 0) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      for (let py = 0; py <= H; py += 16) {
        const wobble = (concreteHash(jx + py * 0.1, py * 0.37) - 0.5) * 2.2;
        if (py === 0) ctx.moveTo(jx + offsetX + wobble, py);
        else ctx.lineTo(jx + offsetX + wobble, py);
      }
      ctx.stroke();
    };

    drawJoint(aCtx, 'rgba(218, 213, 204, 0.34)', 7, 3.5);
    drawJoint(aCtx, 'rgba(218, 213, 204, 0.28)', 6, -3.5);
    drawJoint(aCtx, 'rgba(54, 50, 46, 0.78)', 3.2, 0);
    drawJoint(aCtx, 'rgba(30, 27, 25, 0.55)', 1.5, 0);

    drawJoint(bCtx, 'rgb(18, 18, 18)', 4.5, 0);
    drawJoint(bCtx, 'rgb(185, 185, 185)', 2.0, 3.2);
    drawJoint(bCtx, 'rgb(180, 180, 180)', 2.0, -3.2);

    drawJoint(rCtx, 'rgb(252, 252, 252)', 6, 0);
  });

  const cracks = [
    [
      [112, 540],
      [138, 610],
      [152, 690],
      [146, 735],
    ],
    [
      [518, 535],
      [536, 595],
      [564, 668],
      [582, 725],
    ],
    [
      [884, 560],
      [862, 628],
      [848, 704],
    ],
    [
      [390, 220],
      [415, 295],
      [430, 375],
    ],
  ];
  cracks.forEach((pts) => {
    const strokePts = (ctx, col, w) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.beginPath();
      pts.forEach(([px, py], i) => {
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
    };
    strokePts(aCtx, 'rgba(68, 63, 56, 0.34)', 1.6);
    strokePts(bCtx, 'rgb(52, 52, 52)', 2.0);
  });

  for (let i = 0; i < 28; i++) {
    const sx = concreteHash(i * 3.1, 7.7) * W;
    const sy = H * (0.52 + concreteHash(i * 5.3, 2.1) * 0.2);
    const sw = 8 + concreteHash(i * 1.9, 9.4) * 26;
    const sh = 35 + concreteHash(i * 7.2, 4.3) * 95;
    const sg = aCtx.createLinearGradient(sx, sy, sx, sy + sh);
    sg.addColorStop(0, 'rgba(62, 58, 50, 0.22)');
    sg.addColorStop(1, 'rgba(62, 58, 50, 0.0)');
    aCtx.fillStyle = sg;
    aCtx.fillRect(sx - sw * 0.5, sy, sw, sh);
  }

  const configureTex = (canvas, isSRGB) => {
    const tex = new THREE.CanvasTexture(canvas);
    if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace;
    tex.flipY = false;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  };

  return new THREE.MeshStandardMaterial({
    map: configureTex(albedoCanvas, true),
    bumpMap: configureTex(bumpCanvas, false),
    bumpScale: 0.028,
    roughnessMap: configureTex(roughCanvas, false),
    roughness: 0.92,
    metalness: 0.03,
  });
}

// =====================================================
// CUSTOM 2-TIER ROUNDED MARINE DRIVE PARAPET GEOMETRY
// =====================================================
function createMarineParapetGeometry(length = 30.0, segmentsX = 48) {
  const profile = [];
  const pushPt = (z, y, v) => profile.push({ z, y, v });

  const addArc = (cz, cy, radius, startAngle, endAngle, steps, vStart, vEnd) => {
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const ang = startAngle + (endAngle - startAngle) * t;
      const z = cz + Math.cos(ang) * radius;
      const y = cy + Math.sin(ang) * radius;
      const v = vStart + (vEnd - vStart) * t;
      pushPt(z, y, v);
    }
  };

  pushPt(2.19, 0.35, 0.0);
  pushPt(2.19, 0.87, 0.04);
  addArc(2.24, 0.87, 0.05, Math.PI, Math.PI * 0.5, 6, 0.04, 0.08);
  pushPt(2.45, 0.922, 0.19);
  pushPt(2.68, 0.922, 0.31);
  pushPt(2.96, 0.92, 0.44);
  addArc(2.96, 0.86, 0.06, Math.PI * 0.5, 0.42, 8, 0.44, 0.52);
  pushPt(3.07, 0.785, 0.61);
  pushPt(3.15, 0.688, 0.715);
  pushPt(3.166, 0.668, 0.73);
  pushPt(3.188, 0.658, 0.745);
  pushPt(3.212, 0.655, 0.755);
  pushPt(3.35, 0.652, 0.82);
  pushPt(3.485, 0.648, 0.88);
  addArc(3.485, 0.6, 0.048, Math.PI * 0.5, 0.0, 7, 0.88, 0.93);
  pushPt(3.533, 0.53, 0.965);
  pushPt(3.525, 0.44, 1.0);

  const numP = profile.length;
  const cols = segmentsX + 1;
  const positions = new Float32Array(cols * numP * 3);
  const uvs = new Float32Array(cols * numP * 2);
  const indices = [];

  const halfLen = length * 0.5;
  const tileWorldWidth = 3.8;

  for (let i = 0; i <= segmentsX; i++) {
    const fracX = i / segmentsX;
    const x = -halfLen + fracX * length;
    const u = (x + halfLen) / tileWorldWidth;

    for (let j = 0; j < numP; j++) {
      const idx = i * numP + j;
      const pt = profile[j];
      positions[idx * 3] = x;
      positions[idx * 3 + 1] = pt.y;
      positions[idx * 3 + 2] = pt.z;

      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = pt.v;
    }
  }

  for (let i = 0; i < segmentsX; i++) {
    for (let j = 0; j < numP - 1; j++) {
      const a = i * numP + j;
      const b = (i + 1) * numP + j;
      const c = i * numP + (j + 1);
      const d = (i + 1) * numP + (j + 1);

      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createPromenadeWalkwayMesh() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#181513');
  grad.addColorStop(0.24, '#2a2420');
  grad.addColorStop(0.55, '#4c443e');
  grad.addColorStop(1.0, '#5e554d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 6500; i++) {
    ctx.fillStyle =
      Math.random() > 0.5 ? 'rgba(220, 210, 195, 0.05)' : 'rgba(12, 10, 8, 0.08)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(7, 1);

  const geo = new THREE.PlaneGeometry(30, 4.0);
  geo.rotateX(-Math.PI / 2);

  const mesh = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.95,
      metalness: 0.02,
    })
  );
  mesh.position.set(0, 0.445, 5.45);
  return mesh;
}

// =====================================================
// LIVE ULTRA-SLOW MARINE DRIVE SUNSET SKY SHADER
// Sun smoothly sinks toward & behind the sea horizon,
// shifting sky, wispy clouds & glow into deep dusk
// =====================================================
function createMarineSunsetBackdrop() {
  const geo = new THREE.PlaneGeometry(210, 76);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uSunUv: { value: new THREE.Vector2(0.5, 0.55) },
      uSunsetProgress: { value: 0.0 },
      uTime: { value: 0 },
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
      uniform float uSunsetProgress;
      uniform float uTime;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 5; i++) {
          v += a * noise(p);
          p = p * 2.04 + vec2(13.7, 5.3);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        // Sea horizon sits at vUv.y ≈ 0.309 on this backdrop plane
        float horizonY = 0.309;
        float skyH = clamp((vUv.y - horizonY) / 0.56, 0.0, 1.0);
        float p = clamp(uSunsetProgress, 0.0, 1.0);
        // Smooth dimming once sun slips below horizon
        float sunAbove = smoothstep(horizonY - 0.026, horizonY + 0.032, uSunUv.y);
        float deepDusk = smoothstep(0.62, 1.0, p);

        // 1) Smoky Marine Drive Golden-Bronze -> Deep Burnt-Orange & Dusk Twilight
        vec3 horizonMist = mix(vec3(0.35, 0.25, 0.19), vec3(0.40, 0.20, 0.14), p);
        vec3 lowBronze   = mix(vec3(0.46, 0.31, 0.20), vec3(0.44, 0.21, 0.14), p);
        vec3 midAmber    = mix(vec3(0.55, 0.35, 0.19), vec3(0.34, 0.18, 0.16), p);
        vec3 upperSepia  = mix(vec3(0.43, 0.29, 0.18), vec3(0.18, 0.13, 0.17), p);

        // Gentle post-sunset twilight darkening while keeping rich horizon afterglow
        horizonMist = mix(horizonMist, vec3(0.34, 0.16, 0.12), deepDusk * 0.45);
        lowBronze   = mix(lowBronze,   vec3(0.28, 0.14, 0.13), deepDusk * 0.55);
        midAmber    = mix(midAmber,    vec3(0.18, 0.11, 0.14), deepDusk * 0.65);
        upperSepia  = mix(upperSepia,  vec3(0.09, 0.08, 0.14), deepDusk * 0.72);

        vec3 col = mix(horizonMist, lowBronze, smoothstep(0.0, 0.26, skyH));
        col = mix(col, midAmber, smoothstep(0.24, 0.58, skyH));
        col = mix(col, upperSepia, smoothstep(0.62, 1.0, skyH));

        // Aspect-corrected distance to live descending sun
        vec2 d = (vUv - uSunUv) * vec2(2.76, 1.0);
        float dist = length(d);

        // Warm golden-amber -> fiery sunset orange atmospheric bloom
        float pulse = 0.98 + 0.02 * sin(uTime * 0.45);
        vec3 wideCol = mix(vec3(0.82, 0.42, 0.08), vec3(0.92, 0.32, 0.07), p);
        vec3 midCol  = mix(vec3(1.00, 0.52, 0.06), vec3(1.00, 0.36, 0.05), p);
        float glowStrength = mix(0.42, 1.0, sunAbove);

        float wideAmber = exp(-dist * 2.2) * 0.48 * pulse * glowStrength;
        float midOrange = exp(-dist * 6.4) * 0.65 * pulse * glowStrength;
        col += wideCol * wideAmber;
        col += midCol * midOrange;

        // Warm afterglow belt hugging the horizon beneath the setting sun
        float horizCenter = exp(-pow((vUv.x - uSunUv.x) * 3.4, 2.0));
        float horizBelt = exp(-abs(vUv.y - horizonY) * 14.0);
        col += mix(vec3(0.45, 0.22, 0.06), vec3(0.72, 0.28, 0.08), p) * horizCenter * horizBelt * (0.35 + 0.35 * p);

        // 2) Thin Horizontal Wispy Sunset Cloud Streaks
        vec2 wispUv1 = vec2(vUv.x * 6.4 + uTime * 0.0022, (vUv.y - 0.54) * 32.0);
        float warp1 = fbm(wispUv1 * vec2(0.55, 0.45) + vec2(3.1, 1.7));
        float c1 = fbm(wispUv1 + vec2(warp1 * 1.4, warp1 * 0.35));
        float wispMask1 = smoothstep(0.47, 0.78, c1);

        // Cloud bands stay in the sky while catching dynamic light as the sun drops past them
        float sunCloudBand = exp(-pow((vUv.y - 0.57) * 13.5, 2.0));
        float midCloudBand = exp(-pow((vUv.y - 0.44) * 16.0, 2.0)) * 0.65;
        float upperBand    = exp(-pow((vUv.y - 0.64) * 16.0, 2.0)) * 0.75;
        float horizSpread  = exp(-pow((vUv.x - uSunUv.x) * 2.1, 2.0)) * 0.72 + 0.28;
        float upperCloudDensity = wispMask1 * clamp(sunCloudBand + midCloudBand + upperBand, 0.0, 1.0) * horizSpread;

        float sunGlowProx = exp(-dist * 3.8) * mix(0.45, 1.0, sunAbove);
        vec3 cloudDark = mix(vec3(0.27, 0.17, 0.11), vec3(0.17, 0.11, 0.12), p);
        vec3 cloudFire = mix(vec3(1.00, 0.50, 0.05), vec3(1.00, 0.36, 0.07), p);
        vec3 cloudGold = mix(vec3(1.00, 0.84, 0.30), vec3(1.00, 0.62, 0.18), p);

        float edgeLit = smoothstep(0.47, 0.66, c1) * (1.0 - smoothstep(0.72, 0.86, c1) * 0.45);
        vec3 upperCloudCol = mix(cloudDark, cloudFire, smoothstep(0.06, 0.62, sunGlowProx));
        upperCloudCol = mix(upperCloudCol, cloudGold, pow(sunGlowProx, 1.55) * edgeLit * 0.92);

        float coreClear = smoothstep(0.020, 0.062, dist);
        col = mix(col, upperCloudCol, upperCloudDensity * (0.42 + 0.46 * coreClear));

        // Secondary faint horizontal smoky cloud streaks lower above the horizon
        vec2 wispUv2 = vec2(vUv.x * 5.2 - uTime * 0.0014 + 4.2, (vUv.y - horizonY) * 28.0);
        float c2 = fbm(wispUv2);
        float lowWispMask = smoothstep(0.55, 0.80, c2);
        float lowBand = exp(-pow((vUv.y - (horizonY + 0.10)) * 22.0, 2.0));
        vec3 lowCloudCol = mix(
          vec3(0.26, 0.16, 0.12),
          mix(vec3(0.88, 0.45, 0.12), vec3(1.00, 0.44, 0.10), p),
          exp(-dist * 2.8) * glowStrength
        );
        col = mix(col, lowCloudCol, lowWispMask * lowBand * 0.48);

        // 3) Crisp Glowing Sunset Sun Disc (clipped cleanly by the sea horizon as it sets!)
        float aboveHorizon = smoothstep(horizonY - 0.002, horizonY + 0.005, vUv.y);
        float tightCorona = exp(-dist * 23.0) * 1.10 * mix(0.25, 1.0, sunAbove);
        float fieryRim    = exp(-dist * 11.0) * 0.58 * mix(0.35, 1.0, sunAbove);
        float sunDisc     = (1.0 - smoothstep(0.023, 0.031, dist)) * aboveHorizon;

        vec3 coronaCol = mix(vec3(1.00, 0.82, 0.34), vec3(1.00, 0.56, 0.14), p);
        vec3 discCol   = mix(vec3(1.00, 0.99, 0.92), vec3(1.00, 0.78, 0.42), smoothstep(0.35, 0.95, p));

        col += vec3(1.00, 0.42, 0.04) * fieryRim * (0.35 + 0.65 * aboveHorizon);
        col += coronaCol * tightCorona * (0.20 + 0.80 * aboveHorizon);
        col = mix(col, discCol, sunDisc);

        // Natural soft atmospheric edge darkening
        float edgeDim = smoothstep(0.20, 0.56, abs(vUv.x - 0.5));
        col *= (1.0 - edgeDim * 0.22);

        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `,
    depthWrite: false,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(0, 14.5, -62.0);
  return { mesh, material: mat };
}

// =====================================================
// ARABIAN SEA — MOODY BRONZE WATER + LIVE SUNSET
// MOLTEN-GOLD GLITTERING SUN REFLECTION PATH
// =====================================================
function createMarineArabianSea() {
  const geo = new THREE.PlaneGeometry(190, 56, 128, 64);
  geo.rotateX(-Math.PI / 2);

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSunsetProgress: { value: 0.0 },
      uSunAbove: { value: 1.0 },
    },
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying float vWave;

      void main() {
        vUv = uv;
        vec3 pos = position;

        float w1 = sin(pos.z * 0.8 - uTime * 1.15 + pos.x * 0.14) * 0.04;
        float w2 = cos(pos.z * 1.7 - uTime * 1.8 - pos.x * 0.24) * 0.02;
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
      uniform float uSunsetProgress;
      uniform float uSunAbove;
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying float vWave;

      void main() {
        float depth = vUv.y; // 0 = near seawall, 1 = far horizon
        float distFromSunX = abs(vWorldPos.x);
        float p = clamp(uSunsetProgress, 0.0, 1.0);
        float dusk = smoothstep(0.65, 1.0, p);

        // Moody warm sepia-bronze sea deepening gradually as sun sets
        vec3 nearSea = mix(vec3(0.21, 0.17, 0.12), vec3(0.12, 0.10, 0.11), dusk);
        vec3 midSea  = mix(vec3(0.31, 0.24, 0.17), vec3(0.20, 0.13, 0.12), dusk);
        vec3 farSea  = mix(vec3(0.36, 0.26, 0.19), vec3(0.30, 0.16, 0.13), dusk);

        vec3 col = mix(nearSea, midSea, smoothstep(0.0, 0.55, depth));
        col = mix(col, farSea, smoothstep(0.55, 1.0, depth));

        // Fine horizontal coastal ripples & subtle dark wave troughs
        float zCoord = vWorldPos.z;
        float xCoord = vWorldPos.x;
        float r1 = sin(zCoord * 3.1 - uTime * 1.35 + sin(xCoord * 0.55 + uTime * 0.3) * 1.1);
        float r2 = cos(zCoord * 6.8 - uTime * 2.1 - cos(xCoord * 0.9 - uTime * 0.4) * 0.95);
        float r3 = sin(zCoord * 13.5 + xCoord * 1.4 - uTime * 2.8);
        float ripple = r1 * 0.45 + r2 * 0.35 + r3 * 0.20;

        col += vec3(0.085, 0.062, 0.032) * smoothstep(0.05, 0.85, ripple) * mix(0.65, 1.0, uSunAbove);
        col -= vec3(0.075, 0.058, 0.040) * smoothstep(-0.05, -0.82, ripple);
        col -= vec3(0.03, 0.025, 0.02) * smoothstep(0.02, -0.04, vWave);

        // Molten-gold sun reflection column intensifies & warms as sun approaches horizon
        float pathWidth = mix(0.62, 3.1, 1.0 - depth);
        float coreBand = exp(-(distFromSunX * distFromSunX) / (pathWidth * pathWidth * 0.32));
        float midBand  = exp(-(distFromSunX * distFromSunX) / (pathWidth * pathWidth * 1.45));
        float wideWash = exp(-(distFromSunX * distFromSunX) / (pathWidth * pathWidth * 6.0));

        float glintWave1 = pow(max(0.0, 0.5 + 0.5 * sin(zCoord * 8.2 - uTime * 2.4 + sin(xCoord * 2.6 + zCoord * 0.4) * 1.5)), 4.2);
        float glintWave2 = pow(max(0.0, 0.5 + 0.5 * cos(zCoord * 16.5 - uTime * 3.3 - sin(xCoord * 3.4) * 1.2)), 6.0);
        float glintWave3 = pow(max(0.0, 0.5 + 0.5 * sin(zCoord * 24.0 + xCoord * 2.1 - uTime * 3.8)), 7.5);
        float glints = clamp(glintWave1 * 0.65 + glintWave2 * 0.72 + glintWave3 * 0.58, 0.0, 1.0);

        vec3 warmAmber  = mix(vec3(0.88, 0.48, 0.12), vec3(0.95, 0.34, 0.08), p);
        vec3 moltenGold = mix(vec3(1.00, 0.72, 0.18), vec3(1.00, 0.50, 0.12), p);
        vec3 whiteSpark = mix(vec3(1.00, 0.97, 0.74), vec3(1.00, 0.78, 0.40), p);

        // Reflection gently softens to warm copper dusk afterglow once sun dips below horizon
        float reflStrength = mix(0.32, 1.08, uSunAbove);

        col += warmAmber * wideWash * 0.16 * reflStrength;
        col += warmAmber * midBand * (0.20 + 0.45 * glintWave1) * reflStrength;
        col += mix(moltenGold, whiteSpark, pow(glints, 1.4)) * coreBand * (0.24 + 1.38 * glints) * reflStrength;

        // Seamless smoky horizon mist matching the live setting sky
        float centerHorizon = exp(-pow(distFromSunX * 0.075, 2.0));
        vec3 sideFog   = mix(vec3(0.35, 0.25, 0.19), vec3(0.30, 0.15, 0.12), dusk);
        vec3 centerFog = mix(vec3(0.56, 0.35, 0.18), vec3(0.56, 0.24, 0.11), p);
        vec3 horizonFog = mix(sideFog, centerFog, centerHorizon);
        col = mix(col, horizonFog, smoothstep(0.82, 1.0, depth) * 0.86);

        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(0, 0.02, -29.5);
  return { mesh, material: mat };
}

// =====================================================
// 5 SLEEK SEAGULL SILHOUETTE BIRDS (EXACT REFERENCE SHAPE)
// Smooth arched M-shaped gull wings, compact dark torso,
// razor-sharp tapered wingtips, flying strictly LEFT -> RIGHT
// =====================================================
function createSunsetBirds() {
  const flockGroup = new THREE.Group();

  // Exact deep backlit charcoal-silhouette tone matching reference photo
  const birdMat = new THREE.MeshBasicMaterial({
    color: 0x1a1518,
    side: THREE.DoubleSide,
    toneMapped: false,
  });

  // Compact teardrop gull torso (slightly pointed lower beak/tail profile)
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-0.075, 0.03);
  bodyShape.quadraticCurveTo(0.0, 0.065, 0.075, 0.03);
  bodyShape.quadraticCurveTo(0.1, -0.025, 0.075, -0.095);
  bodyShape.quadraticCurveTo(0.035, -0.145, 0.005, -0.142);
  bodyShape.lineTo(-0.025, -0.175); // Subtle angled beak/tail silhouette tip
  bodyShape.lineTo(-0.032, -0.13);
  bodyShape.quadraticCurveTo(-0.09, -0.09, -0.088, -0.015);
  bodyShape.closePath();
  const bodyGeo = new THREE.ShapeGeometry(bodyShape, 12);

  // Dynamic smooth curved ribbon geometry for one sleek gull wing (20 smooth segments)
  const WING_SEGS = 20;
  const createDynamicWing = (side) => {
    const vertCount = (WING_SEGS + 1) * 2;
    const positions = new Float32Array(vertCount * 3);
    const indices = [];
    for (let i = 0; i < WING_SEGS; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }

    const geo = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(positions, 3);
    posAttr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', posAttr);
    geo.setIndex(indices);

    const mesh = new THREE.Mesh(geo, birdMat);
    mesh.frustumCulled = false;

    const updateWing = (flapPhase, flapAmt, archStyle) => {
      const arr = posAttr.array;

      for (let i = 0; i <= WING_SEGS; i++) {
        const u = i / WING_SEGS; // 0 = shoulder, 1 = sharp pointed tip

        // Slight natural perspective foreshortening on the right (leading) vs left wing
        const lengthScale = side > 0 ? 1.03 : 0.96;

        // 1) Classic graceful gull M-arch glide shape (exact match to reference birds)
        const wristRise = Math.sin(Math.min(1, u / 0.42) * Math.PI * 0.5) * (0.14 + archStyle * 0.04);
        const outerSweep = -Math.pow(Math.max(0, u - 0.34) / 0.66, 1.38) * (0.31 + archStyle * 0.1);
        const glideY = 0.02 + wristRise * (1.0 - u * 0.22) + outerSweep;

        // 2) Fluid wave-like seagull wingbeat (wrist leads, sharp tip trails smoothly)
        const innerStroke = Math.sin(flapPhase) * 0.34 * Math.pow(u, 0.85);
        const outerLag =
          Math.sin(flapPhase - 1.25) * 0.38 * Math.pow(Math.max(0, u - 0.26) / 0.74, 1.25);
        const flapY = 0.02 + wristRise * 0.55 + innerStroke + outerLag - u * 0.06;

        const wy = THREE.MathUtils.lerp(glideY, flapY, flapAmt);

        // Natural span compression when wing bends strongly up/down
        const bend = Math.abs(wy - 0.02);
        const wx = side * (0.048 + u * 0.96 * lengthScale * (1.0 - Math.min(0.16, bend * 0.22)));

        // Sleek narrow gull wing profile tapering cleanly to a razor-sharp tip
        const thickness =
          (0.062 * Math.pow(1.0 - u, 0.72) + 0.015 * Math.sin(u * Math.PI)) *
          (1.0 - Math.pow(u, 4.2));

        // Slight organic wingtip curve in Z for realistic 3D depth
        const wz = -u * u * 0.04;

        const topIdx = i * 6;
        const botIdx = topIdx + 3;

        arr[topIdx] = wx;
        arr[topIdx + 1] = wy + thickness * 0.58;
        arr[topIdx + 2] = wz;

        arr[botIdx] = wx;
        arr[botIdx + 1] = wy - thickness * 0.42;
        arr[botIdx + 2] = wz;
      }

      posAttr.needsUpdate = true;
    };

    return { mesh, updateWing };
  };

  // Exactly 5 calm birds gliding & flapping strictly LEFT -> RIGHT across the sunset sky
  const birdConfigs = [
    { startX: -12.5, y: 6.45, z: -18.5, scale: 0.74, speed: 0.78, span: 44, flapRate: 3.1, glideBias: 0.58, archStyle: 0.85, baseBank: -0.09, phase: 0.3 },
    { startX: -3.2,  y: 4.85, z: -20.5, scale: 0.62, speed: 0.72, span: 48, flapRate: 3.4, glideBias: 0.42, archStyle: 0.55, baseBank: 0.14,  phase: 2.1 },
    { startX: -18.0, y: 3.95, z: -22.0, scale: 0.50, speed: 0.76, span: 50, flapRate: 3.6, glideBias: 0.68, archStyle: 0.25, baseBank: -0.04, phase: 4.2 },
    { startX: 5.0,   y: 8.15, z: -27.0, scale: 0.54, speed: 0.64, span: 58, flapRate: 3.3, glideBias: 0.52, archStyle: 0.7,  baseBank: -0.11, phase: 1.4 },
    { startX: -22.0, y: 7.40, z: -29.5, scale: 0.46, speed: 0.60, span: 62, flapRate: 3.7, glideBias: 0.6,  archStyle: 0.4,  baseBank: 0.08,  phase: 5.1 },
  ];

  const birds = birdConfigs.map((cfg) => {
    const bird = new THREE.Group();

    const body = new THREE.Mesh(bodyGeo, birdMat);
    bird.add(body);

    const leftWing = createDynamicWing(-1);
    const rightWing = createDynamicWing(1);
    bird.add(leftWing.mesh, rightWing.mesh);

    bird.scale.setScalar(cfg.scale);
    flockGroup.add(bird);

    return {
      mesh: bird,
      leftWing,
      rightWing,
      cfg,
      startOffset: cfg.startX + cfg.span * 0.5,
    };
  });

  return {
    group: flockGroup,
    update(time) {
      for (let i = 0; i < birds.length; i++) {
        const b = birds[i];
        const { cfg } = b;
        const t = time + cfg.phase * 2.8;

        // Strictly LEFT -> RIGHT smooth wrap across the sky
        const wrapped = ((b.startOffset + time * cfg.speed) % cfg.span + cfg.span) % cfg.span;
        const x = wrapped - cfg.span * 0.5;

        // Calm thermal height drift
        const bobY = Math.sin(t * 0.48) * 0.34 + Math.cos(t * 0.24) * 0.18;

        // Natural seagull rhythm: a few graceful flaps, then extended smooth M-arch glide
        const glideCycle = 0.5 + 0.5 * Math.sin(t * 0.62 + cfg.phase);
        const flapAmt = THREE.MathUtils.smoothstep(
          glideCycle,
          cfg.glideBias * 0.68,
          cfg.glideBias * 0.68 + 0.26
        );
        const flapPhase = t * cfg.flapRate;

        b.leftWing.updateWing(flapPhase, flapAmt, cfg.archStyle);
        b.rightWing.updateWing(flapPhase, flapAmt, cfg.archStyle);

        // Subtle lift impulse during downstroke
        const strokeLift = -Math.sin(flapPhase) * 0.032 * flapAmt * cfg.scale;

        b.mesh.position.set(x, cfg.y + bobY + strokeLift, cfg.z);
        // Gentle banking angle like the reference sunset birds
        b.mesh.rotation.z = cfg.baseBank + Math.sin(t * 0.42) * 0.07;
        b.mesh.rotation.y = -0.18 + Math.sin(t * 0.35) * 0.05;
      }
    },
  };
}

// =====================================================
// RIGHT-SIDE MALABAR HILL + MUMBAI SKYLINE BUILDINGS
// Smoky sunset bronze silhouette blending into horizon mist
// =====================================================
function createMalabarHillSkyline() {
  const W = 2048;
  const H = 512;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const pxPerUnit = W / 48.0;
  const toX = (wx) => (wx - 3.5) * pxPerUnit;
  const toY = (wy) => H - (wy + 0.05) * pxPerUnit;

  const drawTower = ({
    x,
    w,
    h,
    baseY = 1.0,
    layer = 'front',
    slantedTop = 0,
    stepRight = null,
    spire = 0,
  }) => {
    const left = toX(x);
    const width = w * pxPerUnit;
    const top = toY(h);
    const bottom = toY(baseY - 0.55);
    const height = bottom - top;

    const grad = ctx.createLinearGradient(left, top, left, bottom);
    if (layer === 'back') {
      grad.addColorStop(0.0, 'rgba(96, 70, 52, 0.48)');
      grad.addColorStop(0.55, 'rgba(84, 60, 45, 0.56)');
      grad.addColorStop(1.0, 'rgba(68, 48, 36, 0.66)');
    } else {
      grad.addColorStop(0.0, 'rgba(78, 56, 42, 0.68)');
      grad.addColorStop(0.5, 'rgba(66, 47, 36, 0.78)');
      grad.addColorStop(1.0, 'rgba(54, 38, 30, 0.85)');
    }

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(left, bottom);
    ctx.lineTo(left, top + (slantedTop < 0 ? -slantedTop * pxPerUnit : 0));
    ctx.lineTo(left + width, top + (slantedTop > 0 ? slantedTop * pxPerUnit : 0));
    ctx.lineTo(left + width, bottom);
    ctx.closePath();
    ctx.fill();

    if (stepRight) {
      const sw = stepRight.w * pxPerUnit;
      const st = toY(stepRight.h);
      ctx.fillStyle =
        layer === 'back' ? 'rgba(82, 58, 44, 0.48)' : 'rgba(62, 44, 34, 0.70)';
      ctx.fillRect(left + width - 1, st, sw, bottom - st);
    }

    const rimGrad = ctx.createLinearGradient(left, top, left + Math.max(8, width * 0.28), top);
    rimGrad.addColorStop(
      0.0,
      layer === 'back' ? 'rgba(218, 146, 74, 0.14)' : 'rgba(235, 158, 78, 0.20)'
    );
    rimGrad.addColorStop(1.0, 'rgba(235, 158, 78, 0.0)');
    ctx.fillStyle = rimGrad;
    ctx.fillRect(left, top + Math.abs(slantedTop) * pxPerUnit, Math.max(8, width * 0.28), height);

    if (width > 34) {
      ctx.fillStyle = 'rgba(42, 30, 24, 0.18)';
      ctx.fillRect(left + width * 0.56, top + 6, Math.max(2, width * 0.06), height - 10);
    }

    if (spire > 0) {
      const spX = left + width * 0.45;
      ctx.strokeStyle = 'rgba(78, 56, 42, 0.62)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(spX, top);
      ctx.lineTo(spX, top - spire * pxPerUnit);
      ctx.stroke();
    }
  };

  const backTowers = [
    { x: 23.0, w: 1.1, h: 2.35, layer: 'back' },
    { x: 25.0, w: 1.4, h: 2.8, layer: 'back' },
    { x: 28.0, w: 1.5, h: 2.6, layer: 'back' },
    { x: 32.2, w: 1.25, h: 3.7, layer: 'back' },
    { x: 34.0, w: 1.35, h: 3.1, layer: 'back' },
    { x: 38.0, w: 1.4, h: 4.5, layer: 'back' },
    { x: 40.8, w: 1.6, h: 4.0, layer: 'back' },
    { x: 44.2, w: 1.7, h: 4.6, layer: 'back' },
    { x: 47.6, w: 1.8, h: 3.9, layer: 'back' },
  ];
  backTowers.forEach(drawTower);

  const mainTowers = [
    { x: 16.6, w: 1.95, h: 2.65, layer: 'front' },
    { x: 19.3, w: 0.9, h: 1.95, layer: 'back' },
    { x: 20.8, w: 1.32, h: 3.75, slantedTop: -0.08, layer: 'front' },
    { x: 23.8, w: 1.35, h: 2.45, layer: 'front' },
    {
      x: 25.9,
      w: 1.38,
      h: 7.45,
      layer: 'front',
      stepRight: { w: 1.55, h: 2.95 },
    },
    { x: 29.7, w: 1.22, h: 4.95, slantedTop: -0.14, layer: 'front' },
    {
      x: 30.85,
      w: 1.42,
      h: 6.15,
      slantedTop: -0.18,
      spire: 0.55,
      layer: 'front',
      stepRight: { w: 0.95, h: 3.65 },
    },
    {
      x: 34.4,
      w: 2.15,
      h: 6.85,
      slantedTop: 0.06,
      layer: 'front',
      stepRight: { w: 1.2, h: 5.05 },
    },
    { x: 38.4, w: 1.28, h: 4.2, layer: 'front' },
    { x: 40.0, w: 1.55, h: 5.55, slantedTop: -0.1, layer: 'front' },
    { x: 42.3, w: 1.4, h: 3.85, layer: 'front' },
    { x: 44.0, w: 1.85, h: 6.05, layer: 'front', stepRight: { w: 1.1, h: 4.35 } },
    { x: 47.4, w: 1.65, h: 4.9, layer: 'front' },
    { x: 49.5, w: 1.9, h: 5.4, layer: 'front' },
  ];
  mainTowers.forEach(drawTower);

  const coastGrad = ctx.createLinearGradient(0, toY(1.9), 0, H);
  coastGrad.addColorStop(0.0, 'rgba(66, 48, 36, 0.80)');
  coastGrad.addColorStop(0.65, 'rgba(56, 40, 31, 0.86)');
  coastGrad.addColorStop(1.0, 'rgba(48, 35, 28, 0.90)');

  ctx.fillStyle = coastGrad;
  ctx.beginPath();
  ctx.moveTo(toX(4.1), H);
  ctx.quadraticCurveTo(toX(4.4), toY(0.95), toX(5.6), toY(1.22));

  for (let wx = 6.0; wx <= 51.5; wx += 0.65) {
    const hillRise = Math.min(0.45, Math.max(0, (wx - 12.0) * 0.018));
    const treeBump =
      Math.sin(wx * 1.45) * 0.09 +
      Math.sin(wx * 3.7 + 1.2) * 0.055 +
      Math.cos(wx * 6.3) * 0.03;
    const wy = 1.22 + hillRise + treeBump;
    ctx.lineTo(toX(wx), toY(wy));
  }

  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();

  ctx.globalCompositeOperation = 'source-atop';
  const mistGrad = ctx.createLinearGradient(0, toY(3.2), 0, H);
  mistGrad.addColorStop(0.0, 'rgba(138, 96, 62, 0.0)');
  mistGrad.addColorStop(0.62, 'rgba(126, 86, 58, 0.22)');
  mistGrad.addColorStop(1.0, 'rgba(108, 76, 54, 0.42)');
  ctx.fillStyle = mistGrad;
  ctx.fillRect(0, 0, W, H);

  const sunHaze = ctx.createLinearGradient(toX(4.0), 0, toX(24.0), 0);
  sunHaze.addColorStop(0.0, 'rgba(195, 130, 68, 0.28)');
  sunHaze.addColorStop(1.0, 'rgba(195, 130, 68, 0.0)');
  ctx.fillStyle = sunHaze;
  ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'source-over';

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;

  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(48.0, 12.0),
    new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    })
  );
  mesh.position.set(27.5, 5.95, -52.5);
  return mesh;
}

// =====================================================
// DISTANT TALL SHIP SVG LOADER
// =====================================================
function createTallShipSVG(svgUrl = '/tall_ship_color.svg') {
  const shipGroup = new THREE.Group();

  const shipHeight = 2.8;
  const mat = new THREE.MeshBasicMaterial({
    transparent: true,
    alphaTest: 0.02,
    color: 0xffffff,
    side: THREE.DoubleSide,
    toneMapped: false,
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(shipHeight * 1.45, shipHeight), mat);
  mesh.position.set(0, shipHeight * 0.5 - 0.06, 0);
  mesh.visible = false;
  shipGroup.add(mesh);

  const wake = new THREE.Mesh(
    new THREE.PlaneGeometry(3.0, 0.09),
    new THREE.MeshBasicMaterial({
      color: 0xdca058,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
    })
  );
  wake.rotation.x = -Math.PI / 2;
  wake.position.set(-2.6, 0.02, 0);
  shipGroup.add(wake);

  fetch(svgUrl)
    .then((res) => res.text())
    .then((rawSvg) => {
      let svgText = rawSvg.replace(
        /<(?:rect|path)\b[^>]*fill\s*=\s*["'](?:#fff(?:fff)?|white)["'][^>]*\/?>/gi,
        ''
      );

      let intrinsicW = 1536;
      let intrinsicH = 1024;
      const vbMatch = svgText.match(
        /viewBox\s*=\s*["']\s*[\d.-]+[\s,]+[\d.-]+[\s,]+([\d.]+)[\s,]+([\d.]+)\s*["']/i
      );
      if (vbMatch) {
        intrinsicW = parseFloat(vbMatch[1]) || intrinsicW;
        intrinsicH = parseFloat(vbMatch[2]) || intrinsicH;
      } else {
        const wM = svgText.match(/\bwidth\s*=\s*["']([\d.]+)/i);
        const hM = svgText.match(/\bheight\s*=\s*["']([\d.]+)/i);
        if (wM && hM) {
          intrinsicW = parseFloat(wM[1]) || intrinsicW;
          intrinsicH = parseFloat(hM[1]) || intrinsicH;
          svgText = svgText.replace(
            /<svg\b([^>]*)>/i,
            `<svg$1 viewBox="0 0 ${intrinsicW} ${intrinsicH}">`
          );
        }
      }

      const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
      const blobUrl = URL.createObjectURL(blob);
      const img = new Image();

      img.onload = () => {
        URL.revokeObjectURL(blobUrl);

        const maxDim = 1536;
        const natW = img.naturalWidth || intrinsicW;
        const natH = img.naturalHeight || intrinsicH;
        const scale = maxDim / Math.max(natW, natH);
        const w = Math.max(1, Math.round(natW * scale));
        const h = Math.max(1, Math.round(natH * scale));

        const workCanvas = document.createElement('canvas');
        workCanvas.width = w;
        workCanvas.height = h;
        const ctx = workCanvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, w, h);

        const imgData = ctx.getImageData(0, 0, w, h);
        const data = imgData.data;

        const cornerIsWhite =
          data[3] > 240 && data[0] > 248 && data[1] > 248 && data[2] > 248;
        if (cornerIsWhite) {
          for (let i = 0; i < data.length; i += 4) {
            if (data[i] > 246 && data[i + 1] > 246 && data[i + 2] > 246) {
              data[i + 3] = 0;
            }
          }
          ctx.putImageData(imgData, 0, 0);
        }

        let minX = w;
        let minY = h;
        let maxX = 0;
        let maxY = 0;
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            if (data[(y * w + x) * 4 + 3] > 15) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        const cropW = Math.max(1, maxX - minX + 1);
        const cropH = Math.max(1, maxY - minY + 1);

        const finalCanvas = document.createElement('canvas');
        finalCanvas.width = cropW;
        finalCanvas.height = cropH;
        const fCtx = finalCanvas.getContext('2d');
        fCtx.drawImage(workCanvas, minX, minY, cropW, cropH, 0, 0, cropW, cropH);

        const tex = new THREE.CanvasTexture(finalCanvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        tex.needsUpdate = true;

        const aspect = cropW / cropH;
        const shipWidth = shipHeight * aspect;
        mesh.geometry.dispose();
        mesh.geometry = new THREE.PlaneGeometry(shipWidth, shipHeight);
        mesh.position.set(0, shipHeight * 0.5 - 0.06, 0);
        wake.position.set(-shipWidth * 0.62, 0.02, 0);
        mat.map = tex;
        mat.needsUpdate = true;
        mesh.visible = true;
      };

      img.src = blobUrl;
    })
    .catch((err) => console.error('Failed to load tall ship SVG:', err));

  return shipGroup;
}

// =====================================================
// COUPLE SVG LOADER (Auto Background & Floor Removed)
// =====================================================
function createMarineDriveCoupleSVG(svgUrl = '/couple.svg') {
  const coupleGroup = new THREE.Group();

  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 64;
  const sCtx = shadowCanvas.getContext('2d');
  const sGrad = sCtx.createRadialGradient(128, 32, 10, 128, 32, 122);
  sGrad.addColorStop(0.0, 'rgba(30, 22, 16, 0.62)');
  sGrad.addColorStop(0.62, 'rgba(30, 22, 16, 0.26)');
  sGrad.addColorStop(1.0, 'rgba(30, 22, 16, 0.0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 256, 64);

  const shadowMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.52, 0.42),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(shadowCanvas),
      transparent: true,
      depthWrite: false,
    })
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.set(0, 0.009, 0.03);
  coupleGroup.add(shadowMesh);

  const coupleHeight = 1.48;
  const mat = new THREE.MeshBasicMaterial({
    transparent: true,
    alphaTest: 0.04,
    color: 0xeac096,
    side: THREE.DoubleSide,
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.3, coupleHeight), mat);
  mesh.position.set(0, coupleHeight * 0.5 - 0.04, 0);
  mesh.visible = false;
  coupleGroup.add(mesh);

  fetch(svgUrl)
    .then((res) => res.text())
    .then((rawSvg) => {
      let svgText = rawSvg.replace(
        /<(?:path|rect)\b[^>]*fill\s*=\s*["']#efecdf["'][^>]*\/?>/gi,
        ''
      );

      if (!/viewBox\s*=/i.test(svgText)) {
        svgText = svgText.replace(/<svg\b([^>]*)>/i, (full, attrs) => {
          const wM = attrs.match(/\bwidth\s*=\s*["'](\d+(?:\.\d+)?)/i);
          const hM = attrs.match(/\bheight\s*=\s*["'](\d+(?:\.\d+)?)/i);
          return wM && hM ? `<svg${attrs} viewBox="0 0 ${wM[1]} ${hM[1]}">` : full;
        });
      }

      const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
      const blobUrl = URL.createObjectURL(blob);
      const img = new Image();

      img.onload = () => {
        URL.revokeObjectURL(blobUrl);

        const maxDim = 1024;
        const natW = img.naturalWidth || maxDim;
        const natH = img.naturalHeight || maxDim;
        const scale = Math.min(1, maxDim / Math.max(natW, natH));
        const w = Math.max(1, Math.round(natW * scale));
        const h = Math.max(1, Math.round(natH * scale));

        const workCanvas = document.createElement('canvas');
        workCanvas.width = w;
        workCanvas.height = h;
        const ctx = workCanvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, w, h);

        const imgData = ctx.getImageData(0, 0, w, h);
        const data = imgData.data;

        const queue = new Int32Array(w * h);
        const visited = new Uint8Array(w * h);

        const runFloodFill = (seeds, shouldClear, minY = 0) => {
          let head = 0;
          let tail = 0;
          for (let i = 0; i < seeds.length; i++) {
            const idx = seeds[i];
            if (!visited[idx] && shouldClear(idx)) {
              visited[idx] = 1;
              queue[tail++] = idx;
            }
          }
          while (head < tail) {
            const cur = queue[head++];
            data[cur * 4 + 3] = 0;

            const x = cur % w;
            const y = (cur - x) / w;

            if (x > 0) {
              const n = cur - 1;
              if (!visited[n] && shouldClear(n)) {
                visited[n] = 1;
                queue[tail++] = n;
              }
            }
            if (x + 1 < w) {
              const n = cur + 1;
              if (!visited[n] && shouldClear(n)) {
                visited[n] = 1;
                queue[tail++] = n;
              }
            }
            if (y > minY) {
              const n = cur - w;
              if (!visited[n] && shouldClear(n)) {
                visited[n] = 1;
                queue[tail++] = n;
              }
            }
            if (y + 1 < h) {
              const n = cur + w;
              if (!visited[n] && shouldClear(n)) {
                visited[n] = 1;
                queue[tail++] = n;
              }
            }
          }
        };

        const bgSeeds = [];
        for (let x = 0; x < w; x++) bgSeeds.push(x);
        for (let y = 0; y < h; y++) {
          bgSeeds.push(y * w);
          bgSeeds.push(y * w + (w - 1));
        }
        runFloodFill(bgSeeds, (idx) => {
          const p = idx * 4;
          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];
          const a = data[p + 3];
          if (a < 25) return true;
          return r > 224 && g > 220 && b > 205 && Math.abs(r - g) <= 9 && r - b <= 24;
        });

        visited.fill(0);
        const floorMinY = Math.floor(h * 0.83);
        const floorSeeds = [];
        for (let x = 0; x < w; x++) floorSeeds.push((h - 1) * w + x);
        for (let y = floorMinY; y < h; y++) {
          floorSeeds.push(y * w);
          floorSeeds.push(y * w + (w - 1));
        }
        runFloodFill(
          floorSeeds,
          (idx) => {
            const p = idx * 4;
            const r = data[p];
            const g = data[p + 1];
            const b = data[p + 2];
            const a = data[p + 3];
            if (a < 25) return true;
            return r > 125 && g > 112 && b > 98 && r + g + b > 370;
          },
          floorMinY
        );

        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const idx = y * w + x;
            const p = idx * 4;
            if (data[p + 3] === 0) continue;
            const touchesEmpty =
              data[(idx - 1) * 4 + 3] === 0 ||
              data[(idx + 1) * 4 + 3] === 0 ||
              data[(idx - w) * 4 + 3] === 0 ||
              data[(idx + w) * 4 + 3] === 0;
            if (
              touchesEmpty &&
              data[p] > 210 &&
              data[p + 1] > 205 &&
              data[p + 2] > 190 &&
              Math.abs(data[p] - data[p + 1]) <= 12
            ) {
              data[p + 3] = 0;
            }
          }
        }

        ctx.putImageData(imgData, 0, 0);

        let minX = w;
        let minY = h;
        let maxX = 0;
        let maxY = 0;
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            if (data[(y * w + x) * 4 + 3] > 25) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        const cropW = Math.max(1, maxX - minX + 1);
        const cropH = Math.max(1, maxY - minY + 1);

        const finalCanvas = document.createElement('canvas');
        finalCanvas.width = cropW;
        finalCanvas.height = cropH;
        const fCtx = finalCanvas.getContext('2d');
        fCtx.drawImage(workCanvas, minX, minY, cropW, cropH, 0, 0, cropW, cropH);

        const tex = new THREE.CanvasTexture(finalCanvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        tex.needsUpdate = true;

        const aspect = cropW / cropH;
        mesh.geometry.dispose();
        mesh.geometry = new THREE.PlaneGeometry(coupleHeight * aspect, coupleHeight);
        mesh.position.set(0, coupleHeight * 0.5 - 0.03, 0);
        mat.map = tex;
        mat.needsUpdate = true;
        mesh.visible = true;
      };

      img.src = blobUrl;
    })
    .catch((err) => console.error('Failed to load couple SVG:', err));

  return { group: coupleGroup, mesh, material: mat };
}

export function createMarineDriveScene() {
  const root = new THREE.Group();

  // 1) Live Slow-Setting Golden-Bronze Sunset Sky + Wispy Clouds
  const sunsetSky = createMarineSunsetBackdrop();
  root.add(sunsetSky.mesh);

  // 2) Shimmering Bronze Arabian Sea with Dynamic Molten-Gold Sun Path
  const sea = createMarineArabianSea();
  root.add(sea.mesh);

  // 3) Distant Hazy Malabar Hill Headland + Mumbai Skyline Buildings on Right Horizon
  const skyline = createMalabarHillSkyline();
  root.add(skyline);

  // 4) Far-Away Tall Ship SVG Gliding Ultra-Slowly on the Left Side of the Ocean
  const ship = createTallShipSVG('/tall_ship_color.svg');
  ship.position.set(-18.5, 0.03, -49.5);
  root.add(ship);

  // 5) 5 Sleek Seagull Silhouette Birds Flying Left -> Right
  const birds = createSunsetBirds();
  root.add(birds.group);

  // 6) Photorealistic 2-Tier Rounded Marine Drive Concrete Parapet Wall + Walkway
  const parapetGeo = createMarineParapetGeometry(30.0, 48);
  const parapetMat = createMarineParapetPBRMaterial();
  const seawall = new THREE.Mesh(parapetGeo, parapetMat);
  seawall.receiveShadow = true;
  root.add(seawall);

  const promenadeFloor = createPromenadeWalkwayMesh();
  root.add(promenadeFloor);

  // 7) Couple SVG Sitting Together on Top Marine Drive Ledge
  const couple = createMarineDriveCoupleSVG('/couple.svg');
  couple.group.position.set(0.0, 0.922, 2.66);
  root.add(couple.group);

  // 8) Dynamic Sunset Lighting that slowly warms & softens as the sun sets
  const sunsetRimLight = new THREE.DirectionalLight(0xffa44c, 1.38);
  sunsetRimLight.position.set(0.0, 6.2, -16.0);
  root.add(sunsetRimLight);

  const promenadeSkyFill = new THREE.DirectionalLight(0xd2c0ad, 1.1);
  promenadeSkyFill.position.set(2.5, 7.0, 12.0);
  root.add(promenadeSkyFill);

  const ledgeWarmGlow = new THREE.PointLight(0xff9234, 0.82, 11, 1.5);
  ledgeWarmGlow.position.set(0.0, 1.85, 1.9);
  root.add(ledgeWarmGlow);

  // Slow realistic sunset timing: ~3.6 minutes from high golden sun down behind horizon
  const SUN_START_Y = 0.55;
  const SUN_END_Y = 0.282; // Horizon sits at 0.309; sun slips gently beneath water
  const SUNSET_DURATION_SEC = 220.0;
  let sunsetStartTime = null;

  const dayRimCol = new THREE.Color(0xffa44c);
  const duskRimCol = new THREE.Color(0xff5e28);
  const dayCoupleCol = new THREE.Color(0xeac096);
  const duskCoupleCol = new THREE.Color(0xc28a68);

  return {
    group: root,
    useCustomShadowLight: true,
    hemiIntensity: 0.68,
    dirLightIntensity: 0.16,
    skyTopColor: new THREE.Color(0x5e3e25),
    skyBottomColor: new THREE.Color(0x7c5330),
    cameraPos: new THREE.Vector3(0.0, 2.02, 7.45),
    cameraLookAt: new THREE.Vector3(0.0, 2.08, -20.0),
    moonBaseX: 0.0,
    moonStartY: 8.6,
    moonEndY: 0.5,
    moonZ: -64.0,
    fireworkZ: -20.0,
    update(time) {
      if (sunsetStartTime === null) {
        sunsetStartTime = time;
      }

      // Ultra-slow live sunset progression (0 -> 1 over ~3.6 minutes)
      const elapsedSunset = Math.max(0, time - sunsetStartTime);
      const sunsetProgress = Math.min(1.0, elapsedSunset / SUNSET_DURATION_SEC);
      const sunY = THREE.MathUtils.lerp(SUN_START_Y, SUN_END_Y, sunsetProgress);
      const sunAbove = THREE.MathUtils.smoothstep(sunY, 0.283, 0.34);

      sunsetSky.material.uniforms.uTime.value = time;
      sunsetSky.material.uniforms.uSunUv.value.y = sunY;
      sunsetSky.material.uniforms.uSunsetProgress.value = sunsetProgress;

      sea.material.uniforms.uTime.value = time;
      sea.material.uniforms.uSunsetProgress.value = sunsetProgress;
      sea.material.uniforms.uSunAbove.value = sunAbove;

      // Sync scene lighting & couple warmth gently with the setting sun
      sunsetRimLight.position.y = THREE.MathUtils.lerp(6.4, 1.3, sunsetProgress);
      sunsetRimLight.intensity = THREE.MathUtils.lerp(0.45, 1.38, sunAbove);
      sunsetRimLight.color.copy(dayRimCol).lerp(duskRimCol, sunsetProgress);
      promenadeSkyFill.intensity = THREE.MathUtils.lerp(1.1, 0.68, sunsetProgress);
      ledgeWarmGlow.intensity = THREE.MathUtils.lerp(0.32, 0.82, sunAbove);
      couple.material.color.copy(dayCoupleCol).lerp(duskCoupleCol, sunsetProgress);

      // Update 5 sleek gull silhouette birds flying left -> right
      birds.update(time);

      // Distant tall ship drifting ultra-slowly from the left side across the far horizon
      const span = 64.0;
      const shipX = ((time * 0.065 + 13.5) % span) - span * 0.5;
      ship.position.x = shipX;
      ship.position.y = 0.03 + Math.sin(time * 0.85) * 0.015;
      ship.rotation.z = Math.sin(time * 0.65) * 0.008;

      // Very gentle natural sway on couple
      couple.group.rotation.z = Math.sin(time * 0.85) * 0.005;
    },
  };
}