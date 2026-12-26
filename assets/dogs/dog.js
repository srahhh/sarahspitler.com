/* Rosie and Welby, drawn as pixel puppets. No finished frames are stored anywhere:
   every frame is worked out from a pose (how much he sits, lifts a paw, opens his mouth...). */
const PAL = {
  rosie: { B: "#6b4230", D: "#4c2c20", F: "#563324", C: "#ecd3a8", W: "#fff4e2", N: "#3a1d1a", E: "#1d100c", A: "#d79a35", S: "#4c2c20", P: "#ff8fb1", R: "#6d1f2b", K: "#ff62b1", G: "#e8b84a", H: "#c9ab7e", T: "#6b4230" },
  welby: { B: "#e0a45c", D: "#bd7f3d", F: "#c98d49", C: "#f7e6c8", W: "#fff8ec", N: "#211c1c", E: "#2a1610", A: "#7c3f1d", S: "#6a5140", P: "#ff8fb1", R: "#7a2430", K: "#4a4650", G: "#d9b45a", H: "#dcc39b", T: "#e0a45c" }
};
const mirror = (rows) => rows.map((r) => r + [...r.slice(0, -1)].reverse().join(""));
const HEADS = {
  rosie: {
    side: ["....BBBBB.......", "...BBBBBBB......", "..BBBBBBCCB.....", "..BBBBBBCCB.....", "..BBBBBBBAEB....", "..BBBBBBBBBBBNN.", "..BBBBCCCBBBCNNN", "..DBBCCCCCCCCNN."],
    jaw: ["...DBCCCCCCCC...", ".....CCCCCC....."],
    front: mirror(["....BBBBB", "..BBBBBBB", ".BBBCCBBB", ".BBCCCBBB", ".BBBBBBBB", ".BBAEBBBB", ".BBAEBBBB", ".DBBBBBBB", ".CCCCBBBB", ".CCCCCNNN", "..CCCCNNN", "..CCCCCNN"]),
    fjaw: mirror(["...CCCCCN", "....CCCCC"])
  },
  welby: {
    side: ["....BBBBB.......", "...BBBBBBB......", "..BBBBBBWWB.....", "..BBBBBBBWB.....", "..BBBBBBSEES....", "..BBBBBBBSBBBNN.", "..BBBBWWBBBSSNNN", "..BBBWWWWWWWWNN."],
    jaw: ["...BWWWWWWWWS...", ".....WWWWWW....."],
    front: mirror(["....BBBBB", "..BBBBBBB", ".BBBWWBBB", ".BBWWBBBB", ".BBSEEBBB", ".BBSEEBBB", ".BBBSBBBB", ".WBBBBBBS", ".WWWBBSSS", ".WWWWWNNN", "..WWWWNNN", "..WWWWWNN"]),
    fjaw: mirror(["...WWWWWN", "....WWWWW"])
  }
};
const BW = 92, BH = 96, GX = 44, GY = 74;   /* a dog's own little canvas; GX,GY = ground under the belly */
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, R0 = Math.round;

/* fast asleep: Welby curls into a doughnut, Rosie is flat on her back with her legs everywhere */
function asleep(name, p, ph) {
  const m = new Map(), set = (x, y, c) => m.set(R0(x) + "," + R0(y), [R0(x), R0(y), c]), br = Math.sin(ph.breath) > .2 ? 1 : 0;
  const oval = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) set(x, y, typeof c === "function" ? c(x, y) : c); };
  const limb = (pts, c, w = 3) => { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2); for (let k = 0; k <= n; k++) for (let u = 0; u < w; u++) for (let v = 0; v < w; v++) set(mix(a[0], b[0], k / n) + u - (w - 1) / 2, mix(a[1], b[1], k / n) + v - (w - 1) / 2, typeof c === "function" ? c(i, k / n) : c); } };
  const peek = p.eyes < .5;
  if (name === "welby") {
    oval(-1, -6.5 - br * .5, 15, 7 + br * .5, (x, y) => (y > -3 ? "D" : "B"));
    oval(-1, -5, 8, 3.4, "D"); oval(-2, -4.4, 6.5, 2.2, "F");                                        /* the hole */
    limb([[-13, -5], [-11, -2], [-5, -1], [1, -1]], "B", 2); oval(2, -1.5, 1.6, 1.6, "B");           /* tail tucked round, knob and all */
    oval(8, -6, 6.5, 4.6, "B"); oval(3.5, -4, 4.4, 2.5, "W"); oval(9, -3, 4, 1.8, "W");               /* chin on his own back legs */
    for (const [x, y] of [[-1, -5], [0, -5], [-1, -4], [0, -4], [1, -5]]) set(x, y, "N");
    if (peek) { set(5, -7, "E"); set(6, -7, "E"); set(5, -8, "S"); set(6, -8, "S"); set(5, -6, "S"); } else for (const x of [4, 5, 6]) set(x, -6 - (x === 5 ? 0 : 1) + 1, "E");
    set(5, -9, "W"); set(6, -9, "W");
    limb([[12, -9], [16, -8], [18, -6]], "F", 2); set(14, -8, "P"); set(15, -7, "P");
  } else {
    limb([[-12, -2], [-18, -1], [-23, -1]], (i, k) => (i === 2 && k > .5 ? "W" : "D"), 2);            /* tail */
    const kick = R0(Math.sin(ph.breath * .5) * 1.4);
    limb([[-10, -6], [-15, -8], [-22, -11 + kick]], (i) => (i === 2 ? "H" : "F"), 4);                    /* far back leg */
    limb([[6, -8], [3, -13], [-1, -13]], (i) => (i === 2 ? "H" : "F"));                               /* far front paw, limp */
    oval(-2, -5.5 - br * .5, 13, 5.6 + br * .5, (x, y) => (y < -6.5 && x > -12 && x < 9 ? "W" : y < -4.5 && x > -13 && x < 10 ? "C" : y > -2 ? "D" : "B"));
    limb([[-7, -6], [-7, -12], [-3, -19 - kick]], (i, k) => (i === 2 || k > .75 ? "C" : "B"), 4);         /* near back leg, straight up and out */
    limb([[5, -7], [8, -13], [12, -13]], (i, k) => (i === 2 || k > .6 ? "C" : "B"));                   /* near front paw */
    set(10, -1, "K"); for (let y = -8; y < 0; y++) { set(10, y, "K"); set(11, y, "K"); }
    oval(15, -4.5, 5, 4.4, (x, y) => (y < -5.5 ? "C" : "B")); oval(20, -6, 4, 2.4, "C");               /* head, upside down */
    for (const [x, y] of [[23, -6], [24, -6], [23, -5], [24, -5], [24, -7]]) set(x, y, "N");
    oval(16, -1.6, 1.3, 1, "C"); if (peek) { set(17, -4, "A"); set(18, -4, "E"); } else { set(16, -3, "E"); set(17, -3, "E"); set(18, -4, "E"); }
    limb([[12, -2], [10, 0], [8, 0]], "D", 2);                                                        /* ear on the floor */
    for (const [x, y] of [[20, -9], [21, -9], [21, -10], [22, -9]]) set(x, y, "P");                    /* tongue out the top */
  }
  return { px: [...m.values()], mouth: name === "welby" ? [0, -6] : [22, -9] };
}

function drawDog(name, p, ph) {
  const g = new Array(BW * BH).fill(null);
  const set = (x, y, c) => { x = R0(x) + GX; y = R0(y) + GY; if (c && x >= 0 && y >= 0 && x < BW && y < BH) g[y * BW + x] = c; };
  const line = (x0, y0, x1, y1, c, w = 1, w1 = w) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4)); for (let i = 0; i <= n; i++) { const t = i / n, x = mix(x0, x1, t), y = mix(y0, y1, t), ww = R0(mix(w, w1, t)), cc = typeof c === "function" ? c(t) : c; for (let a = 0; a < ww; a++) for (let b = 0; b < Math.min(ww, 2); b++) set(x + a - (ww - 1) / 2, y + b, cc); } };
  if ((p.nap || 0) > .5) return asleep(name, p, ph);
  const rolled = p.roll > .5, air = p.y > .06 || rolled || (p.rot % 1 > .08 && p.rot % 1 < .92);
  const sit = rolled ? 0 : p.sit * (1 - p.lie), lie = rolled ? 0 : p.lie, cr = rolled ? 0 : p.crouch, pt = rolled ? 0 : p.pitch, LEG = 9, sq = air ? 0 : p.squat || 0, cock = air ? 0 : p.cock || 0;
  const long = air ? 0 : p.long || 0, trail = air ? 0 : p.trail || 0;   /* a big stretch: a longer body, then the back legs left behind */
  const jig = R0(Math.sin(ph.body) * p.body * 1.2), br = Math.sin(ph.breath) > .3 ? 1 : 0;
  let rear = Math.max(cr * 5, sit * 8, lie * 8) + Math.max(0, pt) * 2, front = Math.max(cr * 4, lie * 8) - sit * 2 - Math.max(0, pt) * 11 + Math.max(0, -pt) * 7;
  rear = Math.min(rear + sq * 5 + trail * 3, 8); front = Math.min(front, 8);
  const squeeze = Math.max(sit * 4, Math.max(0, pt) * 7), xr = -11 + squeeze * .7 + sq * 3 + jig - long * 6, xf = 10 - squeeze * .3 + jig + long * 3, top = -LEG - 9;
  const yr = (u) => mix(rear, front, u) + top + Math.sin(u * Math.PI) * long * 2;
  /* tail */
  const tan = name === "welby", SHIN = tan ? "B" : "C", SHIN_FAR = tan ? "F" : "H";   /* Welby is tan all over but his chest and muzzle */
  const wag = Math.sin(ph.tail) * p.tail * (1 - (p.hush || 0)), tl = tan ? 9 : 11, up = mix(.15, 1.05, cl(p.tail * .9)) - (p.ears < -.5 && !p.hush ? .5 : 0);
  let tx = xr + 1, ty = yr(0) + 2, ta = Math.PI - up + wag * .55;
  for (let i = 0; i < tl; i++) { const c = name === "rosie" ? (i > tl - 3 ? "W" : "B") : "B"; set(tx, ty, c); set(tx, ty + 1, i < tl - 2 ? "D" : c); if (i < 5) set(tx + 1, ty, "B"); tx += Math.cos(ta); ty -= Math.sin(ta); ta += (up > .5 ? -.05 : .04) + wag * .05; if (lie > .5 && ty > -2) ty = -2; }
  if (tan) ["   ", "BBB", "BBB", " BB"].forEach((row, j) => [...row].forEach((c, i) => { if (c !== " ") set(R0(tx) - 1 + i, R0(ty) - 1 + j, c); }));   /* the knob on the end */
  /* legs */
  const run = p.run, sw = (o) => Math.sin(ph.run + o) * 5 * run, lift = (o) => Math.max(0, Math.cos(ph.run + o)) * 3 * run;
  const leg = (ax, ay, fx, fy, far, hind) => { const u = far ? "F" : "B", l = far ? SHIN_FAR : SHIN, kx = mix(ax, fx, .5) + (hind ? -1.5 : .5) * (fy > ay + 4 ? 1 : 0), ky = mix(ay, fy, .5), w = far ? 2 : 3; line(ax, ay, kx, ky, (t) => (t < .7 ? u : l), w); line(kx, ky, fx, fy - 1, l, 2); set(fx - 1, fy, l); set(fx, fy, l); set(fx + 1, fy, l); set(fx + 2, fy, far ? null : l); };
  const legs = (far) => {
    const o = far ? Math.PI : 0, dx = far ? 3 : 0, ra = yr(.12) + 7, fa = yr(.85) + 8;
    if (air) { const k = Math.sin(ph.run * .8 + o) * 1.5; leg(xr + 3 + dx, ra, xr - 2 + dx + k, ra + 8, far, true); leg(xf - 3 - dx, fa, xf + 3 - dx - k, fa + 7, far); return; }
    if (lie > .55) { if (!far) { for (let y = 0; y < 7; y++) for (let x = 0; x < 8; x++) if ((x - 3.5) ** 2 / 16 + (y - 3) ** 2 / 11 < 1) set(xr + 1 + x, -6 + y, y > 4 ? SHIN : "B"); line(xr + 5, -1, xr + 10, -1, SHIN, 2); } line(xf - 3, -2, xf + 6 - dx, -1, far ? SHIN_FAR : SHIN, 2); set(xf + 7 - dx, 0, far ? SHIN_FAR : SHIN); return; }
    if (sit > .5) { if (!far) { for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) if ((x - 4.5) ** 2 / 23 + (y - 5) ** 2 / 27 < 1) set(xr - 1 + x, -10 + y, y > 7 ? SHIN : "B"); line(xr + 4, -1, xr + 10, -1, SHIN, 2); set(xr + 11, 0, SHIN); } }
    else if (sq > .3) { const c = far ? SHIN_FAR : SHIN, hx = xr + 1 + dx, kx = xr + 6 + dx; line(hx, ra - 1, kx, mix(ra, -4, .6), far ? "F" : "B", far ? 3 : 4); line(kx, -4, kx - 3, -1, c, 2); for (let i = -4; i < (far ? 1 : 2); i++) set(kx + i, 0, c); }   /* squatting: knees forward, feet tucked under */
    else if (!far && cock > .3) { const kx = mix(xr + 1, xr - 3, cock), ky = mix(ra + 4, ra - 2, cock), fx = mix(xr + 1, xr - 8, cock), fy = mix(0, ra + 1, cock); line(xr + 4, ra, kx, ky, "B", 4, 3); line(kx, ky, fx, fy, SHIN, 2); set(fx - 1, fy + 1, SHIN); set(fx - 1, fy, SHIN); }   /* a lifted back leg */
    else leg(xr + 2 + dx, ra, xr + 1 + dx + sw(o + 1.6) + Math.max(0, pt) * 3 - trail * (far ? 8 : 12), -lift(o + 1.6), far, true);
    if (!far && p.paw > .12) { const w = Math.sin(ph.paw) * p.pawOsc * 3.5, a = cl(p.paw); leg(xf - 3, fa, xf + 3 + a * 4, mix(0, fa - 4, a) - w, far); }
    else if (pt > .45) leg(xf - 3 - dx, fa, xf + 3 - dx, fa + 6 + Math.sin(ph.paw + o) * p.pawOsc * 2, far);
    else leg(xf - 3 - dx, fa, xf - 3 - dx + (sit > .5 ? 1 : 0) + sw(o) + Math.max(0, -pt) * (6 + long * 5) + trail * 2, -lift(o), far);
  };
  legs(true);
  /* body */
  for (let x = R0(xr); x <= R0(xf); x++) {
    const u = (x - xr) / (xf - xr), end = Math.min(x - R0(xr), R0(xf) - x), cut = end === 0 ? 2 : end === 1 ? 1 : 0, th = 8 + R0(u * 2) + (u > .3 && u < .8 ? br : 0), y0 = R0(yr(u)) + cut;
    for (let y = y0; y < R0(yr(u)) + th - (end === 0 ? 1 : 0); y++) { const r = y - R0(yr(u)); if (y > 0 && !air) break; set(x, y, u > .8 && r > 3 ? "W" : r >= th - 2 ? (u > .45 ? "W" : "C") : r >= th - 4 && u < .5 ? "D" : "B"); }
  }
  legs(false);
  /* neck, collar, head */
  const H = HEADS[name], nod = Math.sin(ph.nod) * p.nod * 1.6, frontOn = p.look > .5 && !rolled;
  const dip = rolled ? 0 : p.dip || 0;
  const hx = xf - 6 + (frontOn ? -1 : 1) + (lie > .55 ? 2 : 0) + dip * 5, hy = yr(1) - 10 + dip * 12 - p.head * (lie > .5 ? 1 : 3) + nod + (lie > .55 ? 3 : 0) + Math.max(0, -pt) * 1.5;
  if (dip > .15) line(xf - 2, yr(1) + 3, hx + 5, hy + 4, "B", 6);
  for (let y = R0(hy) + 6; y < yr(1) + 5; y++) for (let x = 0; x < 7; x++) set(xf - 6 + x, y, x > 4 ? "W" : "B");
  const cy = R0(Math.max(hy + 9, yr(1) - 1)); if (!frontOn && dip < .3) { for (let x = 0; x < 8; x++) { set(xf - 6 + x, cy + (x > 4 ? 1 : 0), "K"); } set(xf, cy + 2, "G"); }
  const shut = p.eyes > .55, m = p.mouth > .75 ? 3 : p.mouth > .45 ? 2 : p.mouth > .18 ? 1 : 0;
  const ear = (bx, by, ang, len, w, inner, flip, warp) => { for (let i = 0; i <= len; i++) { const t = i / len, x = bx + Math.cos(ang) * i * flip, y = by - Math.sin(ang) * i, ww = Math.max(1, R0(mix(w, 1, t))); for (let a = 0; a < ww; a++) { const q = warp(x, y + a - ww / 2); set(q[0], q[1], a === ww - 1 && inner && t > .15 && t < .8 ? inner : i > len - 2 ? "D" : name === "rosie" ? "D" : "F"); } } };
  if (frontOn) {
    const tilt = p.tilt + Math.sin(ph.shake) * p.shake * .7, warp = (x, y) => [hx + x - (y - 8) * tilt * .22, hy + y - 2 + (x - 8) * tilt * .3];
    const e = p.ears, ea = name === "welby" ? mix(-.75, .75, (e + 1) / 2) : mix(-1.25, .5, (e + 1) / 2), el = name === "welby" ? 7 : 6;
    ear(14, 3, ea, el, 4, name === "welby" ? "P" : "C", 1, warp); ear(2, 3, ea, el, 4, name === "welby" ? "P" : "C", -1, warp);
    const put = (rows, y0) => rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === ".") return; if (shut && (c === "A" || c === "E" || c === "S") && y0 === 0 && y < 7) c = y === (name === "rosie" ? 6 : 5) ? "E" : "B"; const q = warp(x, y + y0); set(q[0], q[1], c); if (tilt) set(q[0] + .5, q[1], c); }));
    if (m) for (let y = 0; y <= m + 1; y++) for (let x = 5; x < 12; x++) { const q = warp(x, 11 + y); set(q[0], q[1], y === 0 && (x === 5 || x === 11) ? "W" : "R"); }
    put(H.fjaw, 12 + m); put(H.front, 0);
    if (m || p.tongue) { const len = p.tongue ? 3 + R0((Math.sin(ph.lick) + 1) * 1.2) : m; const base = p.tongue && Math.sin(ph.lick) > .2 ? -1 : 1; for (let y = 0; y < len; y++) for (let x = 7; x < 10; x++) { const q = warp(x + (p.tongue ? Math.sin(ph.lick * .5) * 2 : 0), 12 + y * base + (base < 0 ? 1 : 0)); set(q[0], q[1], "P"); } }
    const c2 = warp(8, 14 + m); for (let x = -3; x <= 3; x++) { set(c2[0] + x, Math.max(c2[1] + 1, cy), "K"); set(c2[0] + x, Math.max(c2[1], cy - 1), Math.abs(x) < 3 ? "W" : "B"); } set(c2[0], Math.max(c2[1] + 2, cy + 1), "G");
  } else {
    const sh = p.head * .32 + p.tilt * .15, warp = (x, y) => [hx - 2 + x, hy + y - (x - 5) * sh];
    const e = p.ears, ea = name === "welby" ? mix(3.6, 1.9, (e + 1) / 2) : mix(4.3, 2.0, (e + 1) / 2);
    const put = (rows, y0, dy = 0) => rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === ".") return; if (shut && (c === "A" || c === "E")) c = "D"; const q = warp(x, y + y0 + dy); set(q[0], q[1], c); set(q[0], q[1] + .5, c); }));
    if (m) for (let x = 5; x < 14; x++) for (let y = 0; y <= m; y++) { const q = warp(x, 8 + y); set(q[0], q[1], y === 0 && x > 8 && x % 2 ? "W" : "R"); }
    put(H.jaw, 8, m); if (m > 1 || p.tongue) for (let x = 8; x < 14 + (p.tongue ? R0((Math.sin(ph.lick) + 1) * 2) : 0); x++) { const q = warp(x, 8 + m - (p.tongue && Math.sin(ph.lick) > 0 ? 2 : 0)); set(q[0], q[1], "P"); }
    put(H.side, 0);
    ear(5, 2, ea, name === "welby" ? 7 : 6, 4, name === "welby" ? "P" : null, 1, warp);
  }
  /* whole-body turns: flips and lying on his back */
  const turn = ((R0(p.rot * 8) % 8) + 8) % 8, out = [];
  let low = -99;
  for (let i = 0; i < g.length; i++) if (g[i]) { const x = i % BW - GX, y = Math.floor(i / BW) - GY; if (rolled) { out.push([x, -y, g[i]]); if (-y > low) low = -y; } else if (!turn) out.push([x, y, g[i]]); }
  if (turn && !rolled) { const a = -turn / 8 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), oy = -14; for (let y = -44; y < 16; y++) for (let x = -34; x < 34; x++) { const sx = R0(x * c + (y - oy) * s), sy = R0(-x * s + (y - oy) * c + oy), i = (sy + GY) * BW + sx + GX; if (sx > -GX && sx < BW - GX && sy > -GY && sy < BH - GY && g[i]) out.push([x, y, g[i]]); } }
  if (rolled) out.forEach((q) => { q[1] -= low; });
  return { px: out, mouth: [hx + (frontOn ? 8 : 13), hy + 10] };
}
if (typeof module !== "undefined") module.exports = { drawDog, PAL };
