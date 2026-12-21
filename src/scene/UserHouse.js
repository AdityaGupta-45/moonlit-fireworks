import * as THREE from 'three';

function createPlasterTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#e6c4b3';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 1 + Math.random() * 4.5;
    ctx.fillStyle =
      Math.random() > 0.5
        ? 'rgba(255, 242, 234, 0.09)'
        : 'rgba(120, 84, 68, 0.065)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const grad = ctx.createLinearGradient(0, 405, 0, 512);
  grad.addColorStop(0, 'rgba(105, 98, 92, 0)');
  grad.addColorStop(1, 'rgba(92, 86, 80, 0.36)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 405, 512, 107);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createWoodGrainTexture(baseHex = '#6c3c22') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 180; i++) {
    const x = Math.random() * 256;
    ctx.strokeStyle =
      Math.random() > 0.5 ? 'rgba(32, 15, 7, 0.18)' : 'rgba(175, 118, 76, 0.12)';
    ctx.lineWidth = 1 + Math.random() * 2.5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 6, 85, x - 6, 170, x + 3, 256);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createGreyBrickTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#c8cfd8';
  ctx.fillRect(0, 0, 128, 256);

  const rows = 14;
  const rowH = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rowH + 2;
    const offset = r % 2 === 0 ? 0 : 28;
    for (let x = -32; x < 160; x += 56) {
      const shade = 64 + Math.floor(Math.random() * 28);
      ctx.fillStyle = `rgb(${shade}, ${shade + 6}, ${shade + 13})`;
      ctx.fillRect(x + offset + 2, y, 52, rowH - 3.5);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(x + offset + 2, y, 52, 2.5);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createNameplateTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');

  const renderText = () => {
    ctx.fillStyle = '#e4bfa9';
    ctx.fillRect(0, 0, 1024, 384);

    for (let i = 0; i < 650; i++) {
      ctx.fillStyle =
        Math.random() > 0.5
          ? 'rgba(255,244,234,0.12)'
          : 'rgba(110,75,55,0.08)';
      ctx.fillRect(Math.random() * 1024, Math.random() * 384, 3, 3);
    }

    const borderGrad = ctx.createLinearGradient(0, 0, 0, 384);
    borderGrad.addColorStop(0, 'rgba(255,245,235,0.28)');
    borderGrad.addColorStop(0.5, 'rgba(0,0,0,0)');
    borderGrad.addColorStop(1, 'rgba(65,40,25,0.24)');
    ctx.fillStyle = borderGrad;
    ctx.fillRect(0, 0, 1024, 384);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#221209';
    ctx.strokeStyle = '#221209';

    ctx.font = '700 84px "Kalam", "Noto Sans Devanagari", serif';
    ctx.fillText('सन् 1985 ई०', 525, 114);

    ctx.font = '700 112px "Kalam", "Noto Sans Devanagari", serif';
    ctx.fillText('श्री बालेश्वर गुप्ता', 495, 248);

    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(88, 224);
    ctx.quadraticCurveTo(126, 227, 162, 230);
    ctx.moveTo(816, 250);
    ctx.quadraticCurveTo(862, 246, 912, 242);
    ctx.stroke();
  };

  renderText();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      renderText();
      tex.needsUpdate = true;
    });
  }
  return tex;
}

function createScallopedPlaque(w, h, depth, tex) {
  const hw = w / 2;
  const hh = h / 2;
  const r = h * 0.28;

  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.absarc(hw, -hh, r, Math.PI, Math.PI * 0.5, true);
  shape.lineTo(hw, hh - r);
  shape.absarc(hw, hh, r, -Math.PI * 0.5, -Math.PI, true);
  shape.lineTo(-hw + r, hh);
  shape.absarc(-hw, hh, r, 0, -Math.PI * 0.5, true);
  shape.lineTo(-hw, -hh + r);
  shape.absarc(-hw, -hh, r, Math.PI * 0.5, 0, true);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 16,
  });

  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + hw) / w, (pos.getY(i) + hh) / h);
  }
  uv.needsUpdate = true;

  const frontMat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.84,
    metalness: 0.02,
  });
  const sideMat = new THREE.MeshStandardMaterial({ color: 0xc99f89, roughness: 0.9 });
  return new THREE.Mesh(geo, [frontMat, sideMat]);
}

// =====================================================
// EXACT GROUND FLOOR CARVED CEMENT JALI (100% Match to image_f5da78.jpg!)
// 2 Ornate 7-Petal Lotus Flowers + Cusped Mughal Arches + Center Baluster
// + Scalloped Side Perforations + Recessed Warm Ochre Top Lintel + 3D Bump Map
// =====================================================
function createCarvedDoorJaliTextures() {
  const W = 1024;
  const H = 450;

  const drawPanel = (ctx, isBump) => {
    const voidCol = isBump ? '#000000' : '#0f0907';
    const stoneBase = isBump ? '#a6a6a6' : '#ddd3c4';
    const stoneLight = isBump ? '#e6e6e6' : '#eee6d8';
    const stonePeak = isBump ? '#ffffff' : '#f7f1e6';
    const stoneShade = isBump ? '#5c5c5c' : '#afa28f';
    const stoneDeep = isBump ? '#2e2e2e' : '#7b6e5e';

    // 1) Base off-white carved cement slab
    ctx.fillStyle = stoneBase;
    ctx.fillRect(0, 0, W, H);

    // Subtle stone texture on cement
    if (!isBump) {
      for (let i = 0; i < 2200; i++) {
        ctx.fillStyle =
          Math.random() > 0.5
            ? 'rgba(255, 250, 240, 0.14)'
            : 'rgba(115, 98, 78, 0.08)';
        ctx.fillRect(Math.random() * W, 56 + Math.random() * (H - 56), 3, 3);
      }
    }

    // 2) Top recessed warm ochre/yellow-tan lintel strip (exact photo top band)
    const lintelH = 56;
    if (isBump) {
      ctx.fillStyle = '#424242';
      ctx.fillRect(0, 0, W, lintelH);
    } else {
      const lGrad = ctx.createLinearGradient(0, 0, 0, lintelH);
      lGrad.addColorStop(0, '#ae9468');
      lGrad.addColorStop(0.55, '#cbb281');
      lGrad.addColorStop(1, '#d7bf90');
      ctx.fillStyle = lGrad;
      ctx.fillRect(0, 0, W, lintelH);
    }

    // Thin horizontal recess shadow line right below lintel
    ctx.fillStyle = stoneDeep;
    ctx.fillRect(0, lintelH, W, 6);

    // 3) Left & Right Scalloped Vertical Perforated Side Borders
    const drawSideCutouts = (xPos, facingRight) => {
      const ys = [110, 198, 286, 374];
      ys.forEach((cy) => {
        // Subtle bevel halo around cutout
        ctx.fillStyle = stoneShade;
        ctx.beginPath();
        if (facingRight) {
          ctx.arc(xPos, cy, 29, -Math.PI * 0.5, Math.PI * 0.5, false);
        } else {
          ctx.arc(xPos, cy, 29, Math.PI * 0.5, Math.PI * 1.5, false);
        }
        ctx.closePath();
        ctx.fill();

        // Deep dark D-shaped cutout hole
        ctx.fillStyle = voidCol;
        ctx.beginPath();
        if (facingRight) {
          ctx.arc(xPos - 2, cy, 23, -Math.PI * 0.48, Math.PI * 0.48, false);
        } else {
          ctx.arc(xPos + 2, cy, 23, Math.PI * 0.52, Math.PI * 1.48, false);
        }
        ctx.closePath();
        ctx.fill();
      });
    };

    // Left vertical pillar (x: 68..106) with cutouts on both outer & inner sides
    drawSideCutouts(64, false); // Left outer holes
    drawSideCutouts(110, true); // Inner holes right of left bar

    // Right vertical pillar (x: 918..956) — exact mirror
    drawSideCutouts(914, false); // Inner holes left of right bar
    drawSideCutouts(960, true); // Right outer holes

    // Raised shading on left & right vertical side bars
    [68, 918].forEach((bx) => {
      const barGrad = ctx.createLinearGradient(bx, 0, bx + 38, 0);
      barGrad.addColorStop(0, stoneShade);
      barGrad.addColorStop(0.35, stoneLight);
      barGrad.addColorStop(0.65, stoneBase);
      barGrad.addColorStop(1, stoneShade);
      ctx.fillStyle = barGrad;
      ctx.fillRect(bx, lintelH + 6, 38, H - lintelH - 28);
    });

    // 4) TWO LARGE CUSPED / MULTIFOIL ARCH CAVITIES (Bay 1: cx=334, Bay 2: cx=690)
    const bayCenters = [334, 690];

    const traceCuspedArch = (cx, expand = 0) => {
      ctx.beginPath();
      // Left outer vertical base to lower-left shoulder
      ctx.moveTo(cx - 148 - expand, 422);
      ctx.quadraticCurveTo(cx - 154 - expand, 315, cx - 122 - expand, 224);
      // Mid-left cusp lobe
      ctx.quadraticCurveTo(cx - 124 - expand, 174 - expand, cx - 84 - expand, 152 - expand);
      // Upper-left deep foil lobe (creates exact heart/clover hollow beside top petal!)
      ctx.quadraticCurveTo(cx - 88 - expand, 102 - expand, cx - 34, 106 - expand);
      // Center crown lobe at top of arch
      ctx.quadraticCurveTo(cx, 72 - expand, cx + 34, 106 - expand);
      // Upper-right deep foil lobe
      ctx.quadraticCurveTo(cx + 88 + expand, 102 - expand, cx + 84 + expand, 152 - expand);
      // Mid-right cusp lobe
      ctx.quadraticCurveTo(cx + 124 + expand, 174 - expand, cx + 122 + expand, 224);
      // Lower-right shoulder to bottom base
      ctx.quadraticCurveTo(cx + 154 + expand, 315, cx + 148 + expand, 422);
      ctx.closePath();
    };

    bayCenters.forEach((cx) => {
      // Outer raised carved arch molding border (double scalloped frame!)
      traceCuspedArch(cx, 17);
      ctx.fillStyle = stoneLight;
      ctx.fill();
      ctx.strokeStyle = stoneShade;
      ctx.lineWidth = 4;
      ctx.stroke();

      // Inner recessed arch step
      traceCuspedArch(cx, 6);
      ctx.fillStyle = stoneShade;
      ctx.fill();

      // Deep dark interior void behind the carved flower
      traceCuspedArch(cx, 0);
      ctx.fillStyle = voidCol;
      ctx.fill();
    });

    // 5) SPANDREL CARVINGS (Exact star + wavy relief scrolls above center & corners!)
    const drawCarvedStar = (sx, sy, outerR, rays = 6) => {
      ctx.save();
      ctx.translate(sx, sy);
      for (let i = 0; i < rays; i++) {
        ctx.save();
        ctx.rotate((i / rays) * Math.PI * 2);
        ctx.fillStyle = stoneShade;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-5, -outerR * 0.45);
        ctx.lineTo(0, -outerR);
        ctx.lineTo(5, -outerR * 0.45);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = stoneLight;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -4);
        ctx.lineTo(0, -outerR * 0.85);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    };

    // Center spandrel 6-point star (above central baluster pillar)
    drawCarvedStar(512, 128, 34, 6);
    // Top-left & top-right corner spandrel small radiating motifs
    drawCarvedStar(178, 122, 26, 6);
    drawCarvedStar(846, 122, 26, 6);

    // Wavy carved eyebrow/scroll lines across top spandrels
    ctx.strokeStyle = stoneShade;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(190, 82);
    ctx.quadraticCurveTo(235, 94, 278, 80);
    ctx.moveTo(390, 80);
    ctx.quadraticCurveTo(452, 96, 512, 78);
    ctx.quadraticCurveTo(572, 96, 634, 80);
    ctx.moveTo(746, 80);
    ctx.quadraticCurveTo(789, 94, 834, 82);
    ctx.stroke();

    // 6) CENTRAL SCULPTED BALUSTER PILLAR (between the 2 flowers, x = 512)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(486, 212);
    ctx.lineTo(538, 212);
    ctx.quadraticCurveTo(534, 232, 524, 250); // Under capital neck
    ctx.quadraticCurveTo(540, 314, 526, 376); // Plump baluster belly
    ctx.quadraticCurveTo(538, 396, 544, 424); // Flared pedestal base
    ctx.lineTo(480, 424);
    ctx.quadraticCurveTo(486, 396, 498, 376);
    ctx.quadraticCurveTo(484, 314, 500, 250);
    ctx.quadraticCurveTo(490, 232, 486, 212);
    ctx.closePath();

    const colGrad = ctx.createLinearGradient(484, 0, 540, 0);
    colGrad.addColorStop(0, stoneShade);
    colGrad.addColorStop(0.35, stoneLight);
    colGrad.addColorStop(0.55, stonePeak);
    colGrad.addColorStop(1, stoneShade);
    ctx.fillStyle = colGrad;
    ctx.fill();
    ctx.strokeStyle = stoneDeep;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Horizontal carved collar rings on baluster capital & base
    ctx.strokeStyle = stoneDeep;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(488, 224);
    ctx.lineTo(536, 224);
    ctx.moveTo(495, 384);
    ctx.lineTo(529, 384);
    ctx.stroke();

    // Center vertical fluted highlight along baluster belly
    ctx.strokeStyle = stonePeak;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(512, 248);
    ctx.lineTo(512, 378);
    ctx.stroke();
    ctx.restore();

    // 7) TWO LARGE CARVED 7-PETAL + STEM LOTUS FLOWERS (Exact image_f5da78.jpg!)
    const drawSculptedPetal = (x0, y0, xTip, yTip, width, curveOffset = 0) => {
      const dx = xTip - x0;
      const dy = yTip - y0;
      const len = Math.hypot(dx, dy);
      const nx = -dy / len;
      const ny = dx / len;

      const mx = (x0 + xTip) * 0.5 + nx * curveOffset;
      const my = (y0 + yTip) * 0.5 + ny * curveOffset;

      const c1x = x0 + dx * 0.36 + nx * (width + curveOffset * 0.7);
      const c1y = y0 + dy * 0.36 + ny * (width + curveOffset * 0.7);
      const c2x = x0 + dx * 0.36 - nx * (width - curveOffset * 0.7);
      const c2y = y0 + dy * 0.36 - ny * (width - curveOffset * 0.7);

      // Soft carved shadow under petal
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(c1x, c1y, xTip, yTip);
      ctx.quadraticCurveTo(c2x, c2y, x0, y0);
      ctx.closePath();

      const pGrad = ctx.createLinearGradient(c1x, c1y, c2x, c2y);
      pGrad.addColorStop(0, stoneShade);
      pGrad.addColorStop(0.35, stoneBase);
      pGrad.addColorStop(0.55, stoneLight);
      pGrad.addColorStop(1, stoneShade);
      ctx.fillStyle = pGrad;
      ctx.fill();

      ctx.strokeStyle = stoneDeep;
      ctx.lineWidth = 3;
      ctx.stroke();

      // Raised central carved midrib spine running down the petal!
      ctx.strokeStyle = stonePeak;
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x0 + dx * 0.14, y0 + dy * 0.14);
      ctx.quadraticCurveTo(mx, my, x0 + dx * 0.86, y0 + dy * 0.86);
      ctx.stroke();

      ctx.strokeStyle = stoneShade;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x0 + dx * 0.16 + nx * 3.5, y0 + dy * 0.16 + ny * 3.5);
      ctx.quadraticCurveTo(mx + nx * 3.5, my + ny * 3.5, x0 + dx * 0.82 + nx * 2, y0 + dy * 0.82 + ny * 2);
      ctx.stroke();
    };

    bayCenters.forEach((cx) => {
      const cy = 266;

      // A) Sturdy Flared Vertical Pedestal Stem down to bottom sill
      ctx.beginPath();
      ctx.moveTo(cx - 18, cy + 12);
      ctx.quadraticCurveTo(cx - 15, 358, cx - 34, 424);
      ctx.lineTo(cx + 34, 424);
      ctx.quadraticCurveTo(cx + 15, 358, cx + 18, cy + 12);
      ctx.closePath();
      const stemGrad = ctx.createLinearGradient(cx - 28, 0, cx + 28, 0);
      stemGrad.addColorStop(0, stoneShade);
      stemGrad.addColorStop(0.45, stoneLight);
      stemGrad.addColorStop(1, stoneShade);
      ctx.fillStyle = stemGrad;
      ctx.fill();
      ctx.strokeStyle = stoneDeep;
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.strokeStyle = stonePeak;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, cy + 20);
      ctx.lineTo(cx, 412);
      ctx.stroke();

      // B) 2 Lower-Diagonal Petals (sweeping down-left & down-right)
      drawSculptedPetal(cx, cy, cx - 122, 392, 34, -14);
      drawSculptedPetal(cx, cy, cx + 122, 392, 34, 14);

      // C) 2 Horizontal Wide Side Petals (reaching out to side pillar & center baluster)
      drawSculptedPetal(cx, cy, cx - 152, 286, 36, -12);
      drawSculptedPetal(cx, cy, cx + 152, 286, 36, 12);

      // D) 2 Upper-Diagonal Curved Petals (swooping outward & hooking up beside top arch lobes!)
      drawSculptedPetal(cx, cy, cx - 102, 162, 35, 22);
      drawSculptedPetal(cx, cy, cx + 102, 162, 35, -22);

      // E) 1 Tall Broad Pointed Top Vertical Petal (fills center crown of cusped arch!)
      drawSculptedPetal(cx, cy, cx, 94, 42, 0);

      // F) Central Carved Flower Hub Ring + Recessed Dimple
      ctx.fillStyle = stoneLight;
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = stoneShade;
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = stoneDeep;
      ctx.beginPath();
      ctx.arc(cx, cy, 10, 0, Math.PI * 2);
      ctx.fill();
    });

    // 8) Bottom Concrete Sill Ledge & Outer Recessed Niche Shadow Frame
    ctx.fillStyle = stoneBase;
    ctx.fillRect(0, 422, W, 28);
    ctx.fillStyle = stoneLight;
    ctx.fillRect(0, 422, W, 5);
    ctx.fillStyle = stoneDeep;
    ctx.fillRect(0, 442, W, 8);

    // Subtle dark recess shadow along left & right outer edges
    if (!isBump) {
      const leftRim = ctx.createLinearGradient(0, 0, 22, 0);
      leftRim.addColorStop(0, 'rgba(35, 20, 14, 0.45)');
      leftRim.addColorStop(1, 'rgba(35, 20, 14, 0)');
      ctx.fillStyle = leftRim;
      ctx.fillRect(0, 0, 22, H);

      const rightRim = ctx.createLinearGradient(W - 22, 0, W, 0);
      rightRim.addColorStop(0, 'rgba(35, 20, 14, 0)');
      rightRim.addColorStop(1, 'rgba(35, 20, 14, 0.45)');
      ctx.fillStyle = rightRim;
      ctx.fillRect(W - 22, 0, 22, H);
    }
  };

  // Color Map
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = W;
  colorCanvas.height = H;
  drawPanel(colorCanvas.getContext('2d'), false);
  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  // Matching 3D Relief Bump Map
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = W;
  bumpCanvas.height = H;
  const bCtx = bumpCanvas.getContext('2d');
  drawPanel(bCtx, true);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 4;

  return { map, bumpMap };
}

function createUpperSlotJaliTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 170;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#e2d8cc';
  ctx.fillRect(0, 0, 512, 170);

  const cols = 10;
  const padX = 22;
  const colW = (512 - padX * 2) / cols;

  for (let row = 0; row < 2; row++) {
    const y = row === 0 ? 18 : 94;
    for (let c = 0; c < cols; c++) {
      ctx.fillStyle = '#241a16';
      ctx.beginPath();
      ctx.roundRect(padX + c * colW + 9, y, colW - 18, 58, 10);
      ctx.fill();
    }
  }

  ctx.strokeStyle = '#c8bdb0';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 504, 162);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRailingBayTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, 512, 256);

  const stripY = 204;
  const stripH = 44;
  ctx.fillStyle = 'rgba(210, 206, 204, 0.24)';
  ctx.fillRect(0, stripY, 512, stripH);

  ctx.strokeStyle = '#d4d0ce';
  ctx.lineWidth = 3.5;
  for (let x = -48; x < 560; x += 26) {
    ctx.beginPath();
    ctx.moveTo(x, stripY);
    ctx.lineTo(x + stripH, stripY + stripH);
    ctx.moveTo(x + stripH, stripY);
    ctx.lineTo(x, stripY + stripH);
    ctx.stroke();
  }

  ctx.fillStyle = '#181a1f';
  ctx.fillRect(0, 6, 512, 16);
  ctx.fillRect(0, 194, 512, 12);
  ctx.fillRect(0, 244, 512, 12);

  [16, 52, 118, 152, 208, 304, 360, 394, 460, 496].forEach((bx) => {
    ctx.fillRect(bx - 4, 16, 8, 182);
  });

  [85, 180, 332, 427].forEach((sx) => {
    ctx.strokeStyle = '#1d2228';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(sx, 22);
    ctx.lineTo(sx, 194);
    ctx.stroke();

    ctx.lineWidth = 4.5;
    for (let sy = 56; sy <= 160; sy += 48) {
      ctx.beginPath();
      ctx.arc(sx - 9, sy, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sx + 9, sy + 14, 10, 0, Math.PI * 2);
      ctx.stroke();
    }
  });

  const cx = 256;
  const cy = 108;
  ctx.fillStyle = '#d8dce2';
  ctx.beginPath();
  ctx.arc(cx, cy, 40, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#1a1c22';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, 38, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 3.5;
  for (let s = 0; s < 10; s++) {
    const a = (s / 10) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * 36, cy + Math.sin(a) * 36);
    ctx.stroke();
  }
  ctx.fillStyle = '#1a1c22';
  ctx.beginPath();
  ctx.arc(cx, cy, 8, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildBarredWindow({ w, h, bars = 4, glow = false, woodMat, ironMat, glowMat, darkMat }) {
  const g = new THREE.Group();
  const frameT = 0.065;
  const depth = 0.14;

  const back = new THREE.Mesh(
    new THREE.PlaneGeometry(w - frameT, h - frameT),
    glow ? glowMat : darkMat
  );
  back.position.z = 0.01;
  g.add(back);

  const top = new THREE.Mesh(new THREE.BoxGeometry(w, frameT, depth), woodMat);
  top.position.set(0, h / 2 - frameT / 2, depth / 2);
  const bot = top.clone();
  bot.position.y = -h / 2 + frameT / 2;

  const left = new THREE.Mesh(new THREE.BoxGeometry(frameT, h, depth), woodMat);
  left.position.set(-w / 2 + frameT / 2, 0, depth / 2);
  const right = left.clone();
  right.position.x = w / 2 - frameT / 2;
  g.add(top, bot, left, right);

  const innerW = w - frameT * 2;
  const innerH = h - frameT * 2;
  for (let i = 1; i <= bars; i++) {
    const x = -innerW / 2 + (innerW / (bars + 1)) * i;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, innerH, 6), ironMat);
    bar.position.set(x, 0, 0.075);
    g.add(bar);
  }

  const midBar = new THREE.Mesh(new THREE.BoxGeometry(innerW, 0.024, 0.024), ironMat);
  midBar.position.set(0, 0, 0.078);
  g.add(midBar);
  return g;
}

function buildLouveredWindow({ w, h, woodMat, shutterMat, ironMat, glowMat }) {
  const g = new THREE.Group();
  const frameT = 0.065;
  const depth = 0.15;

  const back = new THREE.Mesh(new THREE.PlaneGeometry(w - frameT, h - frameT), glowMat);
  back.position.z = 0.01;
  g.add(back);

  const top = new THREE.Mesh(new THREE.BoxGeometry(w, frameT, depth), woodMat);
  top.position.set(0, h / 2 - frameT / 2, depth / 2);
  const bot = top.clone();
  bot.position.y = -h / 2 + frameT / 2;
  const left = new THREE.Mesh(new THREE.BoxGeometry(frameT, h, depth), woodMat);
  left.position.set(-w / 2 + frameT / 2, 0, depth / 2);
  const right = left.clone();
  right.position.x = w / 2 - frameT / 2;
  g.add(top, bot, left, right);

  const innerW = w - frameT * 2;
  const innerH = h - frameT * 2;
  const bayW = innerW / 3;

  [-bayW / 2, bayW / 2].forEach((dx) => {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.045, innerH, depth * 0.9), woodMat);
    mullion.position.set(dx, 0, depth / 2);
    g.add(mullion);
  });

  const slatCount = 9;
  [-bayW, bayW].forEach((centerX) => {
    for (let s = 0; s < slatCount; s++) {
      const sy = -innerH / 2 + ((s + 0.5) / slatCount) * innerH;
      const slat = new THREE.Mesh(new THREE.BoxGeometry(bayW - 0.04, 0.032, 0.055), shutterMat);
      slat.position.set(centerX, sy, 0.065);
      slat.rotation.x = 0.35;
      g.add(slat);
    }
  });

  for (let b = 1; b <= 3; b++) {
    const bx = -bayW / 2 + (bayW / 4) * b;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, innerH, 6), ironMat);
    bar.position.set(bx, 0, 0.075);
    g.add(bar);
  }
  const midBar = new THREE.Mesh(new THREE.BoxGeometry(bayW, 0.022, 0.022), ironMat);
  midBar.position.set(0, 0, 0.078);
  g.add(midBar);
  return g;
}

function buildClosedWoodenDoor({ w, h, diamondPanels = false, woodMat, panelMat, ironMat }) {
  const g = new THREE.Group();
  const frameT = 0.08;
  const depth = 0.16;

  const top = new THREE.Mesh(new THREE.BoxGeometry(w, frameT, depth), woodMat);
  top.position.set(0, h / 2 - frameT / 2, depth / 2);
  const left = new THREE.Mesh(new THREE.BoxGeometry(frameT, h, depth), woodMat);
  left.position.set(-w / 2 + frameT / 2, 0, depth / 2);
  const right = left.clone();
  right.position.x = w / 2 - frameT / 2;
  g.add(top, left, right);

  const innerW = w - frameT * 2;
  const innerH = h - frameT;

  const doorSlab = new THREE.Mesh(new THREE.BoxGeometry(innerW, innerH, 0.06), panelMat);
  doorSlab.position.set(0, -frameT / 2, 0.045);
  g.add(doorSlab);

  const seam = new THREE.Mesh(new THREE.BoxGeometry(0.024, innerH, 0.075), woodMat);
  seam.position.set(0, -frameT / 2, 0.055);
  g.add(seam);

  [-innerW * 0.25, innerW * 0.25].forEach((px) => {
    [innerH * 0.2, -innerH * 0.22].forEach((py) => {
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(innerW * 0.34, innerH * 0.3, 0.025),
        woodMat
      );
      panel.position.set(px, py - 0.04, 0.08);
      if (diamondPanels && py > 0) {
        const diamond = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.028), panelMat);
        diamond.rotation.z = Math.PI / 4;
        diamond.position.set(px, py - 0.04, 0.09);
        g.add(diamond);
      }
      g.add(panel);
    });
  });

  const latch = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.026, 0.03), ironMat);
  latch.position.set(0, -0.1, 0.095);
  g.add(latch);
  return g;
}

function buildBalconyRailing({ width, zFront, zBack, brickMat, railingMat }) {
  const g = new THREE.Group();
  const railH = 0.92;
  const pillarW = 0.28;
  const pillarD = 0.24;
  const bayCount = 4;
  const stepX = (width - pillarW) / bayCount;

  for (let i = 0; i <= bayCount; i++) {
    const px = -width / 2 + pillarW / 2 + i * stepX;
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(pillarW, railH + 0.06, pillarD), brickMat);
    pillar.position.set(px, (railH + 0.06) / 2, zFront);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    g.add(pillar);

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(pillarW + 0.04, 0.05, pillarD + 0.04),
      brickMat
    );
    cap.position.set(px, railH + 0.08, zFront);
    g.add(cap);
  }

  const bayW = stepX - pillarW + 0.04;
  for (let i = 0; i < bayCount; i++) {
    const cx = -width / 2 + pillarW / 2 + (i + 0.5) * stepX;
    const bayMesh = new THREE.Mesh(new THREE.PlaneGeometry(bayW, railH), railingMat);
    bayMesh.position.set(cx, railH / 2, zFront);
    g.add(bayMesh);
  }

  const sideLen = Math.abs(zFront - zBack);
  [-width / 2 + pillarW / 2, width / 2 - pillarW / 2].forEach((sx) => {
    const sideMesh = new THREE.Mesh(new THREE.PlaneGeometry(sideLen, railH), railingMat);
    sideMesh.rotation.y = Math.PI / 2;
    sideMesh.position.set(sx, railH / 2, (zFront + zBack) / 2);
    g.add(sideMesh);
  });

  return g;
}

export function createUserHouse() {
  const group = new THREE.Group();

  const plasterTex = createPlasterTexture();
  const wallMat = new THREE.MeshStandardMaterial({
    map: plasterTex,
    roughness: 0.88,
    metalness: 0.02,
  });
  const slabMat = new THREE.MeshStandardMaterial({ color: 0xd9b8a7, roughness: 0.9 });
  const undersideMat = new THREE.MeshStandardMaterial({ color: 0xeed8cb, roughness: 0.85 });
  const brickMat = new THREE.MeshStandardMaterial({
    map: createGreyBrickTexture(),
    roughness: 0.82,
  });
  const railingMat = new THREE.MeshStandardMaterial({
    map: createRailingBayTexture(),
    transparent: true,
    alphaTest: 0.25,
    side: THREE.DoubleSide,
    roughness: 0.45,
    metalness: 0.55,
  });

  const woodTexDark = createWoodGrainTexture('#58311b');
  const woodTexWarm = createWoodGrainTexture('#784527');
  const woodMat = new THREE.MeshStandardMaterial({ map: woodTexDark, roughness: 0.72 });
  const panelMat = new THREE.MeshStandardMaterial({ map: woodTexWarm, roughness: 0.65 });
  const shutterMat = new THREE.MeshStandardMaterial({ map: woodTexDark, roughness: 0.72 });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x1a1d24,
    roughness: 0.4,
    metalness: 0.75,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x161116, roughness: 0.95 });
  const warmGlowMat = new THREE.MeshBasicMaterial({ color: 0xffdf99 });
  const brightWarmGlowMat = new THREE.MeshBasicMaterial({ color: 0xffeebe });
  const pipeMat = new THREE.MeshStandardMaterial({ color: 0xdcd6d0, roughness: 0.62 });
  const beamMat = new THREE.MeshStandardMaterial({ color: 0x261d19, roughness: 0.85 });

  const W = 8.4;
  const D = 4.2;
  const frontZ = D / 2;
  const gfH = 2.68;
  const ffH = 2.58;
  const slabT = 0.2;

  // 1) GROUND FLOOR
  const gfBody = new THREE.Mesh(new THREE.BoxGeometry(W, gfH, D), wallMat);
  gfBody.position.set(0, gfH / 2, 0);
  gfBody.castShadow = true;
  gfBody.receiveShadow = true;
  group.add(gfBody);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(W + 0.25, 0.14, D + 0.25), slabMat);
  plinth.position.set(0, 0.07, 0);
  plinth.receiveShadow = true;
  group.add(plinth);

  // Clean continuous white drainpipe running from ground floor up through first floor to terrace slab
  const pipeTotalH = gfH + slabT + ffH;
  const drainPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.065, pipeTotalH, 10),
    pipeMat
  );
  drainPipe.position.set(-3.95, pipeTotalH / 2, frontZ + 0.08);
  group.add(drainPipe);

  const conduit = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, W - 0.5, 6), pipeMat);
  conduit.rotation.z = Math.PI / 2;
  conduit.position.set(0, gfH - 0.16, frontZ + 0.03);
  group.add(conduit);

  const gfWin1 = buildBarredWindow({
    w: 0.92,
    h: 1.02,
    bars: 5,
    glow: true,
    woodMat,
    ironMat,
    glowMat: warmGlowMat,
    darkMat,
  });
  gfWin1.position.set(-3.08, 1.02, frontZ);
  group.add(gfWin1);

  const gfDoor1 = buildClosedWoodenDoor({
    w: 1.12,
    h: 1.84,
    diamondPanels: false,
    woodMat,
    panelMat,
    ironMat,
  });
  gfDoor1.position.set(-1.48, 0.94, frontZ);
  group.add(gfDoor1);

  // Exact Carved 2-Lotus + Cusped Arch Cement Jali above Left Door (100% Match to image_f5da78.jpg!)
  const { map: doorJaliMap, bumpMap: doorJaliBump } = createCarvedDoorJaliTextures();
  const doorJaliFrontMat = new THREE.MeshStandardMaterial({
    map: doorJaliMap,
    bumpMap: doorJaliBump,
    bumpScale: 0.035,
    roughness: 0.86,
    metalness: 0.02,
  });
  const doorJaliSideMat = new THREE.MeshStandardMaterial({
    color: 0xcab09c,
    roughness: 0.9,
  });
  const doorJali = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.36, 0.055), [
    doorJaliSideMat,
    doorJaliSideMat,
    doorJaliSideMat,
    doorJaliSideMat,
    doorJaliFrontMat,
    doorJaliSideMat,
  ]);
  doorJali.position.set(-1.48, 2.12, frontZ + 0.01);
  group.add(doorJali);

  const gfWin2 = buildBarredWindow({
    w: 0.78,
    h: 0.96,
    bars: 4,
    glow: true,
    woodMat,
    ironMat,
    glowMat: warmGlowMat,
    darkMat,
  });
  gfWin2.position.set(0.12, 1.04, frontZ);
  group.add(gfWin2);

  const gfDoor2 = buildClosedWoodenDoor({
    w: 1.14,
    h: 1.86,
    diamondPanels: false,
    woodMat,
    panelMat,
    ironMat,
  });
  gfDoor2.position.set(1.62, 0.95, frontZ);
  group.add(gfDoor2);

  const chhajja = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.065, 0.62), slabMat);
  chhajja.position.set(1.62, 1.97, frontZ + 0.28);
  chhajja.rotation.x = 0.14;
  chhajja.castShadow = true;
  group.add(chhajja);

  const nameplate = createScallopedPlaque(1.44, 0.5, 0.045, createNameplateTexture());
  nameplate.position.set(1.62, 2.34, frontZ + 0.01);
  group.add(nameplate);

  const gfWin3 = buildBarredWindow({
    w: 0.66,
    h: 0.84,
    bars: 3,
    glow: true,
    woodMat,
    ironMat,
    glowMat: warmGlowMat,
    darkMat,
  });
  gfWin3.position.set(3.15, 1.12, frontZ);
  group.add(gfWin3);

  [0.08, 0.98, 1.88, 2.78, 3.68].forEach((bx) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.13, 0.88), beamMat);
    beam.position.set(bx, gfH - 0.06, frontZ + 0.42);
    group.add(beam);
  });

  // 2) FIRST FLOOR
  const balconyOverhang = 0.98;
  const slabDepth = D + balconyOverhang;
  const slabCenterZ = balconyOverhang / 2;
  const slabW = W + 0.36;

  const ffSlab = new THREE.Mesh(new THREE.BoxGeometry(slabW, slabT, slabDepth), [
    slabMat,
    slabMat,
    slabMat,
    undersideMat,
    slabMat,
    slabMat,
  ]);
  ffSlab.position.set(0, gfH + slabT / 2, slabCenterZ);
  ffSlab.castShadow = true;
  ffSlab.receiveShadow = true;
  group.add(ffSlab);

  const ffBaseY = gfH + slabT;
  const ffBody = new THREE.Mesh(new THREE.BoxGeometry(W, ffH, D), wallMat);
  ffBody.position.set(0, ffBaseY + ffH / 2, 0);
  ffBody.castShadow = true;
  ffBody.receiveShadow = true;
  group.add(ffBody);

  const ffWin1 = buildBarredWindow({
    w: 0.86,
    h: 0.94,
    bars: 4,
    glow: true,
    woodMat,
    ironMat,
    glowMat: brightWarmGlowMat,
    darkMat,
  });
  ffWin1.position.set(-2.85, ffBaseY + 1.48, frontZ);
  group.add(ffWin1);

  const ffDoor1 = buildClosedWoodenDoor({
    w: 1.08,
    h: 1.88,
    diamondPanels: true,
    woodMat,
    panelMat,
    ironMat,
  });
  ffDoor1.position.set(-1.42, ffBaseY + 0.95, frontZ);
  group.add(ffDoor1);

  const ffWin2 = buildLouveredWindow({
    w: 1.38,
    h: 0.94,
    woodMat,
    shutterMat,
    ironMat,
    glowMat: brightWarmGlowMat,
  });
  ffWin2.position.set(0.26, ffBaseY + 1.34, frontZ);
  group.add(ffWin2);

  const ffDoor2 = buildClosedWoodenDoor({
    w: 1.04,
    h: 1.82,
    diamondPanels: false,
    woodMat,
    panelMat,
    ironMat,
  });
  ffDoor2.position.set(1.66, ffBaseY + 0.92, frontZ);
  group.add(ffDoor2);

  const upperJali = new THREE.Mesh(
    new THREE.BoxGeometry(1.06, 0.34, 0.08),
    new THREE.MeshStandardMaterial({ map: createUpperSlotJaliTexture(), roughness: 0.88 })
  );
  upperJali.position.set(1.66, ffBaseY + 2.04, frontZ + 0.02);
  group.add(upperJali);

  const ffWin3 = buildLouveredWindow({
    w: 1.12,
    h: 0.9,
    woodMat,
    shutterMat,
    ironMat,
    glowMat: warmGlowMat,
  });
  ffWin3.position.set(3.06, ffBaseY + 1.34, frontZ);
  group.add(ffWin3);

  const railZFront = frontZ + balconyOverhang - 0.12;
  const ffRailing = buildBalconyRailing({
    width: slabW,
    zFront: railZFront,
    zBack: frontZ,
    brickMat,
    railingMat,
  });
  ffRailing.position.y = ffBaseY;
  group.add(ffRailing);

  // 3) TERRACE & MUMTY
  const roofY = ffBaseY + ffH;
  const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(slabW, slabT, slabDepth), [
    slabMat,
    slabMat,
    slabMat,
    undersideMat,
    slabMat,
    slabMat,
  ]);
  roofSlab.position.set(0, roofY + slabT / 2, slabCenterZ);
  roofSlab.castShadow = true;
  group.add(roofSlab);

  const terraceY = roofY + slabT;
  const terraceRailing = buildBalconyRailing({
    width: slabW,
    zFront: railZFront,
    zBack: -D / 2 + 0.15,
    brickMat,
    railingMat,
  });
  terraceRailing.position.y = terraceY;
  group.add(terraceRailing);

  const mumtyW = 3.15;
  const mumtyH = 1.25;
  const mumtyD = 2.35;
  const mumtyBody = new THREE.Mesh(new THREE.BoxGeometry(mumtyW, mumtyH, mumtyD), wallMat);
  mumtyBody.position.set(-0.2, terraceY + mumtyH / 2, 0.2);
  group.add(mumtyBody);

  const mumtyRoof = new THREE.Mesh(
    new THREE.BoxGeometry(mumtyW + 0.65, 0.14, mumtyD + 0.65),
    undersideMat
  );
  mumtyRoof.position.set(-0.2, terraceY + mumtyH + 0.07, 0.35);
  group.add(mumtyRoof);

  // 4) REALISTIC BALANCED RECESSED LEDs (Pink, Green & White)
  const ledSpecs = [
    { x: -3.55, y: gfH - 0.02, z: frontZ + 0.45, color: 0x26ff82, intensity: 2.8, dist: 5.2 },
    { x: -1.75, y: gfH - 0.02, z: frontZ + 0.45, color: 0xff2ea0, intensity: 3.0, dist: 5.2 },
    { x: 0.95, y: gfH - 0.02, z: frontZ + 0.48, color: 0xfff7e8, intensity: 3.6, dist: 6.0 },
    { x: 2.65, y: gfH - 0.02, z: frontZ + 0.45, color: 0x26ff82, intensity: 2.6, dist: 4.8 },
    { x: 3.92, y: gfH - 0.02, z: frontZ + 0.45, color: 0xff2ea0, intensity: 2.8, dist: 4.8 },
    { x: -3.55, y: roofY - 0.02, z: frontZ + 0.45, color: 0x26ff82, intensity: 2.8, dist: 5.2 },
    { x: -1.75, y: roofY - 0.02, z: frontZ + 0.45, color: 0xff2ea0, intensity: 3.0, dist: 5.2 },
    { x: 0.55, y: roofY - 0.02, z: frontZ + 0.48, color: 0xfff7e8, intensity: 3.4, dist: 5.8 },
    { x: 2.55, y: roofY - 0.02, z: frontZ + 0.45, color: 0x26ff82, intensity: 2.6, dist: 4.8 },
    { x: 3.92, y: roofY - 0.02, z: frontZ + 0.45, color: 0xff2ea0, intensity: 2.6, dist: 4.8 },
    { x: -1.45, y: terraceY + mumtyH - 0.01, z: 1.55, color: 0xff2ea0, intensity: 2.2, dist: 4.2 },
    { x: -0.2, y: terraceY + mumtyH - 0.01, z: 1.55, color: 0xfff7e8, intensity: 2.8, dist: 4.6 },
    { x: 1.05, y: terraceY + mumtyH - 0.01, z: 1.55, color: 0x26ff82, intensity: 2.2, dist: 4.2 },
  ];

  const bulbGeo = new THREE.SphereGeometry(0.052, 8, 8);
  ledSpecs.forEach((spec, idx) => {
    const bulb = new THREE.Mesh(bulbGeo, new THREE.MeshBasicMaterial({ color: spec.color }));
    bulb.position.set(spec.x, spec.y, spec.z);
    group.add(bulb);

    if (idx === 0 || idx === 1 || idx === 2 || idx === 4 || idx === 5 || idx === 6 || idx === 7 || idx === 11) {
      const pl = new THREE.PointLight(spec.color, spec.intensity, spec.dist, 1.6);
      pl.position.set(spec.x, spec.y - 0.14, spec.z + 0.12);
      group.add(pl);
    }
  });

  // 5) GOLDEN SHAADI JHALAR FAIRY LIGHTS
  const fairyBulbs = [];
  const fairyGeo = new THREE.SphereGeometry(0.036, 6, 6);
  const goldColors = [0xffd86b, 0xffbe3b, 0xfff2b2, 0xff9f43];

  const addJhalarRow = (yTop, sagDepth = 0.22, count = 34) => {
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const x = -slabW / 2 + 0.15 + t * (slabW - 0.3);
      const drape = Math.abs(Math.sin(t * Math.PI * 4)) * sagDepth;
      const mat = new THREE.MeshBasicMaterial({
        color: goldColors[i % goldColors.length],
        transparent: true,
        opacity: 0.95,
      });
      const b = new THREE.Mesh(fairyGeo, mat);
      b.position.set(x, yTop - drape, railZFront + 0.14);
      b.userData.phase = i * 0.65 + yTop;
      group.add(b);
      fairyBulbs.push(b);
    }
  };

  addJhalarRow(ffBaseY + 0.92, 0.2, 34);
  addJhalarRow(terraceY + 0.92, 0.22, 34);

  [-slabW / 2 + 0.1, slabW / 2 - 0.1].forEach((px, pIdx) => {
    for (let j = 0; j < 14; j++) {
      const mat = new THREE.MeshBasicMaterial({
        color: goldColors[(j + pIdx) % goldColors.length],
        transparent: true,
        opacity: 0.95,
      });
      const b = new THREE.Mesh(fairyGeo, mat);
      b.position.set(px, 0.65 + j * 0.41, railZFront + 0.14);
      b.userData.phase = j * 0.5 + pIdx * 2;
      group.add(b);
      fairyBulbs.push(b);
    }
  });

  // Anchor on upper right-front corner of house for catenary string lights
  const roofLightAnchor = new THREE.Vector3(slabW / 2 - 0.12, terraceY + 0.55, railZFront);

  return {
    group,
    roofLightAnchor,
    update(time) {
      for (let i = 0; i < fairyBulbs.length; i++) {
        const b = fairyBulbs[i];
        const pulse = 0.58 + 0.42 * Math.sin(time * 3.8 + b.userData.phase);
        b.material.opacity = pulse;
        b.scale.setScalar(0.85 + 0.32 * pulse);
      }
    },
  };
}