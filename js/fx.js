/* ============================================================
   Ефекти інтерфейсу
   1) Блочний фон: між серіями фон перефарбовується квадратними
      градієнтними блоками — як його «шахова» техніка.
   2) Горизонтальна галерея: «Синя серія» закріплюється на екрані,
      гортаєш вниз — роботи пливуть вбік.
   3) Кінетичний текст: великі заголовки збираються з літер.
   4) Стіна майстерні: усі роботи на нескінченному полотні, яке можна тягнути.
   5) Курсор — маленька чорна діра.
   ============================================================ */
(function () {
  "use strict";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  // на сенсорних екранах — легкий режим: фон міняється звичайним плавним переходом кольору
  const lite = matchMedia("(hover: none), (pointer: coarse)").matches;
  if (lite) document.documentElement.classList.add("lite");

  // Зменшена копія роботи (assets/works/sm/, готується tools/resize.py) — для сітки, стіни й прев’ю
  window.smallImage = (src) => (src || "").replace(/assets\/works\/(?!sm\/)/, "assets/works/sm/");
  // якщо зменшеної копії немає (нову роботу додали без tools/resize.py) — беремо оригінал
  document.addEventListener("error", (e) => {
    const t = e.target;
    if (t.tagName === "IMG" && t.dataset.full && t.getAttribute("src") !== t.dataset.full) t.src = t.dataset.full;
  }, true);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (p) => 1 - Math.pow(1 - p, 3);

  /* =========================================================
     1. БЛОЧНИЙ ФОН
     ========================================================= */
  const bg = $("#bg-blocks");
  const bctx = bg && !lite && bg.getContext("2d");
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  let BW = 0, BH = 0, cs = 80, cols = 0, rows = 0, cur = [], from = [], target = null, start = 0, animating = false, lastScroll = scrollY, dirDown = true;

  const layoutBg = () => {
    BW = innerWidth; BH = innerHeight;
    bg.width = BW; bg.height = BH;
    cs = Math.max(56, Math.round(BW / 16));
    cols = Math.ceil(BW / cs); rows = Math.ceil(BH / cs);
    const c = target || [7, 11, 34];
    cur = Array.from({ length: cols * rows }, () => c.slice());
    paintFlat(c);
  };
  const paintFlat = (c) => { bctx.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; bctx.fillRect(0, 0, BW, BH); };
  const DUR = 900, SPREAD = 650;
  const tick = (now) => {
    const t = now - start;
    let done = true;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      // порядок хвилі: зверху вниз (або знизу вгору), з легким шаховим зсувом
      const order = (dirDown ? r : rows - 1 - r) / rows * 0.75 + c / cols * 0.25 + ((r + c) % 2) * 0.06;
      const p = clamp((t - order * SPREAD) / (DUR - SPREAD * 0.4), 0, 1);
      if (p < 1) done = false;
      const e = ease(p);
      const f = from[i], col = cur[i];
      for (let k = 0; k < 3; k++) col[k] = f[k] + (target[k] - f[k]) * e;
      const x = c * cs, y = r * cs;
      bctx.fillStyle = `rgb(${col[0] | 0},${col[1] | 0},${col[2] | 0})`;
      bctx.fillRect(x, y, cs + 1, cs + 1);
      const glow = Math.sin(p * Math.PI);
      if (glow > 0.01) {
        const vertical = (r + c) % 2 === 0;
        const g = vertical ? bctx.createLinearGradient(x, y, x, y + cs) : bctx.createLinearGradient(x, y, x + cs, y);
        g.addColorStop(0, `rgba(255,255,255,${0.22 * glow})`);
        g.addColorStop(0.6, "rgba(255,255,255,0)");
        g.addColorStop(1, `rgba(0,0,40,${0.12 * glow})`);
        bctx.fillStyle = g;
        bctx.fillRect(x, y, cs + 1, cs + 1);
      }
    }
    if (!done) requestAnimationFrame(tick);
    else { animating = false; paintFlat(target); }
  };
  if (bctx) {
    layoutBg();
    addEventListener("resize", layoutBg);
    addEventListener("scroll", () => { dirDown = scrollY >= lastScroll; lastScroll = scrollY; }, { passive: true });
    let first = true;
    addEventListener("site:theme", (e) => {
      const c = hex(e.detail.bg);
      if (target && c.join() === target.join()) return;
      target = c;
      if (first || reduced) { first = false; cur.forEach((x) => { x[0] = c[0]; x[1] = c[1]; x[2] = c[2]; }); paintFlat(c); return; }
      from = cur.map((x) => x.slice());
      start = performance.now();
      if (!animating) { animating = true; requestAnimationFrame(tick); }
    });
    document.documentElement.classList.add("bg-blocks-on");
  }

  /* =========================================================
     2. ГОРИЗОНТАЛЬНА ГАЛЕРЕЯ
     ========================================================= */
  let hs = [];
  const measureH = () => {
    hs = $$(".chapter--h").map((sec) => {
      const track = $(".h-track", sec);
      const on = innerWidth > 900;
      sec.classList.toggle("is-pinned", on);
      if (!on) { sec.style.height = ""; track.style.transform = ""; return null; }
      const dist = Math.max(0, track.scrollWidth - innerWidth);
      sec.style.height = innerHeight + dist + "px";
      return { sec, track, dist };
    }).filter(Boolean);
    updateH();
  };
  const updateH = () => {
    for (const h of hs) {
      const top = h.sec.getBoundingClientRect().top;
      const p = h.dist ? clamp(-top / h.dist, 0, 1) : 0;
      h.track.style.transform = `translate3d(${-p * h.dist}px,0,0)`;
      h.sec.style.setProperty("--h-progress", p.toFixed(4));
    }
  };
  addEventListener("scroll", updateH, { passive: true });
  addEventListener("resize", measureH);

  /* =========================================================
     3. КІНЕТИЧНИЙ ТЕКСТ
     ========================================================= */
  const KINETIC = ".chapter-title, .section-title, .show-title, .index-list .name";
  const kObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("k-in"); kObs.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -10% 0px" });
  const split = (el) => {
    if (el.dataset.split === el.textContent) return;
    const label = el.textContent.replace(/\s+/g, " ").trim();
    let i = 0;
    const nodes = Array.from(el.childNodes);
    el.textContent = "";
    nodes.forEach((n) => {
      if (n.nodeType !== 3) { el.append(n); return; }        // <br> тощо
      n.textContent.split(/(\s+)/).forEach((word) => {
        if (!word) return;
        if (/^\s+$/.test(word)) { el.append(" "); return; }
        const w = document.createElement("span");
        w.className = "k-word";
        for (const ch of word) {
          const s = document.createElement("span");
          s.className = "k-ch";
          s.style.setProperty("--i", i++);
          s.textContent = ch;
          w.append(s);
        }
        el.append(w);
      });
    });
    el.setAttribute("aria-label", label);
    $$(".k-word", el).forEach((w) => w.setAttribute("aria-hidden", "true"));
    el.dataset.split = el.textContent;
    el.classList.add("kinetic");
  };

  /* =========================================================
     4. СТІНА МАЙСТЕРНІ
     ========================================================= */
  const wall = $("#wall"), plane = $("#wall-plane");
  let tiles = [], built = false, Bw = 0, Bh = 0, offX = 0, offY = 0, vx = 0, vy = 0, wallRaf = 0;
  const buildWall = () => {
    const api = window.SiteAPI;
    if (!api) return;
    plane.textContent = "";
    tiles = [];
    const mobile = innerWidth < 700;
    const colW = mobile ? 150 : 250, gap = Math.round(colW * 0.22), ncol = 5;
    const stagger = [0, 0.45, 0.15, 0.6, 0.3];
    const heights = stagger.map((s) => s * colW);
    const base = api.works.map((w, i) => {
      const c = heights.indexOf(Math.min(...heights));
      const ar = w._ar || 1.3;
      const h = colW * ar;
      const pos = { i, x: c * (colW + gap) + gap / 2, y: heights[c] + gap / 2, w: colW, h };
      heights[c] += h + gap;
      return pos;
    });
    Bw = ncol * (colW + gap);
    Bh = Math.max(...heights) + gap;
    // 2×2 копії блоку — щоб при прокручуванні полотно було безшовним
    for (let cy = 0; cy < 2; cy++) for (let cx = 0; cx < 2; cx++) {
      base.forEach((b) => {
        const w = api.works[b.i];
        const el = document.createElement("button");
        el.type = "button";
        el.className = "wall-tile";
        el.style.width = b.w + "px";
        el.style.height = b.h + "px";
        el.setAttribute("aria-label", api.tr(w.title));
        el.tabIndex = cx === 0 && cy === 0 ? 0 : -1;
        const img = document.createElement("img");
        img.src = window.smallImage(w.image); img.dataset.full = w.image; img.alt = ""; img.decoding = "async";
        if (!w._ar) img.onload = () => { w._ar = img.naturalHeight / img.naturalWidth; scheduleRebuild(); };
        const cap = document.createElement("span");
        cap.className = "wall-cap";
        cap.textContent = api.tr(w.title);
        el.append(img, cap);
        el.dataset.index = b.i;
        plane.append(el);
        tiles.push({ el, x: b.x + cx * Bw, y: b.y + cy * Bh, w: b.w, h: b.h });
      });
    }
    built = true;
    placeTiles();
  };
  let rebuildT;
  const scheduleRebuild = () => { clearTimeout(rebuildT); rebuildT = setTimeout(() => { if (!wall.hidden) buildWall(); else built = false; }, 120); };
  const mod = (a, n) => ((a % n) + n) % n;
  const placeTiles = () => {
    const cx = innerWidth / 2, cy = innerHeight / 2;
    for (const t of tiles) {
      const x = mod(t.x + offX + t.w, Bw * 2) - t.w;
      const y = mod(t.y + offY + t.h, Bh * 2) - t.h;
      // легка «опуклість» полотна: ближче до центру — більше
      const dx = (x + t.w / 2 - cx) / innerWidth, dy = (y + t.h / 2 - cy) / innerHeight;
      const s = 1 - Math.min(0.12, (dx * dx + dy * dy) * 0.12);
      t.el.style.transform = `translate3d(${x}px,${y}px,0) scale(${s.toFixed(3)})`;
    }
  };
  const wallLoop = () => {
    wallRaf = requestAnimationFrame(wallLoop);
    if (!dragging) { offX += vx; offY += vy; vx *= 0.94; vy *= 0.94; }
    placeTiles();
  };
  let dragging = false, moved = 0, lx = 0, ly = 0;
  const openWall = () => {
    if (!built) buildWall();
    wall.hidden = false;
    document.body.classList.add("is-wall-open");
    requestAnimationFrame(() => wall.classList.add("is-open"));
    offX = -Bw * 0.25; offY = -Bh * 0.2;
    vx = reduced ? 0 : -6; vy = reduced ? 0 : -3;   // невеликий «поштовх» при відкритті
    cancelAnimationFrame(wallRaf); wallLoop();
    $("#wall-close").focus();
  };
  const closeWall = () => {
    wall.classList.remove("is-open");
    document.body.classList.remove("is-wall-open");
    setTimeout(() => { if (!wall.classList.contains("is-open")) { wall.hidden = true; cancelAnimationFrame(wallRaf); } }, 600);
    const b = $("#wall-open"); if (b) b.focus();
  };
  if (wall) {
    document.addEventListener("click", (e) => { if (e.target.closest("#wall-open")) openWall(); });
    $("#wall-close").addEventListener("click", closeWall);
    wall.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".wall-ui")) return;
      dragging = true; moved = 0; lx = e.clientX; ly = e.clientY; vx = vy = 0;
      wall.setPointerCapture(e.pointerId);
      wall.classList.add("is-dragging");
    });
    wall.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lx, dy = e.clientY - ly;
      lx = e.clientX; ly = e.clientY;
      offX += dx; offY += dy; vx = dx; vy = dy; moved += Math.abs(dx) + Math.abs(dy);
    });
    const end = (e) => {
      if (!dragging) return;
      dragging = false;
      wall.classList.remove("is-dragging");
      if (moved < 6) {
        const el = document.elementFromPoint(e.clientX, e.clientY);
        const tile = el && el.closest(".wall-tile");
        if (tile && window.SiteAPI) window.SiteAPI.openWork(+tile.dataset.index);
      }
    };
    wall.addEventListener("pointerup", end);
    wall.addEventListener("pointercancel", () => { dragging = false; wall.classList.remove("is-dragging"); });
    wall.addEventListener("wheel", (e) => { e.preventDefault(); offX -= e.deltaX; offY -= e.deltaY; }, { passive: false });
    wall.addEventListener("keydown", (e) => {
      const k = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key];
      if (k) { offX += k[0]; offY += k[1]; e.preventDefault(); }
      if (e.key === "Enter" && e.target.closest(".wall-tile") && window.SiteAPI) window.SiteAPI.openWork(+e.target.closest(".wall-tile").dataset.index);
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !wall.hidden && !document.querySelector("dialog[open]")) closeWall(); });
    addEventListener("resize", () => { if (built) scheduleRebuild(); });
  }

  /* =========================================================
     5. КУРСОР — ЧОРНА ДІРА
     ========================================================= */
  const cursor = $("#cursor"), cLabel = $("#cursor-label");
  if (cursor && fine && !reduced) {
    document.documentElement.classList.add("has-cursor");
    const P = { x: innerWidth / 2, y: innerHeight / 2 };
    let x = P.x, y = P.y, shown = false;
    addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      P.x = e.clientX; P.y = e.clientY;
      if (!shown) { shown = true; x = P.x; y = P.y; cursor.classList.add("is-visible"); }
    }, { passive: true });
    document.addEventListener("mouseleave", () => { shown = false; cursor.classList.remove("is-visible"); });
    const loop = () => {
      x += (P.x - x) * 0.35; y += (P.y - y) * 0.35;
      cursor.style.translate = `${x}px ${y}px`;
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener("pointerover", (e) => {
      const t = e.target;
      let state = "";
      if (t.closest(".wall")) state = t.closest(".wall-ui") ? "link" : "drag";
      else if (t.closest(".hero") && !t.closest("a,button")) state = "hero";
      else if (t.closest(".card")) state = "view";
      else if (t.closest("a,button,[role=button],label")) state = "link";
      cursor.dataset.state = state;
      const api = window.SiteAPI;
      if (api) cLabel.textContent = state === "drag" ? api.ui("drag") : api.ui("view");
    });
  }

  /* =========================================================
     Після кожного рендеру (перший показ і зміна мови)
     ========================================================= */
  addEventListener("site:rendered", (e) => {
    const instant = e.detail && e.detail.instant;
    $$(KINETIC).forEach((el) => {
      split(el);
      if (instant || reduced) el.classList.add("k-in"); else kObs.observe(el);
    });
    // зображення горизонтальної серії вантажимо одразу, щоб знати ширину доріжки
    $$(".chapter--h img").forEach((img) => {
      if (innerWidth > 900) img.loading = "eager";   // на телефоні лишаємо ліниве завантаження
      if (!img.complete) img.addEventListener("load", measureH, { once: true });
    });
    measureH();
    if (built) { built = false; if (!wall.hidden) buildWall(); }
    // підпис кнопки стіни й курсора
    const api = window.SiteAPI;
    if (api && cLabel) cLabel.textContent = api.ui("view");
  });
  addEventListener("load", measureH);
})();
