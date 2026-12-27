// Weapons, killing, and holding the closet door shut.
/* ---------- weapons: how hard, how fast, how loud ---------- */
const ARMS = {
  wrench: { name: 'Heavy wrench', icon: 'I_pipe', uses: 16, dmg: 2, cool: .4, reach: 42, wide: 1.25, loud: 150, kill: .55, len: 24, col: ['#c9d0d8', '#7f8a96', '#3a424c'], w: 3 },
  bat: { name: 'Baseball bat', icon: 'I_bat', uses: 24, dmg: 2, cool: .46, reach: 48, wide: 1.6, loud: 165, kill: .6, len: 32, col: ['#e2b878', '#b07a40', '#4a2e18'], w: 4 },
  knife: { name: 'Kitchen knife', icon: 'I_knife', uses: 20, dmg: 2, cool: .28, reach: 38, wide: 1.2, loud: 85, kill: .32, len: 19, col: ['#f2f6fa', '#b4bfca', '#2a2420'], w: 2, blade: 1 }
};
const armed = () => S.bag.pipe > 0 ? ARMS[S.bag.arm] || ARMS[S.bag.pipe > 8 ? 'bat' : 'wrench'] : null;
function takeArm(k) { const w = ARMS[k]; S.bag.arm = k; S.bag.pipe = Math.min(40, (S.bag.pipe || 0) + w.uses); bagToast(w.icon, `${w.name}, ${S.bag.pipe} hits`); drawBag(); if (!store.armTip) { store.armTip = 1; tip(touch ? 'Tap the big button again and again to keep hitting. From behind, hold it to kill quietly.' : `Press ${keyA('use')} again and again to keep hitting. From behind, hold it to kill quietly.`, 7); } }

/* ---------- blood ---------- */
function spray(x, y, a, n, up = 42) { if (store.noblood) return; for (let i = 0; i < n; i++) S.bits.push({ x, y: y - up + rnd(-6, 6), vx: Math.cos(a) * rnd(30, 150) + rnd(-40, 40), vy: Math.sin(a) * 50 + rnd(-110, 20), t: rnd(.4, .8), c: i % 3 ? '#7e1a16' : i % 2 ? '#a82c22' : '#d0483a' }); }
function pool(e) { for (const [t, r] of [[.35, 9], [.9, 13], [1.7, 17], [2.8, 21]]) later(t, () => { if (e.st === 'down') splat(e.x + 8, e.y + 2, r); }); }
// The last hit. Everything holds still for a blink so it lands.
function slay(e, a = P.a, quiet) { const w = armed(); drop(e); S.kills = (S.kills || 0) + 1; e.kx = Math.cos(a) * (quiet ? 40 : 230); e.ky = Math.sin(a) * (quiet ? 30 : 200); spray(e.x, e.y, a, quiet ? 18 : 34); splat(e.x + Math.cos(a) * 18, e.y + 4, 13, Math.cos(a) * 42, Math.sin(a) * 26); splat(e.x + 6, e.y + 2, 8); pool(e); w?.blade ? Snd.slash(1) : Snd.crack(); Snd.thud(); S.stop = quiet ? .05 : .11; shake = quiet ? 3 : 8; buzz(quiet ? 40 : [30, 20, 80]); }

/* ---------- swinging ---------- */
function strike() {
  if (P.cool > 0 || P.lock > 0) { if (P.cool < .45) P.buf = S.t + .35; return; } P.buf = 0; const w = armed(); if (!w && P.st < .08) return tip('Out of breath.');
  P.combo = S.t - (P.lastHit ?? -9) < 1.1 ? (P.combo + 1) % 3 : 0; P.lastHit = S.t; const last = P.combo === 2; P.cool = w ? w.cool * (last ? 1.35 : 1) : .62; P.swing = w ? .3 : .34; P.swingA = P.a; P.swingT = 0; P.anim = !w ? 'K1' : P.combo === 1 ? 'P2' : 'P1'; P.at = 0;
  // turn to whoever is closest in front, and step into it
  const reach = w ? w.reach : 42, wide = w ? w.wide : 1.35; let near = null, nd = reach + (w ? 26 : 8); for (const e of S.foes) { const d = dist(e, P); if (e.st === 'down' || e.st === 'free' || d > nd || Math.abs(turn(P.a, Math.atan2(e.y - P.y, e.x - P.x))) > 1.9) continue; nd = d; near = e; }
  if (near) P.a = P.swingA = Math.atan2(near.y - P.y, near.x - P.x); { const v = near ? clamp((nd - 22) * 9, 0, 380) : 60; P.kx = Math.cos(P.a) * v; P.ky = Math.sin(P.a) * v; } w?.blade ? Snd.slash(0) : Snd.swing(); if (!w) P.st = Math.max(0, P.st - .08); let hit = 0;
  for (const e of S.foes) { if (e.st === 'down' || e.st === 'free' || dist(e, P) > reach && !(e === near && clear(P, e)) || Math.abs(turn(P.a, Math.atan2(e.y - P.y, e.x - P.x))) > wide) continue; hit = 1; if (e.k === 'warden') { bark(e, 'HA.', 'hot'); e.st = 'charge'; e.tx = P.x; e.ty = P.y; e.keep = 4; continue; }
    const a = P.a; e.hitT = 0; e.at = 0; e.aw = 1; e.cool = Math.max(e.cool, .5);
    if (w) { e.hp -= last ? w.dmg + 1 : w.dmg; e.stun = last ? 1.7 : 1.1; e.kx = Math.cos(a) * (last ? 230 : 62); e.ky = Math.sin(a) * (last ? 230 : 62); splat(e.x + Math.cos(a) * 14, e.y + 4, 8, Math.cos(a) * 26, Math.sin(a) * 16); spray(e.x, e.y, a, 16); if (e.hp <= 0) slay(e, a); }
    else { e.stun = 2.8; e.kx = Math.cos(a) * 300; e.ky = Math.sin(a) * 300; } }
  if (hit) { if (w) { S.stop = Math.max(S.stop || 0, .05); w.blade ? Snd.slash(1) : Snd.hit(); } else { Snd.hit(); P.tired = false; } shake = Math.max(shake, 5); buzz(40); noise(P.x, P.y, w ? w.loud : 120); if (w && --S.bag.pipe <= 0) { S.bag.pipe = 0; tip('It broke.'); Snd.thud(); } drawBag(); }
}
// The weapon itself: carried across the back, and swung through an arc with a streak behind it.
function drawArm() {
  const w = armed(); if (!w || P.hide || P.drag || mode === 'dead' || CUT) return; const X = Math.round(P.x - cam.x), Y = Math.round(P.y - cam.y); const px = (x, y, s, c) => { g.fillStyle = c; g.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), s, s); };
  const bar = (x, y, a, sq) => { const cx = Math.cos(a), cy = Math.sin(a) * sq; for (const [o, k] of [[2, 2], [0, 0]]) for (let i = 0; i <= w.len; i++) { const grip = i < w.len * .32, s = Math.max(2, w.blade ? grip ? 2 : 2 : grip ? 2 : S.bag.arm === 'bat' ? 2 + Math.round(i / w.len * 2.4) : i > w.len - 5 ? 5 : 2); px(x + cx * i, y + cy * i, s + o, k ? '#0c0a0e' : grip ? w.col[2] : i % 3 ? w.col[0] : w.col[1]); } };
  if (P.swing > 0) { const t = clamp(P.swingT / .2, 0, 1), dir = P.combo === 1 ? -1 : 1, k = 1 - (1 - t) ** 3, a = P.swingA + dir * (-1.7 + k * 3), hx = X + Math.cos(P.swingA) * 9, hy = Y - 34 + Math.sin(P.swingA) * 5; if (t < 1) { const r = w.len + 5; for (let i = 0; i < 15; i++) { const q = a - dir * i * .1; g.globalAlpha = (1 - i / 15) * .5 * (1 - t * .5); for (const z of [0, 3, 6]) px(hx + Math.cos(q) * (r - z), hy + Math.sin(q) * (r - z) * .72, 3, z ? '#cfd8e6' : '#ffffff'); } g.globalAlpha = 1; } bar(hx, hy, a, .72); return; }
  if (P.grab) { bar(X + Math.cos(P.a) * 6, Y - 34, P.a - .5, .6); return; } if (P.lock > 0 || P.anim === 'use') return; const [f, flip] = face(P.a), b = ['walk', 'run'].includes(P.anim) ? Math.round(Math.sin(P.at * 12)) : 0; if (f >= 2) { const s = flip ? -1 : 1; bar(X - s * (f === 4 ? 8 : 9), Y - 26 + b, f === 4 ? -.85 : s > 0 ? -1.9 : -1.24, 1); }
}

/* ---------- somebody is pulling at the closet door ---------- */
const QTE = { easy: [2, 7, .34, .75], normal: [3, 6.5, .27, .95], hard: [4, 6, .2, 1.2] };
function pull(e) { if (P.qte || !P.hide) return; const [need, time, zone, v] = QTE[store.diff] || QTE.normal; e.st = 'pry'; e.stun = 0; e.hitT = 0; e.path = null; P.qte = { e, n: 0, need, t: time, max: time, p: 0, d: 1, z: .55, zone, v, down: act.on, shake: 0 }; P.held = 0; Snd.stab(); shake = 6; buzz([40, 40, 80]); $('qteT').textContent = 'Hold the door!'; $('qteH').textContent = touch ? 'Tap when the light is in the gold' : `Press ${keyA('use')} when the light is in the gold`; $('qte').hidden = false; qteDots(); }
function qteDots() { const q = P.qte; $('qteN').innerHTML = Array.from({ length: q.need }, (_, i) => `<i class="${i < q.n ? 'on' : ''}"></i>`).join(''); $('qteZ').style.left = (q.z - q.zone / 2) * 100 + '%'; $('qteZ').style.width = q.zone * 100 + '%'; }
function qteTick(dt) {
  const q = P.qte; if (!q) return; if (q.e.st !== 'pry' || !P.hide) return qteEnd(); q.t -= dt; q.p += q.d * q.v * dt; if (q.p > 1) { q.p = 1; q.d = -1; } if (q.p < 0) { q.p = 0; q.d = 1; } q.rat = (q.rat || 0) - dt; if (q.rat <= 0) { q.rat = .34; Snd.rattle(); } const press = q.tap || act.on && !q.down && S.t - (q.hitAt || -9) > .12; if (press) q.hitAt = S.t; q.down = act.on; q.tap = 0; act.used = true; $('qteM').style.left = q.p * 100 + '%'; $('qteB').style.width = clamp(q.t / q.max, 0, 1) * 100 + '%';
  if (press) { if (Math.abs(q.p - q.z) < q.zone / 2 + .025) { q.n++; q.v *= 1.12; Snd.thud(); Snd.note(q.n, 1.6); shake = 4; buzz(30); q.z = q.z > .5 ? rnd(.18, .42) : rnd(.58, .82); $('qte').className = 'good'; if (q.n >= q.need) return qteWin(); qteDots(); } else { q.t -= 1; Snd.locked(); shake = 7; buzz(80); $('qte').className = 'bad'; } setTimeout(() => $('qte').className = '', 160); }
  if (q.t <= 0) { const e = q.e; qteEnd(); leave(); P.qteOut = 0; if (e.k === 'warden') { e.st = 'patrol'; e.stun2 = 1.2; } else { chase(e); e.cool = 1.1; } hurt(e.o.dmg, e); }
}
function qteEnd() { P.qte = null; $('qte').hidden = true; act.used = true; }
// Won: the door flies open into them, and Casey has a head start.
function qteWin() { const e = P.qte.e; qteEnd(); leave(); const a = Math.atan2(e.y - P.y, e.x - P.x) || 1.57; P.a = a; P.swing = .3; P.swingA = a; P.swingT = .3; P.anim = 'K1'; P.at = 0; P.safe = 1.2; P.st = 1; P.tired = false; e.st = 'alert'; e.at = 0; e.stun = 3.4; e.kx = Math.cos(a) * 320; e.ky = Math.sin(a) * 320; e.aw = .8; bark(e, 'NNGH!', 'hot'); Snd.door(); Snd.hit(); shake = 10; S.stop = .08; noise(P.x, P.y, 110); tip('Run!', 2); }

/* ---------- getting unstuck ---------- */
const openAt = (x, y) => !blocked(x, y, 8);
function freeSpot(x, y) { if (openAt(x, y)) return [x, y]; for (let r = 6; r < 200; r += 6) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, q = [x + Math.cos(a) * r, y + Math.sin(a) * r]; if (openAt(...q)) return q; } return [x, y]; }
// Back to somewhere Casey really walked a few seconds ago, with nothing holding on to her.
function unstick() { hideAll(); $('play').hidden = false; mode = 'play'; if (P.qte) qteEnd(); P.hide = P.drag = P.grab = null; P.lock = P.swing = P.kx = P.ky = P.vx = P.vy = 0; P.anim = 'idle'; act.on = false; act.used = false; const tr = S.trail || []; const q = tr.length > 2 ? tr[tr.length - 3] : tr[0] || [P.x, P.y];[P.x, P.y] = freeSpot(...q); P.safe = 2.5; cam.x = P.x - VW / 2; cam.y = P.y - 22 - VH / 2; $('fade').className = ''; void $('fade').offsetWidth; $('fade').className = 'on'; tip('Moved you back a few steps.'); }
function ago(t) { const m = Math.round((Date.now() - t) / 6e4); return !t ? '' : m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : 'a while ago'; }

/* ---------- pictures for the weapons, added to the sheet of props ---------- */
function addArt() {
  const src = IMG.props, [c, x] = mk(); c.width = src.width; c.height = src.height + 30; x.drawImage(src, 0, 0); const Y = src.height + 2, put = (n, X, rows, pal) => { rows.forEach((r, j) => [...r].forEach((ch, i) => { if (pal[ch]) { x.fillStyle = pal[ch]; x.fillRect(X + i, Y + j, 1, 1); } })); const w = rows[0].length, h = rows.length; PROP[n] = { q: [X, Y, w, h, -Math.floor(w / 2), -h], s: 0 }; };
  const diag = (n, len, fat, head) => { const N = len + 6, a = Array.from({ length: N }, () => Array(N).fill('.')); const set = (i, j, k) => { if (a[j]?.[i] !== undefined) a[j][i] = k; }; const body = []; for (let i = 0; i < len; i++) { const f = fat(i); for (let k = -f; k <= f; k++) body.push([3 + i + (k > 0 ? 0 : -k), N - 4 - i + (k > 0 ? k : 0), i, k]); } for (const [i, j] of body) for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) set(i + u, j + v, 'o'); for (const [i, j, t, k] of body) set(i, j, head(t, k)); return a.map(r => r.join('')); };
  put('I_bat', 2, diag('bat', 17, i => i < 6 ? 0 : i < 11 ? 1 : 2, (i, k) => i < 6 ? 'd' : k < 0 ? 'a' : k > 0 ? 'c' : 'b'), { o: '#120c0a', a: '#eccb92', b: '#d09a5a', c: '#a06c38', d: '#4a2e18' });
  put('I_knife', 32, diag('knife', 15, i => i < 5 ? 0 : i < 13 ? 1 : 0, (i, k) => i < 5 ? 'd' : k < 0 ? 'a' : k > 0 ? 'c' : 'b'), { o: '#0e0e14', a: '#ffffff', b: '#d2dae2', c: '#8f9ba8', d: '#4a3020' });
  put('I_pipe', 60, diag('pipe', 16, i => i > 11 ? 2 : i > 9 ? 1 : 0, (i, k) => i > 13 && !k ? 'o' : k < 0 ? 'a' : k > 0 ? 'c' : i < 4 ? 'c' : 'b'), { o: '#0c0e14', a: '#e0e6ec', b: '#a9b4c0', c: '#6a7683' }); IMG.props = c;
}
