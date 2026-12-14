/* Morand : capitales, jeu « Épingle sur la carte » (bêta). Trois façons de jouer :
   - 10 capitales : on plante une épingle (à la tête de Morand), puis le score dépend de la distance à la capitale demandée
     (5 000 × e^(−d / 1 492,7 km), comme le barème mondial de GeoGuessr). Indices gratuits, 3 de chaque sorte par partie, dans l'ordre
     voulu : le nom du pays, le pays en or. Contours seulement sinon. Record : le total de points (tous les pays).
   - Pratique : la même chose sans fin (une fois tous les pays vus, on rebrasse), indices illimités, sans record.
   - Série : on touche le pays de la capitale demandée ; une erreur arrête la série. L'épingle compte aussi à quelques pixels du pays (le doigt n'est pas
     précis) : 10 px en mer, 4 px sur un pays voisin (des contours, ou de leurs points pour les îles sans surface comme Nauru). Tuvalu et le Vatican, sans contour : autour de la capitale. Record par liste de pays.
   La carte, son dessin et ses gestes (déplacement, zoom) : carte-vue.js, partagé avec le duel sur la carte. */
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

  let CARTE = null, PAYS = null, partie = null, punaise = null, atlas = false, maitrise = null;
  const svg = $("#cp-svg");
  if (!svg || !window.MorandCarteVue) return;
  // La carte et ses gestes (carte-vue.js) : un simple toucher plante l'épingle, ou ouvre la fiche du pays (atlas).
  const V = MorandCarteVue(svg, { calque: "cp-calque", toucher: (x, y, cx, cy) => { if (atlas) toucherAtlas(cx, cy); else planter(x, y); } });
  const { versXY, versLL, km, rapport, appliquer, toutVoir, zoomer, cadrer, unite } = V;
  const points = d => Math.round(MAX * Math.exp(-d / 1492.7));

  /* ---------- Chargement ---------- */
  function charger() {
    if (CARTE) return Promise.resolve();
    return Promise.all([V.charger(), fetch("/capitales/pays.json").then(r => r.json())]).then(([c, p]) => { CARTE = c; PAYS = p; });
  }
  // Les pays choisis sur l'écran de réglages de la carte (gardés par capitales.js) : un continent ou les 50 plus difficiles.
  // Les listes personnelles (étoiles, à retravailler) ne s'y appliquent pas.
  const DIFFICILES = "__difficiles";
  function continentCarte() {
    let c = ""; try { c = ((JSON.parse(localStorage.getItem("morand-capitales-reglages")) || {}).carte || {}).continent || ""; } catch (e) { /* rien */ }
    return c.startsWith("__") && c !== DIFFICILES ? "" : c;
  }
  // Les 50 pays les moins peuplés hors d'Europe : la même liste que les quiz et le duel.
  function paysCarte(cont) {
    if (cont !== DIFFICILES) return PAYS.filter(p => !cont || p.continent === cont);
    const pop = p => (p.infos || {}).population || 0;
    return PAYS.filter(p => p.continent !== "Europe").sort((a, b) => pop(a) - pop(b) || a.pays.localeCompare(b.pays, "fr")).slice(0, 50);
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

  /* ---------- Vue ---------- */
  // Pendant la partie, le jeu occupe exactement la hauteur de l'écran (sans défiler).
  function hauteur() {
    const sec = $("#cp-carte-jeu"); if (sec.hidden) return;
    const haut = sec.getBoundingClientRect().top + window.scrollY;
    sec.style.setProperty("--haut-jeu", Math.max(matchMedia("(max-width: 560px)").matches ? 380 : 460, window.innerHeight - haut - 8) + "px");
  }
  $("#cp-zoom-plus").addEventListener("click", () => zoomer(1.6));
  $("#cp-zoom-moins").addEventListener("click", () => zoomer(1 / 1.6));
  $("#cp-zoom-tout").addEventListener("click", toutVoir);
  window.addEventListener("resize", () => { if (V.vue && !$("#cp-carte-jeu").hidden) { hauteur(); appliquer(); } });

  /* ---------- Partie ---------- */
  document.addEventListener("cp-carte-demarrer", e => demarrer(e.detail));   // « Commencer » sur l'écran de réglages de la carte
  const AIDE_SERIE = "Touchez le pays de cette capitale, puis validez : une erreur et la série s'arrête.";
  function demarrer(mode) {   // jouer (10 capitales), libre (pratique sans fin) ou serie (le pays, jusqu'à la première erreur)
    const cont = continentCarte();
    charger().then(() => {
      const liste = paysCarte(cont), paquet = melanger(liste), sans = mode === "libre" ? Infinity : INDICES;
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
    const trait = el("line", { class: "cp-trait", x1: punaise[0], y1: punaise[1], x2: cx, y2: cy, "data-trait": 2 });
    calque.insertBefore(trait, calque.firstChild);
    $(`.cp-terre[data-pays="${CSS.escape(p.pays)}"]`)?.classList.add("cp-revele");
    const point = el("circle", { class: "cp-capitale", cx, cy, "data-r": 7, r: 1, "data-trait": 2 });
    calque.appendChild(point);
    cadrer([punaise, [cx, cy]]);
    MorandCarteVue.reveler([trait], point);   // le trait file de l'épingle à la capitale, qui apparaît au bout
    const pr = MorandCarteVue.precision(c.d);
    $("#cp-carte-verdict").textContent = `${pr.mot} · ${nombre(pts)} points`;
    $("#cp-carte-verdict").className = "cp-verdict " + pr.classe;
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
  $("#cp-atlas-ouvrir").addEventListener("click", () => ouvrirAtlas());
  // Carte de maîtrise d'un quiz (depuis son écran de réglages, capitales.js) : l'atlas, chaque pays coloré selon sa cote.
  document.addEventListener("cp-maitrise", e => ouvrirAtlas(e.detail));
  function ouvrirAtlas(m) {
    charger().then(() => {
      partie = null; atlas = true; maitrise = m && m.sujet ? m : null;
      const sec = $("#cp-carte-jeu"); sec.classList.add("cp-mode-atlas"); sec.classList.remove("cp-mode-serie"); sec.classList.toggle("cp-mode-maitrise", !!maitrise);
      $("#cp-accueil").hidden = true; $("#cp-reglage").hidden = true; $("#cp-carte-fin").hidden = true; sec.hidden = false;
      $("#cp-carte-pays").textContent = maitrise ? "Carte de maîtrise" : "Atlas des capitales";
      $("#cp-carte-etat").textContent = maitrise ? `Quiz des ${maitrise.nom}` : "195 pays";
      $("#cp-carte-aide").textContent = "Touchez un pays ou sa capitale pour ouvrir sa fiche.";
      $("#cp-atlas-quitter").textContent = maitrise ? "Retour au quiz" : "Retour à l'accueil";
      const choix = $("#cp-atlas-choix");
      if (choix.options.length < 2) choix.insertAdjacentHTML("beforeend", PAYS.map(p => `<option value="${esc(p.pays)}">${esc(p.pays)}</option>`).join(""));
      // Un point par capitale : les petits pays (Vatican, îles du Pacifique) restent faciles à toucher.
      const calque = $("#cp-calque"); calque.innerHTML = "";
      $$(".cp-terre.cp-or, .cp-terre.cp-revele").forEach(e => e.classList.remove("cp-or", "cp-revele"));
      for (const [pays, caps] of Object.entries(CARTE.capitales)) {
        const [x, y] = versXY(caps[0][1], caps[0][2]);
        calque.appendChild(el("circle", { class: "cp-point", cx: x, cy: y, "data-r": 3.2, r: 1, "data-trait": 1, "data-pays": pays }));
      }
      colorerMaitrise();
      document.body.classList.add("cp-en-jeu"); window.scrollTo(0, 0); hauteur();
      requestAnimationFrame(() => { toutVoir(); $("#cp-carte-pays").focus({ preventScroll: true }); });
    }).catch(() => { $("#cp-carte-record").textContent = "La carte n'a pas pu être chargée. Rechargez la page."; });
  }
  function quitterAtlas(versAccueil) {
    if (!atlas) return;
    atlas = false; maitrise = null; fermerFiche(); colorerMaitrise();
    $("#cp-carte-jeu").classList.remove("cp-mode-atlas", "cp-mode-maitrise"); $("#cp-carte-aide").textContent = AIDE_JEU; $("#cp-calque").innerHTML = "";
    if (versAccueil) { $("#cp-carte-jeu").hidden = true; $("#cp-accueil").hidden = false; document.body.classList.remove("cp-en-jeu"); }
  }
  // « Retour à l'accueil » ; depuis une carte de maîtrise, « Retour au quiz » (son écran de réglages).
  $("#cp-atlas-quitter").addEventListener("click", () => {
    const m = maitrise; quitterAtlas(!m);
    if (m) { $("#cp-carte-jeu").hidden = true; document.dispatchEvent(new CustomEvent("cp-reglages", { detail: m.sujet })); }
  });
  /* Carte de maîtrise : chaque pays (et le point de sa capitale) selon sa cote dans le quiz (capitales.js : 0 à 4) : or,
     maîtrisé (3-4) ; or pâle, en cours (2) ; rouille, à retravailler (0-1) ; crème, jamais vu. Légende chiffrée au-dessus. */
  const CLASSES_M = ["cp-m-or", "cp-m-pale", "cp-m-rouille"];
  const classeM = c => typeof c !== "number" ? "" : c >= 3 ? "cp-m-or" : c === 2 ? "cp-m-pale" : "cp-m-rouille";
  const ETATS_M = { "cp-m-or": "Maîtrisé", "cp-m-pale": "En cours", "cp-m-rouille": "À retravailler", "": "Jamais vu" };
  const cotesMaitrise = () => (maitrise && (lire().cotes || {})[maitrise.sujet]) || {};
  function colorerMaitrise() {
    $$("#cp-svg .cp-m-or, #cp-svg .cp-m-pale, #cp-svg .cp-m-rouille").forEach(e => e.classList.remove(...CLASSES_M));
    if (!maitrise) return;
    const n = { "cp-m-or": 0, "cp-m-pale": 0, "cp-m-rouille": 0 };
    for (const [pays, c] of Object.entries(cotesMaitrise())) {
      const k = classeM(c); if (!k || !CARTE.capitales[pays]) continue;
      n[k]++; $$(`#cp-svg [data-pays="${CSS.escape(pays)}"]`).forEach(e => e.classList.add(k));
    }
    const vus = n["cp-m-or"] + n["cp-m-pale"] + n["cp-m-rouille"];
    $("#cp-maitrise-legende").innerHTML = [["cp-m-or", "Maîtrisés"], ["cp-m-pale", "En cours"], ["cp-m-rouille", "À retravailler"], ["", "Jamais vus"]]
      .map(([k, t]) => `<span class="cp-l ${k || "cp-m-creme"}"><i></i>${t} · <b>${k ? n[k] : Math.max(0, (maitrise.total || PAYS.length) - vus)}</b></span>`).join("");
  }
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
    const km = maitrise ? classeM(cotesMaitrise()[nom]) : null;   // carte de maîtrise : l'état du pays dans ce quiz
    $("#cp-atlas-contenu").innerHTML = `<h3>${p.drapeau ? `<img class="cp-atlas-drapeau" src="${esc(p.drapeau)}" alt="" width="40" height="30">` : ""}${esc(nom)}</h3>`
      + (km !== null ? `<p class="cp-atlas-maitrise ${km || "cp-m-creme"}"><i></i>${ETATS_M[km]} · quiz des ${esc(maitrise.nom)}</p>` : "")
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
    V.poser({ x: (x0 + x1) / 2 - w * fx / 2, y: (y0 + y1) / 2 - h * fy / 2, w, h });
  }
  document.addEventListener("keydown", e => { if (atlas && e.key === "Escape") fermerFiche(); });
})();
