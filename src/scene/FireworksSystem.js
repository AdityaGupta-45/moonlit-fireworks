import * as THREE from 'three';

const MAX_PARTICLES = 10500;
const MAX_TRAIL_STRANDS = 950;
const TRAIL_STEPS = 8;
const MAX_ANAAR_STREAKS = 360;
const FLASH_LIGHT_POOL = 4;

const PALETTES = [
  { streak: 0xffe49e, tip: 0xffffff, glitter: 0xffd56b, flash: 0xffeab3 },
  { streak: 0xfff0c2, tip: 0xffffff, glitter: 0xffe680, flash: 0xfff5d6 },
  { streak: 0xffb3c6, tip: 0xfff2cc, glitter: 0xffdf73, flash: 0xffcce0 },
  { streak: 0xa8ffcb, tip: 0xffffff, glitter: 0xfff099, flash: 0xd4ffe6 },
];

function createCrispSparkTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 28);
  grad.addColorStop(0.0, 'rgba(255,255,255,1.0)');
  grad.addColorStop(0.18, 'rgba(255,255,255,0.95)');
  grad.addColorStop(0.42, 'rgba(255,255,255,0.32)');
  grad.addColorStop(1.0, 'rgba(255,255,255,0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createChargeOrbTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 126);
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  grad.addColorStop(0.24, 'rgba(255, 240, 255, 0.96)');
  grad.addColorStop(0.44, 'rgba(255, 155, 235, 0.68)');
  grad.addColorStop(0.68, 'rgba(182, 110, 255, 0.28)');
  grad.addColorStop(1.0, 'rgba(140, 80, 255, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class FireworksSystem {
  constructor(scene, soundEngine) {
    this.scene = scene;
    this.sound = soundEngine;
    this.rockets = [];
    this.strands = [];
    this.anaarStreaks = [];
    this.cursor = 0;

    // 1) Point Particle Pool
    this.positions = new Float32Array(MAX_PARTICLES * 3);
    this.colors = new Float32Array(MAX_PARTICLES * 3);
    this.sizes = new Float32Array(MAX_PARTICLES);
    this.alphas = new Float32Array(MAX_PARTICLES);

    this.vx = new Float32Array(MAX_PARTICLES);
    this.vy = new Float32Array(MAX_PARTICLES);
    this.vz = new Float32Array(MAX_PARTICLES);
    this.drag = new Float32Array(MAX_PARTICLES);
    this.gravity = new Float32Array(MAX_PARTICLES);
    this.age = new Float32Array(MAX_PARTICLES);
    this.life = new Float32Array(MAX_PARTICLES);
    this.baseSize = new Float32Array(MAX_PARTICLES);
    this.twinkle = new Uint8Array(MAX_PARTICLES);
    this.isSmoke = new Uint8Array(MAX_PARTICLES);
    this.active = new Uint8Array(MAX_PARTICLES);

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute('aColor', new THREE.BufferAttribute(this.colors, 3));
    this.geometry.setAttribute('aSize', new THREE.BufferAttribute(this.sizes, 1));
    this.geometry.setAttribute('aAlpha', new THREE.BufferAttribute(this.alphas, 1));

    this.texture = createCrispSparkTexture();

    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uTexture: { value: this.texture },
      },
      vertexShader: `
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aAlpha;
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          vColor = aColor;
          vAlpha = aAlpha;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = clamp(aSize * (300.0 / max(1.0, -mvPosition.z)), 1.5, 68.0);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform sampler2D uTexture;
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          if (vAlpha <= 0.01) discard;
          vec4 tex = texture2D(uTexture, gl_PointCoord);
          float alpha = tex.a * vAlpha;
          if (alpha <= 0.01) discard;
          gl_FragColor = vec4(vColor * tex.rgb, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.points = new THREE.Points(this.geometry, this.material);
    this.points.frustumCulled = false;
    this.scene.add(this.points);

    // 2) Skyshot Curved Trails + Anaar Spark Streak Lines
    const maxSegments = MAX_TRAIL_STRANDS * (TRAIL_STEPS - 1) + MAX_ANAAR_STREAKS;
    this.trailPos = new Float32Array(maxSegments * 2 * 3);
    this.trailCol = new Float32Array(maxSegments * 2 * 3);
    this.trailGeo = new THREE.BufferGeometry();
    this.trailGeo.setAttribute('position', new THREE.BufferAttribute(this.trailPos, 3));
    this.trailGeo.setAttribute('color', new THREE.BufferAttribute(this.trailCol, 3));
    this.trailGeo.setDrawRange(0, 0);

    this.trailMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.trailLines = new THREE.LineSegments(this.trailGeo, this.trailMat);
    this.trailLines.frustumCulled = false;
    this.scene.add(this.trailLines);

    // 3) Click-and-Hold Glowing Energy Charge Orb
    this.chargeOrbTex = createChargeOrbTexture();
    this.chargeOrb = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.chargeOrbTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0,
      })
    );
    this.chargeOrb.visible = false;
    this.scene.add(this.chargeOrb);

    this.chargeLight = new THREE.PointLight(0xe67aff, 0, 52, 1.35);
    this.scene.add(this.chargeLight);
    this.holdSparkAccum = 0;

    // 4) Dynamic Sky Flash Lights
    this.flashLights = [];
    for (let i = 0; i < FLASH_LIGHT_POOL; i++) {
      const light = new THREE.PointLight(0xffffff, 0, 78, 1.25);
      light.position.set(0, 11, -10);
      this.scene.add(light);
      this.flashLights.push({
        light,
        life: 0,
        maxLife: 1.0,
        peakIntensity: 0,
      });
    }

    this._tmpColor = new THREE.Color();
  }

  _spawnParticle({
    x,
    y,
    z,
    vx,
    vy,
    vz,
    colorHex,
    size = 1.5,
    life = 1.4,
    drag = 0.96,
    gravity = -3.2,
    twinkle = false,
    isSmoke = false,
  }) {
    const i = this.cursor;
    this.cursor = (this.cursor + 1) % MAX_PARTICLES;

    const i3 = i * 3;
    this.positions[i3] = x;
    this.positions[i3 + 1] = y;
    this.positions[i3 + 2] = z;

    this._tmpColor.setHex(colorHex);
    this.colors[i3] = this._tmpColor.r;
    this.colors[i3 + 1] = this._tmpColor.g;
    this.colors[i3 + 2] = this._tmpColor.b;

    this.vx[i] = vx;
    this.vy[i] = vy;
    this.vz[i] = vz;
    this.drag[i] = drag;
    this.gravity[i] = gravity;
    this.age[i] = 0;
    this.life[i] = life;
    this.baseSize[i] = size;
    this.sizes[i] = size;
    this.alphas[i] = isSmoke ? 0.14 : 1.0;
    this.twinkle[i] = twinkle ? 1 : 0;
    this.isSmoke[i] = isSmoke ? 1 : 0;
    this.active[i] = 1;
  }

  _triggerFlash(x, y, z, colorHex, intensity = 46) {
    let chosen = this.flashLights[0];
    for (const slot of this.flashLights) {
      if (slot.life <= 0) {
        chosen = slot;
        break;
      }
      if (slot.light.intensity < chosen.light.intensity) {
        chosen = slot;
      }
    }
    chosen.light.color.setHex(colorHex);
    chosen.light.position.set(x, y, z + 7);
    chosen.light.intensity = intensity;
    chosen.peakIntensity = intensity;
    chosen.maxLife = 1.0;
    chosen.life = 1.0;
  }

  // Click-and-Hold Animation: Growing luminous orb + inward converging sparks
  updateHoldCharge(x, y, z, charge01, dt, elapsed) {
    this.chargeOrb.visible = true;
    this.chargeOrb.position.set(x, y, z);

    const pulse = 1 + 0.08 * Math.sin(elapsed * 22);
    const orbScale = (0.75 + charge01 * 2.55) * pulse;
    this.chargeOrb.scale.set(orbScale, orbScale, 1);
    this.chargeOrb.material.opacity = Math.min(1, 0.35 + charge01 * 0.65);

    this.chargeLight.position.set(x, y, z + 5);
    this.chargeLight.intensity = 5 + charge01 * 22;

    this.holdSparkAccum += dt;
    if (this.holdSparkAccum > 0.025) {
      this.holdSparkAccum = 0;
      const count = 2 + Math.floor(charge01 * 3);
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = 1.1 + charge01 * 1.9 + Math.random() * 0.8;
        const sx = x + Math.cos(ang) * dist;
        const sy = y + Math.sin(ang) * dist;
        const pullSpeed = dist / 0.34;
        this._spawnParticle({
          x: sx,
          y: sy,
          z,
          vx: -Math.cos(ang) * pullSpeed,
          vy: -Math.sin(ang) * pullSpeed,
          vz: 0,
          colorHex: i % 2 === 0 ? 0xffffff : 0xff99f0,
          size: 0.45 + charge01 * 0.55,
          life: 0.32,
          drag: 0.99,
          gravity: 0,
          twinkle: true,
        });
      }
    }
  }

  clearHoldCharge() {
    this.chargeOrb.visible = false;
    this.chargeOrb.material.opacity = 0;
    this.chargeLight.intensity = 0;
  }

  // Launch STRAIGHT BOTTOM-TO-TOP
  launch(targetX, targetY, targetZ = -13.5, startY = 0.25, chargeScale = 1.0) {
    const duration = 0.44 + Math.min(0.24, Math.max(0, (targetY - 4) * 0.02));
    const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
    const pan = Math.max(-0.85, Math.min(0.85, targetX / 16));

    if (this.sound) {
      this.sound.playLaunch(pan, duration);
    }

    this.rockets.push({
      x: targetX,
      z: targetZ,
      startY,
      targetY,
      chargeScale,
      elapsed: 0,
      duration,
      palette,
      pan,
      trailTimer: 0,
    });
  }

  // Continuous Non-Stop Crisp Sparkling V-Cone Anaar Fountain (never stops or dims!)
  spawnAnaarFountain(pos, phaseOffset, elapsed) {
    const flicker = 0.88 + 0.12 * Math.sin(elapsed * 5.2 + phaseOffset);

    // 1) Continuous dense stream of razor-sharp sparkling white & gold dots
    const dotCount = 6;
    for (let i = 0; i < dotCount; i++) {
      const angle = (Math.random() - 0.5) * 0.62;
      const speed = (5.0 + Math.random() * 4.2) * flicker;

      this._spawnParticle({
        x: pos.x + (Math.random() - 0.5) * 0.03,
        y: pos.y,
        z: pos.z + (Math.random() - 0.5) * 0.03,
        vx: Math.sin(angle) * speed * 0.85,
        vy: Math.cos(angle) * speed,
        vz: (Math.random() - 0.5) * 0.85,
        colorHex: Math.random() > 0.22 ? 0xffffff : 0xffe8b0,
        size: 0.14 + Math.random() * 0.15,
        life: 0.4 + Math.random() * 0.34,
        drag: 0.975,
        gravity: -10.8,
        twinkle: true,
      });
    }

    // 2) Continuous crisp shooting spark streaks inside the V-fountain
    if (this.anaarStreaks.length < MAX_ANAAR_STREAKS) {
      for (let s = 0; s < 2; s++) {
        const angle = (Math.random() - 0.5) * 0.58;
        const speed = (5.4 + Math.random() * 3.8) * flicker;
        this.anaarStreaks.push({
          x: pos.x + (Math.random() - 0.5) * 0.03,
          y: pos.y,
          z: pos.z + (Math.random() - 0.5) * 0.03,
          vx: Math.sin(angle) * speed * 0.85,
          vy: Math.cos(angle) * speed,
          vz: (Math.random() - 0.5) * 0.7,
          age: 0,
          life: 0.36 + Math.random() * 0.28,
        });
      }
    }

    // 3) Very light continuous wisp of smoke
    if (Math.random() < 0.12) {
      this._spawnParticle({
        x: pos.x + (Math.random() - 0.5) * 0.12,
        y: pos.y + 0.22 + Math.random() * 0.25,
        z: pos.z - 0.04,
        vx: (Math.random() - 0.5) * 0.25,
        vy: 1.6 + Math.random() * 0.8,
        vz: (Math.random() - 0.5) * 0.15,
        colorHex: 0xb6bed8,
        size: 1.3 + Math.random() * 0.9,
        life: 0.7 + Math.random() * 0.4,
        drag: 0.975,
        gravity: 0.18,
        isSmoke: true,
      });
    }
  }

  // ENLARGED SIGNATURE BLAST + 4-TARAF CHAMKILA TRAILS & GLITTER
  _explodeSignatureBlast(x, y, z, palette, pan, chargeScale = 1.0) {
    const areaBoost = 1.42 * chargeScale;

    this._triggerFlash(x, y, z, palette.flash, 48 * chargeScale);
    if (this.sound) {
      this.sound.playBurst(pan, Math.min(1.35, 1.15 * chargeScale));
      this.sound.playCrackle(pan, Math.round(22 * chargeScale));
    }

    // Core blast flash
    const coreCount = Math.round(30 * chargeScale);
    for (let i = 0; i < coreCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const spd = (1.5 + Math.random() * 4.4) * areaBoost * 0.78;
      this._spawnParticle({
        x,
        y,
        z,
        vx: Math.sin(phi) * Math.cos(theta) * spd,
        vy: Math.cos(phi) * spd,
        vz: Math.sin(phi) * Math.sin(theta) * spd * 0.5,
        colorHex: 0xffffff,
        size: (3.2 + Math.random() * 1.6) * Math.min(1.25, chargeScale),
        life: 0.34 + Math.random() * 0.18,
        drag: 0.9,
        gravity: -0.5,
      });
    }

    // 135+ Smooth Curved Glowing 360° Radiating Trails
    const strandCount = Math.min(200, Math.round(135 * chargeScale));
    const streakCol = new THREE.Color(palette.streak);
    const tipCol = new THREE.Color(palette.tip);

    for (let i = 0; i < strandCount; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / strandCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i + (Math.random() - 0.5) * 0.22;
      const speed = (7.2 + Math.random() * 4.2) * areaBoost;

      const vx = Math.sin(phi) * Math.cos(theta) * speed;
      const vy = Math.cos(phi) * speed + 1.1;
      const vz = Math.sin(phi) * Math.sin(theta) * speed * 0.45;

      const history = [];
      for (let s = 0; s < TRAIL_STEPS; s++) {
        history.push(new THREE.Vector3(x, y, z));
      }

      this.strands.push({
        x,
        y,
        z,
        vx,
        vy,
        vz,
        history,
        sampleTimer: 0,
        age: 0,
        life: (1.95 + Math.random() * 0.55) * (0.95 + (chargeScale - 1) * 0.3),
        drag: 0.962,
        gravity: -3.7,
        streakCol,
        tipCol,
        glitterHex: palette.glitter,
        shimmerTimer: Math.random() * 0.12,
      });
    }

    if (this.strands.length > MAX_TRAIL_STRANDS) {
      this.strands.splice(0, this.strands.length - MAX_TRAIL_STRANDS);
    }

    // 220+ Dense 4-Taraf Chamkila Strobe Sparkles
    const glitterCount = Math.round(220 * chargeScale);
    for (let i = 0; i < glitterCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = (4.0 + Math.random() * 9.0) * areaBoost;
      this._spawnParticle({
        x,
        y,
        z,
        vx: Math.sin(phi) * Math.cos(theta) * speed,
        vy: Math.cos(phi) * speed + 0.7,
        vz: Math.sin(phi) * Math.sin(theta) * speed * 0.45,
        colorHex: i % 3 === 0 ? 0xffffff : i % 2 === 0 ? palette.glitter : palette.streak,
        size: (1.4 + Math.random() * 1.1) * Math.min(1.25, chargeScale),
        life: 1.75 + Math.random() * 0.75,
        drag: 0.96,
        gravity: -3.1,
        twinkle: true,
      });
    }
  }

  update(dt) {
    const safeDt = Math.min(dt, 0.05);
    const dragStep = safeDt * 60;

    // 1) Update STRAIGHT BOTTOM-TO-TOP ascending rockets
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.elapsed += safeDt;
      const t = Math.min(1, r.elapsed / r.duration);
      const ease = 1 - Math.pow(1 - t, 2.0);

      const x = r.x;
      const y = THREE.MathUtils.lerp(r.startY, r.targetY, ease);
      const z = r.z;

      r.trailTimer += safeDt;
      if (r.trailTimer >= 0.009) {
        r.trailTimer = 0;
        this._spawnParticle({
          x,
          y,
          z,
          vx: (Math.random() - 0.5) * 0.25,
          vy: -1.6 - Math.random() * 1.2,
          vz: (Math.random() - 0.5) * 0.25,
          colorHex: r.chargeScale > 1.1 ? 0xffc8ff : 0xfff0b3,
          size: 1.45 * Math.min(1.4, r.chargeScale),
          life: 0.28 + Math.random() * 0.12,
          drag: 0.93,
          gravity: -2.0,
          twinkle: true,
        });
      }

      if (t >= 1) {
        this._explodeSignatureBlast(x, r.targetY, z, r.palette, r.pan, r.chargeScale);
        this.rockets.splice(i, 1);
      }
    }

    // 2) Update Skyshot Curved Blast Trails + Anaar Fountain Streaks
    let segIdx = 0;
    const maxSegs = MAX_TRAIL_STRANDS * (TRAIL_STEPS - 1) + MAX_ANAAR_STREAKS;

    for (let i = this.strands.length - 1; i >= 0; i--) {
      const st = this.strands[i];
      st.age += safeDt;
      const p = st.age / st.life;
      if (p >= 1) {
        this.strands.splice(i, 1);
        continue;
      }

      const d = Math.pow(st.drag, dragStep);
      st.vx *= d;
      st.vy = st.vy * d + st.gravity * safeDt;
      st.vz *= d;

      st.x += st.vx * safeDt;
      st.y += st.vy * safeDt;
      st.z += st.vz * safeDt;

      st.sampleTimer += safeDt;
      if (st.sampleTimer >= 0.026) {
        st.sampleTimer = 0;
        for (let k = TRAIL_STEPS - 1; k > 0; k--) {
          st.history[k].copy(st.history[k - 1]);
        }
      }
      st.history[0].set(st.x, st.y, st.z);

      st.shimmerTimer += safeDt;
      if (p > 0.22 && p < 0.86 && st.shimmerTimer > 0.15) {
        st.shimmerTimer = 0;
        if (Math.random() < 0.58) {
          this._spawnParticle({
            x: st.x,
            y: st.y,
            z: st.z,
            vx: st.vx * 0.12 + (Math.random() - 0.5) * 0.65,
            vy: st.vy * 0.12 - 0.4,
            vz: st.vz * 0.12,
            colorHex: Math.random() > 0.4 ? st.glitterHex : 0xffffff,
            size: 1.15 + Math.random() * 0.75,
            life: 0.45 + Math.random() * 0.35,
            drag: 0.94,
            gravity: -2.2,
            twinkle: true,
          });
        }
      }

      const lifeFade = Math.max(0, 1 - Math.pow(p, 1.55));
      const shimmer = p > 0.45 ? 0.65 + 0.35 * Math.sin(st.age * 46 + i) : 1.0;

      for (let k = 0; k < TRAIL_STEPS - 1; k++) {
        if (segIdx >= maxSegs) break;
        const p0 = st.history[k];
        const p1 = st.history[k + 1];

        const headFade = (1 - k / (TRAIL_STEPS - 1)) * lifeFade * shimmer;
        const tailFade = (1 - (k + 1) / (TRAIL_STEPS - 1)) * lifeFade * shimmer;

        const c0 = k === 0 ? st.tipCol : st.streakCol;
        const c1 = st.streakCol;

        const base = segIdx * 6;
        this.trailPos[base] = p0.x;
        this.trailPos[base + 1] = p0.y;
        this.trailPos[base + 2] = p0.z;
        this.trailPos[base + 3] = p1.x;
        this.trailPos[base + 4] = p1.y;
        this.trailPos[base + 5] = p1.z;

        this.trailCol[base] = c0.r * headFade;
        this.trailCol[base + 1] = c0.g * headFade;
        this.trailCol[base + 2] = c0.b * headFade;
        this.trailCol[base + 3] = c1.r * tailFade;
        this.trailCol[base + 4] = c1.g * tailFade;
        this.trailCol[base + 5] = c1.b * tailFade;
        segIdx++;
      }
    }

    for (let i = this.anaarStreaks.length - 1; i >= 0; i--) {
      const a = this.anaarStreaks[i];
      a.age += safeDt;
      const p = a.age / a.life;
      if (p >= 1) {
        this.anaarStreaks.splice(i, 1);
        continue;
      }

      const d = Math.pow(0.972, dragStep);
      a.vx *= d;
      a.vy = a.vy * d - 10.8 * safeDt;
      a.vz *= d;

      a.x += a.vx * safeDt;
      a.y += a.vy * safeDt;
      a.z += a.vz * safeDt;

      if (segIdx < maxSegs) {
        const fade = (1 - p) * (0.7 + 0.3 * Math.sin(a.age * 55 + i));
        const tx = a.x - a.vx * 0.038;
        const ty = a.y - a.vy * 0.038;
        const tz = a.z - a.vz * 0.038;

        const base = segIdx * 6;
        this.trailPos[base] = a.x;
        this.trailPos[base + 1] = a.y;
        this.trailPos[base + 2] = a.z;
        this.trailPos[base + 3] = tx;
        this.trailPos[base + 4] = ty;
        this.trailPos[base + 5] = tz;

        this.trailCol[base] = 1.0 * fade;
        this.trailCol[base + 1] = 0.97 * fade;
        this.trailCol[base + 2] = 0.88 * fade;
        this.trailCol[base + 3] = 0.75 * fade * 0.35;
        this.trailCol[base + 4] = 0.7 * fade * 0.35;
        this.trailCol[base + 5] = 0.58 * fade * 0.35;
        segIdx++;
      }
    }

    this.trailGeo.setDrawRange(0, segIdx * 2);
    this.trailGeo.attributes.position.needsUpdate = true;
    this.trailGeo.attributes.color.needsUpdate = true;

    // 3) Update point particles
    for (let i = 0; i < MAX_PARTICLES; i++) {
      if (!this.active[i]) continue;

      this.age[i] += safeDt;
      const progress = this.age[i] / this.life[i];
      if (progress >= 1.0) {
        this.active[i] = 0;
        this.alphas[i] = 0;
        continue;
      }

      const d = Math.pow(this.drag[i], dragStep);
      this.vx[i] *= d;
      this.vy[i] = this.vy[i] * d + this.gravity[i] * safeDt;
      this.vz[i] *= d;

      const i3 = i * 3;
      this.positions[i3] += this.vx[i] * safeDt;
      this.positions[i3 + 1] += this.vy[i] * safeDt;
      this.positions[i3 + 2] += this.vz[i] * safeDt;

      if (this.isSmoke[i]) {
        this.alphas[i] = 0.14 * (1 - progress);
        this.sizes[i] = this.baseSize[i] * (1 + progress * 0.85);
      } else {
        let alpha = 1.0 - Math.pow(progress, 1.55);
        if (this.twinkle[i] && progress > 0.28) {
          alpha *= 0.42 + 0.58 * Math.sin(this.age[i] * 50 + i * 1.7);
        }
        this.alphas[i] = Math.max(0, alpha);
        this.sizes[i] = this.baseSize[i] * (1.0 - progress * 0.42);
      }
    }

    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.aColor.needsUpdate = true;
    this.geometry.attributes.aSize.needsUpdate = true;
    this.geometry.attributes.aAlpha.needsUpdate = true;

    // 4) Decay dynamic sky flash lights
    for (const slot of this.flashLights) {
      if (slot.life > 0) {
        slot.life = Math.max(0, slot.life - safeDt);
        const ratio = slot.life / slot.maxLife;
        slot.light.intensity = slot.peakIntensity * ratio * ratio;
      }
    }
  }

  dispose() {
    this.scene.remove(this.points);
    this.scene.remove(this.trailLines);
    this.scene.remove(this.chargeOrb);
    this.scene.remove(this.chargeLight);
    this.geometry.dispose();
    this.material.dispose();
    this.texture.dispose();
    this.chargeOrbTex.dispose();
    this.trailGeo.dispose();
    this.trailMat.dispose();
    for (const slot of this.flashLights) {
      this.scene.remove(slot.light);
    }
  }
}