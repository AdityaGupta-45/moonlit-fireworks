import * as THREE from 'three';

// =====================================================
// MARINE DRIVE SUNSET SCENE
// Realistic Golden-Hour Sunset/Sunrise Sky, Sunbeams,
// Backlit Clouds, Glowing Arabian Sea,
// Malabar Hill + Mumbai Skyline Silhouettes,
// Pale Weathered Concrete Promenade Ledge,
// Distant Tall Ship SVG & Sitting Couple SVG
// =====================================================

function createMarineConcreteMaterials() {
  const buildSlabCanvas = (isTop) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    // Exact pale weathered Marine Drive concrete grey
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    if (isTop) {
      grad.addColorStop(0.0, '#ccced2');
      grad.addColorStop(0.45, '#c2c5ca');
      grad.addColorStop(1.0, '#b5b8be');
    } else {
      // Front vertical concrete face: subtly shaded so 3D ledge reads clearly
      grad.addColorStop(0.0, '#8d9096');
      grad.addColorStop(0.14, '#a6a9af');
      grad.addColorStop(0.65, '#9b9ea5');
      grad.addColorStop(1.0, '#888c93');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 256);

    // Soft organic weathered concrete mottling (light dust & darker rain patches)
    for (let i = 0; i < 95; i++) {
      const cx = Math.random() * 1024;
      const cy = Math.random() * 256;
      const rx = 28 + Math.random() * 95;
      const ry = 14 + Math.random() * 44;
      const lighter = Math.random() > 0.45;
      const rg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
      rg.addColorStop(
        0,
        lighter ? 'rgba(232, 234, 237, 0.22)' : 'rgba(118, 122, 128, 0.16)'
      );
      rg.addColorStop(1, 'rgba(180, 182, 186, 0)');
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Fine concrete aggregate grain & weathering speckles
    for (let i = 0; i < 8500; i++) {
      const x = Math.random() * 1024;
      const y = Math.random() * 256;
      const sz = Math.random() > 0.78 ? 2 : 1.3;
      ctx.fillStyle =
        Math.random() > 0.48
          ? 'rgba(240, 242, 245, 0.14)'
          : 'rgba(84, 88, 94, 0.13)';
      ctx.fillRect(x, y, sz, sz);
    }

    // Authentic Marine Drive concrete slab expansion joints
    const seamPositions = [170, 342, 512, 682, 854];
    seamPositions.forEach((sx) => {
      ctx.fillStyle = isTop ? 'rgba(98, 102, 108, 0.45)' : 'rgba(72, 76, 82, 0.42)';
      ctx.fillRect(sx, 0, 2.5, 256);
      ctx.fillStyle = 'rgba(236, 238, 240, 0.32)';
      ctx.fillRect(sx + 2.5, 0, 1.5, 256);
    });

    if (isTop) {
      // Subtle weathered highlight along ocean-facing & camera-facing slab edges
      ctx.fillStyle = 'rgba(242, 244, 246, 0.28)';
      ctx.fillRect(0, 244, 1024, 12);
    } else {
      // Soft shadow right underneath the top overhanging lip
      const lipShadow = ctx.createLinearGradient(0, 0, 0, 26);
      lipShadow.addColorStop(0, 'rgba(56, 58, 64, 0.42)');
      lipShadow.addColorStop(1, 'rgba(56, 58, 64, 0.0)');
      ctx.fillStyle = lipShadow;
      ctx.fillRect(0, 0, 1024, 26);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.repeat.set(3, 1);
    tex.anisotropy = 4;
    return tex;
  };

  const topMat = new THREE.MeshBasicMaterial({
    map: buildSlabCanvas(true),
    toneMapped: false, // Keeps exact pale weathered concrete grey from reference
  });

  const frontMat = new THREE.MeshBasicMaterial({
    map: buildSlabCanvas(false),
    toneMapped: false,
  });

  const sideMat = new THREE.MeshBasicMaterial({
    color: 0x9c9fa5,
    toneMapped: false,
  });

  // BoxGeometry material order: [+x, -x, +y (top), -y (bottom), +z (front), -z (back)]
  return [sideMat, sideMat, topMat, sideMat, frontMat, sideMat];
}

function createMarineSunsetBackdrop() {
  const geo = new THREE.PlaneGeometry(210, 76);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uSunUv: { value: new THREE.Vector2(0.5, 0.55) },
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
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = p * 2.05 + vec2(11.3, 7.1);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        // Sea horizon sits at vUv.y ≈ 0.308 on this backdrop plane
        float horizonY = 0.308;
        float skyH = clamp((vUv.y - horizonY) / 0.52, 0.0, 1.0);
        float horizCenter = exp(-pow((vUv.x - uSunUv.x) * 3.1, 2.0));

        // 1) Authentic Golden-Hour Sunset / Sunrise Sky Gradient
        vec3 horizonGold   = vec3(1.00, 0.58, 0.20);
        vec3 lowOrange     = vec3(0.92, 0.36, 0.14);
        vec3 midRose       = vec3(0.56, 0.24, 0.28);
        vec3 upperTwilight = vec3(0.15, 0.15, 0.30);

        vec3 col = mix(horizonGold, lowOrange, smoothstep(0.0, 0.24, skyH));
        col = mix(col, midRose, smoothstep(0.18, 0.56, skyH));
        col = mix(col, upperTwilight, smoothstep(0.50, 0.96, skyH));

        // Warm golden-amber horizon band spreading outward from beneath the sun
        float horizonBelt = exp(-abs(vUv.y - horizonY) * 13.5);
        col += vec3(0.95, 0.44, 0.12) * horizonBelt * (0.28 + 0.58 * horizCenter);

        // 2) Aspect-corrected vector from Sun Center
        vec2 d = (vUv - uSunUv) * vec2(2.76, 1.0);
        float dist = length(d);
        float angle = atan(d.y, d.x);

        // Gentle living atmospheric shimmer
        float pulse = 0.97 + 0.03 * sin(uTime * 0.55);

        // 3) Soft Volumetric Sunbeams / Crepuscular Rays radiating from Sun
        float ray1 = 0.5 + 0.5 * sin(angle * 8.0 + uTime * 0.07);
        float ray2 = 0.5 + 0.5 * sin(angle * 15.0 - uTime * 0.05 + 1.4);
        float ray3 = 0.5 + 0.5 * sin(angle * 23.0 + uTime * 0.03 + 2.8);
        float rays = pow(ray1 * 0.48 + ray2 * 0.34 + ray3 * 0.18, 2.2);
        float rayReach = exp(-dist * 2.55) * smoothstep(0.028, 0.095, dist);
        float aboveSea = smoothstep(horizonY - 0.02, horizonY + 0.05, vUv.y);
        col += vec3(1.00, 0.68, 0.28) * rays * rayReach * aboveSea * 0.36;

        // 4) Soft Backlit Sunset Clouds catching warm orange & gold light
        vec2 cloudUv = vec2(vUv.x * 7.8 + uTime * 0.0045, (vUv.y - horizonY) * 14.0);
        float cBase = fbm(cloudUv);
        float cDetail = fbm(cloudUv * 2.1 - vec2(uTime * 0.003, 0.4));
        float cloudMask = smoothstep(0.46, 0.78, cBase * 0.72 + cDetail * 0.28);
        float cloudBand = smoothstep(horizonY + 0.02, horizonY + 0.14, vUv.y)
                        * smoothstep(0.84, 0.46, vUv.y);
        float sunClear = smoothstep(0.035, 0.15, dist);
        float cloudAlpha = cloudMask * cloudBand * (0.38 + 0.25 * sunClear);

        float sunProximity = exp(-dist * 3.2);
        vec3 cloudShadowCol = vec3(0.32, 0.17, 0.22);
        vec3 cloudLitCol    = vec3(1.00, 0.62, 0.24);
        vec3 cloudRimCol    = vec3(1.00, 0.88, 0.52);
        vec3 cloudCol = mix(cloudShadowCol, cloudLitCol, smoothstep(0.12, 0.78, sunProximity + (1.0 - skyH) * 0.35));
        cloudCol = mix(cloudCol, cloudRimCol, pow(sunProximity, 2.0) * 0.75);
        col = mix(col, cloudCol, cloudAlpha * 0.52);

        // 5) Multi-layered Atmospheric Solar Scattering & Exact Glowing Sun Disc
        float wideScatter = exp(-dist * 1.95) * 0.55 * pulse;
        float midBloom    = exp(-dist * 5.80) * 0.72 * pulse;
        float innerCorona = exp(-dist * 22.0) * 1.15;
        float sunDisc     = 1.0 - smoothstep(0.032, 0.044, dist);

        col += vec3(1.00, 0.44, 0.10) * wideScatter;
        col += vec3(1.00, 0.68, 0.20) * midBloom;
        col += vec3(1.00, 0.90, 0.54) * innerCorona;
        col = mix(col, vec3(1.00, 0.99, 0.92), sunDisc);

        // Subtle warm twilight vignette on far left/right edges
        float edgeDim = smoothstep(0.20, 0.56, abs(vUv.x - 0.5));
        col *= (1.0 - edgeDim * 0.26);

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
        float distFromSunX = abs(vWorldPos.x);
        float centerFactor = exp(-pow(distFromSunX * 0.055, 2.0));

        // Deep dusk indigo-bronze foreground -> warm sunset amber-coral horizon reflection
        vec3 nearSea = vec3(0.16, 0.14, 0.20);
        vec3 midSea  = vec3(0.34, 0.21, 0.21);
        vec3 farSide = vec3(0.58, 0.31, 0.21);
        vec3 farGlow = vec3(0.92, 0.50, 0.20);
        vec3 farSea  = mix(farSide, farGlow, centerFactor);

        vec3 col = mix(nearSea, midSea, smoothstep(0.0, 0.52, depth));
        col = mix(col, farSea, smoothstep(0.48, 1.0, depth));

        // Layered calm Arabian Sea ripples catching warm sunset sky sheen
        float r1 = sin(vWorldPos.z * 2.4 - uTime * 1.35 + sin(vWorldPos.x * 0.55 + uTime * 0.35) * 1.1);
        float r2 = cos(vWorldPos.z * 5.2 - uTime * 2.05 - cos(vWorldPos.x * 0.95 - uTime * 0.4) * 0.9);
        float r3 = sin(vWorldPos.z * 9.5 + vWorldPos.x * 1.8 - uTime * 2.6);
        float ripple = r1 * 0.5 + r2 * 0.35 + r3 * 0.15;

        col += vec3(0.14, 0.075, 0.035) * smoothstep(0.12, 0.88, ripple);
        col -= vec3(0.04, 0.035, 0.045) * smoothstep(0.02, -0.04, vWave);

        // Molten golden-orange sun reflection path shimmering down the water
        float pathWidth = mix(0.85, 4.4, 1.0 - depth);
        float coreBand = exp(-(distFromSunX * distFromSunX) / (pathWidth * pathWidth * 0.38));
        float softBand = exp(-(distFromSunX * distFromSunX) / (pathWidth * pathWidth * 2.6));

        // Dancing broken golden wave sparkles inside the sun path
        float sparkle1 = pow(max(0.0, 0.5 + 0.5 * sin(vWorldPos.z * 6.5 - uTime * 2.3 + sin(vWorldPos.x * 2.8) * 1.6)), 4.5);
        float sparkle2 = pow(max(0.0, 0.5 + 0.5 * cos(vWorldPos.z * 11.2 - uTime * 3.1 - vWorldPos.x * 2.1)), 6.5);
        float glints = clamp(sparkle1 * 0.76 + sparkle2 * 0.72, 0.0, 1.0);

        vec3 orangeSheen = vec3(1.00, 0.48, 0.14);
        vec3 goldGlow    = vec3(1.00, 0.72, 0.24);
        vec3 brightSpark = vec3(1.00, 0.95, 0.70);

        col += orangeSheen * softBand * 0.44;
        col += mix(goldGlow, brightSpark, glints) * coreBand * (0.38 + 1.15 * glints);

        // Seamless glowing golden-orange atmospheric mist at the horizon line
        vec3 horizonMist = mix(vec3(0.76, 0.38, 0.20), vec3(1.00, 0.62, 0.24), centerFactor);
        col = mix(col, horizonMist, smoothstep(0.82, 1.0, depth) * 0.82);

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
// RIGHT-SIDE MALABAR HILL + MUMBAI SKYLINE BUILDINGS
// Hazy sunset silhouette matching real Marine Drive view
// =====================================================
function createMalabarHillSkyline() {
  const W = 2048;
  const H = 512;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Plane covers world X: [3.5 .. 51.5] (48u), world Y: [-0.05 .. 11.95] (12u) -> 42.67 px per unit
  const pxPerUnit = W / 48.0;
  const toX = (wx) => (wx - 3.5) * pxPerUnit;
  const toY = (wy) => H - (wy + 0.05) * pxPerUnit;

  // Helper to draw a hazy distant skyscraper with subtle sunset rim & architectural depth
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

    // Atmospheric sunset haze gradient: softer/paler near top, deeper hazy mauve near base
    const grad = ctx.createLinearGradient(left, top, left, bottom);
    if (layer === 'back') {
      grad.addColorStop(0.0, 'rgba(138, 108, 102, 0.52)');
      grad.addColorStop(0.55, 'rgba(124, 96, 93, 0.60)');
      grad.addColorStop(1.0, 'rgba(104, 78, 78, 0.68)');
    } else {
      grad.addColorStop(0.0, 'rgba(116, 88, 86, 0.72)');
      grad.addColorStop(0.5, 'rgba(102, 76, 76, 0.80)');
      grad.addColorStop(1.0, 'rgba(84, 62, 65, 0.86)');
    }

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(left, bottom);
    ctx.lineTo(left, top + (slantedTop < 0 ? -slantedTop * pxPerUnit : 0));
    ctx.lineTo(left + width, top + (slantedTop > 0 ? slantedTop * pxPerUnit : 0));
    ctx.lineTo(left + width, bottom);
    ctx.closePath();
    ctx.fill();

    // Subtle recessed side volume / stepped wing
    if (stepRight) {
      const sw = stepRight.w * pxPerUnit;
      const st = toY(stepRight.h);
      ctx.fillStyle =
        layer === 'back' ? 'rgba(118, 92, 90, 0.50)' : 'rgba(92, 69, 71, 0.72)';
      ctx.fillRect(left + width - 1, st, sw, bottom - st);
    }

    // Faint warm golden-peach sunset light grazing the left (sun-facing) edge of each tower
    const rimGrad = ctx.createLinearGradient(left, top, left + Math.max(8, width * 0.28), top);
    rimGrad.addColorStop(
      0.0,
      layer === 'back' ? 'rgba(232, 168, 130, 0.16)' : 'rgba(246, 178, 132, 0.22)'
    );
    rimGrad.addColorStop(1.0, 'rgba(246, 178, 132, 0.0)');
    ctx.fillStyle = rimGrad;
    ctx.fillRect(left, top + Math.abs(slantedTop) * pxPerUnit, Math.max(8, width * 0.28), height);

    // Subtle vertical facade seam for realistic skyscraper massing
    if (width > 34) {
      ctx.fillStyle = 'rgba(72, 52, 56, 0.18)';
      ctx.fillRect(left + width * 0.56, top + 6, Math.max(2, width * 0.06), height - 10);
    }

    // Optional faint rooftop spire/antenna
    if (spire > 0) {
      const spX = left + width * 0.45;
      ctx.strokeStyle = 'rgba(116, 88, 86, 0.65)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(spX, top);
      ctx.lineTo(spX, top - spire * pxPerUnit);
      ctx.stroke();
    }
  };

  // 1) Distant Background Skyline Layer (softer & more misty for city depth)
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

  // 2) Main Iconic Malabar Hill / South Mumbai Skyline Towers (matching reference silhouette)
  const mainTowers = [
    // First low wide building on left-center of headland
    { x: 16.6, w: 1.95, h: 2.65, layer: 'front' },
    // Small low silhouette roof bumps between first and second tower
    { x: 19.3, w: 0.9, h: 1.95, layer: 'back' },
    // Standalone slender mid-height tower
    { x: 20.8, w: 1.32, h: 3.75, slantedTop: -0.08, layer: 'front' },
    // Low mid-rise cluster leading into the iconic tall tower
    { x: 23.8, w: 1.35, h: 2.45, layer: 'front' },
    // ICONIC TALL SLENDER SKYSCRAPER (centerpiece tower)
    {
      x: 25.9,
      w: 1.38,
      h: 7.45,
      layer: 'front',
      stepRight: { w: 1.55, h: 2.95 },
    },
    // Stepped Twin / Clustered High-Rises right of the slender tower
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
    // BROAD TALL LANDMARK SKYSCRAPER on the right
    {
      x: 34.4,
      w: 2.15,
      h: 6.85,
      slantedTop: 0.06,
      layer: 'front',
      stepRight: { w: 1.2, h: 5.05 },
    },
    // Additional towers continuing smoothly off the right edge of screen
    { x: 38.4, w: 1.28, h: 4.2, layer: 'front' },
    { x: 40.0, w: 1.55, h: 5.55, slantedTop: -0.1, layer: 'front' },
    { x: 42.3, w: 1.4, h: 3.85, layer: 'front' },
    { x: 44.0, w: 1.85, h: 6.05, layer: 'front', stepRight: { w: 1.1, h: 4.35 } },
    { x: 47.4, w: 1.65, h: 4.9, layer: 'front' },
    { x: 49.5, w: 1.9, h: 5.4, layer: 'front' },
  ];
  mainTowers.forEach(drawTower);

  // 3) Low Coastal Headland & Treed Shoreline Base (extends smoothly from left nose to right edge)
  const coastGrad = ctx.createLinearGradient(0, toY(1.9), 0, H);
  coastGrad.addColorStop(0.0, 'rgba(92, 68, 70, 0.84)');
  coastGrad.addColorStop(0.65, 'rgba(78, 56, 61, 0.88)');
  coastGrad.addColorStop(1.0, 'rgba(68, 48, 54, 0.90)');

  ctx.fillStyle = coastGrad;
  ctx.beginPath();
  ctx.moveTo(toX(4.1), H);
  ctx.quadraticCurveTo(toX(4.4), toY(0.95), toX(5.6), toY(1.22));

  // Subtle natural undulating treeline / Malabar Hill ridge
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

  // 4) Soft Sunset Sea-Mist Veil across the lower coastline so headland melts into horizon
  ctx.globalCompositeOperation = 'source-atop';
  const mistGrad = ctx.createLinearGradient(0, toY(3.2), 0, H);
  mistGrad.addColorStop(0.0, 'rgba(235, 162, 118, 0.0)');
  mistGrad.addColorStop(0.62, 'rgba(226, 146, 108, 0.16)');
  mistGrad.addColorStop(1.0, 'rgba(218, 134, 96, 0.34)');
  ctx.fillStyle = mistGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle warm atmospheric haze on the left nose closest to the sun
  const sunHaze = ctx.createLinearGradient(toX(4.0), 0, toX(24.0), 0);
  sunHaze.addColorStop(0.0, 'rgba(255, 192, 128, 0.28)');
  sunHaze.addColorStop(1.0, 'rgba(255, 192, 128, 0.0)');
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
// Far horizon scale, exact SVG colors & clean white-bg removal
// =====================================================
function createTallShipSVG(svgUrl = '/tall_ship_color.svg') {
  const shipGroup = new THREE.Group();

  // Scaled for far-horizon perspective (at z = -49.5)
  const shipHeight = 2.8;
  const mat = new THREE.MeshBasicMaterial({
    transparent: true,
    alphaTest: 0.02,
    color: 0xffffff,
    side: THREE.DoubleSide,
    toneMapped: false, // Exact SVG colors without tone-mapping shift
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(shipHeight * 1.45, shipHeight), mat);
  mesh.position.set(0, shipHeight * 0.5 - 0.06, 0);
  mesh.visible = false;
  shipGroup.add(mesh);

  // Faint distant golden water wake trailing behind the ship
  const wake = new THREE.Mesh(
    new THREE.PlaneGeometry(3.0, 0.09),
    new THREE.MeshBasicMaterial({
      color: 0xffb86c,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
    })
  );
  wake.rotation.x = -Math.PI / 2;
  wake.position.set(-2.6, 0.02, 0);
  shipGroup.add(wake);

  fetch(svgUrl)
    .then((res) => res.text())
    .then((rawSvg) => {
      // Remove any full pure-white backdrop rect/path if present (keeps cream sails untouched)
      let svgText = rawSvg.replace(
        /<(?:rect|path)\b[^>]*fill\s*=\s*["'](?:#fff(?:fff)?|white)["'][^>]*\/?>/gi,
        ''
      );

      // Parse intrinsic dimensions from viewBox or width/height so high-res raster is sharp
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

        // Only clear pure-white pixels if the image actually has an opaque white background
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

        // Auto-crop transparent padding so hull bottom sits right on the water surface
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

  // Natural contact shadow resting on top of the pale concrete seawall ledge
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 64;
  const sCtx = shadowCanvas.getContext('2d');
  const sGrad = sCtx.createRadialGradient(128, 32, 8, 128, 32, 120);
  sGrad.addColorStop(0.0, 'rgba(42, 44, 50, 0.52)');
  sGrad.addColorStop(0.65, 'rgba(42, 44, 50, 0.20)');
  sGrad.addColorStop(1.0, 'rgba(42, 44, 50, 0.0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 256, 64);

  const shadowMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.48, 0.44),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(shadowCanvas),
      transparent: true,
      depthWrite: false,
    })
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.set(0, 0.015, 0.03);
  coupleGroup.add(shadowMesh);

  const coupleHeight = 1.48;
  const mat = new THREE.MeshBasicMaterial({
    transparent: true,
    alphaTest: 0.04,
    color: 0xf6cfab, // Warm sunset golden-hour lighting kiss
    side: THREE.DoubleSide,
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.3, coupleHeight), mat);
  mesh.position.set(0, coupleHeight * 0.5 - 0.04, 0);
  mesh.visible = false;
  coupleGroup.add(mesh);

  fetch(svgUrl)
    .then((res) => res.text())
    .then((rawSvg) => {
      // 1) Strip exact #EFECDF cream backdrop paths (outer + enclosed gap)
      let svgText = rawSvg.replace(
        /<(?:path|rect)\b[^>]*fill\s*=\s*["']#efecdf["'][^>]*\/?>/gi,
        ''
      );

      // Ensure viewBox is set so drawing scaled to canvas never clips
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

        // 2) Flood-fill any remaining cream background from top, left & right edges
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

        // 3) Flood-fill bottom beige wooden floor strip cleanly up to their jeans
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

        // 4) Remove 1px light cream fringe halo around silhouette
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

        // 5) Auto-crop tightly so couple sits flush on the concrete ledge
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

  return { group: coupleGroup, mesh };
}

export function createMarineDriveScene() {
  const root = new THREE.Group();

  // 1) Golden-Hour Sunset/Sunrise Sky Backdrop + Radiant Sun + Sunbeams + Clouds
  const sunsetSky = createMarineSunsetBackdrop();
  root.add(sunsetSky.mesh);

  // 2) Shimmering Arabian Sea with Molten Golden Sun Reflection Path
  const sea = createMarineArabianSea();
  root.add(sea.mesh);

  // 3) Distant Hazy Malabar Hill Headland + Mumbai Skyline Buildings on Right Horizon
  const skyline = createMalabarHillSkyline();
  root.add(skyline);

  // 4) Far-Away Tall Ship SVG Gliding Ultra-Slowly on the Left Side of the Ocean
  const ship = createTallShipSVG('/tall_ship_color.svg');
  ship.position.set(-18.5, 0.03, -49.5);
  root.add(ship);

  // 5) Marine Drive Pale Weathered Concrete Seawall Promenade Ledge (Foreground)
  const wallMaterials = createMarineConcreteMaterials();
  const seawall = new THREE.Mesh(new THREE.BoxGeometry(28, 1.5, 1.05), wallMaterials);
  seawall.position.set(0, 0.17, 2.72); // Top surface at y = 0.92
  root.add(seawall);

  // Crisp light-grey concrete bevel lip along the ocean edge of the parapet
  const wallLip = new THREE.Mesh(
    new THREE.BoxGeometry(28, 0.055, 0.08),
    new THREE.MeshBasicMaterial({ color: 0xd4d6da, toneMapped: false })
  );
  wallLip.position.set(0, 0.915, 2.21);
  root.add(wallLip);

  // 6) Couple SVG Sitting Together on Marine Drive Ledge
  const couple = createMarineDriveCoupleSVG('/couple.svg');
  couple.group.position.set(0.0, 0.92, 2.66);
  root.add(couple.group);

  // 7) Rich Golden-Orange Sunset Backlight & Soft Promenade Ambient Fill
  const sunsetRimLight = new THREE.SpotLight(0xff8c32, 5.4, 48, Math.PI / 3.0, 0.58, 0.35);
  sunsetRimLight.position.set(0.0, 7.6, -14.0);
  sunsetRimLight.target.position.set(0.0, 1.2, 2.8);
  sunsetRimLight.castShadow = true;
  sunsetRimLight.shadow.mapSize.set(1024, 1024);
  sunsetRimLight.shadow.bias = -0.0005;
  root.add(sunsetRimLight, sunsetRimLight.target);

  const backFill = new THREE.PointLight(0xe58a4e, 1.25, 13, 1.5);
  backFill.position.set(0.0, 2.1, 6.4);
  root.add(backFill);

  return {
    group: root,
    useCustomShadowLight: true,
    hemiIntensity: 0.52,
    dirLightIntensity: 0.2,
    skyTopColor: new THREE.Color(0x232042),
    skyBottomColor: new THREE.Color(0xd96b2b),
    cameraPos: new THREE.Vector3(0.0, 2.02, 7.45),
    cameraLookAt: new THREE.Vector3(0.0, 2.08, -20.0),
    moonBaseX: 0.0,
    moonStartY: 8.6,
    moonEndY: 0.5,
    moonZ: -64.0,
    fireworkZ: -20.0,
    update(time) {
      sunsetSky.material.uniforms.uTime.value = time;
      sea.material.uniforms.uTime.value = time;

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