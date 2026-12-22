/* ============================================================
   THOR VS DOOM — Arkham Asylum / Dark Souls Painterly Renderer
   - Real painted HD transparent sprite for Thor (`thor_hd.png`)
   - Sculpted metallic chiaroscuro renderer for Doctor Doom
   - Detailed winged Angels (left crowd) & hooded Hackers (right crowd)
   - High-detail shaded Avenger & Villain cameos (no Lego blocks!)
   ============================================================ */

const INK = '#07080d';

function drawPoly(ctx, pts, fill, stroke = INK, lw = 2.6) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke && lw > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

function drawShadedLimb(ctx, x1, y1, x2, y2, r, cLight, cMid, cDark) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const dx = Math.sin(ang) * r;
  const dy = -Math.cos(ang) * r;
  const g = ctx.createLinearGradient(x1 - dx, y1 - dy, x1 + dx, y1 + dy);
  g.addColorStop(0, cLight);
  g.addColorStop(0.45, cMid);
  g.addColorStop(1, cDark);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = r * 2 + 4;
  ctx.stroke();
  ctx.strokeStyle = g;
  ctx.lineWidth = r * 2;
  ctx.stroke();
}

function drawLightningBolt(ctx, x1, y1, x2, y2, color = '#6ef2ff', width = 4, jitter = 20, segs = 7) {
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
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  // Atmospheric wide glow
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = width * 6;
  ctx.stroke();
  ctx.globalAlpha = 0.65;
  ctx.lineWidth = width * 2.5;
  ctx.stroke();
  // Core arc
  ctx.globalAlpha = 1;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
  // White hot plasma
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1.4, width * 0.42);
  ctx.stroke();
  ctx.restore();
}

/* ============================================================
   NATURAL ARENA CROWD — ANGELS (LEFT) & HACKERS (RIGHT)
   ============================================================ */
function drawArenaCrowdLayers(ctx, t, stormBoost = 0, phase = 1) {
  // ---- LEFT SIDE: Winged Angels / Valkyries supporting Thor ----
  const angels = [
    { x: 96, y: 392, s: 0.92, p: 0.2 },
    { x: 162, y: 356, s: 0.78, p: 1.4 },
    { x: 238, y: 382, s: 0.84, p: 2.6 },
    { x: 312, y: 348, s: 0.72, p: 3.8 },
    { x: 64, y: 468, s: 0.95, p: 4.5 },
    { x: 146, y: 452, s: 0.80, p: 0.9 },
  ];
  angels.forEach((a) => {
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.scale(a.s, a.s);
    const flap = Math.sin(t * 2.4 + a.p) * 0.14;
    const glowA = 0.16 + stormBoost * 0.28 + Math.sin(t * 3 + a.p) * 0.05;

    // Soft heavenly halo volumetric glow
    const halo = ctx.createRadialGradient(0, -34, 4, 0, -34, 52);
    halo.addColorStop(0, `rgba(170, 238, 255, ${glowA * 1.4})`);
    halo.addColorStop(0.55, `rgba(255, 224, 145, ${glowA * 0.7})`);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, -34, 52, 0, Math.PI * 2);
    ctx.fill();

    // Sweeping feathered wings (left & right)
    [-1, 1].forEach((dir) => {
      ctx.save();
      ctx.scale(dir, 1);
      ctx.rotate(flap - 0.18);
      const wg = ctx.createLinearGradient(0, -45, 48, 0);
      wg.addColorStop(0, 'rgba(225, 244, 255, 0.72)');
      wg.addColorStop(0.6, 'rgba(130, 175, 210, 0.42)');
      wg.addColorStop(1, 'rgba(28, 42, 62, 0.15)');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(4, -22);
      ctx.quadraticCurveTo(30, -68, 56, -42);
      ctx.quadraticCurveTo(42, -26, 48, -14);
      ctx.quadraticCurveTo(28, -14, 34, -2);
      ctx.quadraticCurveTo(18, -6, 6, -4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 240, 200, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    });

    // Dark silhouetted robed angelic figure
    ctx.fillStyle = 'rgba(18, 26, 40, 0.88)';
    ctx.beginPath();
    ctx.moveTo(-9, 14);
    ctx.quadraticCurveTo(-8, -14, -6, -24);
    ctx.lineTo(6, -24);
    ctx.quadraticCurveTo(8, -14, 9, 14);
    ctx.closePath();
    ctx.fill();
    // Head + golden halo ring
    ctx.beginPath();
    ctx.arc(0, -32, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(255, 224, 128, ${0.55 + stormBoost * 0.4})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, -42, 9, 2.8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  });

  // ---- RIGHT SIDE: Hooded Hackers with Glowing Terminals supporting Doom ----
  const hackers = [
    { x: 966, y: 368, s: 0.78, p: 0.4 },
    { x: 1038, y: 392, s: 0.86, p: 1.7 },
    { x: 1112, y: 356, s: 0.80, p: 2.9 },
    { x: 1184, y: 386, s: 0.90, p: 4.1 },
    { x: 1138, y: 462, s: 0.92, p: 1.1 },
    { x: 1216, y: 458, s: 0.94, p: 3.3 },
  ];
  hackers.forEach((h) => {
    ctx.save();
    ctx.translate(h.x, h.y);
    ctx.scale(h.s, h.s);
    const flicker = 0.75 + Math.sin(t * 14 + h.p * 5) * 0.18 + (phase >= 2 ? 0.25 : 0);

    // Upward emerald/cyan laptop screen glow cone onto hood!
    const lg = ctx.createRadialGradient(-8, -6, 2, -8, -14, 48);
    lg.addColorStop(0, `rgba(60, 255, 148, ${0.32 * flicker})`);
    lg.addColorStop(0.5, `rgba(20, 180, 100, ${0.14 * flicker})`);
    lg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(-8, -14, 48, 0, Math.PI * 2);
    ctx.fill();

    // Shadowy hooded figure hunched slightly toward laptop
    ctx.fillStyle = 'rgba(8, 13, 12, 0.92)';
    ctx.beginPath();
    ctx.moveTo(-14, 16);
    ctx.quadraticCurveTo(-15, -18, -4, -30);
    ctx.quadraticCurveTo(6, -34, 14, -22);
    ctx.lineTo(17, 16);
    ctx.closePath();
    ctx.fill();
    // Sharp emerald rim light along front of hood
    ctx.strokeStyle = `rgba(70, 255, 155, ${0.42 * flicker})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-4, -30);
    ctx.quadraticCurveTo(-13, -18, -12, -2);
    ctx.stroke();
    // Pointed laptop glowing screen silhouette
    ctx.fillStyle = `rgba(92, 255, 168, ${0.65 * flicker})`;
    ctx.beginPath();
    ctx.moveTo(-26, -6);
    ctx.lineTo(-10, -10);
    ctx.lineTo(-12, 4);
    ctx.lineTo(-27, 6);
    ctx.closePath();
    ctx.fill();

    // Tiny floating binary / code line above terminal
    if (Math.random() < 0.03 + (phase >= 2 ? 0.03 : 0)) {
      ctx.fillStyle = 'rgba(88, 255, 168, 0.55)';
      ctx.font = 'bold 9px monospace';
      ctx.fillText(Math.random() < 0.5 ? '01' : '10', -24 + Math.random() * 14, -28 - Math.random() * 14);
    }
    ctx.restore();
  });
}

/* ============================================================
   THOR — REAL PAINTED HD SPRITE (`thor_hd.png`) + VFX
   ============================================================ */
function drawThorHD(ctx, f, t, rimColor, thorImg) {
  ctx.save();
  ctx.translate(f.x, f.y);

  // Dodge-roll phantom afterimages!
  if (f.ghosts && f.ghosts.length) {
    f.ghosts.forEach((g) => {
      ctx.save();
      ctx.translate(g.x - f.x, g.y - f.y);
      ctx.scale(g.facing, 1);
      ctx.globalAlpha = g.alpha * 0.42;
      ctx.filter = 'brightness(1.8) saturate(2) hue-rotate(155deg)';
      if (thorImg && thorImg.complete) {
        ctx.drawImage(thorImg, -88, -220, 174, 232);
      }
      ctx.restore();
    });
  }

  // Diegetic ground charge circle when charging Power Attack
  if (f.powerCharge > 0.05) {
    ctx.save();
    const rx = 56 + f.powerCharge * 38;
    const rg = ctx.createRadialGradient(0, -6, 6, 0, -6, rx);
    rg.addColorStop(0, `rgba(140, 248, 255, ${0.28 + f.powerCharge * 0.35})`);
    rg.addColorStop(1, 'rgba(56, 217, 245, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.ellipse(0, -4, rx, rx * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();
    // Glowing Nordic rune arc ring around Thor
    ctx.beginPath();
    ctx.arc(0, -108, 86, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, f.powerCharge));
    ctx.strokeStyle = 'rgba(0,0,0,0.65)';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.strokeStyle = f.powerCharge > 0.85 ? '#ffe57a' : '#5ef2ff';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  }

  // Victory golden-cyan ascending beam
  if (f.victoryPose) {
    const beam = ctx.createLinearGradient(-80, 0, 80, 0);
    beam.addColorStop(0, 'rgba(90,235,255,0)');
    beam.addColorStop(0.5, 'rgba(200,248,255,0.28)');
    beam.addColorStop(1, 'rgba(90,235,255,0)');
    ctx.fillStyle = beam;
    ctx.fillRect(-90, -700, 180, 720);
  }

  // Hit flash / defeat dimming
  if (f.hurtFlash > 0) ctx.filter = 'brightness(2.2) contrast(1.2)';
  else if (f.defeatPose) ctx.filter = 'brightness(0.55) saturate(0.45)';
  else if (f.powerCharge > 0.45) ctx.filter = `brightness(${1 + f.powerCharge * 0.35}) contrast(1.1)`;

  // Articulated dynamic pose transforms on the real painted sprite!
  const speed = Math.abs(f.vx);
  const breathe = f.onGround ? Math.sin(t * 3.8) * 0.018 : 0;
  let lean = (f.vx * f.facing) / 1650;
  let bobY = f.onGround ? Math.sin(t * 7.6) * Math.min(5, speed / 75) : -6;
  let sx = (f.scaleX || 1) * (1 - breathe * 0.5);
  let sy = (f.scaleY || 1) * (1 + breathe);
  let offX = 0;

  if (f.dodgeTimer > 0) {
    lean = 0.36;
    bobY = 12;
    ctx.globalAlpha = 0.72;
  } else if (f.attackState === 'quick') {
    const p = f.quickSwingPhase || 0;
    const lunge = Math.sin(p * Math.PI);
    lean = 0.12 + lunge * 0.16;
    offX = lunge * 24;
  } else if (f.attackState === 'powerCharge') {
    lean = -0.09 + Math.sin(t * 48) * 0.015 * f.powerCharge;
    bobY = -8 * f.powerCharge;
  } else if (f.attackState === 'powerRelease') {
    lean = 0.24;
    bobY = 8;
    offX = 18;
  } else if (f.defeatPose) {
    lean = 0.18;
    bobY = 26;
    sy = 0.88;
  }

  ctx.scale(f.facing, 1);
  ctx.translate(offX, bobY);
  ctx.rotate(lean);
  ctx.scale(sx, sy);

  // Subtle rim-light aura behind sprite synced to arena lighting
  const aura = ctx.createRadialGradient(0, -110, 12, 0, -110, 118);
  aura.addColorStop(0, f.powerCharge > 0.1 ? 'rgba(94, 242, 255, 0.32)' : 'rgba(94, 242, 255, 0.10)');
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, -110, 118, 0, Math.PI * 2);
  ctx.fill();

  // Draw REAL painted Arkham/Dark-Souls Thor sprite!
  if (thorImg && thorImg.complete) {
    ctx.drawImage(thorImg, -88, -220, 174, 232);
  }

  // Dynamic glowing lightning crawling off Thor's Mjolnir!
  if (f.powerCharge > 0.12 || f.attackState === 'powerRelease' || f.attackState === 'quick' || Math.random() < 0.08) {
    const mx = 62, my = -102;
    drawLightningBolt(ctx, mx - 18, my - 22, mx + 22, my + 18, '#6ef2ff', 2 + f.powerCharge * 2.2, 12, 5);
    if (f.powerCharge > 0.55) {
      drawLightningBolt(ctx, mx, my - 12, 8, -172, '#9cf8ff', 2.2, 18, 5);
    }
  }

  // Quick attack sweeping electric crescent smear!
  if (f.attackState === 'quick') {
    const p = f.quickSwingPhase || 0;
    const sweepAlpha = Math.sin(p * Math.PI);
    ctx.save();
    ctx.globalAlpha = sweepAlpha * 0.9;
    ctx.strokeStyle = '#5eefff';
    ctx.lineWidth = 22 * sweepAlpha;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (f.quickCombo % 2 === 0) {
      ctx.arc(28, -115, 96, -1.25 + p * 0.6, 0.6 + p * 0.6);
    } else {
      ctx.arc(32, -112, 92, 0.9 - p * 0.8, -0.7 - p * 0.8, true);
    }
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 7 * sweepAlpha;
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/* ============================================================
   DOCTOR DOOM — SCULPTED ARKHAM / DARK SOULS BOSS RENDERER
   ============================================================ */
function drawDoomArkham(ctx, d, t, rimColor = '#3ef08a', seated = false) {
  ctx.save();
  ctx.translate(d.x, d.y);

  const phase = d.phase || 1;
  const hover = seated ? 0 : (phase >= 2 ? -14 : 0) + Math.sin(t * (phase === 3 ? 4.8 : 2.8)) * (phase >= 2 ? 9 : 4);
  const scale = d.scale || 1.24;
  ctx.scale((d.facing || -1) * scale, scale);

  if (d.hurtFlash > 0) ctx.filter = 'brightness(2.1) contrast(1.15)';
  else if (d.defeatPose) ctx.filter = 'brightness(0.55) saturate(0.5)';

  // Ambient menacing emerald-noir back aura (intensifies dramatically in Phase II/III!)
  if (!seated) {
    const auraR = 95 + (phase - 1) * 26 + Math.sin(t * 6) * 8;
    const auraCol = phase === 3 ? 'rgba(255, 62, 72, 0.24)' : 'rgba(46, 232, 124, 0.24)';
    const ag = ctx.createRadialGradient(0, -100 + hover, 8, 0, -100 + hover, auraR);
    ag.addColorStop(0, auraCol);
    ag.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.arc(0, -100 + hover, auraR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Orbiting cyber-malware sigils in Phase II & III!
  if (!seated && phase >= 2) {
    for (let i = 0; i < (phase === 3 ? 4 : 2); i++) {
      const a = t * (phase === 3 ? 2.8 : 1.7) + (i * Math.PI * 2) / (phase === 3 ? 4 : 2);
      const ox = Math.cos(a) * 66;
      const oy = -104 + hover + Math.sin(a) * 26;
      ctx.save();
      ctx.translate(ox, oy);
      ctx.fillStyle = phase === 3 ? '#ff4d5a' : '#4bff95';
      ctx.font = 'bold 11px monospace';
      ctx.globalAlpha = 0.72;
      ctx.fillText(i % 2 === 0 ? '0xF' : 'ERR', -10, 4);
      ctx.restore();
    }
  }

  const wave1 = Math.sin(t * 5.2) * 10;
  const wave2 = Math.cos(t * 4.1) * 14;

  // Flowing multi-layered tattered emerald hooded cloak (BACK)
  const capeGrad = ctx.createLinearGradient(-72, -135, 16, 4);
  capeGrad.addColorStop(0, '#0f5c31');
  capeGrad.addColorStop(0.55, '#09381e');
  capeGrad.addColorStop(1, '#04170c');
  ctx.beginPath();
  ctx.moveTo(-24, -134 + hover);
  ctx.bezierCurveTo(-56, -110 + hover, -74 + wave1 * 0.4, -56, -86 + wave2, 2);
  ctx.lineTo(-58 + wave1 * 0.5, -8);
  ctx.lineTo(-42 + wave2 * 0.4, 4);
  ctx.lineTo(-14, -10);
  ctx.lineTo(14, -18);
  ctx.lineTo(24, -124 + hover);
  ctx.closePath();
  ctx.fillStyle = capeGrad;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Deep inner cloth fold shading
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.moveTo(-26, -120 + hover);
  ctx.quadraticCurveTo(-54, -64, -70 + wave2 * 0.8, -6);
  ctx.lineTo(-34, -12);
  ctx.quadraticCurveTo(-24, -66, -10, -116 + hover);
  ctx.closePath();
  ctx.fill();

  // Sculpted steel armored legs & greaves
  if (!seated) {
    const kneel = d.defeatPose ? 16 : 0;
    drawShadedLimb(ctx, -11, -62 + hover + kneel, -17, -8, 10, '#a6b3c4', '#637080', '#2b323d');
    drawShadedLimb(ctx, 11, -62 + hover + kneel, 18, -8, 10.5, '#cbd6e6', '#728091', '#2c3440');
    // Ornate steel sabaton boots
    drawPoly(ctx, [[-29, -18], [-7, -18], [-3, 3], [-33, 3]], '#5d6978', INK, 2.5);
    drawPoly(ctx, [[6, -18], [28, -18], [33, 3], [4, 3]], '#8c99a8', INK, 2.5);
    // Knee plates
    ctx.fillStyle = '#c5d0df';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(-14, -34 + kneel * 0.6, 6.5, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(15, -34 + kneel * 0.6, 6.5, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  // Draped tattered emerald battle tunic skirt with leather belt & weathered brass buckle
  const skirtGrad = ctx.createLinearGradient(-24, -72, 24, -14);
  skirtGrad.addColorStop(0, '#0a3d20');
  skirtGrad.addColorStop(0.5, '#197843');
  skirtGrad.addColorStop(1, '#0c4727');
  ctx.beginPath();
  ctx.moveTo(-22, -74 + hover);
  ctx.lineTo(22, -74 + hover);
  ctx.lineTo(28, -16 + hover * 0.4);
  ctx.lineTo(14, -22 + hover * 0.4);
  ctx.lineTo(0, -14 + hover * 0.4);
  ctx.lineTo(-14, -22 + hover * 0.4);
  ctx.lineTo(-27, -14 + hover * 0.4);
  ctx.closePath();
  ctx.fillStyle = skirtGrad;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.stroke();

  // Back armored gauntlet arm
  drawShadedLimb(ctx, -26, -124 + hover, -38, seated ? -68 : -84 + hover, 9.5, '#9eaab8', '#5c6675', '#272d36');

  // Broad muscular brushed-steel cuirass torso
  const torsoGrad = ctx.createLinearGradient(-32, -132 + hover, 32, -72 + hover);
  torsoGrad.addColorStop(0, '#3a4350');
  torsoGrad.addColorStop(0.35, '#95a2b2');
  torsoGrad.addColorStop(0.65, '#cad6e6');
  torsoGrad.addColorStop(1, '#4c5666');
  drawPoly(ctx, [
    [-31, -132 + hover], [31, -132 + hover],
    [22, -72 + hover], [-22, -72 + hover],
  ], torsoGrad, INK, 3);

  // Emerald heraldic surcoat panel with gold trim
  drawPoly(ctx, [
    [-16, -130 + hover], [16, -130 + hover],
    [14, -72 + hover], [-14, -72 + hover],
  ], '#116136', '#c9a13b', 2);
  // Leather belt & detailed brass buckle
  drawPoly(ctx, [[-23, -76 + hover], [23, -76 + hover], [23, -67 + hover], [-23, -67 + hover]], '#3d2a18', INK, 2.2);
  drawPoly(ctx, [[-7, -77 + hover], [7, -77 + hover], [7, -66 + hover], [-7, -66 + hover]], '#e6b847', INK, 2);

  // Heavy sculpted steel pauldrons + specular arcs
  [[-26, -124], [26, -124]].forEach(([px, py], i) => {
    const pg = ctx.createRadialGradient(px + (i ? 4 : -4), py - 6 + hover, 2, px, py + hover, 20);
    pg.addColorStop(0, '#eaf1fa');
    pg.addColorStop(0.5, '#7e8a9c');
    pg.addColorStop(1, '#262d38');
    ctx.fillStyle = pg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(px, py + hover, 18, 13, i ? 0.35 : -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // Iconic gold cloak clasp medallions & draped chain
  ctx.strokeStyle = '#f2c855';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-19, -122 + hover);
  ctx.quadraticCurveTo(0, -104 + hover, 19, -122 + hover);
  ctx.stroke();
  [[-20, -123], [20, -123]].forEach(([mx, my]) => {
    const mg = ctx.createRadialGradient(mx - 2, my - 2 + hover, 1, mx, my + hover, 7.5);
    mg.addColorStop(0, '#fff2b0');
    mg.addColorStop(0.6, '#d9a430');
    mg.addColorStop(1, '#6e4d0c');
    ctx.fillStyle = mg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(mx, my + hover, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  });

  // Foreground steel gauntlet + mystic malware energy!
  const handX = seated ? 26 : (d.casting ? 46 : 30);
  const handY = seated ? -68 : (d.casting ? -108 + hover : -84 + hover);
  drawShadedLimb(ctx, 26, -122 + hover, handX, handY, 10, '#dde6f2', '#7e8b9e', '#2f3745');

  if (d.casting || (d.castGlow || 0) > 0.08 || phase >= 2) {
    const ec = phase === 3 ? '#ff4d5a' : '#3dff95';
    const r = 18 + (d.castGlow || 0) * 20 + Math.sin(t * 24) * 5;
    const eg = ctx.createRadialGradient(handX, handY, 2, handX, handY, r);
    eg.addColorStop(0, '#ffffff');
    eg.addColorStop(0.4, ec);
    eg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(handX, handY, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sculpted Hood Cowl with realistic shadow depth
  const hoodGrad = ctx.createLinearGradient(-22, -166 + hover, 22, -124 + hover);
  hoodGrad.addColorStop(0, '#0a3b1f');
  hoodGrad.addColorStop(0.5, '#197843');
  hoodGrad.addColorStop(1, '#092d18');
  ctx.beginPath();
  ctx.moveTo(-21, -124 + hover);
  ctx.quadraticCurveTo(-29, -152 + hover, -10, -172 + hover);
  ctx.quadraticCurveTo(4, -178 + hover, 19, -164 + hover);
  ctx.quadraticCurveTo(26, -148 + hover, 19, -124 + hover);
  ctx.closePath();
  ctx.fillStyle = hoodGrad;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Pitch dark hood recess framing the steel mask!
  ctx.fillStyle = '#040a07';
  ctx.beginPath();
  ctx.ellipse(2, -144 + hover, 15, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  // Brushed Steel Faceplate Mask (iconic beveled Doom contours!)
  const maskGrad = ctx.createLinearGradient(-10, -156 + hover, 14, -126 + hover);
  maskGrad.addColorStop(0, '#5a6573');
  maskGrad.addColorStop(0.48, '#d4deeb');
  maskGrad.addColorStop(0.7, '#eef4fc');
  maskGrad.addColorStop(1, '#586270');
  drawPoly(ctx, [
    [-9, -156 + hover], [11, -155 + hover],
    [13, -135 + hover], [10, -124 + hover],
    [-8, -125 + hover], [-11, -136 + hover],
  ], maskGrad, INK, 2.5);
  // Subtle sculpted cheekbones & brow ridge
  ctx.strokeStyle = 'rgba(20, 26, 36, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-8, -140 + hover); ctx.lineTo(1, -138 + hover); ctx.lineTo(11, -140 + hover);
  ctx.stroke();
  // Riveted jaw mouth grille
  ctx.fillStyle = '#1b2029';
  ctx.fillRect(-5, -133 + hover, 14, 5);
  ctx.strokeStyle = '#6f7c8f';
  ctx.lineWidth = 1.2;
  for (let gx = -2; gx <= 6; gx += 3) {
    ctx.beginPath(); ctx.moveTo(gx, -133 + hover); ctx.lineTo(gx, -128 + hover); ctx.stroke();
  }
  // Fierce glowing emerald/crimson eye slits!
  const eyeCol = phase === 3 ? '#ff4a59' : '#5cff9e';
  ctx.save();
  ctx.shadowColor = eyeCol;
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#ffffff';
  drawPoly(ctx, [[-7, -146 + hover], [0, -144 + hover], [-2, -142 + hover], [-7, -143 + hover]], eyeCol, null, 0);
  drawPoly(ctx, [[4, -144 + hover], [11, -146 + hover], [11, -143 + hover], [5, -142 + hover]], eyeCol, null, 0);
  ctx.restore();

  // Sharp Arkham rim highlight matching arena thunder/ambient!
  ctx.strokeStyle = rimColor;
  ctx.globalAlpha = 0.42;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(19, -164 + hover);
  ctx.quadraticCurveTo(26, -148 + hover, 19, -124 + hover);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Encryption Firewall Hex Shield (breakable with Power Attack!)
  if (d.shield > 0) {
    ctx.save();
    ctx.strokeStyle = '#4bff95';
    ctx.fillStyle = 'rgba(28, 224, 122, 0.14)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i + t * 0.9;
      const sx = Math.cos(a) * 68;
      const sy = -96 + hover + Math.sin(a) * 92;
      i === 0 ? ctx.moveTo(sx, sy) : ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Padlock icon inside shield (IT awareness motif!)
    ctx.fillStyle = '#d4ffe7';
    ctx.globalAlpha = 0.65;
    ctx.fillRect(-10, -165 + hover, 20, 14);
    ctx.strokeStyle = '#d4ffe7';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -165 + hover, 6, Math.PI, 0);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/* ============================================================
   HIGH-DETAIL SHADED AVENGER & VILLAIN CAMEOS
   ============================================================ */
function drawIronMan(ctx, x, y, facing, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * 1.15, 1.15);
  const fl = 30 + Math.sin(t * 42) * 12;
  const jg = ctx.createLinearGradient(-20, 0, -56 - fl, 0);
  jg.addColorStop(0, '#ffffff');
  jg.addColorStop(0.35, '#5cf4ff');
  jg.addColorStop(1, 'rgba(56,217,245,0)');
  ctx.fillStyle = jg;
  ctx.beginPath(); ctx.moveTo(-22, -14); ctx.lineTo(-54 - fl, -4); ctx.lineTo(-22, 6); ctx.closePath(); ctx.fill();

  const redG = ctx.createLinearGradient(-34, -30, 24, -4);
  redG.addColorStop(0, '#ff4545'); redG.addColorStop(0.5, '#a8141c'); redG.addColorStop(1, '#47080b');
  drawPoly(ctx, [[-38, -24], [18, -30], [28, -12], [-32, -4]], redG, INK, 3);
  const goldG = ctx.createLinearGradient(-20, -24, 18, -10);
  goldG.addColorStop(0, '#fff099'); goldG.addColorStop(0.6, '#d99e20'); goldG.addColorStop(1, '#6e4a0a');
  drawPoly(ctx, [[-26, -18], [14, -22], [18, -14], [-22, -10]], goldG, INK, 2);
  ctx.beginPath(); ctx.arc(8, -18, 6.5, 0, Math.PI * 2);
  ctx.fillStyle = '#e0fdff'; ctx.fill();
  ctx.strokeStyle = '#38d9f5'; ctx.lineWidth = 2.5; ctx.stroke();
  drawPoly(ctx, [[16, -36], [38, -33], [43, -13], [18, -12]], redG, INK, 3);
  drawPoly(ctx, [[27, -32], [38, -30], [41, -15], [29, -14]], goldG, INK, 1.8);
  ctx.fillStyle = '#c8fcff'; ctx.fillRect(30, -26, 9, 3.5);
  drawShadedLimb(ctx, 12, -20, 48, -20, 7, '#ff5959', '#b81720', '#59090d');
  ctx.beginPath(); ctx.arc(52, -20, 10 + Math.sin(t * 36) * 3, 0, Math.PI * 2);
  ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#4ff2ff'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
}

function drawCap(ctx, x, y, facing, t, holdingShield = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * 1.15, 1.15);
  drawShadedLimb(ctx, -9, -48, -16, -6, 8.5, '#3b73bd', '#1f4985', '#0e2240');
  drawShadedLimb(ctx, 9, -48, 17, -6, 8.5, '#4682d1', '#225194', '#0f2545');
  drawPoly(ctx, [[-24, -14], [-8, -14], [-5, 4], [-25, 4]], '#8f1e24', INK, 2.5);
  drawPoly(ctx, [[8, -14], [25, -14], [28, 4], [7, 4]], '#a8222a', INK, 2.5);
  const bg = ctx.createLinearGradient(-22, -104, 22, -46);
  bg.addColorStop(0, '#366fb8'); bg.addColorStop(0.6, '#1a4278'); bg.addColorStop(1, '#0d223d');
  drawPoly(ctx, [[-22, -104], [22, -104], [18, -46], [-18, -46]], bg, INK, 3);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#c92626' : '#f0ece1';
    ctx.fillRect(-16 + i * 8, -66, 8, 18);
  }
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -86, 8, 0, Math.PI * 2); ctx.fill();
  drawShadedLimb(ctx, -18, -94, -30, -68, 7.5, '#3a73bd', '#1e4680', '#0e223d');
  drawShadedLimb(ctx, 18, -94, 38, -80, 7.5, '#3a73bd', '#1e4680', '#0e223d');
  drawPoly(ctx, [[-12, -130], [13, -130], [14, -106], [-12, -106]], '#e6b48e', INK, 2.8);
  drawPoly(ctx, [[-14, -121], [-13, -137], [14, -137], [16, -121], [8, -118], [-10, -118]], '#1e4e94', INK, 2.8);
  ctx.fillStyle = '#fff'; ctx.font = '900 12px Georgia'; ctx.fillText('A', -4, -124);
  if (holdingShield) drawCapShield(ctx, 40, -80, 0.78);
  ctx.restore();
}

function drawCapShield(ctx, x, y, scale = 1, rot = 0) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale);
  [[28, '#c91f28'], [21, '#f0ece1'], [14, '#c91f28'], [8, '#1d4f94']].forEach(([r, c]) => {
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
  });
  ctx.fillStyle = '#fff'; ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
    i === 0 ? ctx.moveTo(Math.cos(a) * 6.5, Math.sin(a) * 6.5) : ctx.lineTo(Math.cos(a) * 6.5, Math.sin(a) * 6.5);
  }
  ctx.closePath(); ctx.fill(); ctx.restore();
}

function drawHulk(ctx, x, y, facing, t, slamming = false) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(facing * 1.15, 1.15);
  const bob = slamming ? 16 : Math.sin(t * 7) * 3;
  drawShadedLimb(ctx, -22, -64 + bob, -26, -8, 17, '#75d94a', '#4a9e2b', '#234f14');
  drawShadedLimb(ctx, 22, -64 + bob, 26, -8, 17, '#89eb5e', '#52ad31', '#265915');
  drawPoly(ctx, [[-44, -82 + bob], [44, -82 + bob], [48, -42 + bob], [16, -49 + bob], [0, -40 + bob], [-16, -49 + bob], [-48, -42 + bob]], '#5c2f87', INK, 3.2);
  const hg = ctx.createLinearGradient(-56, -156 + bob, 56, -74 + bob);
  hg.addColorStop(0, '#367520'); hg.addColorStop(0.5, '#72d448'); hg.addColorStop(1, '#2f661c');
  drawPoly(ctx, [[-56, -156 + bob], [56, -156 + bob], [42, -74 + bob], [-42, -74 + bob]], hg, INK, 3.5);
  if (slamming) {
    drawShadedLimb(ctx, -46, -140 + bob, -28, -20, 18, '#85e858', '#4fa32d', '#245213');
    drawShadedLimb(ctx, 46, -140 + bob, 32, -20, 18, '#85e858', '#4fa32d', '#245213');
  } else {
    drawShadedLimb(ctx, -48, -140 + bob, -56, -80 + bob, 18, '#85e858', '#4fa32d', '#245213');
    drawShadedLimb(ctx, 48, -140 + bob, 60, -172 + bob, 18, '#85e858', '#4fa32d', '#245213');
  }
  drawPoly(ctx, [[-19, -182 + bob], [19, -182 + bob], [21, -148 + bob], [-21, -148 + bob]], '#72d448', INK, 3.2);
  drawPoly(ctx, [[-22, -176 + bob], [-16, -192 + bob], [16, -192 + bob], [21, -176 + bob], [0, -172 + bob]], '#192116', INK, 2.5);
  ctx.fillStyle = '#fff'; ctx.fillRect(-11, -159 + bob, 22, 6);
  ctx.restore();
}

function drawSentry(ctx, x, y, facing, t) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(facing * 1.15, 1.15);
  const r = 82 + Math.sin(t * 24) * 12;
  const g = ctx.createRadialGradient(0, -48, 8, 0, -48, r);
  g.addColorStop(0, 'rgba(255, 252, 200, 0.92)');
  g.addColorStop(0.5, 'rgba(255, 205, 40, 0.45)');
  g.addColorStop(1, 'rgba(255, 190, 0, 0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -48, r, 0, Math.PI * 2); ctx.fill();
  drawPoly(ctx, [[-12, -82], [-96, -72 + Math.sin(t * 18) * 12], [-80, -20], [-10, -42]], '#13306b', INK, 3);
  const gg = ctx.createLinearGradient(-20, -80, 20, -30);
  gg.addColorStop(0, '#fff29e'); gg.addColorStop(0.5, '#f5c024'); gg.addColorStop(1, '#9e7008');
  drawPoly(ctx, [[-20, -82], [20, -82], [16, -34], [-16, -34]], gg, INK, 3);
  drawPoly(ctx, [[-18, -38], [18, -38], [18, -28], [-18, -28]], '#1d4ea8', INK, 2.5);
  drawPoly(ctx, [[-11, -106], [11, -106], [12, -82], [-11, -82]], '#ecc098', INK, 2.8);
  drawPoly(ctx, [[-14, -102], [-30, -90], [-18, -112], [14, -114], [16, -100]], '#ffdf5e', INK, 2.5);
  ctx.fillStyle = '#fff'; ctx.fillRect(0, -98, 10, 4);
  drawShadedLimb(ctx, 14, -72, 50, -72, 8, '#fff29e', '#f5c024', '#9e7008');
  ctx.restore();
}

function drawSpiderMan(ctx, x, y, facing, t, anchorX, anchorY) {
  ctx.save();
  if (anchorX !== undefined) {
    ctx.strokeStyle = 'rgba(245,248,255,0.85)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(x + facing * 14, y - 62); ctx.lineTo(anchorX, anchorY); ctx.stroke();
  }
  ctx.translate(x, y); ctx.scale(facing * 1.15, 1.15); ctx.rotate(-0.22);
  drawShadedLimb(ctx, -6, -36, -24, -8, 6.5, '#3b73c9', '#194996', '#0c234d');
  drawShadedLimb(ctx, 8, -34, 22, -16, 6.5, '#eb4040', '#b81d22', '#590b0d');
  drawPoly(ctx, [[-16, -68], [14, -70], [12, -34], [-14, -34]], '#cc2026', INK, 2.8);
  drawShadedLimb(ctx, 10, -62, 22, -82, 6, '#eb4040', '#b81d22', '#590b0d');
  drawPoly(ctx, [[-11, -92], [12, -92], [13, -70], [-11, -70]], '#d92228', INK, 2.8);
  drawPoly(ctx, [[-4, -84], [4, -86], [3, -76]], '#fff', INK, 1.8);
  drawPoly(ctx, [[5, -86], [12, -82], [6, -76]], '#fff', INK, 1.8);
  ctx.restore();
}

function drawScarletWitch(ctx, x, y, facing, t) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(facing * 1.15, 1.15);
  const hover = Math.sin(t * 6.5) * 6;
  const cg = ctx.createLinearGradient(-34, -92, 34, 0);
  cg.addColorStop(0, '#590a1b'); cg.addColorStop(0.5, '#b81438'); cg.addColorStop(1, '#4a0616');
  drawPoly(ctx, [[-20, -92 + hover], [20, -92 + hover], [36, -6 + hover], [-38, -6 + hover]], cg, INK, 3);
  drawPoly(ctx, [[-18, -118 + hover], [18, -118 + hover], [22, -84 + hover], [-22, -84 + hover]], '#4d2010', INK, 2.5);
  drawPoly(ctx, [[-10, -120 + hover], [10, -120 + hover], [10, -94 + hover], [-10, -94 + hover]], '#efc2a0', INK, 2.5);
  drawPoly(ctx, [[-14, -110 + hover], [-14, -132 + hover], [-4, -118 + hover], [0, -136 + hover], [4, -118 + hover], [14, -132 + hover], [14, -110 + hover]], '#ff2454', INK, 2.4);
  [[-32, -72 + hover], [36, -72 + hover]].forEach(([ox, oy]) => {
    const gr = 18 + Math.sin(t * 18) * 5;
    const g = ctx.createRadialGradient(ox, oy, 2, ox, oy, gr);
    g.addColorStop(0, '#ffe0ee'); g.addColorStop(0.45, 'rgba(255, 36, 108, 0.85)'); g.addColorStop(1, 'rgba(255, 36, 108, 0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ox, oy, gr, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();
}

function drawThanos(ctx, x, y, facing, t, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * (opts.scale || 1.15), opts.scale || 1.15);
  const bob = opts.typing ? Math.sin(t * 18) * 3 : Math.sin(t * 4.5) * 3;
  if (!opts.seated) {
    drawShadedLimb(ctx, -18, -58 + bob, -22, -6, 14, '#4e5b8a', '#2b3454', '#131726');
    drawShadedLimb(ctx, 18, -58 + bob, 22, -6, 14, '#5a689c', '#30395c', '#151929');
    drawPoly(ctx, [[-34, -16], [-8, -16], [-6, 4], [-36, 4]], '#d4a32f', INK, 2.8);
    drawPoly(ctx, [[8, -16], [34, -16], [36, 4], [6, 4]], '#d4a32f', INK, 2.8);
  }
  const tg = ctx.createLinearGradient(-48, -132 + bob, 48, -54 + bob);
  tg.addColorStop(0, '#222845'); tg.addColorStop(0.5, '#3e4c80'); tg.addColorStop(1, '#191d33');
  drawPoly(ctx, [[-46, -130 + bob], [46, -130 + bob], [34, -54 + bob], [-34, -54 + bob]], tg, INK, 3.2);
  drawPoly(ctx, [[-52, -132 + bob], [52, -132 + bob], [44, -100 + bob], [-44, -100 + bob]], '#e2b13b', INK, 3);
  const lhx = opts.typing ? 12 : -46;
  const lhy = opts.typing ? -52 + Math.sin(t * 28) * 6 : -70 + bob;
  const rhx = opts.typing ? 34 : 46;
  const rhy = opts.typing ? -52 + Math.cos(t * 28) * 6 : -112 + bob;
  drawShadedLimb(ctx, -38, -112 + bob, lhx, lhy, 13, '#a06ccf', '#73449e', '#3c2054');
  drawShadedLimb(ctx, 38, -112 + bob, rhx, rhy, 13, '#ffe280', '#e0a92b', '#7d590a');
  ['#ff3b30', '#ffd60a', '#30d158', '#0a84ff', '#bf5af2', '#ff9f0a'].forEach((gc, i) => {
    ctx.beginPath();
    ctx.arc(rhx - 6 + (i % 3) * 6, rhy - 6 + Math.floor(i / 3) * 6, 3, 0, Math.PI * 2);
    ctx.fillStyle = gc; ctx.fill();
  });
  drawPoly(ctx, [[-17, -158 + bob], [17, -158 + bob], [19, -126 + bob], [12, -120 + bob], [-12, -120 + bob], [-19, -126 + bob]], '#8551b3', INK, 3);
  drawPoly(ctx, [[-18, -148 + bob], [-16, -164 + bob], [16, -164 + bob], [18, -148 + bob], [0, -140 + bob]], '#e2b13b', INK, 2.5);
  ctx.fillStyle = '#fff59d'; ctx.fillRect(-9, -145 + bob, 6, 3); ctx.fillRect(4, -145 + bob, 6, 3);
  ctx.restore();
}

function drawHela(ctx, x, y, facing, t, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * (opts.scale || 1.15), opts.scale || 1.15);
  const bob = opts.typing ? Math.sin(t * 20) * 2.5 : Math.sin(t * 5) * 4;
  if (!opts.seated) drawPoly(ctx, [[-18, -100 + bob], [18, -100 + bob], [22, -4 + bob], [-22, -4 + bob]], '#111816', INK, 3);
  drawPoly(ctx, [[-22, -110 + bob], [22, -110 + bob], [16, -50 + bob], [-16, -50 + bob]], '#162420', INK, 3);
  ctx.strokeStyle = '#3ef08a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-12, -104 + bob); ctx.lineTo(0, -70 + bob); ctx.lineTo(12, -104 + bob); ctx.stroke();
  drawPoly(ctx, [[-18, -108 + bob], [-46, -42 + bob], [-16, -34 + bob]], '#0c4f2b', INK, 2.8);
  drawShadedLimb(ctx, 14, -96 + bob, opts.typing ? 32 : 42, opts.typing ? -56 + Math.sin(t * 32) * 5 : -86 + bob, 6.5, '#2b423b', '#162420', '#080f0d');
  drawPoly(ctx, [[-11, -138 + bob], [11, -138 + bob], [11, -112 + bob], [-11, -112 + bob]], '#e2dad2', INK, 2.6);
  const antlers = [[-12, -134], [-40, -182], [-22, -156], [-28, -196], [-10, -148], [-4, -200], [4, -148], [22, -196], [16, -154], [44, -178], [12, -134]];
  drawPoly(ctx, antlers.map(([ax, ay]) => [ax, ay + bob]), '#0e1312', INK, 2.8);
  ctx.restore();
}

function drawUltron(ctx, x, y, facing, t, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * (opts.scale || 1.15), opts.scale || 1.15);
  const bob = opts.typing ? Math.sin(t * 22) * 2.5 : Math.sin(t * 5) * 4;
  if (!opts.seated) {
    drawShadedLimb(ctx, -14, -56 + bob, -18, -6, 9, '#d6e0ed', '#8c97a6', '#3d4552');
    drawShadedLimb(ctx, 14, -56 + bob, 18, -6, 9, '#e0e9f5', '#9aa5b5', '#434c59');
  }
  const ug = ctx.createLinearGradient(-30, -114 + bob, 30, -54 + bob);
  ug.addColorStop(0, '#5a6473'); ug.addColorStop(0.5, '#dbe4f0'); ug.addColorStop(1, '#4c5563');
  drawPoly(ctx, [[-28, -114 + bob], [28, -114 + bob], [20, -54 + bob], [-20, -54 + bob]], ug, INK, 3);
  ctx.beginPath(); ctx.arc(0, -90 + bob, 8, 0, Math.PI * 2);
  ctx.fillStyle = '#ff2b3d'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  drawShadedLimb(ctx, 20, -100 + bob, opts.typing ? 36 : 44, opts.typing ? -56 + Math.sin(t * 36) * 6 : -88 + bob, 8, '#dce5f2', '#95a0b0', '#414a57');
  drawPoly(ctx, [[-15, -146 + bob], [15, -146 + bob], [17, -114 + bob], [10, -108 + bob], [-10, -108 + bob], [-17, -114 + bob]], ug, INK, 3);
  ctx.save(); ctx.shadowColor = '#ff2b3d'; ctx.shadowBlur = 10;
  ctx.fillStyle = '#ff4d5c';
  ctx.fillRect(-10, -133 + bob, 8, 4); ctx.fillRect(2, -133 + bob, 8, 4);
  ctx.fillRect(-9, -118 + bob, 18, 5);
  ctx.restore();
  ctx.restore();
}

function drawRonan(ctx, x, y, facing, t, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * (opts.scale || 1.15), opts.scale || 1.15);
  const bob = opts.typing ? Math.sin(t * 17) * 2.5 : Math.sin(t * 4.5) * 3;
  if (!opts.seated) {
    drawShadedLimb(ctx, -14, -56 + bob, -18, -6, 11, '#444c63', '#262b38', '#11141c');
    drawShadedLimb(ctx, 14, -56 + bob, 18, -6, 11, '#4d5670', '#2b3140', '#12151f');
  }
  drawPoly(ctx, [[-30, -116 + bob], [30, -116 + bob], [24, -52 + bob], [-24, -52 + bob]], '#2d3345', INK, 3.2);
  if (!opts.typing) {
    drawShadedLimb(ctx, 22, -102 + bob, 42, -76 + bob, 9, '#4c546e', '#2e3445', '#151821');
    drawPoly(ctx, [[38, -14 + bob], [45, -14 + bob], [45, -124 + bob], [38, -124 + bob]], '#2a2e38', INK, 2.5);
    drawPoly(ctx, [[22, -130 + bob], [64, -130 + bob], [64, -108 + bob], [22, -108 + bob]], '#424a5e', INK, 3);
    ctx.fillStyle = '#c45cff'; ctx.fillRect(55, -128 + bob, 8, 18);
  } else {
    drawShadedLimb(ctx, 20, -100 + bob, 36, -56 + Math.sin(t * 25) * 5, 9, '#4c546e', '#2e3445', '#151821');
  }
  drawPoly(ctx, [[-20, -114 + bob], [-24, -144 + bob], [0, -158 + bob], [24, -144 + bob], [20, -114 + bob]], '#1c202b', INK, 3);
  drawPoly(ctx, [[-12, -144 + bob], [12, -144 + bob], [13, -116 + bob], [-13, -116 + bob]], '#2b78d6', INK, 2.5);
  ctx.fillStyle = '#0e1017'; ctx.fillRect(-11, -130 + bob, 5, 13); ctx.fillRect(6, -130 + bob, 5, 13);
  ctx.fillStyle = '#eef8ff'; ctx.fillRect(-7, -135 + bob, 4, 3); ctx.fillRect(3, -135 + bob, 4, 3);
  ctx.restore();
}

function drawLoki(ctx, x, y, facing, t, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y); ctx.scale(facing * 1.15, 1.15);
  const bob = Math.sin(t * 6) * 4;
  drawPoly(ctx, [[-20, -96 + bob], [20, -96 + bob], [28, -6 + bob], [-28, -6 + bob]], '#11522e', INK, 3);
  drawPoly(ctx, [[-12, -94 + bob], [12, -94 + bob], [10, -40 + bob], [-10, -40 + bob]], '#e2b138', INK, 2.5);
  drawPoly(ctx, [[-11, -120 + bob], [11, -120 + bob], [11, -96 + bob], [-11, -96 + bob]], '#ecc2a0', INK, 2.6);
  drawPoly(ctx, [[-13, -116 + bob], [13, -116 + bob], [14, -130 + bob], [-14, -130 + bob]], '#e8b93a', INK, 2.5);
  ctx.lineCap = 'round';
  [[-10, -24, -4], [10, 28, 8]].forEach(([sx, cx, ex]) => {
    ctx.beginPath(); ctx.moveTo(sx, -128 + bob); ctx.quadraticCurveTo(cx, -162 + bob, ex, -172 + bob);
    ctx.lineWidth = 7.5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.lineWidth = 4.2; ctx.strokeStyle = '#f2c744'; ctx.stroke();
  });
  ctx.restore();
}

/* ============================================================
   COMIC SPEECH CLOUDS & ACTION ONOMATOPOEIA (Clamped!)
   ============================================================ */
function drawCrowdCloud(ctx, x, y, text, opts = {}) {
  const scale = opts.scale ?? 1;
  const bg = opts.bg || '#fbf4e1';
  const fg = opts.fg || INK;
  const tailDir = opts.tailDir || 0;

  ctx.font = `900 ${opts.fontSize || 14}px Impact, "Arial Black", sans-serif`;
  const lines = text.split('\n');
  let maxW = 0;
  lines.forEach((l) => { maxW = Math.max(maxW, ctx.measureText(l).width); });
  const lh = (opts.fontSize || 14) * 1.2;
  const w = maxW + 32;
  const h = lines.length * lh + 22;

  const halfW = (w * scale) / 2 + 18;
  const halfH = (h * scale) / 2 + 22;
  const clampedX = Math.max(halfW, Math.min(1280 - halfW, x));
  const clampedY = Math.max(halfH + 74, Math.min(620 - halfH, y));

  ctx.save();
  ctx.translate(clampedX, clampedY);
  ctx.scale(scale, scale);

  ctx.fillStyle = 'rgba(0,0,0,0.75)';
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 4, -h / 2 + 5, w, h, 14);
  ctx.fill();

  ctx.fillStyle = bg;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 14);
  ctx.fill();
  ctx.stroke();

  const tx = tailDir * 14;
  ctx.beginPath();
  ctx.moveTo(tx - 9, h / 2 - 2);
  ctx.lineTo(tx + tailDir * 9, h / 2 + 14);
  ctx.lineTo(tx + 9, h / 2 - 2);
  ctx.closePath();
  ctx.fillStyle = bg; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(tx - 9, h / 2 - 1);
  ctx.lineTo(tx + tailDir * 9, h / 2 + 14);
  ctx.lineTo(tx + 9, h / 2 - 1);
  ctx.stroke();

  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  lines.forEach((l, i) => {
    ctx.fillText(l, 0, -((lines.length - 1) * lh) / 2 + i * lh + 1);
  });
  ctx.restore();
}

function drawActionWord(ctx, x, y, word, color = '#ffe359', scale = 1, rot = -0.14) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.font = '900 40px Impact, "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 10;
  ctx.strokeText(word, 0, 0);
  ctx.fillStyle = color;
  ctx.fillText(word, 0, 0);
  ctx.restore();
}
