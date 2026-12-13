/* Morand : capitales, jeu « Épingle sur la carte » (bêta). Trois façons de jouer :
   - 10 capitales : on plante une épingle (à la tête de Morand), puis le score dépend de la distance à la capitale demandée
     (5 000 × e^(−d / 1 492,7 km), comme le barème mondial de GeoGuessr). Indices gratuits, 3 de chaque sorte par partie, dans l'ordre
     voulu : le nom du pays, le pays en or. Contours seulement sinon. Record : le total de points (tous les pays).
   - Pratique : la même chose sans fin (une fois tous les pays vus, on rebrasse), indices illimités, sans record.
   - Série : on touche le pays de la capitale demandée ; une erreur arrête la série. L'épingle compte aussi à quelques pixels du pays (le doigt n'est pas
     précis) : 10 px en mer, 4 px sur un pays voisin (des contours, ou de leurs points pour les îles sans surface comme Nauru). Tuvalu et le Vatican, sans contour : autour de la capitale. Record par liste de pays.
   Carte : /capitales/carte.json (produit par outils/capitales/carte.py). */
(function () {
  "use strict";
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const NS = "http://www.w3.org/2000/svg";
  const el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const melanger = l => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const nombre = n => Math.round(n).toLocaleString("fr-CA");
  const MANCHES = 10, MAX = 5000, INDICES = 3, TOL = 10, TOL_VOISIN = 4;   // tolérances de la série, en pixels à l'écran
  const CLE = "morand-capitales-v1";
  const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)) || { records: {} }; } catch (e) { return { records: {} }; } };
  // maj et « morand-capitales-ecrit » : pour le compte facultatif (compte/compte.js), qui envoie le progrès à la base après une pause.
  const ecrire = m => { m.maj = Date.now(); try { localStorage.setItem(CLE, JSON.stringify(m)); } catch (e) { /* navigation privée */ } document.dispatchEvent(new CustomEvent("morand-capitales-ecrit")); };

  let CARTE = null, PAYS = null, partie = null, vb = null, cadre = null, punaise = null, atlas = false;
  const svg = $("#cp-svg");
  if (!svg) return;

  /* ---------- Géographie ---------- */
  const versXY = (lat, lon) => [(lon + 180) / 360 * CARTE.largeur, (90 - lat) / 180 * CARTE.hauteur];
  const versLL = (x, y) => [90 - y / CARTE.hauteur * 180, x / CARTE.largeur * 360 - 180];
  function km(a, b) {
    const r = Math.PI / 180, dLa = (b[0] - a[0]) * r, dLo = (b[1] - a[1]) * r;
    const h = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLo / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
  }
  const points = d => Math.round(MAX * Math.exp(-d / 1492.7));

  /* ---------- Chargement ---------- */
  function charger() {
    if (CARTE) return Promise.resolve();
    return Promise.all([fetch("/capitales/carte.json").then(r => r.json()), fetch("/capitales/pays.json").then(r => r.json())]).then(([c, p]) => {
      CARTE = c; PAYS = p; cadre = { x: c.cadre[0], y: c.cadre[1], w: c.cadre[2], h: c.cadre[3] };
      // Style carte ancienne : mer dégradée, halo le long des côtes, quelques vagues.
      const defs = el("defs", {});
      const deg = el("radialGradient", { id: "cp-mer-degrade", cx: "50%", cy: "50%", r: "75%" });
      deg.appendChild(el("stop", { offset: "0%", "stop-color": "#d6e6e0" })); deg.appendChild(el("stop", { offset: "100%", "stop-color": "#b7cfc7" }));
      defs.appendChild(deg); svg.appendChild(defs);
      svg.appendChild(el("rect", { class: "cp-mer", x: -500, y: -500, width: c.largeur + 1000, height: c.hauteur + 1000, fill: "url(#cp-mer-degrade)" }));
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
      svg.appendChild(el("g", { id: "cp-calque" }));
    });
  }
  // Les pays choisis sur l'écran de réglages de la carte (gardés par capitales.js ; les listes personnelles ne s'y appliquent pas).
  function continentCarte() {
    let c = ""; try { c = ((JSON.parse(localStorage.getItem("morand-capitales-reglages")) || {}).carte || {}).continent || ""; } catch (e) { /* rien */ }
    return c.startsWith("__") ? "" : c;
  }
  const cleSerie = c => "carte-serie|" + (c || "tous");
  function recordTexte() {
    const r = lire().records, cont = continentCarte(), s = r[cleSerie(cont)];
    const t = [!cont && r.carte !== undefined ? `10 capitales : ${nombre(r.carte)} points` : "", s !== undefined ? `série : ${s} pays de suite` : ""].filter(Boolean);
    const texte = t.length ? "Records · " + t.join(" · ") : "";
    $("#cp-carte-record").textContent = texte;
    return texte;
  }
  recordTexte();
  window.MorandCarte = { recordTexte };   // l'écran de réglages de la carte (capitales.js) affiche les mêmes records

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
  function appliquer() {
    vb = borner(vb); svg.setAttribute("viewBox", `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
    const u = vb.w / Math.max(1, svg.getBoundingClientRect().width);   // unités de carte par pixel
    svg.style.setProperty("--u", u);
    $$("#cp-calque [data-r]").forEach(c => c.setAttribute("r", Number(c.dataset.r) * u));
    $$("#cp-calque [data-trait]").forEach(c => c.setAttribute("stroke-width", Number(c.dataset.trait) * u));
    // L'épingle garde la même taille à l'écran ; sa pointe touche l'endroit choisi.
    $$("#cp-calque [data-l]").forEach(i => {
      const l = Number(i.dataset.l) * u, h = Number(i.dataset.h) * u;
      i.setAttribute("width", l); i.setAttribute("height", h);
      i.setAttribute("x", Number(i.dataset.px) - l / 2); i.setAttribute("y", Number(i.dataset.py) - h);
    });
  }
  // Pendant la partie, le jeu occupe exactement la hauteur de l'écran (sans défiler).
  function hauteur() {
    const sec = $("#cp-carte-jeu"); if (sec.hidden) return;
    const haut = sec.getBoundingClientRect().top + window.scrollY;
    sec.style.setProperty("--haut-jeu", Math.max(460, window.innerHeight - haut - 12) + "px");
  }
  function toutVoir() { vb = { x: cadre.x, y: cadre.y, w: Math.max(cadre.w, cadre.h * rapport()), h: 0 }; appliquer(); }
  function zoomer(f, px, py) {
    const nw = vb.w / f, ax = px === undefined ? vb.x + vb.w / 2 : px, ay = py === undefined ? vb.y + vb.h / 2 : py;
    const nh = nw / rapport();
    vb = { x: ax - (ax - vb.x) * (nw / vb.w), y: ay - (ay - vb.y) * (nh / vb.h), w: nw, h: nh }; appliquer();
  }
  function versCarte(cx, cy) { const p = svg.createSVGPoint(); p.x = cx; p.y = cy; return p.matrixTransform(svg.getScreenCTM().inverse()); }
  function cadrer(pts) {   // montrer tous ces points (en unités de carte), avec une marge
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), a = rapport();
    // Marge généreuse, et les points placés dans le haut de la vue : l'encart du résultat occupe le bas de la carte.
    const w = Math.max(x1 - x0, (y1 - y0) * 1.9 * a) * 1.8 + 90, h = w / a;
    vb = { x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - h * 0.36, w, h }; appliquer();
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
      vb = { x: geste.m0.x - (p.cx - r.left) * w / r.width, y: geste.m0.y - (p.cy - r.top) * h / r.height, w, h }; appliquer(); return;
    }
    const dx = e.clientX - geste.depart.x, dy = e.clientY - geste.depart.y;
    if (!geste.bouge && Math.hypot(dx, dy) < 6) return;
    geste.bouge = true; const u = geste.vb.w / r.width;
    vb = { ...geste.vb, x: geste.vb.x - dx * u, y: geste.vb.y - dy * u }; appliquer();
  });
  function fin(e) {
    if (!pointeurs.has(e.pointerId)) return;
    pointeurs.delete(e.pointerId);
    if (pointeurs.size) { rebaser(); return; }   // un doigt se lève : on continue depuis la vue actuelle
    if (geste && !geste.bouge && !geste.multi && e.type === "pointerup") {   // simple toucher : épingle, ou fiche du pays (atlas)
      if (atlas) toucherAtlas(e.clientX, e.clientY);
      else { const c = versCarte(e.clientX, e.clientY); planter(c.x, c.y); }
    }
    geste = null;
  }
  svg.addEventListener("pointerup", fin); svg.addEventListener("pointercancel", fin);
  // Molette : par crans (comme avant) ; pavé tactile (pincement = ctrl + molette, ou défilement à deux doigts) : en continu.
  svg.addEventListener("wheel", e => {
    e.preventDefault();
    const c = versCarte(e.clientX, e.clientY), d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
    zoomer(Math.exp(-Math.max(-250, Math.min(250, d)) * (e.ctrlKey ? 0.01 : 0.002)), c.x, c.y);
  }, { passive: false });
  // Safari : pas de zoom de la page par-dessus celui de la carte.
  for (const t of ["gesturestart", "gesturechange"]) svg.addEventListener(t, e => e.preventDefault());
  $("#cp-zoom-plus").addEventListener("click", () => zoomer(1.6));
  $("#cp-zoom-moins").addEventListener("click", () => zoomer(1 / 1.6));
  $("#cp-zoom-tout").addEventListener("click", toutVoir);
  window.addEventListener("resize", () => { if (vb && !$("#cp-carte-jeu").hidden) { hauteur(); appliquer(); } });

  /* ---------- Partie ---------- */
  document.addEventListener("cp-carte-demarrer", e => demarrer(e.detail));   // « Commencer » sur l'écran de réglages de la carte
  const AIDE_SERIE = "Touchez le pays de cette capitale, puis validez : une erreur et la série s'arrête. Glissez pour vous déplacer, pincez ou utilisez + et − pour zoomer.";
  function demarrer(mode) {   // jouer (10 capitales), libre (pratique sans fin) ou serie (le pays, jusqu'à la première erreur)
    const cont = continentCarte();
    charger().then(() => {
      const liste = PAYS.filter(p => !cont || p.continent === cont), paquet = melanger(liste), sans = mode === "libre" ? Infinity : INDICES;
      quitterAtlas(false);
      partie = { mode, continent: cont, liste, indices: { pays: sans, or: sans }, paquet: mode === "jouer" ? paquet.slice(0, Math.min(MANCHES, liste.length)) : paquet,
        i: -1, total: 0, manches: [], serie: 0 };
      const sec = $("#cp-carte-jeu"); sec.classList.toggle("cp-mode-serie", mode === "serie");
      $("#cp-carte-aide").textContent = mode === "serie" ? AIDE_SERIE : AIDE_JEU;
      $("#cp-accueil").hidden = true; $("#cp-reglage").hidden = true; $("#cp-carte-fin").hidden = true; sec.hidden = false;
      document.body.classList.add("cp-en-jeu"); window.scrollTo(0, 0); hauteur();
      requestAnimationFrame(() => { toutVoir(); suivant(); });
    }).catch(() => { $("#cp-carte-record").textContent = "La carte n'a pas pu être chargée. Rechargez la page."; });
  }
  const moyenne = () => partie.manches.length ? Math.round(partie.total / partie.manches.length) : 0;
  function etat() {
    const n = partie.manches.length;
    $("#cp-carte-etat").textContent = partie.mode === "serie" ? `Touchez son pays · série : ${partie.serie}`
      : partie.mode === "libre" ? `Pratique libre${n ? ` · ${n} épingle${n > 1 ? "s" : ""} · moyenne ${nombre(moyenne())} points` : ""}`
      : `Capitale ${partie.i + 1} sur ${partie.paquet.length} · ${nombre(partie.total)} points`;
  }
  function suivant() {
    if (partie.mode === "serie" && partie.manches.some(m => !m.ok)) return terminer();
    partie.i++;
    if (partie.i >= partie.paquet.length) {
      if (partie.mode !== "libre") return terminer();
      // Pratique sans fin : tous les pays vus, on rebrasse (sans redemander tout de suite le dernier).
      const dernier = partie.courant.pays;
      partie.paquet = melanger(partie.liste); partie.i = 0;
      if (partie.paquet.length > 1 && partie.paquet[0].pays === dernier) partie.paquet.push(partie.paquet.shift());
    }
    // On demande la capitale principale ; pour un pays à plusieurs capitales, c'est celle-là qui compte. En série, on touche son pays.
    const q = partie.paquet[partie.i], c = CARTE.capitales[q.pays][0];
    const p = Object.assign({}, q, { capitale: { nom: c[0], la: c[1], lo: c[2] } }); partie.courant = p; partie.valide = false; punaise = null;
    p.vu = { pays: false, or: false };
    $("#cp-carte-pays").textContent = `Où se trouve ${p.capitale.nom} ?`;
    $("#cp-carte-indice").textContent = ""; $("#cp-carte-indice").hidden = true;
    etat();
    $("#cp-carte-retour").hidden = true; $("#cp-carte-valider").disabled = true; $("#cp-carte-valider").hidden = false; $("#cp-carte-suivant").hidden = true;
    $("#cp-calque").innerHTML = "";
    $$(".cp-terre.cp-or, .cp-terre.cp-revele").forEach(e => e.classList.remove("cp-or", "cp-revele"));
    boutonsIndices();
    toutVoir(); $("#cp-carte-pays").focus({ preventScroll: true });
  }
  /* ---------- Indices : nom du pays, puis pays en or ---------- */
  function boutonsIndices() {
    const p = partie.courant, r = partie.indices, fini = partie.valide;
    const bp = $("#cp-indice-pays"), bo = $("#cp-indice-or");
    bp.disabled = fini || p.vu.pays || r.pays <= 0;
    bo.disabled = fini || p.vu.or || r.or <= 0;
    for (const k of ["pays", "or"]) $(`[data-reste-carte=${k}]`).textContent = Number.isFinite(r[k]) ? `(${r[k]})` : "";   // illimités en pratique
  }
  $("#cp-indice-pays").addEventListener("click", () => {
    const p = partie && partie.courant; if (!p || partie.valide || p.vu.pays || partie.indices.pays <= 0) return;
    p.vu.pays = true; partie.indices.pays--;
    const i = $("#cp-carte-indice"); i.textContent = `Pays : ${p.pays}`; i.hidden = false;
    boutonsIndices();
  });
  $("#cp-indice-or").addEventListener("click", () => {
    const p = partie && partie.courant; if (!p || partie.valide || p.vu.or || partie.indices.or <= 0) return;
    p.vu.or = true; partie.indices.or--;
    marquer(p.pays); boutonsIndices();
  });
  const terre = nom => $(`.cp-terre[data-pays="${CSS.escape(nom)}"]`);
  function marquer(nom) {   // le pays en or
    const t = terre(nom); if (t) { t.classList.add("cp-or"); return; }
    // Tuvalu, Vatican : trop petits pour un contour ; un anneau dont le centre est un peu décalé de la capitale
    const c = CARTE.capitales[nom][0], [x, y] = versXY(c[1], c[2]), a = Math.random() * 2 * Math.PI;
    $("#cp-calque").insertBefore(el("circle", { class: "cp-anneau", cx: x + Math.cos(a) * 4, cy: y + Math.sin(a) * 4, "data-r": 30, r: 1, "data-trait": 2 }), $("#cp-calque").firstChild);
    appliquer();
  }

  function planter(x, y) {
    if (!partie || partie.valide) return;
    punaise = [x, y];
    let g = $("#cp-punaise");
    if (!g) { g = el("g", { id: "cp-punaise" }); $("#cp-calque").appendChild(g); }
    g.innerHTML = "";
    g.appendChild(el("circle", { class: "cp-punaise-point", cx: x, cy: y, "data-r": 2.2, r: 1 }));
    g.appendChild(el("image", { class: "cp-epingle", href: "/capitales/epingle.webp", "data-px": x, "data-py": y, "data-l": 40, "data-h": 53 }));
    $("#cp-carte-valider").disabled = false; appliquer();
  }
  $("#cp-carte-valider").addEventListener("click", () => {
    if (!partie || partie.valide || !punaise) return;
    partie.valide = true;
    if (partie.mode === "serie") return validerPays();
    const p = partie.courant, ll = versLL(punaise[0], punaise[1]);
    const c = p.capitale; c.d = km(ll, [c.la, c.lo]);
    const pts = points(c.d); partie.total += pts;
    partie.manches.push({ pays: p.pays, capitale: c.nom, d: c.d, pts, indices: p.vu.pays + p.vu.or });
    const [cx, cy] = versXY(c.la, c.lo), calque = $("#cp-calque");
    calque.insertBefore(el("line", { class: "cp-trait", x1: punaise[0], y1: punaise[1], x2: cx, y2: cy, "data-trait": 2 }), calque.firstChild);
    $(`.cp-terre[data-pays="${CSS.escape(p.pays)}"]`)?.classList.add("cp-revele");
    calque.appendChild(el("circle", { class: "cp-capitale", cx, cy, "data-r": 7, r: 1, "data-trait": 2 }));
    cadrer([punaise, [cx, cy]]);
    $("#cp-carte-verdict").textContent = `${nombre(pts)} points`;
    $("#cp-carte-verdict").className = "cp-verdict " + (pts >= 4000 ? "cp-ok" : pts < 1500 ? "cp-non" : "");
    const autres = CARTE.capitales[p.pays].slice(1).map(k => k[0]);
    $("#cp-carte-bonne").innerHTML = `<b>${esc(c.nom)}</b> (${esc(p.pays)}) · votre épingle est à ${nombre(c.d)} km`;
    $("#cp-carte-note").textContent = autres.length ? `${p.pays} a aussi ${autres.length > 1 ? "d'autres capitales" : "une autre capitale"} : ${autres.join(", ")}.` : "";
    $("#cp-carte-indice").hidden = true; boutonsIndices();
    $("#cp-carte-fait").textContent = p.fait;
    $("#cp-carte-valider").hidden = true; $("#cp-carte-suivant").hidden = false; $("#cp-carte-retour").hidden = false;
    const ep = $("#cp-punaise"); if (ep) ep.parentNode.appendChild(ep);   // l'épingle par-dessus le trait et la capitale
    etat();
    $("#cp-carte-suivant").textContent = partie.mode === "jouer" && partie.i + 1 >= partie.paquet.length ? "Voir le résultat" : "Capitale suivante";
    $("#cp-carte-suivant").focus({ preventScroll: true });
  });

  /* ---------- Série : l'épingle est-elle sur le pays demandé ? ---------- */
  const unite = () => vb.w / Math.max(1, svg.getBoundingClientRect().width);   // unités de carte par pixel à l'écran
  function contient(t, x, y) { const q = svg.createSVGPoint(); q.x = x; q.y = y; return t.isPointInFill(q); }
  function paysSous(x, y) {   // le pays (des 195) sous l'épingle ; un pays enclavé l'emporte sur celui qui l'entoure
    let nom = "", aire = Infinity;
    for (const t of $$(".cp-terre[data-pays]")) {
      const b = t.getBBox();
      if (x < b.x || x > b.x + b.width || y < b.y || y > b.y + b.height || b.width * b.height >= aire || !contient(t, x, y)) continue;
      aire = b.width * b.height; nom = t.dataset.pays;
    }
    return nom;
  }
  function pres(nom, x, y, tol) {   // l'épingle est-elle à moins de tol pixels (à l'écran) du pays ?
    const u = unite(), r = tol * u, t = terre(nom);
    if (!t) { const c = CARTE.capitales[nom][0], [cx, cy] = versXY(c[1], c[2]); return Math.hypot(x - cx, y - cy) <= Math.max(r, 12 * u); }
    const b = t.getBBox();
    if (x < b.x - r || x > b.x + b.width + r || y < b.y - r || y > b.y + b.height + r) return false;
    if (Math.max(b.width, b.height) < r) return true;   // pays minuscule à cette échelle (Monaco, Nauru…) : sa boîte suffit
    for (const f of [0.25, 0.5, 0.75, 1]) for (let k = 0; k < 16; k++) {
      const a = k * Math.PI / 8; if (contient(t, x + Math.cos(a) * r * f, y + Math.sin(a) * r * f)) return true;
    }
    return sommets(nom).some(([a, c]) => Math.hypot(a - x, c - y) <= r);   // les plus petites îles (Nauru) n'ont pas de surface à cette précision
  }
  const SOMMETS = {};
  const sommets = nom => SOMMETS[nom] || (SOMMETS[nom] = (CARTE.pays[nom].match(/-?[\d.]+,-?[\d.]+/g) || []).map(s => s.split(",").map(Number)));
  function validerPays() {
    const p = partie.courant, [x, y] = punaise, ou = paysSous(x, y);
    const ok = ou === p.pays || pres(p.pays, x, y, ou ? TOL_VOISIN : TOL);
    if (ok) partie.serie++;
    partie.manches.push({ pays: p.pays, capitale: p.capitale.nom, ok, ou });
    marquer(p.pays);
    const [cx, cy] = versXY(p.capitale.la, p.capitale.lo);
    $("#cp-calque").appendChild(el("circle", { class: "cp-capitale", cx, cy, "data-r": 6, r: 1, "data-trait": 2 }));
    if (ok) appliquer();
    else {   // montrer l'épingle et le pays demandé
      const t = terre(p.pays); let pts = [punaise, [cx, cy]];
      if (t) { const b = t.getBBox(); if (b.width < CARTE.largeur / 2) pts = pts.concat([[b.x, b.y], [b.x + b.width, b.y + b.height]]); }
      cadrer(pts);
    }
    $("#cp-carte-verdict").textContent = ok ? "Bien vu !" : "Raté";
    $("#cp-carte-verdict").className = "cp-verdict " + (ok ? "cp-ok" : "cp-non");
    const c = p.capitale.nom, autres = CARTE.capitales[p.pays].slice(1).map(k => k[0]);
    $("#cp-carte-bonne").innerHTML = ok ? `<b>${esc(c)}</b> (${esc(p.pays)})` : `Le bon pays, en or : <b>${esc(p.pays)}</b> (capitale : ${esc(c)})`;
    $("#cp-carte-note").textContent = !ok ? (ou ? `Votre épingle est tombée sur : ${ou}.` : "Votre épingle n'est sur aucun des 195 pays.")
      : autres.length ? `${p.pays} a aussi ${autres.length > 1 ? "d'autres capitales" : "une autre capitale"} : ${autres.join(", ")}.` : "";
    $("#cp-carte-fait").textContent = p.fait;
    $("#cp-carte-valider").hidden = true; $("#cp-carte-suivant").hidden = false; $("#cp-carte-retour").hidden = false;
    const ep = $("#cp-punaise"); if (ep) ep.parentNode.appendChild(ep);   // l'épingle par-dessus le pays et la capitale
    etat();
    $("#cp-carte-suivant").textContent = !ok || partie.i + 1 >= partie.paquet.length ? "Voir le résultat" : "Capitale suivante";
    $("#cp-carte-suivant").focus({ preventScroll: true });
  }
  $("#cp-carte-suivant").addEventListener("click", suivant);
  $("#cp-carte-terminer").addEventListener("click", terminer);
  document.addEventListener("keydown", e => {
    if (!partie || $("#cp-carte-jeu").hidden || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "Enter" && !partie.valide && punaise) { e.preventDefault(); $("#cp-carte-valider").click(); }
    else if (e.key === "Enter" && partie.valide && !partie.fini && document.activeElement !== $("#cp-carte-suivant")) { e.preventDefault(); $("#cp-carte-suivant").click(); }
    else if (e.key === "+" || e.key === "=") zoomer(1.6); else if (e.key === "-") zoomer(1 / 1.6);
  });

  function terminer() {
    if (!partie) return;
    const m = lire(), n = partie.manches.length, mode = partie.mode;
    let titre, score, record = "";
    if (mode === "serie") {
      const s = partie.serie, cle = cleSerie(partie.continent), rate = partie.manches.some(x => !x.ok);
      titre = !rate && n === partie.paquet.length ? "Sans faute : tous les pays !" : rate ? "Fin de la série" : "Série interrompue";
      score = `${s} pays de suite`;
      if (s && (m.records[cle] === undefined || s > m.records[cle])) { record = "Nouveau record !"; m.records[cle] = s; ecrire(m); }
      else if (m.records[cle] !== undefined) record = `Record : ${m.records[cle]} pays de suite`;
    } else if (mode === "libre") {
      titre = "Pratique terminée";
      score = n ? `${n} épingle${n > 1 ? "s" : ""} · ${nombre(moyenne())} points en moyenne` : "Aucune épingle plantée";
    } else {
      const complet = n === partie.paquet.length;
      titre = complet ? "Partie terminée" : "Partie interrompue";
      score = `${nombre(partie.total)} points sur ${nombre(MAX * partie.paquet.length)}`;
      if (complet && !partie.continent) {
        if (m.records.carte === undefined || partie.total > m.records.carte) { record = "Nouveau record !"; m.records.carte = partie.total; ecrire(m); }
        else record = `Record : ${nombre(m.records.carte)}`;
      }
    }
    $("#cp-carte-jeu").hidden = true; $("#cp-carte-fin").hidden = false; window.scrollTo(0, 0);
    $("#cp-carte-fin-titre").textContent = titre;
    $("#cp-carte-fin-score").textContent = score;
    $("#cp-carte-fin-record").textContent = record;
    if (window.MorandCompte) MorandCompte.finDePartie($("#cp-carte-fin-classement"), mode === "serie" ? cleSerie(partie.continent) : "", partie.serie);
    const rate = partie.manches.find(x => !x.ok);
    $("#cp-carte-manches").innerHTML = mode === "serie" ? (rate ? `<h3>La capitale manquée</h3><ul><li><span>${esc(rate.capitale)} (${esc(rate.pays)})</span><b>${rate.ou ? `épingle : ${esc(rate.ou)}` : "épingle hors des pays"}</b></li></ul>` : "")
      : n ? `<h3>Vos épingles</h3><ul>${partie.manches.map(x => `<li><span>${esc(x.capitale)} (${esc(x.pays)})${x.indices ? ` · ${x.indices} indice${x.indices > 1 ? "s" : ""}` : ""}</span><b>${nombre(x.d)} km · ${nombre(x.pts)}</b></li>`).join("")}</ul>` : "";
    $("#cp-carte-fin-titre").focus(); recordTexte();
    partie.fini = true;
  }
  $("#cp-carte-rejouer").addEventListener("click", () => partie && demarrer(partie.mode));
  document.addEventListener("morand-compte-synchro", recordTexte);
  function fermerCarte() { $("#cp-carte-fin").hidden = true; $("#cp-carte-jeu").hidden = true; partie = null; recordTexte(); }
  // « Changer les réglages » : l'écran de réglages de la carte (capitales.js).
  $("#cp-carte-accueil").addEventListener("click", () => { fermerCarte(); document.dispatchEvent(new CustomEvent("cp-reglages", { detail: "carte" })); });

  /* ---------- Atlas : la carte à explorer ; chaque pays (et chaque capitale) ouvre sa fiche ---------- */
  const AIDE_JEU = $("#cp-carte-aide").textContent;
  const habitants = (n, an) => (n >= 1e6 ? `${(n / 1e6).toLocaleString("fr-CA", { maximumFractionDigits: n >= 1e8 ? 0 : 1 })} millions`
    : n >= 1e4 ? `${Math.round(n / 1e3).toLocaleString("fr-CA")} 000` : n.toLocaleString("fr-CA")) + ` (${an})`;
  $("#cp-atlas-ouvrir").addEventListener("click", ouvrirAtlas);
  function ouvrirAtlas() {
    charger().then(() => {
      partie = null; atlas = true;
      const sec = $("#cp-carte-jeu"); sec.classList.add("cp-mode-atlas"); sec.classList.remove("cp-mode-serie");
      $("#cp-accueil").hidden = true; $("#cp-carte-fin").hidden = true; sec.hidden = false;
      $("#cp-carte-pays").textContent = "Atlas des capitales";
      $("#cp-carte-etat").textContent = "195 pays";
      $("#cp-carte-aide").textContent = "Touchez un pays ou un point (sa capitale) pour ouvrir sa fiche. Glissez pour vous déplacer, pincez ou utilisez + et − pour zoomer.";
      const choix = $("#cp-atlas-choix");
      if (choix.options.length < 2) choix.insertAdjacentHTML("beforeend", PAYS.map(p => `<option value="${esc(p.pays)}">${esc(p.pays)}</option>`).join(""));
      // Un point par capitale : les petits pays (Vatican, îles du Pacifique) restent faciles à toucher.
      const calque = $("#cp-calque"); calque.innerHTML = "";
      $$(".cp-terre.cp-or, .cp-terre.cp-revele").forEach(e => e.classList.remove("cp-or", "cp-revele"));
      for (const [pays, caps] of Object.entries(CARTE.capitales)) {
        const [x, y] = versXY(caps[0][1], caps[0][2]);
        calque.appendChild(el("circle", { class: "cp-point", cx: x, cy: y, "data-r": 3.2, r: 1, "data-trait": 1, "data-pays": pays }));
      }
      document.body.classList.add("cp-en-jeu"); window.scrollTo(0, 0); hauteur();
      requestAnimationFrame(() => { toutVoir(); $("#cp-carte-pays").focus({ preventScroll: true }); });
    }).catch(() => { $("#cp-carte-record").textContent = "La carte n'a pas pu être chargée. Rechargez la page."; });
  }
  function quitterAtlas(versAccueil) {
    if (!atlas) return;
    atlas = false; fermerFiche();
    $("#cp-carte-jeu").classList.remove("cp-mode-atlas"); $("#cp-carte-aide").textContent = AIDE_JEU; $("#cp-calque").innerHTML = "";
    if (versAccueil) { $("#cp-carte-jeu").hidden = true; $("#cp-accueil").hidden = false; document.body.classList.remove("cp-en-jeu"); }
  }
  $("#cp-atlas-quitter").addEventListener("click", () => quitterAtlas(true));
  // Bouton « ‹ Géographie » en haut de l'écran : quitte l'atlas, ou termine la partie (records gardés) et revient à l'accueil.
  $("#cp-vers-accueil").addEventListener("click", () => {
    if (atlas) quitterAtlas(true);
    else if (!$("#cp-carte-jeu").hidden || !$("#cp-carte-fin").hidden) {
      if (partie && !partie.fini) terminer();
      fermerCarte(); document.body.classList.remove("cp-en-jeu"); $("#cp-accueil").hidden = false;
    } else return;
    window.scrollTo({ top: 0, behavior: "instant" });
  });
  function toucherAtlas(cx, cy) {
    const cible = document.elementFromPoint(cx, cy), n = cible && cible.closest("[data-pays]");
    if (n) ouvrirFiche(n.dataset.pays); else fermerFiche();
  }
  $("#cp-atlas-choix").addEventListener("change", e => { if (e.target.value) ouvrirFiche(e.target.value); });
  $("#cp-atlas-fermer").addEventListener("click", fermerFiche);
  function fermerFiche() {
    $("#cp-atlas-fiche").hidden = true;
    $$(".cp-terre.cp-or").forEach(e => e.classList.remove("cp-or")); $$(".cp-point.cp-actif").forEach(e => e.classList.remove("cp-actif"));
  }
  function ouvrirFiche(nom) {
    const p = PAYS.find(x => x.pays === nom); if (!p) return;
    fermerFiche();
    const t = $(`.cp-terre[data-pays="${CSS.escape(nom)}"]`), pt = $(`.cp-point[data-pays="${CSS.escape(nom)}"]`);
    if (t) t.classList.add("cp-or"); if (pt) { pt.classList.add("cp-actif"); pt.parentNode.appendChild(pt); }
    const i = p.infos || {}, caps = CARTE.capitales[nom] || [];
    const lignes = [["Population", i.population ? habitants(i.population, i.annee) : ""], ["Langues", i.langues], ["Religion", i.religion],
      ["Indépendance", i.independance], ["Reconnu pour", i.reconnu]].filter(([, v]) => v);
    $("#cp-atlas-contenu").innerHTML = `<h3>${p.drapeau ? `<img class="cp-atlas-drapeau" src="${esc(p.drapeau)}" alt="" width="40" height="30">` : ""}${esc(nom)}</h3>`
      + `<p class="cp-atlas-cap">${caps.length > 1 ? "Capitales" : "Capitale"} : <b>${caps.map(c => esc(c[0])).join("</b>, <b>")}</b></p>`
      + (p.note ? `<p class="cp-note">${esc(p.note)}</p>` : "")
      + `<div class="cp-truc">${p.image ? `<img class="cp-truc-img" src="${esc(p.image)}" alt="" width="960" height="644" decoding="async">` : ""}<p><b>Truc mnémotechnique :</b> ${esc(p.memo)}</p></div>`
      + `<dl class="cp-fiche">${lignes.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`
      + (p.fait ? `<p class="cp-fait">${esc(p.fait)}</p>` : "");
    $("#cp-atlas-choix").value = nom;
    const fiche = $("#cp-atlas-fiche"); fiche.hidden = false; fiche.scrollTop = 0;
    // Cadrer le pays dans la partie de la carte que la fiche ne cache pas (à gauche sur ordinateur, en haut sur téléphone).
    let pts = caps.map(c => versXY(c[1], c[2]));
    if (t) { const b = t.getBBox(); if (b.width < CARTE.largeur / 2) pts = pts.concat([[b.x, b.y], [b.x + b.width, b.y + b.height]]); }
    const r = svg.getBoundingClientRect(), f = fiche.getBoundingClientRect(), enBas = f.top - r.top > r.height * 0.2;
    const fx = enBas ? 1 : Math.max(0.35, (f.left - r.left - 10) / r.width), fy = enBas ? Math.max(0.3, (f.top - r.top - 10) / r.height) : 1;
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), a = rapport();
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const w = Math.max((x1 - x0) / fx, (y1 - y0) / fy * a) * 1.5 + 60, h = w / a;
    vb = { x: (x0 + x1) / 2 - w * fx / 2, y: (y0 + y1) / 2 - h * fy / 2, w, h }; appliquer();
  }
  document.addEventListener("keydown", e => { if (atlas && e.key === "Escape") fermerFiche(); });
})();
