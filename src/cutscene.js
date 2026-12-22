/* ============================================================
   THOR VS DOOM — Once-Per-Session Comic Opening Cutscene
   Shows Ronan, Hela, Ultron, Thanos furiously hacking on laptops
   while Doctor Doom towers on his iron throne above them.
   ============================================================ */

const Cutscene = (() => {
  const SESSION_KEY = 'thor_doom_intro_seen';
  let active = false;
  let elapsed = 0;
  let totalDur = 11.4;
  let onDone = null;
  let codeDrops = [];

  function initDrops() {
    codeDrops = [];
    for (let i = 0; i < 42; i++) {
      codeDrops.push({
        x: Math.random() * 1280,
        y: Math.random() * 720,
        speed: 95 + Math.random() * 140,
        len: 4 + Math.floor(Math.random() * 7),
        char: Math.random() < 0.5 ? '0' : '1',
        alpha: 0.14 + Math.random() * 0.25,
      });
    }
  }

  function hasSeen() {
    try {
      return sessionStorage.getItem(SESSION_KEY) === '1';
    } catch (_) {
      return false;
    }
  }

  function markSeen() {
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch (_) {}
  }

  function start(callback) {
    active = true;
    elapsed = 0;
    onDone = callback;
    initDrops();
    markSeen();
  }

  function finish() {
    if (!active) return;
    active = false;
    const cb = onDone;
    onDone = null;
    if (cb) cb();
  }

  function skip() {
    finish();
  }

  let lastAdvanceMs = 0;
  function advance() {
    if (!active) return;
    const now = performance.now();
    if (now - lastAdvanceMs < 260) return;
    lastAdvanceMs = now;
    if (elapsed < 4.1) {
      elapsed = 4.25;
      SoundFX.doomCast();
    } else if (elapsed < 8.1) {
      elapsed = 8.35;
      SoundFX.thunderSlam(0.9);
    } else {
      finish();
    }
  }

  function update(dt) {
    if (!active) return;
    const prev = elapsed;
    elapsed += dt;
    if (prev < 4.2 && elapsed >= 4.2) SoundFX.doomCast();
    if (prev < 8.3 && elapsed >= 8.3) SoundFX.thunderSlam(0.95);
    codeDrops.forEach((d) => {
      d.y += d.speed * dt;
      if (d.y > 760) {
        d.y = -80;
        d.x = Math.random() * 1280;
      }
    });
    if (elapsed >= totalDur) finish();
  }

  function drawLaptopGlow(ctx, x, y, w, h, color, t) {
    ctx.save();
    const gr = ctx.createRadialGradient(x, y - h * 0.4, 6, x, y - h * 0.4, w * 1.45);
    gr.addColorStop(0, color);
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr;
    ctx.globalAlpha = 0.25 + Math.sin(t * 16 + x) * 0.06;
    ctx.beginPath();
    ctx.arc(x, y - h * 0.4, w * 1.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Stylized glowing laptop shell facing viewer/character
    ctx.fillStyle = '#1b202d';
    ctx.strokeStyle = '#0a0b10';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - h, w, h, 4);
    ctx.fill();
    ctx.stroke();

    // Glowing code lines on lid/back-glow
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const ly = y - h + 9 + i * 8;
      const lw = (w - 16) * (0.4 + ((Math.sin(t * 12 + i * 2 + x) + 1) * 0.28));
      ctx.beginPath();
      ctx.moveTo(x - w / 2 + 8, ly);
      ctx.lineTo(x - w / 2 + 8 + lw, ly);
      ctx.stroke();
    }
    ctx.restore();
  }

  function render(ctx, throneImg, t, thorImg = null) {
    if (!active) return;

    ctx.save();
    ctx.fillStyle = '#06080c';
    ctx.fillRect(0, 0, 1280, 720);

    // Camera pan/zoom per beat
    let zoom = 1;
    let cx = 640;
    let cy = 360;
    if (elapsed < 4.2) {
      const p = elapsed / 4.2;
      zoom = 1.0 + p * 0.06;
      cx = 640 + p * 20;
      cy = 360;
    } else if (elapsed < 8.3) {
      const p = Math.min(1, (elapsed - 4.2) / 1.4);
      const ease = 1 - Math.pow(1 - p, 3);
      zoom = 1.06 + ease * 0.62;
      cx = 660 + ease * 155; // Zoom up to Doctor Doom's throne!
      cy = 360 - ease * 82;
    } else {
      zoom = 1.05;
      cx = 640;
      cy = 360;
    }

    // Apply camera transform
    ctx.save();
    ctx.translate(640, 360);
    ctx.scale(zoom, zoom);
    ctx.translate(-cx, -cy);

    if (throneImg && throneImg.complete) {
      ctx.drawImage(throneImg, 0, 0, 1280, 720);
    }

    // Digital matrix rain behind foreground desks
    ctx.font = 'bold 16px monospace';
    codeDrops.forEach((d) => {
      ctx.fillStyle = `rgba(62, 240, 138, ${d.alpha})`;
      for (let i = 0; i < d.len; i++) {
        const ch = ((Math.floor(t * 8 + i + d.x) % 2) === 0) ? '0' : '1';
        ctx.fillText(ch, d.x, d.y - i * 16);
      }
    });

    // Doctor Doom towering on his iron throne!
    if (elapsed > 4.2 && Math.random() < 0.16) {
      drawLightningBolt(ctx, 815 + (Math.random() - 0.5) * 140, 40, 815, 290, '#4aff95', 3.5, 22, 6);
    }
    drawDoomArkham(ctx, { x: 814, y: 382, facing: -1, scale: 0.72, casting: elapsed >= 4.2, castGlow: elapsed >= 4.2 ? 0.95 : 0.25, phase: 2 }, t, '#3ef08a', true);

    // Subtle throne green spotlight halo
    const spot = ctx.createRadialGradient(814, 290, 20, 814, 290, 210);
    spot.addColorStop(0, 'rgba(60, 255, 145, 0.22)');
    spot.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = spot;
    ctx.beginPath();
    ctx.arc(814, 290, 210, 0, Math.PI * 2);
    ctx.fill();

    // 4 Marvel Villains furiously hacking at the war-room laptops!
    // Desk 1 (Left): Ronan
    drawRonan(ctx, 205, 622, 1, t, { seated: true, typing: true, scale: 0.92 });
    drawLaptopGlow(ctx, 255, 594, 72, 42, '#b94cff', t);

    // Desk 2 (Mid-Left): Hela
    drawHela(ctx, 430, 626, 1, t, { seated: true, typing: true, scale: 0.9 });
    drawLaptopGlow(ctx, 478, 596, 68, 40, '#3ef08a', t);

    // Desk 3 (Center-Right): Ultron
    drawUltron(ctx, 775, 646, -1, t, { seated: true, typing: true, scale: 0.9 });
    drawLaptopGlow(ctx, 724, 616, 70, 42, '#ff3b4d', t);

    // Desk 4 (Right): Thanos with Infinity Gauntlet typing on tiny laptop!
    drawThanos(ctx, 1082, 636, -1, t, { seated: true, typing: true, scale: 0.94 });
    drawLaptopGlow(ctx, 1018, 608, 62, 36, '#38d9f5', t);

    ctx.restore(); // End world camera

    // Comic speech bubbles in screen space!
    if (elapsed > 0.35 && elapsed < 4.15) {
      if (elapsed > 0.35) {
        drawCrowdCloud(ctx, 200, 412, 'I ACCUSE...\nTHE WIFI!', { bg: '#e8dcff', tailDir: 0, fontSize: 16 });
      }
      if (elapsed > 1.15) {
        drawCrowdCloud(ctx, 435, 392, 'WHO CHANGED\nROOT PASSWORD?!', { bg: '#dcffe9', tailDir: 0, fontSize: 15 });
      }
      if (elapsed > 1.95) {
        drawCrowdCloud(ctx, 780, 444, 'NO STRINGS.\nONLY ETHERNET.', { bg: '#ffe0e4', tailDir: 0, fontSize: 15 });
      }
      if (elapsed > 2.65) {
        drawCrowdCloud(ctx, 1068, 408, 'MY LAPTOP IS\nINEVITABLE.', { bg: '#fff3c4', tailDir: 0, fontSize: 16 });
      }
    } else if (elapsed >= 4.2 && elapsed < 8.3) {
      const pop = Math.min(1, (elapsed - 4.25) / 0.16);
      drawCrowdCloud(ctx, 420, 215, 'HACKERS ANSWER\nTO DOOM!', {
        bg: '#d7ffe7', fg: '#0a0b10', fontSize: 28, scale: pop, tailDir: 1,
      });
      if (elapsed > 6.0) {
        const pop2 = Math.min(1, (elapsed - 6.0) / 0.16);
        drawCrowdCloud(ctx, 845, 520, 'NOW... DDOS ASGARD.', {
          bg: '#ffe359', fg: '#0a0b10', fontSize: 22, scale: pop2, tailDir: -1,
        });
      }
    } else if (elapsed >= 8.3) {
      // Dramatic comic split-screen smash cut for Thor!
      const p = Math.min(1, (elapsed - 8.3) / 0.35);
      ctx.save();
      ctx.fillStyle = '#0e1d36';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(1280 * Math.min(1, p * 1.4), 0);
      ctx.lineTo(1280 * Math.min(1, p * 1.4) - 180, 720);
      ctx.lineTo(0, 720);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffe359';
      ctx.lineWidth = 8;
      ctx.stroke();

      // Speed lines
      ctx.strokeStyle = 'rgba(110, 242, 255, 0.35)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 18; i++) {
        const sy = i * 44;
        ctx.beginPath();
        ctx.moveTo(0, sy);
        ctx.lineTo(900 + Math.sin(t * 20 + i) * 140, sy - 40);
        ctx.stroke();
      }

      // Heroic HD painted Thor charging across comic panel!
      drawThorHD(ctx, {
        x: 360 + p * 60, y: 655, facing: 1, vx: 200, onGround: true,
        powerCharge: 0.9, attackState: 'powerCharge', scaleX: 1.72, scaleY: 1.72,
      }, t, '#5cf2ff', thorImg);

      drawLightningBolt(ctx, 180, 0, 410, 320, '#6ef2ff', 6, 30, 8);
      drawLightningBolt(ctx, 640, 0, 440, 300, '#ffe359', 5, 24, 7);

      drawCrowdCloud(ctx, 840, 240, 'ENOUGH MALWARE!\nBRACE FOR THUNDER!', {
        bg: '#6ef2ff', fg: '#0a0b10', fontSize: 30, scale: Math.min(1, (elapsed - 8.35) / 0.16), tailDir: -1,
      });

      // Comic border bars
      ctx.fillStyle = '#0a0b10';
      ctx.fillRect(0, 0, 1280, 36);
      ctx.fillRect(0, 684, 1280, 36);

      // Final white flash straight into the arena!
      if (elapsed > totalDur - 0.35) {
        const f = (elapsed - (totalDur - 0.35)) / 0.35;
        ctx.fillStyle = `rgba(255,255,255,${f})`;
        ctx.fillRect(0, 0, 1280, 720);
      }
      ctx.restore();
    }

    // Comic letterboxing during lair shots
    if (elapsed < 8.3) {
      ctx.fillStyle = '#0a0b10';
      ctx.fillRect(0, 0, 1280, 30);
      ctx.fillRect(0, 690, 1280, 30);
    }

    ctx.restore();
  }

  return { hasSeen, markSeen, start, skip, advance, update, render, isActive: () => active };
})();
