/* Віталій Свищ — логіка сайту */
(function () {
  "use strict";
  const SITE = window.SITE || {};
  const SERIES = window.SERIES || [];
  const EXHIBITIONS = window.EXHIBITIONS || [];
  const ABOUT = window.ABOUT || {};
  const UI = window.UI || {};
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

  /* ---------- Прокрутка без #якорів в адресі ----------
     Посилання меню гортають сторінку, але не змінюють URL,
     а оновлення сторінки завжди починає з першого екрана. */
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  scrollTo(0, 0);
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href").slice(1);
    const target = id && id !== "top" ? document.getElementById(id) : null;
    if (id && id !== "top" && !target) return;
    e.preventDefault();
    if (target) target.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    else scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  });

  /* ---------- Мова ---------- */
  const LANGS = ["uk", "en"];
  const store = {
    get() { try { return localStorage.getItem("lang"); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem("lang", v); } catch (e) {} },
  };
  const fromBrowser = () => (/^(uk|ru|be)/i.test(navigator.language || "") ? "uk" : "en");
  let lang = LANGS.includes(store.get()) ? store.get() : fromBrowser();

  const tr = (v) => (v && typeof v === "object" ? (v[lang] != null ? v[lang] : v.uk || "") : v || "");
  const ui = (k) => (UI[lang] && UI[lang][k]) || (UI.uk && UI.uk[k]) || "";
  const count = (n, key) => {
    const f = ui(key);
    if (lang !== "uk") return n + " " + (n === 1 ? f[0] : f[2]);
    const m10 = n % 10, m100 = n % 100;
    const w = m10 === 1 && m100 !== 11 ? f[0] : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? f[1] : f[2];
    return n + " " + w;
  };

  /* Усі роботи одним списком — для перегляду */
  const ALL = [];
  SERIES.forEach((s) => s.works.forEach((w) => ALL.push(Object.assign({ seriesTitle: s.title }, w))));

  /* ---------- Зірки ---------- */
  const addStars = (box, n) => {
    for (let i = 0; i < n; i++) {
      const s = el("i", "star");
      s.style.left = Math.random() * 100 + "%";
      s.style.top = Math.random() * 100 + "%";
      s.style.setProperty("--s", 6 + Math.random() * 16 + "px");
      s.style.setProperty("--d", 3 + Math.random() * 4 + "s");
      s.style.setProperty("--delay", -Math.random() * 6 + "s");
      box.append(s);
    }
  };
  $$("[data-stars]").forEach((box) => addStars(box, +box.dataset.stars || 12));

  /* ---------- Спостерігачі ---------- */
  const root = document.documentElement;
  const applyTheme = (t) => {
    if (!t) return;
    root.style.setProperty("--bg", t.bg);
    root.style.setProperty("--fg", t.fg);
    root.style.setProperty("--accent", t.accent);
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = t.bg;
    window.dispatchEvent(new CustomEvent("site:theme", { detail: t }));
  };
  const themeObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting && e.target.isConnected) applyTheme(JSON.parse(e.target.dataset.theme)); });
  }, { rootMargin: "-45% 0px -55% 0px" });

  const navLinks = $$(".nav-links a");
  const navObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting || !e.target.isConnected) return;
      const id = e.target.id.startsWith("series-") ? "works" : e.target.id;
      navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + id));
    });
  }, { rootMargin: "-45% 0px -55% 0px" });

  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); revealObs.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px 8% 0px" });   // відкриваємо трохи раніше, ніж картка зайде в кадр

  /* ---------- Рендер усього, що залежить від мови ---------- */
  let quoteWords = [];
  const render = (instant) => {
    root.lang = lang;
    document.title = ui("page_title");

    // статичні тексти
    $$("[data-i18n]").forEach((n) => (n.textContent = ui(n.dataset.i18n)));
    $$("[data-i18n-html]").forEach((n) => (n.innerHTML = ui(n.dataset.i18nHtml)));
    $$("[data-i18n-label]").forEach((n) => n.setAttribute("aria-label", ui(n.dataset.i18nLabel)));
    $$("[data-site]").forEach((n) => (n.textContent = tr(SITE[n.dataset.site])));
    $$(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    const burger = $(".nav-burger");
    burger.textContent = burger.getAttribute("aria-expanded") === "true" ? ui("close") : ui("menu");

    // ім'я на першому екрані
    const [first, ...rest] = tr(SITE.name).split(" ");
    const lines = $$("#hero-title .line > span");
    lines[0].textContent = first;
    lines[1].textContent = rest.join(" ");
    $("#hero-title").setAttribute("aria-label", tr(SITE.name));

    // біжучий рядок
    const marquee = $("#marquee");
    marquee.textContent = "";
    const chunk = [tr(SITE.manifesto), ...SERIES.map((s) => tr(s.title)), tr(SITE.city)].filter(Boolean).map((w) => w + " ✦").join(" ");
    for (let i = 0; i < 4; i++) marquee.append(el("span", null, chunk));

    // індекс серій
    $("#index-stats").textContent = [count(ALL.length, "work"), count(SERIES.length, "series"), count(EXHIBITIONS.length, "show")].join(" · ");
    $("#wall-open-label").textContent = ui("wall_open");
    const indexList = $("#index-list");
    indexList.textContent = "";
    SERIES.forEach((s, i) => {
      const li = el("li");
      const a = el("a");
      a.href = "#series-" + s.id;
      if (s.works[0]) a.dataset.preview = window.smallImage(s.works[0].image);
      a.append(el("span", "num", pad(i + 1)), el("span", "name", tr(s.title)), el("span", "count", count(s.works.length, "work")));
      li.append(a);
      indexList.append(li);
    });

    // серії
    const chapters = $("#chapters");
    chapters.textContent = "";
    let idx = 0;
    SERIES.forEach((s, i) => {
      const horizontal = s.layout === "horizontal";
      const sec = el("section", "chapter" + (horizontal ? " chapter--h" : ""));
      sec.id = "series-" + s.id;
      sec.dataset.theme = JSON.stringify(s.theme);
      if (s.stars) {
        const st = el("div", "stars");
        st.setAttribute("aria-hidden", "true");
        addStars(st, 18);
        sec.append(st);
      }
      const head = el("header", "chapter-head reveal");
      head.append(el("span", "chapter-num", pad(i + 1)), el("h2", "chapter-title", tr(s.title)));
      if (tr(s.kicker)) head.append(el("p", "chapter-kicker", tr(s.kicker)));
      if (tr(s.text)) head.append(el("p", "chapter-text", tr(s.text)));

      const grid = el("div", horizontal ? "h-cards" : "chapter-grid");
      const cols = horizontal ? [grid, grid] : [el("div", "chapter-col"), el("div", "chapter-col")];
      s.works.forEach((w, j) => {
        const card = el("button", "card");
        card.type = "button";
        card.dataset.index = idx++;
        card.setAttribute("aria-label", ui("open_work") + ": " + tr(w.title));
        const frame = el("div", "card-frame");
        const img = el("img");
        img.src = window.smallImage(w.image); img.dataset.full = w.image;
        img.alt = tr(w.title); img.loading = "lazy"; img.decoding = "async";
        frame.append(img);
        const cap = el("div", "card-cap");
        cap.append(el("b", null, tr(w.title)), el("span", null, [w.year, w.status === "sold" ? ui("sold") : ""].filter(Boolean).join(" · ")));
        card.append(frame, cap);
        cols[j % 2].append(card);
      });
      if (horizontal) {
        // закріплена секція: гортаєш вниз — роботи їдуть вбік (див. fx.js)
        const sticky = el("div", "h-sticky");
        const track = el("div", "h-track");
        track.append(head, grid);
        sticky.append(track);
        sec.append(sticky);
      } else {
        grid.append(cols[0]);
        if (cols[1].childNodes.length) grid.append(cols[1]);
        sec.append(head, grid);
      }
      chapters.append(sec);
      themeObs.observe(sec);
      navObs.observe(sec);
    });

    // виставки
    const showsList = $("#shows-list");
    showsList.textContent = "";
    EXHIBITIONS.forEach((x) => {
      const li = el("li", "show reveal");
      if (x.image) li.dataset.preview = window.smallImage(x.image);
      li.append(el("div", "show-date", tr(x.date)));
      const mid = el("div");
      mid.append(el("h3", "show-title", tr(x.title)));
      if (tr(x.type)) mid.append(el("p", "show-type", tr(x.type)));
      const place = el("div", "show-place");
      [x.venue, x.place, x.note].map(tr).filter(Boolean).forEach((t) => place.append(el("p", null, t)));
      li.append(mid, place);
      showsList.append(li);
    });

    // про
    const photo = $("#about-photo");
    if (SITE.portrait) { photo.src = SITE.portrait; photo.alt = tr(SITE.name); } else photo.parentNode.hidden = true;
    const quote = $("#about-quote");
    quote.textContent = "";
    const q = tr(ABOUT.quote);
    if (q) {
      const open = lang === "uk" ? "«" : "“", close = lang === "uk" ? "»" : "”";
      (open + q + close).split(/\s+/).forEach((w, i) => {
        if (i) quote.append(" ");
        quote.append(el("span", "w", w));
      });
    }
    quoteWords = $$(".w", quote);
    const aboutText = $("#about-text");
    aboutText.textContent = "";
    (ABOUT.paragraphs || []).forEach((p) => aboutText.append(el("p", "reveal", tr(p))));

    // контакти
    const C = SITE.contacts || {};
    $("#contact-big").href = SITE.enquireLink || C.instagram || "#";
    const links = $("#contact-links");
    links.textContent = "";
    [["Instagram " + (C.instagramHandle || ""), C.instagram], ["Telegram", C.telegram], [C.email, C.email && "mailto:" + C.email]]
      .forEach(([label, href]) => {
        if (!href) return;
        const li = el("li");
        const a = el("a", null, label.trim());
        a.href = href;
        if (!href.startsWith("mailto:")) { a.target = "_blank"; a.rel = "noopener"; }
        li.append(a);
        links.append(li);
      });
    $("#year").textContent = new Date().getFullYear();

    // поява: при перемиканні мови показуємо все одразу, без повторної анімації
    $$(".reveal, .card").forEach((n) => (instant ? n.classList.add("is-in") : revealObs.observe(n)));

    if (viewer.open) show(current);
    onScroll();
    window.dispatchEvent(new CustomEvent("site:rendered", { detail: { instant: !!instant } }));
  };

  /* ---------- Перемикач мови ---------- */
  $$(".lang button").forEach((b) => b.addEventListener("click", () => {
    if (b.dataset.lang === lang) return;
    lang = b.dataset.lang;
    store.set(lang);
    const y = scrollY;
    render(true);
    scrollTo(0, y);
  }));

  /* ---------- Скрол: прогрес + цитата, що проявляється ---------- */
  const bar = $("#progress-bar");
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    const quote = $("#about-quote");
    if (quoteWords.length) {
      const r = quote.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)));
      const on = reduced ? quoteWords.length : Math.round(p * quoteWords.length);
      quoteWords.forEach((w, i) => w.classList.toggle("on", i < on));
    }
  };
  addEventListener("scroll", () => requestAnimationFrame(onScroll), { passive: true });

  /* ---------- Мобільне меню ---------- */
  const burger = $(".nav-burger");
  const overlay = $("#overlay-menu");
  const setMenu = (open) => {
    burger.setAttribute("aria-expanded", String(open));
    burger.textContent = open ? ui("close") : ui("menu");
    if (open) { overlay.hidden = false; requestAnimationFrame(() => overlay.classList.add("is-open")); }
    else { overlay.classList.remove("is-open"); setTimeout(() => { if (!overlay.classList.contains("is-open")) overlay.hidden = true; }, 700); }
  };
  burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
  $$("a", overlay).forEach((a) => a.addEventListener("click", () => setMenu(false)));

  /* ---------- Плаваюче прев’ю й курсор (делегування подій) ---------- */
  const preview = $("#float-preview");
  const previewImg = $("img", preview);
  let mx = innerWidth / 2, my = innerHeight / 2, px = mx, py = my;
  if (finePointer && !reduced) {
    addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
    const follow = () => {
      px += (mx - px) * 0.14; py += (my - py) * 0.14;
      preview.style.transform = `translate3d(${px + 30}px, ${py - 120}px, 0) rotate(${(mx - px) * 0.05}deg)`;
      requestAnimationFrame(follow);
    };
    follow();
    document.addEventListener("pointerover", (e) => {
      const pv = e.target.closest("[data-preview]");
      if (pv) { previewImg.src = pv.dataset.preview; preview.classList.add("is-visible"); }
      else preview.classList.remove("is-visible");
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
    vImg.src = w.image; vImg.alt = tr(w.title);
    $("#viewer-count").textContent = pad(current + 1) + " / " + pad(ALL.length);
    $("#viewer-series").textContent = tr(w.seriesTitle);
    $("#viewer-title").textContent = tr(w.title);
    $("#viewer-text").textContent = tr(w.text);
    const meta = $("#viewer-meta");
    meta.textContent = "";
    const price = w.status === "sold" ? ui("sold_cap") : (tr(w.price) || ui("on_request"));
    [["medium", tr(w.medium)], ["size", tr(w.size)], ["year", w.year], ["price", price]].forEach(([k, v]) => {
      if (!v) return;
      const row = el("div");
      row.append(el("span", null, ui(k)), el("span", null, v));
      meta.append(row);
    });
    const enq = $("#viewer-enquire");
    enq.href = SITE.enquireLink || "#";
    enq.hidden = w.status === "sold";
  };
  document.addEventListener("click", (e) => {
    const c = e.target.closest(".card");
    if (!c) return;
    openWork(+c.dataset.index);
  });
  function openWork(i) {
    show(i);
    if (!viewer.open) viewer.showModal();
  }
  // API для fx.js (стіна майстерні)
  window.SiteAPI = { works: ALL, tr: (v) => tr(v), ui: (k) => ui(k), openWork };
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

  /* ---------- Перший рендер ---------- */
  $$("[data-theme]").forEach((s) => themeObs.observe(s));
  ["works", "exhibitions", "about", "contact"].forEach((id) => { const s = document.getElementById(id); if (s) navObs.observe(s); });
  render(false);

  /* ---------- Hero: картина, розкладена на блоки ----------
     Основна версія — WebGL з чорною дірою (gl.js). Ця 2D-версія — запасна,
     якщо WebGL недоступний. */
  if (window.__heroGL) return;
  const canvas = $("#hero-canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const heroImg = new Image();
  let W = 0, H = 0, cells = [], cellSize = 60, off = null, overlays = [], t0 = 0, heroVisible = true;

  const buildOverlays = (c) => [[0, 0, 0, 1], [0, 1, 0, 0], [0, 0, 1, 0], [1, 0, 0, 0]].map(([x0, y0, x1, y1]) => {
    // 4 варіанти напівпрозорого градієнта — як блоки на його полотнах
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

  const layout = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cellSize = Math.round(Math.max(38, Math.min(84, W / 18)));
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

  heroImg.onload = () => {
    layout();
    t0 = performance.now();
    document.body.classList.add("is-loaded");
    requestAnimationFrame(draw);
  };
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
    rt = setTimeout(() => {
      if (!heroImg.complete || !heroImg.naturalWidth) return;
      layout();
      t0 = performance.now() - 5000;
      if (reduced) draw(performance.now());
    }, 150);
  });
})();
