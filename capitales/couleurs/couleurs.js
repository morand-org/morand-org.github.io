/* Morand, Géographie : Palette, le drapeau du jour en couleurs. Un camembert montre les couleurs d'un drapeau, chacune selon la
   place qu'elle y prend ; on nomme le pays en six essais. Chaque essai donne la ressemblance de son drapeau (en %) : distance du
   transport optimal (« Earth Mover's Distance ») entre les deux camemberts, dans l'espace CIELAB (écart plafonné à 100). Chaque
   essai manqué ajoute un indice : continent, population, première lettre, capitale. Les camemberts indiscernables (« pareils »)
   comptent justes. Drapeau du jour : minuit, heure de l'Est ; partie libre : autant de drapeaux qu'on veut (tous ou un continent).
   Données : donnees.json (outils/capitales/couleurs.mjs) et /capitales/pays.json. Parties et statistiques : stockage local
   (« morand-palette-v1 ») ; classement du jour (compte facultatif, compte.js) : épreuve « palette-AAAAMMJJ »,
   score = (7 − essais) × 100 000 − secondes (moins d'essais, puis plus rapide). */
(function () {
  "use strict";
  const $ = s => document.querySelector(s);
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const NS = "http://www.w3.org/2000/svg";
  const sv = (t, a) => { const e = document.createElementNS(NS, t); for (const [k, v] of Object.entries(a || {})) e.setAttribute(k, v); return e; };
  const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const pad = n => String(n).padStart(2, "0");
  const ESSAIS = 6, CLE = "morand-palette-v1";

  /* ---------- Jour (heure de l'Est : un nouveau drapeau à minuit) ---------- */
  const est = () => {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date()).map(x => [x.type, x.value]));
    return { jour: `${p.year}-${p.month}-${p.day}`, h: +p.hour % 24, m: +p.minute };
  };
  const utc = j => { const [a, m, d] = j.split("-").map(Number); return Date.UTC(a, m - 1, d); };
  const numeroDuJour = debut => Math.round((utc(est().jour) - utc(debut)) / 864e5) + 1;
  const jourDu = (debut, n) => new Date(utc(debut) + (n - 1) * 864e5);
  const dateDu = (debut, n) => jourDu(debut, n).toLocaleDateString("fr-CA", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const cleJour = (debut, n) => { const d = jourDu(debut, n); return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`; };
  const attente = () => { const t = est(), m = 1440 - (t.h * 60 + t.m); return m >= 60 ? `${Math.floor(m / 60)} h ${pad(m % 60)}` : `${m} min`; };

  /* ---------- Couleurs : CIELAB, nom approximatif (lecteurs d'écran), ressemblance ---------- */
  const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  function lab(h) {
    const [r, g, b] = rgb(h).map(lin);
    const x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047, y = r * 0.2126 + g * 0.7152 + b * 0.0722, z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
    const f = t => t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116;
    return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
  }
  const dE = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const NOMS = [["rouge", "#d0102c"], ["bordeaux", "#8a1538"], ["orange", "#f28c00"], ["jaune", "#fcd116"], ["or", "#c8a43c"], ["vert", "#078930"], ["vert foncé", "#00583c"],
    ["bleu clair", "#5fa8e0"], ["bleu", "#0050b5"], ["bleu marine", "#012169"], ["blanc", "#ffffff"], ["gris", "#9a9a9a"], ["noir", "#000000"], ["brun", "#7b4a24"]].map(([n, h]) => [n, lab(h)]);
  const nomCouleur = h => { const l = lab(h); return NOMS.reduce((m, x) => dE(x[1], l) < m[1] ? [x[0], dE(x[1], l)] : m, ["", Infinity])[0]; };
  // Transport optimal entre deux camemberts (parts entières, total 100) : flot de coût minimal (chemins les plus courts successifs).
  function transport(A, B, cout) {
    const n = A.length, m = B.length, N = n + m + 2, s = 0, t = N - 1, g = Array.from({ length: N }, () => []);
    const arc = (u, v, cap, c) => { g[u].push({ v, cap, c, r: g[v].length }); g[v].push({ v: u, cap: 0, c: -c, r: g[u].length - 1 }); };
    A.forEach((a, i) => arc(s, 1 + i, a, 0)); B.forEach((b, j) => arc(1 + n + j, t, b, 0));
    A.forEach((_, i) => B.forEach((_, j) => arc(1 + i, 1 + n + j, 1e9, cout(i, j))));
    let flot = 0, total = 0;
    for (;;) {
      const dist = Array(N).fill(Infinity), prec = Array(N).fill(null); dist[s] = 0;
      for (let k = 0; k < N; k++) {
        let change = false;
        for (let u = 0; u < N; u++) if (dist[u] < Infinity) for (const e of g[u]) if (e.cap > 0 && dist[u] + e.c < dist[e.v] - 1e-9) { dist[e.v] = dist[u] + e.c; prec[e.v] = [u, e]; change = true; }
        if (!change) break;
      }
      if (dist[t] === Infinity) break;
      let f = Infinity; for (let v = t; v !== s; v = prec[v][0]) f = Math.min(f, prec[v][1].cap);
      for (let v = t; v !== s; v = prec[v][0]) { const [, e] = prec[v]; e.cap -= f; g[e.v][e.r].cap += f; }
      flot += f; total += f * dist[t];
    }
    return flot ? total / flot : 0;
  }
  function ressemblance(a, b) {
    if (a === b || a.pareils.includes(b.pays)) return 100;
    const A = a.couleurs.map(c => lab(c[0])), B = b.couleurs.map(c => lab(c[0]));
    const d = transport(a.couleurs.map(c => c[1]), b.couleurs.map(c => c[1]), (i, j) => Math.min(100, dE(A[i], B[j])));
    return Math.min(99, Math.max(0, Math.round(100 - d)));
  }

  /* ---------- Camembert (SVG) ---------- */
  function camembert(d, { taille = 220, etiquettes = true } = {}) {
    const R = 100, svg = sv("svg", { viewBox: "-130 -130 260 260", width: taille, height: taille, "aria-hidden": "true", focusable: "false" });
    let a0 = -Math.PI / 2;
    const pts = [];
    for (const [h, v] of d.couleurs) {
      const a1 = a0 + v / 100 * 2 * Math.PI;
      const p = v >= 100 ? sv("circle", { cx: 0, cy: 0, r: R, fill: h })
        : sv("path", { d: `M0 0L${(R * Math.cos(a0)).toFixed(2)} ${(R * Math.sin(a0)).toFixed(2)}A${R} ${R} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${(R * Math.cos(a1)).toFixed(2)} ${(R * Math.sin(a1)).toFixed(2)}Z`, fill: h });
      p.setAttribute("class", "pa-part"); svg.appendChild(p);
      pts.push([h, v, (a0 + a1) / 2]); a0 = a1;
    }
    svg.appendChild(sv("circle", { cx: 0, cy: 0, r: R, class: "pa-bord" }));
    if (!etiquettes) return svg;
    const texte = (x, y, classe, v) => { const t = sv("text", { x: x.toFixed(1), y: y.toFixed(1), class: classe }); t.textContent = `${v} %`; svg.appendChild(t); };
    const dehors = [];
    for (const [h, v, a] of pts) {
      if (v < 7) { dehors.push({ v, a, b: a }); continue; }
      const r = v >= 40 ? 52 : 64, [L] = lab(h);
      texte(r * Math.cos(a), r * Math.sin(a), L > 60 ? "pa-pc pa-pc-fonce" : "pa-pc pa-pc-clair", v);
    }
    // Petites parts : étiquette dehors, écartée de ses voisines (jamais l'une sur l'autre), reliée à sa part par un trait.
    const ECART = 0.25, RT = R + 20;
    for (let tour = 0; tour < 40; tour++) for (let k = 1; k < dehors.length; k++) {
      const d = dehors[k].b - dehors[k - 1].b;
      if (d < ECART) { dehors[k - 1].b -= (ECART - d) / 2; dehors[k].b += (ECART - d) / 2; }
    }
    for (const { v, a, b } of dehors) {
      svg.appendChild(sv("line", { x1: (R * Math.cos(a)).toFixed(1), y1: (R * Math.sin(a)).toFixed(1), x2: ((R + 9) * Math.cos(b)).toFixed(1), y2: ((R + 9) * Math.sin(b)).toFixed(1), class: "pa-trait" }));
      texte(RT * Math.cos(b), RT * Math.sin(b), "pa-pc pa-pc-dehors", v);
    }
    return svg;
  }
  const decrire = d => d.couleurs.map(([h, v]) => `${nomCouleur(h)} ${v} %`).join(", ");

  /* ---------- Données et mémoire ---------- */
  const lireLS = (k, defaut) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : defaut; } catch (e) { return defaut; } };
  const ecrireLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* stockage indisponible : la partie reste en mémoire */ } };
  const memoire = lireLS(CLE, null) || { parties: {}, stats: null, libre: { joues: 0, gagnes: 0 } };
  memoire.libre = memoire.libre || { joues: 0, gagnes: 0 };
  const sauver = () => ecrireLS(CLE, memoire);

  let D, PAYS, parNom, numero, jour, cible, partie, mode = "jour", actif = -1, resultats = [];
  const params = new URLSearchParams(location.search);
  Promise.all(["/capitales/couleurs/donnees.json", "/capitales/pays.json"].map(u => fetch(u, { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })))
    .then(([d, p]) => {
      D = d; PAYS = p;
      const infos = new Map(PAYS.map(x => [x.pays, x]));
      for (const x of D.drapeaux) Object.assign(x, { info: infos.get(x.pays) });
      parNom = new Map(D.drapeaux.map(x => [norm(x.pays), x]));
      const nb = {}; for (const x of PAYS) nb[x.continent] = (nb[x.continent] || 0) + 1;
      $("#pa-continent").innerHTML = `<option value="">Tous les pays (${PAYS.length})</option>` + Object.keys(nb).sort((a, b) => a.localeCompare(b, "fr")).map(c => `<option value="${c}">${c} (${nb[c]})</option>`).join("");
      jour = Math.max(1, numeroDuJour(D.debut));
      const n = parseInt(params.get("n"), 10);
      if (params.get("mode") === "libre") libre(); else ouvrirJour(n >= 1 && n <= jour ? n : jour);
      archives(); stats(); classementDuJour();
    }).catch(() => { $("#pa-numero").textContent = "Le drapeau n'a pas pu être chargé. Vérifiez la connexion, puis rechargez la page."; });

  function ouvrirJour(n) {
    mode = "jour"; numero = n; cible = D.drapeaux[D.ordre[(n - 1) % D.ordre.length]];
    const cle = `n${n}`;
    partie = memoire.parties[cle] || (memoire.parties[cle] = { essais: [], fini: false, gagne: false, debut: 0, fin: 0 });
    if (!partie.debut && !partie.fini) { partie.debut = Date.now(); sauver(); }
    $("#pa-numero").textContent = `Palette n° ${n} · ${dateDu(D.debut, n)}${n < jour ? " (drapeau précédent)" : ""}`;
    onglets(); rendre();
  }
  function libre() {
    mode = "libre"; numero = null;
    const c = $("#pa-continent").value, liste = D.drapeaux.filter(x => !c || x.info.continent === c);
    const recents = memoire.libre.recents || [];
    const cand = liste.filter(x => !recents.includes(x.pays) || liste.length <= 10);
    cible = cand[Math.floor(Math.random() * cand.length)];
    memoire.libre.recents = recents.concat(cible.pays).slice(-20); sauver();
    partie = { essais: [], fini: false, gagne: false, debut: Date.now(), fin: 0 };
    $("#pa-numero").textContent = "Partie libre";
    onglets(); rendre(); $("#pa-q").focus({ preventScroll: true });
  }
  function onglets() {
    $("#pa-onglet-jour").setAttribute("aria-pressed", String(mode === "jour"));
    $("#pa-onglet-libre").setAttribute("aria-pressed", String(mode === "libre"));
    $("#pa-libre-choix").hidden = mode !== "libre";
  }
  $("#pa-onglet-jour").addEventListener("click", () => { if (D) { history.replaceState(null, "", location.pathname); ouvrirJour(jour); } });
  $("#pa-onglet-libre").addEventListener("click", () => { if (D) libre(); });
  $("#pa-vers-libre").addEventListener("click", () => { if (D) { libre(); $("#pa-jeu").scrollIntoView({ block: "start" }); } });
  $("#pa-encore").addEventListener("click", () => { if (D) libre(); });
  $("#pa-continent").addEventListener("change", () => { if (D && mode === "libre" && !partie.essais.length) libre(); });

  /* ---------- Partie ---------- */
  const habitants = n => n >= 1e6 ? `${(n / 1e6).toLocaleString("fr-CA", { maximumFractionDigits: n >= 1e8 ? 0 : 1 })} millions d'habitants`
    : `${(n >= 1e4 ? Math.round(n / 1e3) * 1e3 : n).toLocaleString("fr-CA")} habitants`;
  function indices() {
    const i = cible.info;
    return [["Continent", i.continent], ["Population", i.infos && i.infos.population ? habitants(i.infos.population) : "population inconnue"],
      ["Première lettre", `commence par « ${cible.pays[0]} »`], ["Capitale", `capitale : ${i.capitales.join(", ")}`]];
  }
  function rendre() {
    const f = $("#pa-camembert"); f.textContent = ""; f.appendChild(camembert(cible));
    f.setAttribute("aria-label", `Couleurs du drapeau : ${decrire(cible)}.`);
    const rates = partie.essais.filter(e => !e.bon).length, vus = partie.fini ? 4 : Math.min(4, rates);
    const ol = $("#pa-indices"); ol.textContent = "";
    indices().slice(0, vus).forEach(([t, v]) => { const li = el("li", "pa-indice", v); li.setAttribute("aria-label", `${t} : ${v}`); ol.appendChild(li); });
    ol.hidden = !vus;
    const es = $("#pa-essais"); es.textContent = "";
    const dernier = partie.essais[partie.essais.length - 1];
    partie.essais.slice().sort((a, b) => b.s - a.s).forEach(e => {
      const d = parNom.get(norm(e.p)), li = el("li", `pa-essai${e === dernier ? " pa-dernier" : ""}${e.bon ? " pa-bon" : ""}`);
      const mini = el("span", "pa-mini"); mini.appendChild(camembert(d, { taille: 30, etiquettes: false }));
      const barre = el("span", "pa-barre"), plein = el("span", "pa-barre-plein"); plein.style.width = `${e.s}%`; barre.appendChild(plein);
      li.append(mini, el("span", "pa-essai-nom", e.p), barre, el("span", "pa-essai-pc", `${e.s} %`));
      li.setAttribute("aria-label", `${e.p} : ${e.s} %${e.bon ? ", bonne réponse" : ""}`);
      es.appendChild(li);
    });
    $("#pa-tete-essais").hidden = !partie.essais.length;
    $("#pa-compte").textContent = partie.fini ? "" : `Essai ${partie.essais.length + 1} sur ${ESSAIS}`;
    $("#pa-form").hidden = partie.fini; $("#pa-fin").hidden = !partie.fini;
    if (partie.fini) fin();
  }

  $("#pa-form").addEventListener("submit", e => {
    e.preventDefault();
    if (!cible || partie.fini) return;
    // Entrée sur une proposition surlignée : on la prend et on valide d'un coup.
    if (!$("#pa-liste").hidden && actif >= 0) choisir(actif);
    const q = $("#pa-q"), msg = $("#pa-message"), d = parNom.get(norm(q.value));
    msg.textContent = "";
    if (!q.value.trim()) { msg.textContent = "Tapez un pays, puis choisissez-le dans la liste."; return; }
    if (!d) { msg.textContent = "Choisissez un pays dans la liste."; return; }
    if (partie.essais.some(x => x.p === d.pays)) { msg.textContent = "Vous avez déjà essayé ce pays."; return; }
    const s = ressemblance(cible, d), bon = s === 100;
    partie.essais.push({ p: d.pays, s, bon });
    if (bon) { partie.fini = true; partie.gagne = true; }
    else if (partie.essais.length >= ESSAIS) partie.fini = true;
    if (partie.fini) partie.fin = Date.now();
    q.value = ""; fermer();
    // Résultat du drapeau du jour : l'accueil de Géographie l'affiche sur la tuile Palette (« dernier », date du drapeau).
    if (mode === "jour") { if (partie.fini && numero === jour) memoire.dernier = { jour: jourDu(D.debut, numero).toISOString().slice(0, 10), gagne: partie.gagne, essais: partie.essais.length }; sauver(); if (partie.fini) compter(); }
    else if (partie.fini) { memoire.libre.joues++; if (partie.gagne) memoire.libre.gagnes++; sauver(); }
    rendre(); stats(); archives();
    if (partie.fini) { $("#pa-verdict").focus({ preventScroll: false }); if (mode === "jour" && partie.gagne && numero === jour) envoyerClassement(); }
    else if (!window.matchMedia("(pointer: coarse)").matches) q.focus();
  });

  /* ---------- Liste des pays (combobox) ---------- */
  const liste = $("#pa-liste"), champ = $("#pa-q");
  function fermer() { liste.hidden = true; liste.textContent = ""; actif = -1; champ.setAttribute("aria-expanded", "false"); champ.removeAttribute("aria-activedescendant"); }
  function choisir(i) { champ.value = resultats[i].pays; fermer(); if (window.matchMedia("(pointer: coarse)").matches) champ.blur(); else champ.focus(); }
  function surligner(i) {
    actif = i;
    [...liste.children].forEach((li, k) => li.setAttribute("aria-selected", k === i ? "true" : "false"));
    if (i >= 0) { champ.setAttribute("aria-activedescendant", `pa-opt-${i}`); liste.children[i].scrollIntoView({ block: "nearest" }); }
  }
  champ.addEventListener("input", () => {
    $("#pa-message").textContent = "";
    const q = norm(champ.value);
    if (!q || !D) return fermer();
    const deja = new Set(partie ? partie.essais.map(e => e.p) : []);
    resultats = D.drapeaux.filter(d => !deja.has(d.pays) && norm(d.pays).split(" ").some(m => m.startsWith(q.split(" ")[0])) && norm(d.pays).includes(q))
      .sort((a, b) => (norm(a.pays).startsWith(q) ? 0 : 1) - (norm(b.pays).startsWith(q) ? 0 : 1) || a.pays.localeCompare(b.pays, "fr")).slice(0, 8);
    liste.textContent = "";
    if (!resultats.length) return fermer();
    resultats.forEach((d, i) => {
      const li = el("li", "ml-option", d.pays); li.id = `pa-opt-${i}`; li.setAttribute("role", "option"); li.setAttribute("aria-selected", "false");
      li.addEventListener("mousedown", ev => { ev.preventDefault(); choisir(i); }); liste.appendChild(li);
    });
    liste.hidden = false; champ.setAttribute("aria-expanded", "true"); actif = resultats.length === 1 ? 0 : -1;
    if (actif === 0) surligner(0);
  });
  champ.addEventListener("keydown", e => {
    if (liste.hidden) return;
    if (e.key === "ArrowDown") { e.preventDefault(); surligner(Math.min(resultats.length - 1, actif + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); surligner(Math.max(0, actif - 1)); }
    else if (e.key === "Escape") { e.preventDefault(); fermer(); }
  });
  champ.addEventListener("blur", () => setTimeout(fermer, 120));

  /* ---------- Fin ---------- */
  const CARRE = s => s === 100 ? "🟩" : s >= 80 ? "🟨" : s >= 60 ? "🟧" : "🟥";
  const carres = () => partie.essais.map(e => CARRE(e.s)).join("");
  const duree = () => { const s = Math.max(0, Math.round((partie.fin - partie.debut) / 1000)); return s >= 3600 ? `${Math.floor(s / 3600)} h ${pad(Math.floor(s % 3600 / 60))}` : s >= 60 ? `${Math.floor(s / 60)} min ${pad(s % 60)} s` : `${s} s`; };
  function fin() {
    const k = partie.essais.length, i = cible.info;
    $("#pa-verdict").textContent = partie.gagne ? `Trouvé en ${k} essai${k > 1 ? "s" : ""} !` : "Pas cette fois.";
    $("#pa-verdict").tabIndex = -1;
    const img = $("#pa-drapeau"); img.src = i.drapeau; img.alt = `Drapeau : ${cible.pays}`;
    $("#pa-reponse").textContent = `${cible.pays} · capitale : ${i.capitales.join(", ")}`;
    const bonEssai = partie.essais.find(e => e.bon), autre = bonEssai && bonEssai.p !== cible.pays;
    $("#pa-pareils").hidden = !autre && !cible.pareils.length;
    $("#pa-pareils").textContent = autre ? `Vous avez nommé ${bonEssai.p} : son drapeau fait exactement le même camembert.`
      : cible.pareils.length ? `Même camembert que ${cible.pareils.join(", ")} : ce nom comptait aussi.` : "";
    $("#pa-carres").textContent = carres();
    $("#pa-encore").hidden = mode !== "libre";
    $("#pa-demain").textContent = mode === "jour" ? `Prochain drapeau à minuit (heure de l'Est), dans ${attente()}.${partie.gagne && partie.debut ? ` Votre temps : ${duree()}.` : ""}` : "";
    $("#pa-aussi").hidden = mode !== "jour";
  }
  $("#pa-partager").addEventListener("click", () => {
    const k = partie.gagne ? partie.essais.length : "X";
    const texte = `Palette${numero ? ` n° ${numero}` : " (partie libre)"} : ${k}/${ESSAIS}\n${carres()}\nhttps://www.morand.org/capitales/couleurs/`;
    const ok = () => { $("#pa-copie").textContent = "Copié !"; setTimeout(() => { $("#pa-copie").textContent = ""; }, 2500); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texte).then(ok, () => { $("#pa-copie").textContent = texte; });
    else $("#pa-copie").textContent = texte;
  });

  /* ---------- Statistiques (drapeaux du jour, une fois chacun ; série : jours consécutifs) ---------- */
  function compter() {
    const s = memoire.stats || { joues: 0, gagnes: 0, serie: 0, meilleure: 0, dernier: 0, dist: [0, 0, 0, 0, 0, 0, 0], comptes: [] };
    if (s.comptes.includes(numero)) return;
    s.comptes.push(numero); s.joues++;
    if (partie.gagne) { s.gagnes++; s.dist[partie.essais.length - 1]++; if (numero === jour) { s.serie = s.dernier === numero - 1 ? s.serie + 1 : 1; s.dernier = numero; } }
    else { s.dist[6]++; if (numero === jour) s.serie = 0; }
    s.meilleure = Math.max(s.meilleure, s.serie);
    memoire.stats = s; sauver();
  }
  function stats() {
    const s = memoire.stats, l = memoire.libre;
    $("#pa-stats").hidden = !(s && s.joues) && !l.joues;
    if ($("#pa-stats").hidden) return;
    const dl = $("#pa-chiffres"); dl.textContent = "";
    const lignes = s && s.joues ? [[s.joues, "Drapeaux du jour"], [`${Math.round(s.gagnes / s.joues * 100)} %`, "Réussite"], [s.serie, "Série actuelle"], [s.meilleure, "Meilleure série"]] : [];
    if (l.joues) lignes.push([`${l.gagnes} / ${l.joues}`, "Parties libres"]);
    for (const [v, t] of lignes) { const d = el("div"); d.append(el("dt", null, t), el("dd", null, String(v))); dl.appendChild(d); }
    const ol = $("#pa-distribution"); ol.textContent = "";
    ol.previousElementSibling.hidden = ol.hidden = !(s && s.joues);
    if (!(s && s.joues)) return;
    const max = Math.max(1, ...s.dist);
    s.dist.forEach((v, i) => {
      const li = el("li"), barre = el("span", "ml-barre"), plein = el("span", "ml-barre-plein");
      plein.style.width = v ? `${Math.max(6, v / max * 100)}%` : "0"; barre.appendChild(plein);
      li.append(el("span", "ml-dist-k", i < 6 ? String(i + 1) : "✕"), barre, el("span", "ml-dist-v", String(v))); ol.appendChild(li);
    });
  }

  /* ---------- Drapeaux précédents ---------- */
  function archives() {
    const ul = $("#pa-archives-liste"); ul.textContent = "";
    $("#pa-archives summary h2").textContent = jour > 1 ? `Drapeaux précédents (${jour - 1})` : "Drapeaux précédents";
    if (jour <= 1) { ul.appendChild(el("li", "ml-vide", "Aucun drapeau précédent pour l'instant : revenez demain.")); return; }
    for (let k = jour - 1; k >= Math.max(1, jour - 60); k--) {
      const p = memoire.parties[`n${k}`], li = el("li"), a = el("a", null, `Palette n° ${k} · ${dateDu(D.debut, k)}`); a.href = `?n=${k}`;
      li.append(a, el("span", "ml-arch-etat", p && p.fini ? (p.gagne ? `✓ ${p.essais.length}/${ESSAIS}` : "✕") : "à jouer")); ul.appendChild(li);
    }
  }

  /* ---------- Classement du jour (compte facultatif) ---------- */
  const C = () => window.MorandCompte;
  const epreuveDuJour = () => `palette-${cleJour(D.debut, jour)}`;
  const decoder = s => { const essais = 7 - Math.ceil(s / 100000), sec = (7 - essais) * 100000 - s; return { essais, sec }; };
  const tempsCourt = s => s >= 3600 ? `${Math.floor(s / 3600)} h ${pad(Math.floor(s % 3600 / 60))}` : s >= 60 ? `${Math.floor(s / 60)} min ${pad(s % 60)}` : `${s} s`;
  async function classementDuJour() {
    if (!C() || !C().disponible) return;
    $("#pa-classement").hidden = false;
    const ol = $("#pa-top");
    try {
      const l = (await C().lireClassement(epreuveDuJour(), 10)).slice(0, 10), moi = (C().session() || {}).uid;
      ol.textContent = "";
      if (!l.length) { ol.appendChild(el("li", "pa-top-vide", "Personne encore aujourd'hui : soyez le premier !")); return; }
      l.forEach((x, k) => {
        const li = el("li", x.uid === moi ? "pa-top-moi" : ""), d = decoder(x.s);
        li.append(el("span", "pa-top-rang", String(k + 1)));
        const a = el("span", "pa-top-av"); a.innerHTML = C().avatar(x.a, "petit"); li.appendChild(a);
        li.append(el("span", "pa-top-nom", x.p), el("span", "pa-top-score", `${d.essais}/${ESSAIS} · ${tempsCourt(d.sec)}`));
        ol.appendChild(li);
      });
    } catch (e) { ol.textContent = ""; ol.appendChild(el("li", "pa-top-vide", "Le classement n'a pas pu être chargé.")); }
  }
  async function envoyerClassement() {
    const z = $("#pa-classement-fin"); if (!C() || !C().disponible) return;
    const s = C().session(); z.hidden = false;
    if (!s) { z.innerHTML = `<span>Entrez au classement du jour :</span> ${C().boutonGoogle("Se connecter avec Google")}`; return; }
    if (!s.profil || !s.profil.avatar) { z.innerHTML = `<a href="/capitales/compte/">Choisissez un pseudo</a> pour entrer au classement.`; return; }
    if (s.banni) { z.hidden = true; return; }
    const sec = Math.min(99999, Math.max(0, Math.round((partie.fin - partie.debut) / 1000)));
    z.textContent = "Classement…";
    const r = await C().soumettre(epreuveDuJour(), (7 - partie.essais.length) * 100000 - sec);
    z.textContent = r ? `${r.rang === 1 ? "1er" : r.rang + "e"} sur ${r.total} au classement du jour.` : "Le classement n'a pas pu être joint.";
    classementDuJour();
  }
  // Retour de connexion (ou connexion faite dans un autre onglet) : on envoie le résultat du jour s'il n'y est pas encore.
  document.addEventListener("morand-compte", () => { if (D && mode === "jour" && numero === jour && partie && partie.gagne) envoyerClassement(); });
})();
