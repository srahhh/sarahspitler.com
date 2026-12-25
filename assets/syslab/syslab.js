/* BNSF design system, one thread of it: tokens > atoms > card > component > page.
   Sizes, colors, spacing and copy come from the BNSF.com system file. One set of
   choices runs through all five steps, so a token picked in step 1 reaches the page in step 5. */
(() => {
  const root = document.querySelector("[data-syslab]");
  if (!root) return;
  const IMG = (root.dataset.base || "") + "img/";

  /* ---------- Tokens ---------- */
  const C = {
    Lava: "#f85d13", Lead: "#2b2926", Chromium: "#ffffff", "Warm Gray Tint": "#f8f6f6", Mercury: "#eaeae9", Sky: "#82b8c9", Steel: "#6b6967",
    "Pure Black": "#000000", Sapphire: "#0069aa", Moss: "#679146", Sunglow: "#f7b512", Buff: "#f7d67d", "Burnt Orange": "#cb4200", "Sky Tint 1": "#c2e8f4", "Sky Tint 2": "#d7f4fd", "Sapphire Tint 1": "#0678bf", "Deep Teal 2": "#246659", Firebrick: "#bf311a", "Deep Teal": "#257364",
  };
  const MIX = ["Lava", "Sunglow", "Moss", "Sky"];
  const ON_LIGHT = ["Sapphire", "Moss", "Lava", "Burnt Orange", "Deep Teal", "None"];
  const ON_DARK = ["Mixed", "Lava", "Sunglow", "Buff", "Moss", "Sky", "None"];
  const BGS = [
    { id: "light100", token: "Background-Light-100", base: "Chromium", ok: ON_LIGHT, first: "Sapphire" },
    { id: "light200", token: "Background-Light-200", base: "Warm Gray Tint", ok: ["Burnt Orange", "None"], first: "Burnt Orange", why: "On Warm Gray Tint, the only accent the system allows is Burnt Orange." },
    { id: "lightA", token: "Background-Light-Accent", base: "Sky", ok: ["None"], first: "None", why: "Sky is already an accent, so its text stays Lead." },
    { id: "dark100", token: "Background-Dark-100", base: "Pure Black", dark: 1, ok: ON_DARK, first: "Mixed" },
    { id: "dark200", token: "Background-Dark-200", base: "Lead", dark: 1, ok: ON_DARK, first: "Mixed" },
    { id: "darkA", token: "Background-Dark-Accent", base: "Sapphire", dark: 1, ok: ["None"], first: "None", why: "Sapphire is already an accent, so its text stays Chromium." },
  ];
  const ACCENT_TOKEN = { Lava: "Text-Accent-Primary-1", Sapphire: "Text-Accent-Primary-2", Sunglow: "Text-Accent-200", Buff: "Text-Accent-300", Moss: "Text-Accent-400", Sky: "Text-Accent-500", "Burnt Orange": "Text-Accent-600", "Deep Teal": "Text-Accent-700" };
  const SPACE = { 4: "inset-xxs", 6: "inset-xs", 8: "inset-sm", 10: "inset-md", 12: "inset-lg", 16: "inset-xlg", 18: "component-xs", 20: "component-sm", 24: "default-sm", 30: "default-md", 36: "default-lg", 40: "default-xl", 50: "component-lg", 60: "component-xl", 72: "component-xxl", 100: "section-lg" };

  const lum = (h) => { const v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4)); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };

  /* ---------- Content, from the system file and its templates ---------- */
  const SAFETY = [
    { img: "prevention", alt: "A worker in a harness inspecting a wooden rail bridge", t: "Prevention", d: "At BNSF, we believe every accident or injury is preventable through training, technology and an empowered workforce." },
    { img: "mitigation", alt: "A crew in orange vests working on a rail joint", t: "Mitigation", d: "We continue to voluntarily adopt higher standards than required by law to safely and securely move crude by rail and other hazardous materials." },
    { img: "response", alt: "A BNSF locomotive beside a track crew", t: "Response", d: "While we focus on reducing the likelihood of an accident, we make sure we are ready to respond if needed with a dedicated police force and trained local first responders across our network." },
    { img: "cargo", alt: "A BNSF police officer in a high-visibility vest", t: "Cargo Security", d: "Our robust security protocols protect our customers’ cargo, from pickup to delivery." },
  ];
  const CALIFORNIA = [
    { img: "employees", alt: "A BNSF employee in a hard hat, smiling", t: "Employees", d: "California is home to 3,200+ BNSF employees who share our commitment to protecting the environment while safely and efficiently transporting our region’s products to the world." },
    { img: "safety", alt: "Two people in safety vests shaking hands", t: "Safety", d: "BNSF has provided training to more than 125,000 emergency responders since 1996 and trains an average of 8,000 first responders yearly." },
    { img: "community", alt: "People seated at a community meeting", t: "Community", d: "Since 2013, BNSF has given more than $1 million to local non-profit organizations in California, including the United Way, Boys and Girls Club, Habitat for Humanity, YMCA, and more." },
    SAFETY[3],
  ];
  const VISION = [{ img: "vision", alt: "A worker in orange coveralls checking a clipboard between shipping containers", t: "Our Safety Vision", d: "As a leader in railroad safety, we recognize a safe and secure railroad network is important to our stakeholders and essential to our nation’s future." }];
  /* Tagged articles: titles, summaries, topics and photos from the Knowledge Hub designs. Read times are sample values. */
  const ARTICLES = [
    { img: "art-rail101", alt: "A BNSF train of stacked containers passing pine trees", t: "Rail 101: Your Guide to Start Shipping", d: "A straightforward overview of rail transportation, equipment, timelines, and what to expect.", tag: "Getting Started", min: 6 },
    { img: "art-costs", alt: "A BNSF train rounding a snowy bend below a hillside town", t: "Understanding Rail Shipping Costs for First-time Shippers", d: "Learn what goes into rail shipping costs and how different variables can impact pricing.", tag: "Cost + Economics", min: 8 },
    { img: "art-modes", alt: "A BNSF train crossing a tall steel trestle at sunrise", t: "Carload vs Intermodal: Choosing the Right Rail Option", d: "Explore how carload and intermodal rail services compare in terms of equipment, flexibility, and use cases.", tag: "Modes + Equipment", min: 5 },
    { img: "art-journey", alt: "A dispatcher at a desk with eight screens", t: "Journey of a Single Car on the BNSF Network", d: "Follow a single car as it travels from multiple customer locations along the BNSF network.", tag: "Operations + Tracking", min: 4 },
  ];
  const HEAD = {
    articles: { h: "Recommended Reading", p: "A closer look at the network, tools, and expertise behind every move." },
    featured: { e: "Featured article", h: "Your Guide to Start Shipping" },
    safety: { h: "Our Safety Framework", p: "We follow three core pillars to maintain safety and security for our communities, employees, and customers." },
    vision: { e: "Responsibility", h: "Our Safety Vision" },
    california: { e: "Responsibility", h: "Our Commitment to California", p: "Explore what BNSF is doing for communities, safety, and employees in the Pacific West." },
    network: { h: "Network Resilience", p: "At times the environment we operate in poses challenges in the form of extreme weather or disruptive events such as wildfires and flooding." },
  };
  const ROWS = {
    california: [
      { img: "barstow", alt: "Rail lines curving through desert at sunset", e: "Project", t: "Barstow International Gateway", d: "BNSF is investing more than $1.5 billion in the 4,500-acre Barstow International Gateway to enhance freight efficiency and reduce highway and port congestion.", l: "Explore more" },
      { img: "scig", alt: "Aerial view of a container port", e: "Project", t: "Southern California International Gateway (SCIG)", d: "A planned $500+ million investment by BNSF to build a new, state-of-the-art intermodal rail yard facility located within four miles of the San Pedro Bay ports.", l: "Explore more" },
    ],
    network: [
      { img: "stormwater", alt: "Aerial view of a rail yard beside floodwater", e: "Resilience initiative", t: "Stormwater in Urban Areas", d: "As communities grow and rainfall increases, BNSF prioritizes the adaptation and resilience of our stormwater systems. For every new or replacement bridge, we perform hydraulic analyses to evaluate flood risks.", l: "Learn more" },
      { img: "wildfire", alt: "A burned rail bridge in wildfire smoke", e: "Resilience initiative", t: "Wildfires", d: "BNSF has more than 50 wildfire response tank cars and infrastructure protection trailers along our network. We remove trees and brush surrounding critical infrastructure to eliminate wildfire fuel.", l: "Learn more" },
      { img: "flood", alt: "Aerial view of track washed out by a flood", e: "Resilience initiative", t: "Flood Response", d: "Efforts in 2025 included replacing an entire washed-out bridge at Mammoth Springs, Arkansas, in five days, a full 18 hours ahead of schedule.", l: "Learn more" },
    ],
    icon: [
      { ico: "stop", w: "STOP", t: "Compliance Risk Identified", d: "If you answered NO to any of the questions, don’t proceed. The action could present serious consequences for you and the company.", l: "Learn more" },
      { ico: "pause", w: "PAUSE", t: "Ask Before Acting", d: "If you are unsure about the answer to any of the questions, don’t proceed and seek guidance from your supervisor and/or the BNSF Compliance Team.", l: "Learn more" },
      { ico: "go", w: "GO", t: "Move Forward", d: "If you comfortably answered YES to every question, it would seem reasonable for you to proceed.", l: "Learn more" },
    ],
  };
  const svg = (vb, d, w = 1.5) => `<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    arrow: svg("0 0 14 11", '<path d="M.8 5.5h12M8.4 1l4.6 4.5L8.4 10"/>', 1.3),
    clock: svg("0 0 24 24", '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l-4-2"/>'),
    stop: svg("1 1 22 22", '<path d="M7.86 2h8.28L22 7.86v8.28L16.14 22H7.86L2 16.14V7.86L7.86 2zM15 9l-6 6M9 9l6 6"/>', .35),
    pause: svg("1 1 22 22", '<path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3zM10.3 11v6M13.7 11v6"/>', .35),
    go: svg("1 1 22 22", '<circle cx="12" cy="12" r="10"/><path d="m8.6 12.2 2.3 2.3 4.6-4.8"/>', .35),
  };

  /* ---------- State ---------- */
  const s = { step: 0, bg: "dark200", accent: "Mixed", cards: 3, rows: "none", tile: "photo", title: true, link: true, addon: false, view: "desktop", space: false, kind: "photo", why: "" };
  let chosenView = false;
  const isArt = () => s.kind === "article";
  const bgOf = () => BGS.find((b) => b.id === s.bg);
  const allAccents = () => (bgOf().dark ? ON_DARK : ON_LIGHT);
  const colorAt = (i) => (s.accent === "None" ? null : s.accent === "Mixed" ? MIX[i % 4] : s.accent);

  /* The theme: every BNSF piece reads its colors from here */
  function theme() {
    const b = bgOf(), dark = b.dark, block = b.id === "lightA" || b.id === "darkA";
    const text = dark ? "Chromium" : "Lead", t2 = dark ? "Mercury" : b.id === "lightA" ? "Lead" : "Steel";
    const head = !dark && s.accent !== "None" ? s.accent : text;
    /* icon tiles alternate two shades; on blue they swap to whichever blue stands out */
    const tile = b.id === "darkA" ? ["Sky Tint 1", "Sky Tint 2"] : b.id === "lightA" ? ["Sapphire", "Sapphire Tint 1"] : !dark && s.accent !== "None" ? [s.accent] : ["Deep Teal"];
    if (tile[0] === "Deep Teal") tile.push("Deep Teal 2");
    const v = { bg: C[b.base], text: C[text], text2: C[t2], head: C[head], arrow: block ? C[text] : C[!dark && b.id === "light200" ? "Burnt Orange" : "Lava"], btn: block ? C.Lead : C.Lava, btnh: block ? "#000" : C.Firebrick, btnl: block ? C[text] : C.Lava, btn2h: block ? C[text] : C.Firebrick, focus: dark ? (b.id === "darkA" ? C.Chromium : C.Sky) : C.Sapphire, tile: C[tile[0]], tile2: tile[1] ? C[tile[1]] : blend(C[tile[0]], "#000000", .12), tileink: b.id === "darkA" ? C.Lead : C.Chromium };
    return { css: Object.entries(v).map(([k, x]) => `--${k}:${x}`).join(";"), text, t2, head };
  }
  const cvar = (i) => { const c = colorAt(i); return c ? ` style="--c:${C[c]}"` : ""; };

  /* ---------- Atoms ---------- */
  /* Dotted lines. A point on a line is 0 (sky) to 1 (lava). Every corner has one value, and each run
     fades from the value at its start to the value at its end, so colors never change abruptly. */
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const blend = (a, b, t) => { const x = rgb(a), y = rgb(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
  const lineColor = (v) => { const sky = C.Sky; if (bgOf().id === "lightA") return C.Lead; /* on Sky, the line is plain Lead */ return v < .55 ? blend(sky, "#f78913", v / .55) : blend("#f78913", C.Lava, (v - .55) / .45); };
  /* start / end say where the line's first and last dash sit: 1 = on a line crossing inside this box's edge,
     -1 = on a line just past the edge, 0 = at the edge, where the same line carries on. parts = columns to line up with. */
  const seg = (side, a, b, start = 1, end = 1, parts = 1) => {
    const stops = [0, .25, .5, .75, 1].map((t) => `${typeof a === "string" ? blend(a, lineColor(b), t) : lineColor(a + (b - a) * t)} ${10 + 80 * t}%`);
    return `<i class="ln ${side}" data-d="${start},${end},${parts}" style="--g:${stops.join(",")}"></i>`;
  };
  const at = (p) => Math.max(0, Math.min(1, (p - .1) / .8)); /* the value a share p of the way along a full run */
  const frame = (cols = 1) => seg("t", 0, 1, 1, 1, cols) + seg("r", 1, 0) + seg("b", 1, 0, 1, 1, cols) + seg("l", 0, 1);
  const link = (t, caps) => `<button type="button" class="link${caps ? " caps" : ""}" data-at="link">${t}${I.arrow}</button>`;
  const meta = (c) => `<div class="crd-meta"><span class="tag" data-at="tag">${c.tag}</span><span class="time" data-at="time">${I.clock}${c.min} min read</span></div>`;

  /* ---------- Card, row, component ---------- */
  function card(c, i, o = {}) {
    const one = o.one, tag = isArt();
    const title = one || !s.title ? "" : `<h4 class="${tag ? "h5m" : "h5"}" data-at="title"${cvar(i)}>${c.t}</h4>`;
    return `<div class="crd${tag ? " crd--tag" : ""}${tag && !title && !one ? " crd--bare" : ""}">
      <img class="crd-img" data-at="photo" src="${IMG}${c.img}.webp" alt="${c.alt}"${c.img === "cargo" ? ' style="object-position:50% 25%"' : ""}>
      <div class="crd-txt">${title}<p class="${tag && !one ? "light" : "h6"}" data-at="body">${c.d}</p>${tag ? meta(c) : ""}${s.link ? link(tag ? "Read more" : "Learn more", 1) : ""}</div>
      ${o.last ? "" : seg("r in", at(o.p), 1 - at(o.p), o.top ? 1 : 0, o.bottom ? 1 : 0)}
    </div>`;
  }
  function row(r, i, k) {
    const a = at(i / k), b = at((i + 1) / k);
    const pic = r.ico ? `<div class="row-tile" data-at="photo">${I[r.ico]}<span>${r.w}</span></div>` : `<img class="row-img" data-at="photo" src="${IMG}${r.img}.webp" alt="${r.alt}">`;
    const c = s.accent === "Mixed" ? 0 : i;
    return `<div class="row">${pic}<div class="row-txt"><div class="row-top">${r.e ? `<p class="eyebrow" data-at="eyebrow">${r.e}</p>` : ""}<h4 class="h4" data-at="title"${cvar(c)}>${r.t}</h4></div>
      <div class="row-rest"><p class="body" data-at="body">${r.d}</p>${r.l && s.link ? link(r.l) : ""}</div></div>${seg("t", a, 1 - a) + seg("r", 1 - a, 1 - b, 1, i === k - 1 ? 1 : -1) + seg("l", a, b, 1, i === k - 1 ? 1 : -1) + (i === k - 1 ? seg("b", 1, 0) : "")}</div>`;
  }
  function block(o = {}) {
    const rows = o.rows || s.rows, n = s.cards, m = s.view === "mobile";
    const icon = rows === "only" && s.tile === "icon" || rows === "above" && s.tile === "icon";
    const set = icon ? "icon" : rows === "above" ? "california" : rows === "only" ? "network" : "";
    const h = rows === "only" && icon ? null : rows === "only" ? HEAD.network : rows === "above" ? HEAD.california : isArt() ? (n === 1 ? HEAD.featured : HEAD.articles) : n === 1 ? HEAD.vision : n === 3 ? HEAD.safety : { h: HEAD.safety.h, p: "How we maintain safety and security for our communities, employees, and customers." };
    const cards = isArt() ? ARTICLES.slice(0, n) : n === 1 ? VISION : (rows === "above" ? CALIFORNIA : SAFETY).slice(0, n);
    const per = m ? 1 : n === 4 ? 2 : n;
    return `<div class="bn blk${m ? " blk--m" : ""}${n === 1 ? " blk--1" : ""}" style="${theme().css};--n:${per}">
      ${h ? `<div class="blk-head">${seg("l", o.page ? o.from : 0, 0, 0, -1)}${h.e ? `<p class="eyebrow">${h.e}</p>` : ""}<h3 class="h2">${h.h}</h3>${h.p ? `<p class="lg">${h.p}</p>` : ""}</div>` : `<div class="blk-gap">${seg("r", 0, 1, 0, -1)}</div>`}
      ${rows !== "none" ? `<div>${ROWS[set].map((r, i, a) => row(r, i, a.length)).join("")}</div>` : ""}
      ${rows === "above" ? `<div class="blk-gap">${seg("l", 1, 0, -1, -1)}</div>` : ""}
      ${rows !== "only" ? `<div class="blk-cards">${cards.map((c, i) => card(c, i, { one: n === 1, last: (i + 1) % per === 0, p: (i % per + 1) / per, top: i < per, bottom: i >= cards.length - per })).join("")}${frame(per)}</div>` : ""}
      ${s.addon ? `<div class="blk-gap">${seg("l", 1, 1, -1, 0)}</div><div class="addon-line"><img src="${IMG}loco.webp" alt="">${seg("l", 1, 1, 0, 1) + seg("b", 1, 0)}</div><div class="addon">${seg("r", 0, 0, -1, 0)}<p>Discover more about how we’re making waves in the west</p>${link("BNSF in California")}</div>` : ""}
      <div class="blk-gap">${seg("r", 0, o.page ? 1 : 0, s.addon ? 0 : -1, 0)}</div>
    </div>`;
  }

  /* ---------- The page around the block. Text that was lorem ipsum in the template is set here ---------- */
  const say = (x, y, w, cls, html) => `<div class="say ${cls}" style="left:${x}px;top:${y}px;width:${w}px">${html}</div>`;
  const QUOTE = "<p><b>Safety is the first thing we talk about every shift,</b> and the last thing we check before anyone goes home. The technology helps, but it’s people looking out for each other that makes it work.</p><p>When someone speaks up about a hazard, we fix it and share what we learned across the network.</p>";
  const BY = "Field Safety Lead<small>BNSF Railway</small>";
  const NEWS = "FORT WORTH, TEXAS – BNSF Railway and COFC Logistics are expanding their container program, giving customers more intermodal options across the U.S. and into Mexico.";
  const PAGE = {
    desktop: {
      top: [["nav", 87, "BNSF site header"], ["hero", 499, "Hero: Our Commitment to Safety + Security"], ["quote", 648, "Portrait beside a quote", say(513, 126, 803, "q", QUOTE) + say(513, 377, 368, "by", BY)], ["stats", 1046, "Safety statistics"]],
      end: [["cargo", 600, "Cargo Security"], ["ai", 594, "Leveraging Technology and AI"], ["know", 530, "Did you know? fact about the Network Operations Center"], ["hazmat", 961, "BNSF Hazmat: Committed to Safety"], ["story", 1305, "Our Safety Vision", `<i class="ln l" data-d="-1,0,1" style="left:84px;top:1206px;--g:#0069aa 10%,#409597 35%,#f78913 65%,#f85d13 90%"></i>`],
        ["news", 1302, "Safety in the News", say(631, 392, 621, "nh", "COFC Logistics and BNSF to Expand Container Program") + say(631, 652, 588, "nb", NEWS)
          + say(124, 1023, 167, "tagw", "Partnership") + say(124, 1067, 344, "nt on", "Leveraging relationships to expand offerings") + say(548, 1023, 167, "tagw", "New services") + say(548, 1067, 330, "nt", "Expanding intermodal solutions from coast to coast") + say(972, 1023, 180, "tagw", "Announcements") + say(972, 1067, 330, "nt", "New intermodal facility opens in Salt Lake City")],
        ["foot", 484, "BNSF site footer"]],
    },
    mobile: {
      top: [["nav", 80, "BNSF site header"], ["hero", 803, "Hero: Our Commitment to Safety + Security"], ["quote", 1433, "Portrait above a quote", say(64, 606, 268, "q", QUOTE) + say(64, 1162, 268, "by", BY)], ["stats", 1784, "Safety statistics", `<i class="ln l" data-d="0,-1,1" style="left:24px;top:0;height:258px;--g:#82b8c9 10%,#d5d4d4 90%"></i><i class="ln l" data-d="-1,0,1" style="left:24px;top:1635px;--g:#d5d4d4,#d5d4d4"></i>`]],
      end: [["cargo", 489, "Cargo Security"], ["ai", 742, "Leveraging Technology and AI"], ["know", 914, "Did you know? fact about the Network Operations Center"], ["hazmat", 1990, "BNSF Hazmat: Committed to Safety", say(24, 221, 318, "nb", "First responder training is a top priority for BNSF and the safety of communities.")], ["story", 1396, "Our Safety Vision", `<i class="ln l" data-d="0,0,1" style="left:365px;top:0;height:119px;--g:#0069aa,#0069aa"></i>`], ["news", 1178, "Safety in the News", say(54, 823, 282, "nb sm", NEWS)], ["foot", 891, "BNSF site footer"]],
    },
  };

  /* ---------- Controls ---------- */
  const chip = (k, v, label, on, o = {}) => `<button type="button" class="ds-chip${on ? " is-on" : ""}" data-k="${k}" data-v="${v}" aria-pressed="${!!on}"${o.off ? ` aria-disabled="true" data-off="${o.off}"` : ""}>${o.dot ? `<span class="ds-dot" style="background:${o.dot}"></span>` : ""}${label}</button>`;
  const group = (label, chips, extra = "") => `<div class="ds-group" role="group" aria-label="${label}"><p class="ds-label">${label}</p><div class="ds-chips">${chips}</div>${extra}</div>`;
  const G = {
    bg: () => group("Background", BGS.map((b) => chip("bg", b.id, b.base, s.bg === b.id, { dot: C[b.base] })).join("")),
    accent: () => {
      const b = bgOf();
      return group("Heading accent", allAccents().map((a) => chip("accent", a, a, s.accent === a, {
        dot: a === "None" ? "" : a === "Mixed" ? `conic-gradient(${MIX.map((m, i) => `${C[m]} ${i * 25}% ${i * 25 + 25}%`).join(",")})` : C[a], off: !b.ok.includes(a) ? b.why : s.step === 2 && !s.title && s.kind !== "row" ? "Turn the card heading on to see its accent." : "" })).join(""), `<p class="ds-why" aria-live="polite">${s.why || b.why || ""}</p>`);
    },
    cards: (only = [1, 2, 3, 4]) => group("Cards", only.map((n) => chip("cards", n, n, s.cards === n && !(s.rows === "only" && s.step === 3), { off: s.rows === "only" && s.step === 3 ? "Cards are hidden while it’s rows only." : "" })).join("")),
    rows: () => group("Project rows", [["none", "None"], ["above", "Above cards"], ["only", "Rows only"]].map(([v, l]) => chip("rows", v, l, s.rows === v)).join("")),
    tile: () => (s.rows === "none" ? "" : group("Row image", [["photo", "Photo"], ["icon", "Icon"]].map(([v, l]) => chip("tile", v, l, s.tile === v)).join(""))),
    extras: (add) => group("Extras", (add && s.step === 3 && s.rows === "only" ? "" : chip("title", "", "Card heading", s.title && !(add && s.cards === 1), { off: add && s.cards === 1 ? "With one card, the section heading does this job." : "" })) + chip("link", "", "Link", s.link) + (add ? chip("addon", "", "Train callout", s.addon) : "")),
    view: () => group("Screen", chip("view", "desktop", "Desktop", s.view === "desktop") + chip("view", "mobile", "Mobile", s.view === "mobile")),
    kind: (rows) => group("Card type", chip("kind", "photo", "Photo card", s.kind === "photo" || !rows && s.kind === "row") + chip("kind", "article", "Tagged article", isArt()) + (rows ? chip("kind", "row", "Project row", s.kind === "row") : "")),
    space: () => group("Overlay", chip("space", "", "Spacing tokens", s.space)),
  };

  /* ---------- Steps ---------- */
  const STEPS = [
    {
      id: "tokens", label: "Tokens", h: "Tokens decide which colors can meet",
      p: "Pick a background. The text and accents follow, and pairings the system doesn’t allow are switched off.",
      controls: () => G.bg() + G.accent(),
      stage() {
        const b = bgOf(), t = theme(), bg = C[b.base];
        const accents = s.accent === "None" ? [] : s.accent === "Mixed" ? MIX : [s.accent];
        const item = (name, token, base) => { const r = ratio(C[base], bg); return `<li><span class="tk-sw" style="background:${C[base]}"></span><span class="tk-name">${name}</span><span class="tk-ratio">${r.toFixed(1)}:1</span><span class="tk-from">${token} → ${base}</span><span class="tk-pass">${r >= 4.5 ? "Any size" : "Large text only"}</span></li>`; };
        return `<div class="tk"><div class="bn tk-say ds-edge" style="${t.css}"><p class="eyebrow">Responsibility</p><h3 class="h2">Our Safety Framework</h3>${(accents.length ? accents : [null]).map((a, i) => `<h4 class="h5"${a ? ` style="--c:${C[a]}"` : ""}>${SAFETY[i].t}</h4>`).join("")}<p class="h6" style="font-size:18px;line-height:26px">We follow three core pillars to maintain safety and security.</p></div>
          <ul class="tk-list"><li><span class="tk-sw" style="background:${bg}"></span><span class="tk-name">Background</span><span class="tk-ratio"></span><span class="tk-from">${b.token} → ${b.base}</span><span class="tk-pass">${bg.toUpperCase()}</span></li>
          ${item("Main text", b.dark ? "Text-Inverse-Primary" : "Text-Primary", t.text)}${item("Eyebrows", b.dark ? "Secondary text" : t.t2 === "Lead" ? "Text-Primary" : "Text-Secondary", t.t2)}${accents.map((a) => item(accents.length > 1 ? "Heading accent" : "Heading accent", ACCENT_TOKEN[a], a)).join("")}</ul></div>
          <div class="tk-rule"><p>Lava on black passes contrast, but too much of it starts to look like Halloween. I wrote the guidelines to point to Ruby Coral instead.</p>
          <figure><div class="tk-demo" style="--k:#f85d13"><i></i><i></i><i></i></div><figcaption>Avoid: large areas of Lava on Lead</figcaption></figure>
          <figure><div class="tk-demo" style="--k:#df2847"><i></i><i></i><i></i></div><figcaption>Better: Ruby Coral on Lead</figcaption></figure></div>`;
      },
      foot: () => "For WCAG 2.1 accessibility, AA compliance needs 4.5:1, or 3:1 for large text.",
    },
    {
      id: "atoms", label: "Atoms", h: "Atoms take their colors from the tokens",
      p: "Hover or tab through the links and buttons to see their states.",
      controls: () => G.bg() + G.accent(),
      stage() {
        const t = theme(), a0 = colorAt(0), it = (show, cap) => `<div class="at-item"><div class="at-show">${show}</div><p class="at-cap">${cap}</p></div>`;
        const blockBg = bgOf().id === "lightA" || bgOf().id === "darkA";
        return `<div class="bn at ds-edge" style="${t.css}">
          ${it('<p class="eyebrow">Responsibility</p>', "Eyebrow, 16 px")}${it('<h3 class="h2">Safety</h3>', "Heading 2, 70 px light, shown smaller")}${s.accent === "Mixed"
            ? it(`<div class="at-set">${["Prevention", "Mitigation", "Response", "Security"].map((w, i) => `<h4 class="h5"${cvar(i)}>${w}</h4>`).join("")}</div>`, "Card titles, 24 px bold, " + MIX.slice(0, 3).join(", ") + " and " + MIX[3])
            : it(`<h4 class="h5"${cvar(0)}>Prevention</h4>`, `Card title, 24 px bold${a0 ? ", " + a0 : ""}`)}
          ${it('<p class="h6">Training, technology and an empowered workforce.</p>', "Body, 22 px")}${it(link("Learn more", 1), "Link with arrow")}${it('<button type="button" class="btn btn--1">Start shipping today</button>', blockBg ? "Primary button, non-accent version" : "Primary button")}
          ${it('<button type="button" class="btn btn--2">More articles</button>', "Secondary button")}${it('<span class="tag">Community</span>', "Tag")}${it(`<span class="time">${I.clock}4 min read</span>`, "Read time")}
          ${it(`<div class="at-line" data-wide>${seg("l", 0, 1, 0, 1) + seg("b", 1, 0)}</div>`, "Dotted line. It stands in for track, so it always connects to the next piece")}</div>`;
      },
      foot: () => "",
    },
    {
      id: "card", label: "Card", h: "Atoms snap together into a card",
      p: "Point at a part to find it on the card, or turn on the spacing tokens to see what holds it together.",
      controls: () => G.kind(1) + (s.kind !== "row" ? G.extras() : group("Extras", chip("link", "", "Link", s.link))) + G.space() + G.bg() + G.accent(),
      stage() {
        const isRow = s.kind === "row", parts = [["photo", "Photo", isRow ? "306 px square" : "325 px tall"]];
        if (isRow) parts.push(["eyebrow", "Eyebrow", "16 px caps"]);
        if (isRow || s.title) parts.push(["title", isRow ? "Heading 4" : "Card heading", isRow ? "40 px light" : isArt() ? "24 px roman" : "24 px bold"]);
        parts.push(["body", "Body", isRow ? "16 px" : isArt() ? "16 px light" : "22 px"]);
        if (isArt()) parts.push(["tag", "Tag", "12 px caps"], ["time", "Read time", "14 px"]);
        if (s.link) parts.push(["link", "Link with arrow", "16 px"]);
        const phone = root.clientWidth < 640;
        return `<div class="cd${isRow ? " cd--row" : ""}"><div class="bn cd-mat ds-edge${phone && isRow ? " blk--m" : ""}" style="${theme().css};${phone && isRow ? "width:auto;" : ""}">${isRow ? `<div class="ds-fit cd-fit" data-min="${phone ? 342 : 780}">` : ""}<div class="cd-one${isRow ? " is-row" : ""}">${(isRow ? row(ROWS.california[0], 0, 1) : card(isArt() ? ARTICLES[0] : SAFETY[0], 0, { last: true }) + frame()).replace(/<(\/?)h4/g, "<$1h3")}</div>${isRow ? "</div>" : ""}</div>
          <div><p class="ds-label">Made of</p><ul class="cd-list">${parts.map(([k, n, d]) => `<li><button type="button" data-hl="${k}">${n}<small>${d}</small></button></li>`).join("")}</ul></div></div>`;
      },
      after() { if (s.space) spacing(); },
      foot: () => (s.space ? "Labels are the token names from the design system. The scale is based on 4-pixel steps." : ""),
    },
    {
      id: "component", label: "Component",
      h: "One component, with options",
      p: "This brings six related components into one. (rendered smaller than actual size on desktop)",
      controls: () => (s.rows === "only" ? "" : G.kind()) + G.cards() + G.rows() + G.tile() + G.extras(1) + G.bg() + G.accent() + G.view(),
      stage() {
        return s.view === "mobile" ? `<div class="ds-scroll is-m ds-edge" tabindex="0" role="region" aria-label="Mobile preview, scrolls"><div class="ds-fit" data-w="390">${block()}</div></div>` : `<div class="ds-fit ds-edge" data-w="1440">${block()}</div>`;
      },
      foot: () => "",
    },
    {
      id: "page", label: "Page", h: "The component drops into a real page",
      p: "This is the Commitment to Safety template. The section you land on is live and follows your choices. The rest of the page is a picture, with sample copy for the quote and news.",
      controls: () => G.kind() + G.cards([2, 3]) + G.extras(1) + G.bg() + G.accent() + G.view(),
      stage() {
        const m = s.view === "mobile", w = m ? 390 : 1440, p = PAGE[m ? "mobile" : "desktop"];
        const pics = (list) => list.map(([n, h, alt, text]) => `<div class="pic" style="height:${h}px"><img src="${IMG}${m ? "m" : "d"}-${n}.webp" width="${w}" height="${h}" alt="${alt}">${text || ""}</div>`).join("");
        /* the line above the block is silver, so the block's own line starts there */
        const html = block({ rows: "none", page: true, from: s.bg === "lightA" ? 0 : "#d5d4d4" });
        return `<div class="ds-scroll ds-edge${m ? " is-m" : ""}" data-page tabindex="0" role="region" aria-label="Page preview, scrolls"><div class="ds-fit" data-w="${w}"><div class="pg" style="width:${w}px">${pics(p.top)}<div data-live>${html}</div>${pics(p.end)}</div></div></div>`;
      },
      after(fresh) {
        const sc = root.querySelector("[data-page]"), live = root.querySelector("[data-live]");
        if (fresh || pageTop == null) sc.scrollTop = live.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - sc.clientHeight * .12;
        else sc.scrollTop = pageTop;
      },
      foot: () => "",
    },
  ];
    let pageTop = null;

  /* Fit the dashes to each line, about 4 on and 4 off, so that a dash is centered on every corner and crossing.
     Two lines that carry on from each other then share one whole dash. Worked out as shares of the line's length. */
  function dashes() {
    const lines = [...root.querySelectorAll(".ln")].map((e) => { const b = e.getBoundingClientRect(), flat = b.width > b.height; return [e, flat ? b.width : b.height, flat ? b.height : b.width]; });
    const d = window.devicePixelRatio || 1, whole = (n) => Math.max(1, Math.round(n * d)) / d;
    const thick = (e) => { const f = e.closest(".ds-fit"); return whole(e.classList.contains("in") ? 1 : f ? +f.dataset.line : root.clientWidth < 640 ? 1 : 2); };
    const every = (e) => { const f = e.closest(".ds-fit"); return f ? +f.dataset.step : 8; };
    const plan = lines.map(([e, len, t]) => {
      const [start, end, parts] = (e.dataset.d || "1,1,1").split(",").map(Number), unit = t / thick(e), half = (e.classList.contains("in") ? thick(e.closest(".blk-cards") ? e.closest(".blk-cards").lastElementChild : e) * unit : t) / 2;
      const span = len - (start + end) * half, n = parts * Math.max(1, Math.round(span / parts / (every(e) * unit)));
      return [e, 100 * start * half / len, 100 * span / n / len];
    });
    plan.forEach(([e, from, step]) => { if (isFinite(step)) { e.style.setProperty("--o", from + "%"); e.style.setProperty("--p", step + "%"); } });
  }

  /* Scale the 1440 and 390 px designs to the room there is */
  function fit() {
    root.style.setProperty("--ln", root.clientWidth < 640 ? "1px" : "2px"); /* always 1 px on phones */
    root.querySelectorAll(".ds-fit").forEach((f) => { const min = +f.dataset.min, w = min ? Math.max(min, f.clientWidth) : +f.dataset.w, k = f.clientWidth / w, one = f.firstElementChild; one.style.zoom = k;
      if (min) { one.style.width = w + "px"; one.style.setProperty("--k", k); } /* the project row keeps a comfortable width and shrinks as a whole below it */
      /* the design is scaled to fit, so size the dotted lines in whole screen pixels: otherwise neighbours round differently */
      const page = w === 1440 && f.querySelector(".pg"); /* on the page, lines and dashes shrink with the picture around them */
      f.dataset.step = f.querySelector(".pg") ? 8 * k : 8;
      const d = window.devicePixelRatio || 1, px = (n) => Math.max(1, Math.round(n * d)) / d / k + "px";
      f.style.setProperty("--ln", px(f.dataset.line = page ? 2 * k : w === 390 || k < .6 || min && root.clientWidth < 640 ? 1 : 2)); f.style.setProperty("--ln-in", px(1)); });
    if (s.step === 2 && s.space) spacing();
    dashes();
    if (root.querySelector(".ds-loco")) place();
  }

  /* Spacing overlay, measured from the card as drawn */
  function spacing() {
    const box = root.querySelector(".cd-one"), txt = box.querySelector(".crd-txt, .row-txt");
    if (!txt || getComputedStyle(txt).display === "contents") return;
    txt.querySelectorAll(".sp").forEach((e) => e.remove());
    const k = parseFloat(box.style.zoom) || 1, at = (e) => { const b = e.getBoundingClientRect(); return { top: b.top / k, bottom: b.bottom / k, width: b.width / k, height: b.height / k }; };
    const st = getComputedStyle(txt), B = at(txt), pad = { t: parseFloat(st.paddingTop), l: parseFloat(st.paddingLeft), b: parseFloat(st.paddingBottom) };
    if (getComputedStyle(txt).position === "static") txt.style.position = "relative";
    const add = (x, y, w, h, px) => { const e = document.createElement("i"); e.className = "sp"; e.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; if (SPACE[px]) e.innerHTML = `<b>${SPACE[px]} ${px}</b>`; txt.appendChild(e); };
    const kids = [...txt.children].filter((k) => !k.classList.contains("sp"));
    add(0, 0, B.width, pad.t, pad.t); add(0, B.height - pad.b, B.width, pad.b, pad.b); add(0, pad.t, pad.l, B.height - pad.t - pad.b, 0);
    const lab = txt.lastElementChild; lab.innerHTML = `<b class="v">${SPACE[pad.l]} ${pad.l}</b>`;
    for (let i = 1; i < kids.length; i++) {
      const a = at(kids[i - 1]), b = at(kids[i]), g = Math.round(b.top - a.bottom);
      if (g > 2) add(pad.l, a.bottom - B.top, B.width - pad.l * 2, g, g);
    }
  }

  /* ---------- Univers ----------
     Univers is licensed for making images, not for running live on a website, so no font file ships here.
     Each word is a flat picture (type/*.webp) laid out like text: it wraps, scales and takes any color. */
  let faces = null;
  const faceOf = (el) => { const c = getComputedStyle(el), size = parseFloat(c.fontSize); return [c.fontWeight, (parseFloat(c.letterSpacing) / size || 0).toFixed(3), c.textTransform === "uppercase" ? "caps" : "", size >= 36 ? "large" : ""].join("|"); };
  function runs() {
    const out = [];
    root.querySelectorAll(".bn, .pic").forEach((box) => {
      const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) { const el = w.currentNode.parentElement; if (w.currentNode.data.trim() && !el.closest(".ut, .at-cap, .sp")) out.push([w.currentNode, el]); }
    });
    return out;
  }
  function typeset() {
    if (!faces) return;
    runs().forEach(([node, el]) => {
      const f = faces[faceOf(el)], parts = node.data.split(/(\s+)/);
      if (!f || parts.some((p) => p.trim() && !f.words[p])) return;
      const word = (p) => { const [x, y, w] = f.words[p]; return `<span class="u" style="width:${(w + .24).toFixed(4)}em;-webkit-mask-position:${-x}em ${-y}em;mask-position:${-x}em ${-y}em"></span>`; };
      const t = document.createElement("span"); t.className = "ut";
      t.innerHTML = `<span class="ur"></span><span class="uv ${f.id}" aria-hidden="true" style="word-spacing:${f.space}em">${parts.map((p) => (p.trim() ? word(p) : p ? " " : "")).join("")}</span>`;
      t.firstChild.textContent = node.data;
      node.replaceWith(t);
    });
  }
  async function loadType() {
    const base = (root.dataset.base || "") + "type/", list = await (await fetch(base + "univers.json")).json(), css = [];
    await Promise.all(Object.values(list).map(async (f, i) => {
      f.id = "uf" + i; const url = new URL(base + f.file, document.baseURI).href, im = new Image(); im.src = url; await im.decode(); f.im = im;
      css.push(`.${f.id} .u{-webkit-mask-image:url("${url}");mask-image:url("${url}");-webkit-mask-size:${f.size[0]}em ${f.size[1]}em;mask-size:${f.size[0]}em ${f.size[1]}em}`);
    }));
    const st = document.createElement("style"); st.textContent = css.join("\n"); document.head.append(st);
    faces = list; draw(false);
  }

  /* Hover underline, drawn left to right. On hover it is placed on whole screen pixels, at any preview scale,
     and gaps are left where a letter crosses it, as in the system. */
  function rule(el) {
    const ut = el.querySelector(".ut"), us = ut ? [...ut.querySelectorAll(".u")] : [];
    if (!us.length) return;
    const btn = el.classList.contains("btn"), f = Object.values(faces).find((x) => ut.querySelector("." + x.id)), words = ut.firstChild.textContent.split(/\s+/).filter(Boolean);
    const box = ut.getBoundingClientRect(), at0 = us[0].getBoundingClientRect(), em = at0.height / 1.25, px = 1 / (devicePixelRatio || 1);
    const drop = btn ? (el.classList.contains("btn--2") ? .25 : .14) : el.classList.contains("caps") ? .21 : .14; /* distance under the baseline */
    const ico = el.querySelector("svg"), line = ico ? ico.getBoundingClientRect().width * 1.3 / 14 : 1; /* a link's line is as thick as its arrow */
    const h = Math.max(1, Math.round(line / px)) * px, y = Math.round((at0.top + (.95 + drop) * em) / px) * px;
    const S = f.im.naturalWidth / f.size[0], row = (y - at0.top) / em, gaps = [];
    try {
      us.forEach((u, i) => {
        const [wx, wy, w] = f.words[words[i]], n = Math.ceil((w + .24) * S), c = document.createElement("canvas"), g = c.getContext("2d"), dx = (u.getBoundingClientRect().left - box.left) / em;
        c.width = n; c.height = 1; g.drawImage(f.im, wx * S, (wy + row) * S, n, Math.max(1, h / em * S), 0, 0, n, 1);
        const a = g.getImageData(0, 0, n, 1).data;
        for (let x = 0; x < n; x++) if (a[x * 4 + 3] > 40) { const p = dx + x / S, last = gaps[gaps.length - 1]; if (last && p - .055 - last[1] < .15) last[1] = p + .055; else gaps.push([p - .055, p + .055]); }
      });
    } catch (e) { gaps.length = 0; }
    const t = ut.style, e = (v) => v.toFixed(3) + "em";
    t.setProperty("--rt", e((y - box.top) / em)); t.setProperty("--rh", e(h / em));
    t.setProperty("--rg", gaps.length ? `linear-gradient(90deg,#000 ${e(gaps[0][0])},${gaps.map(([a, b], i) => `transparent ${e(a)} ${e(b)},#000 ${e(b)} ${gaps[i + 1] ? e(gaps[i + 1][0]) : "100%"}`).join(",")})` : "none");
  }

  /* ---------- Draw ---------- */
  root.innerHTML = `<div class="ds-track" role="tablist" aria-label="Levels of the system"><img class="ds-loco" src="${IMG}loco.webp" width="416" height="93" alt="">${STEPS.map((x, i) => `<button type="button" class="ds-step" role="tab" id="ds-tab-${x.id}" aria-controls="ds-panel" data-step="${i}">${x.label}</button>`).join("")}</div>
    <div id="ds-panel" role="tabpanel"><div class="ds-head"><h2></h2><p></p></div><div class="ds-body"><div class="ds-controls"></div><div class="ds-stage"><div data-stage></div><p class="ds-foot" aria-live="polite"></p></div></div></div>`;
  const $ = (q) => root.querySelector(q);

  function draw(fresh) {
    const x = STEPS[s.step], a = document.activeElement, key = a && root.contains(a) && a.dataset.k ? `[data-k="${a.dataset.k}"][data-v="${a.dataset.v}"]` : null;
    if (s.step === 4 && s.cards !== 2) s.cards = 3;
    if (!chosenView) s.view = root.clientWidth < 640 ? "mobile" : "desktop";
    const sc = $("[data-page]"); if (sc) pageTop = sc.scrollTop;
    root.querySelectorAll(".ds-step").forEach((b, i) => { b.setAttribute("aria-selected", i === s.step); b.tabIndex = i === s.step ? 0 : -1; });
    place();
    $("#ds-panel").setAttribute("aria-labelledby", "ds-tab-" + x.id);
    $(".ds-head h2").textContent = x.h; $(".ds-head p").textContent = x.p.replace(/ (\S+) (\S+)$/, "\u00a0$1\u00a0$2"); /* the last three words stay together: no widows */
    $(".ds-controls").innerHTML = x.controls();
    $("[data-stage]").innerHTML = x.stage();
    const f = x.foot(); $(".ds-foot").innerHTML = f; $(".ds-foot").hidden = !f;
    typeset();
    fit();
    if (x.after) x.after(fresh);
    if (key) { const el = $(key); if (el) el.focus({ preventScroll: true }); }
  }
  function place() { $(".ds-loco").style.left = root.querySelectorAll(".ds-step")[s.step].offsetLeft + "px"; }
  function go(i, focus) { s.step = i; s.why = ""; draw(true); if (focus) root.querySelectorAll(".ds-step")[i].focus(); }

  root.addEventListener("click", (e) => {
    const st = e.target.closest("[data-step]"), c = e.target.closest(".ds-chip"), h = e.target.closest("[data-hl]");
    if (st) return go(+st.dataset.step);
    if (h) { const on = h.classList.contains("is-on"); root.querySelectorAll("[data-hl]").forEach((b) => b.classList.remove("is-on")); if (!on) h.classList.add("is-on"); mark(on ? null : h.dataset.hl); return; }
    if (!c) return;
    const { k, v, off } = c.dataset;
    if (off) { const y = $(".ds-why"); if (y) y.textContent = off; return; }
    s.why = "";
    if (k === "bg") { s.bg = v; const b = bgOf(); if (!b.ok.includes(s.accent)) s.accent = b.first; if (b.dark && b.ok.length > 2 && s.accent === "None") s.accent = "Mixed"; if (b.id === "light100" && s.accent === "None") s.accent = "Sapphire"; }
    else if (k === "cards") s.cards = +v;
    else if (["title", "link", "addon", "space"].includes(k)) s[k] = !s[k];
    else { s[k] = v; if (k === "view") { chosenView = true; pageTop = null; } }
    draw(k === "view");
  });
  const mark = (k) => root.querySelectorAll(".cd-one [data-at]").forEach((n) => n.classList.toggle("is-hl", n.dataset.at === k));
  const kept = () => { const b = $("[data-hl].is-on"); return b ? b.dataset.hl : null; };
  root.addEventListener("pointerover", (e) => { const h = e.target.closest && e.target.closest("[data-hl]"); if (h && e.pointerType === "mouse") mark(h.dataset.hl); });
  root.addEventListener("pointerover", (e) => { if (!faces || !e.target.closest) return;
    const box = e.target.closest(".bn .crd, .bn .row") || e.target.closest(".bn .link, .bn .btn"), l = box && (box.matches(".link, .btn") ? box : box.querySelector(".link")); /* anywhere on a card counts as its link */
    if (l && !box.contains(e.relatedTarget)) rule(l); });
  root.addEventListener("pointerout", (e) => { if (e.target.closest && e.target.closest("[data-hl]") && e.pointerType === "mouse") mark(kept()); });
  $(".ds-track").addEventListener("keydown", (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; let i = s.step;
    if (d) i = (i + d + 5) % 5; else if (e.key === "Home") i = 0; else if (e.key === "End") i = 4; else return;
    e.preventDefault(); go(i, true);
  });
  let last = 0;
  const ro = new ResizeObserver(() => { const w = root.clientWidth; if (w === last) return; const cross = (last < 640) !== (w < 640); last = w; cross ? draw(true) : fit(); });
  draw(true); last = root.clientWidth; ro.observe(root);
  document.fonts.ready.then(fit);
  /* fetch the pictures of words as the piece comes near; if they can't load, the text stays in Roboto */
  const near = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { near.disconnect(); loadType().catch(() => {}); } }, { rootMargin: "1200px" });
  near.observe(root);
  window.syslab = { state: s, draw, runs, faceOf };
})();
