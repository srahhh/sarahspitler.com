/* sarahspitler.com — small, dependency-free behaviours */
(() => {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Menu ---------- */
  const menu = document.getElementById("site-menu");
  const toggle = document.querySelector(".menu-toggle");
  if (menu && toggle) {
    const setOpen = (open) => {
      menu.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      if (open) menu.querySelector(".menu__close").focus({ preventScroll: true });
    };
    toggle.addEventListener("click", () => setOpen(menu.hidden));
    menu.querySelector(".menu__close").addEventListener("click", () => { setOpen(false); toggle.focus(); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !menu.hidden) { setOpen(false); toggle.focus(); }
    });
    document.addEventListener("click", (e) => {
      if (!menu.hidden && !menu.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
    });
  }

  /* ---------- Waving hand: once on load, again on hover ---------- */
  const wave = document.querySelector(".wave");
  if (wave && !reduceMotion) {
    const go = () => wave.classList.add("is-waving");
    wave.addEventListener("animationend", () => wave.classList.remove("is-waving"));
    wave.addEventListener("pointerenter", go);
    wave.addEventListener("focus", go);
    setTimeout(go, 700);
  }

  /* ---------- Statement lines rise in, one after another (Figma: by line, 40px up, 62.5ms apart) ---------- */
  const afterGate = (fn) => {
    const root = document.documentElement;
    if (!root.classList.contains("locked")) return fn();
    new MutationObserver((_, mo) => {
      if (!root.classList.contains("locked")) { mo.disconnect(); fn(); }
    }).observe(root, { attributes: true, attributeFilter: ["class"] });
  };
  const roll = document.querySelector("[data-roll]");
  if (roll) {
    if (reduceMotion) roll.removeAttribute("data-roll");
    else afterGate(async () => {
      // Lines are measured, so wait for the real font (a fallback font wraps differently)
      if (document.fonts) await document.fonts.ready;
      const original = roll.innerHTML;
      // Wrap each word (and the link as a whole) so the rendered lines can be found
      // (only ordinary spaces split words, so a no-break space keeps its pair together)
      const units = [];
      let sep = "";
      [...roll.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          n.textContent.split(/([ \t\n]+)/).forEach((part) => {
            if (!part) return;
            if (/^[ \t\n]+$/.test(part)) { roll.insertBefore(document.createTextNode(part), n); sep = " "; return; }
            const w = document.createElement("span"); w.textContent = part; w.dataset.sep = sep; sep = "";
            roll.insertBefore(w, n); units.push(w);
          });
          n.remove();
        } else if (n.nodeName === "BR") sep = "";
        else { n.dataset.sep = sep; sep = ""; units.push(n); }
      });
      const lines = [];
      units.forEach((u) => {
        const top = u.getBoundingClientRect().top;
        const last = lines[lines.length - 1];
        if (last && Math.abs(last.top - top) < 4) last.units.push(u); else lines.push({ top, units: [u] });
      });
      roll.textContent = "";
      lines.forEach((l, i) => {
        const line = document.createElement("span"); line.className = "roll-line";
        l.units.forEach((u, j) => { if (j && u.dataset.sep) line.append(u.dataset.sep); delete u.dataset.sep; line.append(u); });
        roll.append(line);
        const a = line.animate(
          [{ transform: "translateY(40px)", opacity: 0 }, { transform: "none", opacity: 1 }],
          { duration: 312.5, delay: 680 + i * 62.5, easing: "cubic-bezier(.42, 0, .58, 1)", fill: "backwards" }
        );
        if (i === lines.length - 1) a.finished.then(() => { roll.innerHTML = original; roll.removeAttribute("data-roll"); roll.classList.remove("is-rolling"); });
      });
      roll.classList.add("is-rolling");
    });
  }

  /* ---------- Contact: shapes unfurl into “Hello”, fold back on hover (tap on touch) ---------- */
  const hello = document.querySelector(".hello");
  if (hello) {
    let armed = false;
    const setOpen = (open) => hello.classList.toggle("is-open", open);
    const unfurl = () => { armed = true; setOpen(true); };
    const start = () => (reduceMotion ? unfurl() : setTimeout(unfurl, 1200));
    afterGate(start);  // not behind the password screen

    hello.addEventListener("pointerenter", (e) => { if (armed && e.pointerType === "mouse") setOpen(false); });
    hello.addEventListener("pointerleave", (e) => { if (armed && e.pointerType === "mouse") setOpen(true); });
    hello.addEventListener("pointerup", (e) => { if (armed && e.pointerType !== "mouse") setOpen(!hello.classList.contains("is-open")); });
  }

  /* ---------- Project intro: fade out as the hero scrolls over it ---------- */
  const intro = document.querySelector(".project-intro");
  const hero = document.querySelector(".project-hero");
  if (intro && hero) {
    const sticky = matchMedia("(min-width: 1100px)");
    let ticking = false;
    const fade = () => {
      ticking = false;
      if (!sticky.matches) { intro.style.removeProperty("--fade"); intro.style.visibility = ""; return; }
      /* 0 at the top of the page, 1 once the hero has reached the header */
      const distance = Math.max(1, hero.offsetTop);       /* = height of the intro block */
      const y = Math.max(0, window.scrollY);          /* ignore Safari's rubber-band overscroll */
      const progress = Math.min(1, y / distance);
      const opacity = Math.max(0, 1 - progress * 1.15); /* fully gone just before it is covered */
      intro.style.setProperty("--fade", opacity.toFixed(3));
      intro.style.visibility = opacity === 0 ? "hidden" : "";
    };
    const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(fade); } };
    addEventListener("scroll", request, { passive: true });
    addEventListener("resize", request);
    sticky.addEventListener("change", request);
    if ("ResizeObserver" in window) new ResizeObserver(request).observe(hero);
    fade();
  }

  /* ---------- Expand: detailed screens get a button that opens them larger ---------- */
  (() => {
    const ICON = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M9.5 1.5h5v5M14.5 1.5 9 7M6.5 14.5h-5v-5M1.5 14.5 7 9"/></svg>';
    const big = (img) => (+img.getAttribute("width") || img.naturalWidth) >= 900 || (+img.getAttribute("height") || img.naturalHeight) >= 1300;
    const makeBtn = (img) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "zoom-btn";
      b.setAttribute("aria-label", "Expand image" + (img.alt ? ": " + img.alt.split(/[:.,]/)[0] : ""));
      b.innerHTML = ICON + "<span>Expand</span>";
      /* keep the carousels from treating this as a drag or a click on the slide */
      b.addEventListener("pointerdown", (e) => e.stopPropagation());
      b.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); open(img, b); });
      return b;
    };
    /* Screens inside a scrolling viewer: the button sits on the viewer's frame */
    document.querySelectorAll(".viewer__screen, .bi-tablet__screen, .process__strip--scroll").forEach((screen) => {
      const img = screen.querySelector(".viewer__scroll img, .bi-tablet__scroll img, .process__scroll img");
      if (img) screen.append(makeBtn(img));
    });
    /* Scrollable process panels: hide the cue once scrolled */
    document.querySelectorAll(".process__scroll").forEach((sc) => sc.addEventListener("scroll", () => { if (sc.scrollTop > 40) sc.parentElement.classList.add("is-scrolled"); }, { passive: true }));
    /* Diagram panels in the process section */
    document.querySelectorAll(".process__media").forEach((box) => {
      const img = box.querySelector(":scope > img");
      if (img && big(img)) box.append(makeBtn(img));
    });
    /* Plain images in media frames and process strips: wrap so the button can sit on the image */
    /* A strip of screen slices with one combined image: a single button opens the whole thing */
    document.querySelectorAll(".process__strip[data-expand]").forEach((strip) => {
      const whole = new Image(), [w, h] = (strip.dataset.expandSize || "").split(" ");
      whole.src = strip.dataset.expand; whole.alt = strip.dataset.expandAlt || "";
      if (w) { whole.setAttribute("width", w); whole.setAttribute("height", h); }
      strip.classList.add("has-expand"); strip.append(makeBtn(whole));
    });
    document.querySelectorAll(".media__slide > img, .media__frame > img, .process__strip > img").forEach((img) => {
      if (!big(img) || img.parentElement.matches("[data-expand]")) return;
      const wrap = document.createElement("span"); wrap.className = "zoom";
      img.replaceWith(wrap); wrap.append(img, makeBtn(img));
    });

    /* The viewer itself */
    let box = null, last = null;
    const build = () => {
      box = document.createElement("div");
      box.className = "lightbox"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Expanded image");
      box.innerHTML = '<button class="lightbox__close" type="button" aria-label="Close"><svg viewBox="0 0 13 13" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M.5.5l12 12M12.5.5l-12 12"/></svg></button><p class="lightbox__hint"></p><div class="lightbox__scroll"><img class="lightbox__img" alt=""></div>';
      document.body.append(box);
      const scroller = box.querySelector(".lightbox__scroll"), pic = box.querySelector(".lightbox__img");
      box.querySelector(".lightbox__close").addEventListener("click", close);
      scroller.addEventListener("click", (e) => { if (e.target === scroller) close(); });
      pic.addEventListener("click", (e) => {
        /* toggle between fitting the window and full size, keeping the clicked spot under the pointer */
        const r = pic.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
        box.classList.toggle("is-actual"); size();
        const r2 = pic.getBoundingClientRect();
        scroller.scrollLeft += r2.left + fx * r2.width - e.clientX;
        scroller.scrollTop += r2.top + fy * r2.height - e.clientY;
      });
      document.addEventListener("keydown", (e) => { if (box.classList.contains("is-open") && e.key === "Escape") close(); });
      addEventListener("resize", () => { if (box.classList.contains("is-open")) size(); });
    };
    const size = () => {
      const pic = box.querySelector(".lightbox__img"), sc = box.querySelector(".lightbox__scroll");
      const nw = pic.naturalWidth || +pic.getAttribute("width") || 1600;
      const room = sc.clientWidth - parseFloat(getComputedStyle(sc).paddingLeft) * 2;
      const full = nw / Math.max(1, window.devicePixelRatio || 1);   /* one image pixel per screen pixel: as sharp as the file allows */
      const fit = Math.min(full * 1.5, room, 1600);                  /* never stretched far past its sharp size */
      const canZoom = full > fit * 1.15;
      if (!canZoom) box.classList.remove("is-actual");
      const actual = box.classList.contains("is-actual");
      pic.style.width = (actual ? full : fit) + "px";
      pic.style.cursor = canZoom ? "" : "default";
      box.querySelector(".lightbox__hint").textContent = canZoom ? (actual ? "Click the image to fit the window" : "Click the image to see it full size") : "";
    };
    const open = (img, from) => {
      if (!box) build();
      last = from;
      const pic = box.querySelector(".lightbox__img");
      box.classList.remove("is-actual");
      pic.alt = img.alt || ""; pic.setAttribute("width", img.getAttribute("width") || ""); pic.setAttribute("height", img.getAttribute("height") || "");
      pic.onload = size; pic.src = img.currentSrc || img.src;
      box.classList.add("is-open"); document.documentElement.classList.add("has-lightbox");
      box.querySelector(".lightbox__scroll").scrollTo(0, 0);
      size();
      box.querySelector(".lightbox__close").focus();
    };
    const close = () => {
      box.classList.remove("is-open"); document.documentElement.classList.remove("has-lightbox");
      if (last) last.focus();
    };
  })();

  /* ---------- Project hero: a moving line of flat 3D shapes that flip and morph (hover flips one too) ---------- */
  document.querySelectorAll(".shapes").forEach((fig) => {
    const data = fig.querySelector('script[type="application/json"]');
    if (!data) return;
    const cfg = JSON.parse(data.textContent);
    const BASE = "../assets/img/";
    const LAYERS = 10;
    const R = { square: "0", circle: "50%", "arch-t": "50% 50% 0 0", "arch-b": "0 0 50% 50%", "arch-l": "50% 0 0 50%", "arch-r": "0 50% 50% 0",
      "q-tl": "100% 0 0 0", "q-tr": "0 100% 0 0", "q-br": "0 0 100% 0", "q-bl": "0 0 0 100%", leaf: "100% 0 100% 0", leaf2: "0 100% 0 100%",
      pill: "999px", "round-w": "calc(var(--t) * .5) calc(var(--t) * .5) 0 0" };
    /* absolute, because a url() inside a custom property resolves against the stylesheet, not the page */
    const url = (u) => `url("${new URL(/^(https?:|\.\.?\/|data:)/.test(u) ? u : BASE + u, location.href).href}")`;
    const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)); return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join(""); };
    const track = document.createElement("div"); track.className = "shapes__track";
    const list = document.createElement("ul"); list.className = "shapes__list";
    let inView = false, appeared = false;
    /* A state can carry a looping clip (v); its image (i) is the still behind it, and all that shows with reduced motion */
    const film = (face, st) => {
      let vid = face.querySelector("video");
      if (!st.v || reduceMotion) { if (vid) { vid.pause(); vid.hidden = true; } return; }
      if (!vid) {
        vid = document.createElement("video");
        vid.muted = true; vid.loop = true; vid.playsInline = true; vid.preload = "auto";
        vid.setAttribute("muted", ""); vid.setAttribute("playsinline", ""); vid.setAttribute("aria-hidden", "true");
        face.append(vid);
      }
      const src = new URL(st.v, location.href).href;
      if (vid.src !== src) vid.src = src;
      vid.hidden = false;
      if (inView) vid.play().catch(() => {});
    };
    const paint = (s3d, face, st) => {
      film(face, st);
      const masked = st.s.startsWith("mask:");
      s3d.classList.toggle("is-masked", masked);
      if (masked) s3d.style.setProperty("--mask", url(st.s.slice(5))); else s3d.style.setProperty("--r", R[st.s] || st.s);
      s3d.style.setProperty("--wall", st.w || (st.c && st.c[0] === "#" ? shade(st.c, -0.22) : "#999"));
      face.style.setProperty("--c", st.c || "transparent");
      /* white tiles get a hairline so their outline still reads on the white page */
      face.style.setProperty("--line", st.line || (/^#f{3}(f{3})?$/i.test(st.c || "") ? "#dedede" : "transparent"));
      /* an animated image can name a still twin for reduced motion */
      const img = reduceMotion && st.still ? st.still : st.i;
      face.style.setProperty("--bgi", st.g ? st.g : img ? url(img) : "none");
      face.style.setProperty("--size", st.size || "cover");
      face.style.setProperty("--pos", st.pos || "50% 50%");
      face.style.setProperty("--rep", st.rep || "no-repeat");
      const base = s3d.parentElement && s3d.parentElement.querySelector(".shape__base");
      if (base) base.classList.toggle("is-off", !!st.nobase);
    };
    cfg.tiles.forEach((t) => {
      const li = document.createElement("li");
      li.className = "shape" + (t.wide ? " shape--w2" : "");
      if (t.span) li.style.width = `calc(var(--t) * ${t.span})`;   /* a tile a little longer than square */
      const s3d = document.createElement("div"); s3d.className = "s3d no-tr";
      for (let k = LAYERS; k >= 1; k--) { const i = document.createElement("i"); i.style.setProperty("--k", (k / LAYERS).toFixed(2)); s3d.append(i); }
      const a = document.createElement("b"), b = document.createElement("b");
      b.style.opacity = 0; s3d.append(a, b);
      li.append(s3d);
      if (t.base) {   /* train cars: rail and wheels sit still under the turning shape */
        const base = document.createElement("span"); base.className = "shape__base";
        base.style.backgroundImage = `url("${BASE + t.base}")`; li.append(base);
      }
      list.append(li);
    });
    track.append(list, list.cloneNode(true));
    track.lastChild.setAttribute("aria-hidden", "true");
    fig.append(track);
    const tiles = [...track.querySelectorAll(".shape")].map((li, n) => {
      const t = cfg.tiles[n % cfg.tiles.length];
      const s3d = li.firstChild, faces = [...s3d.querySelectorAll("b")];
      const tile = { li, s3d, faces, t, at: 0, on: 0, busy: false, axis: t.axis || (n % 2 ? "X" : "Y"), dir: n % 3 ? 1 : -1 };
      paint(s3d, faces[0], t.states[0]);
      return tile;
    });
    requestAnimationFrame(() => tiles.forEach((tile) => tile.s3d.classList.remove("no-tr")));
    /* Preload every state's image so a flip never lands on a blank face */
    cfg.tiles.forEach((t) => t.states.forEach((st) => { if (st.i) { const im = new Image(); im.src = BASE + st.i; } }));
    if (reduceMotion) return;   /* the shapes simply sit still */

    const rot = (tile, deg) => `rotate${tile.axis}(${deg * tile.dir}deg)`;
    const change = async (tile) => {
      if (tile.busy) return;
      tile.busy = true;
      const states = tile.t.states, next = (tile.at + 1) % states.length, from = states[tile.at], to = states[next];
      const canMorph = !from.s.startsWith("mask:") && !to.s.startsWith("mask:") && from.s !== to.s;
      if (canMorph && (tile.t.morph || Math.random() < 0.3)) {
        /* Morph: the outline melts into the next shape while the new face fades in and the tile tilts to show its depth */
        const off = tile.faces[1 - tile.on];
        paint(tile.s3d, off, to);
        off.style.opacity = 1; tile.faces[tile.on].style.opacity = 0; tile.on = 1 - tile.on;
        await tile.s3d.animate([{ transform: rot(tile, 0) }, { transform: rot(tile, 32) }, { transform: rot(tile, 0) }], { duration: 1100, easing: "cubic-bezier(.45,0,.25,1)" }).finished;
      } else {
        /* Flip: turn edge-on, swap to the next shape, and swing back round */
        await tile.s3d.animate([{ transform: rot(tile, 0) }, { transform: rot(tile, 90) }], { duration: 420, easing: "cubic-bezier(.55,0,.8,.3)" }).finished;
        tile.s3d.classList.add("no-tr");
        paint(tile.s3d, tile.faces[tile.on], to);
        await tile.s3d.animate([{ transform: rot(tile, -90) }, { transform: rot(tile, 8) }, { transform: rot(tile, 0) }], { duration: 760, easing: "cubic-bezier(.2,.7,.3,1)" }).finished;
        tile.s3d.classList.remove("no-tr");
      }
      tile.at = next; tile.busy = false;
    };
    tiles.forEach((tile) => tile.li.addEventListener("pointerenter", () => change(tile)));

    /* The line drifts left forever: two copies of the list, moved by exactly one list's width */
    const speed = cfg.speed || 34;   /* px per second */
    let slide = null;
    const startSlide = () => {
      const w = list.getBoundingClientRect().width;
      if (!w) return;
      const p = slide ? slide.effect.getComputedTiming().progress || 0 : 0;
      if (slide) slide.cancel();
      slide = track.animate([{ transform: "translateX(0)" }, { transform: `translateX(${-w}px)` }], { duration: (w / speed) * 1000, iterations: Infinity });
      slide.currentTime = p * (w / speed) * 1000;
      if (!inView) slide.pause();
    };
    new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      fig.querySelectorAll("video").forEach((v) => (inView && !v.hidden ? v.play().catch(() => {}) : v.pause()));
      if (slide) inView ? slide.play() : slide.pause();
      if (inView && !appeared) {
        appeared = true;
        /* First view: the shapes tumble up into place, one after another */
        tiles.forEach((tile, n) => tile.s3d.animate([{ transform: `translateY(45%) ${rot(tile, -90)}`, opacity: 0 }, { opacity: 1, offset: 0.35 }, { transform: "none", opacity: 1 }], { duration: 900, delay: Math.min(n, 10) * 90, easing: "cubic-bezier(.2,.8,.3,1)", fill: "backwards" }));
      }
    }).observe(fig);
    if ("ResizeObserver" in window) new ResizeObserver(startSlide).observe(list);
    startSlide();

    /* Visitors can move the line themselves: drag or swipe it, or step it with the arrows */
    const shift = (px) => {   /* px > 0 moves the line on (left), px < 0 brings earlier shapes back */
      if (!slide) return;
      const d = slide.effect.getTiming().duration;
      let t = (slide.currentTime + (px / speed) * 1000) % d;
      if (t < 0) t += d;
      slide.currentTime = t;
    };
    let tween = 0;
    const step = (dir) => {
      cancelAnimationFrame(tween);
      const px = (list.getBoundingClientRect().width / cfg.tiles.length) * dir, t0 = performance.now(), D = 650;
      let done = 0;
      const frame = (now) => {
        const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);
        shift(px * e - done); done = px * e;
        if (k < 1) tween = requestAnimationFrame(frame);
      };
      tween = requestAnimationFrame(frame);
    };
    const nav = document.createElement("div"); nav.className = "shapes__nav";
    [["prev", "Show earlier shapes", -1, "M15 6l-6 6 6 6"], ["next", "Show more shapes", 1, "M9 6l6 6-6 6"]].forEach(([k, label, dir, d]) => {
      const btn = document.createElement("button");
      btn.type = "button"; btn.className = `shapes__btn shapes__btn--${k}`; btn.setAttribute("aria-label", label);
      btn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
      btn.addEventListener("click", () => step(dir));
      nav.append(btn);
    });
    fig.append(nav);
    let drag = null;
    fig.addEventListener("pointerdown", (e) => {
      if (e.button || e.target.closest(".shapes__nav")) return;
      drag = { x: e.clientX, last: e.clientX, moved: false };
    });
    fig.addEventListener("pointermove", (e) => {
      if (!drag) return;
      if (!drag.moved) {
        if (Math.abs(e.clientX - drag.x) < 6) return;
        drag.moved = true; cancelAnimationFrame(tween);
        try { fig.setPointerCapture(e.pointerId); } catch (err) {}
        if (slide) slide.pause();
        fig.classList.add("is-dragging");
      }
      shift(drag.last - e.clientX); drag.last = e.clientX;
    });
    const endDrag = () => {
      if (drag && drag.moved) { fig.classList.remove("is-dragging"); if (slide && inView) slide.play(); }
      drag = null;
    };
    fig.addEventListener("pointerup", endDrag);
    fig.addEventListener("pointercancel", endDrag);

    /* Every few seconds a tile (one at a time, mostly) flips or morphs on its own */
    const tick = () => {
      if (inView && !document.hidden) {
        const r = fig.getBoundingClientRect();
        const visible = tiles.filter((tile) => { const b = tile.li.getBoundingClientRect(); return b.right > r.left && b.left < r.right && !tile.busy; });
        if (visible.length) change(visible[Math.floor(Math.random() * visible.length)]);
      }
      setTimeout(tick, 1100 + Math.random() * 1200);
    };
    setTimeout(tick, 2200);
  });

  /* ---------- Collage: shapes swing into place as the page scrolls ---------- */
  document.querySelectorAll(".collage").forEach((collage) => {
    const num = (v, d = 0) => (v === undefined ? d : parseFloat(v) || 0);
    const movers = [...collage.querySelectorAll("[data-swing], [data-swing-to], [data-slide], [data-slide-to], [data-slide-y-to]")].map((el) => ({
      el,
      from: num(el.dataset.swing), to: num(el.dataset.swingTo),   /* degrees, whole quarter turns */
      slide: num(el.dataset.slide), slideTo: num(el.dataset.slideTo), /* % of its own width */
      slideYTo: num(el.dataset.slideYTo),                          /* % of its own height */
      delay: num(el.dataset.delay),
    }));
    const fades = [...collage.querySelectorAll("[data-fade]")].map((el) => ({ el, to: num(el.dataset.fade, 1) }));
    const settle = () => {
      movers.forEach(({ el, to, slideTo, slideYTo }) => {
        el.style.transform = [slideTo ? `translateX(${slideTo}%)` : "", slideYTo ? `translateY(${slideYTo}%)` : "", to ? `rotate(${to}deg)` : ""].join(" ").trim();
      });
      fades.forEach(({ el, to }) => el.style.setProperty("--o", to));
    };
    if (reduceMotion) { settle(); return; }            /* everything simply sits in its final place */
    const SPAN = 0.42;                                 /* share of the scroll each shape takes to land */
    const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);  /* gentle ease in-out, no overshoot */
    /* [start, end] of the scroll range the animation plays over. Desktop: from the top of the page
       until the collage is a third of the way past the header. Small screens, where the collage is short
       and far down: from when it comes into view until its middle is a quarter of the way down the screen. */
    const range = () => {
      const r = collage.getBoundingClientRect();
      const docTop = r.top + scrollY;
      if (innerWidth < 700) {
        const start = Math.max(0, docTop - innerHeight * 0.95);
        const end = docTop + r.height / 2 - innerHeight * 0.25;
        return [start, Math.max(start + 220, end)];
      }
      return [0, Math.max(360, docTop - 66 + r.height * 0.35)];
    };
    /* Shapes glide toward where the scroll says they should be, so wheel steps don't jump */
    let current = -1, target = 0, raf = 0;
    const draw = (p) => {
      movers.forEach(({ el, from, to, slide, slideTo, slideYTo, delay }) => {
        const e = ease(Math.min(1, Math.max(0, (p - delay) / SPAN)));
        const angle = from + (to - from) * e;
        const x = slide + (slideTo - slide) * e;
        const parts = [];
        if (x) parts.push(`translateX(${x.toFixed(2)}%)`);
        const y = slideYTo * e;
        if (y) parts.push(`translateY(${y.toFixed(2)}%)`);
        if (angle) parts.push(`rotate(${angle.toFixed(2)}deg)`);
        el.style.transform = parts.join(" ");
      });
      /* Photographs fade in over the first part of the scroll */
      const f = ease(Math.min(1, p / 0.6));
      fades.forEach(({ el, to }) => el.style.setProperty("--o", (to * f).toFixed(3)));
    };
    const step = () => {
      raf = 0;
      if (!collage.offsetParent) return;               /* hidden (password screen) */
      const [a, b] = range(); target = Math.min(1, Math.max(0, (scrollY - a) / (b - a)));
      current = current < 0 ? target : current + (target - current) * 0.09;
      if (Math.abs(target - current) < 0.0004) current = target;
      draw(current);
      if (current !== target) raf = requestAnimationFrame(step);
    };
    const request = () => { if (!raf) raf = requestAnimationFrame(step); };
    addEventListener("scroll", request, { passive: true });
    addEventListener("resize", request);
    /* Also re-measure when the collage first becomes visible (e.g. after the password screen) */
    if ("ResizeObserver" in window) new ResizeObserver(request).observe(collage);
    step();
  });

  /* ---------- Videos: autoplay in view, with site-styled play / pause and scrubber ---------- */
  // Long page viewers: hide the cue once scrolled, or if the page already fits
  document.querySelectorAll(".viewer__scroll").forEach((s) => {
    const v = s.closest(".viewer");
    const check = () => v.classList.toggle("is-fit", s.scrollHeight <= s.clientHeight + 4);
    s.addEventListener("scroll", () => { if (s.scrollTop > 40) v.classList.add("is-scrolled"); }, { passive: true });
    s.querySelectorAll("img").forEach((i) => i.addEventListener("load", check));
    if ("ResizeObserver" in window) new ResizeObserver(check).observe(s);
    check();
  });

  // Book It tablet slide: hide the cue once the screen has been scrolled
  document.querySelectorAll(".bi-tablet__scroll").forEach((s) => s.addEventListener("scroll", () => { if (s.scrollTop > 40) s.closest(".bi-tablet").classList.add("is-scrolled"); }, { passive: true }));

  // Hero walkthrough videos: hold still for people who prefer less motion (they can press play)
  document.querySelectorAll("video[data-hero-video]").forEach((v) => {
    if (reduceMotion) { v.removeAttribute("autoplay"); v.pause(); v.controls = true; }
  });

  // Book It: phone walkthroughs play while they're on screen
  {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hero = document.querySelector("[data-hero-video]");
    if (hero && reduce) { hero.removeAttribute("autoplay"); hero.pause(); }
    const reels = document.querySelectorAll("[data-reel] video");
    if (reels.length) {
      if (reduce) reels.forEach((v) => { v.controls = true; v.preload = "metadata"; });
      else if ("IntersectionObserver" in window) {
        const io = new IntersectionObserver((entries) => entries.forEach((e) => {
          const v = e.target;
          if (e.isIntersecting) { v.preload = "auto"; v.play().catch(() => {}); } else v.pause();
        }), { threshold: 0.4 });
        reels.forEach((v) => io.observe(v));
      }
    }
  }

  document.querySelectorAll("[data-video]").forEach((wrap) => {
    const video = wrap.querySelector("video");
    if (!video) return;
    video.controls = false;
    video.muted = true;
    const bar = document.createElement("div");
    bar.className = "video__controls";
    bar.innerHTML = `
      <button class="video__toggle" type="button" aria-label="Pause video">
        <svg class="icon-pause" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><rect x="1.5" y="1" width="3" height="10"/><rect x="7.5" y="1" width="3" height="10"/></svg>
        <svg class="icon-play" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M2 1l9 5-9 5z"/></svg>
      </button>
      <input class="video__scrub" type="range" min="0" max="1000" step="1" value="0" aria-label="Video progress">
      <span class="video__time" aria-hidden="true">0:00 / 0:00</span>`;
    wrap.append(bar);
    const toggle = bar.querySelector(".video__toggle");
    const scrub = bar.querySelector(".video__scrub");
    const time = bar.querySelector(".video__time");
    const fmt = (s) => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };

    let userPaused = reduceMotion;   /* visitors who prefer reduced motion press play themselves */
    let scrubbing = false;
    const play = () => { const p = video.play(); if (p && p.catch) p.catch(() => {}); };
    const sync = () => {
      wrap.classList.toggle("is-paused", video.paused);
      toggle.setAttribute("aria-label", video.paused ? "Play video" : "Pause video");
    };
    const tick = () => {
      const d = video.duration || 0;
      const p = d ? video.currentTime / d : 0;
      if (!scrubbing) scrub.value = Math.round(p * 1000);
      scrub.style.setProperty("--p", (scrub.value / 10) + "%");
      time.textContent = fmt(video.currentTime) + " / " + fmt(d);
    };
    const userToggle = () => { if (video.paused) { userPaused = false; play(); } else { userPaused = true; video.pause(); } };
    toggle.addEventListener("click", userToggle);
    video.addEventListener("click", userToggle);
    ["play", "pause"].forEach((ev) => video.addEventListener(ev, sync));
    ["timeupdate", "loadedmetadata", "durationchange"].forEach((ev) => video.addEventListener(ev, tick));
    scrub.addEventListener("input", () => {
      scrubbing = true;
      if (video.duration) video.currentTime = (scrub.value / 1000) * video.duration;
      scrub.style.setProperty("--p", (scrub.value / 10) + "%");
    });
    scrub.addEventListener("change", () => { scrubbing = false; });

    if (reduceMotion) video.pause();
    /* Play only while on screen, unless the visitor paused it */
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { if (!userPaused) play(); }
      else video.pause();
    }, { threshold: 0.35 }).observe(video);
    sync(); tick();
  });


  /* ---------- UPS box: flaps open on hover, close on leave ---------- */
  document.querySelectorAll(".ups-box").forEach((box) => {
    const row = box.closest(".work-row");
    if (!row || !matchMedia("(hover: hover)").matches || reduceMotion) return;
    const opens = box.querySelectorAll(".ups-box__open");
    const closes = box.querySelectorAll(".ups-box__close");
    let open = false;
    const play = (list) => list.forEach((a) => { try { a.beginElement(); } catch (e) {} });
    const show = () => { if (!open) { open = true; play(opens); } };
    const hide = () => { if (open) { open = false; play(closes); } };
    row.addEventListener("mouseenter", show);
    row.addEventListener("mouseleave", hide);
    row.addEventListener("focus", show);
    row.addEventListener("blur", hide);
  });

  /* ---------- Media carousel: several items in one frame, caption follows the item in view ---------- */
  document.querySelectorAll("[data-media-carousel]").forEach((fig) => {
    const track = fig.querySelector(".media__track");
    const slides = [...track.children];
    const captions = [...fig.querySelectorAll(".media__captions > span")];
    const count = fig.querySelector(".media__count");
    const prev = fig.querySelector(".media__prev");
    const next = fig.querySelector(".media__next");
    let active = 0;
    const goTo = (i) => {
      i = Math.max(0, Math.min(slides.length - 1, i));
      track.scrollTo({ left: slides[i].offsetLeft - track.offsetLeft, behavior: reduceMotion ? "auto" : "smooth" });
    };
    /* Items can differ in height: the frame follows the one in view */
    /* data-even: every item takes the first item's height (wide screens), so the frame doesn't jump */
    const even = fig.hasAttribute("data-even") ? matchMedia("(min-width: 700px)") : null;
    const fit = () => {
      if (even && even.matches) { const h = slides[0].firstElementChild.offsetHeight; if (h) { fig.style.setProperty("--even-h", h + "px"); track.style.height = h + "px"; } return; }
      const el = slides[active].firstElementChild || slides[active]; const h = el.offsetHeight; if (h) track.style.height = h + "px";
    };
    if (even) even.addEventListener("change", fit);
    addEventListener("resize", fit);
    fig.querySelectorAll("video, img").forEach((m) => { m.addEventListener("loadedmetadata", fit); m.addEventListener("load", fit); });
    /* items that size themselves (the search prototype) */
    if ("ResizeObserver" in window) { const ro = new ResizeObserver(() => fit()); slides.forEach((s) => s.firstElementChild && ro.observe(s.firstElementChild)); }
    const render = (animate) => {
      captions.forEach((c, n) => { c.hidden = n !== active; c.classList.toggle("is-in", animate && n === active); });
      if (count) count.textContent = (active + 1) + " / " + slides.length;
      if (prev) prev.disabled = active === 0;
      if (next) next.disabled = active === slides.length - 1;
      fit();
    };
    const update = () => {
      const w = slides[0].offsetWidth || 1;
      let best = 0, dist = Infinity;
      slides.forEach((s, i) => { const d = Math.abs(s.offsetLeft - track.offsetLeft - track.scrollLeft); if (d < dist) { dist = d; best = i; } });
      if (best !== active && dist < w * 0.5) { active = best; render(true); }
    };
    /* Taller items must never let the frame scroll vertically past the one in view */
    track.addEventListener("scroll", () => { if (track.scrollTop) track.scrollTop = 0; requestAnimationFrame(update); }, { passive: true });
    if (prev) prev.addEventListener("click", () => goTo(active - 1));
    if (next) next.addEventListener("click", () => goTo(active + 1));
    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); goTo(active + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); goTo(active - 1); }
    });
    render(false);
  });

  /* ---------- Process & Takeaways carousel ---------- */
  document.querySelectorAll(".process").forEach((section) => {
    const track = section.querySelector(".process__track");
    const slides = [...track.children];
    const dots = section.querySelector(".process__dots");
    if (!slides.length) return;
    if (slides.length < 2) dots.hidden = true;

    const behavior = reduceMotion ? "auto" : "smooth";
    const padL = () => parseFloat(getComputedStyle(track).paddingLeft) || 0;
    const startOf = (i) => slides[i].offsetLeft - track.offsetLeft - padL();
    const goTo = (i) => {
      i = Math.max(0, Math.min(slides.length - 1, i));
      track.scrollTo({ left: startOf(i), behavior });
    };
    /* A slide wider than the view (the "System" strip) scrolls within itself before moving on.
       roomIn(i, dir) = how far the track can still move inside slide i in that direction. */
    const spanOf = (i) => {
      const start = startOf(i);
      const end = Math.min(start + slides[i].offsetWidth - (track.clientWidth - padL() * 2), track.scrollWidth - track.clientWidth);
      return [start, Math.max(start, end)];
    };
    const isWide = (i) => i >= 0 && !!slides[i] && spanOf(i)[1] - spanOf(i)[0] > 4;
    const roomIn = (i, dir) => {
      if (!isWide(i)) return 0;
      const [start, end] = spanOf(i);
      return dir > 0 ? Math.max(0, end - track.scrollLeft) : Math.max(0, track.scrollLeft - start);
    };
    const step = (dir) => {
      const room = roomIn(active, dir);
      if (room > 4) track.scrollBy({ left: dir * Math.min(room, track.clientWidth * 0.6), behavior });
      else goTo(active + dir);
    };
    const buttons = slides.map((_, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", `Show item ${i + 1} of ${slides.length}`);
      b.addEventListener("click", () => goTo(i));
      dots.append(b);
      return b;
    });

    let active = -1;
    const setActive = (i) => {
      if (i === active) return;
      active = i;
      slides.forEach((s, n) => s.classList.toggle("is-active", n === i));
      buttons.forEach((b, n) => b.setAttribute("aria-current", String(n === i)));
    };
    const update = () => {
      const pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
      let best = 0, bestDist = Infinity;
      slides.forEach((s, i) => {
        const d = Math.abs(s.offsetLeft - track.offsetLeft - pad - track.scrollLeft);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      /* While the view is anywhere inside a wide slide, that slide stays the active one */
      slides.forEach((s, i) => {
        if (!isWide(i)) return;
        const [a, b] = spanOf(i);
        if (track.scrollLeft >= a - 4 && track.scrollLeft <= b + 4) best = i;
      });
      setActive(atEnd && track.scrollLeft > 0 ? slides.length - 1 : best);
    };
    track.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
    update();
    /* Slides change width as their images load: recheck which one is active */
    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(() => requestAnimationFrame(update));
      slides.forEach((s) => ro.observe(s));
    }

    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    });

    /* Arrow that follows the mouse over the peeking previous / next slide (mouse only) */
    const arrow = document.createElement("div");
    arrow.className = "process__cursor";
    arrow.setAttribute("aria-hidden", "true");
    arrow.innerHTML = '<svg viewBox="0 0 20 16" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M0 8h19M12 1l7 7-7 7"/></svg>';
    section.append(arrow);
    let mouse = null, hoverIndex = -1;
    const slideAt = (x, y) => {
      const el = document.elementFromPoint(x, y);
      const slide = el && el.closest(".process__slide");
      return slide && track.contains(slide) ? slides.indexOf(slide) : -1;
    };
    /* Which slide a click here would go to: the peeking slide under the mouse, or, because the
       previous slide barely shows, the previous one when the mouse is in the strip at the left edge. */
    /* Returns a slide index, "fwd" / "back" (move within a wide slide), or -1 for nothing. */
    const targetAt = (x, y) => {
      const i = slideAt(x, y);
      if (i !== -1 && i !== active) return i;
      const r = track.getBoundingClientRect();
      const inTrack = y >= r.top && y <= r.bottom;
      if (inTrack && i === active && x > r.right - 180 && roomIn(active, 1) > 4) return "fwd";
      if (inTrack && i === active && x < r.left + 180 && roomIn(active, -1) > 4) return "back";
      /* At the end of a wide slide, the right edge still leads on to the next slide */
      if (inTrack && i === active && x > r.right - 180 && active < slides.length - 1) return active + 1;
      if (inTrack && active > 0 && x - r.left < 72) return active - 1;
      return -1;
    };
    const refreshArrow = () => {
      hoverIndex = mouse && !track.classList.contains("is-dragging") ? targetAt(mouse.x, mouse.y) : -1;
      const show = hoverIndex !== -1;
      if (show) {
        const prev = hoverIndex === "back" || (typeof hoverIndex === "number" && hoverIndex < active);
        arrow.classList.toggle("is-prev", prev);
        arrow.style.left = mouse.x + (prev ? -22 : 22) + "px";
        arrow.style.top = mouse.y + 22 + "px";
      }
      arrow.classList.toggle("is-visible", show);
      track.classList.toggle("is-pointing", show);
    };
    track.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      mouse = { x: e.clientX, y: e.clientY };
      refreshArrow();
    });
    track.addEventListener("pointerleave", () => { mouse = null; refreshArrow(); });
    track.addEventListener("scroll", () => requestAnimationFrame(refreshArrow), { passive: true });
    addEventListener("scroll", () => { if (mouse) requestAnimationFrame(refreshArrow); }, { passive: true });

    /* Mouse drag (touch and trackpads scroll natively); a plain click on a peeking slide goes to it */
    let startX = 0, startLeft = 0, dragging = false, downIndex = -1, downActive = 0;
    track.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      dragging = true; startX = e.clientX; startLeft = track.scrollLeft;
      downIndex = targetAt(e.clientX, e.clientY);
      downActive = active;
      track.setPointerCapture(e.pointerId);
    });
    track.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      if (Math.abs(e.clientX - startX) > 4) { track.classList.add("is-dragging"); refreshArrow(); }
      track.scrollLeft = startLeft - (e.clientX - startX);
    });
    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      const moved = e.clientX - startX;
      track.classList.remove("is-dragging");
      const dir = moved < 0 ? 1 : -1;
      if (Math.abs(moved) <= 4) {
        if (e.type === "pointerup" && downIndex === "fwd") step(1);
        else if (e.type === "pointerup" && downIndex === "back") step(-1);
        else if (e.type === "pointerup" && downIndex !== -1) goTo(downIndex);
      }
      /* Dragging around inside a wide slide: stay put (snapping settles on the nearest image) */
      else if (isWide(downActive) && track.scrollLeft >= spanOf(downActive)[0] - 8 && track.scrollLeft <= spanOf(downActive)[1] + 8) { /* free */ }
      else if (Math.abs(moved) > 60) goTo(downActive + dir);
      else goTo(downActive);
      refreshArrow();
    };
    track.addEventListener("pointerup", endDrag);
    track.addEventListener("pointercancel", endDrag);
  });


  /* ---------- About: scroll walkthrough. Six lines redraw themselves as the statement plays out:
     two sets of ripples (pink, yellow) → two faces that slide together into one → swinging clacker balls ---------- */
  document.querySelectorAll("[data-walk]").forEach((walk) => {
    const beats = [...walk.querySelectorAll(".walk__beat")];
    const svg = walk.querySelector(".walk__art");
    const lines = [...walk.querySelectorAll(".walk__line")];
    if (reduceMotion || !svg || lines.length !== 6) { walk.classList.add("walk--static"); return; }
    const N = 160, TAU = Math.PI * 2;
    const clamp = (v) => Math.max(0, Math.min(1, v));
    const smooth = (t) => t * t * (3 - 2 * t);
    const lerp = (a, b, t) => a + (b - a) * t;
    const circle = (cx, cy, r, n = N, start = -Math.PI / 2) =>
      Array.from({ length: n }, (_, i) => [cx + r * Math.cos(start + (i / (n - 1)) * TAU), cy + r * Math.sin(start + (i / (n - 1)) * TAU)]);

    /* Face drawings, sampled into N points each (one profile, facing right).
       Skull kept deep and a little low, with a fuller neck, so the heads read as people rather than bulbs. */
    const FACE = [
      "M262 108C330 106 378 138 388 196C392 222 388 240 398 256C410 275 428 300 436 318C440 328 430 334 414 334C412 344 420 350 416 358C412 364 408 366 412 372C418 380 416 388 406 392C400 396 398 404 402 414C406 432 392 448 366 452C346 455 336 462 334 480L332 540",
      "M262 108C196 108 148 156 146 228C144 296 166 342 190 368C204 384 212 406 212 440L208 540",
      "M350 258C358 268 372 270 382 262",
    ];
    const ns = "http://www.w3.org/2000/svg";
    const sample = (d) => {
      const path = document.createElementNS(ns, "path");
      path.setAttribute("d", d); path.setAttribute("visibility", "hidden");
      svg.append(path);
      const len = path.getTotalLength();
      const pts = Array.from({ length: N }, (_, i) => { const p = path.getPointAtLength((i / (N - 1)) * len); return [p.x - 10, p.y - 18]; });
      path.remove();
      return pts;
    };
    const face = FACE.map(sample);

    /* Scene 1: ripples. Rings travel outward with time and with scroll. */
    const ripples = (t, p) => {
      const out = [], op = [];
      [[245, 300], [355, 300]].forEach(([cx, cy], k) => {
        for (let i = 0; i < 3; i++) {
          const f = (t * 0.05 + p * 0.45 + i / 3 + k * 0.17) % 1;
          out.push(circle(cx, cy, 34 + f * 205));
          op.push(Math.pow(Math.sin(Math.PI * f), 0.7));
        }
      });
      return [out, op];
    };
    /* Scene 2: two faces; c = 0 apart, 1 together */
    const faces = (t, c) => {
      const d = lerp(135, 5, c), bob = Math.sin(t * 1.1) * 3 * (1 - c);
      return [...face.map((pts) => pts.map(([x, y]) => [x - d, y + bob])), ...face.map((pts) => pts.map(([x, y]) => [x + d, y - bob]))];
    };
    /* Scene 3: clacker balls swinging */
    const pend = (px, py, len, ang, r, withString) => {
      const cx = px + len * Math.sin(ang), cy = py + len * Math.cos(ang);
      if (!withString) return circle(cx, cy, r * 0.76, N, -Math.PI / 2 - ang);
      const k = 50, topX = cx - r * Math.sin(ang), topY = cy - r * Math.cos(ang);
      const str = Array.from({ length: k }, (_, i) => [lerp(px, topX, i / (k - 1)), lerp(py, topY, i / (k - 1))]);
      const a0 = -Math.PI / 2 - ang;
      return str.concat(circle(cx, cy, r, N - k, a0));
    };
    /* Swing geometry. By default the balls hang mid-frame; on the "rhythm" beat (side by side only)
       the strings lengthen and the left ball's swing grows so it just reaches the word. */
    const PY = -720, R = 66, DEF = { L: 1060, A: 0.13 };
    let nudge = null, wN = 0, a1Now = 0;
    const geo = () => (nudge && wN > 0 ? { L: lerp(DEF.L, nudge.L, wN), A: lerp(DEF.A, nudge.A, wN) } : DEF);
    const clacker = (t) => {
      const s = Math.sin(t * TAU / 1.9), { L, A } = geo();
      const a1 = -A * Math.max(0, s), a3 = DEF.A * Math.max(0, -s);  /* only the left ball reaches for the word */
      a1Now = a1;
      return [pend(166, PY, L, a1, R, true), pend(166, PY, L, a1, R, false), pend(300, PY, L, 0, R, true),
              pend(300, PY, L, 0, R, false), pend(434, PY, L, a3, R, true), pend(434, PY, L, a3, R, false)];
    };
    const target = walk.querySelector(".walk__target");
    const sideBySide = matchMedia("(min-width: 700px)");
    let push = 0, wasTouching = false, scale = 1;

    /* The statement scrolls at the page's own speed: the beats sit in one column with even gaps,
       and the column moves 1:1 with the scroll. p counts beats arrived (fractional) and drives the drawing.
       After the last beat arrives there is a short pause for the "rhythm" moment, then the page carries on. */
    let p = 0, pos = [], hs = [], box = 0, stuckTop = 0, holdPx = 0, stacked = false, lead = 0;
    const layout = () => {
      stacked = !sideBySide.matches;
      box = beats[0].parentElement.clientHeight;
      hs = beats.map((el) => el.offsetHeight);
      const gap = box * (stacked ? 0.35 : 0.3);
      pos = [0];
      for (let k = 1; k < beats.length; k++)
        pos[k] = pos[k - 1] + gap + (stacked ? hs[k - 1] : (hs[k - 1] + hs[k]) / 2);
      holdPx = innerHeight * 0.6;
      const stage = walk.querySelector(".walk__stage");
      stuckTop = parseFloat(getComputedStyle(stage).top) || 0;
      /* If the page opens with the stage already pinned, start counting from there */
      lead = Math.max(0, stuckTop - (walk.getBoundingClientRect().top + scrollY));
      walk.style.height = (stage.offsetHeight + lead + pos[pos.length - 1] + holdPx).toFixed(0) + "px";
    };
    const measure = () => {
      const r = walk.getBoundingClientRect();
      const last = beats.length - 1, end = pos[last];
      const moved = stuckTop - r.top - lead;
      const T = Math.min(end, Math.max(0, moved));                /* how far the column has moved */
      const held = Math.max(0, moved - end);
      if (T < end) { let k = 0; while (k < last - 1 && T >= pos[k + 1]) k++; p = k + (T - pos[k]) / (pos[k + 1] - pos[k]); }
      else p = last + Math.min(1, held / holdPx);
      beats.forEach((el, k) => {
        const y = pos[k] - T;
        let opacity = 1;
        if (y > 0) opacity = lerp(1, 0.32, clamp((y - box * 0.12) / (box * 0.3)));     /* next line: full well before it lands */
        else opacity = 1 - clamp((-y - box * 0.2) / (box * 0.3));                    /* then it scrolls off under the edge */
        el.style.opacity = opacity.toFixed(3);
        el.style.setProperty("--rise", y.toFixed(1) + "px");
        /* Soften the line where it meets the top or bottom edge of the screen */
        const top = (stacked ? box * 0.04 : box / 2 - hs[k] / 2) + y, fT = box * (stacked ? 0.035 : 0.1), fB = box * 0.14;
        const m = top < fT || top + hs[k] > box - fB
          ? `linear-gradient(to bottom, transparent ${(-top).toFixed(0)}px, #000 ${(fT - top).toFixed(0)}px, #000 ${(box - fB - top).toFixed(0)}px, transparent ${(box - top).toFixed(0)}px)`
          : "none";
        el.style.webkitMaskImage = m; el.style.maskImage = m;
      });
      /* Where the word "rhythm" sits, in the drawing's coordinates */
      nudge = null;
      if (target && !stacked) {
        const tr = target.getBoundingClientRect(), ctm = svg.getScreenCTM();
        if (ctm && tr.width) {
          scale = svg.getBoundingClientRect().width / 600;
          const pt = svg.createSVGPoint();
          pt.x = tr.right + push * scale; pt.y = tr.top + tr.height * 0.55;
          const q = pt.matrixTransform(ctm.inverse());
          const edge = q.x - 4;                     /* word's right edge, with a little air */
          const cx = edge + R - 7, dx = 166 - cx, dy = q.y - PY;  /* ball overlaps the word by 7 at the top of its swing */
          const A = Math.atan2(dx, dy);
          if (A > 0.03) nudge = { L: Math.hypot(dx, dy), A: Math.min(0.6, A), edge };
        }
      }
      wN = nudge ? smooth(clamp((p - 2.95) / 0.3)) : 0;  /* the last beat's "rhythm" */
    };
    /* The left ball pushes the word aside and lights it up on each swing */
    const nudgeWord = () => {
      if (!target) return;
      let pen = 0;
      if (nudge && wN > 0.98) {
        const { L } = geo();
        const left = 166 + L * Math.sin(a1Now) - R;
        pen = Math.max(0, nudge.edge - left);
      }
      push = pen;
      target.style.transform = pen ? `translateX(${(-pen * scale).toFixed(2)}px)` : "";
      const touching = pen > 0;
      if (touching && !wasTouching) {
        const w = target.querySelector(".w") || target;
        w.classList.add("is-lit");
        setTimeout(() => w.classList.remove("is-lit"), 350);
      }
      wasTouching = touching;
    };
    const frame = (now) => {
      const t = now / 1000;
      const m1 = smooth(clamp((p - 0.75) / 0.45));   /* ripples → faces */
      const m2 = smooth(clamp((p - 1.8) / 0.45));    /* faces → clacker */
      const c = smooth(clamp((p - 1.1) / 0.6));      /* faces slide together */
      const [R, rop] = m1 < 1 ? ripples(t, p) : [null, null];
      const F = m2 < 1 ? faces(t, c) : null;
      const C = m2 > 0 ? clacker(t) : null;
      lines.forEach((line, i) => {
        const mix = (A, B, m) => A[i].map(([x, y], j) => [lerp(x, B[i][j][0], m), lerp(y, B[i][j][1], m)]);
        let pts;
        if (m2 >= 1) pts = C[i];
        else if (m2 > 0) pts = mix(F, C, m2);
        else if (m1 < 1) pts = mix(R, F, m1);
        else pts = F[i];
        line.setAttribute("points", pts.map(([x, y]) => x.toFixed(1) + "," + y.toFixed(1)).join(" "));
        line.style.opacity = m1 < 1 ? lerp(rop[i], 1, m1).toFixed(3) : "1";
      });
      if (m2 >= 1) nudgeWord();
    };
    let running = false, raf = 0;
    const loop = (now) => { frame(now); if (running) raf = requestAnimationFrame(loop); };
    new IntersectionObserver(([e]) => {
      running = e.isIntersecting;
      if (running) { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
    }).observe(walk);
    addEventListener("scroll", measure, { passive: true });
    addEventListener("resize", () => { layout(); measure(); });
    layout(); measure(); frame(performance.now());
    if (document.fonts) document.fonts.ready.then(() => { layout(); measure(); });
    /* Lines draw themselves in once the page is showing (after the password screen) */
    walk.classList.add("is-drawing");
    const start = () => {
      if (!walk.offsetParent) { requestAnimationFrame(start); return; }
      requestAnimationFrame(() => { walk.classList.add("is-drawn"); walk.classList.remove("is-drawing"); });
      setTimeout(() => walk.classList.add("is-done"), 2400);
    };
    requestAnimationFrame(start);
  });

  /* ---------- About: split the statement into words for the hover trail ---------- */
  document.querySelectorAll("[data-word-trail]").forEach((root) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(part); return; }
        const span = document.createElement("span");
        span.className = "w";
        span.textContent = part;
        frag.append(span);
      });
      node.replaceWith(frag);
    });
    /* Tap support: light the word, let CSS fade it back */
    root.addEventListener("pointerdown", (e) => {
      const w = e.target.closest(".w");
      if (!w) return;
      w.classList.add("is-lit");
      setTimeout(() => w.classList.remove("is-lit"), 250);
    });
  });
})();
