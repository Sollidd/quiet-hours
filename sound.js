// Every sound is made here in code, so there are no sound files to load.
const Snd = (() => {
  let vol = 1, pan = 0, songT = 0, songK = 0, ambT = 6; const SONG = [329.6, 392, 440, 0, 392, 329.6, 293.7, 0, 261.6, 293.7, 329.6, 392, 329.6, 0, 0, 0, 440, 523.3, 440, 392, 329.6, 0, 293.7, 329.6, 261.6, 0, 220, 246.9, 261.6, 0, 0, 0];
  let ac, out, nbuf, drone, rainG, pulseG, on = true, tension = 0, beatT = 0, pulseT = 0, step = 0;
  function init() {
    if (ac) { ac.resume?.(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    try { ac = new C(); } catch { return; }
    const comp = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = .95 * vol; out.connect(comp); comp.connect(ac.destination);
    nbuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // the low hum that never stops
    drone = ac.createGain(); drone.gain.value = 0; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 170; f.Q.value = 3; f.connect(drone); drone.connect(out);
    for (const [hz, t] of [[41.2, 'sawtooth'], [41.7, 'sawtooth'], [61.4, 'triangle'], [87.6, 'sine']]) { const o = ac.createOscillator(); o.type = t; o.frequency.value = hz; o.connect(f); o.start(); }
    const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = .07; lg.gain.value = 70; l.connect(lg); lg.connect(f.frequency); l.start();
    rainG = ac.createGain(); rainG.gain.value = 0; const n = ac.createBufferSource(), rf = ac.createBiquadFilter(); n.buffer = nbuf; n.loop = true; rf.type = 'bandpass'; rf.frequency.value = 2600; rf.Q.value = .4; n.connect(rf); rf.connect(rainG); rainG.connect(out); n.start();
  }
  const wire = g => { if (Math.abs(pan) > .04 && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(out); } else g.connect(out); };
  const ok = () => ac && on && ac.state === 'running';
  function tone(hz, dur, vol, type = 'sine', to = 0, at = 0) {
    if (!ok()) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(hz, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); wire(g); o.start(t); o.stop(t + dur + .03);
  }
  function hiss(hz, dur, vol, q = 1, type = 'bandpass', at = 0) {
    if (!ok()) return; const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nbuf; f.type = type; f.frequency.value = hz; f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); wire(g); s.start(t, Math.random()); s.stop(t + dur + .03);
  }
  const S = {
    step(v, floor) { const w = { wood: 240, carpet: 150, grass: 700, metal: 900 }[floor] || 420; hiss(w * (.85 + Math.random() * .3), .09, .5 * v, 1.4); if (floor === 'metal') tone(190, .12, .05 * v, 'triangle'); },
    crunch() { for (let i = 0; i < 4; i++) hiss(4200 + Math.random() * 2400, .05, .16, 5, 'bandpass', i * .022); },
    glass() { hiss(5200, .3, .5, 1, 'highpass'); for (let i = 0; i < 7; i++) tone(1900 + Math.random() * 3200, .16, .07, 'triangle', 0, i * .03); },
    throwit() { hiss(900, .16, .12, 2); }, door() { tone(150, .4, .07, 'sawtooth', 96); hiss(320, .2, .3, 2); }, locked() { tone(210, .06, .12, 'square'); tone(180, .06, .12, 'square', 0, .1); },
    pick() { tone(520, .09, .09, 'triangle'); tone(780, .14, .09, 'triangle', 0, .07); }, rummage() { hiss(1100 + Math.random() * 900, .08, .12, 2); },
    click() { tone(1500, .03, .06, 'square'); }, blip() { tone(300 + Math.random() * 40, .03, .02, 'square'); },
    hit() { hiss(300, .16, .9, .8, 'lowpass'); tone(110, .2, .4, 'triangle', 46); }, swing() { hiss(1300, .13, .2, 1.5); }, slash(v) { hiss(5200, v ? .16 : .1, v ? .34 : .16, 1.2, 'highpass'); if (v) { hiss(900, .2, .5, .9); tone(160, .14, .25, 'sawtooth', 60); } }, crack() { hiss(2100, .05, 1, .8); hiss(260, .22, 1, .8, 'lowpass', .015); tone(84, .24, .5, 'triangle', 34); }, thud() { hiss(130, .3, 1, .7, 'lowpass'); tone(66, .25, .4, 'sine', 34); },
    choke() { hiss(700, .3, .12, 3); }, bandage() { hiss(2600, .14, .2, 1); hiss(2200, .2, .2, 1, 'bandpass', .18); },
    huh() { tone(150, .22, .14, 'sawtooth', 210); }, seen() { for (const [h, a] of [[622, 0], [659, .01], [932, .03], [311, 0]]) tone(h, .9, .1, 'sawtooth', h * .94, a); hiss(3000, .5, .22, .6); },
    lost() { tone(196, .8, .06, 'triangle', 130); }, radio() { hiss(2300, .3, .12, 2); hiss(1500, .12, .1, 4, 'bandpass', .24); }, save() { tone(392, .3, .05, 'sine'); tone(587, .5, .05, 'sine', 0, .12); },
    gargle(v = 1) { for (let i = 0; i < 9; i++) tone(74 + Math.random() * 14, .12, .16 * v, 'sawtooth', 60, i * .12); }, horn(v = 1) { for (const h of [98, 99.4, 147, 196.8]) tone(h, 2.1, .2 * v, 'sawtooth', h * .88); hiss(500, 1.8, .3 * v, .6); },
    engine() { for (let i = 0; i < 8; i++) tone(58 + i * 3, .16, .26, 'sawtooth', 0, i * .13); }, die() { tone(220, 1.8, .22, 'sawtooth', 32); hiss(180, 1.3, .7, .7, 'lowpass'); },
    train(v = 1) { hiss(130, 3.4, 1.3 * v, .5, 'lowpass'); hiss(900, 3, .16 * v, .8); for (let i = 0; i < 14; i++) hiss(240, .09, .8 * v, 1, 'lowpass', i * .22); }, warn(v = 1) { tone(311, 1.1, .1 * v, 'sawtooth'); tone(370, 1.1, .09 * v, 'sawtooth'); hiss(90, 1.6, .5 * v, .6, 'lowpass'); }, splash() { hiss(1500, .16, .34, .8); hiss(3800, .1, .14, 1, 'highpass', .03); }, thunder() { hiss(90, 3.2, 1.5, .6, 'lowpass'); hiss(210, 1.2, .7, .6, 'lowpass', .1); hiss(60, 2.6, 1.2, .7, 'lowpass', .7); }, scream() { for (const [x, b, t] of [[880, 1480, .75], [932, 1310, .8], [1245, 1760, .6], [622, 990, .85], [98, 52, .9]]) tone(x, t, .17, 'sawtooth', b); hiss(2600, .7, .9, .5); hiss(5200, .5, .4, .7, 'highpass'); tone(44, 1.1, .7, 'sine', 28); }, stab() { for (const x of [92, 97.5, 184, 277]) tone(x, 1.5, .13, 'sawtooth', x * .97); hiss(200, .5, .8, .6, 'lowpass'); }, dark() { tone(120, .5, .16, 'square', 30); hiss(4000, .12, .2, 2); }, chime() { tone(523, .9, .06, 'sine'); tone(415, 1.2, .06, 'sine', 0, .45); }, rattle() { hiss(700, .12, .1, 3); }, purr() { for (let i = 0; i < 14; i++) tone(48, .05, .16, 'triangle', 0, i * .075); }, inhale() { hiss(1800, .45, .1, .8); }, exhale() { hiss(900, .7, .12, .8); }, beatOnce() { tone(50, .13, .4, 'sine', 36); tone(44, .13, .3, 'sine', 32, .17); },
    note(k, v = 1) { const n = SONG[k % 32]; if (!n) return; tone(n * 2, .9, .07 * v, 'sine'); tone(n * 4.01, .35, .025 * v, 'sine'); },
    music(k) { this.note(k, 1.6); const n = SONG[k % 32]; if (n) { tone(n, .3, .09, 'triangle'); } if (k % 4 === 0) tone([110, 130.8, 98, 110][(k >> 3) % 4], .5, .16, 'triangle'); if (k % 2) hiss(6000, .04, .07, 1, 'highpass'); }
  };
  return {
    ...S, init, set pan(v) { pan = Math.max(-.85, Math.min(.85, v)); },
    menu(dt) { if (!ok()) return; songT -= dt; if (songT <= 0) { songT = .46; S.note(songK++, .8); } },
    ambient(dt, outside) { ambT -= dt; if (ambT > 0 || !ok()) return; ambT = 7 + Math.random() * 13; pan = Math.random() * 1.6 - .8; const r = Math.random(); if (outside) { r < .5 ? hiss(420, 2.4, .1, .8) : tone(330 + Math.random() * 60, .8, .018, 'triangle', 250); } else if (r < .3) { tone(92, .7, .06, 'sawtooth', 70); } else if (r < .55) { hiss(110, .3, .4, .8, 'lowpass'); hiss(100, .3, .3, .8, 'lowpass', .5); } else if (r < .8) { tone(1300, .07, .04, 'sine', 700); tone(1200, .07, .02, 'sine', 700, .22); } else for (let i = 0; i < 5; i++) hiss(2200 + Math.random() * 1600, .16, .035, 4, 'bandpass', i * .17); pan = 0; }, get on() { return on; }, volume(v) { vol = v; on = v > 0; if (out) out.gain.value = .95 * v; }, toggle() { on = !on; if (out) out.gain.value = on ? .9 : 0; return on; }, hush(h) { if (ac) h ? ac.suspend?.() : ac.resume?.(); },
    // near = how close danger is, chase = are you being chased
    tick(dt, near, chase, rain, playing) {
      if (!ac) return; const t = ac.currentTime; drone.gain.setTargetAtTime(playing ? .16 + near * .16 : .1, t, .8); rainG.gain.setTargetAtTime(playing && rain ? .06 : 0, t, .8); if (!playing) return;
      tension += ((chase ? 1 : near) - tension) * Math.min(1, dt * 2); beatT -= dt; if (tension > .25 && beatT <= 0) { beatT = 1.05 - tension * .6; tone(52, .13, .5 * tension, 'sine', 38); tone(46, .13, .4 * tension, 'sine', 34, .17); }
      pulseT -= dt; if (chase && pulseT <= 0) { pulseT = .19; step++; tone([55, 55, 65.4, 55, 58.3, 55, 49, 51.9][step % 8], .17, .22, 'sawtooth'); if (step % 4 === 0) hiss(120, .12, .7, 1, 'lowpass'); if (step % 4 === 2) hiss(1900, .08, .16, 1); }
    }
  };
})();
