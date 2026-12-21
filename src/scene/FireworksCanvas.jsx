import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { FireworksSystem } from './FireworksSystem';
import { createShaadiScene } from './ShaadiProps';
import { createBeachScene, createWindowScene } from './OtherScenes';
import { createMarineDriveScene } from './MarineDriveScene';
import { soundEngine } from '../audio/soundEngine';

function createSkyDome() {
  const geo = new THREE.SphereGeometry(95, 32, 24);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTopColor: { value: new THREE.Color(0x2a2166) },
      uBottomColor: { value: new THREE.Color(0x564896) },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uBottomColor;
      varying vec3 vWorldPos;
      void main() {
        float h = normalize(vWorldPos).y;
        float t = clamp(pow(max(h, 0.0), 0.55), 0.0, 1.0);
        vec3 col = mix(uBottomColor, uTopColor, t);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
  });

  return { mesh: new THREE.Mesh(geo, mat), material: mat };
}

function createStarfield() {
  const count = 380;
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.42;
    const r = 74 + Math.random() * 12;

    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi) + 2;
    positions[i * 3 + 2] = -Math.abs(r * Math.sin(phi) * Math.sin(theta)) - 10;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const mat = new THREE.PointsMaterial({
    color: 0xe6e8ff,
    size: 0.36,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });

  return new THREE.Points(geo, mat);
}

function createRealisticMoon() {
  const group = new THREE.Group();

  const size = 512;
  const discCanvas = document.createElement('canvas');
  discCanvas.width = size;
  discCanvas.height = size;
  const ctx = discCanvas.getContext('2d');

  ctx.save();
  ctx.beginPath();
  ctx.arc(256, 256, 248, 0, Math.PI * 2);
  ctx.clip();

  const baseGrad = ctx.createRadialGradient(215, 200, 18, 256, 256, 252);
  baseGrad.addColorStop(0.0, '#fffce6');
  baseGrad.addColorStop(0.55, '#ffed9e');
  baseGrad.addColorStop(0.86, '#f6d878');
  baseGrad.addColorStop(1.0, '#dfba5c');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  [
    [182, 198, 95, 76, -0.3, 0.14],
    [320, 212, 82, 68, 0.4, 0.12],
    [298, 310, 74, 58, -0.2, 0.13],
    [214, 326, 62, 48, 0.25, 0.1],
    [156, 286, 52, 40, 0.1, 0.09],
    [348, 152, 48, 38, -0.4, 0.08],
  ].forEach(([x, y, rx, ry, rot, alpha]) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    const mg = ctx.createRadialGradient(0, 0, 4, 0, 0, rx);
    mg.addColorStop(0, `rgba(162, 128, 62, ${alpha})`);
    mg.addColorStop(0.65, `rgba(176, 140, 72, ${alpha * 0.55})`);
    mg.addColorStop(1, 'rgba(176, 140, 72, 0)');
    ctx.fillStyle = mg;
    ctx.scale(1, ry / rx);
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  [
    [188, 224, 44, 0.28],
    [314, 286, 36, 0.24],
    [252, 336, 24, 0.22],
    [282, 178, 28, 0.18],
    [164, 316, 19, 0.17],
    [352, 228, 20, 0.16],
    [224, 150, 17, 0.15],
    [344, 344, 14, 0.16],
    [142, 232, 15, 0.14],
    [256, 256, 13, 0.14],
    [318, 132, 12, 0.14],
    [198, 376, 16, 0.15],
  ].forEach(([cx, cy, cr, alpha]) => {
    ctx.strokeStyle = `rgba(255, 252, 228, ${alpha * 0.7})`;
    ctx.lineWidth = Math.max(2, cr * 0.1);
    ctx.beginPath();
    ctx.arc(cx + 1.5, cy + 1.5, cr, 0, Math.PI * 2);
    ctx.stroke();

    const cg = ctx.createRadialGradient(cx - cr * 0.22, cy - cr * 0.22, cr * 0.08, cx, cy, cr);
    cg.addColorStop(0, `rgba(148, 112, 48, ${alpha * 1.05})`);
    cg.addColorStop(0.75, `rgba(168, 132, 64, ${alpha * 0.75})`);
    cg.addColorStop(1, `rgba(195, 158, 86, ${alpha * 0.35})`);
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(cx, cy, cr, 0, Math.PI * 2);
    ctx.fill();
  });

  for (let i = 0; i < 1400; i++) {
    ctx.fillStyle =
      Math.random() > 0.5 ? 'rgba(255,255,240,0.06)' : 'rgba(130,96,42,0.06)';
    ctx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
  }

  const limb = ctx.createRadialGradient(256, 256, 195, 256, 256, 250);
  limb.addColorStop(0, 'rgba(0,0,0,0)');
  limb.addColorStop(1, 'rgba(145, 108, 45, 0.22)');
  ctx.fillStyle = limb;
  ctx.fillRect(0, 0, size, size);
  ctx.restore();

  const moonTex = new THREE.CanvasTexture(discCanvas);
  moonTex.colorSpace = THREE.SRGBColorSpace;

  const moonDisc = new THREE.Mesh(
    new THREE.CircleGeometry(1.18, 48),
    new THREE.MeshBasicMaterial({
      map: moonTex,
      transparent: true,
      depthTest: true,
      depthWrite: false,
    })
  );
  group.add(moonDisc);

  const haloCanvas = document.createElement('canvas');
  haloCanvas.width = 256;
  haloCanvas.height = 256;
  const hCtx = haloCanvas.getContext('2d');
  const hGrad = hCtx.createRadialGradient(128, 128, 18, 128, 128, 128);
  hGrad.addColorStop(0.0, 'rgba(255, 240, 178, 0.56)');
  hGrad.addColorStop(0.38, 'rgba(255, 224, 140, 0.24)');
  hGrad.addColorStop(0.72, 'rgba(218, 196, 168, 0.08)');
  hGrad.addColorStop(1.0, 'rgba(200, 180, 160, 0.0)');
  hCtx.fillStyle = hGrad;
  hCtx.fillRect(0, 0, 256, 256);

  const haloSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(haloCanvas),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthTest: true,
      depthWrite: false,
    })
  );
  haloSprite.scale.set(7.4, 7.4, 1);
  haloSprite.position.z = -0.15;
  group.add(haloSprite);

  return group;
}

export default function FireworksCanvas({
  sceneId = 'shaadi',
  mode = 'setup',
  moonProgress = 0,
  muted = false,
  onFirstTap,
}) {
  const containerRef = useRef(null);
  const stateRef = useRef({
    sceneId,
    mode,
    moonProgress,
    onFirstTap,
    hasTapped: false,
  });

  useEffect(() => {
    stateRef.current.sceneId = sceneId;
    stateRef.current.mode = mode;
    stateRef.current.moonProgress = moonProgress;
    stateRef.current.onFirstTap = onFirstTap;
    if (mode !== 'playing') {
      stateRef.current.hasTapped = false;
    }
  }, [sceneId, mode, moonProgress, onFirstTap]);

  useEffect(() => {
    soundEngine.setMuted(muted);
  }, [muted]);

  const switchSceneRef = useRef(null);

  useEffect(() => {
    if (switchSceneRef.current) {
      switchSceneRef.current(sceneId);
    }
  }, [sceneId]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      200
    );

    const hemiLight = new THREE.HemisphereLight(0xa39ce8, 0x3b3460, 1.45);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xebe6ff, 0.92);
    dirLight.position.set(5, 14, 12);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(1024, 1024);
    dirLight.shadow.camera.left = -16;
    dirLight.shadow.camera.right = 16;
    dirLight.shadow.camera.top = 14;
    dirLight.shadow.camera.bottom = -4;
    dirLight.shadow.bias = -0.001;
    scene.add(dirLight);

    const skyDome = createSkyDome();
    scene.add(skyDome.mesh);

    const stars = createStarfield();
    scene.add(stars);

    const moon = createRealisticMoon();
    scene.add(moon);

    const scenesMap = {
      shaadi: createShaadiScene(),
      beach: createBeachScene(),
      marine: createMarineDriveScene(),
      window: createWindowScene(),
    };

    Object.entries(scenesMap).forEach(([key, obj]) => {
      obj.group.visible = key === stateRef.current.sceneId;
      scene.add(obj.group);
    });

    let activeSceneObj = scenesMap[stateRef.current.sceneId] || scenesMap.shaadi;

    const applySceneConfig = (id) => {
      Object.entries(scenesMap).forEach(([key, obj]) => {
        obj.group.visible = key === id;
      });
      activeSceneObj = scenesMap[id] || scenesMap.shaadi;

      skyDome.material.uniforms.uTopColor.value.copy(activeSceneObj.skyTopColor);
      skyDome.material.uniforms.uBottomColor.value.copy(activeSceneObj.skyBottomColor);

      // Hide night stars & moon during the golden sunset Marine Drive scene
      const isMarine = id === 'marine';
      stars.visible = !isMarine;
      moon.visible = stateRef.current.mode !== 'setup' && !isMarine;

      // Per-scene lighting & shadow control
      dirLight.castShadow = !activeSceneObj.useCustomShadowLight;
      dirLight.intensity = activeSceneObj.dirLightIntensity ?? 0.92;
      hemiLight.intensity = activeSceneObj.hemiIntensity ?? 1.45;

      camera.position.copy(activeSceneObj.cameraPos);
      camera.lookAt(activeSceneObj.cameraLookAt);
    };

    switchSceneRef.current = applySceneConfig;
    applySceneConfig(stateRef.current.sceneId);

    const fireworks = new FireworksSystem(scene, soundEngine);

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const tmpBox = new THREE.Box3();
    const tmpRoofPt = new THREE.Vector3();

    const computeSkyTarget = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNdc, camera);

      let targetNdcY = pointerNdc.y;
      let hitHouse = false;

      if (activeSceneObj.houseGroup) {
        const houseHits = raycaster.intersectObject(activeSceneObj.houseGroup, true);
        if (houseHits.length > 0) {
          hitHouse = true;
          tmpBox.setFromObject(activeSceneObj.houseGroup);
          tmpRoofPt.set(houseHits[0].point.x, tmpBox.max.y, houseHits[0].point.z);
          tmpRoofPt.project(camera);
          targetNdcY = Math.min(0.86, Math.max(pointerNdc.y, tmpRoofPt.y + 0.13));
        }
      }

      if (!hitHouse && activeSceneObj.cityBuildingMeshes) {
        const bldgHits = raycaster.intersectObjects(activeSceneObj.cityBuildingMeshes, false);
        if (bldgHits.length > 0) {
          const bldg = bldgHits[0].object;
          tmpBox.setFromObject(bldg);
          tmpRoofPt.set(bldgHits[0].point.x, tmpBox.max.y, bldgHits[0].point.z);
          tmpRoofPt.project(camera);
          targetNdcY = Math.min(0.86, Math.max(pointerNdc.y, tmpRoofPt.y + 0.11));
        }
      }

      const fz = activeSceneObj.fireworkZ ?? -13.5;
      raycaster.setFromCamera(new THREE.Vector2(pointerNdc.x, targetNdcY), camera);
      const hitPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -fz);
      const hitPoint = new THREE.Vector3();

      if (raycaster.ray.intersectPlane(hitPlane, hitPoint)) {
        return {
          x: hitPoint.x,
          y: Math.max(hitPoint.y, 4.4),
          z: fz,
        };
      }
      return null;
    };

    const hold = {
      active: false,
      chargingVisual: false,
      pointerId: null,
      startTime: 0,
      target: null,
    };

    const handlePointerDown = (e) => {
      if (e.button && e.button !== 0) return;
      if (stateRef.current.mode !== 'playing') return;

      soundEngine.unlock();

      if (!stateRef.current.hasTapped) {
        stateRef.current.hasTapped = true;
        if (stateRef.current.onFirstTap) {
          stateRef.current.onFirstTap();
        }
      }

      const pt = computeSkyTarget(e.clientX, e.clientY);
      if (!pt) return;

      hold.active = true;
      hold.chargingVisual = false;
      hold.pointerId = e.pointerId;
      hold.startTime = performance.now();
      hold.target = pt;
    };

    const handlePointerMove = (e) => {
      if (!hold.active || e.pointerId !== hold.pointerId) return;
      const pt = computeSkyTarget(e.clientX, e.clientY);
      if (pt) {
        hold.target = pt;
      }
    };

    const releaseHold = (e) => {
      if (!hold.active) return;
      if (e && e.pointerId !== undefined && e.pointerId !== hold.pointerId) return;

      const heldMs = performance.now() - hold.startTime;
      const pt = hold.target;

      hold.active = false;
      hold.chargingVisual = false;
      hold.pointerId = null;
      hold.target = null;

      fireworks.clearHoldCharge();
      soundEngine.stopCharge();

      if (pt && stateRef.current.mode === 'playing') {
        const charge01 = Math.max(0, Math.min(1, (heldMs - 160) / 1300));
        const chargeScale = heldMs > 180 ? 1.15 + charge01 * 0.42 : 1.0;
        fireworks.launch(pt.x, pt.y, pt.z, 0.25, chargeScale);
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', releaseHold);
    window.addEventListener('pointercancel', releaseHold);

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let rafId = 0;
    let ambientTimer = 0;
    let anaarTimer = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      if (activeSceneObj.update) {
        activeSceneObj.update(elapsed);
      }

      if (hold.active && hold.target) {
        if (stateRef.current.mode !== 'playing') {
          hold.active = false;
          hold.chargingVisual = false;
          fireworks.clearHoldCharge();
          soundEngine.stopCharge();
        } else {
          const heldMs = performance.now() - hold.startTime;
          if (heldMs > 160) {
            if (!hold.chargingVisual) {
              hold.chargingVisual = true;
              const pan = Math.max(-0.85, Math.min(0.85, hold.target.x / 16));
              soundEngine.startCharge(pan);
            }
            const charge01 = Math.min(1, (heldMs - 160) / 1300);
            fireworks.updateHoldCharge(
              hold.target.x,
              hold.target.y,
              hold.target.z,
              charge01,
              dt,
              elapsed
            );
          }
        }
      }

      if (stateRef.current.sceneId === 'shaadi' && stateRef.current.mode !== 'sleeping') {
        anaarTimer += dt;
        if (anaarTimer > 0.022 && activeSceneObj.anaarPositions) {
          anaarTimer = 0;
          activeSceneObj.anaarPositions.forEach((pos, idx) => {
            fireworks.spawnAnaarFountain(pos, idx * 1.75, elapsed);
          });
        }
      }

      const isSetup = stateRef.current.mode === 'setup';
      const isMarine = stateRef.current.sceneId === 'marine';
      stars.visible = !isMarine;
      moon.visible = !isSetup && !isMarine;

      if (!isSetup && !isMarine) {
        const p = THREE.MathUtils.clamp(stateRef.current.moonProgress, 0, 1);
        const startY = activeSceneObj.moonStartY ?? 13.8;
        const endY = activeSceneObj.moonEndY ?? 2.2;
        const baseX = activeSceneObj.moonBaseX ?? 3.1;
        const moonZ = activeSceneObj.moonZ ?? -32.0;

        moon.position.set(baseX - p * 0.4, THREE.MathUtils.lerp(startY, endY, p), moonZ);
        moon.lookAt(camera.position);
      }

      stars.material.opacity = 0.68 + 0.18 * Math.sin(elapsed * 1.5);

      if (stateRef.current.mode === 'setup') {
        ambientTimer += dt;
        if (ambientTimer > 4.2) {
          ambientTimer = 0;
          const prevMuted = soundEngine.muted;
          soundEngine.setMuted(true);
          const fz = activeSceneObj.fireworkZ ?? -13.5;
          fireworks.launch((Math.random() - 0.5) * 18, 7.6 + Math.random() * 3.8, fz, 0.25, 1.0);
          soundEngine.setMuted(prevMuted);
        }
      }

      fireworks.update(dt);
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      soundEngine.stopCharge();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', releaseHold);
      window.removeEventListener('pointercancel', releaseHold);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      fireworks.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 w-full h-full cursor-pointer touch-none"
    />
  );
}