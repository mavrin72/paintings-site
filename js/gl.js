/* ============================================================
   WebGL-ефекти
   1) Перший екран: картина, розкладена на градієнтні блоки,
      і курсор — чорна діра, що гравітаційно викривлює полотно.
   2) Шар картин: кожна робота малюється в WebGL поверх свого <img>:
      — «покрив», що піднімається, коли робота з’являється;
      — брижі й лінза чорної діри під курсором;
      — вигин і кольорове зміщення від швидкості прокрутки.
   Якщо WebGL недоступний, сайт показує звичайні <img> (і 2D-версію першого екрана).
   ============================================================ */
(function () {
  "use strict";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  const SITE = window.SITE || {};
  // Сенсорні екрани (телефон, планшет): прокрутка йде окремим потоком, і WebGL-картини
  // відставали б від сторінки. Там лишаємо тільки перший екран, у легшій якості.
  const lite = matchMedia("(hover: none), (pointer: coarse)").matches;
  const DPR = Math.min(window.devicePixelRatio || 1, lite ? 1 : 1.5);

  /* ---------- Вказівник (спільний для всіх ефектів) ---------- */
  const P = { x: innerWidth / 2, y: innerHeight / 2, sx: innerWidth / 2, sy: innerHeight / 2, moved: false, touchAt: 0 };
  addEventListener("pointermove", (e) => {
    P.x = e.clientX; P.y = e.clientY;
    if (e.pointerType === "mouse") P.moved = true; else P.touchAt = performance.now();
  }, { passive: true });
  addEventListener("pointerdown", (e) => { P.x = e.clientX; P.y = e.clientY; if (e.pointerType !== "mouse") P.touchAt = performance.now(); }, { passive: true });
  window.__pointer = P;

  /* ---------- Утиліти ---------- */
  function program(gl, vs, fs) {
    const sh = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name; u[name] = gl.getUniformLocation(p, name); }
    return { p, u };
  }
  function texture(gl, img) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
  const loadImage = (src) => new Promise((res, rej) => {
    const i = new Image();
    i.decoding = "async";
    i.onload = () => res(i); i.onerror = rej;
    i.src = src;
  });
  const NOISE = `
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p){
      vec2 i = floor(p), f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
    }`;

  /* =========================================================
     1. ПЕРШИЙ ЕКРАН
     ========================================================= */
  const heroCanvas = document.getElementById("hero-canvas");
  let hgl = null;
  try { hgl = heroCanvas && heroCanvas.getContext("webgl", { antialias: false, alpha: false }); } catch (e) { hgl = null; }
  if (hgl) {
    try { initHero(hgl); window.__heroGL = true; } catch (e) { console.warn("hero gl", e); }
  }

  function initHero(gl) {
    const VS = `attribute vec2 a; varying vec2 vUv;
      void main(){ vUv = vec2(a.x * 0.5 + 0.5, 0.5 - a.y * 0.5); gl_Position = vec4(a, 0.0, 1.0); }`;
    const FS = `precision highp float;
      uniform sampler2D uTex; uniform vec2 uRes; uniform vec2 uImg; uniform float uFocusY;
      uniform float uTime; uniform vec2 uMouse; uniform float uLens; uniform float uCell;
      varying vec2 vUv;
      ${NOISE}
      vec2 coverUv(vec2 px){
        float s = max(uRes.x / uImg.x, uRes.y / uImg.y);
        vec2 size = uImg * s;
        vec2 off = (uRes - size) * vec2(0.5, uFocusY);
        return (px - off) / size;
      }
      void main(){
        vec2 px = vUv * uRes;
        // гравітаційна лінза: точка-джерело β = θ − θE²/θ
        vec2 d = px - uMouse; float r = length(d);
        float re = uLens * min(86.0, uRes.x * 0.11);
        vec2 src = px;
        if (re > 0.5) {
          float k = (re * re) / max(r * r, 1.0) * exp(-r / (re * 5.0));
          src = px - d * k;
        }
        // мозаїка: кожен блок проявляється хвилею
        vec2 cell = floor(px / uCell);
        vec2 cuv = fract(px / uCell);
        float h = hash(cell);
        vec2 cc = (cell + 0.5) * uCell;
        float dist = length(cc - uRes * vec2(0.6, 0.4)) / length(uRes);
        float p = clamp((uTime - (dist * 1.4 + h * 0.5)) / 0.7, 0.0, 1.0);
        float e = 1.0 - pow(1.0 - p, 3.0);
        src.y -= (1.0 - e) * 24.0;
        vec3 col = texture2D(uTex, clamp(coverUv(src), 0.001, 0.999)).rgb;
        // градієнтний блок, як у його техніці
        float v = floor(hash(cell + 7.0) * 4.0);
        float g = v < 1.0 ? cuv.y : v < 2.0 ? 1.0 - cuv.y : v < 3.0 ? cuv.x : 1.0 - cuv.x;
        float a = 0.25 + mod(cell.x + cell.y, 3.0) * 0.18;
        float oa = g < 0.55 ? mix(0.32, 0.04, g / 0.55) : mix(0.04, 0.18, (g - 0.55) / 0.45);
        vec3 oc = g < 0.55 ? vec3(1.0) : vec3(0.08, 0.16, 0.55);
        col = mix(col, oc, oa * a);
        // горизонт подій і фотонне кільце
        if (re > 0.5) {
          float rh = re * 0.6;
          float ring = exp(-pow((r - rh * 1.1) / (re * 0.07), 2.0));
          float halo = exp(-pow((r - rh * 1.1) / (re * 0.35), 2.0)) * 0.25;
          col += vec3(0.72, 0.82, 1.0) * (ring * 0.95 + halo);
          col = mix(col, vec3(0.0), smoothstep(rh + 1.5, rh - 1.5, r));
        }
        col = mix(vec3(7.0, 11.0, 34.0) / 255.0, col, e);
        gl_FragColor = vec4(col, 1.0);
      }`;
    const { p, u } = program(gl, VS, FS);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(p, "a");

    let tex = null, img = null, t0 = 0, W = 0, H = 0, visible = true, running = false, lens = 0;
    const mouse = { x: 0, y: 0 };

    const resize = () => {
      const r = heroCanvas.getBoundingClientRect();
      W = Math.round(r.width); H = Math.round(r.height);
      heroCanvas.width = Math.round(W * DPR); heroCanvas.height = Math.round(H * DPR);
      gl.viewport(0, 0, heroCanvas.width, heroCanvas.height);
    };
    let lastDraw = 0;
    const frame = (now) => {
      running = false;
      if (!tex) return;
      // на телефоні — 30 кадрів/с: дрейф чорної діри повільний, різниці не видно, а батарея дякує
      if (lite && now - lastDraw < 32 && t0 && now - t0 > 2500) { schedule(); return; }
      lastDraw = now;
      const t = reduced ? 99 : (now - t0) / 1000;
      const rect = heroCanvas.getBoundingClientRect();
      // iPhone змінює висоту екрана після завантаження (панель адреси) — підлаштовуємо буфер,
      // інакше картину розтягує
      if (Math.round(rect.width) !== W || Math.round(rect.height) !== H) resize();
      // куди дивиться лінза: курсор миші, дотик або повільний дрейф
      const touching = now - P.touchAt < 2200;
      let tx, ty, target;
      if (fine && P.moved) { tx = P.x - rect.left; ty = P.y - rect.top; target = 1; }
      else if (touching) { tx = P.x - rect.left; ty = P.y - rect.top; target = 0.9; }
      else {
        const s = now / 1000;
        tx = W * (0.56 + 0.2 * Math.sin(s * 0.23)); ty = H * (0.36 + 0.14 * Math.sin(s * 0.31 + 1));
        target = 0.75;
      }
      if (t < 1.4) target = 0;
      mouse.x += (tx - mouse.x) * 0.16; mouse.y += (ty - mouse.y) * 0.16;
      lens += (target - lens) * 0.06;
      gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(u.uTex, 0);
      gl.uniform2f(u.uRes, W, H);
      gl.uniform2f(u.uImg, img.naturalWidth, img.naturalHeight);
      gl.uniform1f(u.uFocusY, SITE.heroFocusY == null ? 0.5 : SITE.heroFocusY);
      gl.uniform1f(u.uTime, t);
      gl.uniform2f(u.uMouse, mouse.x, mouse.y);
      gl.uniform1f(u.uLens, reduced ? 0 : lens);
      gl.uniform1f(u.uCell, Math.round(Math.max(38, Math.min(84, W / 18))));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (visible && !reduced) schedule();
    };
    const schedule = () => { if (!running) { running = true; requestAnimationFrame(frame); } };

    resize();
    mouse.x = W * 0.6; mouse.y = H * 0.4;
    // на телефоні — зменшена копія (1200 px): швидше і менше пам’яті
    const heroSrc = lite && window.smallImage ? window.smallImage(SITE.heroImage) : SITE.heroImage;
    loadImage(heroSrc).catch(() => loadImage(SITE.heroImage)).then((i) => {
      img = i; tex = texture(gl, i); t0 = performance.now();
      document.body.classList.add("is-loaded");
      schedule();
    }).catch(() => document.body.classList.add("is-loaded"));

    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) schedule(); }).observe(heroCanvas);
    if (window.ResizeObserver) new ResizeObserver(() => { resize(); schedule(); }).observe(heroCanvas);
    let rt;
    addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { resize(); schedule(); }, 120); });
  }

  /* =========================================================
     2. ШАР КАРТИН
     ========================================================= */
  const layer = document.getElementById("gl-layer");
  let gl = null;
  if (layer && !reduced && !lite) {
    try { gl = layer.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true }); } catch (e) { gl = null; }
  }
  if (!gl) return;

  const VS = `attribute vec2 aPos;
    uniform vec4 uRect; uniform vec2 uRes; uniform float uVel;
    varying vec2 vUv;
    void main(){
      vUv = aPos;
      vec2 px = uRect.xy + aPos * uRect.zw;
      px.y += sin(aPos.x * 3.14159) * uVel;          // вигин від швидкості прокрутки
      gl_Position = vec4(px.x / uRes.x * 2.0 - 1.0, 1.0 - px.y / uRes.y * 2.0, 0.0, 1.0);
    }`;
  const FS = `precision highp float;
    uniform sampler2D uTex; uniform vec4 uRect; uniform vec2 uMouse;
    uniform float uLens, uReveal, uHover, uTime, uVel; uniform vec3 uVeil;
    varying vec2 vUv;
    ${NOISE}
    void main(){
      vec2 px = uRect.xy + vUv * uRect.zw;
      // лінза чорної діри під курсором
      vec2 d = px - uMouse; float r = length(d);
      float re = uLens * 46.0;
      if (re > 0.5) px -= d * (re * re) / max(r * r, 1.0) * exp(-r / (re * 4.0));
      vec2 uv = (px - uRect.xy) / uRect.zw;
      // брижі від курсора при наведенні
      vec2 m = (uMouse - uRect.xy) / uRect.zw;
      vec2 dm = (uv - m) * vec2(uRect.z / uRect.w, 1.0);
      float dl = length(dm) + 1e-4;
      uv += (dm / dl) * sin(dl * 34.0 - uTime * 5.0) * 0.005 * uHover * exp(-dl * 2.2);
      uv = (uv - 0.5) * (1.0 - 0.035 * uHover) + 0.5;
      // кольорове зміщення від швидкості
      float sh = clamp(uVel, -60.0, 60.0) * 0.0007;
      vec3 col;
      col.r = texture2D(uTex, clamp(uv + vec2(0.0, sh), 0.0, 1.0)).r;
      col.g = texture2D(uTex, clamp(uv, 0.0, 1.0)).g;
      col.b = texture2D(uTex, clamp(uv - vec2(0.0, sh), 0.0, 1.0)).b;
      // «покрив»: прозора тканина піднімається знизу вгору
      float n = noise(vec2(vUv.x * 3.0 + uTime * 0.25, uTime * 0.2));
      float c = 1.05 - uReveal * 1.35 + (n - 0.5) * 0.22 + sin(vUv.x * 9.0 + uTime * 1.4) * 0.025;
      float cover = 1.0 - smoothstep(c - 0.16, c, 1.0 - vUv.y);
      float folds = 0.5 + 0.5 * sin(vUv.x * 46.0 + n * 6.0 + vUv.y * 4.0);
      vec3 veil = mix(col, uVeil, 0.7 + 0.2 * folds);
      float hem = exp(-pow(((1.0 - vUv.y) - (c - 0.08)) / 0.03, 2.0)) * cover;
      col = mix(col, veil + hem * 0.15, cover);
      gl_FragColor = vec4(col, 1.0);
    }`;
  let prog;
  try { prog = program(gl, VS, FS); } catch (e) { console.warn("gallery gl", e); return; }
  document.documentElement.classList.add("gl-on");

  // сітка 24×24 — щоб площина могла вигинатися
  const SEG = 24, verts = [], idx = [];
  for (let y = 0; y <= SEG; y++) for (let x = 0; x <= SEG; x++) verts.push(x / SEG, y / SEG);
  for (let y = 0; y < SEG; y++) for (let x = 0; x < SEG; x++) {
    const i = y * (SEG + 1) + x;
    idx.push(i, i + 1, i + SEG + 1, i + 1, i + SEG + 2, i + SEG + 1);
  }
  const vb = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
  const ib = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog.p, "aPos");

  const texCache = new Map();      // src → Promise<texture>
  const revealed = new Set();      // роботи, що вже «відкрилися» (не повторюємо після зміни мови)
  let items = [];

  const getTex = (src) => {
    if (!texCache.has(src)) texCache.set(src, loadImage(src).then((i) => texture(gl, i)));
    return texCache.get(src);
  };
  const scan = () => {
    items = Array.from(document.querySelectorAll(".card img")).map((img) => {
      const card = img.closest(".card");
      const src = img.getAttribute("src");
      const it = { img, card, src, tex: null, reveal: revealed.has(src) ? 1 : 0, revealing: false, hover: 0 };
      getTex(src).then((t) => { it.tex = t; card.classList.add("gl-ready"); }).catch(() => {});
      return it;
    });
  };
  addEventListener("site:rendered", scan);
  if (document.querySelector(".card img")) scan();

  let W = 0, H = 0, vel = 0, lastY = scrollY, lens = 0;
  const veil = [0.93, 0.95, 1.0];
  const resize = () => {
    W = innerWidth; H = innerHeight;
    layer.width = Math.round(W * DPR); layer.height = Math.round(H * DPR);
    layer.style.width = W + "px"; layer.style.height = H + "px";
    gl.viewport(0, 0, layer.width, layer.height);
  };
  resize();
  addEventListener("resize", resize);

  const t0 = performance.now();
  const frame = (now) => {
    requestAnimationFrame(frame);
    if (document.hidden) return;
    if (innerWidth !== W || innerHeight !== H) resize();
    const t = (now - t0) / 1000;
    const dy = scrollY - lastY; lastY = scrollY;
    vel += (Math.max(-90, Math.min(90, dy)) - vel) * 0.12;
    P.sx += (P.x - P.sx) * 0.25; P.sy += (P.y - P.sy) * 0.25;
    const viewerOpen = document.querySelector("dialog[open]") || document.body.classList.contains("is-wall-open");
    lens += ((fine && P.moved && !viewerOpen ? 1 : 0) - lens) * 0.1;

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(prog.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(prog.u.uRes, W, H);
    gl.uniform1f(prog.u.uTime, t);
    gl.uniform1f(prog.u.uVel, vel * 0.55);
    gl.uniform2f(prog.u.uMouse, P.sx, P.sy);
    gl.uniform1f(prog.u.uLens, lens);
    gl.uniform3f(prog.u.uVeil, veil[0], veil[1], veil[2]);
    gl.uniform1i(prog.u.uTex, 0);
    gl.activeTexture(gl.TEXTURE0);

    for (const it of items) {
      if (!it.tex || !it.img.isConnected) continue;
      const r = it.img.getBoundingClientRect();
      if (r.width < 2 || r.bottom < -120 || r.top > H + 120 || r.right < -120 || r.left > W + 120) continue;
      // поява: «покрив» піднімається, коли робота заходить у кадр
      if (!it.revealing && it.reveal < 1 && r.top < H * 0.9) it.revealing = true;
      if (it.revealing && it.reveal < 1) {
        it.reveal = Math.min(1, it.reveal + 1 / 80);
        if (it.reveal >= 1) revealed.add(it.src);
      }
      const inside = fine && P.moved && P.x >= r.left && P.x <= r.right && P.y >= r.top && P.y <= r.bottom;
      it.hover += ((inside ? 1 : 0) - it.hover) * 0.08;
      const e = 1 - Math.pow(1 - it.reveal, 3);
      gl.bindTexture(gl.TEXTURE_2D, it.tex);
      gl.uniform4f(prog.u.uRect, r.left, r.top, r.width, r.height);
      gl.uniform1f(prog.u.uReveal, e);
      gl.uniform1f(prog.u.uHover, it.hover);
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
    }
  };
  requestAnimationFrame(frame);
})();
