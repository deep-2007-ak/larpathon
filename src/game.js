/* ============================================================
   THOR VS DOOM — Dark Souls 3-Phase Arkham Boss Fight Engine
   - HD painted Thor sprite (`thor_hd.png`) + sculpted Arkham Doom
   - Dynamic lively weather (blizzard snow, slanted rain, ash/wind)
   - Thunder-reactive background flashes, gusts & floor craters
   - Angels (left crowd) vs Hackers (right crowd) + IT awareness
   - 6.5s Win (Avenger cameo) & Lose (Villain cameo) finales
   ============================================================ */

(() => {
  const W = 1280;
  const H = 720;
  const GROUND_Y = 598; // Leaves majestic space at bottom for Dark Souls wide boss bar!
  const LEFT_WALL = 82;
  const RIGHT_WALL = W - 82;

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  // UI refs
  const hud = document.getElementById('hud');
  const bossHud = document.getElementById('boss-hud');
  const hudKeys = document.getElementById('hud-keys');
  const menuScreen = document.getElementById('menu-screen');
  const pauseScreen = document.getElementById('pause-screen');
  const settingsScreen = document.getElementById('settings-screen');
  const endScreen = document.getElementById('end-screen');
  const endStamp = document.getElementById('end-stamp');
  const skipBtn = document.getElementById('btn-skip-cutscene');
  const phaseBanner = document.getElementById('phase-banner');
  const phaseBannerSub = document.getElementById('phase-banner-sub');
  const phaseBannerTitle = document.getElementById('phase-banner-title');

  const thorHpFill = document.getElementById('thor-hp-fill');
  const thorHpTrail = document.getElementById('thor-hp-trail');
  const powerFill = document.getElementById('power-fill');
  const doomHpFill = document.getElementById('doom-hp-fill');
  const doomHpTrail = document.getElementById('doom-hp-trail');
  const bossTitle = document.getElementById('boss-title');
  const pip1 = document.getElementById('pip-1');
  const pip2 = document.getElementById('pip-2');
  const pip3 = document.getElementById('pip-3');
  const doomShieldShell = document.getElementById('doom-shield-shell');
  const doomShieldFill = document.getElementById('doom-shield-fill');
  const arenaBadge = document.getElementById('arena-badge');

  const hintMove = document.getElementById('hint-move');
  const hintQuick = document.getElementById('hint-quick');
  const hintPower = document.getElementById('hint-power');

  // ============================================================
  // HIGH-RES ARENAS + REAL PAINTED THOR HD SPRITE
  // ============================================================
  const ARENAS = [
    {
      id: 'colosseum',
      name: 'COLOSSEUM',
      src: 'assets/arena_colosseum.jpg',
      rim: '#ffbe55',
      weather: 'ash',
      platformFill: '#7a6348',
      platformEdge: '#d9a752',
    },
    {
      id: 'asgard',
      name: 'ASGARD',
      src: 'assets/arena_asgard.jpg',
      rim: '#6ef2ff',
      weather: 'snow',
      platformFill: '#3b4a5e',
      platformEdge: '#d9b44a',
    },
    {
      id: 'latveria',
      name: 'LATVERIA',
      src: 'assets/arena_latveria.jpg',
      rim: '#3ef08a',
      weather: 'rain',
      platformFill: '#283330',
      platformEdge: '#2ee87c',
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
  const thorImg = new Image();
  thorImg.src = 'assets/thor_hd.png';

  const PLATFORMS = [
    { x: 132, y: 422, w: 205, h: 13 },
    { x: 943, y: 422, w: 205, h: 13 },
  ];

  // ============================================================
  // IT AWARENESS / HACKING CROWD CHANTING (Visual Comic Clouds)
  // ============================================================
  const ANGEL_QUOTES = [
    'KILL THE MALWARE,\nF**K THE HACKER!',
    'THOR! THOR! THOR!',
    'ENABLE 2FA, THOR!',
    'NEVER CLICK\nPHISHING LINKS!',
    'PATCH ZERO-DAYS!',
    'DELETE HIS SYSTEM32!',
    'UNPLUG HIS ROUTER!',
    'KEEP BACKUPS SAFE!',
    'CTRL + ALT + SMITE!',
    'ROTATE YOUR KEYS!',
  ];
  const HACKER_QUOTES = [
    'BRUTE FORCING...',
    'PASSWORD: 123456!',
    'PHISHING SENT!',
    'SQL INJECT ASGARD!',
    'SKIPPING UPDATES?!',
    'NO ANTIVIRUS FOUND!',
    'DDOS INCOMING...',
    'OPEN PORT 4444!',
  ];

  // ============================================================
  // DARK SOULS BOSS DIFFICULTY TUNING (True Multi-Phase Duel!)
  // ============================================================
  const DIFFICULTIES = {
    rookie: { doomHp: 2200, doomSpeed: 165, fireRate: 2.3, projSpeed: 390, doomDmg: 16, shieldHp: 220, heroGap: 14, villainGap: 22 },
    hero:   { doomHp: 3000, doomSpeed: 215, fireRate: 1.85, projSpeed: 475, doomDmg: 22, shieldHp: 290, heroGap: 17, villainGap: 17 },
    god:    { doomHp: 4000, doomSpeed: 265, fireRate: 1.45, projSpeed: 560, doomDmg: 28, shieldHp: 360, heroGap: 20, villainGap: 13 },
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
      if (raw) return { ...DEFAULT_BINDS, ...JSON.parse(raw) };
    } catch (_) {}
    return { ...DEFAULT_BINDS };
  }
  function saveBinds() {
    try { localStorage.setItem('thor_doom_binds', JSON.stringify(binds)); } catch (_) {}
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
      btn.textContent = formatKey(binds[btn.dataset.action]);
    });
    const m = [binds.up, binds.left, binds.down, binds.right].map(formatKey).join('');
    hintMove.textContent = m === 'WASD' ? 'WASD' : `${formatKey(binds.up)}/${formatKey(binds.left)}/${formatKey(binds.down)}/${formatKey(binds.right)}`;
    hintQuick.textContent = formatKey(binds.quick);
    hintPower.textContent = formatKey(binds.power);
  }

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
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (!settingsScreen.classList.contains('hidden')) { closeSettings(); return; }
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
  window.addEventListener('keyup', (e) => keysDown.delete(e.code));
  canvas.addEventListener('mousedown', () => {
    if (state === 'cutscene') Cutscene.advance();
  });

  // ============================================================
  // GAME STATE
  // ============================================================
  let state = 'menu'; // menu | cutscene | playing | paused | outro_win | outro_lose | victory | defeat
  let settingsReturnTo = 'menu';
  let currentArena = ARENAS[Math.floor(Math.random() * ARENAS.length)];
  let globalTime = 0;
  let shakeMag = 0;
  let zoomPunch = 0;
  let hitstop = 0;
  let thunderFlash = 0;
  let bgThunderBolts = [];
  let windGust = 0;
  let craterMarks = [];

  let thor = null;
  let doom = null;
  let projectiles = [];
  let hazards = [];
  let shockwaves = []; // Dark Souls jumpable ground rings!
  let storms = [];
  let particles = [];
  let floatingWords = [];
  let crowdClouds = [];
  let weather = [];
  let mist = [];
  let cameos = [];

  let crowdTimer = 1.8;
  let heroCameoTimer = 10;
  let villainCameoTimer = 14;
  let outroTimer = 0;
  let outroCameo = null;

  function initWeather() {
    weather = [];
    for (let i = 0; i < 120; i++) {
      weather.push({
        x: Math.random() * W,
        y: Math.random() * H,
        z: 0.4 + Math.random() * 0.9, // depth parallax!
        phase: Math.random() * Math.PI * 2,
        vx: 0,
      });
    }
    mist = [];
    for (let i = 0; i < 10; i++) {
      mist.push({
        x: Math.random() * W,
        y: GROUND_Y - 10 - Math.random() * 95,
        w: 260 + Math.random() * 320,
        h: 48 + Math.random() * 55,
        spd: 18 + Math.random() * 28,
        alpha: 0.08 + Math.random() * 0.08,
      });
    }
  }
  initWeather();

  function pickRandomArena(avoidId) {
    const pool = ARENAS.filter((a) => a.id !== avoidId);
    currentArena = pool[Math.floor(Math.random() * pool.length)];
    arenaBadge.textContent = currentArena.name;
  }

  function triggerBackgroundThunder(impactX, intensity = 1) {
    thunderFlash = Math.min(1, thunderFlash + 0.78 * intensity);
    shakeMag = Math.max(shakeMag, 12 * intensity);
    zoomPunch = Math.max(zoomPunch, 0.038 * intensity);
    windGust = Math.max(windGust, 340 * intensity);

    // Real sky-splitting lightning forks that light up the background!
    const bolts = intensity > 0.7 ? 4 : 2;
    for (let i = 0; i < bolts; i++) {
      const tx = impactX + (Math.random() - 0.5) * 420;
      bgThunderBolts.push({
        x1: tx + (Math.random() - 0.5) * 220,
        y1: 0,
        x2: tx,
        y2: GROUND_Y,
        color: i === 0 ? '#a8fbff' : (i === 1 ? '#ffe270' : '#5ee9ff'),
        life: 0.30 + intensity * 0.16,
        maxLife: 0.46,
        w: 4.5 + intensity * 4.0,
      });
    }

    // Blast all weather particles outward radially!
    weather.forEach((p) => {
      const dx = p.x - impactX;
      const push = (dx >= 0 ? 1 : -1) * Math.max(0, 1 - Math.abs(dx) / 720) * 520 * intensity;
      p.vx += push;
    });

    // Leave glowing scorched ground crater cracks
    craterMarks.push({
      x: Math.max(LEFT_WALL + 40, Math.min(RIGHT_WALL - 40, impactX)),
      r: 54 + intensity * 56,
      life: 4.5,
      maxLife: 4.5,
    });
  }

  function resetMatchEntities() {
    const cfg = DIFFICULTIES[difficulty];
    thor = {
      x: 270, y: GROUND_Y, vx: 0, vy: 0, facing: 1,
      hp: 240, maxHp: 240,
      onGround: true, jumpsLeft: 2, coyote: 0, dropThrough: 0,
      dodgeTimer: 0, dodgeCd: 0, hurtFlash: 0, invuln: 0,
      ghosts: [],
      attackState: 'idle',
      quickTimer: 0, quickActiveTime: 0, quickCombo: 0, quickSwingPhase: 0, quickTickCd: 0,
      powerCharge: 0, powerChargeSec: 0, powerReleaseTimer: 0,
      scaleX: 1, scaleY: 1, victoryPose: false, defeatPose: false,
    };

    doom = {
      x: 1005, y: GROUND_Y, vx: 0, vy: 0, facing: -1,
      hp: cfg.doomHp, maxHp: cfg.doomHp,
      phase: 1, phaseTransitionTimer: 0,
      shield: 0, maxShield: cfg.shieldHp,
      aiTimer: 1.4, casting: false, castGlow: 0, hurtFlash: 0,
      stunTimer: 0, slowTimer: 0, scale: 1.25, defeatPose: false,
    };

    projectiles = [];
    hazards = [];
    shockwaves = [];
    storms = [];
    particles = [];
    floatingWords = [];
    crowdClouds = [];
    cameos = [];
    bgThunderBolts = [];
    craterMarks = [];
    shakeMag = 0; zoomPunch = 0; hitstop = 0; thunderFlash = 0; windGust = 0;
    outroTimer = 0; outroCameo = null;
    crowdTimer = 1.6;
    heroCameoTimer = cfg.heroGap * 0.75;
    villainCameoTimer = cfg.villainGap * 0.85;

    bossTitle.textContent = 'IRON SOVEREIGN';
    doomHpFill.classList.remove('phase-3');
    pip1.classList.add('active'); pip2.classList.add('active'); pip3.classList.add('active');
    thorHpFill.style.width = '100%'; thorHpTrail.style.width = '100%';
    doomHpFill.style.width = '100%'; doomHpTrail.style.width = '100%';
    powerFill.style.width = '0%';
    doomShieldShell.classList.add('hidden');
  }

  function showPhaseBanner(sub, title, isP3 = false) {
    phaseBannerSub.textContent = sub;
    phaseBannerTitle.textContent = title;
    phaseBannerTitle.classList.toggle('p3', isP3);
    phaseBanner.classList.remove('hidden');
    phaseBanner.style.animation = 'none';
    void phaseBanner.offsetWidth;
    phaseBanner.style.animation = '';
    setTimeout(() => phaseBanner.classList.add('hidden'), 2250);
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
    bossHud.classList.remove('hidden');
    hudKeys.classList.remove('hidden');
    SoundFX.thunderSlam(0.9);
    triggerBackgroundThunder(640, 0.85);
    spawnCrowdCloud('angel', ANGEL_QUOTES[0]);
  }

  function startFromMenu() {
    SoundFX.ensure();
    if (!Cutscene.hasSeen()) {
      state = 'cutscene';
      hud.classList.add('hidden');
      bossHud.classList.add('hidden');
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
    showOnlyOverlay(settingsReturnTo === 'paused' ? pauseScreen : menuScreen);
  }

  // ============================================================
  // 6.5-SECOND WIN (AVENGER) & LOSE (VILLAIN) CAMEO FINALES!
  // ============================================================
  const WIN_CAMEOS = [
    { id: 'ironman', quote: 'MALWARE QUARANTINED.\nNICE WORK, POINT BREAK!' },
    { id: 'cap', quote: 'FIREWALL BREACHED.\nLANGUAGE, DOOM.' },
    { id: 'hulk', quote: 'HULK UNINSTALLED\nDOOM\'S DRIVER!' },
    { id: 'sentry', quote: 'ROOT ACCESS:\nREVOKED.' },
    { id: 'spidey', quote: '404: DOOM NOT FOUND.\nTHWIP!' },
    { id: 'witch', quote: 'CHAOS HEX > MALWARE.' },
  ];
  const LOSE_CAMEOS = [
    { id: 'thanos', quote: 'PASSWORD123.\nINEVITABLE.' },
    { id: 'ultron', quote: '404: THOR.EXE\nHAS STOPPED.' },
    { id: 'hela', quote: 'YOU CLICKED THE\nPHISHING EMAIL.' },
    { id: 'ronan', quote: 'I ACCUSE...\nNO ANTIVIRUS!' },
    { id: 'loki', quote: 'SHOULD\'VE ENABLED\n2FA, BROTHER.' },
  ];

  function startOutro(win) {
    if (state === 'outro_win' || state === 'outro_lose' || state === 'victory' || state === 'defeat') return;
    SoundFX.stopCharge();
    projectiles = []; hazards = []; shockwaves = []; storms = []; cameos = [];
    hudKeys.classList.add('hidden');
    bossHud.classList.add('hidden');
    outroTimer = 6.5; // Wait 6.5s for cameo animation before pulling up menu!

    if (win) {
      state = 'outro_win';
      thor.victoryPose = true;
      doom.defeatPose = true;
      thor.attackState = 'idle';
      thor.powerCharge = 0;
      const pick = WIN_CAMEOS[Math.floor(Math.random() * WIN_CAMEOS.length)];
      outroCameo = {
        side: 'hero',
        id: pick.id,
        quote: pick.quote,
        x: thor.x < W / 2 ? -100 : W + 100,
        targetX: Math.max(150, Math.min(W - 150, thor.x + (thor.x < W / 2 ? 170 : -170))),
        y: pick.id === 'ironman' || pick.id === 'sentry' || pick.id === 'witch' ? 390 : (pick.id === 'spidey' ? 250 : GROUND_Y),
        facing: thor.x < W / 2 ? 1 : -1,
      };
      triggerBackgroundThunder(doom.x, 1.35);
      SoundFX.victory();
      spawnBurst(doom.x, doom.y - 90, '#4bff95', 60, 480);
      spawnBurst(thor.x, thor.y - 120, '#8eeeff', 45, 420);
      spawnCrowdCloud('angel', 'THE HACKER FALLS!\nLONG LIVE THOR!');
    } else {
      state = 'outro_lose';
      thor.defeatPose = true;
      doom.casting = true;
      doom.castGlow = 1;
      const pick = LOSE_CAMEOS[Math.floor(Math.random() * LOSE_CAMEOS.length)];
      outroCameo = {
        side: 'villain',
        id: pick.id,
        quote: pick.quote,
        x: doom.x < W / 2 ? -100 : W + 100,
        targetX: Math.max(150, Math.min(W - 150, doom.x + (doom.x < W / 2 ? 175 : -175))),
        y: pick.id === 'hela' || pick.id === 'ultron' ? 405 : GROUND_Y,
        facing: doom.x < W / 2 ? 1 : -1,
      };
      thunderFlash = 0.7;
      shakeMag = 18;
      SoundFX.defeat();
      spawnBurst(thor.x, thor.y - 90, '#ff4d4d', 45, 380);
      spawnCrowdCloud('hacker', 'ACCESS DENIED!\nDOOM WINS!');
    }
  }

  function finishOutro() {
    const win = state === 'outro_win';
    state = win ? 'victory' : 'defeat';
    crowdClouds = [];
    hud.classList.add('hidden');
    endStamp.textContent = win ? 'VICTORY!' : 'DEFEATED';
    endStamp.classList.toggle('lose', !win);
    showOnlyOverlay(endScreen);
  }

  // ============================================================
  // WIRE UI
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
  document.getElementById('btn-restart').addEventListener('click', beginArenaFight);
  document.getElementById('btn-retry').addEventListener('click', beginArenaFight);
  const goMenu = () => {
    state = 'menu';
    hud.classList.add('hidden');
    bossHud.classList.add('hidden');
    hudKeys.classList.add('hidden');
    pickRandomArena(currentArena.id);
    showOnlyOverlay(menuScreen);
  };
  document.getElementById('btn-pause-menu').addEventListener('click', goMenu);
  document.getElementById('btn-end-menu').addEventListener('click', goMenu);
  document.getElementById('btn-menu-settings').addEventListener('click', () => openSettings('menu'));
  document.getElementById('btn-pause-settings').addEventListener('click', () => openSettings('paused'));
  document.getElementById('btn-settings-close').addEventListener('click', closeSettings);
  document.getElementById('btn-reset-binds').addEventListener('click', () => {
    binds = { ...DEFAULT_BINDS }; saveBinds(); refreshBindUI(); SoundFX.quickHit();
  });
  document.getElementById('btn-sfx-toggle').addEventListener('click', (e) => {
    const on = SoundFX.toggle(); e.target.textContent = on ? 'ON' : 'OFF';
    if (on) SoundFX.quickHit();
  });
  document.querySelectorAll('.bind-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.bind-btn').forEach((b) => b.classList.remove('listening'));
      listeningAction = btn.dataset.action; btn.classList.add('listening'); btn.textContent = '...';
    });
  });
  refreshBindUI();

  // ============================================================
  // VFX HELPERS
  // ============================================================
  function spawnBurst(x, y, color, count = 14, speed = 280) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.3 + Math.random() * 0.8) * speed;
      particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 50,
        r: 2.5 + Math.random() * 4.5, color,
        life: 0.28 + Math.random() * 0.36, maxLife: 0.64, gravity: 460,
      });
    }
  }
  function spawnWord(x, y, word, color = '#ffe359') {
    floatingWords.push({
      x: Math.max(130, Math.min(W - 130, x)),
      y: Math.max(115, y), word, color,
      rot: (Math.random() - 0.5) * 0.28,
      life: 0.68, maxLife: 0.68, scale: 0.45,
    });
  }
  function spawnCrowdCloud(side, forcedText = null) {
    const isAngel = side === 'angel';
    const text = forcedText || (isAngel
      ? ANGEL_QUOTES[Math.floor(Math.random() * ANGEL_QUOTES.length)]
      : HACKER_QUOTES[Math.floor(Math.random() * HACKER_QUOTES.length)]);
    crowdClouds.push({
      x: isAngel ? (170 + Math.random() * 195) : (915 + Math.random() * 195),
      y: 235 + Math.random() * 90,
      text,
      bg: isAngel ? '#eef9ff' : '#d8ffe8',
      fg: '#07090e',
      tailDir: isAngel ? -1 : 1,
      life: 3.4, maxLife: 3.4,
    });
  }

  // Damage Doom + Trigger 3-Phase Dark Souls Transitions!
  function damageDoom(amount, isPower = false, hitX = doom.x, hitY = doom.y - 110) {
    if (state !== 'playing' || doom.hp <= 0) return;

    if (doom.shield > 0) {
      doom.shield -= amount * (isPower ? 2.5 : 0.6);
      spawnBurst(hitX, hitY, '#38ff94', isPower ? 18 : 5, isPower ? 320 : 150);
      if (doom.shield <= 0) {
        doom.shield = 0; doom.stunTimer = 1.6;
        triggerBackgroundThunder(doom.x, 1.0);
        hitstop = 0.08;
        SoundFX.shieldBreak();
        spawnWord(doom.x, doom.y - 210, 'FIREWALL BROKEN!', '#ffe359');
      }
      return;
    }

    doom.hp = Math.max(0, doom.hp - amount);
    doom.hurtFlash = 0.08;
    const pct = doom.hp / doom.maxHp;

    // PHASE II TRANSITION (66% HP)
    if (doom.phase === 1 && pct <= 0.66 && doom.hp > 0) {
      doom.phase = 2;
      doom.phaseTransitionTimer = 1.6;
      doom.shield = doom.maxShield;
      bossTitle.textContent = 'MASTER OF MALWARE';
      pip3.classList.remove('active');
      showPhaseBanner('PHASE II', 'MASTER OF MALWARE', false);
      SoundFX.thunderSlam(1.2);
      triggerBackgroundThunder(doom.x, 1.1);
      spawnCrowdCloud('hacker', 'ZERO-DAY UNLEASHED!');
      shockwaves.push({ x: doom.x, r: 20, maxR: 920, speed: 540, color: '#38ff94', dmg: 16, hit: false });
    }
    // PHASE III TRANSITION (33% HP)
    else if (doom.phase === 2 && pct <= 0.33 && doom.hp > 0) {
      doom.phase = 3;
      doom.phaseTransitionTimer = 1.8;
      doom.shield = doom.maxShield * 1.1;
      bossTitle.textContent = 'GOD EMPEROR OF ROOT';
      doomHpFill.classList.add('phase-3');
      pip2.classList.remove('active');
      showPhaseBanner('PHASE III', 'GOD EMPEROR OF ROOT', true);
      SoundFX.thunderSlam(1.4);
      triggerBackgroundThunder(doom.x, 1.35);
      spawnCrowdCloud('hacker', 'ROOT ACCESS GRANTED!');
      shockwaves.push({ x: doom.x, r: 20, maxR: 1100, speed: 620, color: '#ff4d5a', dmg: 20, hit: false });
    }

    if (doom.hp <= 0) {
      pip1.classList.remove('active');
      hitstop = 0.16;
      startOutro(true);
    }
  }

  function damageThor(amount) {
    if (state !== 'playing' || thor.invuln > 0 || thor.dodgeTimer > 0 || thor.hp <= 0) return;
    thor.hp = Math.max(0, thor.hp - amount);
    thor.hurtFlash = 0.16;
    thor.invuln = 0.85; // Fair Dark Souls recovery window
    shakeMag = Math.max(shakeMag, 12);
    hitstop = 0.045;
    SoundFX.playerHurt();
    spawnBurst(thor.x, thor.y - 105, '#ff4d4d', 16, 260);
    if (thor.hp <= 0) {
      hitstop = 0.14;
      startOutro(false);
    }
  }

  // Mid-fight short cameo spawns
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
      side: 'hero', id: pick.id, quote: pick.quote,
      x: fromLeft ? -90 : W + 90,
      y: pick.id === 'ironman' || pick.id === 'sentry' || pick.id === 'witch' ? 280 : (pick.id === 'spidey' ? 210 : GROUND_Y),
      vx: fromLeft ? 275 : -275, facing: fromLeft ? 1 : -1,
      life: 3.8, elapsed: 0, acted: false, tickCd: 0,
    });
  }
  function spawnVillainCameo() {
    const pick = VILLAIN_CAMEOS[Math.floor(Math.random() * VILLAIN_CAMEOS.length)];
    const fromLeft = thor.x > W / 2;
    SoundFX.cameoVillain();
    cameos.push({
      side: 'villain', id: pick.id, quote: pick.quote,
      x: fromLeft ? -90 : W + 90,
      y: pick.id === 'hela' || pick.id === 'ultron' ? 320 : GROUND_Y,
      vx: fromLeft ? 205 : -205, facing: fromLeft ? 1 : -1,
      life: 3.6, elapsed: 0, acted: false, tickCd: 0,
    });
  }

  // ============================================================
  // UPDATE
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

    // Update phantom ghosts
    for (let i = thor.ghosts.length - 1; i >= 0; i--) {
      thor.ghosts[i].alpha -= dt * 3.8;
      if (thor.ghosts[i].alpha <= 0) thor.ghosts.splice(i, 1);
    }

    // Dodge-roll with Dark Souls i-frames + ghost trail!
    if (thor.onGround && downPressed && thor.dodgeCd <= 0 && thor.attackState !== 'powerCharge') {
      thor.dodgeTimer = 0.34;
      thor.dodgeCd = 0.56;
      thor.vx = (right ? 1 : left ? -1 : thor.facing) * 690;
      SoundFX.dodge();
      spawnBurst(thor.x, thor.y - 20, '#5cf2ff', 8, 160);
    } else if (!thor.onGround && downPressed && thor.y < GROUND_Y - 12) {
      thor.dropThrough = 0.28;
      thor.vy = Math.max(thor.vy, 560);
    }

    if (thor.dodgeTimer > 0) {
      thor.dodgeTimer -= dt;
      if (Math.random() < 0.7) thor.ghosts.push({ x: thor.x, y: thor.y, facing: thor.facing, alpha: 0.9 });
    } else {
      const moveSpeed = thor.attackState === 'powerCharge' ? 195 : 420;
      let targetVx = 0;
      if (left) targetVx -= moveSpeed;
      if (right) targetVx += moveSpeed;
      const accel = thor.onGround ? 2700 : 1850;
      if (thor.vx < targetVx) thor.vx = Math.min(targetVx, thor.vx + accel * dt);
      else if (thor.vx > targetVx) thor.vx = Math.max(targetVx, thor.vx - accel * dt);
      if (targetVx !== 0 && thor.attackState !== 'powerRelease') thor.facing = targetVx > 0 ? 1 : -1;
    }

    if (thor.onGround) { thor.coyote = 0.12; thor.jumpsLeft = 2; }
    else thor.coyote = Math.max(0, thor.coyote - dt);

    if (upPressed && (thor.coyote > 0 || thor.jumpsLeft > 0)) {
      thor.vy = thor.coyote > 0 ? -760 : -700;
      if (thor.coyote <= 0) {
        thor.jumpsLeft = Math.max(0, thor.jumpsLeft - 1);
        spawnBurst(thor.x, thor.y - 10, '#5cf2ff', 10, 180);
      } else thor.jumpsLeft = 1;
      thor.onGround = false; thor.coyote = 0;
      thor.scaleX = 0.88; thor.scaleY = 1.15;
      SoundFX.jump();
    }

    const prevY = thor.y;
    thor.vy += (downHeld && !thor.onGround ? 2650 : 1850) * dt;
    thor.x += thor.vx * dt;
    thor.y += thor.vy * dt;
    if (thor.x < LEFT_WALL) { thor.x = LEFT_WALL; thor.vx = Math.max(0, thor.vx); }
    if (thor.x > RIGHT_WALL) { thor.x = RIGHT_WALL; thor.vx = Math.min(0, thor.vx); }

    thor.onGround = false;
    if (thor.vy >= 0 && thor.dropThrough <= 0) {
      for (const p of PLATFORMS) {
        if (thor.x > p.x - 18 && thor.x < p.x + p.w + 18 && prevY <= p.y + 8 && thor.y >= p.y) {
          thor.y = p.y; thor.vy = 0; thor.onGround = true; break;
        }
      }
    }
    if (thor.y >= GROUND_Y) {
      if (thor.vy > 480) {
        thor.scaleX = 1.14; thor.scaleY = 0.88;
        spawnBurst(thor.x, GROUND_Y - 2, currentArena.rim, 7, 130);
      }
      thor.y = GROUND_Y; thor.vy = 0; thor.onGround = true;
    }

    // 1) POWER ATTACK (SPACE): Hold to charge time -> sky-splitting thunder strike affecting the entire background!
    if ((powerPressed || powerHeld) && thor.attackState !== 'powerRelease') {
      if (thor.attackState !== 'powerCharge') {
        thor.attackState = 'powerCharge';
        thor.powerChargeSec = 0;
        SoundFX.startCharge();
      }
      thor.powerChargeSec = Math.min(1.8, thor.powerChargeSec + dt);
      thor.powerCharge = thor.powerChargeSec / 1.8;
      SoundFX.updateCharge(thor.powerCharge);
      if (Math.random() < 0.5) spawnBurst(thor.x + thor.facing * 45, thor.y - 115, '#72f4ff', 1, 130);
    } else if (thor.attackState === 'powerCharge' && !powerHeld) {
      SoundFX.stopCharge();
      const chargeTime = Math.max(0.24, thor.powerChargeSec);
      const ratio = Math.min(1, chargeTime / 1.8);
      thor.attackState = 'powerRelease';
      thor.powerReleaseTimer = 0.30 + ratio * 0.22;
      thor.powerCharge = 0; thor.powerChargeSec = 0;
      thor.scaleX = 1.16; thor.scaleY = 0.88;

      const impactX = Math.max(LEFT_WALL + 20, Math.min(RIGHT_WALL - 20, thor.x + thor.facing * (115 + ratio * 125)));
      const radius = 115 + ratio * 135;
      const stormDur = 0.55 + ratio * 1.45;
      const stormDps = 36 + ratio * 42;

      SoundFX.thunderSlam(0.65 + ratio * 0.9);
      triggerBackgroundThunder(impactX, 0.55 + ratio * 0.85);

      storms.push({ x: impactX, radius, life: stormDur, maxLife: stormDur, dps: stormDps, tickCd: 0 });
      if (Math.abs(doom.x - impactX) < radius + 54) {
        damageDoom(60 + chargeTime * 88, true, doom.x, doom.y - 115);
        hitstop = 0.045 + ratio * 0.055;
        spawnWord(doom.x, doom.y - 210, ratio > 0.72 ? 'THOOM!' : 'KRAK!', ratio > 0.72 ? '#ffe359' : '#6ef2ff');
      } else {
        spawnWord(impactX, GROUND_Y - 210, 'BOOM!', '#6ef2ff');
      }
      spawnBurst(impactX, GROUND_Y - 12, '#6ef2ff', 22 + Math.floor(ratio * 28), 440);
    }
    if (thor.attackState === 'powerRelease') {
      thor.powerReleaseTimer -= dt;
      if (thor.powerReleaseTimer <= 0) thor.attackState = 'idle';
    }

    // 2) QUICK ATTACK (L-SHIFT): Time-based active damage lightning swing/flurry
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
      const reachX = thor.x + thor.facing * 112;
      if (Math.hypot(doom.x - reachX, (doom.y - 98) - (thor.y - 98)) < 138) {
        damageDoom(88 * dt, false, doom.x, doom.y - 110);
        thor.quickTickCd -= dt;
        if (thor.quickTickCd <= 0) {
          thor.quickTickCd = 0.11;
          SoundFX.quickHit();
          thunderFlash = Math.max(thunderFlash, 0.14);
          spawnBurst(doom.x - thor.facing * 24, doom.y - 108, '#72f4ff', 6, 220);
          if (Math.random() < 0.35) {
            const w = ['ZAP!', 'KRAK!', 'SMITE!', 'SLASH!'];
            spawnWord(doom.x, doom.y - 190, w[Math.floor(Math.random() * w.length)], '#6ef2ff');
          }
        }
      }
      if (thor.quickTimer <= 0) thor.attackState = 'idle';
    }

    powerFill.style.width = `${Math.round(thor.powerCharge * 100)}%`;
  }

  function updateDoom(dt) {
    const cfg = DIFFICULTIES[difficulty];
    doom.hurtFlash = Math.max(0, doom.hurtFlash - dt);
    doom.slowTimer = Math.max(0, doom.slowTimer - dt);
    doom.castGlow = Math.max(0, doom.castGlow - dt * 2.0);
    if (doom.phaseTransitionTimer > 0) { doom.phaseTransitionTimer -= dt; doom.casting = true; return; }
    if (doom.stunTimer > 0) { doom.stunTimer -= dt; doom.casting = false; return; }

    const pMul = doom.phase === 3 ? 1.38 : (doom.phase === 2 ? 1.18 : 1);
    const slowMul = doom.slowTimer > 0 ? 0.5 : 1;
    doom.facing = thor.x < doom.x ? -1 : 1;

    const dx = thor.x - doom.x;
    let moveDir = Math.abs(dx) < 190 ? (dx > 0 ? -1 : 1) : (Math.abs(dx) > 420 ? (dx > 0 ? 1 : -1) : (Math.sin(globalTime * 1.1) > 0 ? 1 : -1));
    doom.x = Math.max(LEFT_WALL + 20, Math.min(RIGHT_WALL - 20, doom.x + moveDir * cfg.doomSpeed * pMul * slowMul * dt));

    doom.aiTimer -= dt * pMul * slowMul;
    doom.casting = doom.aiTimer < 0.38;
    if (doom.aiTimer <= 0) {
      doom.aiTimer = cfg.fireRate * (0.8 + Math.random() * 0.4);
      doom.castGlow = 1;
      const roll = Math.random();

      if (doom.phase >= 2 && doom.shield <= 0 && roll < 0.18) {
        doom.shield = doom.maxShield;
        SoundFX.doomCast();
        spawnWord(doom.x, doom.y - 215, 'ENCRYPTED!', '#38ff94');
      } else if (doom.phase >= 2 && roll < 0.38) {
        // Ransomware Lock Ring (jump over shockwave!)
        SoundFX.thunderSlam(0.7);
        shockwaves.push({ x: doom.x, r: 24, maxR: 980, speed: 440 + doom.phase * 70, color: doom.phase === 3 ? '#ff4d5a' : '#38ff94', dmg: cfg.doomDmg, hit: false });
      } else if (roll < 0.72) {
        // Phishing Orbs (email/skull packets)
        SoundFX.doomCast();
        const shots = doom.phase === 3 ? 3 : (doom.phase === 2 ? 2 : 1);
        for (let i = 0; i < shots; i++) {
          const ang = Math.atan2((thor.y - 95) - (doom.y - 120), thor.x - doom.x) + (i - (shots - 1) / 2) * 0.17;
          projectiles.push({
            owner: 'doom', kind: 'phish',
            x: doom.x + doom.facing * 48, y: doom.y - 120,
            vx: Math.cos(ang) * cfg.projSpeed * (doom.phase === 3 ? 1.15 : 1),
            vy: Math.sin(ang) * cfg.projSpeed * (doom.phase === 3 ? 1.15 : 1),
            r: 18, dmg: cfg.doomDmg, life: 4,
          });
        }
      } else {
        // Telegraphed Firewall Pillars (DDoS volley in Phase III!)
        SoundFX.doomCast();
        const count = doom.phase === 3 ? 3 : (doom.phase === 2 ? 2 : 1);
        for (let i = 0; i < count; i++) {
          const hx = Math.max(LEFT_WALL + 40, Math.min(RIGHT_WALL - 40, thor.x + (i - (count - 1) / 2) * 195));
          hazards.push({ x: hx, w: 68, warn: 0.78, active: 0.55, dmg: cfg.doomDmg + 4, hitPlayer: false, color: doom.phase === 3 ? '#ff4d5a' : '#2ee87c' });
        }
      }
    }
  }

  function updateWeatherAndFX(dt) {
    windGust = Math.max(0, windGust - dt * 260);
    thunderFlash = Math.max(0, thunderFlash - dt * 2.2);
    zoomPunch = Math.max(0, zoomPunch - dt * 0.14);
    shakeMag = Math.max(0, shakeMag - dt * 38);

    const baseWind = (currentArena.weather === 'snow' ? 105 : (currentArena.weather === 'rain' ? -150 : 75)) * (doom && doom.phase === 3 ? 1.55 : 1);
    weather.forEach((p) => {
      p.vx *= 0.94;
      const spdY = currentArena.weather === 'rain' ? 680 * p.z : (currentArena.weather === 'snow' ? 92 * p.z : -38 * p.z);
      p.x += (baseWind * p.z + windGust + p.vx) * dt;
      p.y += spdY * dt;
      if (p.y > H + 12) { p.y = -12; p.x = Math.random() * W; }
      if (p.y < -16) { p.y = H + 10; p.x = Math.random() * W; }
      if (p.x > W + 20) p.x = -16;
      if (p.x < -20) p.x = W + 16;
    });

    mist.forEach((m) => {
      m.x += (m.spd + windGust * 0.18) * dt;
      if (m.x > W + m.w * 0.5) m.x = -m.w * 0.6;
    });

    for (let i = bgThunderBolts.length - 1; i >= 0; i--) {
      bgThunderBolts[i].life -= dt;
      if (bgThunderBolts[i].life <= 0) bgThunderBolts.splice(i, 1);
    }
    for (let i = craterMarks.length - 1; i >= 0; i--) {
      craterMarks[i].life -= dt;
      if (craterMarks[i].life <= 0) craterMarks.splice(i, 1);
    }
  }

  function updateCameosAndWorld(dt) {
    const cfg = DIFFICULTIES[difficulty];
    heroCameoTimer -= dt;
    if (heroCameoTimer <= 0) { heroCameoTimer = cfg.heroGap * (0.85 + Math.random() * 0.3); spawnHeroCameo(); }
    villainCameoTimer -= dt;
    if (villainCameoTimer <= 0) { villainCameoTimer = cfg.villainGap * (0.85 + Math.random() * 0.3); spawnVillainCameo(); }

    for (let i = cameos.length - 1; i >= 0; i--) {
      const c = cameos[i];
      c.elapsed += dt; c.life -= dt; c.tickCd -= dt;
      if (c.side === 'hero') {
        if (c.id === 'ironman') {
          c.x += c.vx * dt;
          if (c.elapsed > 0.6 && c.elapsed < 2.4 && c.tickCd <= 0) {
            c.tickCd = 0.22; damageDoom(24, false, doom.x, doom.y - 110); SoundFX.zapTick();
          }
        } else if (c.id === 'cap') {
          if (c.elapsed < 0.85) c.x += c.vx * 0.7 * dt;
          if (!c.acted && c.elapsed >= 0.75) {
            c.acted = true; SoundFX.metalClang();
            projectiles.push({ owner: 'hero', kind: 'shield', x: c.x + c.facing * 42, y: c.y - 80, vx: (doom.x > c.x ? 1 : -1) * 780, vy: 0, r: 24, dmg: 90, life: 2.2, rot: 0, hit: false });
          }
        } else if (c.id === 'hulk') {
          const tx = Math.max(LEFT_WALL + 80, Math.min(RIGHT_WALL - 80, doom.x - c.facing * 88));
          c.x += (tx - c.x) * Math.min(1, dt * 4.5);
          if (!c.acted && c.elapsed > 0.95) {
            c.acted = true; triggerBackgroundThunder(c.x, 0.7); SoundFX.thunderSlam(0.9);
            spawnWord(c.x, GROUND_Y - 220, 'SMASH!', '#73de4b');
            if (Math.abs(doom.x - c.x) < 300) { damageDoom(125, true, doom.x, doom.y - 105); doom.stunTimer = Math.max(doom.stunTimer, 1.1); }
          }
        } else if (c.id === 'sentry') {
          c.x += c.vx * 1.9 * dt;
          if (!c.acted && Math.abs(c.x - doom.x) < 120) {
            c.acted = true; SoundFX.thunderSlam(0.8); triggerBackgroundThunder(doom.x, 0.75);
            damageDoom(130, true, doom.x, doom.y - 110); spawnWord(doom.x, doom.y - 210, 'SOLAR!', '#ffd026');
          }
        } else if (c.id === 'spidey') {
          c.x += c.vx * 1.15 * dt;
          if (!c.acted && c.elapsed > 0.9) { c.acted = true; doom.slowTimer = 3.5; damageDoom(42, false); spawnWord(doom.x, doom.y - 205, 'WEBBED!', '#ffffff'); SoundFX.quickHit(); }
        } else if (c.id === 'witch') {
          c.x += c.vx * 0.55 * dt;
          if (c.elapsed > 0.8 && c.elapsed < 2.6 && c.tickCd <= 0) { c.tickCd = 0.35; damageDoom(38, false); SoundFX.zapTick(); }
        }
      } else {
        c.x += c.vx * 0.8 * dt;
        if (!c.acted && c.elapsed > 0.95) {
          c.acted = true;
          if (c.id === 'thanos') { SoundFX.snap(); spawnWord(c.x, c.y - 200, 'SNAP!', '#ffd60a'); hazards.push({ x: thor.x, w: 92, warn: 0.95, active: 0.45, dmg: 18, hitPlayer: false, color: '#c06bff' }); }
          else if (c.id === 'hela') { SoundFX.doomCast(); const d = thor.x > c.x ? 1 : -1; projectiles.push({ owner: 'doom', kind: 'sword', x: c.x + d * 34, y: c.y - 80, vx: d * 560, vy: 0, r: 16, dmg: 16, life: 3 }); }
          else if (c.id === 'ultron') { SoundFX.zapTick(); const a = Math.atan2((thor.y - 95) - (c.y - 85), thor.x - c.x); projectiles.push({ owner: 'doom', kind: 'laser', x: c.x, y: c.y - 85, vx: Math.cos(a) * 580, vy: Math.sin(a) * 580, r: 14, dmg: 15, life: 3 }); }
          else if (c.id === 'ronan') { SoundFX.thunderSlam(0.6); shockwaves.push({ x: c.x, r: 24, maxR: 720, speed: 420, color: '#b94cff', dmg: 16, hit: false }); }
          else { spawnWord(c.x, c.y - 195, 'PING 999!', '#3ef08a'); hazards.push({ x: thor.x, w: 72, warn: 0.9, active: 0.45, dmg: 14, hitPlayer: false, color: '#3ef08a' }); }
        }
      }
      if (c.life <= 0) cameos.splice(i, 1);
    }

    // Lingering Lightning Storms
    for (let i = storms.length - 1; i >= 0; i--) {
      const s = storms[i]; s.life -= dt; s.tickCd -= dt;
      if (Math.abs(doom.x - s.x) < s.radius + 44) {
        damageDoom(s.dps * dt, true, doom.x, doom.y - 115);
        if (s.tickCd <= 0) { s.tickCd = 0.14; SoundFX.zapTick(); spawnBurst(doom.x, doom.y - 110, '#6ef2ff', 5, 220); }
      }
      if (s.life <= 0) storms.splice(i, 1);
    }

    // Ground Shockwaves (jumpable!)
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.r += sw.speed * dt;
      if (!sw.hit && Math.abs(Math.abs(thor.x - sw.x) - sw.r) < 28 && thor.y > GROUND_Y - 46) {
        sw.hit = true; damageThor(sw.dmg);
      }
      if (sw.r >= sw.maxR) shockwaves.splice(i, 1);
    }

    // Projectiles
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      if (p.kind === 'shield') p.rot += 18 * dt;
      if (p.owner === 'doom' && Math.hypot(p.x - thor.x, p.y - (thor.y - 98)) < p.r + 34) {
        damageThor(p.dmg); projectiles.splice(i, 1); continue;
      } else if (p.owner === 'hero' && !p.hit && Math.hypot(p.x - doom.x, p.y - (doom.y - 115)) < p.r + 48) {
        p.hit = true; p.vx *= -0.85; damageDoom(p.dmg, true); SoundFX.metalClang(); spawnWord(doom.x, doom.y - 210, 'CLANG!', '#ffe359');
      }
      if (p.life <= 0 || p.x < -80 || p.x > W + 80 || p.y > H + 40) projectiles.splice(i, 1);
    }

    // Floor hazards
    for (let i = hazards.length - 1; i >= 0; i--) {
      const h = hazards[i];
      if (h.warn > 0) { h.warn -= dt; if (h.warn <= 0) { SoundFX.doomCast(); shakeMag = Math.max(shakeMag, 6); } }
      else {
        h.active -= dt;
        if (!h.hitPlayer && Math.abs(thor.x - h.x) < h.w * 0.52 && thor.y > GROUND_Y - 210) { h.hitPlayer = true; damageThor(h.dmg); }
        if (h.active <= 0) hazards.splice(i, 1);
      }
    }

    // Crowd Clouds alternating Angels (left) & Hackers (right)!
    crowdTimer -= dt;
    if (crowdTimer <= 0 && crowdClouds.length < 2) {
      crowdTimer = 3.2 + Math.random() * 1.8;
      spawnCrowdCloud(Math.random() < 0.6 ? 'angel' : 'hacker');
    }
    for (let i = crowdClouds.length - 1; i >= 0; i--) {
      crowdClouds[i].life -= dt;
      if (crowdClouds[i].life <= 0) crowdClouds.splice(i, 1);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i]; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += pt.gravity * dt; pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
    for (let i = floatingWords.length - 1; i >= 0; i--) {
      const w = floatingWords[i]; w.life -= dt; w.y -= 32 * dt; w.scale = Math.min(1.12, w.scale + dt * 7);
      if (w.life <= 0) floatingWords.splice(i, 1);
    }

    const tPct = `${Math.max(0, (thor.hp / thor.maxHp) * 100)}%`;
    const dPct = `${Math.max(0, (doom.hp / doom.maxHp) * 100)}%`;
    thorHpFill.style.width = tPct; thorHpTrail.style.width = tPct;
    doomHpFill.style.width = dPct; doomHpTrail.style.width = dPct;
    if (doom.shield > 0) {
      doomShieldShell.classList.remove('hidden');
      doomShieldFill.style.width = `${Math.max(0, (doom.shield / doom.maxShield) * 100)}%`;
    } else doomShieldShell.classList.add('hidden');
  }

  // ============================================================
  // RENDERING — LIVELY WEATHER + THUNDER-REACTIVE ARENA!
  // ============================================================
  function drawArenaBackground(showPlatforms = true) {
    const img = images[currentArena.id];
    if (img && img.complete) ctx.drawImage(img, 0, 0, W, H);
    else { ctx.fillStyle = '#0d111a'; ctx.fillRect(0, 0, W, H); }

    // Phase III apocalyptic Arkham storm tint
    if (doom && doom.phase === 3) {
      ctx.fillStyle = 'rgba(26, 4, 8, 0.32)';
      ctx.fillRect(0, 0, W, H);
    }

    // Thunder-reactive sky illumination across the entire background!
    if (thunderFlash > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = `rgba(140, 232, 255, ${thunderFlash * 0.42})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // Background sky-splitting lightning bolts!
    bgThunderBolts.forEach((b) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, b.life / b.maxLife);
      drawLightningBolt(ctx, b.x1, b.y1, b.x2, b.y2, b.color, b.w, 34, 8);
      ctx.restore();
    });

    // Natural Arena Crowd: Winged Angels (LEFT) & Hooded Hackers (RIGHT)
    drawArenaCrowdLayers(ctx, globalTime, thunderFlash, doom ? doom.phase : 1);

    // Drifting low atmospheric fog / mist sheets
    mist.forEach((m) => {
      const mg = ctx.createRadialGradient(m.x, m.y, 12, m.x, m.y, m.w * 0.5);
      const mc = doom && doom.phase >= 2 ? 'rgba(60, 180, 110,' : 'rgba(180, 200, 225,';
      mg.addColorStop(0, `${mc}${m.alpha})`);
      mg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.ellipse(m.x, m.y, m.w * 0.5, m.h, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Scorched thunder crater glow cracks on the stone floor!
    craterMarks.forEach((c) => {
      const a = Math.max(0, c.life / c.maxLife);
      const cg = ctx.createRadialGradient(c.x, GROUND_Y, 4, c.x, GROUND_Y, c.r);
      cg.addColorStop(0, `rgba(110, 245, 255, ${a * 0.55})`);
      cg.addColorStop(0.5, `rgba(20, 40, 58, ${a * 0.65})`);
      cg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(c.x, GROUND_Y + 4, c.r, c.r * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Subtle stone ledges (only during combat)
    if (showPlatforms) {
      PLATFORMS.forEach((p) => {
        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillRect(p.x + 4, p.y + 6, p.w, p.h + 2);
        ctx.fillStyle = currentArena.platformFill;
        ctx.strokeStyle = '#07080d';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(p.x, p.y, p.w, p.h, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = currentArena.platformEdge;
        ctx.fillRect(p.x + 4, p.y + 2, p.w - 8, 3);
        ctx.restore();
      });
    }
  }

  function drawForegroundWeather() {
    ctx.save();
    if (currentArena.weather === 'rain') {
      ctx.strokeStyle = 'rgba(180, 224, 255, 0.42)';
      weather.forEach((p) => {
        ctx.lineWidth = 1.2 * p.z;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - 10 * p.z + windGust * 0.03, p.y + 24 * p.z);
        ctx.stroke();
      });
    } else if (currentArena.weather === 'snow') {
      weather.forEach((p) => {
        ctx.fillStyle = `rgba(235, 248, 255, ${0.42 + p.z * 0.35})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.8 + p.z * 2.4, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      // Swirling Colosseum warm embers & wind ash!
      weather.forEach((p) => {
        ctx.fillStyle = p.z > 0.85 ? 'rgba(255, 190, 72, 0.65)' : 'rgba(220, 175, 120, 0.28)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.5 + p.z * 2.2, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.restore();
  }

  function drawSingleCameo(c) {
    if (c.id === 'ironman') {
      drawIronMan(ctx, c.x, c.y, c.facing, globalTime);
      if (state === 'playing' && c.elapsed > 0.6 && c.elapsed < 2.4) drawLightningBolt(ctx, c.x + c.facing * 52, c.y - 20, doom.x, doom.y - 110, '#6ef2ff', 5, 8, 4);
    } else if (c.id === 'cap') drawCap(ctx, c.x, c.y, c.facing, globalTime, !c.acted);
    else if (c.id === 'hulk') drawHulk(ctx, c.x, c.y, c.facing, globalTime, !!c.acted || state === 'outro_win');
    else if (c.id === 'sentry') drawSentry(ctx, c.x, c.y, c.facing, globalTime);
    else if (c.id === 'spidey') drawSpiderMan(ctx, c.x, c.y, c.facing, globalTime, c.x + 110 * c.facing, 0);
    else if (c.id === 'witch') {
      drawScarletWitch(ctx, c.x, c.y, c.facing, globalTime);
      if (state === 'playing' && c.elapsed > 0.8 && c.elapsed < 2.6) drawLightningBolt(ctx, c.x + c.facing * 32, c.y - 72, doom.x, doom.y - 115, '#ff3377', 5, 14, 5);
    } else if (c.id === 'thanos') drawThanos(ctx, c.x, c.y, c.facing, globalTime, { scale: 1.15 });
    else if (c.id === 'hela') drawHela(ctx, c.x, c.y, c.facing, globalTime);
    else if (c.id === 'ultron') drawUltron(ctx, c.x, c.y, c.facing, globalTime);
    else if (c.id === 'ronan') drawRonan(ctx, c.x, c.y, c.facing, globalTime);
    else if (c.id === 'loki') drawLoki(ctx, c.x, c.y, c.facing, globalTime, 0.92);
  }

  function renderBattle() {
    ctx.save();
    // Zoom punch + screen shake around center!
    ctx.translate(W / 2, H / 2);
    ctx.scale(1 + zoomPunch, 1 + zoomPunch);
    ctx.translate(-W / 2 + (Math.random() - 0.5) * shakeMag, -H / 2 + (Math.random() - 0.5) * shakeMag);

    drawArenaBackground(true);

    // Crowd comic clouds (Angels & Hackers)
    crowdClouds.forEach((cc) => {
      const fade = cc.life < 0.35 ? cc.life / 0.35 : Math.min(1, (cc.maxLife - cc.life) / 0.14);
      drawCrowdCloud(ctx, cc.x, cc.y + Math.sin(globalTime * 5 + cc.x) * 3, cc.text, {
        bg: cc.bg, fg: cc.fg, tailDir: cc.tailDir, scale: 0.84 + fade * 0.16, fontSize: 14,
      });
    });

    // Contact shadows
    if (thor && doom) {
      [[thor.x, 62], [doom.x, 58]].forEach(([sx, rx]) => {
        ctx.fillStyle = 'rgba(0,0,0,0.58)';
        ctx.beginPath(); ctx.ellipse(sx, GROUND_Y + 6, rx, 13, 0, 0, Math.PI * 2); ctx.fill();
      });
    }

    // Hazards & Shockwaves
    hazards.forEach((h) => {
      const col = h.color || '#2ee87c';
      if (h.warn > 0) {
        ctx.fillStyle = col; ctx.globalAlpha = 0.25 + Math.sin(globalTime * 35) * 0.18;
        ctx.fillRect(h.x - h.w / 2, GROUND_Y - 12, h.w, 16);
        ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
        ctx.strokeRect(h.x - h.w / 2, 100, h.w, GROUND_Y - 100);
        ctx.setLineDash([]); ctx.globalAlpha = 1;
      } else {
        ctx.fillStyle = col; ctx.globalAlpha = 0.72;
        ctx.fillRect(h.x - h.w / 2, 80, h.w, GROUND_Y - 76);
        ctx.fillStyle = '#fff'; ctx.fillRect(h.x - h.w * 0.2, 80, h.w * 0.4, GROUND_Y - 76);
        ctx.globalAlpha = 1;
      }
    });
    shockwaves.forEach((sw) => {
      ctx.save(); ctx.strokeStyle = sw.color; ctx.lineWidth = 8;
      ctx.globalAlpha = Math.max(0, 1 - sw.r / sw.maxR);
      ctx.beginPath(); ctx.arc(sw.x, GROUND_Y - 6, sw.r, Math.PI, 0); ctx.stroke();
      ctx.restore();
    });

    // Mid-fight cameos
    cameos.forEach((c) => {
      drawSingleCameo(c);
      if (c.elapsed > 0.18 && c.elapsed < 2.6) {
        drawCrowdCloud(ctx, c.x, c.y - (c.id === 'hulk' ? 235 : 185), c.quote, { bg: c.side === 'hero' ? '#d9f8ff' : '#ffe3ea', fontSize: 14 });
      }
    });

    // Outro Cameo Celebration / Taunt (6.5s before menu!)
    if ((state === 'outro_win' || state === 'outro_lose') && outroCameo) {
      drawSingleCameo(outroCameo);
      drawCrowdCloud(ctx, outroCameo.x, outroCameo.y - (outroCameo.id === 'hulk' ? 245 : 200), outroCameo.quote, {
        bg: outroCameo.side === 'hero' ? '#fff3b8' : '#ffd8df',
        fontSize: 17, scale: 1.05,
      });
    }

    // MAIN FIGHTERS — HD Painted Thor & Sculpted Arkham Doom!
    if (doom) drawDoomArkham(ctx, doom, globalTime, currentArena.rim);
    if (thor) drawThorHD(ctx, thor, globalTime, currentArena.rim, thorImg);

    // Lingering Power Thunder Pillars!
    storms.forEach((s) => {
      const a = Math.min(1, s.life / 0.25);
      ctx.save(); ctx.globalAlpha = a * 0.65;
      const g = ctx.createLinearGradient(s.x - s.radius * 0.5, 0, s.x + s.radius * 0.5, 0);
      g.addColorStop(0, 'rgba(56,217,245,0)'); g.addColorStop(0.5, 'rgba(160,250,255,0.92)'); g.addColorStop(1, 'rgba(56,217,245,0)');
      ctx.fillStyle = g; ctx.fillRect(s.x - s.radius * 0.65, 0, s.radius * 1.3, GROUND_Y);
      ctx.restore();
      drawLightningBolt(ctx, s.x + (Math.random() - 0.5) * 35, 0, s.x + (Math.random() - 0.5) * 45, GROUND_Y, '#6ef2ff', 5, 28, 8);
    });

    // Projectiles (Phishing Orbs with cyber symbol!)
    projectiles.forEach((p) => {
      if (p.kind === 'shield') drawCapShield(ctx, p.x, p.y, 0.95, p.rot);
      else if (p.kind === 'sword') {
        ctx.save(); ctx.translate(p.x, p.y); ctx.fillStyle = '#0f1c18'; ctx.strokeStyle = '#38ff94'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(p.vx > 0 ? 36 : -36, 0); ctx.lineTo(p.vx > 0 ? -24 : 24, -8); ctx.lineTo(p.vx > 0 ? -24 : 24, 8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      } else if (p.kind === 'laser') {
        ctx.save(); ctx.strokeStyle = '#ff2b3d'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(p.x - p.vx * 0.04, p.y - p.vy * 0.04); ctx.lineTo(p.x + p.vx * 0.04, p.y + p.vy * 0.04); ctx.stroke();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
      } else {
        ctx.save(); ctx.translate(p.x, p.y);
        const og = ctx.createRadialGradient(0, 0, 3, 0, 0, p.r * 1.6);
        og.addColorStop(0, '#d8ffea'); og.addColorStop(0.5, '#2ee87c'); og.addColorStop(1, 'rgba(46,232,124,0)');
        ctx.fillStyle = og; ctx.beginPath(); ctx.arc(0, 0, p.r * 1.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#071c10'; ctx.font = '900 12px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(Math.random() < 0.5 ? '@' : '01', 0, 1);
        ctx.restore();
      }
    });

    particles.forEach((pt) => {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color; ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Lively foreground weather (snow / slanted rain / ash!)
    drawForegroundWeather();

    floatingWords.forEach((w) => {
      ctx.globalAlpha = Math.max(0, Math.min(1, w.life * 2.2));
      drawActionWord(ctx, w.x, w.y, w.word, w.color, w.scale, w.rot);
    });
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  function renderMenuShowcase() {
    drawArenaBackground(false);
    drawThorHD(ctx, { x: 255, y: GROUND_Y + 26, facing: 1, vx: 0, onGround: true, powerCharge: 0.25 + Math.sin(globalTime * 2) * 0.1, attackState: 'idle', scaleX: 1.16, scaleY: 1.16 }, globalTime, currentArena.rim, thorImg);
    drawDoomArkham(ctx, { x: 1025, y: GROUND_Y + 26, facing: -1, casting: false, castGlow: 0.45, scale: 1.38, phase: 2 }, globalTime, currentArena.rim);
    drawForegroundWeather();
  }

  // ============================================================
  // MAIN LOOP
  // ============================================================
  let lastTs = performance.now();
  function frame(ts) {
    const rawDt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    globalTime += rawDt;

    updateWeatherAndFX(rawDt);

    if (state === 'cutscene') {
      Cutscene.update(rawDt);
      Cutscene.render(ctx, throneImg, globalTime, thorImg);
    } else if (state === 'playing') {
      if (hitstop > 0) hitstop -= rawDt;
      else {
        updatePlayer(rawDt);
        updateDoom(rawDt);
        updateCameosAndWorld(rawDt);
      }
      renderBattle();
    } else if (state === 'outro_win' || state === 'outro_lose') {
      // Smoothly slide cameo in and let the 6.5s celebration/taunt play!
      outroTimer -= rawDt;
      if (outroCameo) outroCameo.x += (outroCameo.targetX - outroCameo.x) * Math.min(1, rawDt * 3.8);
      if (Math.random() < 0.04) triggerBackgroundThunder(state === 'outro_win' ? thor.x : doom.x, 0.55);
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i]; pt.x += pt.vx * rawDt; pt.y += pt.vy * rawDt; pt.vy += pt.gravity * rawDt; pt.life -= rawDt;
        if (pt.life <= 0) particles.splice(i, 1);
      }
      renderBattle();
      if (outroTimer <= 0) finishOutro();
    } else if (state === 'paused' || state === 'victory' || state === 'defeat') {
      renderBattle();
    } else {
      if (Math.random() < 0.008) triggerBackgroundThunder(200 + Math.random() * 880, 0.35);
      renderMenuShowcase();
    }

    keysPressed.clear();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
