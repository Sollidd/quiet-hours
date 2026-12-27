const nzz = (a, b) => { const v = Math.sin(a * 12.9 + b * 78.2) * 43758.5; return v - Math.floor(v); };
const NECK = new Map(); // where her neck is in every picture, for the scarf
// The outfit for people nobody ever saw. Made from Casey's own pictures, so every move she has fits it.
function ninjaArt(src) {
  const [c, x] = mk(); c.width = src.width; c.height = src.height; x.drawImage(src, 0, 0); const im = x.getImageData(0, 0, c.width, c.height), d = im.data, W = c.width, seen = new Set(), front = new Map(); for (const a of ['idle', 'walk', 'run', 'tidle', 'twalk', 'trun']) for (const f of [0, 1]) for (const k of ACT.casey.a[a + f].f) front.set(ACT.casey.q[k], f);
  const mixTo = (i, A, B, t) => { t = clamp(t, 0, 1); for (let k = 0; k < 3; k++) d[i + k] = Math.round(A[k] + (B[k] - A[k]) * t); };
  for (const q of ACT.casey.q) { const key = q[0] + ',' + q[1]; if (seen.has(key)) continue; seen.add(key); const [sx, sy, w, h] = q, at = (a, b) => ((sy + b) * W + sx + a) * 4, kind = new Uint8Array(w * h);
    for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const i = at(a, b); if (d[i + 3] < 10) continue; const r = d[i], g = d[i + 1], l = d[i + 2], m = Math.max(r, g, l), n = Math.min(r, g, l), s = m ? (m - n) / m : 0, hue = m === n || m !== r ? -1 : 60 * (g - l) / (m - n);
      kind[b * w + a] = m < 14 || m >= 238 ? 0 : s > .38 && hue >= 27 && hue < 62 && m > 40 ? 1 : s > .16 && hue >= -20 && hue < 27 ? (m < 78 ? 2 : 3) : s < .3 && m > 120 ? 4 : 5; }
    // the head: the widest run of hair near the top of the hair
    let top = -1, L = 0, R = 0; for (let b = 0; b < h && top < 0; b++) { let n = 0, lo = w, hi = 0; for (let a = 0; a < w; a++) if (kind[b * w + a] === 2) { n++; lo = Math.min(lo, a); hi = Math.max(hi, a); } if (n >= 4) { top = b; L = lo; R = hi; } }
    if (top >= 0) for (let b = top; b < Math.min(h, top + 9); b++) for (let a = 0; a < w; a++) if (kind[b * w + a] === 2 && a > L - 9 && a < R + 9) { L = Math.min(L, a); R = Math.max(R, a); }
    if (top >= 0) NECK.set(q, [(L + R) / 2 + q[4], top + 17 + q[5]]);
    // the sash: where the jacket ends, under her head
    const low = []; if (top >= 0) for (let a = L + 2; a <= R - 2; a++) { let y = -1; for (let b = top + 16; b < h; b++) if (kind[b * w + a] === 1) y = b; if (y > 0) low.push(y); } low.sort((a, b) => a - b); const mid = low[low.length >> 1], waist = low.length > 5 && mid - top > 24 && mid - top < 43 ? mid : -99;
    for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const k = kind[b * w + a], cloth = top >= 0 && a >= L && a <= R && b >= top + 6 && b <= top + 10; if (!k && !(cloth && d[at(a, b) + 3] > 10 && a > L && a < R)) continue; const i = at(a, b), m = Math.max(d[i], d[i + 1], d[i + 2]), head = top >= 0 && b >= top && b < top + 24 && a >= L - 2 && a <= R + 2;
      if (cloth && k !== 4) mixTo(i, [104, 14, 20], [222, 46, 44], b === top + 6 || b === top + 10 ? .1 : .62 + nzz(a, b) * .38);
      else if (Math.abs(b - waist) <= 1 && a >= L - 1 && a <= R + 1 && (k === 1 || k === 5 || k === 2 && b > top + 20)) mixTo(i, [120, 16, 22], [206, 40, 42], .75 - (b - waist) * .3);
      else if (k === 1) mixTo(i, [14, 16, 28], [48, 54, 84], m < 60 ? .12 : Math.max(.42, (m - 60) / 160));
      else if (k === 2) mixTo(i, [10, 10, 18], [44, 46, 68], m / 80);
      else if (k === 3) { if (!head) mixTo(i, [24, 24, 36], [84, 86, 108], (m - 70) / 110); else if (b > top + 14) mixTo(i, [14, 15, 26], [50, 54, 80], (m - 70) / 90); }
      else if (k === 5 && head && m > 24) mixTo(i, [10, 10, 18], [44, 46, 68], m / 90);
      else if (k === 4) mixTo(i, [30, 32, 48], [82, 86, 114], (m - 120) / 120); }
    // only her eyes show
    const fr = front.get(q); if (top >= 0 && fr !== undefined) { const mx = Math.round((L + R) / 2) + (fr ? 4 : 0); for (let b = top + 11; b < top + 15; b++) for (let a = mx - 5; a <= mx + 4; a++) { if (a < 0 || a >= w || b >= h) continue; const i = at(a, b), e = (a === mx - 3 || a === mx + 2) && b > top + 11 && b < top + 14; d[i + 3] = 255; mixTo(i, b === top + 11 || b === top + 14 ? [70, 38, 24] : [142, 84, 54], e ? [246, 240, 226] : [142, 84, 54], e ? 1 : 0); } } }
  x.putImageData(im, 0, 0); return c;
}

const ghosts = () => LEVELS.filter((l, i) => store.rank?.[i] === 'Ghost').length, wearing = () => !!store.ninja && store.outfit === 'ninja';
const KNIFE0 = { ...ARMS.knife }, KATANA = { name: 'Katana', say: 'katana', icon: 'I_katana', len: 31, reach: 44, col: ['#ffffff', '#c4ccd8', '#7a1a1e'] };
let clothes = null;
// Puts her in the right clothes. Everything that shows Casey uses IMG.casey, so scenes, the menu and the boat follow by themselves.
function suitUp() { clothes ||= IMG.casey; IMG.casey = wearing() ? IMG.ninja ||= ninjaArt(clothes) : clothes; Object.assign(ARMS.knife, KNIFE0, wearing() ? KATANA : {}); delete armPics.knife; bagKey = ''; armedArt(); }
/* ---------- the scarf: two tails of cloth that hang, trail and flutter ---------- */
let cloth = null;
function drawScarf(low) {
  if (!wearing() || P.hide || mode === 'dead') return; const dt = clamp(camDt || 1 / 60, .004, .034), [q, flip] = frame(P), n = NECK.get(q) || [0, -42], h = q[3], cut = Math.round(h * .62), drop = low ? h - cut - Math.round((h - cut) * .52) + 3 : 0, back = Math.cos(P.a) * 4, ax = P.x + (flip ? -1 : 1) * n[0] - back, ay = P.y + n[1] + drop;
  if (!cloth || Math.hypot(cloth[0][0].x - ax, cloth[0][0].y - ay) > 60) cloth = [8, 6].map(n => Array.from({ length: n }, (_, i) => ({ x: ax - back * .4 * i, y: ay + i * 3, px: ax - back * .4 * i, py: ay + i * 3 })));
  const mx = ax - (P.x + (cloth.ox ?? 0)), my = ay - (P.y + (cloth.oy ?? 0)); if (cloth.ox !== undefined && Math.hypot(mx, my) > 3) for (const l of cloth) for (const p of l) { p.x += mx; p.px += mx; p.y += my; p.py += my; } cloth.ox = ax - P.x; cloth.oy = ay - P.y;
  cloth.forEach((l, k) => { l[0].x = ax + k * 1.5; l[0].y = ay + k; for (let i = 1; i < l.length; i++) { const p = l[i], vx = (p.x - p.px) * .9, vy = (p.y - p.py) * .9; p.px = p.x; p.py = p.y; p.x += vx + (Math.sin(T * 3.1 + i * .9 + k * 2) * 16 - 10) * dt * i * .12; p.y += vy + 210 * dt * dt * 6 + Math.sin(T * 5 + i * 1.3 + k) * dt * 3; }
    for (let z = 0; z < 4; z++) for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], x = b.x - a.x, y = b.y - a.y, d = Math.hypot(x, y) || 1, m = 4.6; if (d > m) { b.x = a.x + x / d * m; b.y = a.y + y / d * m; } }
    for (const [o, c] of [[1, '#2a0608'], [0, k ? '#a81e24' : '#d8322f']]) for (let i = 1; i < l.length; i++) for (let u = 0; u < 1; u += .25) { const x = l[i - 1].x + (l[i].x - l[i - 1].x) * u - cam.x, y = l[i - 1].y + (l[i].y - l[i - 1].y) * u - cam.y, s = (i > l.length - 3 ? 2 : 3) + o * 2; g.fillStyle = o ? c : (i + (u > .5)) % 3 ? c : '#f0584c'; g.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), s, s); } });
}
/* ---------- earning it ---------- */
function rate(ch, rk) { const RK = ['Loudmouth', 'Survivor', 'Shadow', 'Ghost']; store.rank ||= {}; if (RK.indexOf(rk) > RK.indexOf(store.rank[ch])) store.rank[ch] = rk; if (ghosts() === LEVELS.length) store.ninja = store.ninja || 1; }
const rankNow = () => S.hits === 0 ? 'Ghost' : S.hits < 3 ? 'Shadow' : S.hits < 7 ? 'Survivor' : 'Loudmouth';
let giftT = 0;
function gift(then) {
  if (!store.ninja || store.ninjaSeen) return false; hideAll(); mode = 'menu'; $('gift').hidden = false; const N = IMG.ninja ||= ninjaArt(clothes || IMG.casey), c = $('giftP'), x = c.getContext('2d'); [523.3, 659.3, 784, 1046.5].forEach((h, i) => setTimeout(() => Snd.note(i, 1.4), i * 170)); Snd.save();
  clearInterval(giftT); let k = 0; const show = () => { const seq = [0, 1, 2, 3, 4, 3, 2, 1], turnd = Math.floor(k / 9) % 8, f = seq[turnd], fr = ACT.casey.a['walk' + f].f, q = ACT.casey.q[fr[k % fr.length]]; c.width = 80; c.height = 80; x.save(); x.translate(40, 72); if (turnd > 4) x.scale(-1, 1); x.drawImage(N, q[0], q[1], q[2], q[3], q[4], q[5], q[2], q[3]); x.restore(); k++; }; show(); giftT = setInterval(show, 85);
  const done = (o, go) => { clearInterval(giftT); store.ninjaSeen = 1; store.outfit = o; put(); suitUp(); go ? go() : then ? then() : home(); }; $('giftR').onclick = () => { Snd.click(); full(); done('ninja', () => { endReplay(); store.carry = null; replay(0); store.carry = null; }); }; $('giftY').onclick = () => { Snd.click(); done('ninja'); }; $('giftN').onclick = () => { Snd.click(); done(''); }; return true;
}
