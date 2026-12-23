/* ============================================================
   Cuestas Studio: maquetas interactivas por rubro
   Todo ocurre en el navegador: no se envía ni se guarda nada.
   Negocios, personas, precios y horarios son ficticios.
   ============================================================ */
(function () {
  "use strict";

  /* utilidades ----------------------------------------------- */
  const img = (name, alt, cls = "") =>
    `<img src="/assets/demos/${name}.webp" alt="${alt}" width="700" height="505" loading="lazy" decoding="async"${cls ? ` class="${cls}"` : ""} />`;
  const money = (n) => "$ " + n.toLocaleString("es-UY");
  const usd = (n) => "USD " + n.toLocaleString("es-UY");
  const icon = (d) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    plus: icon('<path d="M12 5v14M5 12h14"/>'),
    minus: icon('<path d="M5 12h14"/>'),
    close: icon('<path d="M6 6l12 12M18 6L6 18"/>'),
    back: icon('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
    next: icon('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    heart: icon('<path d="M12 20s-7-4.4-9-8.6A4.8 4.8 0 0112 6.6a4.8 4.8 0 019 4.8C19 15.6 12 20 12 20z"/>'),
    check: icon('<path d="M5 13l4 4L19 7"/>'),
    bed: icon('<path d="M3 18v-6a2 2 0 012-2h14a2 2 0 012 2v6M3 16h18M6 10V7h12v3"/>'),
    bath: icon('<path d="M4 12h16v2a5 5 0 01-5 5H9a5 5 0 01-5-5zM7 12V6a2 2 0 014 0"/>'),
    area: icon('<path d="M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6"/>'),
    bag: icon('<path d="M6 8h12l1 12H5zM9 8a3 3 0 016 0"/>'),
    food: icon('<path d="M7 3v18M4.5 3v4a2.5 2.5 0 005 0V3M17 3v18M17 3c-2 1-3 3.5-3 6.5V13h3"/>'),
    cal: icon('<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>'),
    home: icon('<path d="M4 11l8-7 8 7v9.5H4zM10 20.5V14h4v6.5"/>'),
    team: icon('<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.4-3.6 2.8-5.6 6-5.6s5.6 2 6 5.6M15.5 5.2a3.2 3.2 0 010 5.7M17.5 14.9c2 .7 3.2 2.4 3.5 5.1"/>'),
    key: icon('<circle cx="8" cy="15.5" r="4"/><path d="M11 12.5l9-9M16.5 7l2.8 2.8"/>'),
    drop: icon('<path d="M12 3.5c3.5 4 6 7 6 10.2a6 6 0 01-12 0C6 10.5 8.5 7.5 12 3.5z"/>'),
    tune: icon('<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/>'),
  };
  const DAYS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
  const DAYS_LONG = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const HOLIDAYS = ["1-1", "1-5", "18-7", "25-8", "25-12"];
  const isHoliday = (d) => HOLIDAYS.includes(`${d.getDate()}-${d.getMonth() + 1}`);
  const longDate = (d) => `${DAYS_LONG[d.getDay()]} ${d.getDate()} de ${MONTHS[d.getMonth()]}`;
  const nextDays = (count, closed) => {
    const out = [];
    const d = new Date();
    while (out.length < count) {
      d.setDate(d.getDate() + 1);
      if (!closed.includes(d.getDay()) && !isHoliday(d)) out.push(new Date(d));
    }
    return out;
  };
  /* disponibilidad estable: el mismo día muestra siempre lo mismo */
  const hash = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; };

  /* en celular las pestañas pasan a ser una barra inferior con íconos */
  const tabs = (list, current) => list.map(([v, label, ico]) =>
    `<button type="button" data-a="tab" data-v="${v}" aria-pressed="${v === current}">${ico}${label}</button>`).join("");
  /* pasos de a uno, solo en celular */
  const steps = (labels, step, max) => `<div class="d-ph d-steps" role="group" aria-label="Paso ${step} de ${labels.length}">${labels.map((l, i) =>
    `<button type="button" data-a="go" data-v="${i + 1}"${i + 1 === step ? ' aria-current="step"' : ""}${i + 1 > max ? " disabled" : ""}>${l}</button>`).join("")}</div>`;
  const dayStrip = (days, current, action) => `<div class="d-days">${days.map((d, i) =>
    `<button type="button" data-a="${action}" data-v="${i}" aria-pressed="${i === current}" aria-label="${longDate(d)}"><span>${DAYS[d.getDay()]}</span><b>${d.getDate()}</b></button>`).join("")}</div>`;
  const chat = (title, lines) => `<div class="d-chat"><div class="d-chat-top"><span class="d-chat-dot"></span>${title}</div><div class="d-chat-msg">${lines.join("<br>")}</div></div>`;

  /* apariciones al entrar en pantalla: si no hay soporte, el contenido queda visible */
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const io = calm || !("IntersectionObserver" in window) ? null : new IntersectionObserver((list) => list.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.08 });
  const rise = (el) => el.querySelectorAll(".d-rise").forEach((x) => (io ? io.observe(x) : x.classList.add("in")));

  /* motor mínimo: regiones que se repintan y acciones delegadas */
  function mount(root, shell, views, act) {
    root.innerHTML = shell;
    const paint = (...names) => names.forEach((name) => {
      const el = root.querySelector(`[data-r="${name}"]`);
      if (!el) return;
      const a = document.activeElement;
      const key = a && el.contains(a) && a.dataset.a ? [a.dataset.a, a.dataset.v || ""] : null;
      const rows = () => [el, ...el.querySelectorAll(".d-hs")];
      const at = rows().map((x) => x.scrollLeft);
      el.innerHTML = views[name]();
      rows().forEach((x, i) => { if (at[i]) x.scrollLeft = at[i]; });
      rise(el);
      if (key) {
        const again = el.querySelector(`[data-a="${key[0]}"][data-v="${key[1]}"]`);
        if (again) again.focus({ preventScroll: true });
      }
    });
    const toTop = () => {
      const frame = root.closest(".demo-frame") || root;
      root.scrollTop = 0;
      const y = frame.getBoundingClientRect().top;
      if (y < 60) window.scrollTo({ top: y + window.scrollY - 90, behavior: "auto" });
    };
    const reach = (sel) => {
      const el = root.querySelector(sel);
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (root.scrollHeight > root.clientHeight + 4) root.scrollTop += r.top - root.getBoundingClientRect().top - 16;
      else if (r.top < 90 || r.top > window.innerHeight * 0.6) window.scrollTo({ top: r.top + window.scrollY - 110, behavior: "smooth" });
    };
    const phone = () => root.classList.contains("ph");
    /* mueve lo justo para que se vea completo por encima de la barra inferior */
    const peek = (sel) => {
      const el = root.querySelector(sel);
      if (!el) return;
      const inner = root.scrollHeight > root.clientHeight + 4;
      const gap = el.getBoundingClientRect().bottom - (inner ? root.getBoundingClientRect().bottom : window.innerHeight) + 100;
      if (gap > 0) (inner ? root : window).scrollBy({ top: gap, behavior: calm ? "auto" : "smooth" });
    };
    const api = { paint, toTop, reach, peek, root, phone };
    /* con mouse, los carruseles se arrastran igual que con el dedo */
    let drag = null, dragged = false;
    root.addEventListener("dragstart", (e) => { if (drag) e.preventDefault(); });
    root.addEventListener("pointerdown", (e) => {
      dragged = false;
      const row = e.pointerType === "mouse" && e.button === 0 && e.target.closest(".d-hs");
      if (row && row.scrollWidth > row.clientWidth + 4) drag = { row, x: e.clientX, from: row.scrollLeft };
    });
    window.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 6) { dragged = true; drag.row.style.scrollSnapType = "none"; }
      if (dragged) drag.row.scrollLeft = drag.from - dx;
    }, { passive: true });
    const drop = () => { if (drag) { drag.row.style.scrollSnapType = ""; drag = null; } };
    window.addEventListener("pointerup", drop);
    window.addEventListener("pointercancel", drop);
    root.addEventListener("click", (e) => { if (dragged) { dragged = false; e.stopPropagation(); e.preventDefault(); } }, true);
    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-a]");
      if (b && root.contains(b) && b.tagName !== "INPUT") act(b.dataset.a, b.dataset.v, api);
      if (e.target.tagName === "DIALOG") e.target.close();
    });
    if (!calm && window.matchMedia("(pointer: fine)").matches) root.addEventListener("pointermove", (e) => {
      const g = e.target.closest("[data-glow]");
      if (!g) return;
      const b = g.getBoundingClientRect();
      g.style.setProperty("--gx", `${(e.clientX - b.left).toFixed(0)}px`);
      g.style.setProperty("--gy", `${(e.clientY - b.top).toFixed(0)}px`);
    }, { passive: true });
    root.addEventListener("input", (e) => {
      if (e.target.dataset.a) act(e.target.dataset.a, e.target.value, api);
    });
    Object.keys(views).forEach((name) => paint(name));
    return api;
  }

  /* ==========================================================
     RESTAURANTE: carta con fotos, pedido y reservas
     ========================================================== */
  function resto(root) {
    const MENU = [
      { id: "provoleta", cat: "Entradas", n: "Provoleta a la leña", p: 390, d: "Queso provolone dorado en hierro, orégano y ají molido.", ing: ["Provolone", "Orégano", "Ají molido", "Aceite de oliva"], al: "Lácteos", tag: "Vegetariano", t: 12 },
      { id: "verduras", cat: "Entradas", n: "Verduras quemadas y burrata", p: 520, d: "Morrón, zucchini y cebolla a las brasas con burrata fresca.", ing: ["Burrata", "Morrones", "Zucchini", "Cebolla", "Oliva"], al: "Lácteos", tag: "Vegetariano", t: 15 },
      { id: "ojo-de-bife", cat: "Brasas", n: "Ojo de bife, 400 g", p: 890, d: "Madurado, sellado a la leña, con chimichurri de la casa.", ing: ["Ojo de bife", "Chimichurri", "Sal marina"], al: "ninguno declarado", tag: "El más pedido", t: 25, cook: true },
      { id: "pesca", cat: "Brasas", n: "Pesca del día entera", p: 820, d: "A la parrilla, con limón asado, perejil y manteca.", ing: ["Pescado del día", "Limón", "Perejil", "Manteca"], al: "Pescado, lácteos", tag: "Sin gluten", t: 25 },
      { id: "hamburguesa", cat: "Brasas", n: "Hamburguesa Fuego", p: 590, d: "Doble medallón, cheddar, cebolla caramelizada y papas rústicas.", ing: ["Carne vacuna", "Cheddar", "Cebolla caramelizada", "Pepinillos", "Papas"], al: "Gluten, lácteos", t: 18, cook: true },
      { id: "noquis", cat: "Pastas", n: "Ñoquis de papa", p: 540, d: "Hechos a mano, pomodoro lento, albahaca y parmesano.", ing: ["Papa", "Tomate", "Albahaca", "Parmesano"], al: "Gluten, lácteos", tag: "Vegetariano", t: 15 },
      { id: "flan", cat: "Postres y vinos", n: "Flan de la casa", p: 290, d: "Con dulce de leche y crema batida.", ing: ["Huevo", "Leche", "Dulce de leche", "Crema"], al: "Huevo, lácteos", t: 5 },
      { id: "vino", cat: "Postres y vinos", n: "Tannat, copa", p: 260, d: "Reserva, de una bodega familiar.", ing: ["Tannat"], al: "Sulfitos", tag: "Recomendado con carnes", t: 2 },
    ];
    const CATS = ["Toda la carta", "Entradas", "Brasas", "Pastas", "Postres y vinos"];
    const COOK = ["Jugoso", "A punto", "Cocido"];
    const find = (id) => MENU.find((m) => m.id === id);
    const days = nextDays(7, [1]);
    const SLOTS = ["12:30", "13:30", "20:00", "20:30", "21:00", "21:30", "22:00"];
    const ZONES = [["Salón", "Mesas amplias, ambiente tranquilo"], ["Junto al fuego", "Frente a la parrilla abierta"], ["Barra", "Ideal para dos"]];
    const s = {
      tab: "carta", cat: CATS[0], mode: "envio", sent: false,
      cart: [{ id: "ojo-de-bife", q: 1, note: "A punto" }, { id: "vino", q: 2, note: "" }],
      dish: null, off: new Set(), cook: 1, q: 1,
      people: 4, day: 2, slot: null, zone: 1, booked: false,
    };
    const count = () => s.cart.reduce((a, c) => a + c.q, 0);
    const sub = () => s.cart.reduce((a, c) => a + c.q * find(c.id).p, 0);
    const total = () => sub() + (s.mode === "envio" && s.cart.length ? 120 : 0);
    const inCart = (id) => s.cart.filter((c) => c.id === id).reduce((a, c) => a + c.q, 0);
    const taken = (t) => hash(days[s.day].toDateString() + t) % 10 < 3;

    const views = {
      nav: () => `<div class="d-tabs">${tabs([["carta", "Carta y pedidos", I.food], ["reservas", "Reservar mesa", I.cal]], s.tab)}</div>
        <button type="button" class="d-btn d-btn-line" data-a="goCart" data-v=""${s.tab === "pedido" ? ' aria-current="true"' : ""}>${I.bag}<span>Mi pedido</span><b class="d-badge">${count()}</b></button>`,
      main: () => s.tab === "carta" ? `
        <div class="d-view">
          <div class="rf-hero">${img("resto-salon-g", "Salón del restaurante con la parrilla a leña encendida")}
            <div class="rf-hero-copy"><h3>Cocina a fuego vivo.</h3><p>Pedí desde acá o reservá tu mesa. Martes a domingo, mediodía y noche.</p>
              <div class="d-row"><button type="button" class="d-btn" data-a="goMenu" data-v="">Hacer un pedido</button><button type="button" class="d-btn d-btn-line" data-a="tab" data-v="reservas">Reservar mesa</button></div></div></div>
          <div class="rf-body">
            <div class="rf-menu"><div class="d-chips d-hs" data-r="cats">${views.cats()}</div><div class="rf-grid d-hs" data-r="grid">${views.grid()}</div></div>
            <aside class="rf-cart" data-r="cart" aria-live="polite">${views.cart()}</aside>
          </div>
        </div>` : s.tab === "pedido" ? `<div class="d-view rf-only"><aside class="rf-cart" data-r="cart" aria-live="polite">${views.cart()}</aside></div>`
        : `<div class="d-view rf-book" data-r="book">${views.book()}</div>`,
      cats: () => CATS.map((c) => `<button type="button" data-a="cat" data-v="${c}" aria-pressed="${c === s.cat}">${c}</button>`).join(""),
      grid: () => MENU.filter((m) => s.cat === CATS[0] || m.cat === s.cat).map((m) => {
        const q = inCart(m.id);
        return `<article class="rf-dish">
          <button type="button" class="rf-photo" data-a="open" data-v="${m.id}" aria-label="Ver ${m.n}">${img("resto-" + m.id, "")}${m.tag ? `<span class="rf-tag">${m.tag}</span>` : ""}</button>
          <div class="rf-info"><h4>${m.n}</h4><p>${m.d}</p>
            <div class="rf-foot"><b>${money(m.p)}</b>${q
              ? `<span class="d-step"><button type="button" data-a="less" data-v="${m.id}" aria-label="Quitar uno">${I.minus}</button><b>${q}</b><button type="button" data-a="add" data-v="${m.id}" aria-label="Agregar uno">${I.plus}</button></span>`
              : `<button type="button" class="d-btn d-btn-sm" data-a="add" data-v="${m.id}" aria-label="Agregar ${m.n}">Agregar</button>`}</div></div>
        </article>`;
      }).join("") + (s.cat === CATS[0] ? `<button type="button" class="rf-invite" data-a="tab" data-v="reservas">${img("resto-salon", "")}<span><b>¿Preferís venir?</b>Reservá tu mesa junto al fuego ${I.next}</span></button>` : ""),
      cart: () => {
        if (s.sent) return `<div class="d-result"><h4>Así le llega al restaurante</h4>
          ${chat("WhatsApp del local", ["<b>Pedido nuevo desde la web</b>", ...s.cart.map((c) => `${c.q} x ${find(c.id).n}${c.note ? ` <i>(${c.note})</i>` : ""}`), "", s.mode === "envio" ? "Envío: Rivera 1240, apto 302" : "Retira en el local", `Total: <b>${money(total())}</b>`, "Cliente: Carolina S."])}
          <p>Pedido completo y por escrito. Nadie tuvo que atender el teléfono, dictar la carta ni explicar los ingredientes.</p>
          <button type="button" class="d-btn d-btn-line" data-a="reset" data-v="">Armar otro pedido</button></div>`;
        if (!s.cart.length) return `<h4>Mi pedido</h4><p class="d-empty">Todavía no elegiste nada. Tocá un plato para ver sus ingredientes y agregarlo.</p><button type="button" class="d-ph d-btn d-btn-full" data-a="tab" data-v="carta">Ver la carta</button>`;
        return `<h4>Mi pedido</h4>
          <ul class="rf-lines">${s.cart.map((c, i) => `<li>${img("resto-" + c.id, "")}<div><b>${find(c.id).n}</b>${c.note ? `<span>${c.note}</span>` : ""}<span class="d-step"><button type="button" data-a="dec" data-v="${i}" aria-label="Quitar uno">${I.minus}</button><b>${c.q}</b><button type="button" data-a="inc" data-v="${i}" aria-label="Agregar uno">${I.plus}</button></span></div><em>${money(c.q * find(c.id).p)}</em></li>`).join("")}</ul>
          <div class="d-seg">${[["envio", "Envío"], ["retiro", "Retiro"]].map(([v, l]) => `<button type="button" data-a="mode" data-v="${v}" aria-pressed="${v === s.mode}">${l}</button>`).join("")}</div>
          <dl class="d-sum"><div><dt>Subtotal</dt><dd>${money(sub())}</dd></div><div><dt>${s.mode === "envio" ? "Envío, 35 a 45 min" : "Retiro, 25 min"}</dt><dd>${s.mode === "envio" ? money(120) : "Sin costo"}</dd></div><div class="d-total"><dt>Total</dt><dd>${money(total())}</dd></div></dl>
          <button type="button" class="d-btn d-btn-full" data-a="send" data-v="">Enviar pedido por WhatsApp</button>`;
      },
      dish: () => {
        const m = find(s.dish);
        if (!m) return "";
        return `<button type="button" class="d-x" data-a="closeDish" data-v="" aria-label="Cerrar">${I.close}</button>
          ${img("resto-" + m.id, m.n)}
          <div class="rf-dlg"><div class="rf-dlg-top"><h4 id="rf-dish-title">${m.n}</h4><b>${money(m.p)}</b></div><p>${m.d}</p>
            <p class="rf-facts"><span>Alérgenos: ${m.al}</span><span>Listo en ${m.t} min</span></p>
            ${m.ing.length > 1 ? `<h5>Ingredientes. Tocá para quitar.</h5><div class="d-chips">${m.ing.map((x, i) => `<button type="button" data-a="ing" data-v="${i}" aria-pressed="${!s.off.has(i)}"${i === 0 ? " disabled" : ""}>${x}</button>`).join("")}</div>` : ""}
            ${m.cook ? `<h5>Punto de cocción</h5><div class="d-seg">${COOK.map((x, i) => `<button type="button" data-a="cook" data-v="${i}" aria-pressed="${i === s.cook}">${x}</button>`).join("")}</div>` : ""}
            <div class="rf-dlg-foot"><span class="d-step"><button type="button" data-a="q" data-v="-1" aria-label="Quitar uno">${I.minus}</button><b>${s.q}</b><button type="button" data-a="q" data-v="1" aria-label="Agregar uno">${I.plus}</button></span>
            <button type="button" class="d-btn" data-a="addDish" data-v="">Agregar ${money(m.p * s.q)}</button></div></div>`;
      },
      book: () => `
        <div class="rf-book-photo">${img(["resto-salon", "resto-salon", "resto-vino"][s.zone], "Ambiente del restaurante")}<div><b>${ZONES[s.zone][0]}</b><span>${ZONES[s.zone][1]}</span></div></div>
        <div class="rf-book-form" aria-live="polite">${s.booked ? `
          <div class="d-result"><h4>Así recibís la reserva</h4>
          ${chat("Agenda del local", ["<b>Reserva confirmada</b>", `${longDate(days[s.day])}, ${s.slot}`, `${s.people} ${s.people === 1 ? "persona" : "personas"}, ${ZONES[s.zone][0].toLowerCase()}`, "A nombre de: Carolina S.", "", "<i>Recordatorio automático: 3 horas antes</i>"])}
          <p>La mesa queda bloqueada y el cliente recibe un recordatorio. Menos mesas vacías por olvidos.</p>
          <button type="button" class="d-btn d-btn-line" data-a="unbook" data-v="">Hacer otra reserva</button></div>` : `
          <h3>Reservá tu mesa</h3>
          <h5>¿Cuántos son?</h5><div class="d-nums">${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<button type="button" data-a="people" data-v="${n}" aria-pressed="${n === s.people}">${n}</button>`).join("")}</div>
          <h5>Día</h5>${dayStrip(days, s.day, "day")}
          <h5>Horario</h5><div class="d-slots">${SLOTS.map((t) => taken(t) ? `<button type="button" disabled aria-label="${t}, completo">${t}</button>` : `<button type="button" data-a="slot" data-v="${t}" aria-pressed="${t === s.slot}">${t}</button>`).join("")}</div>
          <h5>Dónde preferís sentarte</h5><div class="d-seg">${ZONES.map(([z], i) => `<button type="button" data-a="zone" data-v="${i}" aria-pressed="${i === s.zone}">${z}</button>`).join("")}</div>
          <button type="button" class="d-btn d-btn-full" data-a="book" data-v=""${s.slot ? "" : " disabled"}>${s.slot ? `Confirmar ${DAYS[days[s.day].getDay()]} ${days[s.day].getDate()}, ${s.slot}` : "Elegí un horario"}</button>`}</div>`,
    };
    const push = (id, q, note) => {
      const same = s.cart.find((c) => c.id === id && c.note === note);
      if (same) same.q += q; else s.cart.push({ id, q, note });
      s.sent = false;
    };
    const drop = (i) => { s.cart[i].q -= 1; if (s.cart[i].q < 1) s.cart.splice(i, 1); };
    const actions = {
      tab: (v, a) => { s.tab = v; a.paint("nav", "main"); a.toTop(); },
      cat: (v, a) => { s.cat = v; a.paint("cats", "grid"); a.root.querySelector(".rf-grid").scrollLeft = 0; },
      add: (v, a) => { push(v, 1, find(v).cook ? "A punto" : ""); a.paint("nav", "grid", "cart"); },
      less: (v, a) => { drop(s.cart.map((c) => c.id).lastIndexOf(v)); s.sent = false; a.paint("nav", "grid", "cart"); },
      inc: (v, a) => { s.cart[v].q += 1; a.paint("nav", "grid", "cart"); },
      dec: (v, a) => { drop(+v); a.paint("nav", "grid", "cart"); },
      mode: (v, a) => { s.mode = v; a.paint("cart"); },
      send: (v, a) => { s.sent = true; a.paint("cart"); a.reach(".rf-cart"); },
      reset: (v, a) => { s.cart = []; s.sent = false; a.paint("nav", "grid", "cart"); },
      goCart: (v, a) => { if (a.phone()) { actions.tab("pedido", a); return; } if (s.tab !== "carta") { s.tab = "carta"; a.paint("nav", "main"); } a.reach(".rf-cart"); },
      goMenu: (v, a) => a.reach(".rf-menu"),
      open: (v, a) => { s.dish = v; s.off = new Set(); s.cook = 1; s.q = 1; a.paint("dish"); const d = a.root.querySelector("dialog"); d.showModal(); d.focus(); },
      closeDish: (v, a) => a.root.querySelector("dialog").close(),
      ing: (v, a) => { const i = +v; if (s.off.has(i)) s.off.delete(i); else s.off.add(i); a.paint("dish"); },
      cook: (v, a) => { s.cook = +v; a.paint("dish"); },
      q: (v, a) => { s.q = Math.max(1, Math.min(9, s.q + +v)); a.paint("dish"); },
      addDish: (v, a) => {
        const m = find(s.dish);
        const note = [m.cook ? COOK[s.cook] : "", ...[...s.off].map((i) => "sin " + m.ing[i].toLowerCase())].filter(Boolean).join(", ");
        push(m.id, s.q, note); a.root.querySelector("dialog").close(); a.paint("nav", "grid", "cart");
      },
      people: (v, a) => { s.people = +v; a.paint("book"); },
      day: (v, a) => { s.day = +v; s.slot = null; a.paint("book"); },
      slot: (v, a) => { s.slot = v; a.paint("book"); },
      zone: (v, a) => { s.zone = +v; a.paint("book"); },
      book: (v, a) => { s.booked = true; a.paint("book"); a.reach(".rf-book-form"); },
      unbook: (v, a) => { s.booked = false; s.slot = null; a.paint("book"); },
    };
    mount(root, `<header class="d-nav"><span class="d-logo">Fuego</span><div class="d-nav-r" data-r="nav"></div></header>
      <div data-r="main"></div><dialog class="d-dialog" tabindex="-1" data-r="dish" data-lenis-prevent aria-labelledby="rf-dish-title"></dialog>`, views, (a, v, api) => actions[a] && actions[a](v, api));
  }

  /* ==========================================================
     INMOBILIARIA: buscador, ficha con galería y visita
     ========================================================== */
  function terra(root) {
    const CASA = [["casa-frente", "Frente"], ["casa-piscina", "Piscina"], ["casa-living", "Living"], ["casa-cocina", "Cocina"], ["casa-dormitorio", "Dormitorio"], ["casa-bano", "Baño"], ["casa-comedor", "Comedor"], ["casa-parrillero", "Parrillero"], ["casa-aerea", "Vista aérea"]];
    const PROPS = [
      { id: "1042", op: "venta", type: "Casa", n: "Casa entre pinos con piscina", z: "La Barra, Maldonado", p: 485000, dorm: 4, ban: 3, m: 240, lot: "1.150 m² de terreno", tag: "Destacada", photos: CASA,
        d: "Casa de una planta en hormigón visto y madera, a pocas cuadras del mar. Living, comedor y cocina integrados se abren por completo al deck y la piscina. Los cuatro dormitorios miran al jardín y el parrillero techado se usa todo el año.",
        f: ["Piscina climatizada", "Parrillero techado", "Losa radiante", "Cochera para 2 autos", "Alarma y cámaras", "Apta crédito bancario"] },
      { id: "1038", op: "venta", type: "Casa", n: "Casa colonial reciclada", z: "Colonia del Sacramento", p: 298000, dorm: 3, ban: 2, m: 165, lot: "Patio de 60 m²", photos: [["prop-colonial", "Frente"]], d: "Casa de época reciclada a nuevo en calle empedrada. Conserva aberturas y techos originales, con instalaciones nuevas y patio interior.", f: ["Patio interior", "Techos altos", "Instalación nueva", "Apta para uso comercial"] },
      { id: "1051", op: "venta", type: "Casa", n: "Cabaña a pasos de la playa", z: "La Pedrera, Rocha", p: 129000, dorm: 2, ban: 1, m: 62, lot: "420 m² de terreno", tag: "Bajó de precio", photos: [["prop-cabana", "Frente"]], d: "Cabaña de madera con porche, entre pinos y a pasos de la playa. Buena alternativa para renta de temporada.", f: ["Porche techado", "Estufa a leña", "Se vende equipada"] },
      { id: "1029", op: "venta", type: "Casa", n: "Casa familiar con jardín", z: "Mercedes, Soriano", p: 176000, dorm: 3, ban: 2, m: 148, lot: "Cochera y fondo", photos: [["prop-familiar", "Frente"]], d: "Casa de ladrillo en barrio residencial, con jardín al frente, cochera y fondo con parrillero.", f: ["Cochera", "Fondo con parrillero", "Estufa a leña", "Apta crédito bancario"] },
      { id: "1017", op: "venta", type: "Campo", n: "Chacra con olivos", z: "Pueblo Edén, Maldonado", p: 540000, dorm: 3, ban: 2, m: 210, lot: "5 hectáreas", photos: [["prop-chacra", "Casco"]], d: "Casco de piedra restaurado sobre cinco hectáreas con olivos en producción y vista abierta a las sierras.", f: ["Olivos en producción", "Pozo de agua", "Galería techada"] },
      { id: "1060", op: "venta", type: "Apartamento", n: "Penthouse con terraza al mar", z: "Punta Ballena, Maldonado", p: 620000, dorm: 3, ban: 3, m: 185, lot: "Terraza de 70 m²", photos: [["prop-penthouse", "Terraza"]], d: "Último piso con terraza propia y vista franca al mar. Dos cocheras y servicios completos.", f: ["Terraza de 70 m²", "2 cocheras", "Portería"] },
      { id: "2011", op: "alquiler", type: "Apartamento", n: "Apartamento frente a la rambla", z: "Piriápolis, Maldonado", p: 1150, dorm: 2, ban: 1, m: 74, lot: "Balcón", tag: "Disponible ya", photos: [["prop-rambla", "Living"]], d: "Living con doble orientación y vista al agua, balcón y cocina equipada.", f: ["Balcón", "Cochera opcional", "Acepta mascotas"] },
      { id: "2015", op: "alquiler", type: "Apartamento", n: "Monoambiente amueblado", z: "Centro, Paysandú", p: 420, dorm: 1, ban: 1, m: 34, lot: "Amueblado", photos: [["prop-mono", "Ambiente"]], d: "Monoambiente luminoso, amueblado y con aire acondicionado. Listo para entrar.", f: ["Amueblado", "Aire acondicionado", "Garantía flexible"] },
      { id: "2008", op: "alquiler", type: "Casa", n: "Dúplex a estrenar", z: "San José de Mayo", p: 780, dorm: 2, ban: 2, m: 96, lot: "Jardín al frente", photos: [["prop-duplex", "Frente"]], d: "Dúplex a estrenar en dos plantas, con jardín al frente y lugar para el auto.", f: ["A estrenar", "Jardín", "Lugar para auto"] },
    ];
    const RANGE = { venta: [100000, 650000, 10000], alquiler: [400, 1200, 20] };
    const days = nextDays(6, [0]);
    const HOURS = ["10:00", "11:30", "15:00", "17:00"];
    const s = { op: "venta", type: "Todas", dorm: 1, max: RANGE.venta[1], fav: new Set(["1038"]), onlyFav: false, open: null, photo: 0, seen: new Set(), day: 1, hour: null, sent: null, sell: false, more: false, ent: 40, yrs: 15 };
    const prop = () => PROPS.find((p) => p.id === s.open);
    const price = (p) => usd(p.p) + (p.op === "alquiler" ? " <small>por mes</small>" : "");
    const list = () => PROPS.filter((p) => s.onlyFav ? s.fav.has(p.id) : p.op === s.op && (s.type === "Todas" || p.type === s.type) && p.dorm >= s.dorm && p.p <= s.max);
    const favBtn = (id) => `<button type="button" class="tr-fav" data-a="fav" data-v="${id}" aria-pressed="${s.fav.has(id)}" aria-label="Guardar propiedad">${I.heart}</button>`;

    const views = {
      nav: () => `<div class="d-tabs">${tabs([["venta", "Comprar", I.home], ["alquiler", "Alquilar", I.key]], s.onlyFav || s.open ? "" : s.op)}</div>
        <button type="button" class="d-btn d-btn-line" data-a="favs" data-v="" aria-pressed="${s.onlyFav}">${I.heart}<span>Guardadas</span><b class="d-badge">${s.fav.size}</b></button>`,
      main: () => s.open ? views.sheet() : `<div class="d-view">
        ${s.onlyFav ? `<div class="tr-head"><h3>Tus propiedades guardadas</h3><button type="button" class="d-btn d-btn-line" data-a="tab" data-v="${s.op}">Ver todas</button></div>` : `
        <div class="tr-hero">${img("casa-piscina-g", "Casa con piscina entre pinos")}<div><h3>${s.op === "venta" ? "Encontrá la casa donde te imaginás." : "Alquilá sin vueltas, con todo a la vista."}</h3><p>${s.op === "venta" ? "Casas, apartamentos y campos en todo Uruguay, con precio y fotos a la vista." : "Precio, garantía y requisitos claros antes de coordinar la visita."}</p></div></div>
        <div class="tr-filters" data-r="filters">${views.filters()}</div>`}
        <div data-r="results">${views.results()}</div></div>`,
      filters: () => {
        const [min, max, step] = RANGE[s.op];
        return `<div><h5>Tipo</h5><div class="d-chips d-hs">${["Todas", "Casa", "Apartamento", "Campo"].map((t) => `<button type="button" data-a="type" data-v="${t}" aria-pressed="${t === s.type}">${t}</button>`).join("")}</div></div>
          <button type="button" class="d-ph tr-morebtn" data-a="more" data-v="" aria-expanded="${s.more}">${I.tune}<span>Más filtros</span><i>${s.more ? "Cerrar" : `${s.dorm}+ dorm., hasta ${usd(s.max)}`}</i></button>
          <div class="tr-more${s.more ? " open" : ""}"><h5>Dormitorios</h5><div class="d-chips">${[1, 2, 3, 4].map((n) => `<button type="button" data-a="dorm" data-v="${n}" aria-pressed="${n === s.dorm}">${n}+</button>`).join("")}</div></div>
          <div class="tr-range tr-more${s.more ? " open" : ""}"><h5><label for="tr-max">Hasta <b data-r="max">${views.max()}</b></label></h5><input id="tr-max" type="range" data-a="max" min="${min}" max="${max}" step="${step}" value="${s.max}" /></div>`;
      },
      max: () => usd(s.max),
      results: () => {
        const l = list();
        if (!l.length) return `<div class="tr-none"><h4>${s.onlyFav ? "Todavía no guardaste ninguna." : "No hay propiedades con esos filtros."}</h4><button type="button" class="d-btn d-btn-line" data-a="clear" data-v="">${s.onlyFav ? "Ver propiedades" : "Limpiar filtros"}</button></div>`;
        return `<p class="tr-count">${l.length} ${l.length === 1 ? "propiedad" : "propiedades"}</p><div class="tr-grid">${[l.filter((p) => p.photos.length > 1), l.filter((p) => p.photos.length < 2)].map((group, i) => (i && group.length ? '<div class="tr-rest d-hs">' : "") + group.map((p) => `
          <article class="tr-card${p.photos.length > 1 ? " tr-big" : ""}"${p.photos.length > 1 ? " data-glow" : ""}>
            <button type="button" class="tr-photo" data-a="open" data-v="${p.id}" aria-label="Ver ${p.n}">${img(p.photos[0][0], "")}${p.tag ? `<span class="tr-tag">${p.tag}</span>` : ""}${p.photos.length > 1 ? `<span class="tr-n">${p.photos.length} fotos</span>` : ""}</button>${favBtn(p.id)}
            <div class="tr-info"><b class="tr-price">${price(p)}</b><h4>${p.n}</h4><p>${p.z}</p><ul><li>${I.bed}${p.dorm} dorm.</li><li>${I.bath}${p.ban} ${p.ban === 1 ? "baño" : "baños"}</li><li>${I.area}${p.m} m²</li></ul>${p.photos.length > 1 ? `<div class="tr-peek">${[2, 3, 1].map((i) => `<button type="button" data-a="peek" data-v="${i}" aria-label="Ver ${p.photos[i][1]}">${img(p.photos[i][0], "")}<span>${p.photos[i][1]}</span></button>`).join("")}</div><button type="button" class="d-btn" data-a="open" data-v="${p.id}">Ver ficha completa</button>` : ""}</div>
          </article>`).join("") + (i && group.length ? "</div>" : "")).join("")}${!s.onlyFav && s.op === "venta" && l.length === 6 ? `<div class="tr-sell" aria-live="polite">${s.sell
            ? `<h4>Así te llega un propietario</h4>${chat("WhatsApp de la inmobiliaria", ["<b>Pedido de tasación</b>", "Casa, 3 dormitorios, Atlántida", "Jorge P., 099 000 000"])}`
            : `<h4>¿Querés vender tu propiedad?</h4><p>La tasamos sin costo y la mostramos como estas: fotos profesionales, ficha completa y visitas coordinadas.</p><button type="button" class="d-btn" data-a="sell" data-v="">Pedir una tasación</button>`}</div>` : ""}</div>`;
      },
      sheet: () => {
        const p = prop();
        return `<div class="d-view tr-sheet">
          <div class="tr-crumb"><button type="button" class="d-link" data-a="back" data-v="">${I.back} Volver a propiedades</button><span>Ref. ${p.id}</span></div>
          <div data-r="gallery">${views.gallery()}</div>
          <div class="tr-cols"><div class="tr-text">
            <b class="tr-price">${price(p)}</b><h3>${p.n}</h3><p class="tr-zone">${p.z}</p>
            <dl class="tr-facts"><div>${I.bed}<dt>Dormitorios</dt><dd>${p.dorm}</dd></div><div>${I.bath}<dt>Baños</dt><dd>${p.ban}</dd></div><div>${I.area}<dt>Edificados</dt><dd>${p.m} m²</dd></div><div>${I.plus}<dt>Además</dt><dd>${p.lot}</dd></div></dl>
            <h5>Descripción</h5><p>${p.d}</p>
            <h5>Características</h5><ul class="tr-feat">${p.f.map((x) => `<li>${I.check}${x}</li>`).join("")}</ul>
            ${p.op === "venta" ? `<div class="tr-calc" data-glow><div><h5>Cuota estimada</h5><b class="tr-quota" data-r="quota">${views.quota()}</b><p>Simulación orientativa, con una tasa de ejemplo del 7 % anual en dólares.</p></div>
              <div><label for="tr-ent">Entrega inicial <b data-r="ent">${views.ent()}</b></label><input id="tr-ent" type="range" data-a="ent" min="20" max="80" step="5" value="${s.ent}" /><label for="tr-yrs">Plazo <b data-r="yrs">${views.yrs()}</b></label><input id="tr-yrs" type="range" data-a="yrs" min="5" max="25" step="1" value="${s.yrs}" /></div></div>` : ""}
          </div><aside class="tr-aside" data-r="aside" aria-live="polite">${views.aside()}</aside></div></div>`;
      },
      ent: () => prop() ? `${s.ent} %, ${usd(Math.round(prop().p * s.ent / 100))}` : "",
      yrs: () => `${s.yrs} años`,
      quota: () => {
        if (!prop()) return "";
        const i = 0.07 / 12, owed = prop().p * (1 - s.ent / 100);
        return `${usd(Math.round(owed * i / (1 - Math.pow(1 + i, -12 * s.yrs))))} <small>por mes</small>`;
      },
      gallery: () => {
        const p = prop();
        if (!p) return "";
        if (p.photos.length < 2) return `<div class="tr-main tr-solo">${img(p.photos[0][0], p.n)}${favBtn(p.id)}</div>`;
        const n = p.photos.length, at = (i) => p.photos[(s.photo + i) % n];
        return `<div class="tr-gal"><div class="tr-main">${img(at(0)[0], `${p.n}: ${at(0)[1]}`)}${favBtn(p.id)}<span class="tr-cap">${at(0)[1]}<i>${s.photo + 1} de ${n}</i></span>
            <button type="button" class="tr-arrow tr-prev" data-a="step" data-v="-1" aria-label="Foto anterior">${I.back}</button><button type="button" class="tr-arrow tr-next" data-a="step" data-v="1" aria-label="Foto siguiente">${I.next}</button></div>
          <div class="tr-side">${[1, 2].map((i) => `<button type="button" data-a="photo" data-v="${(s.photo + i) % n}" aria-label="Ver ${at(i)[1]}">${img(at(i)[0], "")}</button>`).join("")}</div></div>
          <div class="tr-thumbs d-hs">${p.photos.map(([f, l], i) => `<button type="button" data-a="photo" data-v="${i}" aria-pressed="${i === s.photo}" aria-label="Ver ${l}">${img(f, "")}</button>`).join("")}</div>`;
      },
      aside: () => {
        const p = prop();
        if (!p) return "";
        if (s.sent) return `<div class="d-result"><h4>Así te llega el interesado</h4>
          ${chat("WhatsApp de la inmobiliaria", [`<b>${s.sent === "visita" ? "Visita coordinada" : "Consulta nueva"}</b>`, `Ref. ${p.id}: ${p.n}`, `${usd(p.p)}, ${p.z}`, ...(s.sent === "visita" ? [`${longDate(days[s.day])}, ${s.hour}`] : ["Quiere más información"]), "", "Carolina S., 099 000 000", `<i>Vio ${s.seen.size} ${s.seen.size === 1 ? "foto" : "fotos"}${s.fav.has(p.id) ? " y guardó la propiedad" : ""}</i>`])}
          <p>Sabés quién es, qué propiedad mira y cuánto le interesa antes de atender. Ya vio fotos, precio y medidas, así que la visita arranca con el interés confirmado.</p>
          <button type="button" class="d-btn d-btn-line" data-a="unsend" data-v="">Volver a la ficha</button></div>`;
        return `<div class="tr-agent">${img("prop-agente", "Agente inmobiliaria")}<div><b>Valeria Montes</b><span>Asesora de esta propiedad</span></div></div>
          <button type="button" class="d-btn d-btn-full" data-a="ask" data-v="">Consultar por WhatsApp</button>
          <h5>O coordiná una visita</h5>${dayStrip(days, s.day, "day")}
          <div class="d-slots">${HOURS.map((h) => `<button type="button" data-a="hour" data-v="${h}" aria-pressed="${h === s.hour}">${h}</button>`).join("")}</div>
          <button type="button" class="d-btn d-btn-line d-btn-full" data-a="visit" data-v=""${s.hour ? "" : " disabled"}>${s.hour ? `Visitar ${DAYS[days[s.day].getDay()]} ${days[s.day].getDate()}, ${s.hour}` : "Elegí un horario"}</button>`;
      },
    };
    const show = (i, a) => { s.photo = i; s.seen.add(i); a.paint("gallery"); if (s.sent) a.paint("aside"); };
    const resetFilters = (op) => { s.op = op; s.type = "Todas"; s.dorm = 1; s.max = RANGE[op][1]; };
    const actions = {
      tab: (v, a) => { resetFilters(v); s.open = null; s.onlyFav = false; a.paint("nav", "main"); a.toTop(); },
      favs: (v, a) => { s.onlyFav = true; s.open = null; a.paint("nav", "main"); a.toTop(); },
      type: (v, a) => { s.type = v; a.paint("filters", "results"); },
      more: (v, a) => { s.more = !s.more; a.paint("filters"); },
      dorm: (v, a) => { s.dorm = +v; a.paint("filters", "results"); },
      max: (v, a) => { s.max = +v; a.paint("max", "results"); },
      clear: (v, a) => { resetFilters(s.op); s.onlyFav = false; a.paint("nav", "main"); },
      fav: (v, a) => { if (s.fav.has(v)) s.fav.delete(v); else s.fav.add(v); a.paint("nav", s.open ? "gallery" : "results"); },
      open: (v, a) => { s.open = v; s.photo = 0; s.seen = new Set([0]); s.hour = null; s.sent = null; a.paint("nav", "main"); a.toTop(); },
      peek: (v, a) => { actions.open("1042", a); show(+v, a); },
      ent: (v, a) => { s.ent = +v; a.paint("ent", "quota"); },
      yrs: (v, a) => { s.yrs = +v; a.paint("yrs", "quota"); },
      back: (v, a) => { s.open = null; a.paint("nav", "main"); a.toTop(); },
      photo: (v, a) => show(+v, a),
      step: (v, a) => { const n = prop().photos.length; show((s.photo + +v + n) % n, a); },
      day: (v, a) => { s.day = +v; a.paint("aside"); },
      hour: (v, a) => { s.hour = v; a.paint("aside"); },
      ask: (v, a) => { s.sent = "consulta"; a.paint("aside"); a.reach(".tr-aside"); },
      visit: (v, a) => { s.sent = "visita"; a.paint("aside"); a.reach(".tr-aside"); },
      sell: (v, a) => { s.sell = true; a.paint("results"); },
      unsend: (v, a) => { s.sent = null; s.hour = null; a.paint("aside"); },
    };
    const api = mount(root, `<header class="d-nav"><span class="d-logo">Terra</span><div class="d-nav-r" data-r="nav"></div></header><div data-r="main"></div>`,
      views, (a, v, api) => actions[a] && actions[a](v, api));
    /* las fotos de la ficha se pasan deslizando el dedo */
    let x0 = null;
    root.addEventListener("touchstart", (e) => { x0 = e.target.closest(".tr-gal .tr-main") ? e.touches[0].clientX : null; }, { passive: true });
    root.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) actions.step(dx < 0 ? 1 : -1, api);
    }, { passive: true });
  }

  /* ==========================================================
     CLÍNICA: agenda con días libres y completos
     ========================================================== */
  function lumina(root) {
    const PROS = {
      ines: { n: "Dra. Inés Varela", r: "Dermatología", f: "clinica-dra", b: "Consulta clínica, control de lunares y tratamiento del acné." },
      martin: { n: "Dr. Martín Olivera", r: "Medicina estética", f: "clinica-dr", b: "Láser y tratamientos faciales con criterio médico." },
      lucia: { n: "Lucía Pereyra", r: "Cosmetología", f: "clinica-esteticista", b: "Limpieza profunda, hidratación y cuidado posterior." },
    };
    const TREAT = [
      { id: "consulta", n: "Consulta dermatológica", f: "clinica-consulta", min: 30, p: 2800, pros: ["ines", "martin"], d: "Evaluación completa de la piel y control de lunares.", prep: "Vení sin maquillaje." },
      { id: "facial", n: "Limpieza facial profunda", f: "clinica-facial", min: 60, p: 2400, pros: ["lucia"], d: "Higiene, extracción e hidratación según tu tipo de piel.", prep: "Evitá el sol 24 horas antes." },
      { id: "laser", n: "Depilación láser", f: "clinica-laser", min: 45, p: 1900, pros: ["martin", "lucia"], d: "Sesión por zona, con evaluación previa incluida.", prep: "Rasurá la zona el día anterior." },
      { id: "plan", n: "Plan de cuidado de la piel", f: "clinica-serum", min: 40, p: 2200, pros: ["ines", "lucia"], d: "Rutina personalizada y seguimiento a los 30 días.", prep: "Traé los productos que usás." },
    ];
    const HOURS = ["09:00", "09:45", "10:30", "11:15", "14:00", "14:45", "15:30", "16:15", "17:00", "17:45"];
    const now = new Date(); now.setHours(0, 0, 0, 0);
    const left = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate();
    const s = { tab: "agenda", t: "facial", pro: "lucia", off: left < 12 ? 1 : 0, day: null, hour: null, done: false, step: 1 };
    const treat = () => TREAT.find((t) => t.id === s.t);
    const month = () => new Date(now.getFullYear(), now.getMonth() + s.off, 1);
    const status = (d) => d <= now ? "past" : d.getDay() === 0 || isHoliday(d) ? "closed" : hash(d.toDateString() + s.pro) % 10 < 4 ? "full" : "free";
    const hourTaken = (h) => hash(s.day.toDateString() + s.pro + h) % 10 < 4;
    const freeHours = () => { const l = HOURS.filter((h) => !hourTaken(h)); return l.length ? l : ["10:30", "15:30"]; };

    const views = {
      nav: () => `<div class="d-tabs">${tabs([["agenda", "Reservar turno", I.cal], ["tratamientos", "Tratamientos", I.drop], ["equipo", "Equipo", I.team]], s.tab)}</div>`,
      main: () => s.tab === "tratamientos" ? `<div class="d-view lu-pad"><h3>Tratamientos</h3><div class="lu-treats">${TREAT.map((t) => `
          <article>${img(t.f, "")}<div><h4>${t.n}</h4><p>${t.d}</p><p class="lu-meta"><b>${money(t.p)}</b><span>${t.min} min</span></p><button type="button" class="d-btn" data-a="pick" data-v="${t.id}">Reservar turno</button></div></article>`).join("")}</div></div>`
        : s.tab === "equipo" ? `<div class="d-view lu-pad"><h3>Quiénes te atienden</h3><div class="lu-team">${Object.entries(PROS).map(([k, p]) => `
          <article>${img(p.f, p.n)}<h4>${p.n}</h4><b>${p.r}</b><p>${p.b}</p><button type="button" class="d-btn d-btn-line" data-a="withPro" data-v="${k}">Ver su agenda</button></article>`).join("")}</div></div>`
        : `<div class="d-view"><div class="lu-hero"><div><h3>Tu turno, en un minuto.</h3><p>Elegí el tratamiento, mirá los días libres y confirmá. Sin llamar y a cualquier hora.</p></div>${img("clinica-recepcion", "Recepción de la clínica")}</div>
          <div data-r="agenda">${views.agenda()}</div></div>`,
      agenda: () => s.done ? views.done() : `<div class="lu-book s${s.step}">${steps(["Tratamiento", "Día y hora", "Confirmar"], s.step, s.hour ? 3 : 2)}
          <div class="lu-left"><h5>1. Tratamiento</h5><div class="lu-list">${TREAT.map((t) => `<button type="button" data-a="treat" data-v="${t.id}" aria-pressed="${t.id === s.t}">${img(t.f, "")}<span><b>${t.n}</b><i>${t.min} min, ${money(t.p)}</i></span></button>`).join("")}</div>
            <h5><span class="d-n">2. </span>Profesional</h5><div class="lu-list lu-pros">${treat().pros.map((k) => `<button type="button" data-a="pro" data-v="${k}" aria-pressed="${k === s.pro}">${img(PROS[k].f, "")}<span><b>${PROS[k].n}</b><i>${PROS[k].r}</i></span></button>`).join("")}</div><button type="button" class="d-ph d-btn d-btn-full" data-a="go" data-v="2">Elegir día y hora</button></div>
          <div class="lu-cal"><h5>3. Día y hora</h5><div class="lu-month"><button type="button" data-a="month" data-v="-1" aria-label="Mes anterior"${s.off === 0 ? " disabled" : ""}>${I.back}</button><b>${MONTHS[month().getMonth()]} ${month().getFullYear()}</b><button type="button" data-a="month" data-v="1" aria-label="Mes siguiente"${s.off >= 2 ? " disabled" : ""}>${I.next}</button></div>
            ${calendar()}
            <p class="lu-legend"><span class="ok">Con turnos</span><span class="no">Completo</span><span class="off">Cerrado</span></p></div>
          <div class="lu-right" aria-live="polite">${s.day ? `<h5 class="lu-when">${longDate(s.day)}</h5><div class="d-slots lu-hours">${freeHours().map((h) => `<button type="button" data-a="hour" data-v="${h}" aria-pressed="${h === s.hour}">${h}</button>`).join("")}</div>` : `<h5 class="lu-when">Horarios</h5><p class="d-empty">Tocá un día en verde para ver los horarios libres.</p>`}
            <div class="d-ph lu-sumtop">${img(PROS[s.pro].f, "")}<div><b>${s.day ? longDate(s.day) : ""}</b><span>${s.hour || ""} h, ${treat().min} minutos</span></div></div>
            <dl class="d-sum"><div><dt>${treat().n}</dt><dd>${money(treat().p)}</dd></div><div><dt>Con</dt><dd>${PROS[s.pro].n}</dd></div><div><dt>Preparación</dt><dd>${treat().prep}</dd></div></dl>
            <button type="button" class="d-btn d-btn-full" data-a="confirm" data-v=""${s.hour ? "" : " disabled"}>${s.hour ? `Confirmar ${s.hour}` : s.day ? "Elegí un horario" : "Elegí un día"}</button></div></div>`,
      done: () => {
        const rows = [...new Set([...HOURS.filter((h) => !freeHours().includes(h)), s.hour])].sort();
        return `<div class="lu-done" aria-live="polite"><div class="lu-day"><h4>Así queda en tu agenda</h4><p>${PROS[s.pro].n}, ${longDate(s.day)}</p>
            <ol>${rows.map((h) => h === s.hour ? `<li class="new"><b>${h}</b><span>Carolina S.<i>${treat().n}, ${treat().min} min</i></span><em>Nuevo</em></li>` : `<li><b>${h}</b><span>Turno ocupado</span></li>`).join("")}</ol></div>
          <div class="d-result"><h4>Y esto recibe el paciente</h4>${chat("WhatsApp de la clínica", [`Hola Carolina, tu turno quedó confirmado: <b>${longDate(s.day)}, ${s.hour}</b>, con ${PROS[s.pro].n}.`, "", treat().prep, "", "<i>24 horas antes te enviamos un recordatorio. Si no podés venir, reprogramás desde el mismo mensaje.</i>"])}
          <p>La recepción no atendió una llamada, y si el paciente cancela, el horario vuelve a aparecer en verde para otro.</p>
          <button type="button" class="d-btn d-btn-line" data-a="again" data-v="">Reservar otro turno</button></div></div>`;
      },
    };
    function calendar() {
      const m = month(), pad = (m.getDay() + 6) % 7, n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
      const LABEL = { free: "con turnos", full: "completo", closed: "cerrado", past: "no disponible" };
      let cells = "";
      for (let i = 0; i < pad; i++) cells += "<span></span>";
      for (let i = 1; i <= n; i++) {
        const d = new Date(m.getFullYear(), m.getMonth(), i), st = status(d);
        const sel = s.day && s.day.getTime() === d.getTime();
        cells += `<button type="button" class="${st}" data-a="day" data-v="${i}"${st === "free" ? ` aria-pressed="${!!sel}"` : " disabled"} aria-label="${longDate(d)}, ${LABEL[st]}">${i}</button>`;
      }
      return `<div class="lu-grid"><i>L</i><i>M</i><i>M</i><i>J</i><i>V</i><i>S</i><i>D</i>${cells}</div>`;
    }
    const clear = () => { s.day = null; s.hour = null; s.done = false; };
    const setTreat = (v) => { s.t = v; if (!treat().pros.includes(s.pro)) s.pro = treat().pros[0]; clear(); };
    const actions = {
      tab: (v, a) => { s.tab = v; a.paint("nav", "main"); a.toTop(); },
      pick: (v, a) => { setTreat(v); s.step = 2; s.tab = "agenda"; a.paint("nav", "main"); a.toTop(); },
      withPro: (v, a) => { s.pro = v; if (!treat().pros.includes(v)) s.t = TREAT.find((t) => t.pros.includes(v)).id; clear(); s.step = 1; s.tab = "agenda"; a.paint("nav", "main"); a.toTop(); },
      go: (v, a) => { s.step = +v; a.paint("agenda"); a.toTop(); },
      treat: (v, a) => { setTreat(v); a.paint("agenda"); },
      pro: (v, a) => { s.pro = v; clear(); a.paint("agenda"); },
      month: (v, a) => { s.off = Math.max(0, Math.min(2, s.off + +v)); s.day = null; s.hour = null; a.paint("agenda"); },
      day: (v, a) => { const m = month(); s.day = new Date(m.getFullYear(), m.getMonth(), +v); s.hour = null; a.paint("agenda"); if (a.phone()) a.peek(".lu-right"); else if (a.root.clientWidth < 720) a.reach(".lu-right"); },
      hour: (v, a) => { s.hour = v; if (a.phone()) actions.go(3, a); else a.paint("agenda"); },
      confirm: (v, a) => { s.done = true; a.paint("agenda"); if (a.phone()) a.toTop(); else a.reach(".lu-done"); },
      again: (v, a) => { clear(); s.step = 1; a.paint("agenda"); if (a.phone()) a.toTop(); },
    };
    const top = { nav: views.nav, main: views.main, agenda: views.agenda };
    mount(root, `<header class="d-nav"><span class="d-logo">Lumina</span><div class="d-nav-r" data-r="nav"></div></header><div data-r="main"></div>`,
      top, (a, v, api) => actions[a] && actions[a](v, api));
  }

  /* ==========================================================
     ESTUDIO JURÍDICO: áreas, equipo y consulta ordenada
     ========================================================== */
  function mendez(root) {
    const TEAM = {
      beatriz: { n: "Dra. Beatriz Méndez", r: "Socia fundadora", a: "Sociedades y contratos", f: "legal-socia" },
      andres: { n: "Dr. Andrés Rocha", r: "Socio", a: "Laboral e inmobiliario", f: "legal-socio" },
      camila: { n: "Dra. Camila Suárez", r: "Abogada", a: "Familia y sucesiones", f: "legal-abogada" },
    };
    const AREAS = [
      { id: "contratos", n: "Empresas y contratos", f: "legal-firma", w: "beatriz", d: "Acuerdos claros antes de firmar, y respaldo cuando algo no se cumple.", when: ["Vas a abrir una sociedad o sumar un socio", "Tenés que firmar un contrato y querés revisarlo", "Un cliente o proveedor no cumplió"], docs: ["Contrato o borrador", "Datos de la empresa", "Correos o mensajes relacionados"] },
      { id: "laboral", n: "Derecho laboral", f: "legal-escritorio", w: "andres", d: "Asesoramiento a empresas y trabajadores, con prioridad en resolver sin llegar a juicio.", when: ["Te despidieron o vas a desvincular a alguien", "Recibiste una citación", "Hay diferencias en salario u horas"], docs: ["Recibos de sueldo", "Contrato de trabajo", "Citación o telegrama, si hay"] },
      { id: "familia", n: "Familia y sucesiones", f: "legal-sala", w: "camila", d: "Decisiones difíciles, tratadas con discreción y pasos concretos.", when: ["Estás por iniciar un divorcio", "Necesitás acordar tenencia o visitas", "Falleció un familiar y hay bienes"], docs: ["Cédula de los involucrados", "Partidas", "Listado de bienes"] },
      { id: "inmueble", n: "Inmuebles y alquileres", f: "legal-fachada", w: "andres", d: "Compraventas, arrendamientos y conflictos entre propietarios e inquilinos.", when: ["Vas a comprar o vender", "Tu inquilino dejó de pagar", "Hay un conflicto en el edificio"], docs: ["Contrato de alquiler o boleto", "Recibos de pago", "Título de propiedad"] },
    ];
    const URG = [["plazo", "Tengo un plazo o una citación", "Alta: responder hoy"], ["mes", "Necesito resolverlo este mes", "Media"], ["info", "Quiero asesorarme antes de decidir", "Normal"]];
    const MODE = ["En el estudio", "Videollamada"];
    const days = nextDays(6, [0, 6]);
    const HOURS = ["09:30", "11:00", "14:30", "16:00", "17:30"];
    const STAGES = [
      ["Consulta inicial", "Listo", "Definimos el objetivo y el costo total antes de empezar."],
      ["Revisión de documentos", "Listo", "Contrato, recibos y mensajes, analizados y ordenados."],
      ["Intimación enviada", "Listo", "La otra parte ya fue notificada. Corre el plazo para responder."],
      ["Audiencia de conciliación", longDate(days[4]), "Te acompaña la Dra. Méndez. Llevá tu cédula; el resto lo tenemos nosotros."],
      ["Acuerdo y cierre", "Pendiente", "Recibís el documento final firmado y una copia digital."],
    ];
    const s = { tab: "areas", area: "contratos", urg: null, mode: 0, day: 0, hour: null, done: false, stage: 3, step: 1 };
    const area = () => AREAS.find((x) => x.id === s.area);
    const pro = () => TEAM[area().w];
    const busy = (d, h) => hash(days[d].toDateString() + h + area().w) % 10 < 3;
    const firstFree = () => { for (let d = 0; d < days.length; d++) for (const h of HOURS) if (!busy(d, h)) return [d, h]; return [0, HOURS[0]]; };
    const answered = () => 1 + (s.urg ? 1 : 0) + (s.hour ? 1 : 0);
    const WORDS = ["Contratos", "Laboral", "Familia", "Sucesiones", "Inmuebles", "Sociedades"].map((w) => `<i>${w}</i>`).join("");

    const views = {
      nav: () => `<div class="d-tabs">${tabs([["areas", "Inicio", I.home], ["equipo", "Equipo", I.team], ["consulta", "Agendar consulta", I.cal]], s.tab)}</div>`,
      main: () => s.tab === "areas" ? views.home()
        : s.tab === "equipo" ? `<div class="d-view me-pad me-lit" data-glow><h3>Quién va a <em>llevar tu caso.</em></h3><p class="me-lead">Hablás siempre con la misma persona, desde la primera consulta hasta el cierre.</p><div class="me-team d-hs">${Object.entries(TEAM).map(([k, p]) => `<article class="d-rise">${img(p.f, p.n)}<div><b>${p.a}</b><h4>${p.n}</h4><p>${p.r}</p><button type="button" class="d-btn d-btn-line" data-a="withPro" data-v="${k}">Agendar con ${p.n.split(" ")[1]}</button></div></article>`).join("")}</div></div>`
        : `<div class="d-view me-consult me-lit" data-glow data-r="consult">${views.consult()}</div>`,
      home: () => {
        const [d, h] = firstFree();
        return `<div class="d-view">
          <section class="me-hero me-lit" data-glow>
            <div class="me-words" aria-hidden="true"><div>${WORDS}${WORDS}</div></div>
            <div class="me-copy"><h3>Entendé tu situación <em>antes de dar el próximo paso.</em></h3>
              <p>Contratos, trabajo, familia e inmuebles. Te decimos qué opciones tenés, cuánto cuesta cada una y qué conviene hacer primero.</p>
              <div class="d-row"><button type="button" class="d-btn" data-a="tab" data-v="consulta">Agendar consulta</button><button type="button" class="d-btn d-btn-line" data-a="goAreas" data-v="">En qué te ayudamos</button></div></div>
            <div class="me-art"><span class="me-ring" aria-hidden="true"></span>
              <div class="me-pic">${img("legal-reunion", "Reunión con un cliente en el estudio")}</div>
              <div class="me-pic2">${img("legal-columnas", "")}</div>
              <button type="button" class="me-next" data-a="quick" data-v=""><span class="me-live"></span><span><i>Próximo horario libre</i><b>${longDate(days[d])}, ${h}</b></span>${I.next}</button></div>
          </section>
          <ul class="me-facts"><li>${I.check}Primera consulta de 40 minutos</li><li>${I.check}Honorarios acordados por escrito</li><li>${I.check}En el estudio o por videollamada</li></ul>
          <section class="me-sec me-areas"><div class="me-top d-rise"><h3>¿Qué te está pasando?</h3><p>Elegí el tema y vas a ver cuándo conviene consultar y quién te atiende.</p></div>
            <div class="me-panels d-rise">${AREAS.map((x) => { const p = TEAM[x.w], on = x.id === s.area; return `<article class="me-panel${on ? " on" : ""}" data-id="${x.id}">${img(x.f, "")}
              <button type="button" class="me-open" data-a="area" data-v="${x.id}" aria-expanded="${on}"><span>${x.n}</span>${I.plus}</button>
              <div class="me-body"${on ? "" : " inert"}><div><h4>${x.n}</h4><p>${x.d}</p><div class="me-who">${img(p.f, "")}<span><b>${p.n}</b><i>${p.r}</i></span></div><button type="button" class="d-btn" data-a="consultArea" data-v="${x.id}">Consultar por este tema</button></div>
              <div><h5>Consultanos si</h5><ul>${x.when.map((w) => `<li>${w}</li>`).join("")}</ul></div></div></article>`; }).join("")}</div></section>
          <section class="me-sec me-track me-lit" data-glow><div class="d-rise"><h3>Tu caso, <em>siempre a la vista.</em></h3><p>Entrás con tu cédula y ves en qué etapa está, qué falta y cuál es la próxima fecha. Sin llamar para preguntar.</p><button type="button" class="d-btn d-btn-line" data-a="tab" data-v="equipo">Conocer al equipo</button></div>
            <div class="me-card d-rise" data-r="track" aria-live="polite">${views.track()}</div></section></div>`;
      },
      track: () => `<div class="me-card-top"><span><i>Expediente 118</i><b>Contrato de arrendamiento</b></span><mark>En curso</mark></div>
          <ol style="--at:${s.stage}">${STAGES.map(([n, st, d], i) => `<li class="${i < 3 ? "ok" : i === 3 ? "now" : ""}${i === s.stage ? " sel" : ""}"><button type="button" data-a="stage" data-v="${i}" aria-expanded="${i === s.stage}"><span class="me-dot">${i < 3 ? I.check : ""}</span><b>${n}</b><i>${st}</i></button>${i === s.stage ? `<p>${d}</p>` : ""}</li>`).join("")}</ol>`,
      consult: () => `<div class="me-form s${s.step}"><h3>Contanos <em>lo necesario.</em></h3><p>Tres respuestas alcanzan para llegar a la reunión con el tema encaminado. Es confidencial.</p>
            <div class="me-prog" role="img" aria-label="${answered()} de 3 respuestas"><i style="--p:${answered() / 3}"></i></div>
            ${steps(["Tema", "Urgencia", "Día y hora"], s.step, s.urg ? 3 : 2)}
            <div class="me-q q1"><h5>1. ¿Sobre qué es tu consulta?</h5><div class="d-chips">${AREAS.map((x) => `<button type="button" data-a="topic" data-v="${x.id}" aria-pressed="${x.id === s.area}">${x.n}</button>`).join("")}</div></div>
            <div class="me-q q2"><h5>2. ¿Qué tan urgente es?</h5><div class="me-opts">${URG.map(([v, l]) => `<button type="button" data-a="urg" data-v="${v}" aria-pressed="${v === s.urg}">${l}</button>`).join("")}</div></div>
            <div class="me-q q3"><h5>3. ¿Cuándo y cómo?</h5><div class="d-seg">${MODE.map((m, i) => `<button type="button" data-a="mode" data-v="${i}" aria-pressed="${i === s.mode}">${m}</button>`).join("")}</div>
            ${dayStrip(days, s.day, "day")}<div class="d-slots">${HOURS.map((h) => busy(s.day, h) ? `<button type="button" disabled aria-label="${h}, ocupado">${h}</button>` : `<button type="button" data-a="hour" data-v="${h}" aria-pressed="${h === s.hour}">${h}</button>`).join("")}</div>
            <button type="button" class="d-btn d-btn-full" data-a="confirm" data-v=""${s.urg && s.hour ? "" : " disabled"}>${s.urg && s.hour ? "Agendar y abonar la consulta" : "Completá los tres pasos"}</button></div></div>
          <div class="me-paper${s.done ? " done" : ""}" aria-live="polite"><h4>${s.done ? "Así llega el caso al estudio" : "Tu consulta"}</h4>
            <dl><div><dt>Tema</dt><dd>${area().n}</dd></div>
              <div><dt>Prioridad</dt><dd>${s.urg ? `<mark class="${s.urg}">${URG.find((u) => u[0] === s.urg)[2]}</mark>` : "Sin definir"}</dd></div>
              <div><dt>Atiende</dt><dd class="me-att">${img(pro().f, "")}${pro().n}</dd></div>
              <div><dt>Reunión</dt><dd>${s.hour ? `${longDate(days[s.day])}, ${s.hour}. ${MODE[s.mode]}.` : "Sin definir"}</dd></div>
              <div><dt>Honorarios</dt><dd>${money(3200)}, ${s.done ? "abonados al reservar" : "se abonan al reservar"}</dd></div></dl>
            <h5>Documentos para traer</h5><ul>${area().docs.map((x) => `<li>${I.check}${x}</li>`).join("")}</ul>
            ${s.done ? `<p>El abogado entra a la reunión con el tema, la urgencia y los papeles ya pedidos. Y la consulta está paga: filtra a los curiosos y reduce las ausencias.</p><button type="button" class="d-btn" data-a="again" data-v="">Hacer otra consulta</button>` : ""}</div>`,
    };
    const toConsult = (a, step = 1) => { s.tab = "consulta"; s.done = false; s.step = step; a.paint("nav", "main"); a.toTop(); };
    const actions = {
      tab: (v, a) => { s.tab = v; s.done = false; s.step = 1; a.paint("nav", "main"); a.toTop(); },
      go: (v, a) => { s.step = +v; a.paint("consult"); a.toTop(); },
      goAreas: (v, a) => a.reach(".me-areas"),
      quick: (v, a) => { [s.day, s.hour] = firstFree(); toConsult(a); },
      consultArea: (v, a) => { s.area = v; s.hour = null; toConsult(a, 2); },
      /* los paneles se abren sin repintar, para que el movimiento sea continuo */
      area: (v, a) => {
        s.area = v; s.hour = null;
        a.root.querySelectorAll(".me-panel").forEach((p) => {
          const on = p.dataset.id === v;
          p.classList.toggle("on", on);
          p.querySelector(".me-open").setAttribute("aria-expanded", String(on));
          p.querySelector(".me-body").inert = !on;
        });
      },
      stage: (v, a) => { s.stage = +v; a.paint("track"); },
      topic: (v, a) => { s.area = v; s.hour = null; s.done = false; s.step = 2; a.paint("consult"); },
      withPro: (v, a) => { s.area = AREAS.find((x) => x.w === v).id; s.hour = null; toConsult(a); },
      urg: (v, a) => { s.urg = v; s.done = false; s.step = 3; a.paint("consult"); },
      mode: (v, a) => { s.mode = +v; a.paint("consult"); },
      day: (v, a) => { s.day = +v; s.hour = null; s.done = false; a.paint("consult"); },
      hour: (v, a) => { s.hour = v; s.done = false; a.paint("consult"); },
      confirm: (v, a) => { s.done = true; a.paint("consult"); if (a.phone()) a.toTop(); else a.reach(".me-paper"); },
      again: (v, a) => { s.done = false; s.urg = null; s.hour = null; s.step = 1; a.paint("consult"); a.toTop(); },
    };
    const top = { nav: views.nav, main: views.main, track: views.track, consult: views.consult };
    mount(root, `<header class="d-nav"><span class="d-logo"><span class="me-seal" aria-hidden="true">M</span>Méndez <i>&amp;</i> Asociados</span><div class="d-nav-r" data-r="nav"></div></header><div data-r="main"></div>`,
      top, (a, v, api) => actions[a] && actions[a](v, api));
  }

  /* arranque + vista escritorio / celular -------------------- */
  const DEMOS = { resto, terra, lumina, mendez };
  document.querySelectorAll("[data-demo]").forEach((root) => {
    /* versión de celular: depende del ancho del marco, no de la pantalla */
    const fit = () => root.classList.toggle("ph", root.clientWidth > 0 && root.clientWidth <= 560);
    fit();
    DEMOS[root.dataset.demo](root);
    if ("ResizeObserver" in window) new ResizeObserver(fit).observe(root); else window.addEventListener("resize", fit);
    /* en celular la barra de la maqueta entra recién cuando la maqueta ocupa casi media pantalla;
       mientras está abajo, el botón de WhatsApp del sitio se aparta */
    if ("IntersectionObserver" in window) {
      let entered = false, low = false;
      const sync = () => { root.classList.toggle("bar-off", !entered); document.documentElement.classList.toggle("demo-on", entered && low); };
      const last = (l) => l[l.length - 1];
      new IntersectionObserver((l) => { const e = last(l); entered = e.isIntersecting || e.boundingClientRect.top < 0; sync(); }, { rootMargin: "0px 0px -42% 0px" }).observe(root);
      new IntersectionObserver((l) => { low = last(l).isIntersecting; sync(); }, { rootMargin: "-86% 0px 0px 0px" }).observe(root);
    }
    const sec = root.closest(".demo-sec");
    const frame = root.closest(".demo-frame");
    if (!sec || !frame) return;
    sec.querySelectorAll("[data-device]").forEach((b) => b.addEventListener("click", () => {
      const phone = b.dataset.device === "phone";
      frame.classList.toggle("is-phone", phone);
      root.toggleAttribute("data-lenis-prevent", phone);
      root.scrollTop = 0;
      sec.querySelectorAll("[data-device]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    }));
  });
})();
