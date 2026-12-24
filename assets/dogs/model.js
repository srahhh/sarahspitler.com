/* The dogs' tiny brain: 26,000 word meanings and a 33,000-number network that turns what you typed
   into a motion score (key poses, timing, tail, sound marks). It runs here in the page. */
const Brain = (() => {
  let M, vi, stop, L;
  const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const arr = ([s, b]) => { const u = bytes(b), v = new DataView(u.buffer), o = new Float32Array(u.length / 2); for (let i = 0; i < o.length; i++) o[i] = v.getInt16(i * 2, true) / 32767 * s; return o; };
  const load = (m) => {
    M = m; vi = new Map(m.words.split(" ").map((w, i) => [w, i])); stop = new Set(m.stop.split(" "));
    const u = bytes(m.emb), E = new Float32Array(u.length * 2); for (let i = 0; i < u.length; i++) { E[i * 2] = ((u[i] >> 4) - 8) * m.em / 7; E[i * 2 + 1] = ((u[i] & 15) - 8) * m.em / 7; } M.E = E;
    L = m.layers.map((l) => ({ n: l.n, m: l.m, w: arr(l.w), b: arr(l.b) }));
  };
  const feats = (raw) => {
    const toks = raw.toLowerCase().replace(/[’']/g, "").match(/[a-z]+|[0-9]+/g) || [], D = M.dim, v = new Float32Array(D + 6);
    let tot = 0, oov = 0, el = 0, n = 0;
    for (const w of toks) {
      n++; let q = M.alias[w] || w;
      if (!vi.has(q) && /(.)\1\1/.test(q)) { el = 1; q = q.replace(/(.)\1{2,}/g, "$1"); }
      else if (!vi.has(q) && /(.)\1/.test(q) && vi.has(q.replace(/(.)\1+/g, "$1"))) q = q.replace(/(.)\1+/g, "$1");
      for (const s of ["", "s", "es", "ed", "ing", "d", "er"]) { if (vi.has(q)) break; if (s && q.endsWith(s) && vi.has(q.slice(0, -s.length))) { q = q.slice(0, -s.length); break; } }
      if (!vi.has(q)) { oov++; continue; }
      const wt = stop.has(q) ? .12 : 1, k = vi.get(q) * D; for (let i = 0; i < D; i++) v[i] += M.E[k + i] * wt; tot += wt;
    }
    if (tot) { const z = Math.pow(Math.max(tot, .35), .75); for (let i = 0; i < D; i++) v[i] /= z; }
    v[D] = Math.min((raw.match(/!/g) || []).length, 3) / 3; v[D + 1] = raw.length > 2 && raw === raw.toUpperCase() && /[A-Z]/.test(raw) ? 1 : 0;
    v[D + 2] = raw.includes("?") ? 1 : 0; v[D + 3] = Math.min(n, 8) / 8; v[D + 4] = n ? oov / n : 1; v[D + 5] = el; return v;
  };
  /* how close a word's meaning is to a handful of others, 0 to 1: lets "soccer" bring out the ball */
  const near = (w, seeds) => {
    const D = M.dim, vec = (q) => { const k = vi.get(M.alias[q] || q); return k === undefined ? null : unit(M.E.subarray(k * D, k * D + D)); }, unit = (v) => { const n = Math.hypot(...v) || 1; return Array.from(v, (a) => a / n); };
    const a = vec(w); if (!a) return 0; const c = unit(seeds.map(vec).filter(Boolean).reduce((s, v) => s.map((q, i) => q + v[i]), new Array(D).fill(0))); return a.reduce((s, v, i) => s + v * c[i], 0);
  };
  const run = (x) => { L.forEach((l, k) => { const y = Float32Array.from(l.b); for (let i = 0; i < l.n; i++) { const a = x[i]; if (a) for (let j = 0; j < l.m; j++) y[j] += a * l.w[i * l.m + j]; } if (k < L.length - 1) for (let j = 0; j < l.m; j++) if (y[j] < 0) y[j] = 0; x = y; }); return x; };
  /* mood: a nudge to the inputs, so the same words never play out quite the same way twice */
  const think = (text, mood = .035) => {
    const x = feats(text); for (let i = 0; i < M.dim; i++) x[i] += (Math.random() + Math.random() - 1) * mood * 1.6;
    const o = run(x), C = M.ch.length, dz = (v, d = .1) => (Math.abs(v) < d ? 0 : v), keys = [], g = {};
    for (let k = 0; k < M.k; k++) { const q = {}; M.ch.forEach((c, i) => q[c] = o[k * C + i]); for (const c in q) if (c !== "dt") q[c] = dz(q[c]); for (const c of ["crouch", "sit", "lie", "roll", "paw", "mouth", "eyes", "look"]) q[c] = Math.max(0, Math.min(1, q[c])); for (const c of ["pitch", "head", "ears", "tilt", "x"]) q[c] = Math.max(-1, Math.min(1, q[c])); q.y = Math.max(0, Math.min(1.7, q.y)); if (q.dt > .07) keys.push(q); }
    M.gl.forEach((c, i) => g[c] = o[M.k * C + i]);
    const sp = Math.pow(2, Math.max(-1, Math.min(1, g.speed))); keys.forEach((q) => q.dt = Math.max(.1, Math.min(1.8, q.dt / sp)));
    const e = keys[keys.length - 1]; e.y = 0; e.spin = Math.round(e.spin * 2) / 2; e.rot = Math.round(e.rot);
    return { keys, g };
  };
  return { load, think, near, raw: (t) => Array.from(run(feats(t))), get ready() { return !!L; } };
})();
if (typeof module !== "undefined") module.exports = { Brain };
