/* Morand : la carte du monde, partagée par « Épingle sur la carte » et l'atlas (/capitales/, carte.js) et par le duel sur la
   carte (/capitales/duel/). MorandCarteVue(svg, options) dessine /capitales/carte.json dans svg (style carte ancienne : mer
   dégradée, halo le long des côtes, quelques vagues) et gère la vue : un doigt (ou la souris) déplace la carte ; deux doigts
   zooment et déplacent à la fois ; molette et pavé tactile zooment. Un simple toucher appelle options.toucher(x, y, cx, cy) :
   (x, y) en unités de carte, (cx, cy) à l'écran. Les éléments du calque (options.calque : son id) gardent leur taille à
   l'écran : data-r (rayon), data-trait (épaisseur), data-l, data-h, data-px, data-py (image de l'épingle, pointe sur px, py),
   data-echelle (un groupe dessiné en pixels, son origine sur data-px, data-py).
   Carte : /capitales/carte.json (produit par outils/capitales/carte.py), chargée une seule fois par page. */
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  let donnees = null, numero = 0;   // carte.json (une promesse, pour toute la page)
  const lireCarte = () => donnees || (donnees = fetch("/capitales/carte.json").then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .catch(e => { donnees = null; throw e; }));

  // Distance en km entre deux points [lat, lon] (grand cercle).
  function km(a, b) {
    const r = Math.PI / 180, dLa = (b[0] - a[0]) * r, dLo = (b[1] - a[1]) * r;
    const h = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLo / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
  }

  window.MorandCarteVue = function (svg, options = {}) {
    let CARTE = null, cadre = null, vb = null, calque = null, pret = null;
    const id = "cp-mer-degrade" + (numero++ ? "-" + numero : "");
    const versXY = (lat, lon) => [(lon + 180) / 360 * CARTE.largeur, (90 - lat) / 180 * CARTE.hauteur];
    const versLL = (x, y) => [90 - y / CARTE.hauteur * 180, x / CARTE.largeur * 360 - 180];

    /* ---------- Dessin ---------- */
    function charger() {
      return pret || (pret = lireCarte().then(c => {
        CARTE = c; cadre = { x: c.cadre[0], y: c.cadre[1], w: c.cadre[2], h: c.cadre[3] };
        const defs = el("defs", {});
        const deg = el("radialGradient", { id, cx: "50%", cy: "50%", r: "75%" });
        deg.appendChild(el("stop", { offset: "0%", "stop-color": "#d6e6e0" })); deg.appendChild(el("stop", { offset: "100%", "stop-color": "#b7cfc7" }));
        defs.appendChild(deg); svg.appendChild(defs);
        svg.appendChild(el("rect", { class: "cp-mer", x: -500, y: -500, width: c.largeur + 1000, height: c.hauteur + 1000, fill: `url(#${id})` }));
        const tous = [c.autres, ...Object.values(c.pays)];
        for (const classe of ["cp-halo cp-halo-large", "cp-halo"]) {
          const h = el("g", { class: classe });
          for (const d of tous) h.appendChild(el("path", { d }));
          svg.appendChild(h);
        }
        const vagues = el("g", { class: "cp-vagues" });
        for (const [lo, la] of [[-150, 30], [-128, -28], [-38, 26], [-25, -30], [70, -22], [88, -45], [160, 5], [-90, -15]]) {
          const [x, y] = versXY(la, lo);
          for (const dy of [0, 4]) vagues.appendChild(el("path", { d: `M${x - 12} ${y + dy}q3 -3 6 0t6 0t6 0t6 0` }));
        }
        svg.appendChild(vagues);
        const g = el("g", { class: "cp-terres" });
        g.appendChild(el("path", { class: "cp-terre", d: c.autres }));
        for (const [n, d] of Object.entries(c.pays)) g.appendChild(el("path", { class: "cp-terre", d, "data-pays": n }));
        svg.appendChild(g);
        calque = el("g", { id: options.calque || "cp-calque" });
        svg.appendChild(calque);
        return c;
      }).catch(e => { pret = null; throw e; }));
    }

    /* ---------- Vue (viewBox), déplacement et zoom ---------- */
    function rapport() { const r = svg.getBoundingClientRect(); return r.width > 0 && r.height > 0 ? r.width / r.height : 2; }   // carte cachée : rapport par défaut
    function borner(v) {
      const a = rapport(), wMax = Math.max(cadre.w, cadre.h * a), wMin = cadre.w / 60;
      v.w = Math.min(wMax, Math.max(wMin, v.w)); v.h = v.w / a;
      const cx = Math.min(cadre.x + cadre.w, Math.max(cadre.x, v.x + v.w / 2)), cy = Math.min(cadre.y + cadre.h, Math.max(cadre.y, v.y + v.h / 2));
      if (v.w >= cadre.w) v.x = cadre.x + cadre.w / 2 - v.w / 2; else v.x = Math.min(cadre.x + cadre.w - v.w, Math.max(cadre.x, cx - v.w / 2));
      if (v.h >= cadre.h) v.y = cadre.y + cadre.h / 2 - v.h / 2; else v.y = Math.min(cadre.y + cadre.h - v.h, Math.max(cadre.y, cy - v.h / 2));
      return v;
    }
    const unite = () => vb.w / Math.max(1, svg.getBoundingClientRect().width);   // unités de carte par pixel à l'écran
    function appliquer() {
      if (!vb) return;
      vb = borner(vb); svg.setAttribute("viewBox", `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
      const u = unite();
      svg.style.setProperty("--u", u);
      if (!calque) return;
      calque.querySelectorAll("[data-r]").forEach(c => c.setAttribute("r", Number(c.dataset.r) * u));
      calque.querySelectorAll("[data-trait]").forEach(c => c.setAttribute("stroke-width", Number(c.dataset.trait) * u));
      // Groupes dessinés en pixels (data-echelle) : posés en (px, py), à l'échelle de l'écran.
      calque.querySelectorAll("[data-echelle]").forEach(g => g.setAttribute("transform", `translate(${g.dataset.px} ${g.dataset.py}) scale(${u})`));
      // L'épingle garde la même taille à l'écran ; sa pointe touche l'endroit choisi.
      calque.querySelectorAll("[data-l]").forEach(i => {
        const l = Number(i.dataset.l) * u, h = Number(i.dataset.h) * u;
        i.setAttribute("width", l); i.setAttribute("height", h);
        i.setAttribute("x", Number(i.dataset.px) - l / 2); i.setAttribute("y", Number(i.dataset.py) - h);
      });
    }
    const poser = v => { vb = v; appliquer(); };
    function toutVoir() { poser({ x: cadre.x, y: cadre.y, w: Math.max(cadre.w, cadre.h * rapport()), h: 0 }); }
    function zoomer(f, px, py) {
      const nw = vb.w / f, ax = px === undefined ? vb.x + vb.w / 2 : px, ay = py === undefined ? vb.y + vb.h / 2 : py;
      const nh = nw / rapport();
      poser({ x: ax - (ax - vb.x) * (nw / vb.w), y: ay - (ay - vb.y) * (nh / vb.h), w: nw, h: nh });
    }
    function versCarte(cx, cy) { const p = svg.createSVGPoint(); p.x = cx; p.y = cy; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    // Montrer tous ces points (en unités de carte), avec une marge ; haut : part de la hauteur au-dessus du centre des points
    // (0,36 : les points dans le haut de la vue, quand un encart occupe le bas de la carte).
    function cadrer(pts, haut = 0.36) {
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), a = rapport();
      const w = Math.max(x1 - x0, (y1 - y0) * 1.9 * a) * 1.8 + 90, h = w / a;
      poser({ x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - h * haut, w, h });
    }

    /* Gestes : un doigt (ou la souris) déplace la carte ; deux doigts zooment et déplacent à la fois : le point de la carte pris
       entre les doigts reste sous leur milieu. Chaque fois qu'un doigt se pose ou se lève, le geste repart de la vue actuelle
       (avant, lever un doigt ramenait la carte au zoom d'avant le pincement). Un geste à deux doigts n'est jamais un toucher. */
    const pointeurs = new Map(); let geste = null;
    function ecart() { const [a, b] = [...pointeurs.values()]; return { d: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 }; }
    function rebaser() {
      const g = { vb: { ...vb }, bouge: !!(geste && geste.bouge), multi: !!(geste && geste.multi) || pointeurs.size > 1 };
      if (pointeurs.size > 1) { const p = ecart(); g.d0 = p.d; g.m0 = versCarte(p.cx, p.cy); }
      else { const [q] = pointeurs.values(); g.depart = { x: q.x, y: q.y }; }
      geste = g;
    }
    svg.addEventListener("pointerdown", e => {
      if (!vb) return;
      svg.setPointerCapture(e.pointerId); pointeurs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointeurs.size === 1) geste = null;
      rebaser();
    });
    svg.addEventListener("pointermove", e => {
      if (!pointeurs.has(e.pointerId) || !geste) return;
      pointeurs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const r = svg.getBoundingClientRect();
      if (pointeurs.size > 1) {
        const p = ecart(), w = geste.vb.w * geste.d0 / p.d, h = w / rapport();
        geste.bouge = true;
        poser({ x: geste.m0.x - (p.cx - r.left) * w / r.width, y: geste.m0.y - (p.cy - r.top) * h / r.height, w, h }); return;
      }
      const dx = e.clientX - geste.depart.x, dy = e.clientY - geste.depart.y;
      if (!geste.bouge && Math.hypot(dx, dy) < 6) return;
      geste.bouge = true; const u = geste.vb.w / r.width;
      poser({ ...geste.vb, x: geste.vb.x - dx * u, y: geste.vb.y - dy * u });
    });
    function fin(e) {
      if (!pointeurs.has(e.pointerId)) return;
      pointeurs.delete(e.pointerId);
      if (pointeurs.size) { rebaser(); return; }   // un doigt se lève : on continue depuis la vue actuelle
      if (geste && !geste.bouge && !geste.multi && e.type === "pointerup" && options.toucher) {   // simple toucher
        const c = versCarte(e.clientX, e.clientY); options.toucher(c.x, c.y, e.clientX, e.clientY);
      }
      geste = null;
    }
    svg.addEventListener("pointerup", fin); svg.addEventListener("pointercancel", fin);
    // Molette : par crans ; pavé tactile (pincement = ctrl + molette, ou défilement à deux doigts) : en continu.
    svg.addEventListener("wheel", e => {
      if (!vb) return;
      e.preventDefault();
      const c = versCarte(e.clientX, e.clientY), d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
      zoomer(Math.exp(-Math.max(-250, Math.min(250, d)) * (e.ctrlKey ? 0.01 : 0.002)), c.x, c.y);
    }, { passive: false });
    // Safari : pas de zoom de la page par-dessus celui de la carte.
    for (const t of ["gesturestart", "gesturechange"]) svg.addEventListener(t, e => e.preventDefault());

    return {
      charger, versXY, versLL, km, rapport, unite, appliquer, poser, toutVoir, zoomer, versCarte, cadrer,
      get carte() { return CARTE; }, get calque() { return calque; }, get vue() { return vb; }
    };
  };
  window.MorandCarteVue.km = km;

  // Précision d'une épingle, selon sa distance (km) à la capitale : le mot et sa couleur (Épingle et duel sur la carte).
  window.MorandCarteVue.precision = d => d <= 50 ? { mot: "Dans le mille", classe: "cp-ok" } : d <= 300 ? { mot: "Tout près", classe: "cp-ok" }
    : d <= 1000 ? { mot: "Proche", classe: "" } : { mot: "Loin", classe: "cp-non" };

  // Révélation : chaque trait part de son épingle et file vers la capitale (traits : des <line> dont x2, y2 est la capitale) ;
  // à l'arrivée, le point de la capitale apparaît, avec une onde. Mouvement réduit demandé : tout apparaît d'un coup.
  window.MorandCarteVue.reveler = function (traits, capitale, ms = 650) {
    const onde = () => {
      if (!capitale || !capitale.parentNode) return;
      capitale.classList.remove("cp-cache"); capitale.classList.add("cp-apparait");
      const o = capitale.cloneNode(false); o.setAttribute("class", "cp-onde");   // même rayon (data-r), suit le zoom
      o.addEventListener("animationend", () => o.remove());
      capitale.parentNode.insertBefore(o, capitale);
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !traits.length) return onde();
    const fins = traits.map(t => ["x1", "y1", "x2", "y2"].map(k => Number(t.getAttribute(k))));
    traits.forEach((t, i) => { t.setAttribute("x2", fins[i][0]); t.setAttribute("y2", fins[i][1]); });
    if (capitale) capitale.classList.add("cp-cache");
    const t0 = performance.now();
    const pas = maintenant => {
      const k = Math.min(1, (maintenant - t0) / ms), e = 1 - (1 - k) ** 3;   // part vite, ralentit à l'arrivée
      traits.forEach((t, i) => { const [x1, y1, x2, y2] = fins[i]; t.setAttribute("x2", x1 + (x2 - x1) * e); t.setAttribute("y2", y1 + (y2 - y1) * e); });
      if (k < 1) requestAnimationFrame(pas); else onde();
    };
    requestAnimationFrame(pas);
  };
})();
