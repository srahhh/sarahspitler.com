/* Intel.com search results with generative answers: a working prototype of the design.
   Built at desktop width (or phone width on small screens) and scaled to fit its slide.
   Every query, answer and result is about the Intel Core Ultra 7 155H, as in the design file. */
(() => {
  const root = document.querySelector("[data-searchlab]");
  if (!root) return;
  const IMG = "../assets/img/intel/search/";
  const LOGO = '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 61 24"><path d="M5.01796 0.795615H0.71875V5.09483H5.01796V0.795615Z" fill="currentColor"/><path d="M4.91314 23.1945V7.69588H0.828125V23.1792H4.91314V23.1945ZM31.963 23.3475V19.5531C31.3663 19.5531 30.8614 19.5225 30.4942 19.4613C30.0658 19.4002 29.7445 19.2472 29.5303 19.033C29.3162 18.8188 29.1785 18.5128 29.102 18.0997C29.0408 17.7172 29.0102 17.2123 29.0102 16.6003V11.1995H31.963V7.69588H29.0102V1.6678H24.9251V16.6462C24.9251 17.9161 25.0322 18.9871 25.2464 19.8438C25.4606 20.6853 25.8278 21.3738 26.3327 21.894C26.8376 22.4142 27.5108 22.7814 28.3217 23.0109C29.1479 23.2404 30.1882 23.3475 31.4275 23.3475H31.963ZM55.3409 23.1945V0.474428H51.2559V23.1945H55.3409ZM20.9931 9.22585C19.8609 8.00188 18.2698 7.38989 16.2502 7.38989C15.271 7.38989 14.3684 7.58879 13.5728 7.98658C12.7619 8.38437 12.0887 8.93516 11.5379 9.63895L11.3237 9.92964V9.66955V7.69588H7.29989V23.1792H11.3543V14.9326V15.4987C11.3543 15.4069 11.3543 15.3151 11.3543 15.2233C11.4002 13.7699 11.7521 12.6989 12.4253 12.0104C13.1444 11.276 14.0165 10.9088 15.0109 10.9088C16.189 10.9088 17.0917 11.276 17.6884 11.9798C18.2698 12.6836 18.5758 13.6781 18.5758 14.9479V14.9938V23.1792H22.6914V14.3972C22.7067 12.194 22.1253 10.4498 20.9931 9.22585ZM49.1446 15.4222C49.1446 14.3054 48.9457 13.265 48.5632 12.2858C48.1654 11.3219 47.6146 10.4651 46.9261 9.73074C46.2223 8.99636 45.3808 8.43027 44.4017 8.01718C43.4225 7.60409 42.3362 7.40519 41.1581 7.40519C40.0412 7.40519 38.9856 7.61939 38.0064 8.03248C37.0272 8.46087 36.1704 9.02696 35.4513 9.74604C34.7322 10.4651 34.1509 11.3219 33.7378 12.3011C33.3094 13.2803 33.1105 14.336 33.1105 15.4528C33.1105 16.5697 33.3094 17.6254 33.7072 18.6046C34.105 19.5837 34.671 20.4405 35.3748 21.1596C36.0786 21.8787 36.9507 22.4601 37.9605 22.8732C38.9703 23.3016 40.0871 23.5158 41.2805 23.5158C44.7382 23.5158 46.8802 21.9399 48.1654 20.4711L45.2278 18.2374C44.6158 18.9718 43.1471 19.9662 41.3111 19.9662C40.1636 19.9662 39.2151 19.7061 38.496 19.1707C37.7769 18.6505 37.2873 17.9161 37.0272 17.0134L36.9813 16.8757H49.1446V15.4222ZM37.0119 13.9994C37.0119 12.8672 38.3124 10.8935 41.1122 10.8782C43.9121 10.8782 45.2278 12.8519 45.2278 13.9841L37.0119 13.9994Z" fill="currentColor"/></svg>';

  /* ---------- Icons ---------- */
  const I = {
    glass: '<svg class="sl-glass" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12.4 12.4l3 3" stroke="currentColor" stroke-width="3"/><path class="sl-glass__dot" d="M18 16l2 2-2 2-2-2z"/></svg>',
    search: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="m13 13 5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    x: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    xc: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="currentColor" opacity=".18"/><path d="M5.5 5.5l5 5M10.5 5.5l-5 5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
    chevD: '<svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5 6 6.5l5-5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    chevU: '<svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 6.5 6 1.5l5 5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    chevL: '<svg viewBox="0 0 8 12" aria-hidden="true"><path d="M6.5 1 1.5 6l5 5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    chevR: '<svg viewBox="0 0 8 12" aria-hidden="true"><path d="M1.5 1 6.5 6l-5 5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    info: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M10 9v5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="10" cy="6.2" r="1" fill="currentColor"/></svg>',
    ai: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M23.5 5.5Q25.6 21.4 41.5 23.5 25.6 25.6 23.5 41.5 21.4 25.6 5.5 23.5 21.4 21.4 23.5 5.5Z" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/><path d="M8.5 3Q9.3 7.2 13.5 8 9.3 8.8 8.5 13 7.7 8.8 3.5 8 7.7 7.2 8.5 3Z M39 33.5Q39.8 37.7 44 38.5 39.8 39.3 39 43.5 38.2 39.3 34 38.5 38.2 37.7 39 33.5Z" fill="currentColor"/></svg>',
    up: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 9v8H3V9zM6 9l3.6-6.2c1.2 0 2 .9 1.8 2.1L10.8 8H16a1.6 1.6 0 0 1 1.6 1.9l-1.2 5.8A1.6 1.6 0 0 1 14.8 17H6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>',
    down: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 11V3H3v8zM6 11l3.6 6.2c1.2 0 2-.9 1.8-2.1L10.8 12H16a1.6 1.6 0 0 0 1.6-1.9L16.4 4.3A1.6 1.6 0 0 0 14.8 3H6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>',
    copy: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="6.5" y="6.5" width="10" height="11" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M13.5 6.5V4a1.5 1.5 0 0 0-1.5-1.5H5A1.5 1.5 0 0 0 3.5 4v9A1.5 1.5 0 0 0 5 14.5h1.5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
    lock: '<svg class="sl-lock" viewBox="0 0 12 14" aria-hidden="true"><path fill="currentColor" d="M3 6V4a3 3 0 0 1 6 0v2h.5A1.5 1.5 0 0 1 11 7.5v5A1.5 1.5 0 0 1 9.5 14h-7A1.5 1.5 0 0 1 1 12.5v-5A1.5 1.5 0 0 1 2.5 6H3Zm1.5 0h3V4a1.5 1.5 0 0 0-3 0v2Z"/></svg>',
    user: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="6.5" r="3.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M3.5 18c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
    globe: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M2.5 10h15M10 2.5c2.2 2.2 2.2 12.8 0 15M10 2.5c-2.2 2.2-2.2 12.8 0 15" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>',
    filter: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 3h12l-4.6 5.4V13l-2.8 1.2V8.4z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>',
    menu: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" stroke-width="1.6"/></svg>',
  };

  /* ---------- Content (from the design file) ---------- */
  const CATS = [["Product Information", 540], ["Support", 542], ["Drivers & Software", 463], ["Documentation & Resources", 43], ["Partners", 11], ["Communities", 5], ["Newsroom", 4]];
  const TOPICS = [["AI + Machine Learning", 540], ["Edge + IoT", 542], ["Data Center", 463], ["Networking + Connectivity", 43], ["Robotics", 11], ["High Performance Computing", 5], ["Computer Vision", 4], ["Cloud", 43], ["Security", 11], ["Enterprise PCs", 5], ["Small Business PCs", 4]];
  const FACETS = [
    { id: "product", label: "Product", kind: "links", items: [["Intel® FPGAs", "2,621"], ["Processors", 313], ["Software Development Platform", 13], ["Intel® NUC", 12], ["Wireless", 1]] },
    { id: "type", label: "Content Type", kind: "checks", items: [["Product Change Notifications (PCN)", "4,923"], ["Technical Articles", "1,531"], ["Product Discontinuance Notices", "1,507"], ["Development User Guides", "1,040"], ["Datasheets", 486], ["Cloud Native", 13], ["Natural Language Processing (NLP)", 8]] },
    { id: "codename", label: "Codename", kind: "checks", items: [["Meteor Lake", 44], ["Lunar Lake", 27], ["Sapphire Rapids", 18], ["Arrow Lake", 16], ["Coyote Pass", 14], ["Alder Lake", 12], ["Eagle Stream", 9], ["Ice Lake", 8], ["Raptor Lake", 7], ["Kaby Lake", 7], ["Tiger Lake", 6]] },
  ];
  const DESC_155H = "Intel® Core™ Ultra 7 Processor 155H (24M Cache, up to 4.80 GHz) quick reference with specifications, features, and technologies.";
  const MDDS = "Intel® Core™ Ultra 5 processor 125H, Ultra 7 processor 155H, Ultra 9 processor 185H - 83448 - MDDS";
  const R = [
    { id: "p155", g: 0, tags: ["Product Overview"], title: "Intel® Core™ Ultra 7 Processor 155H", desc: DESC_155H, img: "vpro.webp", imgW: 104, imgH: 59, cat: "Product Information", rec: true },
    { id: "pfam", g: 0, tags: ["Product Overview"], title: "Intel® Core™ Ultra 7 Processors", desc: "Find the latest Intel® Core™ Ultra processor family with specifications, benchmarks, features, Intel® technology, reviews, pricing, and where to buy.", img: "core-ultra.webp", imgW: 66, imgH: 66, cat: "Product Information" },
    { id: "ds", g: 1, tags: ["Updated", "Datasheet"], title: "Intel® Core™ Ultra Processor Datasheet Volume 1 of 2", lock: true, desc: "This describes all publicly disclosed specifications including electrical characteristics, mechanical, and component functionality, a list of major features, a functional description, and an architectural overview.", meta: [["Last Updated:", "08/22/2023"], ["File:", "PDF (383.61 KB)"], ["Content ID:", "786843"], ["Version:", "V1.1"]], btn: "Download", more: "More versions", cat: "Documentation & Resources" },
    { id: "mdds", g: 1, tags: ["Material Declaration Data Sheet"], title: MDDS, desc: "Material Declaration Data Sheet for the following MM#(s): 99CDJZ 99CDJV 99CGJT.", btn: "Download", cat: "Documentation & Resources" },
    { id: "sup", g: 2, tags: ["Support Articles"], title: "Support for Intel® Core™ Ultra processors (Series 1)", desc: "Find support information for Intel® Core™ Ultra processors (Series 1), which may include featured content, downloads, specifications, or warranty.", cat: "Support" },
    { id: "forum", g: 2, tags: ["Community Forum"], title: "Core Ultra 7 165u vs Core Ultra 5 125H", desc: "Core Ultra 7 165u vs Core Ultra 5 125H Looking for a performance processor which will crunch spreadsheets like Pacman eating … Need a good business option.", meta: [["Date:", "06/11/2024"], ["Forum:", "Processors", true]], replies: true, cat: "Communities" },
    { id: "bt", g: 2, tags: ["Drivers and Software"], title: "Intel® Wireless Bluetooth® Drivers for Windows® 10 and Windows 11*", desc: "Installs Intel® Wireless Bluetooth® version 23.70.3 Driver version varies depending on the wireless adapter installed.", meta: [["Date:", "08/20/2024"], ["Version:", "23.70.0"]], cat: "Drivers & Software" },
    { id: "art1", g: 3, tags: ["Article"], title: "Intel® Core™ Ultra processors", desc: DESC_155H, img: "core-ultra-article.webp", imgW: 66, imgH: 66, cat: "Product Information" },
    { id: "art2", g: 3, tags: ["Article"], title: "Intel Core Ultra Extends AI PCs to the Enterprise with New Intel vPro…", desc: "New vPro platform delivers unmatched productivity, security, manageability and stability for businesses of all sizes.", img: "vpro-article.webp", imgW: 104, imgH: 60, cat: "Newsroom" },
  ];
  const GROUPS = [["Overview Content", "Product Information"], ["Technical Content", "Documentation & Resources"], ["Support + Downloads", "Support"], ["More Results", null]];

  /* Generated answers: only facts the design's answer already states, plus the H-series line-up for the comparison */
  const FACTS = [
    "CPU Configuration: 6 Performance Cores + 8 Efficiency Cores + 2 Low-Power Efficiency Cores, for a total of 16 cores and 22 threads",
    "Performance Core Turbo Frequency: Up to 4.8 GHz", "Efficiency Core Turbo Frequency: Up to 3.8 GHz", "L3 Cache: 24MB",
    "Graphics: Intel Arc Xe with 8 graphics cores, up to 2250 MHz", "Base TDP: 28W", "Turbo TDP: Up to 115W",
    "Memory Support: Up to DDR5-5600 MT/s", "Display Support: Up to 7680 x 4320 @ 60Hz (HDMI 2.1 FRL)",
  ];
  const ANSWERS = {
    overview: {
      short: "The Intel Core Ultra 7 155H is a mobile processor designed for mainstream performance laptops, desktop replacement laptops, and powerful ultrabooks. It has 16 CPU cores including six performance cores, a Max…",
      full: "The Intel Core Ultra 7 155H is a mobile processor designed for mainstream performance laptops, desktop replacement laptops, and powerful ultrabooks. It has 16 CPU cores including six performance cores, a Max Turbo Frequency of up to 4.8 GHz, 24MB of cache and Intel Arc graphics with 8 Xe cores. It is part of Intel’s Meteor Lake lineup, built on a chiplet-based design and the Intel 4 process for better power efficiency and performance.",
      sources: ["p155", "pfam", "art1"],
    },
    specs: {
      intro: "Here are the key specs for the Intel Core Ultra 7 155H processor:", bullets: FACTS,
      outro: "The Core Ultra 7 155H is part of Intel’s new Meteor Lake mobile processor lineup, which utilizes a chiplet-based design and Intel 4 process node for improved power efficiency and performance. It is aimed at mainstream performance laptops and ultrabooks.",
      summary: "The Core Ultra 7 155H is a 16-core, 22-thread Meteor Lake mobile processor that reaches up to 4.8 GHz, with 24MB of cache, Intel Arc graphics and a 28W base power, aimed at mainstream performance laptops and ultrabooks.",
      sources: ["p155", "pfam", "ds", "mdds"],
    },
    features: {
      intro: "Key features and benefits of the Intel Core Ultra 7 155H:",
      bullets: ["Hybrid architecture: 6 Performance, 8 Efficiency and 2 Low-Power Efficiency cores (16 cores, 22 threads) balance speed and battery life", "Fast single-threaded work, with Performance cores up to 4.8 GHz", "Built-in Intel Arc graphics with 8 Xe cores, up to 2250 MHz", "24MB of L3 cache and support for DDR5-5600 memory", "Up to 8K (7680 x 4320) displays over HDMI 2.1", "A chiplet-based design on the Intel 4 process for better power efficiency"],
      outro: "Together, these make it a strong fit for mainstream performance laptops and ultrabooks.",
      summary: "It pairs a 16-core hybrid design and up to 4.8 GHz with Intel Arc graphics, fast memory and 8K display support, in an efficient chiplet-based package.",
      sources: ["p155", "pfam", "art1"],
    },
    workloads: {
      intro: "The Core Ultra 7 155H is aimed at mainstream performance laptops, desktop replacement laptops and powerful ultrabooks. It suits:",
      bullets: ["Everyday productivity and heavy multitasking, using its 16 cores and 22 threads", "Content creation such as photo and video editing, helped by integrated Intel Arc graphics", "Media and light gaming, including output to 8K displays", "Work on the go, where its Efficiency and Low-Power Efficiency cores help battery life"],
      outro: "For sustained heavy workloads such as large 3D renders, a desktop or workstation processor may be a better fit.",
      summary: "Best for productivity, multitasking, content creation and light gaming on performance laptops and ultrabooks.",
      sources: ["p155", "pfam", "forum"],
    },
    compare: {
      intro: "Within the Intel Core Ultra (Series 1) H-series, the 155H sits between the Core Ultra 5 125H and the Core Ultra 9 185H:",
      bullets: ["Core Ultra 5 125H: 14 cores and 18 threads, up to 4.5 GHz, 18MB cache", "Core Ultra 7 155H: 16 cores and 22 threads, up to 4.8 GHz, 24MB cache", "Core Ultra 9 185H: 16 cores and 22 threads, up to 5.1 GHz, 24MB cache"],
      outro: "All three share the same chiplet-based Meteor Lake design, so the 155H offers the 185H’s core count at a lower peak frequency.",
      summary: "It sits between the Core Ultra 5 125H and the Core Ultra 9 185H, matching the 185H’s 16 cores at a lower peak frequency.",
      sources: ["mdds", "p155", "forum"],
    },
  };
  const TRY = [["How does it compare to other high-powered mobile processors?", "compare"], ["What are its key features and benefits?", "features"], ["What are some examples of successful implementations?", "none"], ["For which workloads is it best suited?", "workloads"]];
  const SUGGEST = ["Core Ultra 7 155H", "Core Ultra 7 155H specs", "What are specs for Core Ultra 7 155H?", "Core Ultra 7 155H datasheet", "Core Ultra 7 155H drivers", "Core Ultra 5 125H", "Core Ultra 9 185H", "Core Ultra 7 165U vs Core Ultra 5 125H", "What are its key features and benefits?", "For which workloads is it best suited?"];
  const RELATED = ["core ultra 7 155h specs", "core ultra 7 155h datasheet", "core ultra 7 155h drivers", "core ultra 5 125h vs core ultra 7 155h", "intel core ultra processors series 1"];

  /* ---------- State ---------- */
  const S = {
    theme: "light", query: "What are specs for Core Ultra 7 155H ?", mode: "specs", expanded: true, format: "full",
    filters: [], sort: "group", catOpen: true, topicOpen: true, facetQ: {}, facetMore: {}, facetAZ: {},
    recent: ["Core Ultra 7 155H datasheet", "Core Ultra 5 125H", "Intel Core Ultra drivers"],
    history: [["Intel® Core™ Ultra 7 Processor 155H", "Product Page"], ["Intel® Core™ Ultra Processors", "Product Page"], ["Intel® Core™ Ultra Processor Datasheet", "Technical Document"]],
    panel: false, typed: "", vote: 0, loading: false, mobileFilters: false, flash: null,
  };
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const STOP = new Set("what are is its it the for a an of to and on with which how does do other some examples successful implementations best suited specs vs".split(" "));
  const tokens = () => S.query.toLowerCase().replace(/[?®™*,()]/g, " ").split(/\s+/).filter((t) => t && !STOP.has(t));
  const hl = (title) => { const tk = tokens(); return title.split(" ").map((w) => { const n = w.toLowerCase().replace(/[®™*,()…]/g, ""); return tk.includes(n) ? `<b>${esc(w)}</b>` : esc(w); }).join(" "); };
  const isQuestion = (q) => /\?\s*$/.test(q) || /^(what|how|which|why|when|does|do|is|are|can|should|for which)\b/i.test(q.trim());
  const classify = (q) => {
    const l = q.toLowerCase();
    if (/example|implementation|case stud/.test(l)) return "none";
    if (/compare|\bvs\b|versus/.test(l) && isQuestion(q)) return "compare";
    if (/feature|benefit/.test(l)) return "features";
    if (/workload|best suited|good for|use it for/.test(l)) return "workloads";
    if (/spec/.test(l)) return "specs";
    if (isQuestion(q)) return "none";
    if (/155h|core ultra|ultra 7/.test(l)) return "overview";
    return "none";
  };
  const hasCat = () => S.filters.find((f) => f.facet === "cat");
  const resultsFor = () => { const c = hasCat(); return c ? R.filter((r) => r.cat === c.value) : R; };
  const count = () => { const c = hasCat(); if (!c) return S.filters.length ? Math.max(4, Math.round(3500 / (2 + S.filters.length * 3))) : 3500; return (CATS.find((x) => x[0] === c.value) || [0, 0])[1]; };

  /* ---------- Rendering ---------- */
  root.innerHTML = `
    <div class="sl-bar">
      <div class="sl-seg" role="group" aria-label="Color mode">
        <button type="button" data-theme="light" aria-pressed="true">Light</button><button type="button" data-theme="dark" aria-pressed="false">Dark</button>
      </div>
      <p class="sl-hint">Search, ask a question, or try the filters. Everything here is about the Core Ultra 7 155H.</p>
    </div>
    <div class="sl-view"><div class="sl-page" tabindex="-1"></div></div>`;
  const view = root.querySelector(".sl-view"), page = root.querySelector(".sl-page");

  const tagsHtml = (r) => (S.mode === "overview" && r.rec && !hasCat() && S.sort === "group" ? '<span class="sl-tag sl-tag--rec">Recommended</span>' : "") + r.tags.map((t) => `<span class="sl-tag${t === "Updated" ? " sl-tag--upd" : ""}">${esc(t)}</span>`).join("");
  const card = (r) => `
    <article class="sl-card" id="sl-${r.id}">
      <div class="sl-card__main">
        <div class="sl-tags">${tagsHtml(r)}</div>
        <a class="sl-card__title" href="#" data-nolink>${hl(r.title)}${r.lock ? " " + I.lock : ""}</a>
        <p class="sl-card__desc">${esc(r.desc)}</p>
        ${r.meta ? `<dl class="sl-meta">${r.meta.map(([k, v, link]) => `<div><dt>${k}</dt><dd>${link ? `<a href="#" data-nolink>${v}</a>` : v}</dd></div>`).join("")}</dl>` : ""}
        ${r.replies ? `<button type="button" class="sl-replies" data-replies>${I.chevD}<span>Show replies</span></button><div class="sl-reply" hidden><p><b>Community member:</b> For spreadsheets and business apps either is plenty, but the 165U is built for thin, quiet laptops and long battery life, while the 125H has more cores for heavier multitasking.</p></div>` : ""}
      </div>
      ${r.btn ? `<div class="sl-card__side"><button type="button" class="sl-btn" data-dl>${r.btn}</button>${r.more ? `<a href="#" data-nolink class="sl-more">${r.more}</a>` : ""}</div>` : ""}
      ${r.img ? `<div class="sl-card__img"><img src="${IMG + r.img}" alt="" width="${r.imgW}" height="${r.imgH}"></div>` : ""}
    </article>`;

  const answerBody = (a) => `<p>${esc(a.intro)}</p><ul>${a.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul><p>${esc(a.outro)}</p>`;
  const sourcesHtml = (ids) => `<div class="sl-sources"><p class="sl-small">Sources</p><div class="sl-srcs">${ids.map((id, i) => { const r = R.find((x) => x.id === id); return `<a href="#" data-nolink class="sl-src" title="${esc(r.title)}"><span class="sl-src__n">${i + 1}</span><span class="sl-src__t">${esc(r.title)}</span></a>`; }).join("")}</div></div>`;
  const tryHtml = () => `<div class="sl-try"><p class="sl-small">Try Asking</p><div class="sl-try__list">${TRY.filter(([q]) => q.toLowerCase() !== S.query.toLowerCase()).map(([q]) => `<button type="button" class="sl-ask" data-ask="${esc(q)}">${esc(q)}</button>`).join("")}</div></div>`;
  const tools = () => `<div class="sl-ai__tools"><span class="sl-copied" aria-live="polite"></span><button type="button" data-vote="1" aria-label="Helpful" aria-pressed="${S.vote === 1}">${I.up}</button><button type="button" data-vote="-1" aria-label="Not helpful" aria-pressed="${S.vote === -1}">${I.down}</button><button type="button" data-copy aria-label="Copy answer">${I.copy}</button></div>`;
  const aiHtml = () => {
    const head = `<div class="sl-ai__head"><span class="sl-ai__icon">${I.ai}</span><h3>Generated Answer</h3></div>`;
    if (S.loading) return `<section class="sl-ai">${head}<div class="sl-skel"><i></i><i></i><i></i><i style="width:60%"></i></div></section>`;
    if (S.mode === "none") return `<section class="sl-ai">${head}<p>We couldn’t generate a confident answer for “${esc(S.query)}”, so here are the most relevant results instead.</p>${tryHtml()}</section>`;
    const more = (l) => `<button type="button" class="sl-showmore" data-more>${l}</button>`;
    if (S.mode === "overview") {
      const a = ANSWERS.overview;
      if (!S.expanded) return `<section class="sl-ai sl-ai--short">${head}<p>${esc(a.short)}</p>${more("Show More")}</section>`;
      return `<section class="sl-ai">${head}<div class="sl-ai__body"><p>${esc(a.full)}</p></div>${tools()}${sourcesHtml(a.sources)}${tryHtml()}${more("Show Less")}</section>`;
    }
    const a = ANSWERS[S.mode];
    if (!S.expanded) return `<section class="sl-ai sl-ai--short">${head}<p>${esc(a.intro)} ${esc(a.bullets[0])}…</p>${more("Show More")}</section>`;
    return `<section class="sl-ai">${head}<div class="sl-ai__body">${answerBody(a)}</div>${tools()}${sourcesHtml(a.sources)}${tryHtml()}${more("Show Less")}</section>`;
  };

  const linkList = (items, facet) => `<ul class="sl-links">${items.map(([n, c]) => `<li><button type="button" data-add="${facet}" data-val="${esc(n)}">${esc(n)} (${c})</button></li>`).join("")}</ul>`;
  const facetHead = (id, label, open) => `<button type="button" class="sl-fh" data-fold="${id}" aria-expanded="${open}"><span>${label}</span>${open ? I.chevU : I.chevD}</button>`;
  const facetBlock = (f) => {
    const open = S["open_" + f.id] !== false;
    let items = f.items.slice();
    if (S.facetAZ[f.id]) items.sort((a, b) => a[0].localeCompare(b[0]));
    const q = (S.facetQ[f.id] || "").toLowerCase();
    if (q) items = items.filter(([n]) => n.toLowerCase().includes(q));
    const max = S.facetMore[f.id] ? items.length : 5;
    const shown = items.slice(0, max);
    const on = (n) => S.filters.some((x) => x.facet === f.id && x.value === n);
    const list = f.kind === "checks"
      ? `<ul class="sl-checks">${shown.map(([n, c]) => `<li><label><input type="checkbox" data-check="${f.id}" data-val="${esc(n)}"${on(n) ? " checked" : ""}><span>${esc(n)} (${c})</span></label></li>`).join("")}</ul>`
      : `<ul class="sl-links">${shown.map(([n, c]) => `<li><button type="button" data-add="${f.id}" data-val="${esc(n)}"${on(n) ? ' class="is-on"' : ""}>${esc(n)} (${c})</button></li>`).join("")}</ul>`;
    return `<div class="sl-facet">${facetHead(f.id, f.label, open)}${open ? `
      ${f.kind === "checks" ? `<div class="sl-fx"><button type="button" class="sl-link" data-fclear="${f.id}">Clear</button><button type="button" class="sl-link${S.facetAZ[f.id] ? " is-on" : ""}" data-az="${f.id}">A–Z</button></div>` : ""}
      <label class="sl-fsearch">${I.filter}<input type="text" data-fq="${f.id}" value="${esc(S.facetQ[f.id] || "")}" placeholder="" aria-label="Filter ${f.label}">${q ? `<button type="button" data-fqx="${f.id}" aria-label="Clear">${I.xc}</button>` : ""}</label>
      ${shown.length ? list : '<p class="sl-small sl-empty">No matches</p>'}
      ${items.length > 5 ? `<button type="button" class="sl-link sl-vm" data-vmore="${f.id}">${S.facetMore[f.id] ? "− View Less" : "+ View More"}</button>` : ""}` : ""}</div>`;
  };
  const filtersHtml = () => {
    const cat = hasCat();
    const chips = S.filters.length ? `<button type="button" class="sl-link sl-clearall" data-clearall>Clear All Filters</button><div class="sl-chips">${S.filters.map((f, i) => `<button type="button" class="sl-chip" data-rm="${i}">${esc(f.value)}${I.x}</button>`).join("")}</div>` : "";
    const catBlock = `<div class="sl-facet">${facetHead("cat", "Category", S.catOpen)}${S.catOpen ? (cat ? `<button type="button" class="sl-link sl-back" data-allcats>${I.chevL} All Categories</button><p class="sl-cur">${esc(cat.value)} (${count()})</p>` : linkList(CATS, "cat")) : ""}</div>`;
    const topicOn = (n) => S.filters.some((x) => x.facet === "topic" && x.value === n);
    const topicBlock = `<div class="sl-facet">${facetHead("topic", "Topic", S.topicOpen)}${S.topicOpen ? (cat
      ? `<ul class="sl-checks">${TOPICS.map(([n, c]) => `<li><label><input type="checkbox" data-check="topic" data-val="${esc(n)}"${topicOn(n) ? " checked" : ""}><span>${esc(n)} (${c})</span></label></li>`).join("")}</ul>`
      : `<ul class="sl-links">${TOPICS.map(([n, c]) => `<li><button type="button" data-add="topic" data-val="${esc(n)}"${topicOn(n) ? ' class="is-on"' : ""}>${esc(n)} (${c})</button></li>`).join("")}</ul>`) : ""}</div>`;
    return `${chips}${catBlock}${cat ? FACETS.map(facetBlock).join("") : ""}${topicBlock}`;
  };

  const resultsHtml = () => {
    const list = resultsFor();
    if (!list.length) return `<div class="sl-none"><p>No results match these filters.</p><button type="button" class="sl-btn" data-clearall>Clear All Filters</button></div>`;
    if (S.sort === "group" && !hasCat()) {
      return GROUPS.map(([label, cat], gi) => { const rs = list.filter((r) => r.g === gi); if (!rs.length) return ""; return `<div class="sl-group"><h3>${label}${cat ? ` <button type="button" class="sl-link" data-like="${esc(cat)}">More like this</button>` : ""}</h3>${rs.map(card).join("")}</div>`; }).join("");
    }
    const order = ["ds", "mdds", "p155", "pfam", "sup", "forum", "bt", "art1", "art2"];
    return list.slice().sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)).map(card).join("");
  };

  const panelHtml = () => {
    if (!S.panel) return "";
    const t = S.typed.trim().toLowerCase();
    if (!t) return `<div class="sl-ac sl-ac--wide" role="listbox">
      <div class="sl-ac__main">
        <div class="sl-ac__sec"><p class="sl-ac__h">Recent Searches ${S.recent.length ? '<button type="button" class="sl-link" data-clr="recent">Clear</button>' : ""}</p>
          ${S.recent.length ? S.recent.map((q, i) => `<div class="sl-ac__row"><button type="button" class="sl-ac__q" data-run="${esc(q)}">${I.glass}<span>${esc(q)}</span></button><button type="button" class="sl-ac__x" data-rmrec="${i}" aria-label="Remove">${I.x}</button></div>`).join("") : '<p class="sl-ac__none">No recent searches</p>'}</div>
        <div class="sl-ac__sec"><p class="sl-ac__h">View History ${S.history.length ? '<button type="button" class="sl-link" data-clr="history">Clear</button>' : ""}</p>
          ${S.history.length ? S.history.map(([n, k], i) => `<div class="sl-ac__row"><button type="button" class="sl-ac__q sl-ac__q--hist" data-run="${esc(n.replace(/[®™]/g, ""))}"><span>${esc(n)}</span><span class="sl-tag">${k}</span></button><button type="button" class="sl-ac__x" data-rmhist="${i}" aria-label="Remove">${I.x}</button></div>`).join("") + '<a href="#" data-nolink class="sl-ac__more">Show More</a>' : '<p class="sl-ac__none">No history</p>'}</div>
      </div>
      <div class="sl-ac__side"><button type="button" class="sl-ac__close" data-close>Close</button>
        <p class="sl-ac__h">Recommended Search</p><button type="button" class="sl-ac__rec" data-run="Core Ultra 7 155H"><img src="${IMG}core-ultra-article.webp" alt=""><b>Explore Intel® Core™ Ultra processors</b><span>Specs, benchmarks and where to buy</span></button>
        <p class="sl-ac__h">Trending Searches</p><div class="sl-ac__row"><button type="button" class="sl-ac__q" data-run="What are specs for Core Ultra 7 155H ?">${I.glass}<span>Core Ultra 7 155H specs</span></button></div><div class="sl-ac__row"><button type="button" class="sl-ac__q" data-run="Core Ultra 7 155H drivers">${I.glass}<span>Core Ultra drivers</span></button></div>
      </div></div>`;
    const parts = t.split(/\s+/);
    const m = SUGGEST.filter((s) => { const l = s.toLowerCase(); return parts.every((p) => l.includes(p)); }).slice(0, 6);
    const bold = (s) => { const i = s.toLowerCase().indexOf(t); return i < 0 ? esc(s) : esc(s.slice(0, i)) + "<b>" + esc(s.slice(i, i + t.length)) + "</b>" + esc(s.slice(i + t.length)); };
    return `<div class="sl-ac" role="listbox"><button type="button" class="sl-ac__close" data-close>Close</button>${m.length ? m.map((s) => `<button type="button" class="sl-ac__sug" data-run="${esc(s)}">${bold(s)}</button>`).join("") : `<p class="sl-ac__none">Press Enter to search for “${esc(S.typed)}”</p>`}</div>`;
  };
  /* the marquee's floating squares, placed as in the design (x and size in 1440ths, y in px) */
  const SQUARES = [[265, 0, 134, .5], [399, 130, 33, 1], [737, 108, 30, 1], [1099, 80, 19, 1], [1003, 166, 49, 1], [159, 0, 26, 1]];
  const squares = () => `<span class="sl-sq" aria-hidden="true">${SQUARES.map(([x, y, w, o]) => `<i style="left:${(x / 14.4).toFixed(2)}%;top:${y}px;width:${(w / 14.4).toFixed(2)}%;aspect-ratio:1;opacity:${o}"></i>`).join("")}</span>`;

  const render = (keepFocus) => {
    const st = page.scrollTop;
    const wasWide = !!page.querySelector(".sl-form.is-wide");
    const wide = S.panel || S.opening || wasWide;
    const ae = document.activeElement;
    const af = ae && page.contains(ae) && (ae.classList.contains("sl-input") || (ae.dataset && ae.dataset.fq)) ? { fq: ae.dataset.fq, pos: ae.selectionStart } : null;
    page.className = `sl-page is-${S.theme}${view.classList.contains("is-narrow") ? " is-narrow" : ""}`;
    page.innerHTML = `
      <header class="sl-nav"><a class="sl-logo" href="#" data-nolink><img src="${IMG}logo-${S.theme}.png" alt="intel" width="71" height="71"></a>
        <nav class="sl-navlinks">${["Products", "Support", "Solutions", "Developers", "Partners", "Foundry"].map((n) => `<a href="#" data-nolink>${n}</a>`).join("")}</nav>
        <span class="sl-navicons"><span>${I.user}</span><span class="sl-lang">${I.globe}ENGLISH</span></span>
        <span class="sl-navsearch">${I.glass}<span>Search Intel.com</span></span><button type="button" class="sl-burger" aria-label="Menu">${I.menu}</button></header>
      <div class="sl-hero">${squares()}<h2>Search</h2>
        <form class="sl-form${wide ? " is-wide" : ""}" role="search"><span class="sl-form__ico">${I.glass}</span>
          <input class="sl-input" type="text" value="${esc(S.panel ? S.typed : S.query)}" aria-label="Search Intel.com" autocomplete="off" spellcheck="false">
          ${(S.panel ? S.typed : S.query) ? `<button type="button" class="sl-clearq" data-clearq aria-label="Clear search">${I.x}</button>` : ""}
          ${S.panel && S.typed ? '<button type="submit" class="sl-go">Search</button>' : ""}
          ${panelHtml()}</form></div>
      <div class="sl-body">
        <p class="sl-mcount">${count().toLocaleString("en-US")} results</p>
        <div class="sl-mfwrap"><button type="button" class="sl-mfbtn" data-mfilters aria-expanded="${S.mobileFilters}">Filter${S.filters.length ? `<span class="sl-mfbtn__n">${S.filters.length}</span>` : ""}</button></div>
        <aside class="sl-filters${S.mobileFilters ? " is-open" : ""}"><p class="sl-fby">Filter by</p>${filtersHtml()}</aside>
        <main class="sl-results">
          <div class="sl-signin"><span class="sl-signin__i">${I.info}</span><p><span><a href="#" data-nolink>Sign in</a> or <a href="#" data-nolink>Register</a> to ensure you are seeing all content available to you.</span></p></div>
          ${aiHtml()}
          <div class="sl-summary"><p><b>${count().toLocaleString("en-US")}</b> results</p>
            <label class="sl-sort"><span>Sort</span><select data-sort><option value="group"${S.sort === "group" ? " selected" : ""}>Group by type</option><option value="relevant"${S.sort === "relevant" ? " selected" : ""}>Most Relevant</option></select>${I.chevD}</label></div>
          ${resultsHtml()}
          <div class="sl-pages"><span class="sl-pages__prev">${I.chevL}</span><span class="sl-pages__n">1</span><span>of</span><span>4</span><a href="#" data-nolink>${I.chevR}</a></div>
          <div class="sl-related"><h3>Related Searches</h3><p>${RELATED.map((q) => `<button type="button" class="sl-link" data-run="${esc(q)}">${esc(q)}</button>`).join("")}</p></div>
        </main>
      </div>`;
    page.scrollTop = st;
    if (wide && !S.panel && !S.opening) { const f = page.querySelector(".sl-form"); void f.offsetWidth; f.classList.remove("is-wide"); }
    if (af || keepFocus) {
      const el = af && af.fq ? page.querySelector(`[data-fq="${af.fq}"]`) : page.querySelector(".sl-input");
      if (el) { el.focus({ preventScroll: true }); const p = af && af.pos != null ? af.pos : el.value.length; try { el.setSelectionRange(p, p); } catch (e) {} }
    }
    if (S.flash) { const el = page.querySelector("#sl-" + S.flash); S.flash = null; if (el) { el.classList.add("is-flash"); page.scrollTo({ top: el.offsetTop - 120, behavior: "smooth" }); } }
  };

  /* ---------- Actions ---------- */
  const run = (q) => {
    q = q.trim(); if (!q) return;
    if (document.activeElement && page.contains(document.activeElement)) document.activeElement.blur();
    S.query = q; S.typed = ""; S.panel = false; S.vote = 0; S.format = "full";
    S.recent = [q].concat(S.recent.filter((x) => x.toLowerCase() !== q.toLowerCase())).slice(0, 4);
    const l = q.toLowerCase(), cat = /datasheet|mdds/.test(l) && !isQuestion(q) ? "Documentation & Resources" : /driver/.test(l) && !isQuestion(q) ? "Drivers & Software" : null;
    S.filters = cat ? [{ facet: "cat", value: cat }] : [];
    S.sort = cat ? "relevant" : "group";
    S.mode = classify(q);
    S.expanded = S.mode !== "overview" && S.mode !== "none";
    S.loading = S.mode !== "none";
    render();
    page.scrollTo({ top: 0 });
    if (S.loading) setTimeout(() => { S.loading = false; render(); }, 900);
  };
  const addFilter = (facet, value) => {
    if (S.filters.some((f) => f.facet === facet && f.value === value)) { S.filters = S.filters.filter((f) => !(f.facet === facet && f.value === value)); render(); return; }
    if (facet === "cat") { S.filters = S.filters.filter((f) => f.facet !== "cat"); S.sort = "relevant"; }
    S.filters.push({ facet, value }); render();
  };

  page.addEventListener("click", (e) => {
    const t = e.target.closest("button, a, input"); if (!t) { if (S.panel && !e.target.closest(".sl-form")) { S.panel = false; render(); } return; }
    if (t.matches("[data-nolink]")) { e.preventDefault(); return; }
    const d = t.dataset;
    if (d.run) { e.preventDefault(); run(d.run); return; }
    if (d.ask) { run(d.ask); return; }
    if (d.more !== undefined) { S.expanded = !S.expanded; render(); return; }
    if (d.fmt) { S.format = d.fmt; render(); return; }
    if (d.vote) { S.vote = S.vote === +d.vote ? 0 : +d.vote; render(); return; }
    if (d.copy !== undefined) { const body = page.querySelector(".sl-ai__body, .sl-ai > p"); try { navigator.clipboard && navigator.clipboard.writeText(body ? body.innerText : ""); } catch (err) {} const c = page.querySelector(".sl-copied"); if (c) { c.textContent = "Copied"; setTimeout(() => { c.textContent = ""; }, 1400); } return; }
    if (d.add) { addFilter(d.add, d.val); return; }
    if (d.like) { S.filters = [{ facet: "cat", value: d.like }]; S.sort = "relevant"; render(); page.scrollTo({ top: 0, behavior: "smooth" }); return; }
    if (d.rm) { const f = S.filters[+d.rm]; S.filters.splice(+d.rm, 1); if (f && f.facet === "cat") { S.filters = S.filters.filter((x) => x.facet === "topic"); S.sort = "group"; } render(); return; }
    if (d.clearall !== undefined) { S.filters = []; S.sort = "group"; S.facetQ = {}; render(); return; }
    if (d.allcats !== undefined) { S.filters = S.filters.filter((f) => f.facet === "topic"); S.sort = "group"; render(); return; }
    if (d.fold) { if (d.fold === "cat") S.catOpen = !S.catOpen; else if (d.fold === "topic") S.topicOpen = !S.topicOpen; else S["open_" + d.fold] = S["open_" + d.fold] === false; render(); return; }
    if (d.vmore) { S.facetMore[d.vmore] = !S.facetMore[d.vmore]; render(); return; }
    if (d.az) { S.facetAZ[d.az] = !S.facetAZ[d.az]; render(); return; }
    if (d.fclear) { S.filters = S.filters.filter((f) => f.facet !== d.fclear); S.facetQ[d.fclear] = ""; render(); return; }
    if (d.fqx) { S.facetQ[d.fqx] = ""; render(); return; }
    if (d.clearq !== undefined) { page.querySelector(".sl-input").focus(); return; }
    if (d.close !== undefined) { S.panel = false; render(); return; }
    if (d.clr) { S[d.clr] = []; render(true); return; }
    if (d.rmrec) { S.recent.splice(+d.rmrec, 1); render(true); return; }
    if (d.rmhist) { S.history.splice(+d.rmhist, 1); render(true); return; }
    if (d.replies !== undefined) { const box = t.nextElementSibling; box.hidden = !box.hidden; t.querySelector("span").textContent = box.hidden ? "Show replies" : "Hide replies"; t.classList.toggle("is-open", !box.hidden); return; }
    if (d.dl !== undefined) { t.textContent = "Download started"; setTimeout(() => { t.textContent = "Download"; }, 1400); return; }
    if (d.mfilters !== undefined) { S.mobileFilters = !S.mobileFilters; render(); return; }
  });
  page.addEventListener("change", (e) => {
    const t = e.target;
    if (t.dataset.check) { addFilter(t.dataset.check, t.dataset.val); return; }
    if (t.dataset.sort) { S.sort = t.value; render(); }
  });
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const openPanel = () => {
    if (S.panel || S.opening) return;
    const input = page.querySelector(".sl-input"), form = page.querySelector(".sl-form");
    S.typed = ""; input.value = "";
    if (view.classList.contains("is-narrow") || reduced.matches) { S.panel = true; render(true); return; }
    S.opening = true; form.classList.add("is-wide");
    const clr = form.querySelector(".sl-clearq"); if (clr) clr.remove();
    setTimeout(() => {
      if (!S.opening) return;
      S.opening = false;
      const ae = document.activeElement;
      if (S.panel) return;
      if (ae && ae.classList.contains("sl-input")) { S.panel = true; render(true); } else render();
    }, 300);
  };
  page.addEventListener("focusin", (e) => { if (e.target.classList.contains("sl-input")) openPanel(); });
  page.addEventListener("input", (e) => {
    const t = e.target;
    if (t.classList.contains("sl-input")) { S.typed = t.value; S.opening = false; S.panel = true; render(true); return; }
    if (t.dataset.fq) { S.facetQ[t.dataset.fq] = t.value; render(); }
  });
  page.addEventListener("submit", (e) => { e.preventDefault(); const v = page.querySelector(".sl-input").value; if (v.trim()) run(v); });
  /* keys stay inside the prototype (the carousel listens for arrow keys) */
  root.addEventListener("keydown", (e) => {
    e.stopPropagation();
    if (e.key === "Escape" && S.panel) { S.panel = false; render(); }
  });
  root.querySelector(".sl-seg").addEventListener("click", (e) => {
    const b = e.target.closest("[data-theme]"); if (!b) return;
    S.theme = b.dataset.theme;
    root.querySelectorAll("[data-theme]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    render();
  });

  /* ---------- Fit: desktop page at 1280px, phone page at 360px, scaled to the slide.
     On phones it also stops short of the full screen height, so there is page to swipe above and below it ---------- */
  const fit = () => {
    const w = view.clientWidth; if (!w) return;
    const narrow = w < 700, W = narrow ? 360 : 1280, s = w / W, H = narrow ? Math.round(Math.min(760, document.documentElement.clientHeight * .7 / s)) : deskH;
    view.classList.toggle("is-narrow", narrow);
    page.classList.toggle("is-narrow", narrow);
    page.style.width = W + "px"; page.style.height = H + "px"; page.style.transform = `scale(${s})`;
    view.style.height = Math.round(H * s) + "px";
  };
  /* desktop: the frame is as tall as the opening state needs to show the first row of Try Asking chips */
  let deskH = 860;
  const measure = () => {
    if (view.classList.contains("is-narrow")) return;
    const ask = page.querySelector(".sl-ask"); if (!ask || page.scrollTop) return;
    const s = page.getBoundingClientRect().width / 1280;
    const h = Math.ceil((ask.getBoundingClientRect().bottom - page.getBoundingClientRect().top) / s + 4);
    if (h > 600 && Math.abs(h - deskH) > 2) { deskH = h; fit(); }
  };
  render();
  fit();
  measure();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  if ("ResizeObserver" in window) new ResizeObserver(fit).observe(view); else window.addEventListener("resize", fit);
})();
