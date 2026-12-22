/* Avengers vs. Doom: Protocol 6:00 — Core Game Engine */
(function () {
  'use strict';

  const ARENA = {
    W: 1200,
    H: 740,
    minX: 118,
    maxX: 1082,
    minY: 118,
    maxY: 612,
    cx: 600,
    cy: 365,
  };

  const HEROES = {
    ironman: {
      id: 'ironman',
      name: 'IRON MAN',
      habit: 'Deep Work',
      color: '#f59e0b',
      secondary: '#dc2626',
      core: '#38bdf8',
      speed: 292,
      fireRate: 0.145,
      heatPerShot: 2.35,
      abilityName: 'UNIBEAM',
      abilityHint: 'Pierce & Vaporize',
      abilityCd: 7.5,
    },
    cap: {
      id: 'cap',
      name: 'CAPTAIN',
      habit: 'Boundaries',
      color: '#3b82f6',
      secondary: '#ef4444',
      core: '#f8fafc',
      speed: 304,
      fireRate: 0.34,
      heatPerShot: 1.9,
      abilityName: 'AEGIS GUARD',
      abilityHint: 'Reflect 3x Damage',
      abilityCd: 7.0,
    },
    thor: {
      id: 'thor',
      name: 'THOR',
      habit: 'Reset Break',
      color: '#38bdf8',
      secondary: '#dc2626',
      core: '#e0f2fe',
      speed: 280,
      fireRate: 0.28,
      heatPerShot: 2.2,
      abilityName: 'STORM EMP',
      abilityHint: 'Stun & Cool -60%',
      abilityCd: 9.0,
    },
    strange: {
      id: 'strange',
      name: 'STRANGE',
      habit: 'Time-Block',
      color: '#fb923c',
      secondary: '#b91c1c',
      core: '#fde047',
      speed: 284,
      fireRate: 0.23,
      heatPerShot: 2.0,
      abilityName: 'TIME-BLOCK',
      abilityHint: 'Slow + Pull Shards',
      abilityCd: 10.0,
    },
  };

  const HERO_ORDER = ['ironman', 'cap', 'thor', 'strange'];

  const DIFFICULTIES = {
    calm: { label: 'CALM', doomHp: 1750, duration: 150, bulletMult: 0.78, dmgMult: 0.72, heatMult: 0.72, spawnMult: 1.2 },
    standard: { label: 'STANDARD', doomHp: 2300, duration: 120, bulletMult: 1.0, dmgMult: 1.0, heatMult: 1.0, spawnMult: 1.0 },
    doomsday: { label: 'DOOMSDAY', doomHp: 2950, duration: 108, bulletMult: 1.18, dmgMult: 1.28, heatMult: 1.15, spawnMult: 0.8 },
  };

  const PHASE_INFO = {
    1: { tag: 'PHASE I', title: 'NOTIFICATION STORM', chip: 'PHASE I · NOTIFICATION STORM' },
    2: { tag: 'PHASE II', title: 'MEETING MAZE', chip: 'PHASE II · MEETING MAZE' },
    3: { tag: 'PHASE III', title: 'SCOPE CREEP OVERDRIVE', chip: 'PHASE III · SCOPE CREEP' },
  };

  // DOM Cache
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const hud = document.getElementById('hud');
  const titleScreen = document.getElementById('titleScreen');
  const mappingModal = document.getElementById('mappingModal');
  const pauseScreen = document.getElementById('pauseScreen');
  const endScreen = document.getElementById('endScreen');
  const assembleBanner = document.getElementById('assembleBanner');
  const phaseBanner = document.getElementById('phaseBanner');
  const phaseBannerTag = document.getElementById('phaseBannerTag');
  const phaseBannerTitle = document.getElementById('phaseBannerTitle');

  const bossHpFill = document.getElementById('bossHpFill');
  const bossHpLag = document.getElementById('bossHpLag');
  const bossHpText = document.getElementById('bossHpText');
  const bossPhaseLabel = document.getElementById('bossPhaseLabel');
  const statusStun = document.getElementById('statusStun');
  const statusSlow = document.getElementById('statusSlow');
  const statusClone = document.getElementById('statusClone');
  const timerDisplay = document.getElementById('timerDisplay');
  const comboDisplay = document.getElementById('comboDisplay');
  const scoreDisplay = document.getElementById('scoreDisplay');
  const focusFill = document.getElementById('focusFill');
  const focusText = document.getElementById('focusText');
  const heatFill = document.getElementById('heatFill');
  const heatText = document.getElementById('heatText');
  const abilityName = document.getElementById('abilityName');
  const abilityHint = document.getElementById('abilityHint');
  const abilityCdOverlay = document.getElementById('abilityCdOverlay');
  const dashCdOverlay = document.getElementById('dashCdOverlay');
  const btnAssemble = document.getElementById('btnAssemble');
  const assembleFill = document.getElementById('assembleFill');
  const assemblePct = document.getElementById('assemblePct');
  const btnAutoFire = document.getElementById('btnAutoFire');
  const btnMute = document.getElementById('btnMute');
  const touchControls = document.getElementById('touchControls');
  const touchStick = document.getElementById('touchStick');
  const touchThumb = document.getElementById('touchThumb');

  const sfx = new window.SoundEngine();

  // Cached procedural arena floor texture
  const floorCanvas = document.createElement('canvas');
  floorCanvas.width = ARENA.W;
  floorCanvas.height = ARENA.H;
  buildArenaFloorTexture(floorCanvas.getContext('2d'));

  // Viewport transform state
  const view = { scale: 1, offsetX: 0, offsetY: 0, dpr: 1, width: window.innerWidth, height: window.innerHeight };

  // Input state
  const keys = new Set();
  const mouse = { x: ARENA.cx + 120, y: ARENA.cy - 40, down: false, active: false };
  const touchVec = { x: 0, y: 0, active: false, id: null };

  // Global Game State
  let mode = 'title'; // 'title' | 'playing' | 'paused' | 'victory' | 'defeat'
  let difficultyKey = 'standard';
  let autoFire = true;
  let globalTime = 0;
  let lastFrame = performance.now();
  let returnFromMapping = 'title';

  let state = null;
  let embers = createEmbers(46);

  function buildArenaFloorTexture(fctx) {
    const { W, H, cx, cy } = ARENA;
    fctx.clearRect(0, 0, W, H);

    // Outer abyss backdrop
    const outerGrad = fctx.createRadialGradient(cx, cy, 120, cx, cy, 680);
    outerGrad.addColorStop(0, '#10241b');
    outerGrad.addColorStop(0.55, '#09120f');
    outerGrad.addColorStop(1, '#040807');
    fctx.fillStyle = outerGrad;
    fctx.fillRect(0, 0, W, H);

    // Distant Latverian battlements / subtle wall geometry
    fctx.save();
    fctx.strokeStyle = 'rgba(74, 222, 128, 0.08)';
    fctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const rx = 120 + i * 90;
      fctx.beginPath();
      fctx.moveTo(rx, 0);
      fctx.lineTo(rx, H);
      fctx.stroke();
    }
    fctx.restore();

    // Chamfered Citadel Stone Platform
    const pad = 26;
    const x0 = ARENA.minX - pad;
    const y0 = ARENA.minY - pad;
    const x1 = ARENA.maxX + pad;
    const y1 = ARENA.maxY + pad;
    const cut = 52;

    const tracePlatform = (inset = 0) => {
      fctx.beginPath();
      fctx.moveTo(x0 + cut + inset, y0 + inset);
      fctx.lineTo(x1 - cut - inset, y0 + inset);
      fctx.lineTo(x1 - inset, y0 + cut + inset);
      fctx.lineTo(x1 - inset, y1 - cut - inset);
      fctx.lineTo(x1 - cut - inset, y1 - inset);
      fctx.lineTo(x0 + cut + inset, y1 - inset);
      fctx.lineTo(x0 + inset, y1 - cut - inset);
      fctx.lineTo(x0 + inset, y0 + cut + inset);
      fctx.closePath();
    };

    // Drop shadow under platform
    fctx.save();
    fctx.shadowColor = 'rgba(0,0,0,0.85)';
    fctx.shadowBlur = 45;
    tracePlatform(0);
    fctx.fillStyle = '#18221e';
    fctx.fill();
    fctx.restore();

    // Stone surface clip
    fctx.save();
    tracePlatform(0);
    fctx.clip();

    const floorGrad = fctx.createRadialGradient(cx, cy, 30, cx, cy, 560);
    floorGrad.addColorStop(0, '#22312a');
    floorGrad.addColorStop(0.6, '#18231e');
    floorGrad.addColorStop(1, '#101815');
    fctx.fillStyle = floorGrad;
    fctx.fillRect(x0, y0, x1 - x0, y1 - y0);

    // Subtle brushed stone flagstones (varied tonal blocks)
    const tileW = 68;
    const tileH = 54;
    for (let gy = y0; gy < y1; gy += tileH) {
      const rowOffset = (Math.round(gy / tileH) % 2) * (tileW / 2);
      for (let gx = x0 - tileW; gx < x1 + tileW; gx += tileW) {
        const hash = Math.abs(Math.sin((gx + 13) * 12.9898 + (gy + 7) * 78.233) * 43758.5453) % 1;
        fctx.fillStyle = `rgba(255, 255, 255, ${(hash * 0.028).toFixed(4)})`;
        fctx.fillRect(gx + rowOffset + 1, gy + 1, tileW - 2, tileH - 2);
        fctx.strokeStyle = 'rgba(5, 10, 8, 0.38)';
        fctx.lineWidth = 1.2;
        fctx.strokeRect(gx + rowOffset, gy, tileW, tileH);
      }
    }

    // Subtle Latverian emerald inlay rings around center
    fctx.strokeStyle = 'rgba(74, 222, 128, 0.14)';
    fctx.lineWidth = 2;
    fctx.beginPath();
    fctx.arc(cx, cy, 118, 0, Math.PI * 2);
    fctx.stroke();

    fctx.strokeStyle = 'rgba(234, 179, 8, 0.13)';
    fctx.lineWidth = 1.5;
    fctx.setLineDash([12, 10]);
    fctx.beginPath();
    fctx.arc(cx, cy, 205, 0, Math.PI * 2);
    fctx.stroke();
    fctx.setLineDash([]);

    // Axial gold/emerald sightlines pointing to center Focus Core
    fctx.strokeStyle = 'rgba(74, 222, 128, 0.09)';
    fctx.lineWidth = 2;
    [
      [cx, y0, cx, cy - 118],
      [cx, cy + 118, cx, y1],
      [x0, cy, cx - 118, cy],
      [cx + 118, cy, x1, cy],
    ].forEach(([ax, ay, bx, by]) => {
      fctx.beginPath();
      fctx.moveTo(ax, ay);
      fctx.lineTo(bx, by);
      fctx.stroke();
    });

    fctx.restore();

    // Crisp rim bevel & metallic Latverian trim
    tracePlatform(0);
    fctx.lineWidth = 5;
    fctx.strokeStyle = '#31443c';
    fctx.stroke();

    tracePlatform(6);
    fctx.lineWidth = 1.6;
    fctx.strokeStyle = 'rgba(74, 222, 128, 0.36)';
    fctx.stroke();
  }

  function createEmbers(count) {
    return Array.from({ length: count }, () => ({
      x: Math.random() * ARENA.W,
      y: Math.random() * ARENA.H,
      vx: (Math.random() - 0.5) * 20,
      vy: -14 - Math.random() * 28,
      size: 1.2 + Math.random() * 2.4,
      alpha: 0.25 + Math.random() * 0.55,
      color: Math.random() > 0.35 ? '#4ade80' : '#facc15',
    }));
  }

  function createInitialState() {
    const diff = DIFFICULTIES[difficultyKey];
    return {
      diff,
      timeLeft: diff.duration,
      elapsed: 0,
      score: 0,
      combo: 1,
      comboTimer: 0,
      peakCombo: 1,
      reflects: 0,
      cleanDodges: 0,
      shardsCollected: 0,
      heroDamage: { ironman: 0, cap: 0, thor: 0, strange: 0 },
      hitstop: 0,
      shakeMag: 0,
      flashAlpha: 0,
      flashColor: '#ffffff',
      bannerTimer: 0,
      phaseBannerTimer: 0,
      assembleCharge: 22,
      assembleActive: 0,
      timeSlowTimer: 0,
      lastBulletCount: 0,

      player: {
        x: ARENA.cx,
        y: ARENA.cy + 165,
        vx: 0,
        vy: 0,
        radius: 17,
        aimAngle: -Math.PI / 2,
        hero: 'ironman',
        focus: 100,
        maxFocus: 100,
        heat: 0,
        overheated: 0,
        fireCd: 0,
        dashCd: 0,
        dashTimer: 0,
        dashDirX: 0,
        dashDirY: -1,
        invuln: 0,
        guardTimer: 0,
        unibeamTimer: 0,
        unibeamAngle: -Math.PI / 2,
        switchCd: 0,
        recoil: 0,
        lastShotTime: 0,
        mandalaPulse: 0,
        afterimages: [],
        abilityCds: { ironman: 0, cap: 0, thor: 0, strange: 0 },
        heroSwitchCds: { ironman: 0, cap: 0, thor: 0, strange: 0 },
      },

      doom: {
        x: ARENA.cx,
        y: ARENA.cy - 125,
        targetX: ARENA.cx,
        targetY: ARENA.cy - 125,
        radius: 30,
        hp: diff.doomHp,
        maxHp: diff.doomHp,
        phase: 1,
        stunTimer: 0,
        flashTimer: 0,
        teleportCd: 5.5,
        attackCd: 1.4,
        attackIdx: 0,
        botSpawnCd: 3.4,
        shardSpawnCd: 5.2,
        trapSpawnCd: 6.5,
        laserAngle: 0,
        laserSpin: 0,
        clone: null,
        cloneCd: 9.0,
      },

      pylons: [
        { x: ARENA.cx - 255, y: ARENA.cy - 55, r: 22, hp: 180, maxHp: 180 },
        { x: ARENA.cx + 255, y: ARENA.cy - 55, r: 22, hp: 180, maxHp: 180 },
        { x: ARENA.cx - 210, y: ARENA.cy + 135, r: 22, hp: 180, maxHp: 180 },
        { x: ARENA.cx + 210, y: ARENA.cy + 135, r: 22, hp: 180, maxHp: 180 },
      ],

      playerBullets: [],
      enemyBullets: [],
      bots: [],
      telegraphs: [],
      pickups: [],
      traps: [],
      particles: [],
      floaters: [],
      rings: [],
      arcs: [],
      craters: [],
    };
  }

  function resize() {
    view.width = window.innerWidth;
    view.height = window.innerHeight;
    view.dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(view.width * view.dpr);
    canvas.height = Math.round(view.height * view.dpr);
    view.scale = Math.min(view.width / ARENA.W, view.height / ARENA.H);
    view.offsetX = (view.width - ARENA.W * view.scale) * 0.5;
    view.offsetY = (view.height - ARENA.H * view.scale) * 0.5;
  }

  window.addEventListener('resize', resize);
  resize();

  function screenToWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    return {
      x: (sx - view.offsetX) / view.scale,
      y: (sy - view.offsetY) / view.scale,
    };
  }

  // Utilities
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
  const randRange = (lo, hi) => lo + Math.random() * (hi - lo);

  function addShake(mag) {
    if (!state) return;
    state.shakeMag = Math.max(state.shakeMag, mag);
  }

  function addFlash(color, alpha) {
    if (!state) return;
    state.flashColor = color;
    state.flashAlpha = Math.max(state.flashAlpha, alpha);
  }

  function spawnParticles(x, y, color, count = 10, speed = 150, life = 0.45, size = 3.2) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = speed * (0.35 + Math.random() * 0.85);
      state.particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: life * (0.6 + Math.random() * 0.6),
        maxLife: life,
        size: size * (0.6 + Math.random() * 0.8),
        color,
      });
    }
  }

  function spawnRing(x, y, maxR, color, life = 0.38, width = 4) {
    state.rings.push({ x, y, r: 8, maxR, color, life, maxLife: life, width });
  }

  function addFloater(x, y, text, color = '#f8fafc', size = 15) {
    state.floaters.push({ x, y, text, color, size, life: 0.85, maxLife: 0.85, vy: -48 });
  }

  function addScore(points, boostCombo = false) {
    state.score += Math.round(points * state.combo);
    if (boostCombo) {
      state.combo = Math.min(12, state.combo + 1);
      state.comboTimer = 4.2;
      state.peakCombo = Math.max(state.peakCombo, state.combo);
    } else if (state.comboTimer > 0) {
      state.comboTimer = Math.min(4.5, state.comboTimer + 0.35);
    }
  }

  function gainAssemble(amount) {
    state.assembleCharge = clamp(state.assembleCharge + amount, 0, 100);
  }

  function showPhaseBanner(phase) {
    const info = PHASE_INFO[phase];
    phaseBannerTag.textContent = info.tag;
    phaseBannerTitle.textContent = info.title;
    bossPhaseLabel.textContent = info.chip;
    phaseBanner.classList.add('show');
    state.phaseBannerTimer = 2.1;
  }

  function startGame() {
    sfx.ensure();
    state = createInitialState();
    mode = 'playing';
    titleScreen.classList.add('hidden');
    pauseScreen.classList.add('hidden');
    endScreen.classList.add('hidden');
    mappingModal.classList.add('hidden');
    hud.classList.remove('hidden');
    bossPhaseLabel.textContent = PHASE_INFO[1].chip;
    updateHeroButtons();
    syncHud();
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
      touchControls.classList.remove('hidden');
    }
    spawnRing(state.player.x, state.player.y, 120, '#38bdf8', 0.5, 4);
    addFloater(state.player.x, state.player.y - 42, 'PROTECT YOUR FOCUS!', '#fde047', 16);
    sfx.switchHero();
  }

  function togglePause() {
    if (mode === 'playing') {
      mode = 'paused';
      pauseScreen.classList.remove('hidden');
    } else if (mode === 'paused') {
      mode = 'playing';
      pauseScreen.classList.add('hidden');
      lastFrame = performance.now();
    }
  }

  function openMapping(fromMode) {
    returnFromMapping = fromMode;
    mappingModal.classList.remove('hidden');
  }

  function closeMapping() {
    mappingModal.classList.add('hidden');
    if (returnFromMapping === 'paused') {
      pauseScreen.classList.remove('hidden');
    }
  }

  // Hero Switching + Tag-In Bursts
  function switchHero(heroId) {
    if (mode !== 'playing' || !state) return;
    const p = state.player;
    if (p.hero === heroId || p.heroSwitchCds[heroId] > 0) return;
    p.heroSwitchCds[p.hero] = 1.6;
    p.hero = heroId;
    p.unibeamTimer = 0;
    p.guardTimer = 0;
    p.heat = Math.max(0, p.heat - 10);
    sfx.switchHero();

    const spec = HEROES[heroId];
    spawnRing(p.x, p.y, 88, spec.color, 0.35, 3.5);
    addFloater(p.x, p.y - 34, `${spec.name}: ${spec.habit.toUpperCase()}`, spec.color, 13);

    // Distinct Tag-In Burst
    if (heroId === 'ironman') {
      // Twin homing micro-missiles
      for (let i = -1; i <= 1; i += 2) {
        const a = p.aimAngle + i * 0.45;
        state.playerBullets.push({
          x: p.x + Math.cos(a) * 18,
          y: p.y + Math.sin(a) * 18,
          vx: Math.cos(a) * 490,
          vy: Math.sin(a) * 490,
          r: 6, dmg: 26, hero: 'ironman', type: 'missile', homing: true, life: 1.5, color: '#facc15',
        });
      }
    } else if (heroId === 'cap') {
      // Push back nearby enemy bolts and drones
      state.enemyBullets = state.enemyBullets.filter((b) => {
        if (dist(p.x, p.y, b.x, b.y) < 115) {
          spawnParticles(b.x, b.y, '#93c5fd', 4, 120, 0.25, 2.5);
          return false;
        }
        return true;
      });
      state.bots.forEach((bot) => {
        const d = dist(p.x, p.y, bot.x, bot.y);
        if (d < 145 && d > 0.1) {
          bot.x += ((bot.x - p.x) / d) * 48;
          bot.y += ((bot.y - p.y) / d) * 48;
        }
      });
    } else if (heroId === 'thor') {
      // Cool Burnout & static zap
      p.heat = Math.max(0, p.heat - 14);
      p.overheated = 0;
      const target = findNearestEnemy(p.x, p.y, 260);
      if (target) {
        dealDamageToEntity(target, 28, 'thor');
        state.arcs.push({ points: buildLightningPoints(p.x, p.y, target.x, target.y, 6), life: 0.22, maxLife: 0.22, color: '#7dd3fc' });
      }
    } else if (heroId === 'strange') {
      p.mandalaPulse = 0.8;
      p.invuln = Math.max(p.invuln, 0.45);
    }

    updateHeroButtons();
  }

  // Signature Ability (Q / Right-Click)
  function triggerAbility() {
    if (mode !== 'playing' || !state) return;
    const p = state.player;
    const hero = p.hero;
    if (p.abilityCds[hero] > 0) return;
    const spec = HEROES[hero];
    p.abilityCds[hero] = spec.abilityCd;
    p.heat = Math.max(0, p.heat - 12);

    if (hero === 'ironman') {
      p.unibeamTimer = 1.25;
      p.unibeamAngle = p.aimAngle;
      sfx.unibeam();
      addShake(7);
      addFloater(p.x, p.y - 38, 'UNIBEAM!', '#fde047', 16);
      spawnRing(p.x, p.y, 110, '#38bdf8', 0.35, 5);
    } else if (hero === 'cap') {
      p.guardTimer = 2.35;
      sfx.shieldClang();
      addFloater(p.x, p.y - 38, 'BOUNDARIES UP!', '#93c5fd', 15);
      spawnRing(p.x, p.y, 92, '#3b82f6', 0.38, 4);
    } else if (hero === 'thor') {
      sfx.lightning();
      addShake(11);
      addFlash('#bae6fd', 0.28);
      // Huge cooling reset + EMP stun!
      p.heat = Math.max(0, p.heat - 62);
      p.overheated = 0;
      const d = state.doom;
      d.stunTimer = Math.max(d.stunTimer, 1.55);
      dealDamageToEntity({ kind: 'doom' }, 145, 'thor');
      state.arcs.push({ points: buildLightningPoints(d.x, 40, d.x, d.y, 9), life: 0.36, maxLife: 0.36, color: '#e0f2fe', width: 5 });
      state.arcs.push({ points: buildLightningPoints(p.x, p.y, d.x, d.y, 8), life: 0.28, maxLife: 0.28, color: '#38bdf8', width: 3.5 });
      spawnRing(d.x, d.y, 190, '#7dd3fc', 0.5, 6);
      spawnParticles(d.x, d.y, '#e0f2fe', 26, 260, 0.55, 4);
      // Clear nearby enemy bolts & stun bots
      state.enemyBullets = state.enemyBullets.filter((b) => dist(p.x, p.y, b.x, b.y) > 210);
      state.bots.forEach((bot) => {
        if (dist(p.x, p.y, bot.x, bot.y) < 320 || dist(d.x, d.y, bot.x, bot.y) < 200) {
          bot.hp -= 80;
          bot.stunTimer = 1.8;
          state.arcs.push({ points: buildLightningPoints(d.x, d.y, bot.x, bot.y, 5), life: 0.24, maxLife: 0.24, color: '#7dd3fc' });
        }
      });
      addFloater(p.x, p.y - 38, 'RESET! -60% HEAT', '#7dd3fc', 16);
      state.hitstop = 0.04;
    } else if (hero === 'strange') {
      sfx.timeWarp();
      state.timeSlowTimer = 4.2;
      p.mandalaPulse = 1.6;
      p.focus = Math.min(p.maxFocus, p.focus + 10);
      addFlash('#fde047', 0.2);
      spawnRing(p.x, p.y, 440, '#fb923c', 0.65, 5);
      addFloater(p.x, p.y - 38, 'TIME-BLOCKED!', '#fed7aa', 16);
    }
  }

  // Dash (Space / Shift)
  function triggerDash() {
    if (mode !== 'playing' || !state) return;
    const p = state.player;
    if (p.dashCd > 0) return;
    const mv = getMoveInput();
    if (Math.hypot(mv.x, mv.y) > 0.1) {
      p.dashDirX = mv.x;
      p.dashDirY = mv.y;
    } else {
      p.dashDirX = Math.cos(p.aimAngle);
      p.dashDirY = Math.sin(p.aimAngle);
    }
    p.dashTimer = 0.19;
    p.dashCd = 0.92;
    p.invuln = Math.max(p.invuln, 0.27);
    sfx.dash();
    spawnParticles(p.x, p.y, HEROES[p.hero].color, 10, 140, 0.28, 3);
  }

  // Avengers Assemble Ultimate (E / Enter)
  function triggerAssemble() {
    if (mode !== 'playing' || !state || state.assembleCharge < 100 || state.assembleActive > 0) return;
    state.assembleCharge = 0;
    state.assembleActive = 2.0;
    state.bannerTimer = 1.65;
    state.hitstop = 0.055;
    state.player.invuln = Math.max(state.player.invuln, 2.3);
    state.player.focus = Math.min(state.player.maxFocus, state.player.focus + 22);
    state.player.heat = 0;
    state.player.overheated = 0;

    // Clear all enemy hazards
    state.enemyBullets.forEach((b) => spawnParticles(b.x, b.y, '#fde047', 2, 90, 0.22, 2.5));
    state.enemyBullets = [];
    state.traps = [];
    state.telegraphs = [];

    // Huge damage to Doom & wipe Doombots
    dealDamageToEntity({ kind: 'doom' }, 310, state.player.hero);
    state.doom.stunTimer = Math.max(state.doom.stunTimer, 1.8);
    state.doom.clone = null;
    state.bots.forEach((bot) => {
      spawnParticles(bot.x, bot.y, '#facc15', 14, 210, 0.5, 3.6);
      addScore(90, false);
    });
    state.bots = [];

    // Dramatic visual rings & lightning from all 4 hero corners
    const d = state.doom;
    const angles = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5];
    const cols = ['#f59e0b', '#3b82f6', '#38bdf8', '#fb923c'];
    angles.forEach((ang, i) => {
      const gx = d.x + Math.cos(ang) * 185;
      const gy = d.y + Math.sin(ang) * 185;
      state.arcs.push({ points: buildLightningPoints(gx, gy, d.x, d.y, 7), life: 0.9, maxLife: 0.9, color: cols[i], width: 5.5 });
      spawnRing(gx, gy, 72, cols[i], 0.65, 4);
    });
    spawnRing(d.x, d.y, 300, '#fde047', 0.85, 7);
    addFlash('#fef08a', 0.36);
    addShake(15);
    addScore(450, true);
    sfx.assemble();
    assembleBanner.classList.add('show');
  }

  function getMoveInput() {
    let x = 0;
    let y = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) y -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) y += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
    if (touchVec.active) {
      x += touchVec.x;
      y += touchVec.y;
    }
    const len = Math.hypot(x, y);
    if (len > 1) {
      x /= len;
      y /= len;
    }
    return { x, y };
  }

  function findNearestEnemy(x, y, maxDist = 9999) {
    let best = null;
    let bestD = maxDist;
    const dd = dist(x, y, state.doom.x, state.doom.y);
    if (dd < bestD) {
      bestD = dd;
      best = { kind: 'doom', x: state.doom.x, y: state.doom.y };
    }
    for (const bot of state.bots) {
      const bd = dist(x, y, bot.x, bot.y);
      if (bd < bestD) {
        bestD = bd;
        best = { kind: 'bot', bot, x: bot.x, y: bot.y };
      }
    }
    return best;
  }

  function buildLightningPoints(ax, ay, bx, by, segments = 6) {
    const pts = [{ x: ax, y: ay }];
    const dx = bx - ax;
    const dy = by - ay;
    const nx = -dy;
    const ny = dx;
    const len = Math.hypot(nx, ny) || 1;
    for (let i = 1; i < segments; i++) {
      const t = i / segments;
      const jitter = (Math.random() - 0.5) * 34;
      pts.push({ x: ax + dx * t + (nx / len) * jitter, y: ay + dy * t + (ny / len) * jitter });
    }
    pts.push({ x: bx, y: by });
    return pts;
  }

  function dealDamageToEntity(target, dmg, heroId, isCrit = false) {
    if (target.kind === 'doom') {
      const d = state.doom;
      d.hp = Math.max(0, d.hp - dmg);
      d.flashTimer = 0.09;
      state.heroDamage[heroId] = (state.heroDamage[heroId] || 0) + dmg;
      gainAssemble(dmg * 0.042);
      addScore(dmg * 0.65, false);
      if (isCrit || dmg >= 60) {
        addFloater(d.x + randRange(-26, 26), d.y - 40, `-${Math.round(dmg)}${isCrit ? '!' : ''}`, isCrit ? '#fde047' : '#f8fafc', isCrit ? 18 : 14);
      }
      // Check Phase Transitions
      const hpPct = d.hp / d.maxHp;
      if (d.phase === 1 && hpPct <= 0.666) {
        enterPhase(2);
      } else if (d.phase === 2 && hpPct <= 0.333) {
        enterPhase(3);
      }
      if (d.hp <= 0 && mode === 'playing') {
        finishGame('victory');
      }
    } else if (target.kind === 'clone' && state.doom.clone) {
      state.doom.clone.hp -= dmg;
      addFloater(state.doom.clone.x, state.doom.clone.y - 36, 'DECOY!', '#86efac', 13);
      if (state.doom.clone.hp <= 0) {
        spawnParticles(state.doom.clone.x, state.doom.clone.y, '#4ade80', 18, 210, 0.45, 3.5);
        state.doom.clone = null;
      }
    } else if (target.kind === 'bot' && target.bot) {
      const bot = target.bot;
      bot.hp -= dmg;
      bot.flash = 0.09;
      state.heroDamage[heroId] = (state.heroDamage[heroId] || 0) + dmg;
      gainAssemble(dmg * 0.055);
      if (bot.hp <= 0 && !bot.dead) {
        bot.dead = true;
        spawnParticles(bot.x, bot.y, bot.color, 14, 175, 0.42, 3.2);
        spawnRing(bot.x, bot.y, 44, bot.color, 0.28, 3);
        addScore(110, true);
        addFloater(bot.x, bot.y - 18, `${bot.label} CLEARED`, '#bbf7d0', 12);
        if (Math.random() < 0.28) {
          state.pickups.push({ x: bot.x, y: bot.y, life: 11, bob: Math.random() * 6 });
        }
      }
    }
  }

  function enterPhase(nextPhase) {
    const d = state.doom;
    d.phase = nextPhase;
    d.invuln = 0.6;
    d.attackCd = 1.1;
    d.teleportCd = 0.6;
    state.enemyBullets = [];
    spawnRing(d.x, d.y, 320, '#4ade80', 0.7, 6);
    addFlash('#22c55e', 0.25);
    addShake(12);
    sfx.phaseShift();
    showPhaseBanner(nextPhase);
    if (nextPhase === 3) {
      d.cloneCd = 1.6;
    }
  }

  function damagePlayer(amount, sourceLabel = 'DISTRACTED') {
    const p = state.player;
    if (p.invuln > 0 || mode !== 'playing') {
      return;
    }
    const finalDmg = Math.round(amount * state.diff.dmgMult);
    p.focus = Math.max(0, p.focus - finalDmg);
    p.invuln = 0.85;
    state.combo = 1;
    state.comboTimer = 0;
    addShake(9);
    addFlash('#f43f5e', 0.26);
    spawnParticles(p.x, p.y, '#fb7185', 14, 190, 0.4, 3.2);
    addFloater(p.x, p.y - 34, `-${finalDmg} ${sourceLabel}`, '#fda4af', 15);
    sfx.playerHit();
    if (p.focus <= 0) {
      finishGame('defeat', 'Focus Shield shattered under the overload.');
    }
  }

  function finishGame(result, customSub) {
    mode = result;
    if (result === 'victory') {
      sfx.victory();
      spawnParticles(state.doom.x, state.doom.y, '#4ade80', 55, 340, 1.0, 4.5);
      spawnParticles(state.doom.x, state.doom.y, '#fde047', 40, 290, 0.9, 4);
      addScore(Math.round(state.timeLeft * 65 + state.player.focus * 25), false);
    } else {
      sfx.defeat();
    }

    const badge = document.getElementById('endBadge');
    const title = document.getElementById('endTitle');
    const sub = document.getElementById('endSub');
    badge.className = `end-badge ${result}`;
    badge.textContent = result === 'victory' ? 'VICTORY' : 'OVERRUN';
    title.textContent = result === 'victory' ? 'DOOM DEFEATED' : 'DEADLINE MISSED';
    sub.textContent = result === 'victory'
      ? 'You guarded your focus, vented burnout, and shipped before 6:00 PM.'
      : (customSub || 'Dr. Doom drained the clock before the core stabilized.');

    // Compute Rank
    let rank = 'C';
    if (result === 'victory') {
      const score = state.score;
      if (score >= 16500 && state.player.focus >= 65) rank = 'S+';
      else if (score >= 12000 || state.timeLeft >= 48) rank = 'S';
      else if (score >= 8500) rank = 'A';
      else rank = 'B';
    } else {
      rank = state.doom.hp / state.doom.maxHp < 0.35 ? 'B' : 'C';
    }
    document.getElementById('endRank').textContent = rank;

    if (result === 'victory') {
      document.getElementById('statTime').textContent = `${formatTime(state.timeLeft)} LEFT`;
    } else {
      document.getElementById('statTime').textContent = `${Math.ceil((state.doom.hp / state.doom.maxHp) * 100)}% DOOM`;
    }
    document.getElementById('statScore').textContent = state.score.toLocaleString();
    document.getElementById('statReflects').textContent = state.reflects;
    document.getElementById('statDodges').textContent = state.cleanDodges;
    document.getElementById('statCombo').textContent = `x${state.peakCombo}`;

    let mvp = 'IRON MAN';
    let maxD = -1;
    HERO_ORDER.forEach((h) => {
      if (state.heroDamage[h] > maxD) {
        maxD = state.heroDamage[h];
        mvp = HEROES[h].name;
      }
    });
    document.getElementById('statMvp').textContent = mvp;

    endScreen.classList.remove('hidden');
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  // Primary Attack
  function firePrimary() {
    const p = state.player;
    const spec = HEROES[p.hero];
    const heatFactor = p.overheated > 0 ? 1.85 : 1.0;
    p.fireCd = spec.fireRate * heatFactor;
    p.lastShotTime = state.elapsed;
    p.recoil = 5;

    p.heat = Math.min(100, p.heat + spec.heatPerShot * state.diff.heatMult);
    if (p.heat >= 100 && p.overheated <= 0) {
      p.overheated = 1.6;
      addFloater(p.x, p.y - 42, 'BURNOUT! SWITCH / COOL', '#fb7185', 14);
    }

    const a = p.aimAngle;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const perpX = -sin;
    const perpY = cos;

    if (p.hero === 'ironman') {
      sfx.repulsor();
      for (const side of [-8, 8]) {
        state.playerBullets.push({
          x: p.x + cos * 18 + perpX * side,
          y: p.y + sin * 18 + perpY * side,
          vx: cos * 780,
          vy: sin * 780,
          r: 4.5, dmg: 15, hero: 'ironman', type: 'repulsor', life: 1.2, color: '#38bdf8',
        });
      }
    } else if (p.hero === 'cap') {
      sfx.shieldThrow();
      state.playerBullets.push({
        x: p.x + cos * 20,
        y: p.y + sin * 20,
        vx: cos * 620,
        vy: sin * 620,
        r: 12, dmg: 32, hero: 'cap', type: 'shield', life: 1.5, bounces: 3, hitIds: new Set(), returning: false, rot: 0, color: '#f8fafc',
      });
    } else if (p.hero === 'thor') {
      sfx.lightningArc();
      // Hit along a fast piercing storm lance + chain arc!
      const len = 360;
      let hitTarget = null;
      let bestProj = len;
      const checkTargets = [{ kind: 'doom', x: state.doom.x, y: state.doom.y, r: state.doom.radius + 10 }];
      if (state.doom.clone) checkTargets.push({ kind: 'clone', x: state.doom.clone.x, y: state.doom.clone.y, r: 28 });
      state.bots.forEach((b) => checkTargets.push({ kind: 'bot', bot: b, x: b.x, y: b.y, r: b.r + 8 }));
      for (const t of checkTargets) {
        const vx = t.x - p.x;
        const vy = t.y - p.y;
        const proj = vx * cos + vy * sin;
        if (proj > 0 && proj < bestProj) {
          const perp = Math.abs(vx * perpX + vy * perpY);
          if (perp <= t.r + 16) {
            bestProj = proj;
            hitTarget = t;
          }
        }
      }
      if (hitTarget) {
        state.arcs.push({ points: buildLightningPoints(p.x + cos * 16, p.y + sin * 16, hitTarget.x, hitTarget.y, 6), life: 0.16, maxLife: 0.16, color: '#7dd3fc', width: 3.2 });
        dealDamageToEntity(hitTarget, 27, 'thor');
        spawnParticles(hitTarget.x, hitTarget.y, '#bae6fd', 5, 130, 0.2, 2.5);
        // Chain lightning to 1 nearby bot
        for (const bot of state.bots) {
          if (hitTarget.bot === bot) continue;
          if (dist(hitTarget.x, hitTarget.y, bot.x, bot.y) < 155) {
            state.arcs.push({ points: buildLightningPoints(hitTarget.x, hitTarget.y, bot.x, bot.y, 4), life: 0.16, maxLife: 0.16, color: '#e0f2fe', width: 2.2 });
            dealDamageToEntity({ kind: 'bot', bot }, 18, 'thor');
            break;
          }
        }
      } else {
        state.arcs.push({ points: buildLightningPoints(p.x + cos * 16, p.y + sin * 16, p.x + cos * 260, p.y + sin * 260, 6), life: 0.14, maxLife: 0.14, color: '#38bdf8', width: 2.5 });
      }
    } else if (p.hero === 'strange') {
      sfx.mysticCast();
      state.playerBullets.push({
        x: p.x + cos * 18,
        y: p.y + sin * 18,
        vx: cos * 540,
        vy: sin * 540,
        r: 6.5, dmg: 22, hero: 'strange', type: 'mystic', homing: true, life: 1.7, color: '#fb923c',
      });
    }
  }

  // Doom Attacks & AI
  function updateDoom(dt, enemyDt) {
    const d = state.doom;
    d.flashTimer = Math.max(0, d.flashTimer - dt);
    d.stunTimer = Math.max(0, d.stunTimer - dt);

    // Move smoothly toward target hover spot
    const dx = d.targetX - d.x;
    const dy = d.targetY - d.y;
    const moveSpd = d.stunTimer > 0 ? 0.4 : (d.phase === 3 ? 2.6 : 1.9);
    d.x += dx * moveSpd * enemyDt;
    d.y += dy * moveSpd * enemyDt;

    // Teleport reposition periodically
    d.teleportCd -= enemyDt;
    if (d.teleportCd <= 0 && d.stunTimer <= 0) {
      d.teleportCd = d.phase === 3 ? 4.4 : d.phase === 2 ? 5.2 : 6.4;
      spawnRing(d.x, d.y, 70, '#22c55e', 0.35, 3);
      spawnParticles(d.x, d.y, '#4ade80', 12, 140, 0.35, 3);
      const candidates = [
        { x: ARENA.cx, y: ARENA.cy - 140 },
        { x: ARENA.cx - 310, y: ARENA.cy - 110 },
        { x: ARENA.cx + 310, y: ARENA.cy - 110 },
        { x: ARENA.cx, y: ARENA.cy + 10 },
        { x: ARENA.cx - 270, y: ARENA.cy + 95 },
        { x: ARENA.cx + 270, y: ARENA.cy + 95 },
      ];
      const pick = candidates.filter((c) => dist(c.x, c.y, state.player.x, state.player.y) > 155);
      const chosen = pick[Math.floor(Math.random() * pick.length)] || candidates[0];
      d.targetX = chosen.x;
      d.targetY = chosen.y;
      d.x = d.x * 0.45 + chosen.x * 0.55;
      d.y = d.y * 0.45 + chosen.y * 0.55;
      spawnRing(d.x, d.y, 85, '#86efac', 0.38, 3);
    }

    // Spawn Doombots (real-life distractions)
    d.botSpawnCd -= enemyDt;
    const maxBots = d.phase === 3 ? 6 : d.phase === 2 ? 5 : 4;
    if (d.botSpawnCd <= 0 && state.bots.length < maxBots) {
      d.botSpawnCd = (d.phase === 3 ? 3.5 : d.phase === 2 ? 4.4 : 5.2) * state.diff.spawnMult;
      spawnDoombot();
    }

    // Spawn Priority Shards (good habits / real milestones)
    d.shardSpawnCd -= dt;
    if (d.shardSpawnCd <= 0 && state.pickups.length < 3) {
      d.shardSpawnCd = 6.2;
      state.pickups.push({
        x: randRange(ARENA.minX + 60, ARENA.maxX - 60),
        y: randRange(ARENA.minY + 60, ARENA.maxY - 60),
        life: 11,
        bob: Math.random() * Math.PI * 2,
      });
    }

    // Spawn Fakeout "URGENT!" Trap Pings
    d.trapSpawnCd -= enemyDt;
    if (d.trapSpawnCd <= 0 && state.traps.length < (d.phase === 3 ? 3 : 2)) {
      d.trapSpawnCd = d.phase === 1 ? 8.2 : 6.4;
      const tx = clamp(state.player.x + randRange(-210, 210), ARENA.minX + 55, ARENA.maxX - 55);
      const ty = clamp(state.player.y + randRange(-170, 170), ARENA.minY + 55, ARENA.maxY - 55);
      if (dist(tx, ty, state.player.x, state.player.y) > 90) {
        state.traps.push({ x: tx, y: ty, r: 22, life: 7.5, arm: 0.75 });
      }
    }

    // Phase 3 Shadow Clone
    if (d.phase === 3 && !d.clone) {
      d.cloneCd -= enemyDt;
      if (d.cloneCd <= 0) {
        d.cloneCd = 11.5;
        d.clone = {
          x: clamp(ARENA.W - d.x, ARENA.minX + 70, ARENA.maxX - 70),
          y: clamp(d.y + 40, ARENA.minY + 70, ARENA.maxY - 70),
          hp: 155,
          maxHp: 155,
          fireCd: 1.4,
        };
        spawnRing(d.clone.x, d.clone.y, 90, '#4ade80', 0.45, 3);
      }
    }

    if (d.clone) {
      d.clone.fireCd -= enemyDt;
      if (d.clone.fireCd <= 0) {
        d.clone.fireCd = 2.0;
        const base = Math.atan2(state.player.y - d.clone.y, state.player.x - d.clone.x);
        for (const off of [-0.26, 0, 0.26]) {
          fireEnemyBullet(d.clone.x, d.clone.y, base + off, 235, 11, '#22c55e', 6.5);
        }
      }
    }

    // Main Attack Pattern State Machine
    if (d.stunTimer > 0) return;
    d.attackCd -= enemyDt;
    if (d.attackCd > 0) return;

    const p = state.player;
    const toP = Math.atan2(p.y - d.y, p.x - d.x);
    const pat = d.attackIdx % 3;
    d.attackIdx++;

    if (d.phase === 1) {
      if (pat === 0) {
        // 5-way Emerald Spread
        for (let i = -2; i <= 2; i++) {
          fireEnemyBullet(d.x, d.y, toP + i * 0.22, 265, 12, '#4ade80', 7.5);
        }
        sfx.doomBolt();
        d.attackCd = 1.65;
      } else if (pat === 1) {
        // Telegraphed Line Beam ("URGENT CALL")
        state.telegraphs.push({
          type: 'beam', x: d.x, y: d.y, angle: toP, len: 820, width: 32,
          timer: 0.92, maxTimer: 0.92, label: 'URGENT!', activeTimer: 0.28,
        });
        d.attackCd = 2.15;
      } else {
        // Radial 10-orb pulse
        const offset = Math.random() * 0.4;
        for (let i = 0; i < 10; i++) {
          fireEnemyBullet(d.x, d.y, offset + (i / 10) * Math.PI * 2, 210, 11, '#22c55e', 7);
        }
        sfx.doomBolt();
        d.attackCd = 1.75;
      }
    } else if (d.phase === 2) {
      if (pat === 0) {
        // Back-to-back blast zones under player!
        for (let i = 0; i < 3; i++) {
          const tx = i === 0 ? p.x : clamp(p.x + randRange(-170, 170), ARENA.minX + 60, ARENA.maxX - 60);
          const ty = i === 0 ? p.y : clamp(p.y + randRange(-130, 130), ARENA.minY + 60, ARENA.maxY - 60);
          state.telegraphs.push({
            type: 'zone', x: tx, y: ty, r: 68,
            timer: 0.95 + i * 0.24, maxTimer: 0.95 + i * 0.24, label: 'MEETING', activeTimer: 0.24,
          });
        }
        d.attackCd = 2.25;
      } else if (pat === 1) {
        // Twin crossed beams
        state.telegraphs.push({
          type: 'beam', x: d.x, y: d.y, angle: toP - 0.26, len: 820, width: 28,
          timer: 0.9, maxTimer: 0.9, label: 'SYNC', activeTimer: 0.28,
        });
        state.telegraphs.push({
          type: 'beam', x: d.x, y: d.y, angle: toP + 0.26, len: 820, width: 28,
          timer: 0.9, maxTimer: 0.9, label: 'SYNC', activeTimer: 0.28,
        });
        d.attackCd = 2.05;
      } else {
        // 14-orb wave
        const base = Math.random() * Math.PI;
        for (let i = 0; i < 14; i++) {
          fireEnemyBullet(d.x, d.y, base + (i / 14) * Math.PI * 2, 240, 12, '#4ade80', 7.5);
        }
        sfx.doomBolt();
        d.attackCd = 1.45;
      }
    } else {
      // Phase 3 Overdrive
      if (pat === 0) {
        // Spiral double barrage
        const base = globalTime * 1.4;
        for (let i = 0; i < 16; i++) {
          const spd = i % 2 === 0 ? 285 : 215;
          fireEnemyBullet(d.x, d.y, base + (i / 16) * Math.PI * 2, spd, 13, i % 2 === 0 ? '#86efac' : '#facc15', 7.5);
        }
        sfx.doomBolt();
        d.attackCd = 1.35;
      } else if (pat === 1) {
        // Triple laser fan
        for (const off of [-0.38, 0, 0.38]) {
          state.telegraphs.push({
            type: 'beam', x: d.x, y: d.y, angle: toP + off, len: 850, width: 28,
            timer: 0.85, maxTimer: 0.85, label: 'SCOPE!', activeTimer: 0.26,
          });
        }
        d.attackCd = 1.95;
      } else {
        // Rapid meteor zones
        for (let i = 0; i < 4; i++) {
          const tx = i === 0 ? p.x : clamp(p.x + randRange(-210, 210), ARENA.minX + 60, ARENA.maxX - 60);
          const ty = i === 0 ? p.y : clamp(p.y + randRange(-160, 160), ARENA.minY + 60, ARENA.maxY - 60);
          state.telegraphs.push({
            type: 'zone', x: tx, y: ty, r: 72,
            timer: 0.82 + i * 0.16, maxTimer: 0.82 + i * 0.16, label: 'ASAP', activeTimer: 0.22,
          });
        }
        d.attackCd = 1.8;
      }
    }
  }

  function fireEnemyBullet(x, y, angle, speed, dmg, color, r = 7) {
    const mult = state.diff.bulletMult;
    state.enemyBullets.push({
      x, y,
      vx: Math.cos(angle) * speed * mult,
      vy: Math.sin(angle) * speed * mult,
      r, dmg, color, life: 4.5, dodged: false,
    });
  }

  function spawnDoombot() {
    const types = [
      { label: 'PING', hp: 58, speed: 92, r: 16, color: '#4ade80', fireCd: 1.9 },
      { label: 'REEL', hp: 72, speed: 78, r: 18, color: '#a3e635', fireCd: 2.3 },
      { label: 'CALL', hp: 98, speed: 68, r: 20, color: '#facc15', fireCd: 2.5 },
      { label: 'BUG', hp: 46, speed: 138, r: 15, color: '#fb7185', fireCd: 99 },
    ];
    const maxIdx = state.doom.phase === 3 ? 4 : state.doom.phase === 2 ? 3 : 2;
    const tpl = types[Math.floor(Math.random() * maxIdx)];
    const edge = Math.floor(Math.random() * 4);
    let x = ARENA.minX + 30;
    let y = ARENA.minY + 30;
    if (edge === 0) { x = randRange(ARENA.minX + 40, ARENA.maxX - 40); y = ARENA.minY + 26; }
    if (edge === 1) { x = randRange(ARENA.minX + 40, ARENA.maxX - 40); y = ARENA.maxY - 26; }
    if (edge === 2) { x = ARENA.minX + 26; y = randRange(ARENA.minY + 40, ARENA.maxY - 40); }
    if (edge === 3) { x = ARENA.maxX - 26; y = randRange(ARENA.minY + 40, ARENA.maxY - 40); }

    state.bots.push({
      ...tpl,
      maxHp: tpl.hp,
      x, y,
      stunTimer: 0,
      flash: 0,
      dead: false,
      fireCd: tpl.fireCd * (0.7 + Math.random() * 0.6),
    });
    spawnRing(x, y, 42, tpl.color, 0.3, 2.5);
  }

  // Main Update Loop
  function update(dt) {
    // Ambient embers move even on title screen
    embers.forEach((e) => {
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      if (e.y < -10) { e.y = ARENA.H + 10; e.x = Math.random() * ARENA.W; }
      if (e.x < -10) e.x = ARENA.W + 10;
      if (e.x > ARENA.W + 10) e.x = -10;
    });

    if (mode !== 'playing' || !state) return;

    if (state.hitstop > 0) {
      state.hitstop = Math.max(0, state.hitstop - dt);
      return;
    }

    sfx.tickPulse(dt, state.doom.phase);

    // Timers
    state.elapsed += dt;
    state.timeLeft = Math.max(0, state.timeLeft - dt);
    if (state.timeLeft <= 0) {
      finishGame('defeat', '6:00 PM struck before Dr. Doom fell.');
      return;
    }

    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) state.combo = 1;
    }

    if (state.bannerTimer > 0) {
      state.bannerTimer -= dt;
      if (state.bannerTimer <= 0) assembleBanner.classList.remove('show');
    }
    if (state.phaseBannerTimer > 0) {
      state.phaseBannerTimer -= dt;
      if (state.phaseBannerTimer <= 0) phaseBanner.classList.remove('show');
    }

    if (state.assembleActive > 0) state.assembleActive = Math.max(0, state.assembleActive - dt);
    if (state.timeSlowTimer > 0) state.timeSlowTimer = Math.max(0, state.timeSlowTimer - dt);

    const enemyDt = state.timeSlowTimer > 0 ? dt * 0.28 : dt;

    state.shakeMag = Math.max(0, state.shakeMag - dt * 28);
    state.flashAlpha = Math.max(0, state.flashAlpha - dt * 1.15);

    const p = state.player;
    p.invuln = Math.max(0, p.invuln - dt);
    p.dashCd = Math.max(0, p.dashCd - dt);
    p.fireCd = Math.max(0, p.fireCd - dt);
    p.guardTimer = Math.max(0, p.guardTimer - dt);
    p.unibeamTimer = Math.max(0, p.unibeamTimer - dt);
    p.recoil = Math.max(0, p.recoil - dt * 28);
    p.mandalaPulse = Math.max(0, p.mandalaPulse - dt);
    if (p.overheated > 0) p.overheated = Math.max(0, p.overheated - dt);

    HERO_ORDER.forEach((h) => {
      p.abilityCds[h] = Math.max(0, p.abilityCds[h] - dt);
      p.heroSwitchCds[h] = Math.max(0, p.heroSwitchCds[h] - dt);
    });

    // Passive heat cooling (faster when pausing shots!)
    const coolRate = (state.elapsed - p.lastShotTime > 0.35) ? 30 : 12.5;
    p.heat = Math.max(0, p.heat - coolRate * dt);

    // Movement
    const spec = HEROES[p.hero];
    if (p.dashTimer > 0) {
      p.dashTimer = Math.max(0, p.dashTimer - dt);
      p.x += p.dashDirX * 820 * dt;
      p.y += p.dashDirY * 820 * dt;
      p.afterimages.push({ x: p.x, y: p.y, hero: p.hero, life: 0.22 });
    } else {
      const mv = getMoveInput();
      const slowFactor = p.unibeamTimer > 0 ? 0.65 : 1.0;
      p.vx = mv.x * spec.speed * slowFactor;
      p.vy = mv.y * spec.speed * slowFactor;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    p.x = clamp(p.x, ARENA.minX + p.radius, ARENA.maxX - p.radius);
    p.y = clamp(p.y, ARENA.minY + p.radius, ARENA.maxY - p.radius);

    // Collide player with intact pylons
    for (const pyl of state.pylons) {
      if (pyl.hp <= 0) continue;
      const d = dist(p.x, p.y, pyl.x, pyl.y);
      const minD = p.radius + pyl.r;
      if (d < minD && d > 0.01) {
        p.x += ((p.x - pyl.x) / d) * (minD - d);
        p.y += ((p.y - pyl.y) / d) * (minD - d);
      }
    }

    // Aiming (mouse or smart nearest threat if touch/unmoved)
    if (mouse.active) {
      p.aimAngle = Math.atan2(mouse.y - p.y, mouse.x - p.x);
    } else {
      const target = findNearestEnemy(p.x, p.y);
      if (target) p.aimAngle = Math.atan2(target.y - p.y, target.x - p.x);
    }

    // Shooting
    const wantsFire = mouse.down || autoFire;
    if (wantsFire && p.fireCd <= 0 && p.unibeamTimer <= 0) {
      firePrimary();
    }

    // Iron Man Unibeam continuous damage + projectile vaporization
    if (p.unibeamTimer > 0) {
      p.unibeamAngle = p.aimAngle;
      const cos = Math.cos(p.unibeamAngle);
      const sin = Math.sin(p.unibeamAngle);
      const px = -sin;
      const py = cos;
      const checkLine = (tx, ty, r) => {
        const vx = tx - p.x;
        const vy = ty - p.y;
        const proj = vx * cos + vy * sin;
        return proj > 0 && proj < 780 && Math.abs(vx * px + vy * py) <= r + 24;
      };
      if (checkLine(state.doom.x, state.doom.y, state.doom.radius)) {
        dealDamageToEntity({ kind: 'doom' }, 145 * dt, 'ironman');
        if (Math.random() < 0.45) spawnParticles(state.doom.x, state.doom.y, '#fde047', 2, 180, 0.2, 2.8);
      }
      if (state.doom.clone && checkLine(state.doom.clone.x, state.doom.clone.y, 28)) {
        dealDamageToEntity({ kind: 'clone' }, 145 * dt, 'ironman');
      }
      state.bots.forEach((b) => {
        if (checkLine(b.x, b.y, b.r)) {
          dealDamageToEntity({ kind: 'bot', bot: b }, 185 * dt, 'ironman');
        }
      });
      state.enemyBullets = state.enemyBullets.filter((b) => {
        if (checkLine(b.x, b.y, b.r)) {
          spawnParticles(b.x, b.y, '#38bdf8', 2, 80, 0.16, 2);
          return false;
        }
        return true;
      });
    }

    // Afterimages
    p.afterimages = p.afterimages.filter((a) => {
      a.life -= dt;
      return a.life > 0;
    });

    // Update Doom & AI
    updateDoom(dt, enemyDt);

    // Update Doombots
    for (const bot of state.bots) {
      bot.flash = Math.max(0, bot.flash - dt);
      bot.stunTimer = Math.max(0, bot.stunTimer - dt);
      if (bot.stunTimer > 0) continue;

      const ang = Math.atan2(p.y - bot.y, p.x - bot.x);
      const dToP = dist(p.x, p.y, bot.x, bot.y);
      const desiredDist = bot.label === 'BUG' ? 0 : 190;
      if (dToP > desiredDist) {
        bot.x += Math.cos(ang) * bot.speed * enemyDt;
        bot.y += Math.sin(ang) * bot.speed * enemyDt;
      } else if (dToP < 120 && bot.label !== 'BUG') {
        bot.x -= Math.cos(ang) * bot.speed * 0.55 * enemyDt;
        bot.y -= Math.sin(ang) * bot.speed * 0.55 * enemyDt;
      }
      bot.x = clamp(bot.x, ARENA.minX + bot.r, ARENA.maxX - bot.r);
      bot.y = clamp(bot.y, ARENA.minY + bot.r, ARENA.maxY - bot.r);

      if (dToP < bot.r + p.radius) {
        if (p.dashTimer > 0) {
          bot.hp = 0;
          dealDamageToEntity({ kind: 'bot', bot }, 1, p.hero);
        } else {
          damagePlayer(bot.label === 'BUG' ? 14 : 9, bot.label);
          if (bot.label === 'BUG') bot.dead = true;
        }
      }

      bot.fireCd -= enemyDt;
      if (bot.fireCd <= 0 && bot.label !== 'BUG') {
        bot.fireCd = 2.6 + Math.random() * 0.9;
        fireEnemyBullet(bot.x, bot.y, ang, 200, 9, bot.color, 6);
      }
    }
    state.bots = state.bots.filter((b) => !b.dead);

    // Update Player Bullets
    for (const b of state.playerBullets) {
      b.life -= dt;
      if (b.type === 'shield') {
        b.rot += 18 * dt;
        if (b.returning || b.bounces <= 0 || b.life < 0.72) {
          b.returning = true;
          const a = Math.atan2(p.y - b.y, p.x - b.x);
          b.vx = Math.cos(a) * 690;
          b.vy = Math.sin(a) * 690;
          if (dist(p.x, p.y, b.x, b.y) < 24) {
            b.life = 0;
            continue;
          }
        }
      } else if (b.homing) {
        const target = findNearestEnemy(b.x, b.y, 440);
        if (target) {
          const desired = Math.atan2(target.y - b.y, target.x - b.x);
          const cur = Math.atan2(b.vy, b.vx);
          let diff = desired - cur;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const spd = Math.hypot(b.vx, b.vy);
          const next = cur + clamp(diff, -5.5 * dt, 5.5 * dt);
          b.vx = Math.cos(next) * spd;
          b.vy = Math.sin(next) * spd;
        }
      }

      b.x += b.vx * dt;
      b.y += b.vy * dt;

      // Hit Doom
      if (dist(b.x, b.y, state.doom.x, state.doom.y) < state.doom.radius + b.r) {
        if (b.type !== 'shield' || !b.hitIds.has('doom')) {
          dealDamageToEntity({ kind: 'doom' }, b.dmg, b.hero, b.reflected);
          spawnParticles(b.x, b.y, b.color, b.reflected ? 12 : 5, 160, 0.25, 2.8);
          if (b.type === 'shield') {
            b.hitIds.add('doom');
            b.bounces--;
            const nextBot = state.bots.find((bot) => !b.hitIds.has(bot));
            if (nextBot && b.bounces > 0) {
              const a = Math.atan2(nextBot.y - b.y, nextBot.x - b.x);
              b.vx = Math.cos(a) * 620;
              b.vy = Math.sin(a) * 620;
            } else {
              b.returning = true;
            }
          } else {
            b.life = 0;
          }
          continue;
        }
      }

      // Hit Doom Clone
      if (state.doom.clone && dist(b.x, b.y, state.doom.clone.x, state.doom.clone.y) < 28 + b.r) {
        dealDamageToEntity({ kind: 'clone' }, b.dmg, b.hero);
        if (b.type !== 'shield') { b.life = 0; continue; }
      }

      // Hit Bots
      for (const bot of state.bots) {
        if (dist(b.x, b.y, bot.x, bot.y) < bot.r + b.r) {
          if (b.type !== 'shield' || !b.hitIds.has(bot)) {
            dealDamageToEntity({ kind: 'bot', bot }, b.dmg, b.hero, b.reflected);
            spawnParticles(b.x, b.y, b.color, 5, 120, 0.22, 2.4);
            if (b.type === 'shield') {
              b.hitIds.add(bot);
              b.bounces--;
              const a = Math.atan2(state.doom.y - b.y, state.doom.x - b.x);
              b.vx = Math.cos(a) * 620;
              b.vy = Math.sin(a) * 620;
            } else {
              b.life = 0;
            }
            break;
          }
        }
      }

      // Out of bounds
      if (b.x < 40 || b.x > ARENA.W - 40 || b.y < 40 || b.y > ARENA.H - 40) {
        if (b.type === 'shield') b.returning = true;
        else b.life = 0;
      }
    }
    state.playerBullets = state.playerBullets.filter((b) => b.life > 0);

    // Update Enemy Bullets
    for (const b of state.enemyBullets) {
      b.life -= enemyDt;
      b.x += b.vx * enemyDt;
      b.y += b.vy * enemyDt;

      // Pylon cover absorption!
      for (const pyl of state.pylons) {
        if (pyl.hp <= 0) continue;
        if (dist(b.x, b.y, pyl.x, pyl.y) < pyl.r + b.r) {
          pyl.hp -= b.dmg;
          b.life = 0;
          spawnParticles(b.x, b.y, '#94a3b8', 5, 110, 0.22, 2.5);
          if (pyl.hp <= 0) {
            spawnParticles(pyl.x, pyl.y, '#cbd5e1', 20, 210, 0.55, 4);
            spawnRing(pyl.x, pyl.y, 70, '#facc15', 0.35, 3);
            state.pickups.push({ x: pyl.x, y: pyl.y, life: 12, bob: 0 });
            addFloater(pyl.x, pyl.y - 22, 'SHARD DROPPED!', '#fde047', 12);
          }
          break;
        }
      }
      if (b.life <= 0) continue;

      const dToP = dist(b.x, b.y, p.x, p.y);

      // Captain America Aegis Guard Reflect!
      if (p.guardTimer > 0 && dToP < 58) {
        const angToBullet = Math.atan2(b.y - p.y, b.x - p.x);
        let diff = angToBullet - p.aimAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        if (Math.abs(diff) < 1.35) {
          const backAng = Math.atan2(state.doom.y - b.y, state.doom.x - b.x);
          state.playerBullets.push({
            x: b.x, y: b.y,
            vx: Math.cos(backAng) * 760,
            vy: Math.sin(backAng) * 760,
            r: 9, dmg: b.dmg * 3.2, hero: 'cap', type: 'reflected', reflected: true, life: 1.5, color: '#93c5fd',
          });
          b.life = 0;
          state.reflects++;
          p.focus = Math.min(p.maxFocus, p.focus + 4);
          gainAssemble(5);
          addScore(180, true);
          sfx.shieldClang();
          state.hitstop = 0.025;
          spawnRing(b.x, b.y, 44, '#93c5fd', 0.25, 3.5);
          addFloater(p.x, p.y - 36, 'REFLECT! +180', '#93c5fd', 14);
          continue;
        }
      }

      // Clean Dodge detection
      if (!b.dodged && p.dashTimer > 0 && dToP < 42) {
        b.dodged = true;
        state.cleanDodges++;
        gainAssemble(3.5);
        addScore(65, false);
        sfx.cleanDodge();
        addFloater(p.x, p.y - 28, 'CLEAN DODGE!', '#fde047', 12);
      }

      if (dToP < p.radius + b.r - 2) {
        if (p.dashTimer <= 0) {
          damagePlayer(b.dmg, 'PING');
          b.life = 0;
        }
      }

      if (b.x < 30 || b.x > ARENA.W - 30 || b.y < 30 || b.y > ARENA.H - 30) {
        b.life = 0;
      }
    }
    state.enemyBullets = state.enemyBullets.filter((b) => b.life > 0);

    // Update Telegraphs (Beams & Blast Zones)
    for (const tg of state.telegraphs) {
      if (tg.timer > 0) {
        tg.timer -= enemyDt;
        if (tg.timer <= 0) {
          tg.fired = true;
          sfx.lightning();
          addShake(tg.type === 'beam' ? 7 : 6);
          if (tg.type === 'zone') {
            spawnRing(tg.x, tg.y, tg.r * 1.15, '#4ade80', 0.35, 4);
            spawnParticles(tg.x, tg.y, '#4ade80', 14, 180, 0.38, 3);
            state.craters.push({ x: tg.x, y: tg.y, r: tg.r * 0.6, life: 4.5, maxLife: 4.5 });
            if (dist(p.x, p.y, tg.x, tg.y) < tg.r + p.radius - 8) {
              damagePlayer(16, tg.label);
            }
          } else if (tg.type === 'beam') {
            const cos = Math.cos(tg.angle);
            const sin = Math.sin(tg.angle);
            const vx = p.x - tg.x;
            const vy = p.y - tg.y;
            const proj = vx * cos + vy * sin;
            const perp = Math.abs(vx * -sin + vy * cos);
            if (proj > 0 && proj < tg.len && perp < tg.width * 0.5 + p.radius - 4) {
              damagePlayer(18, tg.label);
            }
          }
        }
      } else {
        tg.activeTimer -= dt;
      }
    }
    state.telegraphs = state.telegraphs.filter((t) => t.timer > 0 || t.activeTimer > 0);

    // Update Priority Shards
    for (const pk of state.pickups) {
      pk.life -= dt;
      pk.bob += dt * 4.5;
      // Magnetize strongly during Strange's Time-Block!
      const magRange = state.timeSlowTimer > 0 ? 900 : 120;
      const d = dist(p.x, p.y, pk.x, pk.y);
      if (d < magRange && d > 1) {
        const pull = state.timeSlowTimer > 0 ? 480 : 210;
        pk.x += ((p.x - pk.x) / d) * pull * dt;
        pk.y += ((p.y - pk.y) / d) * pull * dt;
      }
      if (d < p.radius + 20) {
        pk.life = 0;
        state.shardsCollected++;
        p.focus = Math.min(p.maxFocus, p.focus + 7);
        p.heat = Math.max(0, p.heat - 18);
        gainAssemble(14);
        addScore(150, true);
        sfx.pickup();
        spawnRing(pk.x, pk.y, 48, '#fde047', 0.28, 3);
        addFloater(p.x, p.y - 34, 'PRIORITY! +14% ULT', '#fde047', 13);
      }
    }
    state.pickups = state.pickups.filter((pk) => pk.life > 0);

    // Update Fakeout Trap Pings
    for (const tr of state.traps) {
      tr.life -= enemyDt;
      if (tr.arm > 0) {
        tr.arm -= dt;
        continue;
      }
      const d = dist(p.x, p.y, tr.x, tr.y);
      if (d < tr.r + p.radius) {
        if (p.dashTimer > 0) {
          tr.life = 0;
          state.cleanDodges++;
          gainAssemble(6);
          addScore(120, true);
          sfx.cleanDodge();
          addFloater(tr.x, tr.y - 18, 'BAIT DODGED!', '#fde047', 13);
          spawnRing(tr.x, tr.y, 50, '#fde047', 0.28, 3);
        } else {
          tr.life = 0;
          damagePlayer(14, 'TRAP PING');
          spawnRing(tr.x, tr.y, 64, '#fb7185', 0.35, 4);
        }
      }
    }
    state.traps = state.traps.filter((t) => t.life > 0);

    // VFX Updates
    state.particles.forEach((pt) => {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.94;
      pt.vy *= 0.94;
      pt.life -= dt;
    });
    state.particles = state.particles.filter((pt) => pt.life > 0);

    state.rings.forEach((rg) => {
      rg.life -= dt;
      const t = 1 - rg.life / rg.maxLife;
      rg.r = 8 + (rg.maxR - 8) * (1 - Math.pow(1 - t, 3));
    });
    state.rings = state.rings.filter((rg) => rg.life > 0);

    state.arcs.forEach((a) => { a.life -= dt; });
    state.arcs = state.arcs.filter((a) => a.life > 0);

    state.floaters.forEach((f) => {
      f.y += f.vy * dt;
      f.vy *= 0.92;
      f.life -= dt;
    });
    state.floaters = state.floaters.filter((f) => f.life > 0);

    state.craters.forEach((c) => { c.life -= dt; });
    state.craters = state.craters.filter((c) => c.life > 0);

    syncHud();
  }

  function syncHud() {
    if (!state) return;
    const p = state.player;
    const d = state.doom;
    const hpPct = (d.hp / d.maxHp) * 100;
    bossHpFill.style.width = `${hpPct.toFixed(1)}%`;
    bossHpLag.style.width = `${hpPct.toFixed(1)}%`;
    bossHpText.textContent = `${Math.ceil(hpPct)}%`;

    statusStun.classList.toggle('hidden', d.stunTimer <= 0);
    statusSlow.classList.toggle('hidden', state.timeSlowTimer <= 0);
    statusClone.classList.toggle('hidden', !d.clone);

    timerDisplay.textContent = formatTime(state.timeLeft);
    timerDisplay.classList.toggle('urgent', state.timeLeft <= 20);
    comboDisplay.textContent = `FLOW x${state.combo}`;
    scoreDisplay.textContent = state.score.toLocaleString();

    const focusPct = (p.focus / p.maxFocus) * 100;
    focusFill.style.width = `${focusPct}%`;
    focusFill.classList.toggle('low', focusPct <= 30);
    focusText.textContent = `${Math.ceil(p.focus)} / ${p.maxFocus}`;

    heatFill.style.width = `${p.heat}%`;
    heatFill.classList.toggle('overheat', p.overheated > 0 || p.heat >= 85);
    heatText.textContent = p.overheated > 0 ? 'OVERHEAT' : `${Math.round(p.heat)}%`;

    const spec = HEROES[p.hero];
    abilityName.textContent = spec.abilityName;
    abilityHint.textContent = spec.abilityHint;
    const abRatio = p.abilityCds[p.hero] / spec.abilityCd;
    abilityCdOverlay.style.height = `${clamp(abRatio * 100, 0, 100)}%`;

    const dashRatio = p.dashCd / 0.92;
    dashCdOverlay.style.height = `${clamp(dashRatio * 100, 0, 100)}%`;

    HERO_ORDER.forEach((h) => {
      const el = document.getElementById(`cd-${h}`);
      if (el) el.style.height = `${clamp((p.heroSwitchCds[h] / 1.6) * 100, 0, 100)}%`;
    });

    const charge = Math.floor(state.assembleCharge);
    assembleFill.style.width = `${charge}%`;
    assemblePct.textContent = charge >= 100 ? 'READY · PRESS E' : `${charge}% CHARGE`;
    btnAssemble.disabled = charge < 100;
    btnAssemble.classList.toggle('ready', charge >= 100);
  }

  function updateHeroButtons() {
    if (!state) return;
    document.querySelectorAll('.hero-card').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.hero === state.player.hero);
    });
  }

  // ======================== RENDERING ========================
  function render() {
    ctx.save();
    ctx.scale(view.dpr, view.dpr);
    ctx.fillStyle = '#040807';
    ctx.fillRect(0, 0, view.width, view.height);

    let sx = 0;
    let sy = 0;
    if (state && state.shakeMag > 0.2) {
      sx = (Math.random() - 0.5) * state.shakeMag * 2;
      sy = (Math.random() - 0.5) * state.shakeMag * 2;
    }

    ctx.translate(view.offsetX + sx, view.offsetY + sy);
    ctx.scale(view.scale, view.scale);

    // Arena floor texture
    ctx.drawImage(floorCanvas, 0, 0);

    // Central Arc Reactor / Focus Core glow on floor
    drawFocusCore();

    // Time-Block warm golden tint
    if (state && state.timeSlowTimer > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(251, 146, 60, ${0.08 + Math.sin(globalTime * 4) * 0.025})`;
      ctx.fillRect(0, 0, ARENA.W, ARENA.H);
      drawMandala(ARENA.cx, ARENA.cy, 250, globalTime * 0.45, 'rgba(253, 224, 71, 0.22)');
      ctx.restore();
    }

    if (mode === 'title' || !state) {
      drawTitleShowcase();
    } else {
      drawWorld();
    }

    // Drifting ambient embers
    embers.forEach((e) => {
      ctx.globalAlpha = e.alpha;
      ctx.fillStyle = e.color;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Screen hit flash
    if (state && state.flashAlpha > 0.01) {
      ctx.fillStyle = state.flashColor;
      ctx.globalAlpha = state.flashAlpha;
      ctx.fillRect(0, 0, ARENA.W, ARENA.H);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  function drawFocusCore() {
    const pulse = 1 + Math.sin(globalTime * 3.1) * 0.08;
    const grad = ctx.createRadialGradient(ARENA.cx, ARENA.cy, 6, ARENA.cx, ARENA.cy, 92 * pulse);
    grad.addColorStop(0, 'rgba(186, 230, 253, 0.45)');
    grad.addColorStop(0.35, 'rgba(56, 189, 248, 0.16)');
    grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(ARENA.cx, ARENA.cy, 92 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Subtle geometric ring
    ctx.save();
    ctx.translate(ARENA.cx, ARENA.cy);
    ctx.rotate(globalTime * 0.22);
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.26)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 38, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 28, Math.sin(a) * 28);
      ctx.lineTo(Math.cos(a) * 44, Math.sin(a) * 44);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawTitleShowcase() {
    // Live animated Dr. Doom vs 4 Avengers standoff behind title card
    const doomX = ARENA.cx;
    const doomY = ARENA.cy - 145 + Math.sin(globalTime * 1.8) * 10;
    drawDoom(doomX, doomY, 1, false, false, 0);

    const formation = [
      { id: 'ironman', x: ARENA.cx - 190, y: ARENA.cy + 145 },
      { id: 'cap', x: ARENA.cx - 65, y: ARENA.cy + 185 },
      { id: 'thor', x: ARENA.cx + 65, y: ARENA.cy + 185 },
      { id: 'strange', x: ARENA.cx + 190, y: ARENA.cy + 145 },
    ];
    formation.forEach((f, idx) => {
      const bob = Math.sin(globalTime * 2.4 + idx * 0.9) * 4;
      const aim = Math.atan2(doomY - (f.y + bob), doomX - f.x);
      drawHero(f.id, f.x, f.y + bob, aim, 0, false);
    });
  }

  function drawWorld() {
    // Scorch craters
    for (const c of state.craters) {
      const a = clamp(c.life / c.maxLife, 0, 1) * 0.42;
      ctx.fillStyle = `rgba(3, 12, 8, ${a})`;
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, c.r, c.r * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(74, 222, 128, ${a * 0.6})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Telegraphs underneath entities
    for (const tg of state.telegraphs) {
      if (tg.type === 'zone') {
        const pct = tg.timer > 0 ? 1 - tg.timer / tg.maxTimer : 1;
        ctx.save();
        ctx.translate(tg.x, tg.y);
        if (!tg.fired) {
          ctx.fillStyle = 'rgba(34, 197, 94, 0.14)';
          ctx.beginPath();
          ctx.arc(0, 0, tg.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(74, 222, 128, 0.25)';
          ctx.beginPath();
          ctx.arc(0, 0, tg.r * pct, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(74, 222, 128, 0.85)';
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 5]);
          ctx.beginPath();
          ctx.arc(0, 0, tg.r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.font = 'bold 11px ui-monospace, monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#dcfce7';
          ctx.fillText(tg.label, 0, 4);
        } else {
          ctx.fillStyle = `rgba(134, 239, 172, ${(tg.activeTimer / 0.24) * 0.75})`;
          ctx.beginPath();
          ctx.arc(0, 0, tg.r * 1.05, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (tg.type === 'beam') {
        ctx.save();
        ctx.translate(tg.x, tg.y);
        ctx.rotate(tg.angle);
        if (!tg.fired) {
          const pct = 1 - tg.timer / tg.maxTimer;
          ctx.fillStyle = `rgba(244, 63, 94, ${0.14 + pct * 0.16})`;
          ctx.fillRect(0, -tg.width / 2, tg.len, tg.width);
          ctx.strokeStyle = `rgba(251, 113, 133, ${0.55 + pct * 0.4})`;
          ctx.lineWidth = 2;
          ctx.strokeRect(0, -tg.width / 2, tg.len, tg.width);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
          ctx.fillRect(0, -1, tg.len, 2);
        } else {
          const alpha = clamp(tg.activeTimer / 0.28, 0, 1);
          ctx.fillStyle = `rgba(34, 197, 94, ${alpha * 0.9})`;
          ctx.fillRect(0, -tg.width * 0.62, tg.len, tg.width * 1.24);
          ctx.fillStyle = `rgba(236, 253, 245, ${alpha})`;
          ctx.fillRect(0, -tg.width * 0.25, tg.len, tg.width * 0.5);
        }
        ctx.restore();
      }
    }

    // Destructible Pylons
    for (const pyl of state.pylons) {
      if (pyl.hp <= 0) continue;
      drawPylon(pyl);
    }

    // Fakeout Trap Pings
    for (const tr of state.traps) {
      const pulse = 1 + Math.sin(globalTime * 11) * 0.1;
      ctx.save();
      ctx.translate(tr.x, tr.y);
      ctx.globalAlpha = tr.arm > 0 ? 0.45 : 0.92;
      ctx.fillStyle = 'rgba(22, 163, 74, 0.22)';
      ctx.beginPath();
      ctx.arc(0, 0, tr.r * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = 'bold 10px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fecdd3';
      ctx.fillText('TRAP!', 0, 3);
      ctx.restore();
    }

    // Priority Shards
    for (const pk of state.pickups) {
      const y = pk.y + Math.sin(pk.bob) * 4;
      ctx.save();
      ctx.translate(pk.x, y);
      ctx.rotate(globalTime * 1.8);
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -13);
      ctx.lineTo(10, 0);
      ctx.lineTo(0, 13);
      ctx.lineTo(-10, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Expanding shockwave rings
    for (const rg of state.rings) {
      ctx.save();
      ctx.globalAlpha = clamp(rg.life / rg.maxLife, 0, 1);
      ctx.strokeStyle = rg.color;
      ctx.lineWidth = rg.width;
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Afterimages
    for (const img of state.player.afterimages) {
      ctx.save();
      ctx.globalAlpha = (img.life / 0.22) * 0.42;
      ctx.fillStyle = HEROES[img.hero].color;
      ctx.beginPath();
      ctx.arc(img.x, img.y, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Doom Shadow Clone
    if (state.doom.clone) {
      ctx.save();
      ctx.globalAlpha = 0.56 + Math.sin(globalTime * 18) * 0.14;
      drawDoom(state.doom.clone.x, state.doom.clone.y, 1, true, false, 0);
      ctx.restore();
    }

    // Real Dr. Doom
    drawDoom(state.doom.x, state.doom.y, state.doom.phase, false, state.doom.flashTimer > 0, state.doom.stunTimer);

    // Doombots
    for (const bot of state.bots) {
      drawBot(bot);
    }

    // Iron Man Unibeam
    const p = state.player;
    if (p.unibeamTimer > 0) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.unibeamAngle);
      const jitter = Math.sin(globalTime * 60) * 3;
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 24;
      ctx.fillStyle = 'rgba(245, 158, 11, 0.45)';
      ctx.fillRect(16, -24 - jitter, 780, 48 + jitter * 2);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.9)';
      ctx.fillRect(16, -13, 780, 26);
      ctx.fillStyle = '#f0f9ff';
      ctx.fillRect(16, -6, 780, 12);
      ctx.restore();
    }

    // Assemble ghost formation during Ultimate!
    if (state.assembleActive > 0) {
      const aAlpha = clamp(state.assembleActive / 2.0, 0, 1);
      const d = state.doom;
      const ghosts = [
        { id: 'ironman', a: 0 },
        { id: 'cap', a: Math.PI * 0.5 },
        { id: 'thor', a: Math.PI },
        { id: 'strange', a: Math.PI * 1.5 },
      ];
      ctx.save();
      ctx.globalAlpha = aAlpha * 0.78;
      ghosts.forEach((g) => {
        const ang = g.a + (2.0 - state.assembleActive) * 1.3;
        const gx = d.x + Math.cos(ang) * 155;
        const gy = d.y + Math.sin(ang) * 155;
        drawHero(g.id, gx, gy, Math.atan2(d.y - gy, d.x - gx), 0, false);
      });
      ctx.restore();
    }

    // Player Avenger
    const blink = p.invuln > 0 && Math.floor(globalTime * 20) % 2 === 0 && p.dashTimer <= 0;
    if (!blink) {
      drawHero(p.hero, p.x, p.y, p.aimAngle, p.recoil, p.guardTimer > 0);
    }
    if (p.mandalaPulse > 0) {
      drawMandala(p.x, p.y, 62 + (1 - p.mandalaPulse / 1.6) * 28, globalTime * 2.2, `rgba(251, 146, 60, ${Math.min(0.8, p.mandalaPulse)})`);
    }

    // Player Bullets
    for (const b of state.playerBullets) {
      ctx.save();
      ctx.translate(b.x, b.y);
      if (b.type === 'shield') {
        ctx.rotate(b.rot);
        ctx.fillStyle = '#dc2626';
        ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath(); ctx.arc(0, 0, 8.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#2563eb';
        ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath(); ctx.arc(0, 0, 1.9, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 10;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(0, 0, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, b.r * 0.48, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Enemy Bullets
    for (const b of state.enemyBullets) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 10;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(0, 0, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ecfdf5';
      ctx.beginPath();
      ctx.arc(0, 0, b.r * 0.44, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Lightning Arcs
    for (const arc of state.arcs) {
      ctx.save();
      ctx.globalAlpha = clamp(arc.life / arc.maxLife, 0, 1);
      ctx.strokeStyle = arc.color;
      ctx.lineWidth = arc.width || 3;
      ctx.shadowColor = arc.color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      arc.points.forEach((pt, i) => {
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
      ctx.restore();
    }

    // Particles
    for (const pt of state.particles) {
      ctx.globalAlpha = clamp(pt.life / pt.maxLife, 0, 1);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Floating combat popups
    for (const f of state.floaters) {
      ctx.save();
      ctx.globalAlpha = clamp((f.life / f.maxLife) * 1.45, 0, 1);
      ctx.font = `800 ${f.size}px ui-monospace, Menlo, monospace`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.92)';
      ctx.lineJoin = 'round';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }

    // Crisp hero-tinted aiming reticle
    if (mouse.active && mode === 'playing') {
      ctx.save();
      ctx.translate(mouse.x, mouse.y);
      ctx.strokeStyle = HEROES[p.hero].color;
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-16, 0); ctx.lineTo(-7, 0);
      ctx.moveTo(7, 0); ctx.lineTo(16, 0);
      ctx.moveTo(0, -16); ctx.lineTo(0, -7);
      ctx.moveTo(0, 7); ctx.lineTo(0, 16);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawPylon(pyl) {
    const ratio = pyl.hp / pyl.maxHp;
    ctx.save();
    ctx.translate(pyl.x, pyl.y);
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.beginPath();
    ctx.ellipse(4, 10, pyl.r + 3, pyl.r * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();

    // Octagonal stone pillar
    ctx.fillStyle = ratio > 0.5 ? '#2f3f39' : ratio > 0.25 ? '#3d3932' : '#4a2e2c';
    ctx.strokeStyle = ratio > 0.5 ? '#4ade80' : '#facc15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const px = Math.cos(a) * pyl.r;
      const py = Math.sin(a) * pyl.r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing rune cap
    ctx.fillStyle = ratio > 0.5 ? 'rgba(74, 222, 128, 0.55)' : 'rgba(250, 204, 21, 0.6)';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawMandala(x, y, r, rot, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeRect(-r * 0.59, -r * 0.59, r * 1.18, r * 1.18);
    ctx.rotate(Math.PI / 4);
    ctx.strokeRect(-r * 0.59, -r * 0.59, r * 1.18, r * 1.18);
    ctx.restore();
  }

  function drawDoom(x, y, phase, isClone, flash, stunTimer) {
    ctx.save();
    ctx.translate(x, y);

    // Swirling arcane hex sigil under Doom
    ctx.save();
    ctx.rotate(globalTime * (phase === 3 ? 1.8 : 0.9));
    ctx.strokeStyle = isClone ? 'rgba(74, 222, 128, 0.25)' : 'rgba(74, 222, 128, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const px = Math.cos(a) * 44;
      const py = Math.sin(a) * 44;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    // Billowing emerald Latverian cape
    const sway = Math.sin(globalTime * 4.5) * 6;
    ctx.fillStyle = flash ? '#ffffff' : (isClone ? '#14532d' : '#0b5d34');
    ctx.beginPath();
    ctx.moveTo(-24, -4);
    ctx.quadraticCurveTo(-34, 22, -26 + sway, 38);
    ctx.lineTo(0, 32 + Math.cos(globalTime * 5) * 3);
    ctx.lineTo(26 + sway, 38);
    ctx.quadraticCurveTo(34, 22, 24, -4);
    ctx.closePath();
    ctx.fill();

    // Armored steel shoulders & tunic
    ctx.fillStyle = flash ? '#fef08a' : '#94a3b8';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-24, -15, 48, 28, 10);
    ctx.fill();
    ctx.stroke();

    // Gold clasp medallions
    ctx.fillStyle = '#eab308';
    ctx.beginPath(); ctx.arc(-13, -6, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(13, -6, 4.5, 0, Math.PI * 2); ctx.fill();

    // Green Hood
    ctx.fillStyle = flash ? '#ffffff' : '#15803d';
    ctx.beginPath();
    ctx.arc(0, -10, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#052e16';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Iconic Iron Mask
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.roundRect(-11, -18, 22, 18, 6);
    ctx.fill();
    // Glowing emerald eyes
    ctx.shadowColor = '#4ade80';
    ctx.shadowBlur = 10;
    ctx.fillStyle = isClone ? '#86efac' : (phase === 3 ? '#fef08a' : '#4ade80');
    ctx.fillRect(-7, -12, 5, 3);
    ctx.fillRect(2, -12, 5, 3);
    ctx.shadowBlur = 0;

    // Stun indicator stars
    if (stunTimer > 0) {
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, -34, 24, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Subtle real/decoy tag in phase 3
    if (isClone) {
      ctx.font = 'bold 10px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#86efac';
      ctx.fillText('HOLO?', 0, -40);
    }

    ctx.restore();
  }

  function drawHero(heroId, x, y, aimAngle, recoil, guardActive) {
    const spec = HEROES[heroId];
    ctx.save();
    ctx.translate(x, y);

    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 12, 17, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Aegis Guard directional reflective barrier (Captain America)
    if (guardActive) {
      ctx.save();
      ctx.rotate(aimAngle);
      ctx.strokeStyle = '#93c5fd';
      ctx.shadowColor = '#3b82f6';
      ctx.shadowBlur = 16;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, 48, -1.25, 1.25);
      ctx.stroke();
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 48, -1.15, 1.15);
      ctx.stroke();
      ctx.restore();
    }

    ctx.rotate(aimAngle);
    ctx.translate(-recoil, 0);

    // Flowing Cape for Thor & Strange
    if (heroId === 'thor' || heroId === 'strange') {
      const flutter = Math.sin(globalTime * 11) * 4;
      ctx.fillStyle = heroId === 'thor' ? '#b91c1c' : '#c2410c';
      ctx.beginPath();
      ctx.moveTo(-6, -12);
      ctx.lineTo(-26, -10 + flutter);
      ctx.lineTo(-28, 10 + flutter);
      ctx.lineTo(-6, 12);
      ctx.closePath();
      ctx.fill();
    }

    // Body / Armor silhouette
    ctx.fillStyle = spec.secondary;
    ctx.strokeStyle = '#0b110e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Shoulder accents & Hero-specific gear
    if (heroId === 'ironman') {
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath(); ctx.arc(2, 0, 10, 0, Math.PI * 2); ctx.fill();
      ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 10;
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath(); ctx.arc(6, 0, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      // Repulsor gauntlets
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(8, -12, 10, 5);
      ctx.fillRect(8, 7, 10, 5);
    } else if (heroId === 'cap') {
      ctx.fillStyle = '#2563eb';
      ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
      // Held shield rim
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.arc(12, 8, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.arc(12, 8, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2563eb';
      ctx.beginPath(); ctx.arc(12, 8, 3, 0, Math.PI * 2); ctx.fill();
    } else if (heroId === 'thor') {
      ctx.fillStyle = '#334155';
      ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
      // Stormbreaker axe glow
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(8, -3, 14, 6);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(18, -9, 6, 18);
    } else if (heroId === 'strange') {
      ctx.fillStyle = '#1e3a8a';
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
      // Golden Eye of Agamotto
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(6, 0, 4.2, 0, Math.PI * 2); ctx.fill();
      // Front mini eldritch disc
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(17, 0, 7, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.restore();
  }

  function drawBot(bot) {
    ctx.save();
    ctx.translate(bot.x, bot.y);
    ctx.fillStyle = bot.flash > 0 ? '#ffffff' : '#1e293b';
    ctx.strokeStyle = bot.color;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, bot.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing eye visor
    ctx.fillStyle = bot.color;
    ctx.fillRect(-bot.r * 0.45, -3, bot.r * 0.9, 5);

    // Label badge
    ctx.font = 'bold 9px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(bot.label, 0, -bot.r - 5);

    // Tiny HP bar when damaged
    if (bot.hp < bot.maxHp) {
      const bw = 26;
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(-bw / 2, bot.r + 4, bw, 4);
      ctx.fillStyle = bot.color;
      ctx.fillRect(-bw / 2, bot.r + 4, bw * clamp(bot.hp / bot.maxHp, 0, 1), 4);
    }
    ctx.restore();
  }

  // Main Animation Loop
  function loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
    lastFrame = now;
    globalTime += dt;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // ======================== INPUT LISTENERS ========================
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    keys.add(e.code);

    if (mode === 'playing') {
      if (e.code === 'Digit1') switchHero('ironman');
      else if (e.code === 'Digit2') switchHero('cap');
      else if (e.code === 'Digit3') switchHero('thor');
      else if (e.code === 'Digit4') switchHero('strange');
      else if (e.code === 'KeyQ') triggerAbility();
      else if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') triggerDash();
      else if (e.code === 'KeyE' || e.code === 'Enter') triggerAssemble();
      else if (e.code === 'KeyF') toggleAutoFire();
      else if (e.code === 'KeyM') toggleMute();
      else if (e.code === 'KeyP' || e.code === 'Escape') togglePause();
    } else if (mode === 'paused') {
      if (e.code === 'KeyP' || e.code === 'Escape') togglePause();
    } else if (mode === 'victory' || mode === 'defeat') {
      if (e.code === 'KeyR' || e.code === 'Enter') startGame();
    }
  });

  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
  });

  canvas.addEventListener('pointermove', (e) => {
    const pt = screenToWorld(e.clientX, e.clientY);
    mouse.x = pt.x;
    mouse.y = pt.y;
    mouse.active = e.pointerType === 'mouse';
  });

  canvas.addEventListener('pointerdown', (e) => {
    sfx.ensure();
    if (e.button === 2) {
      triggerAbility();
      return;
    }
    const pt = screenToWorld(e.clientX, e.clientY);
    mouse.x = pt.x;
    mouse.y = pt.y;
    mouse.down = true;
    mouse.active = e.pointerType === 'mouse';
  });

  window.addEventListener('pointerup', () => {
    mouse.down = false;
  });

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  // Touch Virtual Joystick
  touchStick.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const t = e.changedTouches[0];
    touchVec.active = true;
    touchVec.id = t.identifier;
    updateTouchStick(t);
  }, { passive: false });

  touchStick.addEventListener('touchmove', (e) => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === touchVec.id) updateTouchStick(t);
    }
  }, { passive: false });

  const endTouch = () => {
    touchVec.active = false;
    touchVec.x = 0;
    touchVec.y = 0;
    touchThumb.style.transform = 'translate(-50%, -50%)';
  };
  touchStick.addEventListener('touchend', endTouch);
  touchStick.addEventListener('touchcancel', endTouch);

  function updateTouchStick(touch) {
    const rect = touchStick.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    let dx = touch.clientX - cx;
    let dy = touch.clientY - cy;
    const len = Math.hypot(dx, dy);
    if (len > maxR) {
      dx = (dx / len) * maxR;
      dy = (dy / len) * maxR;
    }
    touchVec.x = dx / maxR;
    touchVec.y = dy / maxR;
    touchThumb.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
  }

  function toggleAutoFire() {
    autoFire = !autoFire;
    btnAutoFire.classList.toggle('active', autoFire);
    btnAutoFire.textContent = autoFire ? 'AUTO' : 'MAN';
  }

  function toggleMute() {
    const muted = sfx.toggleMute();
    btnMute.textContent = muted ? 'OFF' : 'SFX';
    btnMute.classList.toggle('active', !muted);
  }

  // UI Button Bindings
  document.getElementById('btnPlay').addEventListener('click', startGame);
  document.getElementById('btnPlayAgain').addEventListener('click', startGame);
  document.getElementById('btnPlayFromModal').addEventListener('click', startGame);
  document.getElementById('btnResume').addEventListener('click', togglePause);
  document.getElementById('btnRestartPause').addEventListener('click', startGame);
  document.getElementById('btnPause').addEventListener('click', togglePause);
  document.getElementById('btnMute').addEventListener('click', toggleMute);
  document.getElementById('btnAutoFire').addEventListener('click', toggleAutoFire);
  document.getElementById('btnAbility').addEventListener('click', triggerAbility);
  document.getElementById('btnDash').addEventListener('click', triggerDash);
  document.getElementById('btnAssemble').addEventListener('click', triggerAssemble);

  document.getElementById('btnHowTo').addEventListener('click', () => openMapping('title'));
  document.getElementById('btnPauseMapping').addEventListener('click', () => {
    pauseScreen.classList.add('hidden');
    openMapping('paused');
  });
  document.getElementById('btnEndMapping').addEventListener('click', () => openMapping('end'));
  document.getElementById('btnCloseMapping').addEventListener('click', closeMapping);

  document.querySelectorAll('.diff-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      difficultyKey = pill.dataset.diff;
      document.querySelectorAll('.diff-pill').forEach((p) => p.classList.toggle('active', p === pill));
    });
  });

  document.querySelectorAll('.hero-card').forEach((card) => {
    card.addEventListener('click', () => switchHero(card.dataset.hero));
  });

  btnMute.classList.add('active');
  requestAnimationFrame(loop);
})();
