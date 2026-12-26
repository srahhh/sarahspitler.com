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
      n++; if (taught.has(w)) { const e = taught.get(w).v; for (let i = 0; i < D; i++) v[i] += e[i]; tot += 1; continue; }
      let q = M.alias[w] || w;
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
  /* Words visitors have taught it. Each one is a meaning (one number per dimension) and some muscle memory (one per output). The network itself never changes. */
  const taught = new Map();
  const memory = (raw) => (raw.toLowerCase().match(/[a-z]+/g) || []).map((w) => taught.get(w)).find(Boolean);
  const run = (x) => { L.forEach((l, k) => { const y = Float32Array.from(l.b); for (let i = 0; i < l.n; i++) { const a = x[i]; if (a) for (let j = 0; j < l.m; j++) y[j] += a * l.w[i * l.m + j]; } if (k < L.length - 1) for (let j = 0; j < l.m; j++) if (y[j] < 0) y[j] = 0; x = y; }); return x; };
  /* mood: a nudge to the inputs, so the same words never play out quite the same way twice */
  const think = (text, mood = .035) => {
    const x = feats(text); for (let i = 0; i < M.dim; i++) x[i] += (Math.random() + Math.random() - 1) * mood * 1.6;
    const o = run(x), mem = memory(text); if (mem) for (let i = 0; i < o.length; i++) o[i] += mem.o[i];
    return score(o);
  };
  /* raw output to key poses and settings */
  const score = (o) => {
    const C = M.ch.length, xi = M.ch.indexOf("x"), offAt = M.k * C + M.gl.indexOf("off"), dz = (v, d = .1) => (Math.abs(v) < d ? 0 : v), keys = [], g = {};
    /* leaving the screen: the farthest pose is always all the way out, the rest (a peek, say) keep their place relative to it, and coming back stops at home */
    if (o[offAt] > .45) { let far = 0, at = 0; for (let k = 0; k < M.k; k++) { const v = Math.abs(o[k * C + xi]); if (v > far) { far = v; at = k; } } const side = Math.sign(o[at * C + xi]); if (far > .35) for (let k = 0; k < M.k; k++) o[k * C + xi] = k > at && o[k * C + xi] * side < 0 ? 0 : o[k * C + xi] / far; }
    for (let k = 0; k < M.k; k++) { const q = {}; M.ch.forEach((c, i) => q[c] = o[k * C + i]); for (const c in q) if (c !== "dt") q[c] = dz(q[c]); for (const c of ["crouch", "sit", "lie", "roll", "paw", "mouth", "eyes", "look"]) q[c] = Math.max(0, Math.min(1, q[c])); for (const c of ["pitch", "head", "ears", "tilt", "x"]) q[c] = Math.max(-1, Math.min(1, q[c])); q.y = Math.max(0, Math.min(1.7, q.y)); if (q.dt > .07) keys.push(q); }
    M.gl.forEach((c, i) => g[c] = o[M.k * C + i]);
    const sp = Math.pow(2, Math.max(-1, Math.min(1, g.speed))); keys.forEach((q) => q.dt = Math.max(.1, Math.min(1.8, q.dt / sp)));
    const e = keys[keys.length - 1]; e.y = 0; e.spin = Math.round(e.spin * 2) / 2; e.rot = Math.round(e.rot);
    return { keys, g };
  };
  /* Practice a new word: run it, compare with the moves asked for, nudge the word's own numbers, repeat. Backpropagation and Adam, a few hundred rounds, in a blink.
     want: { keys, g } like think() gives. Returns the scores from the first try, an early one and the last. */
  const learn = (word, want, rounds = 260, peek = 9) => {
    const D = M.dim, C = M.ch.length, x = feats("zzqx"), T = new Float32Array(M.k * C + M.gl.length), tries = [];
    want.keys.forEach((q, k) => M.ch.forEach((c, i) => T[k * C + i] = q[c] || 0)); M.gl.forEach((c, i) => T[M.k * C + i] = want.g[c] || 0);
    x[D + 4] = 0; const adam = [[x, D, .03], [new Float32Array(T.length), T.length, .035]].map(([v, n, lr]) => ({ v, n, lr, m: new Float32Array(n), s: new Float32Array(n) })), o = adam[1].v;
    for (let r = 0; r <= rounds; r++) {
      const act = [x]; L.forEach((l, k) => { const y = Float32Array.from(l.b), a = act[k]; for (let i = 0; i < l.n; i++) if (a[i]) for (let j = 0; j < l.m; j++) y[j] += a[i] * l.w[i * l.m + j]; if (k < L.length - 1) for (let j = 0; j < l.m; j++) if (y[j] < 0) y[j] = 0; act.push(y); });
      const out = act[L.length].map((v, i) => v + o[i]); if (r === 0 || r === peek || r === rounds) tries.push(score(out)); if (r === rounds) break;
      let g = out.map((v, i) => v - T[i]); const go = g;
      for (let k = L.length - 1; k >= 0; k--) { const l = L[k], b = new Float32Array(l.n); for (let i = 0; i < l.n; i++) if (!k || act[k][i] > 0) for (let j = 0; j < l.m; j++) b[i] += l.w[i * l.m + j] * g[j]; g = b; }
      [g, go].forEach((gr, q) => { const a = adam[q]; for (let i = 0; i < a.n; i++) { a.m[i] = .9 * a.m[i] + .1 * gr[i]; a.s[i] = .999 * a.s[i] + .001 * gr[i] * gr[i]; a.v[i] -= a.lr * a.m[i] / (1 - .9 ** (r + 1)) / (Math.sqrt(a.s[i] / (1 - .999 ** (r + 1))) + 1e-7); } });
    }
    const tidy = (a, n) => Array.from(a.subarray(0, n), (v) => Math.round(v * 1e3) / 1e3); taught.set(word, { v: tidy(x, D), o: tidy(o, o.length) }); return tries;
  };
  /* bring back a word learned on an earlier visit */
  const recall = (word, q) => { const ok = (a, n) => Array.isArray(a) && a.length === n && a.every(Number.isFinite); if (q && ok(q.v, M.dim) && ok(q.o, M.k * M.ch.length + M.gl.length)) taught.set(word, { v: q.v, o: q.o }); return taught.has(word); };
  return { load, think, near, learn, recall, taught, raw: (t) => Array.from(run(feats(t))), get ready() { return !!L; } };
})();
if (typeof module !== "undefined") module.exports = { Brain };
