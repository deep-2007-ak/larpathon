/* ============================================================
   THOR VS DOOM — Core Game Engine
   Brawlhalla-meets-Wolf-Among-Us Comic Arena Fighter
   ============================================================ */

(() => {
  const W = 1280;
  const H = 720;
  const GROUND_Y = 626;
  const LEFT_WALL = 72;
  const RIGHT_WALL = W - 72;

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  // UI refs
  const hud = document.getElementById('hud');
  const hudKeys = document.getElementById('hud-keys');
  const menuScreen = document.getElementById('menu-screen');
  const pauseScreen = document.getElementById('pause-screen');
  const settingsScreen = document.getElementById('settings-screen');
  const endScreen = document.getElementById('end-screen');
  const endStamp = document.getElementById('end-stamp');
  const skipBtn = document.getElementById('btn-skip-cutscene');

  const thorHpFill = document.getElementById('thor-hp-fill');
  const thorHpTrail = document.getElementById('thor-hp-trail');
  const powerFill = document.getElementById('power-fill');
  const doomHpFill = document.getElementById('doom-hp-fill');
  const doomHpTrail = document.getElementById('doom-hp-trail');
  const doomShieldShell = document.getElementById('doom-shield-shell');
  const doomShieldFill = document.getElementById('doom-shield-fill');
  const arenaBadge = document.getElementById('arena-badge');

  const hintMove = document.getElementById('hint-move');
  const hintQuick = document.getElementById('hint-quick');
  const hintPower = document.getElementById('hint-power');

  // Render comic-inked HUD portraits
  renderPortraits(
    document.getElementById('portrait-thor'),
    document.getElementById('portrait-doom')
  );

  // ============================================================
  // HIGH-RES ARENAS (3 random historical gladiator arenas)
  // ============================================================
  const ARENAS = [
    {
      id: 'colosseum',
      name: 'COLOSSEUM',
      src: 'assets/arena_colosseum.jpg',
      rim: '#ffbe55',
      ember: '#ffaa33',
      platformFill: '#c9a679',
      platformEdge: '#5b4024',
      ambient: 'embers',
    },
    {
      id: 'asgard',
      name: 'ASGARD',
      src: 'assets/arena_asgard.jpg',
      rim: '#5cf2ff',
      ember: '#4ee6ff',
      platformFill: '#4d6078',
      platformEdge: '#d9b44a',
      ambient: 'aurora',
    },
    {
      id: 'latveria',
      name: 'LATVERIA',
      src: 'assets/arena_latveria.jpg',
      rim: '#3ef08a',
      ember: '#2ee87c',
      platformFill: '#3b4a46',
      platformEdge: '#1c7c48',
      ambient: 'storm',
    },
  ];

  const images = {};
  ARENAS.forEach((a) => {
    const im = new Image();
    im.src = a.src;
    images[a.id] = im;
  });
  const throneImg = new Image();
  throneImg.src = 'assets/cutscene_throne_bg.jpg';

  // Subtle historical side platforms (Brawlhalla style elevation)
  const PLATFORMS = [
    { x: 140, y: 432, w: 205, h: 14 },
    { x: 935, y: 432, w: 205, h: 14 },
  ];

  // ============================================================
  // CROWD CHANTING COMIC CLOUDS (Visual only — no sound!)
  // ============================================================
  const CROWD_QUOTES = [
    'KILL THE MALWARE,\nF**K THE HACKER!',
    'THOR! THOR! THOR!',
    'NO WIFI FOR DOOM!',
    'DELETE HIS SYSTEM32!',
    'UNPLUG HIS ROUTER!',
    'SMASH THE TROJAN!',
    'PASSWORD: 123456!',
    'FIREWALL?\nHAMMERWALL!',
    'REPORT DOOM\nFOR HACKING!',
    'CTRL + ALT + SMITE!',
    'DROP HIS PING, THOR!',
    'F**K PHISHING!\nBRING THUNDER!',
    '404: DOOM HONOR\nNOT FOUND!',
    'SUDO RM -RF DOOM!',
    'PATCH THAT BUG!',
    'BLUE SCREEN DOOM!',
  ];
  let quoteCursor = 0;

  // ============================================================
  // DIFFICULTY SETTINGS
  // ============================================================
  const DIFFICULTIES = {
    rookie: { doomHp: 760, doomSpeed: 185, fireRate: 2.35, projSpeed: 400, doomDmg: 10, shieldChance: 0.14, villainGap: 20, heroGap: 11.5 },
    hero:   { doomHp: 1080, doomSpeed: 245, fireRate: 1.75, projSpeed: 500, doomDmg: 14, shieldChance: 0.25, villainGap: 15, heroGap: 13.5 },
    god:    { doomHp: 1460, doomSpeed: 315, fireRate: 1.25, projSpeed: 620, doomDmg: 18, shieldChance: 0.36, villainGap: 11, heroGap: 16.5 },
  };
  let difficulty = localStorage.getItem('thor_doom_diff') || 'hero';
  if (!DIFFICULTIES[difficulty]) difficulty = 'hero';

  // ============================================================
  // REBINDABLE CONTROLS
  // ============================================================
  const DEFAULT_BINDS = {
    up: 'KeyW',
    left: 'KeyA',
    down: 'KeyS',
    right: 'KeyD',
    power: 'Space',
    quick: 'ShiftLeft',
  };
  let binds = loadBinds();

  function loadBinds() {
    try {
      const raw = localStorage.getItem('thor_doom_binds');
      if (raw) {
        const parsed = JSON.parse(raw);
        return { ...DEFAULT_BINDS, ...parsed };
      }
    } catch (_) {}
    return { ...DEFAULT_BINDS };
  }

  function saveBinds() {
    try {
      localStorage.setItem('thor_doom_binds', JSON.stringify(binds));
    } catch (_) {}
  }

  function formatKey(code) {
    if (!code) return '?';
    if (code === 'Space') return 'SPACE';
    if (code === 'ShiftLeft') return 'L-SHIFT';
    if (code === 'ShiftRight') return 'R-SHIFT';
    if (code === 'ControlLeft') return 'L-CTRL';
    if (code === 'ControlRight') return 'R-CTRL';
    if (code === 'AltLeft') return 'L-ALT';
    if (code === 'AltRight') return 'R-ALT';
    if (code.startsWith('Key')) return code.slice(3);
    if (code.startsWith('Digit')) return code.slice(5);
    if (code.startsWith('Arrow')) return code.slice(5).toUpperCase();
    return code.toUpperCase();
  }

  function refreshBindUI() {
    document.querySelectorAll('.bind-btn').forEach((btn) => {
      const act = btn.dataset.action;
      btn.textContent = formatKey(binds[act]);
    });
    const m = [binds.up, binds.left, binds.down, binds.right].map((c) => formatKey(c)).join('');
    hintMove.textContent = m === 'WASD' ? 'WASD' : `${formatKey(binds.up)}/${formatKey(binds.left)}/${formatKey(binds.down)}/${formatKey(binds.right)}`;
    hintQuick.textContent = formatKey(binds.quick);
    hintPower.textContent = formatKey(binds.power);
  }

  // Input state
  const keysDown = new Set();
  const keysPressed = new Set();
  let listeningAction = null;

  window.addEventListener('keydown', (e) => {
    if (listeningAction) {
      e.preventDefault();
      binds[listeningAction] = e.code;
      saveBinds();
      document.querySelectorAll('.bind-btn').forEach((b) => b.classList.remove('listening'));
      listeningAction = null;
      refreshBindUI();
      SoundFX.quickHit();
      return;
    }

    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }

    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (!settingsScreen.classList.contains('hidden')) {
        closeSettings();
        return;
      }
      if (state === 'playing') togglePause(true);
      else if (state === 'paused') togglePause(false);
      return;
    }

    if (state === 'cutscene' && (e.code === 'Space' || e.code === 'Enter')) {
      Cutscene.advance();
      return;
    }

    if (!keysDown.has(e.code)) keysPressed.add(e.code);
    keysDown.add(e.code);
  });

  window.addEventListener('keyup', (e) => {
    keysDown.delete(e.code);
  });

  canvas.addEventListener('mousedown', () => {
    if (state === 'cutscene') Cutscene.advance();
  });

  // ============================================================
  // GAME STATE
  // ============================================================
  let state = 'menu'; // 'menu' | 'cutscene' | 'playing' | 'paused' | 'victory' | 'defeat'
  let settingsReturnTo = 'menu';
  let currentArena = ARENAS[Math.floor(Math.random() * ARENAS.length)];
  let globalTime = 0;
  let shakeMag = 0;
  let hitstop = 0;
  let skyFlash = 0;

  let thor = null;
  let doom = null;
  let projectiles = [];
  let hazards = [];
  let storms = []; // Lingering time-based lightning pillars from Thor Power Attack!
  let particles = [];
  let floatingWords = [];
  let crowdClouds = [];
  let ambients = [];
  let cameos = [];

  let crowdTimer = 2.0;
  let heroCameoTimer = 8.0;
  let villainCameoTimer = 11.0;

  function initAmbients() {
    ambients = [];
    for (let i = 0; i < 36; i++) {
      ambients.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 1.5 + Math.random() * 3.5,
        vy: -22 - Math.random() * 44,
        vx: (Math.random() - 0.5) * 24,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }
  initAmbients();

  function pickRandomArena(avoidId) {
    const pool = ARENAS.filter((a) => a.id !== avoidId);
    currentArena = pool[Math.floor(Math.random() * pool.length)];
    arenaBadge.textContent = currentArena.name;
  }

  function resetMatchEntities() {
    const cfg = DIFFICULTIES[difficulty];
    thor = {
      x: 310, y: GROUND_Y, vx: 0, vy: 0, facing: 1,
      hp: 100, maxHp: 100,
      onGround: true, jumpsLeft: 2, coyote: 0, dropThrough: 0,
      dodgeTimer: 0, dodgeCd: 0, hurtFlash: 0, invuln: 0,
      attackState: 'idle', // 'idle' | 'quick' | 'powerCharge' | 'powerRelease'
      quickTimer: 0, quickActiveTime: 0, quickCombo: 0, quickSwingPhase: 0, quickTickCd: 0,
      powerCharge: 0, powerChargeSec: 0, powerReleaseTimer: 0,
      scaleX: 1, scaleY: 1,
    };

    doom = {
      x: 960, y: GROUND_Y, vx: 0, vy: 0, facing: -1,
      hp: cfg.doomHp, maxHp: cfg.doomHp,
      shield: 0, maxShield: 160,
      aiTimer: 1.1, moveDir: -1, state: 'stalk', stateTimer: 0,
      casting: false, castGlow: 0, hurtFlash: 0, stunTimer: 0, slowTimer: 0,
      targetX: 960, floatY: 0,
    };

    projectiles = [];
    hazards = [];
    storms = [];
    particles = [];
    floatingWords = [];
    crowdClouds = [];
    cameos = [];
    shakeMag = 0;
    hitstop = 0;
    skyFlash = 0;
    crowdTimer = 1.6;
    heroCameoTimer = cfg.heroGap * 0.6;
    villainCameoTimer = cfg.villainGap * 0.72;
    quoteCursor = Math.floor(Math.random() * CROWD_QUOTES.length);

    thorHpFill.style.width = '100%';
    thorHpTrail.style.width = '100%';
    doomHpFill.style.width = '100%';
    doomHpTrail.style.width = '100%';
    powerFill.style.width = '0%';
    doomShieldShell.classList.add('hidden');
  }

  function showOnlyOverlay(el) {
    menuScreen.classList.add('hidden');
    pauseScreen.classList.add('hidden');
    settingsScreen.classList.add('hidden');
    endScreen.classList.add('hidden');
    skipBtn.classList.add('hidden');
    if (el) el.classList.remove('hidden');
  }

  function beginArenaFight() {
    pickRandomArena(currentArena ? currentArena.id : null);
    resetMatchEntities();
    state = 'playing';
    showOnlyOverlay(null);
    hud.classList.remove('hidden');
    hudKeys.classList.remove('hidden');
    SoundFX.thunderSlam(0.75);
    // Immediate hype crowd cloud!
    spawnCrowdCloud(true);
  }

  function startFromMenu() {
    SoundFX.ensure();
    if (!Cutscene.hasSeen()) {
      state = 'cutscene';
      hud.classList.add('hidden');
      hudKeys.classList.add('hidden');
      showOnlyOverlay(null);
      skipBtn.classList.remove('hidden');
      Cutscene.start(() => beginArenaFight());
    } else {
      beginArenaFight();
    }
  }

  function togglePause(pause) {
    if (pause) {
      state = 'paused';
      SoundFX.stopCharge();
      showOnlyOverlay(pauseScreen);
    } else {
      state = 'playing';
      showOnlyOverlay(null);
    }
  }

  function openSettings(fromState) {
    settingsReturnTo = fromState;
    refreshBindUI();
    document.getElementById('btn-sfx-toggle').textContent = SoundFX.isEnabled() ? 'ON' : 'OFF';
    showOnlyOverlay(settingsScreen);
  }

  function closeSettings() {
    listeningAction = null;
    document.querySelectorAll('.bind-btn').forEach((b) => b.classList.remove('listening'));
    if (settingsReturnTo === 'paused') {
      showOnlyOverlay(pauseScreen);
    } else {
      showOnlyOverlay(menuScreen);
    }
  }

  function triggerEnd(win) {
    if (state === 'victory' || state === 'defeat') return;
    SoundFX.stopCharge();
    state = win ? 'victory' : 'defeat';
    hudKeys.classList.add('hidden');
    endStamp.textContent = win ? 'VICTORY!' : 'DEFEATED';
    endStamp.classList.toggle('lose', !win);
    showOnlyOverlay(endScreen);
    if (win) SoundFX.victory();
    else SoundFX.defeat();
  }

  // ============================================================
  // WIRE UI EVENTS
  // ============================================================
  document.querySelectorAll('.diff-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.diff === difficulty);
    btn.addEventListener('click', () => {
      difficulty = btn.dataset.diff;
      localStorage.setItem('thor_doom_diff', difficulty);
      document.querySelectorAll('.diff-btn').forEach((b) => b.classList.toggle('active', b === btn));
      SoundFX.quickHit();
    });
  });

  document.getElementById('btn-play').addEventListener('click', startFromMenu);
  document.getElementById('btn-skip-cutscene').addEventListener('click', () => Cutscene.skip());
  document.getElementById('btn-pause').addEventListener('click', () => {
    if (state === 'playing') togglePause(true);
    else if (state === 'paused') togglePause(false);
  });
  document.getElementById('btn-resume').addEventListener('click', () => togglePause(false));
  document.getElementById('btn-restart').addEventListener('click', () => beginArenaFight());
  document.getElementById('btn-retry').addEventListener('click', () => beginArenaFight());
  document.getElementById('btn-pause-menu').addEventListener('click', () => {
    state = 'menu';
    hud.classList.add('hidden');
    hudKeys.classList.add('hidden');
    pickRandomArena(currentArena.id);
    showOnlyOverlay(menuScreen);
  });
  document.getElementById('btn-end-menu').addEventListener('click', () => {
    state = 'menu';
    hud.classList.add('hidden');
    hudKeys.classList.add('hidden');
    pickRandomArena(currentArena.id);
    showOnlyOverlay(menuScreen);
  });

  document.getElementById('btn-menu-settings').addEventListener('click', () => openSettings('menu'));
  document.getElementById('btn-pause-settings').addEventListener('click', () => openSettings('paused'));
  document.getElementById('btn-settings-close').addEventListener('click', closeSettings);
  document.getElementById('btn-reset-binds').addEventListener('click', () => {
    binds = { ...DEFAULT_BINDS };
    saveBinds();
    refreshBindUI();
    SoundFX.quickHit();
  });
  document.getElementById('btn-sfx-toggle').addEventListener('click', (e) => {
    const on = SoundFX.toggle();
    e.target.textContent = on ? 'ON' : 'OFF';
    if (on) SoundFX.quickHit();
  });

  document.querySelectorAll('.bind-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.bind-btn').forEach((b) => b.classList.remove('listening'));
      listeningAction = btn.dataset.action;
      btn.classList.add('listening');
      btn.textContent = '...';
    });
  });

  refreshBindUI();

  // ============================================================
  // VFX HELPERS
  // ============================================================
  function spawnBurst(x, y, color, count = 14, speed = 280) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.35 + Math.random() * 0.75) * speed;
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 40,
        r: 3 + Math.random() * 5,
        color,
        life: 0.25 + Math.random() * 0.35,
        maxLife: 0.6,
        gravity: 420,
      });
    }
  }

  function spawnWord(x, y, word, color = '#ffe359') {
    floatingWords.push({
      x: Math.max(120, Math.min(W - 120, x)),
      y: Math.max(110, y),
      word,
      color,
      rot: (Math.random() - 0.5) * 0.34,
      life: 0.65,
      maxLife: 0.65,
      scale: 0.4,
    });
  }

  function spawnCrowdCloud(forceFunny = false) {
    let text;
    if (forceFunny) {
      text = CROWD_QUOTES[0]; // Make sure the signature crowd chant appears quickly!
    } else {
      quoteCursor = (quoteCursor + 1 + Math.floor(Math.random() * 2)) % CROWD_QUOTES.length;
      text = CROWD_QUOTES[quoteCursor];
    }
    const leftSide = Math.random() < 0.5;
    const x = leftSide ? (150 + Math.random() * 250) : (880 + Math.random() * 250);
    const y = 210 + Math.random() * 145;
    const palettes = ['#fbf4e1', '#fff2b8', '#dffbff', '#ffe4ea'];
    crowdClouds.push({
      x, y, text,
      bg: palettes[Math.floor(Math.random() * palettes.length)],
      tailDir: leftSide ? -1 : 1,
      life: 3.1,
      maxLife: 3.1,
    });
  }

  // Damage Doom — handles Firewall shield + hit flash + comic juice
  function damageDoom(amount, isPower = false, hitX = doom.x, hitY = doom.y - 76) {
    if (state !== 'playing' || doom.hp <= 0) return;

    if (doom.shield > 0) {
      const mult = isPower ? 2.4 : 0.65;
      doom.shield -= amount * mult;
      spawnBurst(hitX, hitY, '#38ff94', isPower ? 18 : 6, isPower ? 320 : 160);
      if (doom.shield <= 0) {
        doom.shield = 0;
        doom.stunTimer = 1.1;
        shakeMag = Math.max(shakeMag, 14);
        hitstop = 0.08;
        SoundFX.shieldBreak();
        spawnWord(doom.x, doom.y - 165, 'FIREWALL BROKEN!', '#ffe359');
      }
      return;
    }

    doom.hp = Math.max(0, doom.hp - amount);
    doom.hurtFlash = 0.09;
    if (doom.hp <= 0) {
      spawnBurst(doom.x, doom.y - 80, '#4bff95', 45, 420);
      spawnBurst(doom.x, doom.y - 80, '#5cf2ff', 35, 380);
      spawnWord(doom.x, doom.y - 170, 'DELETED!', '#ffe359');
      shakeMag = 22;
      hitstop = 0.14;
      setTimeout(() => triggerEnd(true), 420);
    }
  }

  function damageThor(amount) {
    if (state !== 'playing' || thor.invuln > 0 || thor.dodgeTimer > 0 || thor.hp <= 0) return;
    thor.hp = Math.max(0, thor.hp - amount);
    thor.hurtFlash = 0.16;
    thor.invuln = 0.68;
    shakeMag = Math.max(shakeMag, 11);
    hitstop = 0.045;
    SoundFX.playerHurt();
    spawnBurst(thor.x, thor.y - 70, '#ff4d4d', 16, 260);
    spawnWord(thor.x, thor.y - 145, 'OUCH!', '#ff5c5c');
    if (thor.hp <= 0) {
      SoundFX.stopCharge();
      triggerEnd(false);
    }
  }

  // ============================================================
  // CAMEO SPAWNER (Avengers & Marvel Villains!)
  // ============================================================
  const HERO_CAMEOS = [
    { id: 'ironman', quote: 'PATCHING DOOM!' },
    { id: 'cap', quote: 'LANGUAGE, DOOM!' },
    { id: 'hulk', quote: 'HULK SMASH BUGS!' },
    { id: 'sentry', quote: 'VOID.EXE STOPPED!' },
    { id: 'spidey', quote: '404! THWIP!' },
    { id: 'witch', quote: 'HEX > CODE!' },
  ];

  const VILLAIN_CAMEOS = [
    { id: 'thanos', quote: 'INEVITABLE.ZIP!' },
    { id: 'hela', quote: 'DROP TABLE THOR!' },
    { id: 'ultron', quote: 'NO STRINGS.\nONLY WIFI!' },
    { id: 'ronan', quote: 'I ACCUSE... LAG!' },
    { id: 'loki', quote: 'LAG SPIKE!' },
  ];

  function spawnHeroCameo() {
    const pick = HERO_CAMEOS[Math.floor(Math.random() * HERO_CAMEOS.length)];
    const fromLeft = Math.random() < 0.5;
    SoundFX.cameoHero();
    cameos.push({
      side: 'hero',
      id: pick.id,
      quote: pick.quote,
      x: fromLeft ? -90 : W + 90,
      y: pick.id === 'ironman' || pick.id === 'sentry' || pick.id === 'witch' ? 290 : (pick.id === 'spidey' ? 210 : GROUND_Y),
      vx: fromLeft ? 280 : -280,
      facing: fromLeft ? 1 : -1,
      life: pick.id === 'hulk' ? 3.2 : 3.9,
      elapsed: 0,
      acted: false,
      tickCd: 0,
      shield: null,
    });
  }

  function spawnVillainCameo() {
    const pick = VILLAIN_CAMEOS[Math.floor(Math.random() * VILLAIN_CAMEOS.length)];
    const fromLeft = thor.x > W / 2;
    SoundFX.cameoVillain();
    cameos.push({
      side: 'villain',
      id: pick.id,
      quote: pick.quote,
      x: fromLeft ? -90 : W + 90,
      y: pick.id === 'hela' || pick.id === 'ultron' ? 330 : GROUND_Y,
      vx: fromLeft ? 210 : -210,
      facing: fromLeft ? 1 : -1,
      life: 3.6,
      elapsed: 0,
      acted: false,
      tickCd: 0,
    });
  }

  // ============================================================
  // UPDATE LOOP
  // ============================================================
  function updatePlayer(dt) {
    const left = keysDown.has(binds.left);
    const right = keysDown.has(binds.right);
    const upPressed = keysPressed.has(binds.up);
    const downHeld = keysDown.has(binds.down);
    const downPressed = keysPressed.has(binds.down);
    const quickHeld = keysDown.has(binds.quick);
    const quickPressed = keysPressed.has(binds.quick);
    const powerHeld = keysDown.has(binds.power);
    const powerPressed = keysPressed.has(binds.power);

    thor.hurtFlash = Math.max(0, thor.hurtFlash - dt);
    thor.invuln = Math.max(0, thor.invuln - dt);
    thor.dodgeCd = Math.max(0, thor.dodgeCd - dt);
    thor.dropThrough = Math.max(0, thor.dropThrough - dt);
    thor.scaleX += (1 - thor.scaleX) * Math.min(1, dt * 14);
    thor.scaleY += (1 - thor.scaleY) * Math.min(1, dt * 14);

    // Dodge roll / fast-fall with Down (S)
    if (thor.onGround && downPressed && thor.dodgeCd <= 0 && thor.attackState !== 'powerCharge') {
      thor.dodgeTimer = 0.22;
      thor.dodgeCd = 0.65;
      thor.vx = (right ? 1 : left ? -1 : thor.facing) * 690;
      SoundFX.dodge();
      spawnBurst(thor.x, thor.y - 20, '#5cf2ff', 8, 160);
    } else if (!thor.onGround && downPressed && thor.y < GROUND_Y - 12) {
      thor.dropThrough = 0.26;
      thor.vy = Math.max(thor.vy, 540);
    }

    // Horizontal movement
    if (thor.dodgeTimer > 0) {
      thor.dodgeTimer -= dt;
    } else {
      const moveSpeed = thor.attackState === 'powerCharge' ? 190 : 415;
      let targetVx = 0;
      if (left) targetVx -= moveSpeed;
      if (right) targetVx += moveSpeed;
      const accel = thor.onGround ? 2600 : 1750;
      if (thor.vx < targetVx) thor.vx = Math.min(targetVx, thor.vx + accel * dt);
      else if (thor.vx > targetVx) thor.vx = Math.max(targetVx, thor.vx - accel * dt);
      if (targetVx !== 0 && thor.attackState !== 'powerRelease') {
        thor.facing = targetVx > 0 ? 1 : -1;
      }
    }

    // Jump (with coyote time + double jump!)
    if (thor.onGround) {
      thor.coyote = 0.11;
      thor.jumpsLeft = 2;
    } else {
      thor.coyote = Math.max(0, thor.coyote - dt);
    }

    if (upPressed && (thor.coyote > 0 || thor.jumpsLeft > 0)) {
      thor.vy = thor.coyote > 0 ? -745 : -680;
      if (thor.coyote <= 0) {
        thor.jumpsLeft = Math.max(0, thor.jumpsLeft - 1);
        spawnBurst(thor.x, thor.y - 6, '#5cf2ff', 10, 180);
      } else {
        thor.jumpsLeft = 1;
      }
      thor.onGround = false;
      thor.coyote = 0;
      thor.scaleX = 0.84;
      thor.scaleY = 1.2;
      SoundFX.jump();
    }

    // Gravity + platform collision
    const prevY = thor.y;
    const grav = downHeld && !thor.onGround ? 2650 : 1850;
    thor.vy += grav * dt;
    thor.x += thor.vx * dt;
    thor.y += thor.vy * dt;

    // Walls
    if (thor.x < LEFT_WALL) { thor.x = LEFT_WALL; thor.vx = Math.max(0, thor.vx); }
    if (thor.x > RIGHT_WALL) { thor.x = RIGHT_WALL; thor.vx = Math.min(0, thor.vx); }

    // One-way historical side platforms
    thor.onGround = false;
    if (thor.vy >= 0 && thor.dropThrough <= 0) {
      for (const p of PLATFORMS) {
        if (thor.x > p.x - 16 && thor.x < p.x + p.w + 16 && prevY <= p.y + 8 && thor.y >= p.y) {
          thor.y = p.y;
          thor.vy = 0;
          thor.onGround = true;
          break;
        }
      }
    }

    // Floor
    if (thor.y >= GROUND_Y) {
      if (thor.vy > 420) {
        thor.scaleX = 1.18;
        thor.scaleY = 0.82;
        spawnBurst(thor.x, GROUND_Y - 2, currentArena.ember, 6, 120);
      }
      thor.y = GROUND_Y;
      thor.vy = 0;
      thor.onGround = true;
    }

    // ============================================================
    // TWO ATTACKS — TIME-BASED DAMAGE!
    // ============================================================

    // 1) POWER ATTACK (SPACE): Hold to charge time -> release slam + storm pillar!
    // Both instant burst AND lingering storm duration scale directly with attack time!
    if ((powerPressed || powerHeld) && thor.attackState !== 'powerRelease') {
      if (thor.attackState !== 'powerCharge') {
        thor.attackState = 'powerCharge';
        thor.powerChargeSec = 0;
        SoundFX.startCharge();
      }
      thor.powerChargeSec = Math.min(1.6, thor.powerChargeSec + dt);
      thor.powerCharge = thor.powerChargeSec / 1.6;
      SoundFX.updateCharge(thor.powerCharge);
      if (Math.random() < 0.45) {
        spawnBurst(thor.x, thor.y - 125, '#5cf2ff', 1, 120);
      }
    } else if (thor.attackState === 'powerCharge' && !powerHeld) {
      // RELEASE POWER SLAM!
      SoundFX.stopCharge();
      const chargeTime = Math.max(0.22, thor.powerChargeSec);
      const ratio = Math.min(1, chargeTime / 1.6);
      thor.attackState = 'powerRelease';
      thor.powerReleaseTimer = 0.28 + ratio * 0.22;
      thor.powerCharge = 0;
      thor.powerChargeSec = 0;
      thor.scaleX = 1.24;
      thor.scaleY = 0.82;
      skyFlash = 0.28 + ratio * 0.35;
      shakeMag = Math.max(shakeMag, 9 + ratio * 15);
      SoundFX.thunderSlam(0.55 + ratio * 0.95);

      const impactX = Math.max(LEFT_WALL + 20, Math.min(RIGHT_WALL - 20, thor.x + thor.facing * (95 + ratio * 105)));
      const radius = 100 + ratio * 130;
      const stormDur = 0.45 + ratio * 1.45; // Longer hold = longer lightning attack time on Doom!
      const stormDps = 62 + ratio * 88;     // Time-based DPS while lightning pillar hits Doom!

      // Create lingering Thunder Pillar that drains Doom continuously for its duration
      storms.push({
        x: impactX,
        y: GROUND_Y,
        radius,
        life: stormDur,
        maxLife: stormDur,
        dps: stormDps,
        tickCd: 0,
      });

      // Immediate strike check
      if (Math.abs(doom.x - impactX) < radius + 44) {
        const instantDmg = 28 + chargeTime * 72; // Scales directly with charge time!
        damageDoom(instantDmg, true, doom.x, doom.y - 78);
        hitstop = 0.04 + ratio * 0.05;
        spawnWord(doom.x, doom.y - 175, ratio > 0.72 ? 'THOOM!' : 'KRAK!', ratio > 0.72 ? '#ffe359' : '#5cf2ff');
      } else {
        spawnWord(impactX, GROUND_Y - 190, 'BOOM!', '#5cf2ff');
      }
      spawnBurst(impactX, GROUND_Y - 14, '#6ef2ff', 18 + Math.floor(ratio * 24), 380);
    }

    if (thor.attackState === 'powerRelease') {
      thor.powerReleaseTimer -= dt;
      if (thor.powerReleaseTimer <= 0) thor.attackState = 'idle';
    }

    // 2) QUICK ATTACK (Left SHIFT): Rapid Mjolnir swing/flurry with TIME-BASED active hit damage!
    if (thor.attackState !== 'powerCharge' && thor.attackState !== 'powerRelease') {
      if (quickPressed || (quickHeld && thor.quickTimer <= 0)) {
        thor.attackState = 'quick';
        thor.quickCombo = (thor.quickCombo + 1) % 3;
        thor.quickTimer = 0.24;
        thor.quickActiveTime = 0.24;
        thor.quickTickCd = 0;
        SoundFX.quickSwing();
      }
    }

    if (thor.attackState === 'quick') {
      thor.quickTimer -= dt;
      thor.quickSwingPhase = 1 - Math.max(0, thor.quickTimer / thor.quickActiveTime);
      const reachX = thor.x + thor.facing * 92;
      const dist = Math.hypot(doom.x - reachX, (doom.y - 68) - (thor.y - 68));
      if (dist < 118) {
        // Time-based damage ticking continuously while Quick Attack connects!
        const quickDps = 112;
        damageDoom(quickDps * dt, false, doom.x, doom.y - 72);
        thor.quickTickCd -= dt;
        if (thor.quickTickCd <= 0) {
          thor.quickTickCd = 0.1;
          SoundFX.quickHit();
          spawnBurst(doom.x - thor.facing * 20, doom.y - 72, '#6ef2ff', 5, 190);
          if (Math.random() < 0.45) {
            const words = ['ZAP!', 'POW!', 'WHACK!', 'SMITE!'];
            spawnWord(doom.x, doom.y - 145, words[Math.floor(Math.random() * words.length)], '#6ef2ff');
          }
        }
      }
      if (thor.quickTimer <= 0) {
        thor.attackState = 'idle';
      }
    }

    powerFill.style.width = `${Math.round(thor.powerCharge * 100)}%`;
  }

  function updateDoom(dt) {
    const cfg = DIFFICULTIES[difficulty];
    doom.hurtFlash = Math.max(0, doom.hurtFlash - dt);
    doom.slowTimer = Math.max(0, doom.slowTimer - dt);
    doom.castGlow = Math.max(0, doom.castGlow - dt * 2.2);

    if (doom.stunTimer > 0) {
      doom.stunTimer -= dt;
      doom.casting = false;
      return;
    }

    const slowMul = doom.slowTimer > 0 ? 0.48 : 1;
    doom.facing = thor.x < doom.x ? -1 : 1;

    // Smart floaty arena spacing movement
    const dx = thor.x - doom.x;
    const preferred = 300;
    let moveDir = 0;
    if (Math.abs(dx) < 175) moveDir = dx > 0 ? -1 : 1;
    else if (Math.abs(dx) > preferred + 90) moveDir = dx > 0 ? 1 : -1;
    else moveDir = Math.sin(globalTime * 1.1) > 0 ? 1 : -1;

    doom.x += moveDir * cfg.doomSpeed * slowMul * dt;
    doom.x = Math.max(LEFT_WALL + 20, Math.min(RIGHT_WALL - 20, doom.x));

    // Boss attacks with clear comic telegraphs!
    doom.aiTimer -= dt * slowMul;
    doom.casting = doom.aiTimer < 0.35;

    if (doom.aiTimer <= 0) {
      doom.aiTimer = cfg.fireRate * (0.85 + Math.random() * 0.35);
      doom.castGlow = 1;
      const roll = Math.random();

      if (doom.shield <= 0 && roll < cfg.shieldChance && doom.hp < doom.maxHp * 0.85) {
        doom.shield = doom.maxShield;
        SoundFX.doomCast();
        spawnWord(doom.x, doom.y - 170, 'FIREWALL!', '#38ff94');
      } else if (roll < 0.62) {
        // Malware orb burst (1 or 2 skulls)
        SoundFX.doomCast();
        const shots = difficulty === 'god' ? 2 : 1;
        for (let i = 0; i < shots; i++) {
          const ang = Math.atan2((thor.y - 68) - (doom.y - 84), thor.x - doom.x) + (i - (shots - 1) / 2) * 0.16;
          projectiles.push({
            owner: 'doom',
            kind: 'malware',
            x: doom.x + doom.facing * 42,
            y: doom.y - 84,
            vx: Math.cos(ang) * cfg.projSpeed,
            vy: Math.sin(ang) * cfg.projSpeed,
            r: 18,
            dmg: cfg.doomDmg,
            life: 3.5,
          });
        }
      } else {
        // Telegraphed Firewall Pillar erupting from floor under Thor!
        SoundFX.doomCast();
        const count = difficulty === 'god' ? 2 : 1;
        for (let i = 0; i < count; i++) {
          const hx = Math.max(LEFT_WALL + 30, Math.min(RIGHT_WALL - 30, thor.x + i * (Math.random() < 0.5 ? -150 : 150)));
          hazards.push({
            x: hx,
            w: 68,
            warn: 0.72,
            active: 0.55,
            dmg: cfg.doomDmg + 4,
            hitPlayer: false,
          });
        }
      }
    }
  }

  function updateCameos(dt) {
    const cfg = DIFFICULTIES[difficulty];
    heroCameoTimer -= dt;
    if (heroCameoTimer <= 0) {
      heroCameoTimer = cfg.heroGap * (0.85 + Math.random() * 0.35);
      spawnHeroCameo();
    }
    villainCameoTimer -= dt;
    if (villainCameoTimer <= 0) {
      villainCameoTimer = cfg.villainGap * (0.85 + Math.random() * 0.35);
      spawnVillainCameo();
    }

    for (let i = cameos.length - 1; i >= 0; i--) {
      const c = cameos[i];
      c.elapsed += dt;
      c.life -= dt;
      c.tickCd -= dt;

      if (c.side === 'hero') {
        if (c.id === 'ironman') {
          c.x += c.vx * dt;
          if (c.elapsed > 0.6 && c.elapsed < 2.4 && c.tickCd <= 0) {
            c.tickCd = 0.22;
            damageDoom(14, false, doom.x, doom.y - 78);
            SoundFX.zapTick();
            spawnBurst(doom.x, doom.y - 78, '#6ef2ff', 5, 220);
          }
        } else if (c.id === 'cap') {
          if (c.elapsed < 0.8) c.x += c.vx * 0.7 * dt;
          if (!c.acted && c.elapsed >= 0.75) {
            c.acted = true;
            SoundFX.metalClang();
            projectiles.push({
              owner: 'hero',
              kind: 'shield',
              x: c.x + c.facing * 40,
              y: c.y - 72,
              vx: (doom.x > c.x ? 1 : -1) * 760,
              vy: 0,
              r: 24,
              dmg: 52,
              life: 2.2,
              rot: 0,
              hit: false,
            });
          }
        } else if (c.id === 'hulk') {
          const tx = Math.max(LEFT_WALL + 80, Math.min(RIGHT_WALL - 80, doom.x - c.facing * 85));
          c.x += (tx - c.x) * Math.min(1, dt * 4.5);
          if (!c.acted && c.elapsed > 0.95) {
            c.acted = true;
            shakeMag = Math.max(shakeMag, 16);
            SoundFX.thunderSlam(0.9);
            spawnBurst(c.x, GROUND_Y - 12, '#73de4b', 22, 340);
            spawnWord(c.x, GROUND_Y - 210, 'SMASH!', '#73de4b');
            if (Math.abs(doom.x - c.x) < 280) {
              damageDoom(68, true, doom.x, doom.y - 70);
              doom.stunTimer = Math.max(doom.stunTimer, 0.95);
            }
          }
        } else if (c.id === 'sentry') {
          c.x += c.vx * 1.9 * dt;
          if (!c.acted && Math.abs(c.x - doom.x) < 110) {
            c.acted = true;
            SoundFX.thunderSlam(0.8);
            damageDoom(72, true, doom.x, doom.y - 80);
            spawnWord(doom.x, doom.y - 165, 'SOLAR!', '#ffd026');
            spawnBurst(doom.x, doom.y - 80, '#ffd026', 24, 380);
          }
        } else if (c.id === 'spidey') {
          c.x += c.vx * 1.15 * dt;
          if (!c.acted && c.elapsed > 0.9) {
            c.acted = true;
            doom.slowTimer = 3.2;
            damageDoom(24, false, doom.x, doom.y - 75);
            spawnWord(doom.x, doom.y - 165, 'WEBBED!', '#ffffff');
            SoundFX.quickHit();
          }
        } else if (c.id === 'witch') {
          c.x += c.vx * 0.55 * dt;
          if (c.elapsed > 0.8 && c.elapsed < 2.6 && c.tickCd <= 0) {
            c.tickCd = 0.35;
            damageDoom(22, false, doom.x, doom.y - 82);
            spawnBurst(doom.x, doom.y - 82, '#ff3377', 9, 240);
            SoundFX.zapTick();
          }
        }
      } else {
        // Villain cameos harassing Thor!
        c.x += c.vx * (c.id === 'ultron' ? 1.0 : 0.7) * dt;
        if (c.id === 'thanos' && !c.acted && c.elapsed > 1.0) {
          c.acted = true;
          SoundFX.snap();
          spawnWord(c.x, c.y - 180, 'SNAP!', '#ffd60a');
          hazards.push({
            x: thor.x,
            w: 92,
            warn: 0.95,
            active: 0.45,
            dmg: 14,
            hitPlayer: false,
            color: '#c06bff',
          });
        } else if (c.id === 'hela' && !c.acted && c.elapsed > 0.9) {
          c.acted = true;
          SoundFX.doomCast();
          const dir = thor.x > c.x ? 1 : -1;
          projectiles.push({
            owner: 'doom', kind: 'sword',
            x: c.x + dir * 32, y: c.y - 70,
            vx: dir * 560, vy: 0, r: 16, dmg: 12, life: 3,
          });
        } else if (c.id === 'ultron' && !c.acted && c.elapsed > 0.95) {
          c.acted = true;
          SoundFX.zapTick();
          const ang = Math.atan2((thor.y - 68) - (c.y - 80), thor.x - c.x);
          projectiles.push({
            owner: 'doom', kind: 'laser',
            x: c.x, y: c.y - 80,
            vx: Math.cos(ang) * 580, vy: Math.sin(ang) * 580, r: 14, dmg: 11, life: 3,
          });
        } else if (c.id === 'ronan' && !c.acted && c.elapsed > 1.0) {
          c.acted = true;
          SoundFX.thunderSlam(0.6);
          hazards.push({
            x: Math.max(LEFT_WALL + 40, Math.min(RIGHT_WALL - 40, c.x + c.facing * 120)),
            w: 110, warn: 0.85, active: 0.4, dmg: 12, hitPlayer: false, color: '#b94cff',
          });
        } else if (c.id === 'loki' && !c.acted && c.elapsed > 0.9) {
          c.acted = true;
          spawnWord(c.x, c.y - 165, 'PING 999!', '#3ef08a');
          hazards.push({
            x: thor.x, w: 66, warn: 0.9, active: 0.45, dmg: 9, hitPlayer: false, color: '#3ef08a',
          });
        }
      }

      if (c.life <= 0) cameos.splice(i, 1);
    }
  }

  function updateWorld(dt) {
    // Lingering Lightning Storms (time-based damage from Thor Power Attack!)
    for (let i = storms.length - 1; i >= 0; i--) {
      const s = storms[i];
      s.life -= dt;
      s.tickCd -= dt;
      if (Math.abs(doom.x - s.x) < s.radius + 36) {
        damageDoom(s.dps * dt, true, doom.x, doom.y - 82);
        if (s.tickCd <= 0) {
          s.tickCd = 0.12;
          SoundFX.zapTick();
          spawnBurst(doom.x, doom.y - 74, '#6ef2ff', 4, 210);
        }
      }
      if (s.life <= 0) storms.splice(i, 1);
    }

    // Projectiles
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.kind === 'shield') p.rot += 18 * dt;

      if (p.owner === 'doom') {
        if (Math.hypot(p.x - thor.x, p.y - (thor.y - 68)) < p.r + 30) {
          damageThor(p.dmg);
          projectiles.splice(i, 1);
          continue;
        }
      } else if (p.owner === 'hero') {
        if (!p.hit && Math.hypot(p.x - doom.x, p.y - (doom.y - 78)) < p.r + 44) {
          p.hit = true;
          p.vx *= -0.85;
          damageDoom(p.dmg, true, doom.x, doom.y - 78);
          SoundFX.metalClang();
          spawnWord(doom.x, doom.y - 165, 'CLANG!', '#ffe359');
          spawnBurst(doom.x, doom.y - 78, '#ffffff', 16, 300);
        }
      }

      if (p.life <= 0 || p.x < -80 || p.x > W + 80 || p.y > H + 40) {
        projectiles.splice(i, 1);
      }
    }

    // Floor Firewall / Glitch Hazards
    for (let i = hazards.length - 1; i >= 0; i--) {
      const h = hazards[i];
      if (h.warn > 0) {
        h.warn -= dt;
        if (h.warn <= 0) {
          SoundFX.doomCast();
          shakeMag = Math.max(shakeMag, 6);
        }
      } else {
        h.active -= dt;
        if (!h.hitPlayer && Math.abs(thor.x - h.x) < h.w * 0.52 && thor.y > GROUND_Y - 190) {
          h.hitPlayer = true;
          damageThor(h.dmg);
        }
        if (h.active <= 0) hazards.splice(i, 1);
      }
    }

    // Crowd chanting clouds (visual only!)
    crowdTimer -= dt;
    if (crowdTimer <= 0 && crowdClouds.length < 2) {
      crowdTimer = 3.2 + Math.random() * 2.1;
      spawnCrowdCloud(false);
    }
    for (let i = crowdClouds.length - 1; i >= 0; i--) {
      crowdClouds[i].life -= dt;
      if (crowdClouds[i].life <= 0) crowdClouds.splice(i, 1);
    }

    // Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += pt.gravity * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    // Comic action words
    for (let i = floatingWords.length - 1; i >= 0; i--) {
      const w = floatingWords[i];
      w.life -= dt;
      w.y -= 32 * dt;
      w.scale = Math.min(1.12, w.scale + dt * 7);
      if (w.life <= 0) floatingWords.splice(i, 1);
    }

    // Update HTML HP bars
    const tPct = `${Math.max(0, (thor.hp / thor.maxHp) * 100)}%`;
    const dPct = `${Math.max(0, (doom.hp / doom.maxHp) * 100)}%`;
    thorHpFill.style.width = tPct;
    thorHpTrail.style.width = tPct;
    doomHpFill.style.width = dPct;
    doomHpTrail.style.width = dPct;
    if (doom.shield > 0) {
      doomShieldShell.classList.remove('hidden');
      doomShieldFill.style.width = `${Math.max(0, (doom.shield / doom.maxShield) * 100)}%`;
    } else {
      doomShieldShell.classList.add('hidden');
    }
  }

  // ============================================================
  // RENDERING
  // ============================================================
  function drawArenaBackground(showPlatforms = true) {
    const img = images[currentArena.id];
    if (img && img.complete) {
      ctx.drawImage(img, 0, 0, W, H);
    } else {
      ctx.fillStyle = '#121622';
      ctx.fillRect(0, 0, W, H);
    }

    // Live ambient effects per arena!
    if (currentArena.ambient === 'aurora') {
      const g = ctx.createLinearGradient(0, 0, 0, 260);
      g.addColorStop(0, `rgba(60, 240, 220, ${0.08 + Math.sin(globalTime * 1.6) * 0.04})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, 260);
    } else if (currentArena.ambient === 'storm') {
      if (Math.random() < 0.008) {
        skyFlash = 0.25;
        drawLightningBolt(ctx, 200 + Math.random() * 880, 0, 300 + Math.random() * 680, 280, '#6ef2ff', 4, 30, 6);
      }
    }

    // Drifting fire embers / rune motes
    ambients.forEach((a) => {
      a.y += a.vy * 0.016;
      a.x += Math.sin(globalTime * 1.5 + a.phase) * 0.6;
      if (a.y < -10) {
        a.y = H + 10;
        a.x = Math.random() * W;
      }
      ctx.fillStyle = currentArena.ember;
      ctx.globalAlpha = 0.35 + Math.sin(globalTime * 5 + a.phase) * 0.22;
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Subtle ornate stone side platforms (hidden on Title Screen for clean showcase)
    if (showPlatforms) {
      PLATFORMS.forEach((p) => {
        ctx.save();
        // Drop shadow
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        ctx.beginPath();
        ctx.roundRect(p.x + 4, p.y + 6, p.w, p.h + 2, 4);
        ctx.fill();
        // Bracketed stone underside
        ctx.fillStyle = '#1b1d24';
        ctx.strokeStyle = '#0a0b10';
        ctx.lineWidth = 3;
        [p.x + 22, p.x + p.w - 34].forEach((bx) => {
          ctx.beginPath();
          ctx.moveTo(bx, p.y + p.h);
          ctx.lineTo(bx + 12, p.y + p.h);
          ctx.lineTo(bx + 6, p.y + p.h + 14);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        });
        // Carved stone slab
        ctx.fillStyle = currentArena.platformFill;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.roundRect(p.x, p.y, p.w, p.h, 4);
        ctx.fill();
        ctx.stroke();
        // Top highlight trim + rivet accents
        ctx.fillStyle = currentArena.platformEdge;
        ctx.fillRect(p.x + 4, p.y + 2, p.w - 8, 4);
        ctx.fillStyle = '#0a0b10';
        ctx.fillRect(p.x + 12, p.y + 8, 4, 4);
        ctx.fillRect(p.x + p.w - 16, p.y + 8, 4, 4);
        ctx.restore();
      });
    }

    if (skyFlash > 0) {
      ctx.fillStyle = `rgba(180, 245, 255, ${skyFlash * 0.5})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  function renderBattle() {
    ctx.save();
    if (shakeMag > 0.2) {
      ctx.translate((Math.random() - 0.5) * shakeMag, (Math.random() - 0.5) * shakeMag);
    }

    drawArenaBackground();

    // Crowd comic dialogue clouds behind the fighters (old-style!)
    crowdClouds.forEach((cc) => {
      const fade = cc.life < 0.35 ? cc.life / 0.35 : Math.min(1, (cc.maxLife - cc.life) / 0.14);
      const bob = Math.sin(globalTime * 6 + cc.x) * 3;
      drawCrowdCloud(ctx, cc.x, cc.y + bob, cc.text, {
        bg: cc.bg,
        tailDir: cc.tailDir,
        scale: 0.78 + fade * 0.22,
        fontSize: 15,
      });
    });

    // Grounded contact shadows
    if (thor && doom) {
      [[thor.x, 42], [doom.x, 48]].forEach(([sx, rx]) => {
        ctx.fillStyle = 'rgba(0,0,0,0.48)';
        ctx.beginPath();
        ctx.ellipse(sx, GROUND_Y + 4, rx, 10, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Hazards (Firewall pillars / Glitch strikes)
    hazards.forEach((h) => {
      const col = h.color || '#2ee87c';
      if (h.warn > 0) {
        const pulse = 0.3 + Math.sin(globalTime * 35) * 0.2;
        ctx.fillStyle = col;
        ctx.globalAlpha = pulse;
        ctx.fillRect(h.x - h.w / 2, GROUND_Y - 12, h.w, 16);
        ctx.strokeStyle = col;
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        ctx.strokeRect(h.x - h.w / 2, 120, h.w, GROUND_Y - 120);
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
      } else {
        ctx.fillStyle = col;
        ctx.globalAlpha = 0.78;
        ctx.fillRect(h.x - h.w / 2, 110, h.w, GROUND_Y - 106);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(h.x - h.w * 0.2, 110, h.w * 0.4, GROUND_Y - 106);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = '#0a0b10';
        ctx.lineWidth = 4;
        ctx.strokeRect(h.x - h.w / 2, 110, h.w, GROUND_Y - 106);
      }
    });

    // Cameos!
    cameos.forEach((c) => {
      if (c.id === 'ironman') {
        drawIronMan(ctx, c.x, c.y, c.facing, globalTime);
        if (c.elapsed > 0.6 && c.elapsed < 2.4) {
          drawLightningBolt(ctx, c.x + c.facing * 52, c.y - 20, doom.x, doom.y - 78, '#6ef2ff', 5.5, 6, 4);
        }
      } else if (c.id === 'cap') {
        drawCap(ctx, c.x, c.y, c.facing, globalTime, !c.acted);
      } else if (c.id === 'hulk') {
        drawHulk(ctx, c.x, c.y, c.facing, globalTime, c.acted);
      } else if (c.id === 'sentry') {
        drawSentry(ctx, c.x, c.y, c.facing, globalTime);
      } else if (c.id === 'spidey') {
        drawSpiderMan(ctx, c.x, c.y, c.facing, globalTime, c.x + 120 * c.facing, 0);
      } else if (c.id === 'witch') {
        drawScarletWitch(ctx, c.x, c.y, c.facing, globalTime);
        if (c.elapsed > 0.8 && c.elapsed < 2.6) {
          drawLightningBolt(ctx, c.x + c.facing * 32, c.y - 68, doom.x, doom.y - 80, '#ff3377', 5, 16, 5);
        }
      } else if (c.id === 'thanos') {
        drawThanos(ctx, c.x, c.y, c.facing, globalTime, { scale: 1.05 });
      } else if (c.id === 'hela') {
        drawHela(ctx, c.x, c.y, c.facing, globalTime);
      } else if (c.id === 'ultron') {
        drawUltron(ctx, c.x, c.y, c.facing, globalTime);
      } else if (c.id === 'ronan') {
        drawRonan(ctx, c.x, c.y, c.facing, globalTime);
      } else if (c.id === 'loki') {
        drawLoki(ctx, c.x, c.y, c.facing, globalTime, 0.9);
      }
      // Cameo punchline bubble!
      if (c.elapsed > 0.2 && c.elapsed < 2.5) {
        drawCrowdCloud(ctx, c.x, c.y - (c.id === 'hulk' ? 215 : 165), c.quote, {
          bg: c.side === 'hero' ? '#d9f8ff' : '#ffe3ea',
          fontSize: 15,
          scale: 0.92,
        });
      }
    });

    // Main Fighters!
    if (doom) drawDoom(ctx, doom, globalTime, currentArena.rim);
    if (thor) drawThor(ctx, thor, globalTime, currentArena.rim);

    // Lingering Power Thunder Pillars!
    storms.forEach((s) => {
      const a = Math.min(1, s.life / 0.25);
      ctx.save();
      ctx.globalAlpha = a * 0.65;
      const g = ctx.createLinearGradient(s.x - s.radius * 0.5, 0, s.x + s.radius * 0.5, 0);
      g.addColorStop(0, 'rgba(56, 217, 245, 0)');
      g.addColorStop(0.5, 'rgba(130, 248, 255, 0.9)');
      g.addColorStop(1, 'rgba(56, 217, 245, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(s.x - s.radius * 0.65, 0, s.radius * 1.3, GROUND_Y);
      ctx.restore();
      drawLightningBolt(ctx, s.x + (Math.random() - 0.5) * 40, 0, s.x + (Math.random() - 0.5) * 50, GROUND_Y, '#6ef2ff', 5.5, 28, 8);
      if (Math.random() < 0.7) {
        drawLightningBolt(ctx, s.x + (Math.random() - 0.5) * 80, 120, s.x + (Math.random() - 0.5) * 80, GROUND_Y, '#ffe359', 3.5, 24, 6);
      }
    });

    // Projectiles
    projectiles.forEach((p) => {
      if (p.kind === 'shield') {
        drawCapShield(ctx, p.x, p.y, 0.9, p.rot);
      } else if (p.kind === 'sword') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.fillStyle = '#0f1c18';
        ctx.strokeStyle = '#38ff94';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(p.vx > 0 ? 32 : -32, 0);
        ctx.lineTo(p.vx > 0 ? -24 : 24, -8);
        ctx.lineTo(p.vx > 0 ? -24 : 24, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (p.kind === 'laser') {
        ctx.save();
        ctx.strokeStyle = '#ff2b3d';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(p.x - p.vx * 0.04, p.y - p.vy * 0.04);
        ctx.lineTo(p.x + p.vx * 0.04, p.y + p.vy * 0.04);
        ctx.stroke();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
      } else {
        // Doom Malware skull-orb
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.fillStyle = '#2ee87c';
        ctx.strokeStyle = '#0a0b10';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#0a0b10';
        ctx.font = '900 13px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(Math.random() < 0.5 ? '01' : 'X!', 0, 1);
        ctx.restore();
      }
    });

    // Particles
    particles.forEach((pt) => {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.strokeStyle = '#0a0b10';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    ctx.globalAlpha = 1;

    // Comic action onomatopoeia
    floatingWords.forEach((w) => {
      ctx.globalAlpha = Math.max(0, Math.min(1, w.life * 2.2));
      drawActionWord(ctx, w.x, w.y, w.word, w.color, w.scale, w.rot);
    });
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  function renderMenuShowcase() {
    drawArenaBackground(false);
    // Heroic comic standoff on the live arena!
    drawThor(ctx, {
      x: 270, y: GROUND_Y, facing: 1, vx: 0, onGround: true,
      powerCharge: 0.35 + Math.sin(globalTime * 2) * 0.12, attackState: 'idle',
      scaleX: 1.15, scaleY: 1.15,
    }, globalTime, currentArena.rim);
    drawDoom(ctx, {
      x: 1010, y: GROUND_Y, facing: -1, casting: false, castGlow: 0.35,
      scale: 1.15,
    }, globalTime, currentArena.rim);
  }

  // ============================================================
  // MAIN LOOP
  // ============================================================
  let lastTs = performance.now();
  function frame(ts) {
    const rawDt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    globalTime += rawDt;

    shakeMag = Math.max(0, shakeMag - rawDt * 42);
    skyFlash = Math.max(0, skyFlash - rawDt * 1.4);

    if (state === 'cutscene') {
      Cutscene.update(rawDt);
      Cutscene.render(ctx, throneImg, globalTime);
    } else if (state === 'playing') {
      if (hitstop > 0) {
        hitstop -= rawDt;
      } else {
        updatePlayer(rawDt);
        updateDoom(rawDt);
        updateCameos(rawDt);
        updateWorld(rawDt);
      }
      renderBattle();
    } else if (state === 'paused' || state === 'victory' || state === 'defeat') {
      renderBattle();
    } else {
      renderMenuShowcase();
    }

    keysPressed.clear();
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
})();
