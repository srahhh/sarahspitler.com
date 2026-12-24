/* The foothills on the Contact page: a small pixel line drawing.
   The sun sits where it really is over the Sierra foothills right now (worked out from the clock,
   so it's right in every season and time zone). After dark there's a moon and a few stars.
   Two dogs run by, near or far. Pink one is Rosie, orange one is Welby. */
(() => {
  const cv = document.querySelector("[data-foothills]");
  if (!cv) return;
  const cx = cv.getContext("2d"), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PINK = "#ff62b1", ORANGE = "#f85c12", PALE = "#ffc4e1", PEACH = "#ffb491";
  const LAT = 39, LON = -121, RAD = Math.PI / 180, FPS = 9;
  let W = 0, H = 0, S = 4, t = 0, hills = [], trees = [], stars = [], run = null, rest = 0;

  /* sun height in degrees, at any moment */
  const sunAt = (ms) => {
    const d = ms / 864e5 - 10957.5, g = (357.529 + .98560028 * d) * RAD, q = 280.459 + .98564736 * d;
    const L = (q + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * RAD, e = 23.439 * RAD;
    const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), dec = Math.asin(Math.sin(e) * Math.sin(L));
    const ha = ((18.697374558 + 24.06570982441908 * d) * 15 + LON) * RAD - ra;
    return { alt: Math.asin(Math.sin(LAT * RAD) * Math.sin(dec) + Math.cos(LAT * RAD) * Math.cos(dec) * Math.cos(ha)) / RAD, dec, ha: Math.atan2(Math.sin(ha), Math.cos(ha)) };
  };
  /* 0 at sunrise, .5 at midday, 1 at sunset; past either end it's night */
  const daylight = (s) => { const half = Math.acos(Math.max(-1, Math.min(1, -Math.tan(LAT * RAD) * Math.tan(s.dec)))); return { day: .5 + s.ha / (2 * half), night: s.ha > 0 ? (s.ha - half) / (2 * (Math.PI - half)) : (s.ha + 2 * Math.PI - half) / (2 * (Math.PI - half)) }; };

  const rng = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  const px = (x, y, c) => { cx.fillStyle = c; cx.fillRect(x, y, 1, 1); };

  const build = () => {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    S = w < 700 ? 3 : 4; W = Math.ceil(w / S); H = Math.ceil(h / S);
    cv.width = W; cv.height = H;
    const wave = (base, a, l, p) => (x) => Math.round(H * base + a * Math.sin(x / l + p) + a * .55 * Math.sin(x / (l * .43) + p * 2.3) + a * .2 * Math.sin(x / (l * .17) + p));
    hills = [
      { y: wave(.45, 5.2, 24, 1.1), c: PALE },
      { y: wave(.58, 5, 29, 3.9), c: PEACH },
      { y: wave(.72, 5.6, 35, .4), c: PINK },
      { y: wave(.88, 4.4, 40, 2.4), c: ORANGE },
    ];
    trees = [];
    [[1, 34, 3.2], [2, 58, 5.2], [3, 96, 8.6]].forEach(([k, gap, r]) => {
      for (let x = gap * .35, i = 0; x < W + 10; x += gap * (.55 + rng(i * 7 + k) * .95), i++) trees.push({ k, x: Math.round(x), r: r * (.82 + rng(i * 3 + k * 5) * .36), n: i * 13 + k * 31, c: hills[k].c });
    });
    stars = Array.from({ length: Math.round(W / 11) }, (_, i) => [Math.floor(rng(i + 50) * W), Math.floor(rng(i + 90) * H * .4), rng(i + 9) * 6]);
    if (!run) { run = { k: 2, dir: 1, x: still ? W * .52 : W * .22 }; }
    draw();
  };

  /* an oak: a few round clumps on a short trunk, outlined one pixel wide. The top leans with the wind. */
  const oak = (o) => {
    const r = o.r, gy = hills[o.k].y(o.x) + 1, trunk = Math.max(2, Math.round(r * .62)), cy = gy - trunk - r * .62;
    const gust = still ? 0 : (Math.sin(t * .9 + o.x * .045) + .6 * Math.sin(t * 2.1 + o.n)) * (o.k === 3 ? .85 : .6);
    const clumps = [[-.78, .12, .52], [.8, .16, .5], [-.32, -.3, .6], [.36, -.26, .62], [0, .1, .66]].map(([a, b, c], i) => [o.x + a * r + (rng(o.n + i) - .5) * r * .26 + gust * (.7 - b * 1.6), cy + b * r, c * r]);
    const inside = (x, y) => y < gy - trunk + 1 && clumps.some(([a, b, c]) => (x - a) ** 2 + ((y - b) * 1.12) ** 2 <= c * c);
    const w = Math.ceil(r * 1.6) + 2, x0 = o.x - w, x1 = o.x + w, y0 = Math.floor(cy - r) - 1;
    for (let y = gy - trunk; y <= gy; y++) { if (r > 6) { px(o.x - 1, y, o.c); px(o.x, y, "#fff"); px(o.x + 1, y, o.c); } else px(o.x, y, o.c); }
    if (r > 6) { px(o.x - 2, gy, o.c); px(o.x + 2, gy, o.c); }
    for (let y = y0; y <= gy; y++) for (let x = x0; x <= x1; x++) if (inside(x, y)) {
      const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
      px(x, y, edge || (r > 4.5 && rng(Math.round(x - o.x - gust * .5) * 3.1 + (y - gy) * 17.7 + o.n) > .93) ? o.c : "#fff");
    }
  };

  const NEAR = [["..........##.", "#........####", ".##########..", "..#########..", ".##......##..", "#..........##"], ["..........##.", ".#.......####", "..#########..", "..#########..", "...##..##....", "....###......"], ["..........##.", ".#.......####", "..#########..", "...########..", "...#.#..#.#..", "....#....#..."]];
  const FAR = [["......#.", "#....###", ".######.", "#.....#."], ["......#.", ".#...###", "..#####.", "...#.#.."]];
  const dog = (x, k, c, step, dir) => {
    const set = k === 1 ? FAR : NEAR, f = set[still ? 0 : step % set.length], w = f[0].length, g = hills[k].y;
    const y = Math.round((g(x + 2) + g(x + w - 2)) / 2) - f.length + (step % set.length === 0 ? -1 : 0);
    const on = [];
    f.forEach((row, j) => [...row].forEach((v, i) => { if (v === "#") on.push([Math.round(x) + (dir > 0 ? i : w - 1 - i), y + j]); }));
    cx.fillStyle = "#fff"; on.forEach(([a, b]) => cx.fillRect(a - 1, b - 1, 3, 2));   /* a thin white edge so they read against the trees */
    on.forEach(([a, b]) => px(a, b, c));
  };

  const sky = () => {
    const s = sunAt(Date.now()), d = daylight(s), top = 9, low = Math.round(H * .56);
    if (s.alt > -4) {
      const x = Math.round(W * (.07 + .86 * Math.max(-.03, Math.min(1.03, d.day)))), y = Math.round(low - (low - top) * (s.alt > 0 ? Math.pow(Math.min(1, s.alt / 74), .62) : s.alt / 14)), r = 5;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const q = Math.hypot(i, j); if (q < r + .4 && q > r - .75) px(x + i, y + j, ORANGE); }
      for (let a = 0; a < 8; a++) { const far = still ? 0 : (a + Math.floor(t * 1.5)) % 2, u = Math.cos(a * Math.PI / 4), v = Math.sin(a * Math.PI / 4); for (let q = 7.6; q < 9.4 + far; q++) px(Math.round(x + u * q), Math.round(y + v * q), ORANGE); }
    } else {
      stars.forEach(([x, y, p]) => { if (still || Math.sin(t * .8 + p) > -.75) px(x, y, y % 2 ? PINK : PEACH); });
      const n = Math.max(0, Math.min(1, d.night)), x = Math.round(W * (.1 + .8 * n)), y = Math.round(low - 4 - (low - top - 6) * Math.sin(n * Math.PI));
      const on = (i, j) => Math.hypot(i, j) < 5.4 && Math.hypot(i - 3, j + 1) > 4.7;
      for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { if (Math.hypot(i, j) < 5.4) px(x + i, y + j, "#fff"); if (on(i, j) && (!on(i - 1, j) || !on(i + 1, j) || !on(i, j - 1) || !on(i, j + 1))) px(x + i, y + j, PINK); }
    }
  };

  const draw = () => {
    if (!W) return;
    cx.clearRect(0, 0, W, H); sky();
    hills.forEach((h, k) => {
      let last = h.y(-1);
      for (let x = 0; x < W; x++) { const y = h.y(x), a = Math.min(y, last < y ? last + 1 : y), b = Math.max(y, last > y ? last - 1 : y); cx.fillStyle = "#fff"; cx.fillRect(x, y, 1, H - y); cx.fillStyle = h.c; cx.fillRect(x, a, 1, b - a + 1); last = y; }
      if (k > 1) for (let i = 0; i < W / 9; i++) { const x = Math.floor(rng(i + k * 40) * W), y = h.y(x) + 3 + Math.floor(rng(i + k * 70) * (k === 3 ? 6 : 5)); px(x, y, h.c); px(x + 1, y - 1, h.c); }
      trees.forEach((o) => { if (o.k === k) oak(o); });
      if (run && run.k === k) {
        const step = Math.floor(t * FPS / 1.5), gap = (k === 1 ? 12 : 19) + Math.round(3 * Math.sin(t * .8));
        dog(run.x, k, ORANGE, step, run.dir); dog(run.x - run.dir * gap, k, PINK, step + 1, run.dir);
      }
    });
  };

  const tick = (dt) => {
    t += dt;
    if (run) { run.x += run.dir * dt * (run.k === 1 ? 11 : 21); if (run.dir > 0 ? run.x > W + 30 : run.x < -44) { rest = 1.5 + Math.random() * 3; run = { k: run.k === 1 ? 2 : 1, dir: -run.dir, x: 0, wait: true }; } }
    if (run && run.wait) { rest -= dt; run.x = run.dir > 0 ? -16 : W + 6; if (rest < 0) run.wait = false; }
    draw();
  };

  new ResizeObserver(build).observe(cv);
  if (still) { setInterval(draw, 60000); return; }
  let seen = true, last = 0;
  new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; }).observe(cv);
  const loop = (n) => { if (n - last >= 1000 / FPS) { const dt = Math.min(.2, (n - last) / 1000); last = n; if (seen && W) tick(dt); } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
})();
