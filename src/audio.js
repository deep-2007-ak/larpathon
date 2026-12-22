/* ============================================================
   Procedural Web Audio SFX Engine (No external audio files)
   ============================================================ */
const SoundFX = (() => {
  let ctx = null;
  let enabled = localStorage.getItem('thor_doom_sfx') !== 'off';
  let chargeOsc = null;
  let chargeGain = null;
  let noiseBuf = null;

  function ensure() {
    if (!enabled) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const len = ctx.sampleRate * 1.5;
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function isEnabled() {
    return enabled;
  }

  function setEnabled(val) {
    enabled = !!val;
    localStorage.setItem('thor_doom_sfx', enabled ? 'on' : 'off');
    if (!enabled) stopCharge();
  }

  function toggle() {
    setEnabled(!enabled);
    return enabled;
  }

  function tone(freqStart, freqEnd, dur, type = 'sawtooth', vol = 0.14) {
    const c = ensure();
    if (!c) return;
    const t = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freqStart), t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function noise(dur, filterFreq, vol = 0.18, filterType = 'bandpass') {
    const c = ensure();
    if (!c || !noiseBuf) return;
    const t = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = noiseBuf;
    const f = c.createBiquadFilter();
    f.type = filterType;
    f.frequency.setValueAtTime(filterFreq, t);
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f).connect(g).connect(c.destination);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  function startCharge() {
    const c = ensure();
    if (!c || chargeOsc) return;
    const t = c.currentTime;
    chargeOsc = c.createOscillator();
    chargeGain = c.createGain();
    chargeOsc.type = 'sawtooth';
    chargeOsc.frequency.setValueAtTime(110, t);
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(620, t);
    chargeGain.gain.setValueAtTime(0.001, t);
    chargeGain.gain.linearRampToValueAtTime(0.08, t + 0.08);
    chargeOsc.connect(f).connect(chargeGain).connect(c.destination);
    chargeOsc.start(t);
  }

  function updateCharge(ratio) {
    if (!ctx || !chargeOsc || !chargeGain) return;
    const t = ctx.currentTime;
    chargeOsc.frequency.setTargetAtTime(110 + ratio * 420, t, 0.04);
    chargeGain.gain.setTargetAtTime(0.04 + ratio * 0.09, t, 0.04);
  }

  function stopCharge() {
    if (chargeOsc) {
      try {
        const t = ctx ? ctx.currentTime : 0;
        if (chargeGain && ctx) {
          chargeGain.gain.cancelScheduledValues(t);
          chargeGain.gain.setValueAtTime(0.001, t);
        }
        chargeOsc.stop();
        chargeOsc.disconnect();
      } catch (_) {}
      chargeOsc = null;
      chargeGain = null;
    }
  }

  function quickSwing() {
    noise(0.11, 1400, 0.14, 'bandpass');
    tone(440, 170, 0.12, 'triangle', 0.1);
  }

  function quickHit() {
    noise(0.09, 2600, 0.16, 'highpass');
    tone(320, 90, 0.1, 'square', 0.1);
  }

  function thunderSlam(power = 1) {
    const p = Math.max(0.35, Math.min(1.5, power));
    noise(0.45 * p, 950, 0.28 * Math.min(1, p), 'lowpass');
    noise(0.18, 3400, 0.18, 'highpass');
    tone(140 + 40 * p, 32, 0.42 * p, 'sawtooth', 0.22);
    tone(95, 28, 0.52 * p, 'sine', 0.26);
  }

  function zapTick() {
    tone(900 + Math.random() * 500, 220, 0.06, 'sawtooth', 0.045);
  }

  function jump() {
    tone(180, 420, 0.11, 'sine', 0.08);
  }

  function dodge() {
    noise(0.14, 900, 0.12, 'bandpass');
    tone(360, 120, 0.12, 'triangle', 0.07);
  }

  function playerHurt() {
    tone(190, 58, 0.22, 'sawtooth', 0.18);
    noise(0.14, 600, 0.16, 'lowpass');
  }

  function doomCast() {
    tone(520, 140, 0.24, 'square', 0.09);
    noise(0.12, 1800, 0.08, 'bandpass');
  }

  function shieldBreak() {
    noise(0.28, 4200, 0.22, 'highpass');
    tone(860, 120, 0.3, 'sawtooth', 0.18);
  }

  function cameoHero() {
    tone(330, 660, 0.18, 'triangle', 0.12);
    setTimeout(() => tone(495, 990, 0.2, 'triangle', 0.1), 85);
  }

  function cameoVillain() {
    tone(185, 92, 0.24, 'sawtooth', 0.12);
    setTimeout(() => tone(155, 70, 0.26, 'square', 0.09), 90);
  }

  function metalClang() {
    tone(1180, 620, 0.22, 'square', 0.11);
    tone(1740, 920, 0.16, 'triangle', 0.09);
  }

  function snap() {
    noise(0.06, 4800, 0.24, 'highpass');
    tone(130, 30, 0.5, 'sine', 0.26);
  }

  function victory() {
    const notes = [261.6, 329.6, 392.0, 523.3];
    notes.forEach((n, i) => {
      setTimeout(() => tone(n, n * 1.01, 0.36, 'triangle', 0.14), i * 100);
    });
  }

  function defeat() {
    const notes = [220, 196, 174.6, 110];
    notes.forEach((n, i) => {
      setTimeout(() => tone(n, n * 0.96, 0.4, 'sawtooth', 0.11), i * 135);
    });
  }

  return {
    ensure, isEnabled, setEnabled, toggle,
    startCharge, updateCharge, stopCharge,
    quickSwing, quickHit, thunderSlam, zapTick,
    jump, dodge, playerHurt, doomCast, shieldBreak,
    cameoHero, cameoVillain, metalClang, snap,
    victory, defeat,
  };
})();
