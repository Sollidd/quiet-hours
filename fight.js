// Weapons, killing, and holding the closet door shut.
/* ---------- weapons: how hard, how fast, how loud ---------- */
const ARMS = {
  wrench: { name: 'Heavy wrench', say: 'wrench', icon: 'I_pipe', uses: 16, dmg: 2, cool: .4, reach: 42, wide: 1.25, loud: 150, kill: .55, len: 24, col: ['#c9d0d8', '#7f8a96', '#3a424c'], w: 3 },
  bat: { name: 'Baseball bat', say: 'bat', icon: 'I_bat', uses: 24, dmg: 2, cool: .46, reach: 48, wide: 1.6, loud: 165, kill: .6, len: 32, col: ['#e2b878', '#b07a40', '#4a2e18'], w: 4 },
  knife: { name: 'Kitchen knife', say: 'knife', icon: 'I_knife', uses: 20, dmg: 2, cool: .28, reach: 38, wide: 1.2, loud: 85, kill: .32, len: 19, col: ['#f2f6fa', '#b4bfca', '#2a2420'], w: 2, blade: 1 }
};
const armed = () => S.bag.pipe > 0 ? ARMS[S.bag.arm] || ARMS[S.bag.pipe > 8 ? 'bat' : 'wrench'] : null;
// Casey carries one of each kind. S.bag.kit = hits left in each, S.bag.arm = the one in her hands ('' for bare hands), S.bag.pipe = hits left in that one.
const kitOf = () => S.bag.kit || (S.bag.pipe > 0 ? { [S.bag.arm || (S.bag.pipe > 8 ? 'bat' : 'wrench')]: S.bag.pipe } : {}), carried = () => Object.keys(ARMS).filter(k => kitOf()[k] > 0);
const hold_arm = k => { S.bag.kit = kitOf(); S.bag.arm = k; S.bag.pipe = S.bag.kit[k] || 0; drawBag(); };
function useUp() { const k = S.bag.arm || carried()[0], n = S.bag.pipe - 1; S.bag.kit = { ...kitOf(), [k]: n }; S.bag.arm = k; S.bag.pipe = n; if (n === 3) tip('Three hits left before it breaks.', 3); if (n <= 0) { Snd.thud(); const q = carried()[0] || ''; hold_arm(q); tip(q ? `It broke. You still have the ${ARMS[q].say}.` : 'It broke.'); } }
function swapArm() { if (mode !== 'play' || P.hide || P.grab || P.swing > 0) return; const l = ['', ...carried()]; if (l.length < 2) return tip('No weapon yet.'); const now = armed() ? S.bag.arm || carried()[0] : ''; hold_arm(l[(l.indexOf(now) + 1) % l.length]); Snd.click(); }
function takeArm(k) { const w = ARMS[k], n = Math.min(40, (kitOf()[k] || 0) + w.uses); S.bag.kit = { ...kitOf(), [k]: n }; hold_arm(k); bagToast(w.icon, `${w.name}, ${S.bag.pipe} hits`); drawBag(); 
  // what this one is good at, the first time you hold it
  const say = { wrench: 'Heavy wrench. 16 hits before it breaks.', bat: 'Baseball bat. Longest reach, but loud.', knife: 'Kitchen knife. Fast and quiet. Best from behind.' }[k], first = !store.armTip, fresh = !(store.armK ||= {})[k]; store.armTip = store.armK[k] = 1;
  if (first) tip(touch ? 'Keep tapping the big button to hit. From behind, hold it to kill quietly.' : `Keep pressing ${keyA('use')} to hit. From behind, hold it to kill quietly.`, 7);
  if (first) later(7.5, () => tip(say, 5)); else if (fresh) tip(say + (touch ? ' Switch with the round button at the top.' : ` Press ${keyA('arm')} to switch.`), 6);
}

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
  if (hit) { if (w) { S.stop = Math.max(S.stop || 0, .05); w.blade ? Snd.slash(1) : Snd.hit(); } else { Snd.hit(); P.tired = false; } shake = Math.max(shake, 5); buzz(40); noise(P.x, P.y, w ? w.loud : 120); if (w) useUp(); drawBag(); }
}
// The weapon itself. It is always in her fist: two hands on it, ready, when she stands or moves, and following the punching hand when she swings.
const held = () => P && armed() && IMG.armed && !CUT && !P.hide && !P.drag && !P.grab && !(P.swing > 0) && mode !== 'dead' && ['idle', 'walk', 'run'].includes(P.anim);
const FIST = { P1: [[[-1, -13], [-9, -3], [-18, -14], [-5, -9]], [[6, -16], [7, -3], [0, -7], [13, -14]], [[9, -22], [20, -13], [18, -14], [21, -28]], [[11, -19], [21, -31], [26, -32], [18, -44]], [[11, -31], [9, -44], [18, -51], [5, -52]]],
  P2: [[[-10, -32], [8, -1], [23, -13], [15, -16]], [[7, -6], [23, -13], [27, -35], [22, -32]], [[18, -17], [24, -32], [19, -20], [16, -34]], [[18, -32], [15, -34], [16, -33], [13, -30]], [[10, -30], [-12, -33], [-23, -46], [-14, -49]]] };
const GRIP = [[-2, -27, -.75], [4, -27, -.95], [6, -32, -1.2], [9, -28, -1.1], [9, -34, -1.25]], NUDGE = new Map();
// Her torch poses again, with both hands free for the weapon. Also notes how far each step moves her chest, so the weapon moves with it.
function armedArt() {
  const A = ACT['casey'], src = IMG['casey'], [c, x] = mk(); c.width = src.width; c.height = src.height; x.drawImage(src, 0, 0); const im = x.getImageData(0, 0, c.width, c.height), old = new Uint32Array(im.data.buffer.slice(0)), out = new Uint32Array(im.data.buffer), W = c.width;
  const get = (q, a, b) => { const u = a - q[4], v = b - q[5]; return u < 0 || v < 0 || u >= q[2] || v >= q[3] ? 0 : old[(q[1] + v) * W + q[0] + u]; };
  for (let f = 0; f < 5; f++) { const T0 = A.q[A.a['tidle' + f].f[0]], I0 = A.q[A.a['idle' + f].f[0]], diff = []; for (let b = -70; b < 10; b++) for (let a = -40; a < 40; a++) { const p = get(I0, a, b); if (p !== get(T0, a, b)) diff.push([a, b, p]); }
    for (const n of ['tidle', 'twalk', 'trun']) for (const i of A.a[n + f].f) { const q = A.q[i], dy = q[5] - T0[5]; let best = 1e9, dx = 0; for (let d = -14; d <= 14; d++) { let s = 0; for (let b = 0; b < 26; b += 2) for (let a = -16; a < 16; a++) if (get(T0, a, T0[5] + b) !== get(q, a + d, q[5] + b)) s++; if (s < best) { best = s; dx = d; } } NUDGE.set(q, [dx, dy]);
      for (const [a, b, p] of diff) { const u = a + dx - q[4], v = b + dy - q[5]; if (u >= 0 && v >= 0 && u < q[2] && v < q[3]) out[(q[1] + v) * W + q[0] + u] = p; } } }
  x.putImageData(im, 0, 0); IMG.armed = c;
}
function drawArm(low) {
  const w = armed(); if (!w || P.hide || P.drag || P.grab || mode === 'dead' || CUT) return; const X = Math.round(P.x - cam.x), Y = Math.round(P.y - cam.y), [f, flip] = face(P.a), s = flip ? -1 : 1; const px = (x, y, s, c) => { g.fillStyle = c; g.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), s, s); };
  const bar = (x, y, a, sq) => { const cx = Math.cos(a), cy = Math.sin(a) * sq; for (const [o, k] of [[2, 2], [0, 0]]) for (let i = -4; i <= w.len - 4; i++) { const grip = i < w.len * .22, s = Math.max(2, grip ? 2 : w.blade ? 2 : S.bag.arm === 'bat' ? 2 + Math.round(i / w.len * 2.6) : i > w.len - 9 ? 5 : 2); px(x + cx * i, y + cy * i, s + o, k ? '#0c0a0e' : grip ? w.col[2] : i % 3 ? w.col[0] : w.col[1]); } };
  const fist = (x, y) => { const n = wearing(); px(x, y, 6, '#140a08'); px(x, y, 4, n ? '#3a3e58' : '#7d4526'); px(x - 1, y - 1, 2, n ? '#565c80' : '#a4633a'); };
  if (P.swing > 0) { const pose = FIST[P.anim]; if (!pose) return; const t = clamp(P.swingT / .2, 0, 1), dir = P.combo === 1 ? -1 : 1, k = 1 - (1 - t) ** 3, a = P.swingA + dir * (-1.7 + k * 2.3), h = pose[f][Math.min(3, Math.floor(P.at * 15))], hx = X + h[0] * s, hy = Y + h[1];
    if (t < 1) { const r = w.len; for (let i = 0; i < 15; i++) { const q = a - dir * i * .1; g.globalAlpha = (1 - i / 15) * .5 * (1 - t * .5); for (const z of [0, 3, 6]) px(hx + Math.cos(q) * (r - z), hy + Math.sin(q) * (r - z) * .8, 3, z ? '#cfd8e6' : '#ffffff'); } g.globalAlpha = 1; } bar(hx, hy, a, .8); fist(hx, hy); return; }
  if (!held()) return; const [q] = frame(P), d = NUDGE.get(q) || [0, 0], G = GRIP[f], h = q[3], cut = Math.round(h * .62), drop = low ? h - cut - Math.round((h - cut) * .52) + 3 : 0, hx = X + s * (G[0] + d[0] + (low ? 1 : 0)), hy = Y + G[1] + d[1] + drop, a = G[2] + (P.anim === 'idle' ? Math.sin(T * 2) * .03 : Math.sin(P.at * 12) * .06);
  bar(hx, hy, flip ? Math.PI - a : a, 1); if (f < 3) fist(hx, hy); if (P.torch && S.bag.batt > 0 && f < 3) { const l = [[5, -34], [2, -33], [2, -28]][f]; px(X + s * (l[0] + d[0]), Y + l[1] + d[1] + drop, 5, '#1a1a20'); px(X + s * (l[0] + d[0]), Y + l[1] + d[1] + drop, 3, '#fff3c0'); }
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
function qteWin() { const e = P.qte.e; qteEnd(); leave(); const a = Math.atan2(e.y - P.y, e.x - P.x) || 1.57; P.a = a; P.swing = .3; P.swingA = a; P.swingT = .3; P.anim = 'K1'; P.at = 0; P.safe = 1.2; P.noHide = S.t + 1.5; P.st = 1; P.tired = false; e.st = 'alert'; e.at = 0; e.stun = 3.4; e.kx = Math.cos(a) * 320; e.ky = Math.sin(a) * 320; e.aw = .8; bark(e, 'NNGH!', 'hot'); Snd.door(); Snd.hit(); shake = 10; S.stop = .08; noise(P.x, P.y, 110); tip('Run!', 2); }

/* ---------- getting unstuck ---------- */
const openAt = (x, y) => !blocked(x, y, 8);
function freeSpot(x, y) { if (openAt(x, y)) return [x, y]; for (let r = 6; r < 200; r += 6) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, q = [x + Math.cos(a) * r, y + Math.sin(a) * r]; if (openAt(...q)) return q; } return [x, y]; }
// Back to somewhere Casey really walked a few seconds ago, with nothing holding on to her.
function unstick() { hideAll(); $('play').hidden = false; mode = 'play'; if (P.qte) qteEnd(); P.hide = P.drag = P.grab = null; P.lock = P.swing = P.kx = P.ky = P.vx = P.vy = 0; P.anim = 'idle'; act.on = false; act.used = false; const tr = S.trail || []; const q = tr.length > 2 ? tr[tr.length - 3] : tr[0] || [P.x, P.y];[P.x, P.y] = freeSpot(...q); P.safe = 2.5; cam.x = P.x - VW / 2; cam.y = P.y - 22 - VH / 2; $('fade').className = ''; void $('fade').offsetWidth; $('fade').className = 'on'; tip('Moved you back a few steps.'); }
function ago(t) { const m = Math.round((Date.now() - t) / 6e4); return !t ? '' : m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : 'a while ago'; }

/* ---------- pictures for the weapons, added to the sheet of props ---------- */
function addArt() {
  armedArt();
  const src = IMG.props, [c, x] = mk(); c.width = src.width; c.height = src.height + 30; x.drawImage(src, 0, 0); const Y = src.height + 2, put = (n, X, rows, pal) => { rows.forEach((r, j) => [...r].forEach((ch, i) => { if (pal[ch]) { x.fillStyle = pal[ch]; x.fillRect(X + i, Y + j, 1, 1); } })); const w = rows[0].length, h = rows.length; PROP[n] = { q: [X, Y, w, h, -Math.floor(w / 2), -h], s: 0 }; };
  const diag = (n, len, fat, head) => { const N = len + 6, a = Array.from({ length: N }, () => Array(N).fill('.')); const set = (i, j, k) => { if (a[j]?.[i] !== undefined) a[j][i] = k; }; const body = []; for (let i = 0; i < len; i++) { const f = fat(i); for (let k = -f; k <= f; k++) body.push([3 + i + (k > 0 ? 0 : -k), N - 4 - i + (k > 0 ? k : 0), i, k]); } for (const [i, j] of body) for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) set(i + u, j + v, 'o'); for (const [i, j, t, k] of body) set(i, j, head(t, k)); return a.map(r => r.join('')); };
  put('I_bat', 2, diag('bat', 17, i => i < 6 ? 0 : i < 11 ? 1 : 2, (i, k) => i < 6 ? 'd' : k < 0 ? 'a' : k > 0 ? 'c' : 'b'), { o: '#120c0a', a: '#eccb92', b: '#d09a5a', c: '#a06c38', d: '#4a2e18' });
  put('I_knife', 32, diag('knife', 15, i => i < 5 ? 0 : i < 13 ? 1 : 0, (i, k) => i < 5 ? 'd' : k < 0 ? 'a' : k > 0 ? 'c' : 'b'), { o: '#0e0e14', a: '#ffffff', b: '#d2dae2', c: '#8f9ba8', d: '#4a3020' });
  put('I_pipe', 60, diag('pipe', 16, i => i > 11 ? 2 : i > 9 ? 1 : 0, (i, k) => i > 13 && !k ? 'o' : k < 0 ? 'a' : k > 0 ? 'c' : i < 4 ? 'c' : 'b'), { o: '#0c0e14', a: '#e0e6ec', b: '#a9b4c0', c: '#6a7683' }); put('I_katana', 88, diag('katana', 21, i => i === 6 ? 1 : 0, (i, k) => i < 6 ? i % 2 ? 'd' : 'e' : i === 6 ? 'g' : i > 18 ? 'a' : 'b'), { o: '#0e0e14', a: '#ffffff', b: '#d2dae2', d: '#7a1a1e', e: '#2a1012', g: '#e0b24a' });
  IMG.props = c;
}

/* ---------- bodies: they lie on the floor, never in a wall ---------- */
// A body that has been dragged is kept by its middle, with e.lie = which way its feet point. One that nobody touched stays as it fell (feet at e.x, e.y).
const bodyArt = (e, f = 2) => { const A = ACT[e.k], c = (A.a['fall' + f] || A.a.fall2 || A.a.fall0)?.f; return c && A.q[c[c.length - 1]]; };
const wet = (x, y) => !dry(x, y) || L.doors.some(d => !d.open && x > d.x - 4 && x < d.x + 52 && y > d.y - 10 && y < d.y);
function along(x, y, a, h) { const c = Math.cos(a), s = Math.sin(a), o = []; for (const k of [-.85, -.45, 0, .45, .85]) { o.push([x + c * k * h, y + s * k * h]); if (Math.abs(k) < .8) for (const w of [-11, 11]) o.push([x + c * k * h - s * w, y + s * k * h + c * w]); } return o; }
const half = e => bodyArt(e)[2] / 2;
// middle, feet direction and half length of a body as it fell
function fell(e, a = e.a) { let [f, flip] = face(a); f = clamp(f, 1, 3); const q = bodyArt(e, f), s = flip ? -1 : 1, h = [[-.82, .2], [-.86, .72], [-.86, .84]][f - 1], hx = s * (q[4] + q[2] * (1 + h[0])), hy = q[5] + q[3] * h[1], fx = s * (q[4] + q[2] * .86), fy = q[5] + q[3] * [.76, .52, .24][f - 1]; return [e.x + (hx + fx) / 2, e.y + (hy + fy) / 2, Math.atan2(fy - hy, fx - hx), Math.hypot(fx - hx, fy - hy) / 2 + 5]; }
const lies = e => e.lie != null ? along(e.x, e.y, e.lie, half(e)) : along(...fell(e)), inWall = p => p.some(q => wet(...q));
const reachBody = e => Math.min(...lies(e).map(q => Math.hypot(q[0] - P.x, q[1] - P.y)));
// Picks a way to fall that fits the room; if none does, slides the body to the nearest place that does.
function layDown(e) {
  if (e.lie == null) { if (!inWall(lies(e))) return; for (const a of [.4, -.4, .8, -.8, 1.57, -1.57, 2.3, -2.3, 3.14].map(q => e.a + q)) if (!inWall(along(...fell(e, a)))) { e.a = a; return; } if (e.at < .3) return; }
  else if (!inWall(lies(e))) return;
  const [x, y, a] = e.lie != null ? [e.x, e.y, e.lie] : fell(e), h = half(e); for (let r = 0; r < 150; r += 6) for (let i = 0; i < (r ? 16 : 1); i++) { const u = x + Math.cos(i / 16 * TAU) * r, v = y + Math.sin(i / 16 * TAU) * r; if (wet(u, v) || blocked(u, v, 5) || !clear({ x: e.x, y: e.y }, { x: u, y: v }) && r < 90) continue; for (let k = 0; k < 16; k++) { const b = a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * TAU / 16; if (!inWall(along(u, v, b, h))) { e.x = u; e.y = v; e.lie = b; return; } } }
}
function grabBody(e) { if (e.lie == null) { const [x, y, a] = fell(e); e.x = x; e.y = y; e.lie = a; layDown(e); } P.drag = e; e.caught = 0; Snd.step(.4, 'carpet'); }
// Casey has it by the feet. It trails behind her, turns with her, and scrapes along walls instead of going through them.
function pullBody(dt) {
  const e = P.drag, h = half(e), R = h + 9, d = dist(e, P); e.found = 0; if (d < R) { e.caught = 0; return; }
  const step = Math.min(d - R, 210 * dt), bx = e.x + (P.x - e.x) / d * step, by = e.y + (P.y - e.y) / d * step, want = Math.atan2(P.y - by, P.x - bx), go = e.lie + clamp(turn(e.lie, want), -8 * dt, 8 * dt);
  let best = null, cost = 1e9; for (const a of [go, e.lie, e.lie + 5 * dt, e.lie - 5 * dt, e.lie + 9 * dt, e.lie - 9 * dt]) for (const [x, y] of [[bx, by], [e.x, e.y]]) for (let i = 0; i < 17; i++) { const r = i ? i < 9 ? 1.5 : 3 : 0, u = x + Math.cos(i * TAU / 8) * r, v = y + Math.sin(i * TAU / 8) * r, c = Math.max(0, Math.hypot(P.x - u, P.y - v) - R) * 2 + Math.abs(turn(a, want)) * 9 + r * .3; if (c >= cost || blocked(u, v, 4) || inWall(along(u, v, a, h))) continue; cost = c; best = [u, v, a]; }
  if (best) [e.x, e.y, e.lie] = best;
  const n = dist(e, P) - R; if (n > 5) { move(P, (e.x - P.x) / (n + R) * (n - 5), (e.y - P.y) / (n + R) * (n - 5)); if ((e.caught += dt) > 1.1) { P.drag = null; tip('It is caught on something.'); } } else e.caught = 0;
}
