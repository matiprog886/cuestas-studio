/* ============================================================
   Cuestas Studio — interactions
   ============================================================ */
(function () {
  "use strict";

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* nav scroll state ----------------------------------------- */
  const nav = document.querySelector(".nav");
  const onNav = (y) => {
    if (!nav) return;
    nav.classList.toggle("scrolled", y > 24);
  };

  /* mobile menu ---------------------------------------------- */
  const navToggle = document.querySelector(".nav-toggle");
  const navPanel = document.querySelector(".nav-panel");
  if (nav && navToggle) {
    const setMenu = (open) => {
      nav.classList.toggle("open", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    };
    navToggle.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
    if (navPanel) navPanel.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  }

  /* reveal on scroll ----------------------------------------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      /* un bloque más alto que la pantalla nunca llega al 12 % visible: alcanza con que ocupe una franja */
      if (e.isIntersecting && (e.intersectionRatio >= 0.12 || e.intersectionRect.height >= window.innerHeight * 0.12)) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    });
  }, { threshold: [0, 0.01, 0.02, 0.03, 0.04, 0.06, 0.08, 0.1, 0.12], rootMargin: "0px 0px -8% 0px" });

  document
    .querySelectorAll(".reveal, .reveal-lines, .reveal-media, .reveal-fade, .step, .card")
    .forEach((el) => io.observe(el));

  /* the hero copy never waits for scroll: on short screens its lower half sits
     inside the observer's bottom margin and would stay hidden */
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.querySelectorAll(".hero-copy .reveal, .hero-copy .reveal-lines")
      .forEach((el) => el.classList.add("in"));
  }));

  /* stagger helper: any .stagger > * gets incremental delay --- */
  document.querySelectorAll(".stagger").forEach((group) => {
    [...group.children].forEach((child, i) => {
      child.style.setProperty("--d", i * 70 + "ms");
    });
  });

  /* cursor glow follows pointer in hero ---------------------- */
  const glow = document.querySelector(".cursor-glow");
  const hero = document.querySelector(".hero");
  if (glow && hero && !reduced) {
    hero.addEventListener("pointermove", (e) => {
      glow.style.left = e.clientX + "px";
      glow.style.top = e.clientY + "px";
      glow.style.opacity = "1";
    });
    hero.addEventListener("pointerleave", () => { glow.style.opacity = "0.35"; });
  }

  /* glow-hover cards: track pointer for spotlight ------------ */
  document.querySelectorAll(".glow-hover").forEach((card) => {
    /* solo con movimiento real del mouse: al deslizar, las tarjetas pasan bajo el
       puntero quieto y la luz se prendia y apagaba como un destello */
    let px = null, py = null;
    card.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const moved = px !== null && (e.clientX !== px || e.clientY !== py);
      px = e.clientX; py = e.clientY;
      if (!moved) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", px - r.left + "px");
      card.style.setProperty("--my", py - r.top + "px");
      card.classList.add("lit");
    });
    card.addEventListener("pointerleave", () => { px = py = null; card.classList.remove("lit"); });
  });

  /* comparison toggle ---------------------------------------- */
  const toggle = document.querySelector(".compare-toggle");
  if (toggle) {
    const buttons = [...toggle.querySelectorAll("button")];
    const thumb = toggle.querySelector(".thumb");
    const frame = document.querySelector(".preview-body");
    const listBad = document.querySelector("[data-list='comun']");
    const listGood = document.querySelector("[data-list='pro']");
    const url = document.querySelector(".preview-bar .url");

    const moveThumb = (btn) => {
      thumb.style.left = btn.offsetLeft + "px";
      thumb.style.width = btn.offsetWidth + "px";
    };
    const setState = (mode) => {
      buttons.forEach((b) => b.classList.toggle("active", b.dataset.mode === mode));
      const active = buttons.find((b) => b.dataset.mode === mode);
      moveThumb(active);
      const pro = mode === "pro";
      frame.classList.toggle("pro", pro);
      if (listBad) listBad.hidden = pro;
      if (listGood) listGood.hidden = !pro;
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === mode)));
      if (url) url.textContent = (pro ? SITES : OLD)[scene];
      if (pro) frame.querySelectorAll("img").forEach((i) => { i.loading = "eager"; });
      if (pro) seen.add(scene);
      const next = pro && tabs.find((t) => !seen.has(t.dataset.pv));
      tabs.forEach((t) => t.classList.toggle("sigue", t === next));
    };
    const SITES = { resto: "www.turestaurante.uy", mendez: "www.tuestudio.uy", lumina: "www.tuclinica.uy", terra: "www.tuinmobiliaria.uy" };
    const OLD = { resto: "www.fuego-2009.com.uy/index.html", mendez: "www.mendezasoc-2009.com.uy/home.htm", lumina: "www.lumina-2009.com.uy/index.php", terra: "www.terra-2009.com.uy/default.asp" };
    const tabs = [...frame.querySelectorAll(".pv-tabs button")];
    const link = frame.querySelector(".pv-tabs a");
    let scene = "resto", timer = 0;
    const seen = new Set();
    const show = (key) => {
      scene = key;
      frame.querySelectorAll(".pv, .vm").forEach((p) => p.classList.toggle("on", p.dataset.pv === key));
      tabs.forEach((t) => {
        const on = t.dataset.pv === key;
        t.setAttribute("aria-pressed", String(on));
        if (on) link.href = t.dataset.href + "#maqueta";
      });
      if (url) url.textContent = (frame.classList.contains("pro") ? SITES : OLD)[key];
    };
    /* al elegir un rubro se ve primero su web común y enseguida se transforma en la profesional:
       así las dos versiones se ven siempre, esté como esté el switch */
    const stop = () => { clearTimeout(timer); frame.classList.remove("cuenta"); };
    const compareScene = (key) => {
      stop();
      frame.classList.add("sin");
      setState("comun");
      show(key);
      frame.querySelectorAll("img").forEach((i) => { i.loading = "eager"; });
      void frame.offsetWidth;
      frame.classList.remove("sin");
      frame.classList.add("cuenta");
      timer = setTimeout(() => { stop(); setState("pro"); }, 2600);
    };
    tabs.forEach((t) => t.addEventListener("click", () => compareScene(t.dataset.pv)));
    buttons.forEach((b) => b.addEventListener("click", () => { stop(); toggle.classList.add("usado"); setState(b.dataset.mode); }));
    requestAnimationFrame(() => setState("comun"));
    window.addEventListener("resize", () => {
      const active = buttons.find((b) => b.classList.contains("active"));
      if (active) moveThumb(active);
    });
  }

  /* pilares: cada escena se anima cuando está a la vista, de a una y en orden de lectura --- */
  const scenes = [...document.querySelectorAll(".sc")];
  if (scenes.length && !reduced) {
    const visible = new Set();
    let busy = 0;
    const rewind = (sc) => { sc.classList.add("cero"); void sc.offsetWidth; sc.classList.remove("cero"); };
    const next = () => {
      if (busy) return;
      const sc = scenes.find((x) => visible.has(x) && !x.classList.contains("play"));
      if (!sc) return;
      sc.classList.add("play");
      busy = setTimeout(() => { busy = 0; next(); }, sc.matches(".sc-wa") ? 1900 : 1100);
    };
    const near = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target); });
      next();
    }, { threshold: 0.6 });
    /* al salir del todo de la pantalla vuelve al principio, para repetirse en la próxima pasada */
    const gone = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting && e.target.classList.contains("play")) { e.target.classList.remove("play"); rewind(e.target); }
    }));
    scenes.forEach((sc) => { near.observe(sc); gone.observe(sc); });
    /* el medidor de velocidad se repite mientras se lo está viendo */
    const speed = document.querySelector(".sc-vel");
    if (speed) setInterval(() => { if (visible.has(speed) && speed.classList.contains("play")) rewind(speed); }, 7000);
  } else scenes.forEach((sc) => sc.classList.add("play"));

  /* proceso: la escena sigue al paso que se está leyendo --- */
  const stage = document.querySelector(".pz");
  if (stage) {
    const steps = [...document.querySelectorAll(".paso")];
    let current = 0, waiting = false;
    const sync = () => {
      waiting = false;
      const box = stage.getBoundingClientRect();
      if (box.bottom < -400 || box.top > window.innerHeight + 400) return;
      /* línea de lectura: centro de la pantalla, o debajo de la escena cuando va fija arriba */
      const line = window.innerWidth > 900 ? window.innerHeight * 0.5 : box.bottom + (window.innerHeight - box.bottom) * 0.45;
      let k = 0;
      steps.forEach((li, i) => { if (li.getBoundingClientRect().top <= line) k = i; });
      if (k === current) return;
      current = k;
      stage.dataset.paso = k + 1;
      steps.forEach((li, i) => { li.classList.toggle("on", i === k); li.classList.toggle("hecho", i < k); });
    };
    const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(sync); } };
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    ask();
  }

  /* resplandor: el primer destello coincide con el momento en que la lectura llega a la frase --- */
  const loadedAt = performance.now();
  const shine = new IntersectionObserver((es) => es.forEach((e) => {
    const el = e.target;
    if (!e.isIntersecting) { el.classList.remove("ve"); return; }
    if (el.classList.contains("ve")) return;
    const before = document.createRange();
    before.setStart(el.closest(".hero-copy, h1, h2") || el.parentNode, 0);
    before.setEndBefore(el);
    const words = before.toString().trim().split(/\s+/).filter(Boolean).length;
    /* llegada de la vista + 240 ms por palabra previa; la luz tarda 1 s en entrar a la frase */
    const arrival = performance.now() - loadedAt < 1200 ? 500 : 900;
    el.style.setProperty("--ini", Math.min(arrival + words * 240, 4200) - 1000 + "ms");
    el.classList.add("ve");
  }), { rootMargin: "0px 0px -18% 0px", threshold: 0.5 });
  document.querySelectorAll(".brillo").forEach((el) => shine.observe(el));

  /* count-up for hero stats ---------------------------------- */
  const counters = document.querySelectorAll("[data-count]");
  const cio = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || "";
      const fmt = (v) => (target % 1 === 0 ? Math.round(v) : v.toFixed(1)) + suffix;
      cio.unobserve(el);
      if (reduced) { el.textContent = fmt(target); return; }
      const dur = 1200;
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(target * eased);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  counters.forEach((c) => cio.observe(c));

  /* scroll-linked parallax ----------------------------------- */
  const parallaxEls = [...document.querySelectorAll("[data-parallax]")];
  const updateParallax = (y) => {
    parallaxEls.forEach((el) => {
      const speed = parseFloat(el.dataset.parallax) || 0.05;
      const shift = Math.round(y * speed * -1);
      if (el.classList.contains("float-card")) {
        el.style.setProperty("--py", shift + "px"); // composes with the floaty keyframe
      } else {
        el.style.transform = `translate3d(0, ${shift}px, 0)`;
      }
    });
  };
  const doParallax = !reduced && parallaxEls.length > 0;

  /* scroll-scrubbed block transitions: each section fades, drifts and
     blurs as it leaves while the next rises in. Reversible, tied to scroll.
     Inner micro-effects (speed bar, timeline dots) keep their own triggers. */
  const blocks = reduced ? [] : [...document.querySelectorAll(".block-anim > .wrap")];
  const clampN = (n) => (n < 0 ? 0 : n > 1 ? 1 : n);
  const updateBlocks = () => {
    const vh = window.innerHeight || 1;
    for (const el of blocks) {
      const r = el.getBoundingClientRect();
      const enter = clampN((vh * 0.96 - r.top) / (vh * 0.34));   // rises in from below
      const exit = clampN((vh * 0.4 - r.bottom) / (vh * 0.4));   // recedes as its tail leaves the top
      const op = 1 - 0.62 * exit;
      const ty = (1 - enter) * 14 - exit * 26;
      const bl = (1 - enter) * 2.5 + exit * 4;
      el.style.opacity = op.toFixed(3);
      el.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
      el.style.filter = bl > 0.25 ? `blur(${bl.toFixed(1)}px)` : "none";
      el.style.willChange = enter < 1 || exit > 0 ? "transform, opacity, filter" : "auto";
    }
  };

  /* single scroll dispatcher */
  const onScroll = (y) => {
    onNav(y);
    if (doParallax) updateParallax(y);
    if (blocks.length) updateBlocks();
  };

  /* smooth scroll (Lenis) + scroll dispatch ------------------ */
  let lenis = null;
  if (!reduced && window.Lenis) {
    lenis = new Lenis({ duration: 1.05, wheelMultiplier: 1.4, touchMultiplier: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
    lenis.on("scroll", ({ scroll }) => onScroll(scroll));
    const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  } else {
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { onScroll(window.scrollY); ticking = false; });
    }, { passive: true });
  }
  onScroll(window.scrollY || 0);
  window.addEventListener("resize", () => { if (blocks.length) updateBlocks(); }, { passive: true });

  /* in-page anchor smooth scroll (offset for the fixed nav) -- */
  const NAV_OFFSET = 80;
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (!id || id === "#") return;
      const toTop = id === "#top";
      const target = toTop ? document.body : document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const behavior = reduced ? "auto" : "smooth";
      if (lenis) {
        /* lenis ya descuenta el scroll-margin de la sección */
        lenis.scrollTo(toTop ? 0 : target, { offset: toTop ? 0 : (parseFloat(getComputedStyle(target).scrollMarginTop) || 0) - NAV_OFFSET });
      } else if (toTop) {
        window.scrollTo({ top: 0, behavior });
      } else {
        const top = target.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;
        window.scrollTo({ top, behavior });
      }
    });
  });

  /* en celular el botón de WhatsApp espera a que termine el hero, para no tapar los títulos */
  if (hero && "IntersectionObserver" in window) {
    new IntersectionObserver((l) => document.documentElement.classList.toggle("hero-on", l[l.length - 1].isIntersecting),
      { rootMargin: "-87% 0px 0px 0px" }).observe(hero);
  }

  /* year ----------------------------------------------------- */
  const yr = document.querySelector("[data-year]");
  if (yr) yr.textContent = new Date().getFullYear();
})();
