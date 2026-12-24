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

function drawDog(name, p, ph) {
  const g = new Array(BW * BH).fill(null);
  const set = (x, y, c) => { x = R0(x) + GX; y = R0(y) + GY; if (c && x >= 0 && y >= 0 && x < BW && y < BH) g[y * BW + x] = c; };
  const line = (x0, y0, x1, y1, c, w = 1, w1 = w) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4)); for (let i = 0; i <= n; i++) { const t = i / n, x = mix(x0, x1, t), y = mix(y0, y1, t), ww = R0(mix(w, w1, t)), cc = typeof c === "function" ? c(t) : c; for (let a = 0; a < ww; a++) for (let b = 0; b < Math.min(ww, 2); b++) set(x + a - (ww - 1) / 2, y + b, cc); } };
  const rolled = p.roll > .5, air = p.y > .06 || rolled || (p.rot % 1 > .08 && p.rot % 1 < .92);
  const sit = rolled ? 0 : p.sit * (1 - p.lie), lie = rolled ? 0 : p.lie, cr = rolled ? 0 : p.crouch, pt = rolled ? 0 : p.pitch, LEG = 9, sq = air ? 0 : p.squat || 0, cock = air ? 0 : p.cock || 0;
  const jig = R0(Math.sin(ph.body) * p.body * 1.2), br = Math.sin(ph.breath) > .3 ? 1 : 0;
  let rear = Math.max(cr * 5, sit * 8, lie * 8) + Math.max(0, pt) * 2, front = Math.max(cr * 4, lie * 8) - sit * 2 - Math.max(0, pt) * 11 + Math.max(0, -pt) * 7;
  rear = Math.min(rear + sq * 5, 8); front = Math.min(front, 8);
  const squeeze = Math.max(sit * 4, Math.max(0, pt) * 7), xr = -11 + squeeze * .7 + sq * 3 + jig, xf = 10 - squeeze * .3 + jig, top = -LEG - 9;
  const yr = (u) => mix(rear, front, u) + top;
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
    else leg(xr + 2 + dx, ra, xr + 1 + dx + sw(o + 1.6) + Math.max(0, pt) * 3, -lift(o + 1.6), far, true);
    if (!far && p.paw > .12) { const w = Math.sin(ph.paw) * p.pawOsc * 3.5, a = cl(p.paw); leg(xf - 3, fa, xf + 3 + a * 4, mix(0, fa - 4, a) - w, far); }
    else if (pt > .45) leg(xf - 3 - dx, fa, xf + 3 - dx, fa + 6 + Math.sin(ph.paw + o) * p.pawOsc * 2, far);
    else leg(xf - 3 - dx, fa, xf - 3 - dx + (sit > .5 ? 1 : 0) + sw(o) + Math.max(0, -pt) * 6, -lift(o), far);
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
  const hx = xf - 6 + (frontOn ? -1 : 1) + (lie > .55 ? 2 : 0), hy = yr(1) - 10 - p.head * (lie > .5 ? 1 : 3) + nod + (lie > .55 ? 3 : 0) + Math.max(0, -pt) * 1.5;
  for (let y = R0(hy) + 6; y < yr(1) + 5; y++) for (let x = 0; x < 7; x++) set(xf - 6 + x, y, x > 4 ? "W" : "B");
  const cy = R0(Math.max(hy + 9, yr(1) - 1)); if (!frontOn) { for (let x = 0; x < 8; x++) { set(xf - 6 + x, cy + (x > 4 ? 1 : 0), "K"); } set(xf, cy + 2, "G"); }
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
