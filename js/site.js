/* Спільна логіка: меню, контакти, головна, виставки, галерея. */
(function () {
  const SITE = window.SITE || {};
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  /* ---------- Меню ---------- */
  const toggle = $(".menu-toggle");
  if (toggle) {
    const setOpen = (open) => {
      document.body.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    };
    toggle.addEventListener("click", () => setOpen(!document.body.classList.contains("menu-open")));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".menu")) setOpen(false);
    });
  }
  const page = document.body.dataset.page;
  document.querySelectorAll(".menu nav a").forEach((a) => {
    if (a.dataset.page === page) a.setAttribute("aria-current", "page");
  });
  document.querySelectorAll("[data-brand]").forEach((b) => (b.textContent = SITE.name || b.textContent));

  /* ---------- Головна ---------- */
  const homeImg = $("#home-image");
  if (homeImg && SITE.homeImage) homeImg.src = SITE.homeImage;
  const homeCap = $("#home-caption");
  if (homeCap) homeCap.textContent = SITE.homeCaption || "";

  /* ---------- Контакти ---------- */
  const list = $("#contact-list");
  if (list) {
    const c = SITE.contacts || {};
    const items = [
      ["Instagram", c.instagram],
      ["Telegram", c.telegram],
      ["WhatsApp", c.whatsapp],
      [c.email, c.email && "mailto:" + c.email, true],
    ];
    const toast = $("#toast");
    items.forEach(([label, href, isEmail]) => {
      if (!href) return;
      const li = el("li");
      const a = el("a", null, label);
      a.href = href;
      if (!isEmail) { a.target = "_blank"; a.rel = "noopener"; }
      else {
        a.addEventListener("click", (e) => {
          if (!navigator.clipboard) return;
          e.preventDefault();
          navigator.clipboard.writeText(c.email).then(() => {
            toast.classList.add("is-visible");
            setTimeout(() => toast.classList.remove("is-visible"), 1600);
          }, () => (location.href = href));
        });
      }
      li.append(a);
      list.append(li);
    });
  }

  /* ---------- Виставки ---------- */
  const shows = $("#shows");
  if (shows) {
    (window.EXHIBITIONS || []).forEach((x) => {
      const li = el("li", "show");
      li.append(el("div", "show-date", x.date));
      const mid = el("div");
      mid.append(el("h2", "show-title", x.title));
      if (x.type) mid.append(el("p", "show-type", x.type));
      const place = el("div", "show-place");
      [x.venue, x.address, x.note].filter(Boolean).forEach((t) => place.append(el("p", null, t)));
      li.append(mid, place);
      shows.append(li);
    });
  }

  /* ---------- Галерея робіт ---------- */
  const track = $("#works-track");
  if (!track) return;

  const works = window.WORKS || [];
  const pad = (n) => String(n).padStart(2, "0");
  const total = works.length;
  const lightbox = $("#lightbox");
  const lbImg = $("#lightbox-img");
  const lbCap = $("#lightbox-cap");

  works.forEach((w, i) => {
    const art = el("article", "work");
    art.id = "work-" + (i + 1);
    art.setAttribute("aria-label", w.title);

    const visual = el("div", "work-visual");
    const zoom = el("button", "work-zoom");
    zoom.type = "button";
    zoom.setAttribute("aria-label", "Відкрити «" + w.title + "» на весь екран");
    const img = el("img");
    img.src = w.image;
    img.alt = w.title + (w.medium ? ", " + w.medium : "");
    img.loading = i < 2 ? "eager" : "lazy";
    img.decoding = "async";
    zoom.append(img);
    zoom.addEventListener("click", () => {
      lbImg.src = w.image; lbImg.alt = img.alt;
      lbCap.textContent = [w.title, w.size, w.medium, w.year].filter(Boolean).join(" · ");
      lightbox.showModal();
    });
    visual.append(zoom);

    const copy = el("div", "work-copy");
    copy.append(el("p", "work-num", pad(i + 1) + " / " + pad(total)));
    copy.append(el(i === 0 ? "h1" : "h2", null, w.title));
    if (w.series) copy.append(el("p", "work-series", w.series));
    if (w.text) copy.append(el("p", "work-text", w.text));

    if (w.status === "sold") copy.append(el("p", "work-price is-sold", "Продано"));
    else if (w.price) copy.append(el("p", "work-price", w.price));
    else if (w.status === "available") copy.append(el("p", "work-price", "Ціна за запитом"));

    const meta = el("div", "work-meta");
    [w.size, w.medium, w.year].filter(Boolean).forEach((t) => meta.append(el("p", null, t)));
    if (meta.childNodes.length) copy.append(meta);

    if (w.status !== "sold" && SITE.enquireLink) {
      const a = el("a", "work-enquire", "ЗАПИТАТИ");
      a.href = SITE.enquireLink; a.target = "_blank"; a.rel = "noopener";
      copy.append(a);
    }

    art.append(visual, copy);
    track.append(art);
  });

  $("#lightbox-close").addEventListener("click", () => lightbox.close());
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox || e.target.tagName === "FIGURE") lightbox.close(); });

  // Стрілки та лічильник (десктоп)
  const prev = $("#works-prev"), next = $("#works-next"), counter = $("#works-counter");
  const current = () => Math.round(track.scrollLeft / track.clientWidth);
  const go = (i) => track.scrollTo({ left: Math.max(0, Math.min(total - 1, i)) * track.clientWidth });
  const update = () => {
    const i = current();
    counter.textContent = pad(i + 1) + " / " + pad(total);
    prev.disabled = i <= 0;
    next.disabled = i >= total - 1;
  };
  prev.addEventListener("click", () => go(current() - 1));
  next.addEventListener("click", () => go(current() + 1));
  track.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
  window.addEventListener("resize", update);
  document.addEventListener("keydown", (e) => {
    if (lightbox.open || window.innerWidth <= 900) return;
    if (e.key === "ArrowRight") go(current() + 1);
    if (e.key === "ArrowLeft") go(current() - 1);
  });
  // Вертикальне колесо миші гортає слайди по горизонталі
  track.addEventListener("wheel", (e) => {
    if (window.innerWidth <= 900 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault();
    if (track._wheelLock) return;
    track._wheelLock = true;
    go(current() + (e.deltaY > 0 ? 1 : -1));
    setTimeout(() => (track._wheelLock = false), 650);
  }, { passive: false });
  update();
})();
