/* Віталій Свищ — логіка сайту */
(function () {
  "use strict";
  const SITE = window.SITE || {};
  const SERIES = window.SERIES || [];
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const pad = (n) => String(n).padStart(2, "0");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(pointer: fine)").matches;
  const plural = (n, one, few, many) => {
    const m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  };

  /* Усі роботи одним списком — для перегляду */
  const ALL = [];
  SERIES.forEach((s) => s.works.forEach((w) => ALL.push(Object.assign({ series: s.title }, w))));

  /* ---------- Зірки ---------- */
  $$("[data-stars]").forEach((box) => {
    const n = +box.dataset.stars || 12;
    for (let i = 0; i < n; i++) {
      const s = el("i", "star");
      s.style.left = Math.random() * 100 + "%";
      s.style.top = Math.random() * 100 + "%";
      s.style.setProperty("--s", 6 + Math.random() * 16 + "px");
      s.style.setProperty("--d", 3 + Math.random() * 4 + "s");
      s.style.setProperty("--delay", -Math.random() * 6 + "s");
      box.append(s);
    }
  });

  /* ---------- Біжучий рядок ---------- */
  const marquee = $("#marquee");
  if (marquee) {
    const words = [SITE.manifesto, ...SERIES.map((s) => s.title), SITE.city].filter(Boolean);
    const chunk = words.map((w) => w + " ✦").join(" ");
    for (let i = 0; i < 4; i++) marquee.append(el("span", null, chunk));
  }

  /* ---------- Індекс серій ---------- */
  const indexList = $("#index-list");
  const stats = $("#index-stats");
  if (stats) {
    const n = ALL.length, k = SERIES.length, e = (window.EXHIBITIONS || []).length;
    stats.textContent = `${n} ${plural(n, "робота", "роботи", "робіт")} · ${k} ${plural(k, "серія", "серії", "серій")} · ${e} ${plural(e, "виставка", "виставки", "виставок")}`;
  }
  SERIES.forEach((s, i) => {
    const li = el("li");
    const a = el("a");
    a.href = "#series-" + s.id;
    a.dataset.preview = s.works[0] && s.works[0].image;
    a.append(el("span", "num", pad(i + 1)), el("span", "name", s.title),
      el("span", "count", s.works.length + " " + plural(s.works.length, "робота", "роботи", "робіт")));
    li.append(a);
    indexList.append(li);
  });

  /* ---------- Серії ---------- */
  const chapters = $("#chapters");
  let globalIndex = 0;
  SERIES.forEach((s, i) => {
    const sec = el("section", "chapter");
    sec.id = "series-" + s.id;
    sec.dataset.theme = JSON.stringify(s.theme);
    if (s.stars) {
      const st = el("div", "stars");
      st.dataset.stars = "18";
      st.setAttribute("aria-hidden", "true");
      sec.append(st);
    }

    const head = el("header", "chapter-head reveal");
    head.append(el("span", "chapter-num", pad(i + 1)), el("h2", "chapter-title", s.title));
    if (s.kicker) head.append(el("p", "chapter-kicker", s.kicker));
    if (s.text) head.append(el("p", "chapter-text", s.text));

    const grid = el("div", "chapter-grid");
    const cols = [el("div", "chapter-col"), el("div", "chapter-col")];
    s.works.forEach((w, j) => {
      const idx = globalIndex++;
      const card = el("button", "card");
      card.type = "button";
      card.dataset.index = idx;
      card.setAttribute("aria-label", "Відкрити роботу «" + w.title + "»");
      const frame = el("div", "card-frame");
      const img = el("img");
      img.src = w.image; img.alt = w.title; img.loading = "lazy"; img.decoding = "async";
      frame.append(img);
      const cap = el("div", "card-cap");
      cap.append(el("b", null, w.title), el("span", null, [w.year, w.status === "sold" ? "продано" : ""].filter(Boolean).join(" · ")));
      card.append(frame, cap);
      cols[j % 2].append(card);
    });
    if (!cols[1].childNodes.length) cols[1].remove();
    grid.append(...cols);
    sec.append(head, grid);
    chapters.append(sec);
  });
  // зірки для щойно створених серій
  $$("#chapters [data-stars]").forEach((box) => {
    for (let i = 0; i < 18; i++) {
      const s = el("i", "star");
      s.style.left = Math.random() * 100 + "%";
      s.style.top = Math.random() * 100 + "%";
      s.style.setProperty("--s", 6 + Math.random() * 14 + "px");
      s.style.setProperty("--d", 3 + Math.random() * 4 + "s");
      s.style.setProperty("--delay", -Math.random() * 6 + "s");
      box.append(s);
    }
  });

  /* ---------- Виставки ---------- */
  const showsList = $("#shows-list");
  (window.EXHIBITIONS || []).forEach((x) => {
    const li = el("li", "show reveal");
    if (x.image) li.dataset.preview = x.image;
    li.append(el("div", "show-date", x.date));
    const mid = el("div");
    mid.append(el("h3", "show-title", x.title));
    if (x.type) mid.append(el("p", "show-type", x.type));
    const place = el("div", "show-place");
    [x.venue, x.place, x.note].filter(Boolean).forEach((t) => place.append(el("p", null, t)));
    li.append(mid, place);
    showsList.append(li);
  });

  /* ---------- Про ---------- */
  const A = window.ABOUT || {};
  const photo = $("#about-photo");
  if (photo && SITE.portrait) photo.src = SITE.portrait;
  const quote = $("#about-quote");
  if (quote && A.quote) {
    ("«" + A.quote + "»").split(/\s+/).forEach((w, i) => {
      if (i) quote.append(" ");
      quote.append(el("span", "w", w));
    });
  }
  const aboutText = $("#about-text");
  (A.paragraphs || []).forEach((p) => aboutText.append(el("p", "reveal", p)));

  /* ---------- Контакти ---------- */
  const C = SITE.contacts || {};
  const big = $("#contact-big");
  if (big) big.href = SITE.enquireLink || C.instagram || "#";
  const links = $("#contact-links");
  [["Instagram " + (C.instagramHandle || ""), C.instagram],
   ["Telegram", C.telegram],
   [C.email, C.email && "mailto:" + C.email]].forEach(([label, href]) => {
    if (!href) return;
    const li = el("li"); const a = el("a", null, label.trim());
    a.href = href;
    if (!href.startsWith("mailto:")) { a.target = "_blank"; a.rel = "noopener"; }
    li.append(a); links.append(li);
  });
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Перефарбовування сторінки ---------- */
  const root = document.documentElement;
  const applyTheme = (t) => {
    if (!t) return;
    root.style.setProperty("--bg", t.bg);
    root.style.setProperty("--fg", t.fg);
    root.style.setProperty("--accent", t.accent);
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = t.bg;
  };
  const themed = $$("[data-theme]");
  const themeObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) applyTheme(JSON.parse(e.target.dataset.theme)); });
  }, { rootMargin: "-45% 0px -55% 0px" });
  themed.forEach((s) => themeObs.observe(s));

  /* ---------- Активний пункт меню ---------- */
  const navLinks = $$(".nav-links a");
  const navObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const id = e.target.id.startsWith("series-") ? "works" : e.target.id;
      navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + id));
    });
  }, { rootMargin: "-45% 0px -55% 0px" });
  ["works", "exhibitions", "about", "contact"].forEach((id) => { const s = document.getElementById(id); if (s) navObs.observe(s); });
  $$(".chapter").forEach((s) => navObs.observe(s));

  /* ---------- Поява елементів ---------- */
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); revealObs.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -12% 0px" });
  $$(".reveal, .card").forEach((n) => revealObs.observe(n));

  /* ---------- Скрол: прогрес + цитата, що проявляється ---------- */
  const bar = $("#progress-bar");
  const words = $$(".about-quote .w");
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    if (quote && words.length) {
      const r = quote.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)));
      const on = reduced ? words.length : Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle("on", i < on));
    }
  };
  addEventListener("scroll", () => requestAnimationFrame(onScroll), { passive: true });
  onScroll();

  /* ---------- Мобільне меню ---------- */
  const burger = $(".nav-burger");
  const overlay = $("#overlay-menu");
  const setMenu = (open) => {
    burger.setAttribute("aria-expanded", String(open));
    burger.textContent = open ? "Закрити" : "Меню";
    if (open) { overlay.hidden = false; requestAnimationFrame(() => overlay.classList.add("is-open")); }
    else { overlay.classList.remove("is-open"); setTimeout(() => { if (!overlay.classList.contains("is-open")) overlay.hidden = true; }, 700); }
  };
  burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
  $$("a", overlay).forEach((a) => a.addEventListener("click", () => setMenu(false)));

  /* ---------- Плаваюче прев’ю й курсор ---------- */
  const preview = $("#float-preview");
  const previewImg = $("img", preview);
  const cursor = $("#cursor");
  let mx = innerWidth / 2, my = innerHeight / 2, px = mx, py = my;
  if (finePointer && !reduced) {
    addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
    const follow = () => {
      px += (mx - px) * 0.14; py += (my - py) * 0.14;
      preview.style.transform = `translate3d(${px + 30}px, ${py - 120}px, 0) rotate(${(mx - px) * 0.05}deg)`;
      cursor.style.translate = `${mx}px ${my}px`;
      requestAnimationFrame(follow);
    };
    follow();
    $$("[data-preview]").forEach((n) => {
      n.addEventListener("pointerenter", () => { previewImg.src = n.dataset.preview; preview.classList.add("is-visible"); });
      n.addEventListener("pointerleave", () => preview.classList.remove("is-visible"));
    });
    $$(".card").forEach((c) => {
      c.addEventListener("pointerenter", () => cursor.classList.add("is-visible"));
      c.addEventListener("pointerleave", () => cursor.classList.remove("is-visible"));
    });
  }

  /* ---------- Перегляд роботи ---------- */
  const viewer = $("#viewer");
  const vImg = $("#viewer-img");
  let current = 0;
  const show = (i) => {
    current = (i + ALL.length) % ALL.length;
    const w = ALL[current];
    vImg.classList.remove("swap"); void vImg.offsetWidth; vImg.classList.add("swap");
    vImg.src = w.image; vImg.alt = w.title;
    $("#viewer-count").textContent = pad(current + 1) + " / " + pad(ALL.length);
    $("#viewer-series").textContent = w.series || "";
    $("#viewer-title").textContent = w.title;
    $("#viewer-text").textContent = w.text || "";
    const meta = $("#viewer-meta");
    meta.textContent = "";
    const price = w.status === "sold" ? "Продано" : (w.price || "За запитом");
    [["Техніка", w.medium], ["Розмір", w.size], ["Рік", w.year], ["Ціна", price]].forEach(([k, v]) => {
      if (!v) return;
      const row = el("div"); row.append(el("span", null, k), el("span", null, v)); meta.append(row);
    });
    const enq = $("#viewer-enquire");
    enq.href = SITE.enquireLink || "#";
    enq.hidden = w.status === "sold";
  };
  $$(".card").forEach((c) => c.addEventListener("click", () => {
    show(+c.dataset.index);
    cursor.classList.remove("is-visible");
    viewer.showModal();
  }));
  $("#viewer-close").addEventListener("click", () => viewer.close());
  $("#viewer-prev").addEventListener("click", () => show(current - 1));
  $("#viewer-next").addEventListener("click", () => show(current + 1));
  viewer.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") show(current + 1);
    if (e.key === "ArrowLeft") show(current - 1);
  });
  let tx = null;
  viewer.addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; }, { passive: true });
  viewer.addEventListener("touchend", (e) => {
    if (tx == null) return;
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    tx = null;
  });

  /* ---------- Hero: картина, розкладена на блоки ---------- */
  const canvas = $("#hero-canvas");
  const ctx = canvas.getContext("2d");
  const heroImg = new Image();
  let W = 0, H = 0, cells = [], cellSize = 60, off = null, overlays = [], t0 = 0, heroVisible = true;

  const buildOverlays = (c) => {
    // 4 варіанти напівпрозорого градієнта — як блоки на його полотнах
    return [[0, 0, 0, 1], [0, 1, 0, 0], [0, 0, 1, 0], [1, 0, 0, 0]].map(([x0, y0, x1, y1]) => {
      const o = document.createElement("canvas");
      o.width = o.height = c;
      const g = o.getContext("2d");
      const gr = g.createLinearGradient(x0 * c, y0 * c, x1 * c, y1 * c);
      gr.addColorStop(0, "rgba(255,255,255,0.32)");
      gr.addColorStop(0.55, "rgba(255,255,255,0.04)");
      gr.addColorStop(1, "rgba(20,40,140,0.18)");
      g.fillStyle = gr; g.fillRect(0, 0, c, c);
      return o;
    });
  };

  const layout = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cellSize = Math.round(Math.max(38, Math.min(84, W / 18)));
    // картина «cover» на офскрін-канвасі
    off = document.createElement("canvas");
    off.width = W; off.height = H;
    const o = off.getContext("2d");
    const s = Math.max(W / heroImg.naturalWidth, H / heroImg.naturalHeight);
    const dw = heroImg.naturalWidth * s, dh = heroImg.naturalHeight * s;
    const fy = SITE.heroFocusY == null ? 0.5 : SITE.heroFocusY;
    o.imageSmoothingQuality = "high";
    o.drawImage(heroImg, (W - dw) / 2, (H - dh) * fy, dw, dh);
    overlays = buildOverlays(cellSize);
    cells = [];
    const cols = Math.ceil(W / cellSize), rows = Math.ceil(H / cellSize);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = c * cellSize, y = r * cellSize;
      const dist = Math.hypot(x - W * 0.6, y - H * 0.4) / Math.hypot(W, H);
      cells.push({ x, y, delay: dist * 1400 + Math.random() * 500, ov: (r * 7 + c * 3) % 4, a: 0.25 + ((r + c) % 3) * 0.18 });
    }
  };

  const ease = (p) => 1 - Math.pow(1 - p, 3);
  const draw = (now) => {
    const t = now - t0;
    ctx.fillStyle = "#070b22"; ctx.fillRect(0, 0, W, H);
    const rect = canvas.getBoundingClientRect();
    const lx = mx - rect.left, ly = my - rect.top;
    for (const c of cells) {
      const p = reduced ? 1 : Math.min(1, Math.max(0, (t - c.delay) / 700));
      if (p <= 0) continue;
      const e = ease(p);
      let ox = 0, oy = (1 - e) * 24, glow = 0;
      if (finePointer && !reduced) {
        const cx = c.x + cellSize / 2, cy = c.y + cellSize / 2;
        const d = Math.hypot(cx - lx, cy - ly);
        const f = Math.max(0, 1 - d / 240);
        if (f > 0) { ox += ((cx - lx) / (d || 1)) * f * 16; oy += ((cy - ly) / (d || 1)) * f * 16; glow = f; }
      }
      ctx.globalAlpha = e;
      ctx.drawImage(off, c.x, c.y, cellSize, cellSize, c.x + ox, c.y + oy, cellSize, cellSize);
      ctx.globalAlpha = e * (c.a + glow * 0.6);
      ctx.drawImage(overlays[c.ov], c.x + ox, c.y + oy);
    }
    ctx.globalAlpha = 1;
    if (heroVisible && !reduced) requestAnimationFrame(draw);
  };

  const startHero = () => {
    layout();
    t0 = performance.now();
    document.body.classList.add("is-loaded");
    requestAnimationFrame(draw);
  };
  heroImg.onload = startHero;
  heroImg.onerror = () => document.body.classList.add("is-loaded");
  heroImg.src = SITE.heroImage;

  new IntersectionObserver(([e]) => {
    const was = heroVisible;
    heroVisible = e.isIntersecting;
    if (heroVisible && !was && heroImg.complete && !reduced) requestAnimationFrame(draw);
  }).observe(canvas);

  let rt;
  addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => { if (heroImg.complete && heroImg.naturalWidth) { layout(); t0 = performance.now() - 5000; if (reduced) draw(performance.now()); } }, 150);
  });
})();
