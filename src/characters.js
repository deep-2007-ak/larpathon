/* ============================================================
   THOR VS DOOM — Comic Noir / Borderlands / TWAU Art Renderer
   All characters rendered with heavy ink outlines, cel-shading,
   dynamic capes, crosshatch shadows, and iconic silhouettes.
   ============================================================ */

const INK = '#0a0b10';

function drawPoly(ctx, pts, fill, stroke = INK, lw = 3.5) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke && lw > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

function drawCapsuleLimb(ctx, x1, y1, x2, y2, r, fill, shade = null) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = r * 2 + 6;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = fill;
  ctx.lineWidth = r * 2;
  ctx.stroke();

  if (shade) {
    ctx.beginPath();
    ctx.moveTo(x1 + r * 0.25, y1 + r * 0.2);
    ctx.lineTo(x2 + r * 0.25, y2 + r * 0.2);
    ctx.strokeStyle = shade;
    ctx.lineWidth = r * 0.7;
    ctx.stroke();
  }
}

function drawLightningBolt(ctx, x1, y1, x2, y2, color = '#6ef2ff', width = 4, jitter = 18, segs = 6) {
  const pts = [[x1, y1]];
  for (let i = 1; i < segs; i++) {
    const f = i / segs;
    pts.push([
      x1 + (x2 - x1) * f + (Math.random() - 0.5) * jitter * 2,
      y1 + (y2 - y1) * f + (Math.random() - 0.5) * jitter * 1.4,
    ]);
  }
  pts.push([x2, y2]);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Outer glow
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = width * 3.4;
  ctx.stroke();
  // Ink edge
  ctx.globalAlpha = 1;
  ctx.strokeStyle = INK;
  ctx.lineWidth = width + 3.5;
  ctx.stroke();
  // Core color
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
  // White hot core
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1.5, width * 0.42);
  ctx.stroke();
  ctx.restore();
}

function drawMjolnir(ctx, x, y, angle, scale = 1, charge = 0, t = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  // Charge aura
  if (charge > 0.05) {
    const r = 34 + charge * 26 + Math.sin(t * 28) * 5;
    const g = ctx.createRadialGradient(0, -34, 4, 0, -34, r);
    g.addColorStop(0, `rgba(210, 252, 255, ${0.35 + charge * 0.45})`);
    g.addColorStop(0.55, `rgba(56, 217, 245, ${0.25 + charge * 0.35})`);
    g.addColorStop(1, 'rgba(56, 217, 245, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -34, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Leather strap loop
  ctx.beginPath();
  ctx.ellipse(0, 14, 7, 11, 0, 0, Math.PI * 2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = '#7c4c28';
  ctx.lineWidth = 2.8;
  ctx.stroke();

  // Handle
  drawPoly(ctx, [[-4.5, 8], [4.5, 8], [4.5, -24], [-4.5, -24]], '#6e4526', INK, 3);
  ctx.strokeStyle = '#b98952';
  ctx.lineWidth = 2;
  for (let hy = -18; hy <= 2; hy += 7) {
    ctx.beginPath();
    ctx.moveTo(-4, hy);
    ctx.lineTo(4, hy - 2);
    ctx.stroke();
  }

  // Hammer Head (beveled comic silver Uru metal)
  const head = [
    [-25, -22], [-29, -27], [-29, -45], [-24, -50],
    [24, -50], [29, -45], [29, -27], [25, -22],
  ];
  drawPoly(ctx, head, '#9aa5b5', INK, 4);
  // Top highlight facet
  drawPoly(ctx, [[-24, -50], [24, -50], [20, -42], [-20, -42]], charge > 0.25 ? '#c6f6ff' : '#dce4f0', INK, 2);
  // Bottom shadow facet
  drawPoly(ctx, [[-25, -22], [25, -22], [20, -30], [-20, -30]], '#566070', INK, 2);
  // Engraved rune lines
  ctx.strokeStyle = charge > 0.15 ? '#5cf2ff' : '#303846';
  ctx.lineWidth = 2;
  ctx.strokeRect(-14, -40, 28, 10);
  ctx.beginPath();
  ctx.moveTo(-6, -40);
  ctx.lineTo(6, -30);
  ctx.moveTo(6, -40);
  ctx.lineTo(-6, -30);
  ctx.stroke();

  if (charge > 0.18 && Math.random() < 0.85) {
    drawLightningBolt(ctx, -26, -36, 26, -36, '#5cf2ff', 2 + charge * 2, 10, 4);
  }

  ctx.restore();
}

/* ============================================================
   THOR (Player) — Heavy Ink Comic Silhouette
   ============================================================ */
function drawThor(ctx, f, t, rimColor = '#ffcf70') {
  ctx.save();
  ctx.translate(f.x, f.y);

  // Brief hit flash or dodge ghost
  if (f.dodgeTimer > 0) ctx.globalAlpha = 0.62;
  if (f.hurtFlash > 0) ctx.filter = 'brightness(1.85)';

  ctx.scale(f.facing, 1);

  const speed = Math.abs(f.vx);
  const runCycle = f.onGround ? Math.sin(t * 15) * Math.min(1, speed / 260) : 0;
  const idleBob = f.onGround ? Math.sin(t * 4.5) * 2.5 : -2;
  const lean = f.dodgeTimer > 0 ? 0.35 : (f.attackState === 'powerCharge' ? -0.14 : (f.attackState === 'powerRelease' ? 0.28 : (f.vx * f.facing) / 1400));

  // Squash & stretch
  ctx.scale(f.scaleX || 1, f.scaleY || 1);

  // Dynamic crimson cape (behind body)
  const wave1 = Math.sin(t * 9 - f.vx * 0.01) * 10;
  const wave2 = Math.cos(t * 7.5) * 14;
  const capeDrag = -Math.min(55, Math.abs(f.vx) * 0.13) - (f.attackState === 'powerCharge' ? 28 : 0);
  const capePts = [
    [-16, -98 + idleBob],
    [-46 + capeDrag * 0.5, -72 + wave1 * 0.5],
    [-64 + capeDrag, -20 + wave2],
    [-38 + capeDrag * 0.6, -4 + wave1 * 0.6],
    [-10, -28 + wave2 * 0.3],
    [8, -88 + idleBob],
  ];
  drawPoly(ctx, capePts, '#b51e28', INK, 4.5);
  // Cape noir shadow fold
  drawPoly(ctx, [
    [-18, -88 + idleBob],
    [-54 + capeDrag * 0.8, -22 + wave2],
    [-36 + capeDrag * 0.6, -8 + wave1 * 0.6],
    [-12, -32],
  ], '#6e0f17', null, 0);
  // Cape rim highlight
  ctx.beginPath();
  ctx.moveTo(-16, -98 + idleBob);
  ctx.quadraticCurveTo(-48 + capeDrag * 0.5, -68 + wave1 * 0.5, -64 + capeDrag, -20 + wave2);
  ctx.strokeStyle = '#ff5460';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.save();
  ctx.rotate(lean);

  // Legs (dark armored trousers + Norse boots)
  const lLegX = -10 + runCycle * 18;
  const rLegX = 12 - runCycle * 18;
  const lFootY = f.onGround ? -6 - Math.max(0, runCycle) * 10 : -18;
  const rFootY = f.onGround ? -6 - Math.max(0, -runCycle) * 10 : -10;
  drawCapsuleLimb(ctx, -10, -48 + idleBob, lLegX, lFootY, 9, '#1f2536', '#0e111b');
  drawCapsuleLimb(ctx, 10, -48 + idleBob, rLegX, rFootY, 9.5, '#252c40', '#121622');
  // Boots
  drawPoly(ctx, [[lLegX - 11, lFootY - 12], [lLegX + 12, lFootY - 12], [lLegX + 16, lFootY + 5], [lLegX - 11, lFootY + 5]], '#3a2a1d', INK, 3.5);
  drawPoly(ctx, [[rLegX - 11, rFootY - 12], [rLegX + 12, rFootY - 12], [rLegX + 17, rFootY + 5], [rLegX - 11, rFootY + 5]], '#4a3525', INK, 3.5);

  // Torso (broad heroic Norse scale armor)
  const ty = idleBob;
  drawPoly(ctx, [
    [-26, -98 + ty], [26, -98 + ty],
    [22, -48 + ty], [-22, -48 + ty],
  ], '#232838', INK, 4.5);
  // Chest highlight & noir shadow side
  drawPoly(ctx, [[2, -96 + ty], [25, -96 + ty], [21, -50 + ty], [2, -50 + ty]], '#333b52', null, 0);
  // Iconic 6 silver armor discs
  const discGlow = f.powerCharge > 0.2 ? '#9af7ff' : '#cdd8e8';
  [[-12, -84], [12, -84], [-11, -69], [11, -69], [-9, -56], [9, -56]].forEach(([dx, dy]) => {
    ctx.beginPath();
    ctx.arc(dx, dy + ty, 5.2, 0, Math.PI * 2);
    ctx.fillStyle = discGlow;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.stroke();
  });
  // Thick belt + gold Norse buckle
  drawPoly(ctx, [[-23, -52 + ty], [23, -52 + ty], [23, -43 + ty], [-23, -43 + ty]], '#5d3a20', INK, 3);
  drawPoly(ctx, [[-7, -53 + ty], [8, -53 + ty], [8, -42 + ty], [-7, -42 + ty]], '#f0b93d', INK, 2.5);

  // Back arm
  drawCapsuleLimb(ctx, -20, -90 + ty, -30 + runCycle * -10, -64 + ty, 8.5, '#f0be96', '#c98e68');
  // Red shoulder clasp
  ctx.beginPath();
  ctx.arc(-20, -94 + ty, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#e03131';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Flowing golden hair behind head
  drawPoly(ctx, [
    [-16, -120 + ty], [-26, -104 + ty], [-22, -88 + ty],
    [-8, -94 + ty], [-4, -118 + ty],
  ], '#e5a928', INK, 3.5);

  // Head + rugged beard
  drawPoly(ctx, [
    [-13, -126 + ty], [14, -126 + ty], [16, -104 + ty], [10, -95 + ty], [-10, -95 + ty], [-14, -105 + ty],
  ], '#f2c29b', INK, 4);
  // Beard
  drawPoly(ctx, [
    [-11, -106 + ty], [-3, -102 + ty], [5, -103 + ty], [15, -106 + ty],
    [13, -95 + ty], [4, -90 + ty], [-9, -95 + ty],
  ], '#d9981f', INK, 3);
  // Mouth scowl
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-2, -100 + ty);
  ctx.lineTo(10, -101 + ty);
  ctx.stroke();

  // Fierce eyes (electric blue when charging!)
  const eyeColor = (f.powerCharge > 0.08 || f.attackState === 'powerRelease' || f.attackState === 'quick') ? '#74f8ff' : '#162030';
  ctx.fillStyle = eyeColor;
  ctx.fillRect(-3, -113 + ty, 6, 3.5);
  ctx.fillRect(7, -113 + ty, 6, 3.5);
  // Heavy angled brow
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-5, -117 + ty);
  ctx.lineTo(5, -114 + ty);
  ctx.lineTo(15, -117 + ty);
  ctx.stroke();

  // Iconic Silver Winged Helmet
  drawPoly(ctx, [
    [-16, -117 + ty], [-15, -130 + ty], [-2, -135 + ty], [13, -130 + ty], [17, -116 + ty],
    [6, -119 + ty], [-1, -113 + ty], [-8, -119 + ty],
  ], '#bfc8d6', INK, 4);
  drawPoly(ctx, [[-2, -135 + ty], [13, -130 + ty], [15, -118 + ty], [2, -120 + ty]], '#edf2fa', null, 0);
  // Sweeping helmet wings!
  drawPoly(ctx, [
    [-12, -123 + ty], [-32, -142 + ty], [-25, -146 + ty], [-8, -131 + ty],
  ], '#eef4fc', INK, 3.5);
  drawPoly(ctx, [
    [10, -124 + ty], [26, -143 + ty], [20, -146 + ty], [4, -131 + ty],
  ], '#d8e1ee', INK, 3);

  // Foreground arm + Mjolnir pose based on attack state!
  let handX = 36, handY = -58 + ty, hammerAng = 0.62;
  if (f.attackState === 'quick') {
    const p = f.quickSwingPhase || 0;
    const sweep = Math.sin(p * Math.PI);
    handX = 30 + sweep * 34;
    handY = -74 + ty + (f.quickCombo % 2 === 0 ? -12 + sweep * 26 : 16 - sweep * 30);
    hammerAng = 0.85 + sweep * 1.15 * (f.quickCombo % 2 === 0 ? 1 : -1);
  } else if (f.attackState === 'powerCharge') {
    const jitter = Math.sin(t * 45) * 3 * f.powerCharge;
    handX = -10 + jitter;
    handY = -142 + ty - f.powerCharge * 10;
    hammerAng = -0.1 + Math.sin(t * 32) * 0.08;
  } else if (f.attackState === 'powerRelease') {
    handX = 48;
    handY = -44 + ty;
    hammerAng = 1.95;
  } else if (f.onGround) {
    handY += Math.sin(t * 4.5) * 2.5;
    hammerAng = 0.58 + Math.sin(t * 3.2) * 0.06;
  }

  // Rim highlight shoulder
  ctx.beginPath();
  ctx.arc(22, -94 + ty, 8, 0, Math.PI * 2);
  ctx.fillStyle = '#e03131';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Foreground arm
  drawCapsuleLimb(ctx, 20, -88 + ty, handX, handY, 9, '#f2c29b', '#c98e68');
  // Wrist bracer
  ctx.beginPath();
  ctx.arc(handX, handY, 8.5, 0, Math.PI * 2);
  ctx.fillStyle = '#4e3522';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Mjolnir
  drawMjolnir(ctx, handX, handY, hammerAng, 1.08, Math.max(f.powerCharge, f.attackState === 'powerRelease' ? 1 : 0, f.attackState === 'quick' ? 0.35 : 0), t);

  // Subtle arena rim-light edge
  ctx.strokeStyle = rimColor;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(26, -98 + ty);
  ctx.lineTo(22, -48 + ty);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Power charge ring right around Thor (diegetic time-charge meter!)
  if (f.powerCharge > 0.04) {
    ctx.save();
    ctx.scale(f.facing, 1); // keep arc upright
    ctx.beginPath();
    ctx.arc(0, -76, 68, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, f.powerCharge));
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.strokeStyle = f.powerCharge > 0.85 ? '#ffe359' : '#4ff2ff';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore(); // unrotate
  ctx.restore();
}

/* ============================================================
   DOCTOR DOOM (Main Boss) — Iconic Green Cloak + Steel Mask
   ============================================================ */
function drawDoom(ctx, d, t, rimColor = '#3ef08a', seated = false) {
  ctx.save();
  ctx.translate(d.x, d.y);
  if (d.hurtFlash > 0) ctx.filter = 'brightness(1.8)';
  ctx.scale(d.facing || -1, 1);
  if (d.scale) ctx.scale(d.scale, d.scale);

  const hover = seated ? 0 : Math.sin(t * 3.8) * 5;
  const wave = Math.sin(t * 6.5) * 9;

  // Huge imposing emerald cape
  drawPoly(ctx, [
    [-22, -118 + hover],
    [-64, -74 + wave * 0.4],
    [-78, -6 + wave],
    [-12, -2 + wave * 0.3],
    [22, -108 + hover],
  ], '#116136', INK, 5);
  // Cape inner shadow
  drawPoly(ctx, [
    [-22, -108 + hover],
    [-68, -14 + wave],
    [-34, -6 + wave * 0.5],
    [-12, -45],
  ], '#07351c', null, 0);

  // Armored boots/legs
  if (!seated) {
    drawCapsuleLimb(ctx, -12, -52 + hover, -16, -6, 10, '#788394', '#434b57');
    drawCapsuleLimb(ctx, 12, -52 + hover, 16, -6, 10, '#8d98a8', '#525c6b');
    drawPoly(ctx, [[-28, -16], [-4, -16], [-2, 4], [-30, 4]], '#646e7d', INK, 3.5);
    drawPoly(ctx, [[4, -16], [28, -16], [32, 4], [2, 4]], '#8c97a8', INK, 3.5);
  } else {
    drawPoly(ctx, [[-24, -46], [26, -46], [32, 2], [-28, 2]], '#0e522e', INK, 4);
  }

  // Green armored tunic skirt
  drawPoly(ctx, [
    [-24, -60 + hover], [24, -60 + hover], [30, -14 + hover], [-28, -14 + hover],
  ], '#167542', INK, 4);
  // Belt
  drawPoly(ctx, [[-25, -62 + hover], [25, -62 + hover], [25, -52 + hover], [-25, -52 + hover]], '#4b3620', INK, 3);
  drawPoly(ctx, [[-8, -63 + hover], [8, -63 + hover], [8, -51 + hover], [-8, -51 + hover]], '#e8b93a', INK, 2.5);

  // Steel-plated chest armor + emerald surcoat
  drawPoly(ctx, [
    [-30, -110 + hover], [30, -110 + hover], [24, -56 + hover], [-24, -56 + hover],
  ], '#8b96a6', INK, 4.5);
  drawPoly(ctx, [
    [-18, -108 + hover], [18, -108 + hover], [16, -58 + hover], [-16, -58 + hover],
  ], '#167542', INK, 3.5);
  // Gold shoulder medallions & clasp chain (iconic Doctor Doom!)
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-18, -102 + hover);
  ctx.quadraticCurveTo(0, -88 + hover, 18, -102 + hover);
  ctx.stroke();
  [[-20, -103], [20, -103]].forEach(([mx, my]) => {
    ctx.beginPath();
    ctx.arc(mx, my + hover, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = '#f2c14e';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();
  });

  // Back & front gauntlets
  const castBoost = d.castGlow || 0;
  const rHandX = seated ? 26 : (d.casting ? 42 : 28);
  const rHandY = seated ? -56 : (d.casting ? -92 + hover : -74 + hover);
  drawCapsuleLimb(ctx, -26, -100 + hover, -34, seated ? -58 : -72 + hover, 9.5, '#7e8999', '#4a525e');
  drawCapsuleLimb(ctx, 26, -100 + hover, rHandX, rHandY, 10, '#9ba6b5', '#586273');

  // Glowing hacker emerald aura on Doom's hands when casting
  if (castBoost > 0.05 || d.casting) {
    const gr = 20 + Math.sin(t * 24) * 5 + castBoost * 18;
    const g = ctx.createRadialGradient(rHandX, rHandY, 2, rHandX, rHandY, gr);
    g.addColorStop(0, '#caffdf');
    g.addColorStop(0.5, 'rgba(46, 232, 124, 0.78)');
    g.addColorStop(1, 'rgba(46, 232, 124, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(rHandX, rHandY, gr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Iconic Hood + Steel Faceplate Mask!
  drawPoly(ctx, [
    [-22, -110 + hover], [-26, -138 + hover], [-12, -154 + hover],
    [14, -152 + hover], [24, -134 + hover], [20, -108 + hover],
  ], '#116337', INK, 4.5);
  // Dark interior hood shadow
  drawPoly(ctx, [
    [-14, -114 + hover], [-17, -136 + hover], [2, -145 + hover],
    [18, -134 + hover], [15, -112 + hover],
  ], '#07140d', INK, 2);
  // Steel Faceplate
  drawPoly(ctx, [
    [-10, -140 + hover], [12, -139 + hover], [14, -120 + hover],
    [11, -110 + hover], [-9, -111 + hover], [-12, -122 + hover],
  ], '#aeb8c6', INK, 3.5);
  // Metallic nose bridge + highlight
  drawPoly(ctx, [[0, -139 + hover], [12, -139 + hover], [13, -114 + hover], [2, -112 + hover]], '#d6dfeb', null, 0);
  // Riveted angry mouth grille
  ctx.fillStyle = '#252b34';
  ctx.fillRect(-6, -119 + hover, 15, 5);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  for (let gx = -3; gx <= 6; gx += 3) {
    ctx.beginPath();
    ctx.moveTo(gx, -119 + hover);
    ctx.lineTo(gx, -114 + hover);
    ctx.stroke();
  }
  // Glowing emerald eyes!
  ctx.fillStyle = '#4bff95';
  ctx.shadowColor = '#2ee87c';
  ctx.shadowBlur = 10;
  drawPoly(ctx, [[-8, -131 + hover], [0, -129 + hover], [-2, -126 + hover], [-8, -127 + hover]], '#9cffc5', INK, 1.8);
  drawPoly(ctx, [[4, -129 + hover], [12, -131 + hover], [12, -127 + hover], [5, -126 + hover]], '#9cffc5', INK, 1.8);
  ctx.shadowBlur = 0;

  // Rim highlight
  ctx.strokeStyle = rimColor;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(24, -134 + hover);
  ctx.lineTo(28, -60 + hover);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Firewall Shield barrier (breakable by Thor's Power attack!)
  if (d.shield > 0) {
    ctx.save();
    ctx.strokeStyle = '#38ff94';
    ctx.fillStyle = 'rgba(20, 220, 118, 0.14)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i + t * 0.8;
      const sx = Math.cos(a) * 68;
      const sy = -78 + hover + Math.sin(a) * 82;
      i === 0 ? ctx.moveTo(sx, sy) : ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/* ============================================================
   HERO CAMEO RENDERERS (Short Battlefield Drop-ins!)
   ============================================================ */
function drawIronMan(ctx, x, y, facing, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  // Jet boot flames
  const fl = 28 + Math.sin(t * 42) * 10;
  drawPoly(ctx, [[-18, -12], [-44 - fl, -4], [-18, 4]], '#5cf4ff', null, 0);
  drawPoly(ctx, [[-18, -7], [-32 - fl * 0.6, -4], [-18, 0]], '#fff', null, 0);
  // Horizontal flying red/gold body
  drawPoly(ctx, [[-36, -24], [18, -28], [26, -12], [-30, -6]], '#c81e24', INK, 4);
  drawPoly(ctx, [[-26, -18], [14, -22], [18, -16], [-22, -12]], '#f2c138', INK, 2.5);
  // Arc reactor
  ctx.beginPath();
  ctx.arc(8, -19, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#c8fcff';
  ctx.fill();
  ctx.strokeStyle = '#38d9f5';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // Iconic red/gold faceplate helmet
  drawPoly(ctx, [[16, -34], [38, -32], [42, -14], [18, -12]], '#c81e24', INK, 4);
  drawPoly(ctx, [[26, -31], [38, -29], [40, -16], [28, -15]], '#f2c138', INK, 2);
  ctx.fillStyle = '#b8fbff';
  ctx.fillRect(30, -26, 9, 4);
  // Repulsor extended arm
  drawCapsuleLimb(ctx, 12, -20, 48, -20, 7, '#c81e24');
  ctx.beginPath();
  ctx.arc(52, -20, 9 + Math.sin(t * 36) * 3, 0, Math.PI * 2);
  ctx.fillStyle = '#fff';
  ctx.fill();
  ctx.strokeStyle = '#4ff2ff';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

function drawCap(ctx, x, y, facing, t, holdingShield = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  // Legs
  drawCapsuleLimb(ctx, -8, -42, -16, -4, 8, '#1d4d8f');
  drawCapsuleLimb(ctx, 8, -42, 18, -4, 8, '#1d4d8f');
  drawPoly(ctx, [[-24, -12], [-8, -12], [-5, 4], [-25, 4]], '#9c2222', INK, 3);
  drawPoly(ctx, [[8, -12], [25, -12], [28, 4], [7, 4]], '#b82828', INK, 3);
  // Torso (blue chest + red/white mid stripes)
  drawPoly(ctx, [[-22, -92], [22, -92], [18, -42], [-18, -42]], '#1f549c', INK, 4);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#d92626' : '#f4f4f0';
    ctx.fillRect(-16 + i * 8, -62, 8, 18);
  }
  // White chest star
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, -76, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Arms
  drawCapsuleLimb(ctx, -18, -84, -30, -60, 7.5, '#1f549c');
  drawCapsuleLimb(ctx, 18, -84, 38, -74, 7.5, '#1f549c');
  // Head + winged A helmet
  drawPoly(ctx, [[-12, -118], [13, -118], [14, -95], [-12, -95]], '#f0be96', INK, 3.5);
  drawPoly(ctx, [[-14, -110], [-13, -124], [14, -124], [16, -110], [8, -108], [6, -104], [-10, -106]], '#1f549c', INK, 3.5);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 12px Impact, Arial Black';
  ctx.fillText('A', -3, -113);
  if (holdingShield) drawCapShield(ctx, 36, -72, 0.72);
  ctx.restore();
}

function drawCapShield(ctx, x, y, scale = 1, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  const rings = [
    [28, '#d92626'], [21, '#f7f7f2'], [14, '#d92626'], [8, '#1f549c'],
  ];
  rings.forEach(([r, c]) => {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = c;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();
  });
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
    const px = Math.cos(a) * 6.5;
    const py = Math.sin(a) * 6.5;
    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHulk(ctx, x, y, facing, t, slamming = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  const bob = slamming ? 16 : Math.sin(t * 8) * 3;
  // Ripped purple shorts & massive green legs
  drawCapsuleLimb(ctx, -22, -62 + bob, -26, -8, 17, '#4fa832', '#2e6b1b');
  drawCapsuleLimb(ctx, 22, -62 + bob, 26, -8, 17, '#64c940', '#387d20');
  drawPoly(ctx, [[-42, -78 + bob], [42, -78 + bob], [46, -42 + bob], [16, -48 + bob], [0, -40 + bob], [-16, -49 + bob], [-46, -42 + bob]], '#6d399c', INK, 4.5);
  // Gargantuan torso
  drawPoly(ctx, [[-54, -148 + bob], [54, -148 + bob], [42, -74 + bob], [-42, -74 + bob]], '#5dc23a', INK, 5);
  drawPoly(ctx, [[0, -146 + bob], [52, -146 + bob], [40, -76 + bob], [0, -76 + bob]], '#73de4b', null, 0);
  // Giant arms
  if (slamming) {
    drawCapsuleLimb(ctx, -46, -134 + bob, -26, -18, 18, '#5dc23a', '#35781d');
    drawCapsuleLimb(ctx, 46, -134 + bob, 32, -18, 18, '#73de4b', '#35781d');
  } else {
    drawCapsuleLimb(ctx, -48, -134 + bob, -56, -78 + bob, 18, '#5dc23a', '#35781d');
    drawCapsuleLimb(ctx, 48, -134 + bob, 58, -162 + bob, 18, '#73de4b', '#35781d');
  }
  // Head + furious dark hair
  drawPoly(ctx, [[-18, -172 + bob], [18, -172 + bob], [20, -142 + bob], [-20, -142 + bob]], '#6bd145', INK, 4.5);
  drawPoly(ctx, [[-21, -166 + bob], [-16, -182 + bob], [0, -180 + bob], [16, -182 + bob], [20, -166 + bob], [8, -169 + bob], [-8, -164 + bob]], '#1c2419', INK, 3);
  ctx.fillStyle = '#fff';
  ctx.fillRect(-10, -152 + bob, 22, 6);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-12, -162 + bob);
  ctx.lineTo(0, -158 + bob);
  ctx.lineTo(13, -162 + bob);
  ctx.stroke();
  ctx.restore();
}

function drawSentry(ctx, x, y, facing, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  // Blazing golden solar aura
  const r = 68 + Math.sin(t * 25) * 10;
  const g = ctx.createRadialGradient(0, -45, 8, 0, -45, r);
  g.addColorStop(0, 'rgba(255, 252, 200, 0.92)');
  g.addColorStop(0.5, 'rgba(255, 205, 40, 0.55)');
  g.addColorStop(1, 'rgba(255, 190, 0, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, -45, r, 0, Math.PI * 2);
  ctx.fill();
  // Dark blue flowing cape
  drawPoly(ctx, [[-12, -78], [-86, -68 + Math.sin(t * 22) * 10], [-74, -22], [-10, -42]], '#17387a', INK, 4);
  // Golden bodysuit torso
  drawPoly(ctx, [[-20, -76], [20, -76], [16, -32], [-16, -32]], '#ffd026', INK, 4);
  // Blue 'S' belt
  drawPoly(ctx, [[-18, -36], [18, -36], [18, -28], [-18, -28]], '#1d4ea8', INK, 3);
  ctx.fillStyle = '#ffd026';
  ctx.font = '900 13px Impact, Arial Black';
  ctx.fillText('S', -4, -27);
  // Head + flowing golden hair + glowing white eyes
  drawPoly(ctx, [[-11, -100], [11, -100], [12, -78], [-11, -78]], '#f5c7a0', INK, 3.5);
  drawPoly(ctx, [[-14, -96], [-28, -86], [-18, -106], [14, -108], [16, -96]], '#ffde59', INK, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, -92, 10, 4);
  drawCapsuleLimb(ctx, 14, -68, 48, -68, 8, '#ffd026');
  ctx.restore();
}

function drawSpiderMan(ctx, x, y, facing, t, anchorX, anchorY) {
  ctx.save();
  // Web line to top of arena
  if (anchorX !== undefined) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + facing * 14, y - 58);
    ctx.lineTo(anchorX, anchorY);
    ctx.stroke();
    ctx.strokeStyle = '#f8f9fa';
    ctx.lineWidth = 2.6;
    ctx.stroke();
  }
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  ctx.rotate(-0.22);
  // Blue/red agile body
  drawCapsuleLimb(ctx, -6, -34, -24, -8, 6.5, '#1952a8');
  drawCapsuleLimb(ctx, 8, -32, 22, -16, 6.5, '#d62424');
  drawPoly(ctx, [[-16, -64], [14, -66], [12, -32], [-14, -32]], '#d62424', INK, 3.5);
  drawPoly(ctx, [[-15, -56], [-6, -54], [-5, -34], [-14, -34]], '#1952a8', INK, 2);
  // Arm shooting web
  drawCapsuleLimb(ctx, 10, -58, 22, -76, 6, '#d62424');
  // Iconic red mask + white expressive eyes
  drawPoly(ctx, [[-11, -86], [12, -86], [13, -65], [-11, -65]], '#e02424', INK, 3.5);
  drawPoly(ctx, [[-4, -78], [4, -80], [3, -72]], '#ffffff', INK, 2);
  drawPoly(ctx, [[5, -80], [12, -76], [6, -72]], '#ffffff', INK, 2);
  ctx.restore();
}

function drawScarletWitch(ctx, x, y, facing, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  const hover = Math.sin(t * 7) * 6;
  // Crimson flowing coat
  drawPoly(ctx, [[-20, -86 + hover], [20, -86 + hover], [34, -8 + hover], [-36, -8 + hover]], '#8f132c', INK, 4);
  drawPoly(ctx, [[-12, -84 + hover], [12, -84 + hover], [10, -28 + hover], [-10, -28 + hover]], '#c9183e', INK, 3);
  // Auburn hair + face + iconic crimson spiky tiara!
  drawPoly(ctx, [[-18, -110 + hover], [18, -110 + hover], [22, -80 + hover], [-22, -80 + hover]], '#5c2614', INK, 3);
  drawPoly(ctx, [[-10, -112 + hover], [10, -112 + hover], [10, -88 + hover], [-10, -88 + hover]], '#f3c6a5', INK, 3);
  drawPoly(ctx, [[-14, -104 + hover], [-14, -124 + hover], [-4, -112 + hover], [0, -126 + hover], [4, -112 + hover], [14, -124 + hover], [14, -104 + hover]], '#ff2454', INK, 2.8);
  // Chaos hex spheres
  [[-30, -68 + hover], [34, -68 + hover]].forEach(([ox, oy]) => {
    const gr = 16 + Math.sin(t * 18) * 4;
    const g = ctx.createRadialGradient(ox, oy, 2, ox, oy, gr);
    g.addColorStop(0, '#ffd4e6');
    g.addColorStop(0.5, 'rgba(255, 36, 108, 0.8)');
    g.addColorStop(1, 'rgba(255, 36, 108, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(ox, oy, gr, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

/* ============================================================
   VILLAIN CAMEOS + CUTSCENE DESK CHARACTERS
   ============================================================ */
function drawThanos(ctx, x, y, facing, t, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * (opts.scale || 1), opts.scale || 1);
  const bob = opts.typing ? Math.sin(t * 18) * 3 : Math.sin(t * 5) * 3;
  // Legs if standing
  if (!opts.seated) {
    drawCapsuleLimb(ctx, -18, -56 + bob, -22, -6, 14, '#2f3554');
    drawCapsuleLimb(ctx, 18, -56 + bob, 22, -6, 14, '#2f3554');
    drawPoly(ctx, [[-34, -16], [-8, -16], [-6, 4], [-36, 4]], '#d4a32f', INK, 3.5);
    drawPoly(ctx, [[8, -16], [34, -16], [36, 4], [6, 4]], '#d4a32f', INK, 3.5);
  }
  // Massive navy/gold armored torso
  drawPoly(ctx, [[-44, -124 + bob], [44, -124 + bob], [34, -54 + bob], [-34, -54 + bob]], '#2c355c', INK, 4.5);
  // Gold ribbed pauldrons & chest collar
  drawPoly(ctx, [[-50, -124 + bob], [50, -124 + bob], [42, -98 + bob], [-42, -98 + bob]], '#e2b13b', INK, 4);
  // Arms + iconic GOLDEN INFINITY GAUNTLET!
  const lhx = opts.typing ? 12 : -46;
  const lhy = opts.typing ? -52 + Math.sin(t * 28) * 6 : -68 + bob;
  const rhx = opts.typing ? 34 : 46;
  const rhy = opts.typing ? -52 + Math.cos(t * 28) * 6 : -106 + bob;
  drawCapsuleLimb(ctx, -38, -108 + bob, lhx, lhy, 13, '#7b4aa8', '#522c75');
  drawCapsuleLimb(ctx, 38, -108 + bob, rhx, rhy, 13, '#f0be3c', '#b5841b');
  // Infinity gems on gauntlet!
  const gems = ['#ff3b30', '#ffd60a', '#30d158', '#0a84ff', '#bf5af2', '#ff9f0a'];
  gems.forEach((gc, i) => {
    ctx.beginPath();
    ctx.arc(rhx - 6 + (i % 3) * 6, rhy - 6 + Math.floor(i / 3) * 6, 2.7, 0, Math.PI * 2);
    ctx.fillStyle = gc;
    ctx.fill();
  });
  // Purple Titan Head + Helmet + Chin Grooves
  drawPoly(ctx, [[-17, -152 + bob], [17, -152 + bob], [19, -122 + bob], [12, -116 + bob], [-12, -116 + bob], [-19, -122 + bob]], '#8551b3', INK, 4);
  drawPoly(ctx, [[-18, -142 + bob], [-16, -156 + bob], [16, -156 + bob], [18, -142 + bob], [6, -144 + bob], [0, -135 + bob], [-6, -144 + bob]], '#e2b13b', INK, 3);
  // Signature chin grooves
  ctx.strokeStyle = '#4b2669';
  ctx.lineWidth = 2;
  [-6, 0, 6].forEach((gx) => {
    ctx.beginPath();
    ctx.moveTo(gx, -125 + bob);
    ctx.lineTo(gx, -117 + bob);
    ctx.stroke();
  });
  ctx.fillStyle = '#fff59d';
  ctx.fillRect(-9, -140 + bob, 6, 3);
  ctx.fillRect(4, -140 + bob, 6, 3);
  ctx.restore();
}

function drawHela(ctx, x, y, facing, t, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * (opts.scale || 1), opts.scale || 1);
  const bob = opts.typing ? Math.sin(t * 20) * 2.5 : Math.sin(t * 5) * 4;
  // Obsidian-emerald bodysuit
  if (!opts.seated) {
    drawPoly(ctx, [[-18, -96 + bob], [18, -96 + bob], [22, -4 + bob], [-22, -4 + bob]], '#131b1a', INK, 4);
  }
  drawPoly(ctx, [[-22, -104 + bob], [22, -104 + bob], [16, -50 + bob], [-16, -50 + bob]], '#162421', INK, 4);
  // Emerald veins on armor
  ctx.strokeStyle = '#29e37d';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-12, -100 + bob); ctx.lineTo(0, -68 + bob); ctx.lineTo(12, -100 + bob);
  ctx.stroke();
  // Cape
  drawPoly(ctx, [[-18, -104 + bob], [-44, -40 + bob], [-16, -34 + bob]], '#0c4f2b', INK, 3.5);
  // Arms
  if (opts.typing) {
    drawCapsuleLimb(ctx, 14, -92 + bob, 32, -56 + Math.sin(t * 32) * 5, 6.5, '#162421');
  } else {
    drawCapsuleLimb(ctx, 14, -92 + bob, 40, -82 + bob, 6.5, '#162421');
  }
  // Pale face
  drawPoly(ctx, [[-11, -130 + bob], [11, -130 + bob], [11, -105 + bob], [-11, -105 + bob]], '#e2dad2', INK, 3.5);
  ctx.fillStyle = '#0d1412';
  ctx.fillRect(-7, -122 + bob, 5, 3);
  ctx.fillRect(3, -122 + bob, 5, 3);
  // ICONIC GIANT SPIKED ANTLER CROWN!
  const antlers = [
    [-12, -128], [-38, -172], [-22, -148], [-28, -186], [-10, -142],
    [-4, -190], [4, -142], [22, -188], [16, -146], [42, -170], [12, -128],
  ];
  drawPoly(ctx, antlers.map(([ax, ay]) => [ax, ay + bob]), '#0e1312', INK, 3.5);
  ctx.strokeStyle = '#29e37d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-10, -132 + bob); ctx.lineTo(10, -132 + bob);
  ctx.stroke();
  ctx.restore();
}

function drawUltron(ctx, x, y, facing, t, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * (opts.scale || 1), opts.scale || 1);
  const bob = opts.typing ? Math.sin(t * 22) * 2.5 : Math.sin(t * 5) * 4;
  // Chrome silver armored torso
  if (!opts.seated) {
    drawCapsuleLimb(ctx, -14, -52 + bob, -18, -6, 9, '#9da7b5', '#586270');
    drawCapsuleLimb(ctx, 14, -52 + bob, 18, -6, 9, '#b5bfd0', '#606a78');
  }
  drawPoly(ctx, [[-28, -108 + bob], [28, -108 + bob], [20, -52 + bob], [-20, -52 + bob]], '#b4becc', INK, 4);
  // Crimson chest reactor
  ctx.beginPath();
  ctx.arc(0, -86 + bob, 7.5, 0, Math.PI * 2);
  ctx.fillStyle = '#ff2b3d';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // Arms
  if (opts.typing) {
    drawCapsuleLimb(ctx, 20, -96 + bob, 36, -56 + Math.sin(t * 36) * 6, 8, '#a0aab8');
  } else {
    drawCapsuleLimb(ctx, 20, -96 + bob, 44, -84 + bob, 8, '#c5cfde');
  }
  // Iconic Ultron Skull Head + glowing crimson optics & jaw grille!
  drawPoly(ctx, [[-15, -140 + bob], [15, -140 + bob], [17, -110 + bob], [10, -104 + bob], [-10, -104 + bob], [-17, -110 + bob]], '#c4cedc', INK, 4);
  // Antenna fins
  drawPoly(ctx, [[-17, -126 + bob], [-22, -138 + bob], [-12, -130 + bob]], '#909bad', INK, 2.5);
  drawPoly(ctx, [[17, -126 + bob], [22, -138 + bob], [12, -130 + bob]], '#909bad', INK, 2.5);
  // Glowing red visor eyes & mouth
  ctx.fillStyle = '#ff2b3d';
  ctx.shadowColor = '#ff2b3d';
  ctx.shadowBlur = 10;
  drawPoly(ctx, [[-11, -128 + bob], [-2, -125 + bob], [-4, -122 + bob], [-11, -123 + bob]], '#ff5c6c', null, 0);
  drawPoly(ctx, [[11, -128 + bob], [2, -125 + bob], [4, -122 + bob], [11, -123 + bob]], '#ff5c6c', null, 0);
  ctx.fillRect(-9, -114 + bob, 18, 5);
  ctx.shadowBlur = 0;
  ctx.restore();
}

function drawRonan(ctx, x, y, facing, t, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * (opts.scale || 1), opts.scale || 1);
  const bob = opts.typing ? Math.sin(t * 17) * 2.5 : Math.sin(t * 4.5) * 3;
  // Bulky dark slate Kree armor
  if (!opts.seated) {
    drawCapsuleLimb(ctx, -14, -52 + bob, -18, -6, 11, '#262b38');
    drawCapsuleLimb(ctx, 14, -52 + bob, 18, -6, 11, '#313747');
  }
  drawPoly(ctx, [[-30, -110 + bob], [30, -110 + bob], [24, -50 + bob], [-24, -50 + bob]], '#2d3345', INK, 4.5);
  // Universal Weapon warhammer
  if (!opts.typing) {
    drawCapsuleLimb(ctx, 22, -98 + bob, 42, -72 + bob, 9, '#394054');
    drawPoly(ctx, [[38, -14 + bob], [45, -14 + bob], [45, -116 + bob], [38, -116 + bob]], '#2a2e38', INK, 3);
    drawPoly(ctx, [[22, -122 + bob], [62, -122 + bob], [62, -102 + bob], [22, -102 + bob]], '#424a5e', INK, 3.5);
    ctx.fillStyle = '#b94cff';
    ctx.fillRect(54, -120 + bob, 7, 16);
  } else {
    drawCapsuleLimb(ctx, 20, -96 + bob, 36, -56 + Math.sin(t * 25) * 5, 9, '#394054');
  }
  // Hood + blue Kree face + black cheek war-paint
  drawPoly(ctx, [[-20, -108 + bob], [-24, -138 + bob], [0, -152 + bob], [24, -138 + bob], [20, -108 + bob]], '#1f232e', INK, 4);
  drawPoly(ctx, [[-12, -138 + bob], [12, -138 + bob], [13, -110 + bob], [-13, -110 + bob]], '#2d7bd6', INK, 3);
  // Iconic black vertical cheek marks
  ctx.fillStyle = '#0e1017';
  ctx.fillRect(-11, -124 + bob, 5, 13);
  ctx.fillRect(6, -124 + bob, 5, 13);
  ctx.fillStyle = '#eef8ff';
  ctx.fillRect(-7, -129 + bob, 4, 3);
  ctx.fillRect(3, -129 + bob, 4, 3);
  ctx.restore();
}

function drawLoki(ctx, x, y, facing, t, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  const bob = Math.sin(t * 6) * 4;
  drawPoly(ctx, [[-20, -92 + bob], [20, -92 + bob], [28, -6 + bob], [-28, -6 + bob]], '#145c34', INK, 4);
  drawPoly(ctx, [[-12, -90 + bob], [12, -90 + bob], [10, -40 + bob], [-10, -40 + bob]], '#e2b138', INK, 3);
  drawPoly(ctx, [[-11, -116 + bob], [11, -116 + bob], [11, -92 + bob], [-11, -92 + bob]], '#f0c6a6', INK, 3.5);
  // Iconic HUGE curved golden horns!
  drawPoly(ctx, [[-13, -112 + bob], [13, -112 + bob], [14, -126 + bob], [-14, -126 + bob]], '#e8b93a', INK, 3);
  ctx.beginPath();
  ctx.moveTo(-10, -124 + bob);
  ctx.quadraticCurveTo(-24, -158 + bob, -4, -168 + bob);
  ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  ctx.lineWidth = 4.5; ctx.strokeStyle = '#f2c744'; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(10, -124 + bob);
  ctx.quadraticCurveTo(28, -158 + bob, 8, -168 + bob);
  ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  ctx.lineWidth = 4.5; ctx.strokeStyle = '#f2c744'; ctx.stroke();
  ctx.restore();
}

/* ============================================================
   COMIC SPEECH CLOUDS & ACTION ONOMATOPOEIA
   ============================================================ */
function drawCrowdCloud(ctx, x, y, text, opts = {}) {
  const scale = opts.scale ?? 1;
  const bg = opts.bg || '#fbf4e1';
  const fg = opts.fg || INK;
  const tailDir = opts.tailDir || 0; // -1 left, 0 center, 1 right

  ctx.font = `900 ${opts.fontSize || 15}px Impact, "Arial Black", sans-serif`;
  const lines = text.split('\n');
  let maxW = 0;
  lines.forEach((l) => { maxW = Math.max(maxW, ctx.measureText(l).width); });
  const lh = (opts.fontSize || 15) * 1.18;
  const padX = 18;
  const padY = 12;
  const w = maxW + padX * 2;
  const h = lines.length * lh + padY * 2;

  const halfW = (w * scale) / 2 + 18;
  const halfH = (h * scale) / 2 + 22;
  const clampedX = Math.max(halfW, Math.min(1280 - halfW, x));
  const clampedY = Math.max(halfH + 64, Math.min(720 - halfH, y));

  ctx.save();
  ctx.translate(clampedX, clampedY);
  ctx.scale(scale, scale);

  // Hard comic drop shadow
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 5, -h / 2 + 5, w, h, 16);
  ctx.fill();

  // Bubble body (old-style comic cloud / speech bubble)
  ctx.fillStyle = bg;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 16);
  ctx.fill();
  ctx.stroke();

  // Tail pointing down to arena crowd or character
  const tx = tailDir * 14;
  ctx.beginPath();
  ctx.moveTo(tx - 10, h / 2 - 3);
  ctx.lineTo(tx + tailDir * 10, h / 2 + 16);
  ctx.lineTo(tx + 10, h / 2 - 3);
  ctx.closePath();
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(tx - 10, h / 2 - 1);
  ctx.lineTo(tx + tailDir * 10, h / 2 + 16);
  ctx.lineTo(tx + 10, h / 2 - 1);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.8;
  ctx.stroke();

  // Text
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  lines.forEach((l, i) => {
    const ly = -((lines.length - 1) * lh) / 2 + i * lh + 1;
    ctx.fillText(l, 0, ly);
  });

  ctx.restore();
}

function drawActionWord(ctx, x, y, word, color = '#ffe359', scale = 1, rot = -0.15) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.font = '900 38px Impact, "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 10;
  ctx.strokeText(word, 4, 4);
  ctx.strokeText(word, 0, 0);
  ctx.fillStyle = color;
  ctx.fillText(word, 0, 0);
  ctx.restore();
}

/* ============================================================
   HUD PORTRAITS
   ============================================================ */
function renderPortraits(thorCanvas, doomCanvas) {
  if (thorCanvas) {
    const ctx = thorCanvas.getContext('2d');
    ctx.clearRect(0, 0, 76, 76);
    ctx.save();
    ctx.translate(38, 102);
    ctx.scale(0.92, 0.92);
    // Shoulders + cape + face bust centered cleanly
    drawPoly(ctx, [[-34, -44], [34, -44], [30, -2], [-30, -2]], '#b51e28', INK, 4);
    drawPoly(ctx, [[-18, -76], [18, -76], [18, -42], [-18, -42]], '#f2c29b', INK, 4);
    drawPoly(ctx, [[-14, -56], [14, -56], [14, -41], [0, -35], [-14, -41]], '#d9981f', INK, 3);
    ctx.fillStyle = '#74f8ff';
    ctx.fillRect(-10, -64, 7, 4);
    ctx.fillRect(4, -64, 7, 4);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-11, -67); ctx.lineTo(-1, -64); ctx.lineTo(12, -67);
    ctx.stroke();
    drawPoly(ctx, [[-20, -68], [-18, -86], [0, -92], [18, -86], [20, -68], [0, -64]], '#cfd8e6', INK, 4);
    drawPoly(ctx, [[-18, -76], [-35, -96], [-26, -102], [-10, -84]], '#eef4fc', INK, 3);
    drawPoly(ctx, [[18, -76], [35, -96], [26, -102], [10, -84]], '#dce4f0', INK, 3);
    ctx.restore();
  }
  if (doomCanvas) {
    const ctx = doomCanvas.getContext('2d');
    ctx.clearRect(0, 0, 76, 76);
    ctx.save();
    ctx.translate(38, 108);
    ctx.scale(0.88, 0.88);
    // Cloak shoulders + centered hood + steel mask + glowing emerald eyes
    drawPoly(ctx, [[-34, -56], [34, -56], [30, -28], [-30, -28]], '#167542', INK, 4);
    drawPoly(ctx, [[-30, -56], [-34, -90], [0, -110], [34, -90], [30, -56]], '#116337', INK, 4);
    drawPoly(ctx, [[-18, -60], [-20, -88], [0, -98], [20, -88], [18, -60]], '#07140d', INK, 2);
    drawPoly(ctx, [[-13, -90], [13, -90], [16, -60], [-16, -60]], '#b5c0cf', INK, 3.5);
    drawPoly(ctx, [[0, -90], [13, -90], [16, -60], [0, -60]], '#dae3ee', null, 0);
    ctx.fillStyle = '#4bff95';
    ctx.shadowColor = '#2ee87c';
    ctx.shadowBlur = 8;
    ctx.fillRect(-10, -80, 8, 4.5);
    ctx.fillRect(3, -80, 8, 4.5);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#252b34';
    ctx.fillRect(-9, -68, 18, 6);
    ctx.restore();
  }
}
