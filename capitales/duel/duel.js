/* Morand : duel des capitales et des drapeaux, à deux ou à trois, chacun sur son appareil (page cachée).
   Un appareil crée la partie (l'hôte, « a ») et reçoit un code de 4 lettres ; les autres (« b », puis « c ») l'entrent, ou
   ouvrent le lien /capitales/duel/#CODE. L'hôte choisit le quiz (capitales, drapeaux, drapeaux et capitales, ou l'épingle sur la carte) et 10, 20
   ou 30 questions, tire
   les questions et leurs 4 choix (mêmes pièges qu'au quiz seul, capitales.js : grandes villes du pays, capitales voisines,
   drapeaux semblables, jamais un drapeau jumeau), puis arbitre chaque question.
   Base : Firebase Realtime Database (adresse dans config.js ; règles dans regles.json), sous duels/CODE :
     cree, etat (salon | jeu), reglages {sujet, n, facile}, joueurs {a, b, c} : {id, nom, la (false : a quitté), vu (dernier signe)},
     partie {id, sujet, n, facile, limite, j : joueurs de la partie (["a", "b"] ou ["a", "b", "c"] : ceux en ligne au départ ; sans j,
     a et b), t0 : départ de la 1re question, q : [{p : pays, o : 4 choix, b : rang du bon}]} (sur la carte, q : [{p}] : on plante
     l'épingle sur sa capitale), clics {« id-i » : {a, b, c : {c : rang du choix, ou [lat, lon] de l'épingle, ms}}},
     res {« id-i » : {a, b, c : points, t : départ de la question suivante, ou du bilan}}.
   À trois : un mini-podium après chaque question, un podium à la fin ; au classement, la 1re place seule est une victoire,
   les autres une défaite (ex æquo en tête : une nulle).
   La question en cours est la première sans résultat : les résultats ne font que s'ajouter, et chaque écriture peut être
   rejouée sans dommage. Un réseau mobile peut en effet livrer une écriture en retard, ou deux fois ; avec une « manche en
   cours » écrite à part, une vieille écriture arrivée après la suivante faisait reculer la partie, qui restait figée.
   Chaque question s'affiche sur les deux appareils à t0 (heure du serveur, estimée sur chaque appareil). Un seul clic par
   joueur et par question ; ms : temps de réaction mesuré sur l'appareil même, depuis l'affichage de la question (un réseau lent
   ne désavantage pas). Chaque question dure 5 s (LIMITE, gardée dans la partie : une partie lancée par une page d'avant le
   13 décembre 2026 en dure 10). Une bonne réponse vaut 10 points, plus 1 point par demi-seconde restante au compteur (10 en
   moins d'une demi-seconde, 1 dans la dernière) : de 20 à 11 points ; une mauvaise réponse, 0. L'hôte tranche quand tous
   ont répondu, ou au bout de la limite + MARGE (le temps qu'un clic de dernière seconde arrive). La question suivante vient
   PAUSE ms plus tard.
   Sur la carte (sujet « carte ») : 10 s par question (LIMITE_CARTE) ; un toucher plante l'épingle (un seul essai). Elle vaut
   (10 + 1 par seconde restante) × e^(−d / 1 492,7 km), d : sa distance à la capitale (le barème d'Épingle sur la carte : la
   moitié des points à 1 035 km) ; 20 points au plus. Les deux épingles et la capitale se montrent VUE_CARTE ms avant l'écran de
   la manche ; la question suivante vient PAUSE_CARTE ms après le résultat.
   Si l'hôte tarde (onglet en veille, téléphone verrouillé, réseau coupé), « b » tranche à sa place RELAIS ms plus tard (« c »,
   2 × RELAIS) : même calcul, à partir des mêmes clics. */
(function () {
  "use strict";
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const melanger = l => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const LIMITE = 5000, MARGE = 600, PAUSE = 3000, INTRO = 900, DEPART = 3600, VIEILLE = 864e5;   // DEPART : 3, 2, 1, « En route ! »
  const LIMITE_CARTE = 10000, PAUSE_CARTE = 5000, VUE_CARTE = 1800;   // sur la carte : 10 s pour planter ; les épingles, 1,8 s avant l'écran de la manche
  const RELAIS = 3000, RENVOI = 8000, SILENCE = 12000;   // relais de l'invité ; résultat renvoyé faute d'écho ; flux muet
  const BONNE = 10;   // une bonne réponse : BONNE points, plus 1 par cran restant au compteur (10 crans : la limite en dixièmes)
  // Limite de la partie en cours : 5 s ; 10 s pour une partie lancée par une page d'avant (sans « limite »).
  const limite = () => (salle && salle.partie && salle.partie.limite) || 10000;
  const reste = ms => { const L = limite(); return ms >= 0 && ms < L ? Math.ceil((L - ms) / (L / 10)) : 0; };   // crans restants : 10 à 1
  const valeur = ms => ms >= 0 && ms < limite() ? BONNE + reste(ms) : 0;   // points d'une bonne réponse donnée en ms : 20 à 11
  const pluriel = n => n > 1 ? "s" : "";
  const LETTRES = "ABCDEFGHJKLMNPQRSTUVWXYZ";   // ni I ni O (confondus avec 1 et 0) ; même règle que regles.json
  const NOMBRES = [10, 20, 30];
  const SUJETS = {
    capitale: { nom: "Capitales", consigne: "Quelle est la capitale ?" },
    drapeau: { nom: "Drapeaux", consigne: "Quel est ce pays ?" },
    drapcap: { nom: "Drapeaux et capitales", consigne: "Quelle capitale pour ce drapeau ?" },
    carte: { nom: "Épingle sur la carte", consigne: "Où se trouve cette capitale ?" }
  };
  const ROLES = ["a", "b", "c"];   // l'hôte, puis jusqu'à deux adversaires
  const secondes = ms => (ms / 1000).toLocaleString("fr-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " s";
  const drap = p => p && p.drapeau ? `<img class="cp-mini-drapeau" src="${esc(p.drapeau)}" alt="" width="24" height="18">` : "";

  /* ---------- Appareil : identifiant, nom, derniers réglages (stockage local) ; partie en cours (onglet) ---------- */
  const CLE = "morand-duel-v1", SESSION = "morand-duel-session";
  const lireLocal = () => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { return {}; } };
  const local = lireLocal();
  const ecrireLocal = () => { try { localStorage.setItem(CLE, JSON.stringify(local)); } catch (e) { /* navigation privée */ } };
  if (!local.id) { local.id = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); ecrireLocal(); }
  const MOI = local.id;

  /* ---------- Sons, vibrations et musique de fond ----------
     Sons synthétisés (Web Audio, aucun fichier) ; vibrations : navigator.vibrate (Android ; l'iPhone ne fait pas vibrer une page web).
     Musique : musique.mp3 en boucle pendant la partie, par un élément audio branché sur un volume Web Audio (sur iPhone, le volume
     d'un élément audio ne se règle pas autrement). Le navigateur n'accorde le son qu'après un geste : chaque toucher réveille le
     contexte audio et, la première fois, amorce la musique à volume nul. Réglages (musique, effets) gardés sur l'appareil. */
  const audio = (() => {
    const AC = window.AudioContext || window.webkitAudioContext, VOLUME = 0.32;
    let ctx = null, sortie = null, gainM = null, musique = null, voulue = false, amorcee = false, arret = null;
    const actif = k => local[k] !== false;
    const veut = () => voulue && actif("musique") && !document.hidden;
    function contexte() {
      if (!ctx && AC) try { ctx = new AC(); sortie = ctx.createGain(); sortie.gain.value = 0.55; sortie.connect(ctx.destination); } catch (e) { ctx = null; }
      return ctx;
    }
    function element() {
      if (!musique) { musique = new Audio("/capitales/duel/musique.mp3"); musique.loop = true; musique.preload = "auto"; musique.volume = VOLUME; }
      if (ctx && !gainM) try {
        const src = ctx.createMediaElementSource(musique);
        gainM = ctx.createGain(); gainM.gain.value = musique.paused ? 0 : VOLUME; musique.volume = 1;
        src.connect(gainM); gainM.connect(ctx.destination);
      } catch (e) { gainM = null; }
      return musique;
    }
    function volume(v, duree) {
      if (gainM) { const t = ctx.currentTime, g = gainM.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + duree); }
      else if (musique) musique.volume = v;
    }
    function lancer() {
      if (!veut()) return;
      const m = element(); clearTimeout(arret);
      if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
      if (!m.paused) { volume(VOLUME, 1.2); return; }
      if (gainM) gainM.gain.value = 0;
      m.play().then(() => { amorcee = true; if (veut()) volume(VOLUME, 1.5); else couper(0.2); }).catch(() => {});   // refusé sans geste : réessayé au prochain toucher
    }
    function couper(duree) {
      if (!musique || musique.paused) return;
      volume(0, duree); clearTimeout(arret);
      arret = setTimeout(() => { if (musique && !veut()) musique.pause(); }, duree * 1000 + 60);
    }
    function geste() {
      const c = contexte();
      if (c && c.state === "suspended") c.resume().catch(() => {});
      if (voulue) { lancer(); return; }
      const m = element();
      if (!amorcee && gainM && m.paused) { gainM.gain.value = 0; m.play().then(() => { amorcee = true; if (!voulue) m.pause(); }).catch(() => {}); }
    }
    function ton(f, debut, duree, { type = "triangle", vol = 0.3, vers = 0 } = {}) {
      const t = ctx.currentTime + debut, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      if (vers) o.frequency.exponentialRampToValueAtTime(vers, t + duree);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
      o.connect(g); g.connect(sortie); o.start(t); o.stop(t + duree + 0.03);
    }
    // Rafale de sable : un souffle filtré qui descend.
    function vent(duree) {
      const n = Math.floor(ctx.sampleRate * duree), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
      src.buffer = b; f.type = "bandpass"; f.Q.value = 0.9;
      f.frequency.setValueAtTime(1500, t); f.frequency.exponentialRampToValueAtTime(320, t + duree);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.7, t + 0.18); g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
      src.connect(f); f.connect(g); g.connect(sortie); src.start(t); src.stop(t + duree);
    }
    const SONS = {
      tic: () => ton(660, 0, 0.12, { type: "sine", vol: 0.4 }),
      depart: () => { ton(880, 0, 0.16, { vol: 0.35 }); ton(1320, 0.08, 0.32, { vol: 0.3 }); },
      bon: () => { ton(784, 0, 0.12); ton(1175, 0.08, 0.24); },
      faux: () => ton(220, 0, 0.32, { type: "sawtooth", vol: 0.12, vers: 140 }),
      autre: () => ton(520, 0, 0.07, { type: "sine", vol: 0.16 }),
      gagne: () => [523, 659, 784, 1047].forEach((f, k) => ton(f, k * 0.085, 0.26, { vol: 0.28 })),
      perdu: () => { vent(1.1); ton(392, 0.05, 0.2, { vol: 0.2 }); ton(311, 0.22, 0.4, { vol: 0.18, vers: 262 }); },
      egal: () => { ton(587, 0, 0.16, { vol: 0.26 }); ton(587, 0.2, 0.24, { vol: 0.26 }); },
      victoire: () => [523, 659, 784, 1047, 1319].forEach((f, k) => ton(f, k * 0.11, 0.42, { vol: 0.28 })),
      defaite: () => [440, 392, 349, 262].forEach((f, k) => ton(f, k * 0.17, 0.38, { vol: 0.22 }))
    };
    const VIBRATIONS = { tic: 12, depart: 40, bon: 25, faux: [50, 40, 50], gagne: [30, 40, 60], perdu: 140, egal: [20, 60, 20], victoire: [40, 60, 40, 60, 120], defaite: 200 };
    function jouer(nom) {
      if (!actif("effets")) return;
      try { if (ctx && ctx.state === "running" && SONS[nom]) SONS[nom](); } catch (e) { /* rien */ }
      try { if (VIBRATIONS[nom] && navigator.vibrate) navigator.vibrate(VIBRATIONS[nom]); } catch (e) { /* rien */ }
    }
    const majBoutons = () => $$("[data-son]").forEach(b => b.setAttribute("aria-pressed", String(actif(b.dataset.son))));
    $$("[data-son]").forEach(b => b.addEventListener("click", () => {
      const k = b.dataset.son;
      local[k] = !actif(k); ecrireLocal(); majBoutons();
      if (k === "musique") { if (actif(k)) lancer(); else couper(0.3); }
      else if (actif(k)) jouer("bon");
    }));
    majBoutons();
    ["pointerdown", "keydown", "touchend"].forEach(t => addEventListener(t, geste, { capture: true, passive: true }));
    document.addEventListener("visibilitychange", () => { if (document.hidden) couper(0.2); else lancer(); });
    return {
      musique(on) { if (on === voulue) return; voulue = on; if (on) lancer(); else couper(1.6); },
      jouer,
      prechauffer: () => { element(); }
    };
  })();

  /* ---------- Pays et choix de réponse (comme capitales.js) ---------- */
  let PAYS = [], PARNOM = new Map();
  const DIFFICILES = new Set();   // noms des 50 pays retirés par « Sans les 50 plus difficiles »
  const SANS50 = "sans les 50 plus difficiles".replace(/ /g, "\u00a0");   // rappelé au décompte et à la fin, d'un bloc
  const parNom = n => PARNOM.get(n);
  const normaliser = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[ʻ’'`´]/g, "")
    .replace(/[^a-z0-9]+/g, " ").trim().replace(/^(la|le|les|l) /, "").replace(/\bste\b/g, "sainte").replace(/\bst\b/g, "saint");
  const formes = p => [...p.capitales, ...(p.aussi || [])].map(normaliser);
  const paysPrets = fetch("/capitales/pays.json", { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(d => { PAYS = d; PARNOM = new Map(d.map(p => [p.pays, p]));
      // Les 50 plus difficiles : les moins peuplés hors d'Europe (petites îles du Pacifique et des Antilles, petits pays
      // d'Afrique et d'Asie). En Europe, les petits pays (Vatican, Monaco, Luxembourg…) sont connus.
      const pop = p => (p.infos || {}).population || 0;
      d.filter(p => p.continent !== "Europe").sort((a, b) => pop(a) - pop(b) || a.pays.localeCompare(b.pays, "fr")).slice(0, 50)
        .forEach(p => DIFFICILES.add(p.pays));
      $("#dl-difficiles").textContent = [...DIFFICILES].sort((a, b) => a.localeCompare(b, "fr")).join(", "); });

  function question(p, sujet) {
    const bonne = sujet === "drapeau" ? p.pays : p.capitales[0];
    const o = melanger([bonne, ...(sujet === "drapeau" ? leurresDrapeau(p) : leurresCapitale(p, sujet))]);
    return { p: p.pays, o, b: o.indexOf(bonne) };
  }
  // Drapeaux : trois pays aux drapeaux semblables (au hasard parmi les plus proches), jamais un jumeau.
  function leurresDrapeau(p) {
    const jum = p.jumeaux || [], l = melanger((p.semblables || []).filter(n => !jum.includes(n)).slice(0, 6)).slice(0, 3);
    for (const x of melanger(PAYS)) { if (l.length >= 3) break; if (x.pays !== p.pays && !l.includes(x.pays) && !jum.includes(x.pays)) l.push(x.pays); }
    return l;
  }
  // Capitales : les leurres imposés, 1 ou 2 grandes villes du pays, puis (d'après le drapeau) les capitales des drapeaux semblables, puis des capitales du même continent.
  function leurresCapitale(p, sujet) {
    const bon = new Set(formes(p));
    const voisin = c => { const n = normaliser(c); return [...bon].some(f => f === n || f.includes(n) || n.includes(f)); };
    const prendre = l => melanger(l.filter(x => x !== p).map(x => x.capitales[0])).filter((c, k, a) => !voisin(c) && a.indexOf(c) === k);
    // Leurres imposés (Verchères pour le Canada) : toujours parmi les choix.
    let l = (p.toujours || []).concat(melanger((p.villes || []).filter(c => !voisin(c))).slice(0, Math.random() < 0.5 ? 1 : 2));
    if (sujet === "drapcap") {
      const jum = p.jumeaux || [], semblables = (p.semblables || []).filter(n => !jum.includes(n)).slice(0, 6).map(parNom).filter(Boolean);
      l = l.concat(prendre(semblables).filter(c => !l.includes(c))).slice(0, 3);
    }
    const jumelles = new Set((p.jumeaux || []).map(n => (parNom(n) || { capitales: [] }).capitales[0]));
    l = l.concat(prendre(PAYS.filter(x => x.continent === p.continent)).filter(c => !l.includes(c) && !jumelles.has(c)));
    if (l.length < 3) l = l.concat(prendre(PAYS).filter(c => !l.includes(c) && !jumelles.has(c)));
    return l.slice(0, 3);
  }
  const reponse = (q, sujet) => { const p = parNom(q.p) || { pays: q.p, capitales: [(q.o || [])[q.b] || ""] };
    return sujet === "drapeau" ? `${drap(p)} <b>${esc(p.pays)}</b> · capitale : ${esc(p.capitales.join(", "))}`
      : `${drap(p)} ${esc(p.pays)} : <b>${esc(sujet === "carte" ? p.capitales[0] : p.capitales.join(", "))}</b>`; };

  /* ---------- Carte (épingle) ----------
     La vue de carte-vue.js (la même qu'Épingle sur la carte), créée à la première question sur la carte, ou dès que le salon la
     choisit (pour que carte.json soit déjà là au départ). Un toucher plante l'épingle (un seul essai) ; on peut d'abord
     déplacer la carte et zoomer. Épingles : une goutte dorée (la vôtre) ou rouille (l'adversaire), avec le portrait du joueur. */
  let vue = null;
  const carte = () => vue || (window.MorandCarteVue ? (vue = MorandCarteVue($("#dl-svg"), { calque: "dl-calque", toucher: epingler })) : null);
  const kmTexte = d => `${Math.round(d).toLocaleString("fr-CA")} km`;
  const capitaleDe = nom => { const c = vue && vue.carte && (vue.carte.capitales[nom] || [])[0]; return c ? { nom: c[0], la: c[1], lo: c[2] } : null; };
  const llValide = c => Array.isArray(c) && c.length === 2 && c.every(Number.isFinite) && Math.abs(c[0]) <= 90 && Math.abs(c[1]) <= 540;
  // Distance (km) d'une épingle {c : [lat, lon]} à la capitale de la question ; null : pas d'épingle, ou carte pas encore chargée.
  const distanceDe = (c, q) => { const cap = c && llValide(c.c) && capitaleDe(q.p); return cap ? MorandCarteVue.km(c.c, [cap.la, cap.lo]) : null; };
  const valeurCarte = (ms, d) => ms >= 0 && ms < limite() ? Math.round((BONNE + reste(ms)) * Math.exp(-d / 1492.7)) : 0;
  // Points d'une épingle : 0 sans épingle valable ; null si la carte n'est pas encore chargée (on ne tranche pas encore).
  function ptsEpingle(c, q) {
    if (!c || !llValide(c.c)) return 0;
    const d = distanceDe(c, q);
    return d === null ? null : valeurCarte(Number(c.ms), d);
  }
  const SVG = "http://www.w3.org/2000/svg";
  const svgEl = (n, a) => { const e = document.createElementNS(SVG, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  // L'épingle d'un joueur, pointe sur [lat, lon] ; même taille à l'écran à tout zoom (data-echelle). Portrait : un des 15
  // connus seulement (MC.avatarValide), sinon un rond clair.
  function poserEpingle(r, ll) {
    if (!vue || !vue.calque) return;
    const qui = camp(r), [x, y] = vue.versXY(ll[0], ll[1]), a = ((salle && salle.joueurs) || {})[r] || {};
    const vieille = vue.calque.querySelector(".dl-epingle-" + qui);
    if (vieille) { if (Number(vieille.dataset.px) === x && Number(vieille.dataset.py) === y) return; vieille.remove(); }
    const g = svgEl("g", { class: "dl-epingle dl-epingle-" + qui, "data-echelle": 1, "data-px": x, "data-py": y }), corps = svgEl("g", { class: "dl-epingle-anim" });
    corps.appendChild(svgEl("path", { class: "dl-epingle-corps", d: "M0 0C-3 -8 -16 -14 -16 -28A16 16 0 1 1 16 -28C16 -14 3 -8 0 0Z" }));
    corps.appendChild(valide(a.av) ? svgEl("image", { href: `/capitales/compte/avatars/${a.av}.webp`, x: -13, y: -41, width: 26, height: 26 })
      : svgEl("circle", { class: "dl-epingle-point", cx: 0, cy: -28, r: 6 }));
    g.appendChild(corps); vue.calque.appendChild(g); vue.appliquer();
  }
  // Une nouvelle question : le monde entier, sans épingle (la vôtre si vous aviez déjà planté avant un rechargement).
  function viderCarte(dejaClic) {
    if (!vue || !vue.calque) return;
    vue.calque.innerHTML = "";
    $$("#dl-svg .cp-terre.cp-revele").forEach(t => t.classList.remove("cp-revele"));
    vue.toutVoir();
    if (dejaClic && llValide(dejaClic.c)) poserEpingle(role, dejaClic.c);
  }
  // Le résultat : la capitale, le pays en relief, chaque épingle reliée à la capitale ; la vue les montre toutes.
  function montrerEpingles(q, clics) {
    const cap = capitaleDe(q.p); if (!cap || !vue.calque) return;
    const [cx, cy] = vue.versXY(cap.la, cap.lo), pts = [[cx, cy]], calque = vue.calque;
    const t = $(`#dl-svg .cp-terre[data-pays="${CSS.escape(q.p)}"]`); if (t) t.classList.add("cp-revele");
    const traits = [];
    for (const r of autres().concat(role)) {
      const c = clics[r]; if (!c || !llValide(c.c)) continue;
      const [x, y] = vue.versXY(c.c[0], c.c[1]); pts.push([x, y]);
      const t = svgEl("line", { class: "cp-trait dl-trait-" + camp(r), x1: x, y1: y, x2: cx, y2: cy, "data-trait": 2 });
      calque.insertBefore(t, calque.firstChild); traits.push(t);
      poserEpingle(r, c.c);
    }
    const point = svgEl("circle", { class: "cp-capitale", cx, cy, "data-r": 7, r: 1, "data-trait": 2 });
    calque.insertBefore(point, calque.querySelector(".dl-epingle"));
    vue.cadrer(pts, 0.5);
    MorandCarteVue.reveler(traits, point);   // les traits filent des épingles à la capitale, qui apparaît au bout
  }
  $("#dl-zoom-plus").addEventListener("click", () => { if (vue && vue.vue) vue.zoomer(1.6); });
  $("#dl-zoom-moins").addEventListener("click", () => { if (vue && vue.vue) vue.zoomer(1 / 1.6); });
  $("#dl-zoom-tout").addEventListener("click", () => { if (vue && vue.vue) vue.toutVoir(); });
  window.addEventListener("resize", () => { if (vue && vue.vue && !$("#dl-carte").hidden) vue.appliquer(); });

  /* ---------- Accueil ---------- */
  const champCode = $("#dl-code");
  const MC = window.MorandCompte;   // compte facultatif (compte/compte.js)
  // Portraits : les 15 du compte. Celui de l'adversaire vient de la base (que tout joueur peut écrire) : il passe toujours par
  // MC.avatar, qui n'accepte que les 15 noms connus (sinon, une boussole).
  const valide = a => !!MC && MC.avatarValide(a);
  const av = (a, taille) => MC ? MC.avatar(valide(a) ? a : null, taille) : "";
  /* Identité. Avec un compte : le pseudo et le portrait du profil, qui se changent dans Mon compte (pas ici). Sans compte : un nom
     amusant et un portrait tirés au hasard, gardés sur l'appareil ; « Un autre nom » en tire d'autres. À la fin d'un premier duel,
     ce nom entre au classement des duels (MC.assurerInvite : compte anonyme) ; « Un autre nom » renomme alors aussi ses lignes. */
  const BETES = ["Orignal", "Castor", "Caribou", "Huard", "Carcajou", "Ouaouaron", "Pingouin", "Lama", "Yéti", "Koala", "Toucan", "Morse",
    "Panda", "Hibou", "Chameau", "Zèbre", "Tatou", "Wombat", "Lynx", "Yack", "Dahu", "Gnou", "Narval", "Capybara", "Pélican", "Flamant"];
  const TRAITS = ["égaré", "pressé", "frileux", "rêveur", "distrait", "têtu", "curieux", "nomade", "intrépide", "voyageur", "perdu", "bavard",
    "timide", "futé", "gourmand", "pensif", "polyglotte", "audacieux", "matinal", "endormi", "sans carte", "en vadrouille"];
  const auHasard = l => l[Math.floor(Math.random() * l.length)];
  const nomAuHasard = () => { for (;;) { const n = `${auHasard(BETES)} ${auHasard(TRAITS)}`; if (n.length <= 16) return n; } };
  const CLE_INVITE = "morand-duel-invite";
  const auClassement = () => { const g = MC && MC.invite && MC.invite(); return g && g.profil ? g : null; };
  function invite(neuf) {
    const g = auClassement();
    if (g && !neuf) {   // déjà au classement : son nom y est réservé (gardé aussi ici, au cas où ce compte anonyme se perdrait)
      const x = { nom: g.profil.pseudo, av: g.profil.avatar };
      try { localStorage.setItem(CLE_INVITE, JSON.stringify(x)); } catch (e) { /* navigation privée */ }
      return x;
    }
    let x = null;
    try { x = JSON.parse(localStorage.getItem(CLE_INVITE) || sessionStorage.getItem(CLE_INVITE)); } catch (e) { /* rien */ }
    if (neuf || !x || typeof x.nom !== "string" || !x.nom) x = { nom: nomAuHasard(), av: MC ? auHasard(Object.keys(MC.PORTRAITS)) : null };
    try { localStorage.setItem(CLE_INVITE, JSON.stringify(x)); } catch (e) { /* navigation privée */ }
    return x;
  }
  // « Un autre nom » : au classement, le nouveau nom y est réservé (pris par un autre joueur : on en tire un autre).
  async function autreNom() {
    if (auClassement()) {
      for (let i = 0; i < 5; i++) {
        const x = { nom: nomAuHasard(), av: auHasard(Object.keys(MC.PORTRAITS)) };
        try { await MC.renommerInvite(x.nom, x.av); break; } catch (e) { if (e.code !== "pris" && e.code !== "refus") break; }
      }
    } else invite(true);
  }
  let monNom = "", monPortrait = null;
  const portrait = () => monPortrait;
  function identite() {
    const s = MC && MC.session(), p = s && s.profil, x = p ? { nom: p.pseudo, av: p.avatar } : invite();
    monNom = String(x.nom || "").trim().slice(0, 16) || "Joueur"; monPortrait = valide(x.av) ? x.av : null;
    const e = $("#dl-moi-portrait"), k = monPortrait || "";
    if (e.dataset.av !== k || !e.innerHTML) { e.dataset.av = k; e.innerHTML = av(monPortrait, "moyen"); }
    $("#dl-moi-nom").textContent = monNom;
    $("#dl-moi-bas").innerHTML = p ? '<a href="/capitales/compte/">Modifier dans Mon compte</a>'
      : `<button type="button" class="dl-lien" id="dl-autre-nom">Un autre nom</button> · <a href="/capitales/compte/">${s ? "Choisir un pseudo" : "Se connecter"}</a>`;
    const b = $("#dl-autre-nom");
    if (b) b.addEventListener("click", async () => {
      b.disabled = true;
      try { await autreNom(); } finally { identite(); const n = $("#dl-autre-nom"); if (n) n.focus(); }
    });
  }
  identite();
  document.addEventListener("morand-compte", identite);
  document.addEventListener("morand-invite", identite);
  if ("nom" in local || "av" in local) { delete local.nom; delete local.av; ecrireLocal(); }   // nom et portrait autrefois choisis à la main
  /* ---------- Meilleurs duellistes : les 5 premiers du classement des duels (victoires), avec leur portrait ----------
     Lu sans compte ; le joueur (compte, ou invité déjà au classement) se voit surligné, ou son rang s'il est plus loin. Sur l'accueil
     et à l'écran de fin. */
  const TOP = "duel-victoires";
  async function afficherTop(sel) {
    const el = $(sel); if (!MC || !MC.disponible) return;
    const n = String(Math.random()); el.dataset.n = n;
    let liste, vous = "";
    try { liste = await MC.lireClassement(TOP, 5); } catch (e) { return; }
    const s = MC.session() || auClassement(), moi = s && s.uid, mien = s && s.profil && s.profil.scores && s.profil.scores[TOP];
    if (mien > 0 && !s.banni && !liste.some(x => x.uid === moi)) {
      try { const x = await MC.rang(TOP, mien); vous = `<p class="dl-top-vous">Vous : ${x.rang}<sup>e</sup> sur ${x.total} · ${esc(MC.unite(TOP, mien))}</p>`; } catch (e) { /* sans rang */ }
    }
    if (el.dataset.n !== n) return;
    const lignes = liste.length ? liste.map(x => {
      const rang = 1 + liste.filter(y => y.s > x.s).length, cMoi = x.uid === moi;
      return `<li class="dl-top-ligne mc-r${rang}${cMoi ? " dl-top-moi" : ""}"><span class="mc-rang">${rang}</span>${MC.avatar(x.a, "petit")}`
        + `<span class="dl-top-nom">${esc(x.p || "?")}${cMoi ? " <small>(vous)</small>" : ""}</span><span class="dl-top-score">${esc(MC.unite(TOP, x.s))}</span></li>`;
    }).join("") : `<li class="dl-top-vide">Personne encore : le premier duel gagné ouvrira le classement.</li>`;
    const entrer = s && s.profil ? "" : MC.session() ? ' · <a href="/capitales/compte/">Choisir un pseudo pour y entrer</a>' : "";
    el.innerHTML = `<p class="cp-mode-tag">Meilleurs duellistes</p><ol class="dl-top-liste">${lignes}</ol>${vous}`
      + `<p class="dl-top-bas"><a href="/capitales/classement/#${TOP}">Classement complet</a>${entrer}</p>`;
    el.hidden = false;
  }
  afficherTop("#dl-top-accueil");

  // Portrait d'un joueur dans un emplacement : remplacé seulement s'il change (pas de clignotement à chaque mise à jour).
  const poserPortrait = (sel, a, taille) => { const e = $(sel), k = valide(a) ? a : ""; if (e.dataset.av === k) return; e.dataset.av = k; e.innerHTML = av(k, taille); };
  const erreur = t => { $("#dl-erreur").textContent = t; };
  const occupe = b => { $("#dl-creer").disabled = b; $("#dl-rejoindre").disabled = b; };
  champCode.addEventListener("input", () => { champCode.value = champCode.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4); });
  const duLien = decodeURIComponent(location.hash.slice(1)).toUpperCase();
  if (/^[A-Z]{4}$/.test(duLien)) champCode.value = duLien;

  /* ---------- État ---------- */
  let code = null, role = null, salle = null, flux = null, tour = null, rendreId = null, vueFin = "", arbMin = null, battementId = null, premiers = 0;
  // Version de la page (dans la présence de chaque joueur) : 2 = la revanche part quand les deux l'ont demandée ; 3 = le quiz
  // sur la carte ; 4 = à trois (une page d'avant ne sait pas les jouer : l'hôte attend qu'elle se recharge).
  const VERSION = 4;
  let revancheLancee = null;   // la revanche de cette partie, déjà lancée par l'hôte (une seule fois)
  let connecte = false, ouvertUneFois = false, recu = false;

  /* ---------- Firebase, sans bibliothèque : API REST (fetch) et flux en direct (EventSource) ----------
     Aucun script d'une autre entreprise sur le site (README, Règles) : la page parle à la base directement. Les écritures sont des
     POST simples (corps texte, méthode dans x-http-method-override) : pas de requête préalable du navigateur, un seul aller-retour par clic.
     Heure du serveur : chaque écriture de présence renvoie l'heure du serveur ({".sv": "timestamp"}) ; l'écart avec l'horloge de
     l'appareil est pris sur l'aller-retour le plus court. Présence : « vu » rafraîchi toutes les BATTEMENT ms ; hors ligne après HORS_LIGNE. */
  const emu = /^(127\.0\.0\.1|localhost)$/.test(location.hostname) && new URLSearchParams(location.search).get("emulateur");   // tests : émulateur local
  const BASE = emu ? "http://" + emu : String(window.DUEL_BASE || "").trim().replace(/\/+$/, "");
  if (!/^https?:\/\/[a-z0-9.:-]+$/i.test(BASE)) { $("#dl-config").hidden = false; occupe(true); return; }
  const BATTEMENT = 4000, HORS_LIGNE = 12000, SV = { ".sv": "timestamp" };
  const adresse = (chemin, params = {}) => {
    const u = new URL(`${BASE}/${chemin}.json`);
    if (emu) u.searchParams.set("ns", "demo-duel");
    for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
    return u.href;
  };
  async function requete(methode, chemin, corps, { params = {}, garder = false, delai = 0 } = {}) {
    // delai : abandon au bout de tant de ms (réseau mobile bloqué) ; l'appelant relit alors la partie.
    const ctl = delai && !garder ? new AbortController() : null, minuterie = ctl && setTimeout(() => ctl.abort(), delai), signal = ctl ? ctl.signal : null;
    try {
      const r = methode === "GET" ? await fetch(adresse(chemin, params), { cache: "no-store", signal })
        : await fetch(adresse(chemin, { ...params, "x-http-method-override": methode }), { method: "POST", body: corps === undefined ? "" : JSON.stringify(corps), keepalive: garder, cache: "no-store", signal });
      if (!r.ok) throw new Error(r.status);
      return await r.json();
    } finally { clearTimeout(minuterie); }
  }
  let decalage = 0, meilleur = Infinity;
  const maintenant = () => Date.now() + decalage;
  // Écriture qui renvoie l'heure du serveur (champ « vu » ou « cree ») : met à jour l'écart d'horloge.
  async function horodater(methode, chemin, corps, champ) {
    const t1 = Date.now(), r = await requete(methode, chemin, corps), t2 = Date.now();
    const s = r && (champ.split("/").reduce((o, k) => o && o[k], r));
    meilleur *= 1.02;   // un vieil échantillon finit par céder la place
    if (typeof s === "number" && t2 - t1 <= meilleur) { meilleur = t2 - t1; decalage = s - (t1 + t2) / 2; }
    return r;
  }
  const enLigneJ = x => !!x && x.la !== false && maintenant() - (x.vu || 0) < HORS_LIGNE;

  // Arbre local de la partie : chaque événement « put » remplace une branche, « patch » en remplace plusieurs.
  function poser(racine, chemin, val) {
    const k = chemin.split("/").filter(Boolean);
    if (!k.length) return val;
    if (!racine || typeof racine !== "object") racine = {};
    let n = racine;
    for (let i = 0; i < k.length - 1; i++) { if (!n[k[i]] || typeof n[k[i]] !== "object") n[k[i]] = {}; n = n[k[i]]; }
    if (val === null) delete n[k[k.length - 1]]; else n[k[k.length - 1]] = val;
    return racine;
  }
  // Écriture dans la partie, appliquée tout de suite ici (l'écho du serveur la confirme) ; en cas d'échec, on relit tout.
  function modifierSalle(maj, siEchec) {
    if (!code) return;
    for (const [k, v] of Object.entries(maj)) salle = poser(salle, k, JSON.parse(JSON.stringify(v)));
    requete("PATCH", "duels/" + code, maj, { delai: RENVOI }).catch(() => { if (siEchec) siEchec(); if (code) ecouter(code); });
    rendre(); arbitrer();
  }

  let dernierFlux = 0;   // heure (appareil) du dernier message du flux
  function ecouter(c) {
    if (flux) flux.close();
    dernierFlux = Date.now(); connecte = false;
    flux = new EventSource(adresse("duels/" + c));
    flux.onopen = () => { dernierFlux = Date.now(); connecte = ouvertUneFois = true; majReseau(); };
    flux.onerror = () => { connecte = false; majReseau(); };   // EventSource se reconnecte seul ; le serveur renvoie alors toute la partie
    const recevoir = fusion => e => {
      dernierFlux = Date.now();
      let m; try { m = JSON.parse(e.data); } catch (x) { return; }
      if (!m || typeof m.path !== "string" || flux === null) return;
      if (fusion) for (const [k, v] of Object.entries(m.data || {})) salle = poser(salle, m.path + "/" + k, v);
      else salle = poser(salle, m.path, m.data);
      connecte = true; recu = true; rendre(); arbitrer();
    };
    flux.addEventListener("put", recevoir(false));
    flux.addEventListener("patch", recevoir(true));
    flux.addEventListener("keep-alive", () => { dernierFlux = Date.now(); });
    flux.addEventListener("cancel", () => { quitter(); erreur("La partie n'est plus accessible."); });
  }

  $("#dl-creer").addEventListener("click", async () => {
    erreur(""); occupe(true);
    try {
      await paysPrets;
      let c = null;
      for (let k = 0; k < 8 && !c; k++) {
        const essai = Array.from({ length: 4 }, () => LETTRES[Math.floor(Math.random() * LETTRES.length)]).join("");
        const v = await requete("GET", "duels/" + essai);
        if (!v || maintenant() - (v.cree || 0) > VIEILLE) c = essai;
      }
      if (!c) throw new Error("aucun code libre");
      const reglages = { sujet: SUJETS[local.sujet] ? local.sujet : "drapcap", n: NOMBRES.includes(local.n) ? local.n : 10, facile: local.facile === true };
      await horodater("PUT", "duels/" + c, { cree: SV, etat: "salon", reglages, joueurs: { a: { id: MOI, nom: monNom, av: portrait(), la: true, vu: SV, v: VERSION } } }, "cree");
      nettoyer();
      await entrer(c, "a");
    } catch (e) { erreur("La partie n'a pas pu être créée. Vérifiez la connexion et réessayez."); }
    occupe(false);
  });

  $("#dl-form-code").addEventListener("submit", async e => {
    e.preventDefault(); erreur("");
    const c = champCode.value.toUpperCase();
    if (!/^[A-Z]{4}$/.test(c)) { erreur("Le code a 4 lettres."); champCode.focus(); return; }
    occupe(true);
    try {
      await paysPrets;
      const v = await requete("GET", "duels/" + c), j = v && v.joueurs;
      if (!j || !j.a) erreur("Aucune partie avec ce code.");
      else if (v.jeu === "cmfc") erreur("Ce code est celui d'un duel de la section Examen CMFC : entrez-le sur la page de ce duel.");
      else if (j.a.id === MOI) await entrer(c, "a");
      else {
        // Votre place si vous y étiez déjà, sinon une place jamais prise (b, puis c), sinon celle d'un joueur parti. Une place est
        // prise si son joueur s'est montré depuis moins de HORS_LIGNE (comparé au dernier signe de l'hôte : même horloge).
        const prise = r => j[r] && j[r].la !== false && Math.abs((j.a.vu || 0) - (j[r].vu || 0)) < HORS_LIGNE;
        const r = ["b", "c"].find(x => j[x] && j[x].id === MOI) || ["b", "c"].find(x => !j[x]) || ["b", "c"].find(x => !prise(x));
        if (!r) erreur("Cette partie a déjà trois joueurs.");
        else { await horodater("PUT", `duels/${c}/joueurs/${r}`, { id: MOI, nom: monNom, av: portrait(), la: true, vu: SV, v: VERSION }, "vu"); await entrer(c, r); }
      }
    } catch (e) { erreur("Impossible de rejoindre la partie. Vérifiez la connexion et réessayez."); }
    occupe(false);
  });

  // Les parties de plus d'un jour sont effacées (10 à la fois) quand on en crée une (regles.json permet cette seule lecture de la liste).
  function nettoyer() {
    requete("GET", "duels", undefined, { params: { orderBy: '"cree"', endAt: String(Math.round(maintenant() - VIEILLE)), limitToFirst: "10" } })
      .then(v => { for (const k of Object.keys(v || {})) if (/^[A-HJ-NP-Z]{4}$/.test(k) && k !== code) requete("DELETE", "duels/" + k).catch(() => {}); }).catch(() => {});
  }

  async function entrer(c, r) {
    await paysPrets;
    code = c; role = r; salle = null; recu = false; tranches.clear();
    try { sessionStorage.setItem(SESSION, JSON.stringify({ code: c, role: r })); } catch (e) { /* rien */ }
    history.replaceState(null, "", location.pathname + location.search + "#" + c);
    ecouter(c); audio.prechauffer();
    clearInterval(battementId); premiers = 3;
    battement(); battementId = setInterval(battement, BATTEMENT);
  }

  // Présence et heure du serveur ; les trois premiers battements, rapprochés, affinent l'écart d'horloge avant la partie.
  function battement() {
    if (!code) return;
    const c = code, r = role;
    horodater("PATCH", `duels/${c}/joueurs/${r}`, { la: true, vu: SV, v: VERSION }, "vu")
      .then(() => { if (code === c && premiers-- > 0) setTimeout(battement, 250); }).catch(() => {});
  }
  // Toutes les 2 s : qui est encore là (un joueur sans battement depuis HORS_LIGNE est hors ligne), une question à trancher
  // en retard, et un flux muet. Nos propres battements y reviennent toutes les BATTEMENT ms : muet depuis SILENCE ms, le flux
  // est coupé sans le dire (réseau mobile) ; on le rouvre, et le serveur renvoie toute la partie.
  function veiller() {
    if (!code) return;
    if (Date.now() - dernierFlux > SILENCE) ecouter(code);
    if (recu && salle) { rendre(); arbitrer(); }
  }
  setInterval(veiller, 2000);
  // Retour sur la page (téléphone déverrouillé, autre application) : signe de vie, et flux rouvert s'il s'est tu.
  function reveil() {
    if (!code) return;
    battement();
    if (Date.now() - dernierFlux > BATTEMENT + 1000) ecouter(code);
    veiller();
  }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") reveil(); });
  window.addEventListener("pagehide", () => { if (code) requete("PATCH", `duels/${code}/joueurs/${role}`, { la: false }, { garder: true }).catch(() => {}); });
  window.addEventListener("pageshow", e => { if (e.persisted) reveil(); });

  function quitter() {
    if (code) requete("PATCH", `duels/${code}/joueurs/${role}`, { la: false }, { garder: true }).catch(() => {});
    if (flux) flux.close();
    flux = null; clearInterval(battementId); connecte = ouvertUneFois = false;
    code = role = salle = null; recu = false; finTour(); clearTimeout(rendreId); clearTimeout(arbMin);
    try { sessionStorage.removeItem(SESSION); } catch (e) { /* rien */ }
    history.replaceState(null, "", location.pathname + location.search);
    afficher("accueil"); majReseau();
  }
  $("#dl-quitter-salon").addEventListener("click", quitter);
  // Partager le lien de la partie : feuille de partage du téléphone, sinon copie dans le presse-papiers, sinon le lien affiché.
  $("#dl-partager").addEventListener("click", async () => {
    if (!code) return;
    const lien = `${location.origin}/capitales/duel/#${code}`, note = $("#dl-copie");
    const montrer = t => { note.textContent = t; clearTimeout(note._id); note._id = setTimeout(() => { note.textContent = ""; }, 4000); };
    if (navigator.share) {
      try { await navigator.share({ title: "Duel des capitales", text: `Rejoignez ma partie (code ${code}) :`, url: lien }); return; }
      catch (e) { if (e && e.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(lien); montrer("Lien copié !"); }
    catch (e) { note.textContent = lien; }
  });
  $("#dl-quitter-fin").addEventListener("click", quitter);
  $("#dl-arreter").addEventListener("click", () => {
    if (role === "a") { if (confirm("Arrêter la partie ? Tous les joueurs reviennent au salon.")) modifierSalle({ etat: "salon" }); }
    else if (confirm("Quitter la partie ?")) quitter();
  });

  /* ---------- Affichage ---------- */
  let verrou = null;   // l'écran reste allumé pendant le duel
  async function eveil(on) {
    try {
      if (on && !verrou && navigator.wakeLock && document.visibilityState === "visible") { verrou = await navigator.wakeLock.request("screen"); verrou.addEventListener("release", () => { verrou = null; }); }
      else if (!on && verrou) { verrou.release(); verrou = null; }
    } catch (e) { verrou = null; }
  }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && code) eveil(true); });

  function afficher(vue) {
    if (vue === "accueil" && $("#dl-accueil").hidden) afficherTop("#dl-top-accueil");   // retour à l'accueil : classement à jour
    for (const v of ["accueil", "salon", "partie", "fin"]) $("#dl-" + v).hidden = v !== vue;
    if (vue !== "partie") ecrans(null);
    audio.musique(vue === "partie");
    const jeu = vue === "partie" || vue === "fin";
    if (jeu !== document.body.classList.contains("dl-en-jeu")) { document.body.classList.toggle("dl-en-jeu", jeu); window.scrollTo({ top: 0, behavior: "instant" }); }
    eveil(vue !== "accueil");
  }

  function majReseau() {
    const el = $("#dl-reseau"), hors = code && salle && salle.joueurs && salle.etat !== "salon" && dansPartie()
      ? autres().map(r => salle.joueurs[r]).filter(x => x && !enLigneJ(x)) : [];
    const t = !code ? "" : !connecte && ouvertUneFois ? "Connexion perdue : reconnexion…"
      : hors.length ? `${noms(hors.map(x => x.nom))} ${hors.length > 1 ? "sont" : "est"} hors ligne.` : "";
    el.textContent = t; el.hidden = !t;
  }

  function rendre() {
    clearTimeout(rendreId);
    if (!code) return afficher("accueil");
    const j = salle && salle.joueurs;
    if (!salle || !salle.etat || !j || !j.a) { quitter(); erreur("Cette partie n'existe plus."); return; }
    if (!j[role] || j[role].id !== MOI) { quitter(); erreur("Un autre appareil a pris votre place dans cette partie."); return; }
    majReseau();
    if (salle.etat === "salon") { finTour(); vueFin = ""; afficher("salon"); return rendreSalon(); }
    // Arrivé pendant une partie (3e joueur) : il attend au salon et jouera la suivante.
    if (!dansPartie()) { finTour(); vueFin = ""; afficher("salon"); rendreSalon(); $("#dl-attente").textContent = "Une partie est en cours : vous jouerez la suivante."; return; }
    const m = enCours();
    if (!m) return;
    // Après la dernière question, sa réponse reste affichée PAUSE ms avant le bilan.
    if (salle.etat === "jeu" && (!m.fini || maintenant() < m.t0)) {
      vueFin = ""; afficher("partie"); rendrePartie(m);
      if (m.fini) rendreId = setTimeout(rendre, m.t0 - maintenant() + 20);
      return;
    }
    finTour(); afficher("fin"); rendreFin();
  }

  /* ---------- Salon ---------- */
  function rendreSalon() {
    const j = salle.joueurs, reg = salle.reglages || {};
    $("#dl-code-affiche").textContent = code;
    const vide = t => `<li class="dl-vide"><span class="dl-pastille" aria-hidden="true"></span>${t}</li>`;
    const ligne = r => {
      const x = j[r], la = enLigneJ(x);
      return `<li><span class="dl-pastille${la ? " dl-la" : ""}" aria-hidden="true"></span>${av(x.av, "petit")}<span>${esc(x.nom)}${r === role ? " <small>(vous)</small>" : ""}${r === "a" ? " <small>· a créé la partie</small>" : ""}${la ? "" : " <small>· hors ligne</small>"}</span></li>`;
    };
    $("#dl-joueurs").innerHTML = ligne("a") + (j.b ? ligne("b") : vide("En attente d'un adversaire…"))
      + (j.c ? ligne("c") : j.b ? vide("Place libre pour un 3<sup>e</sup> joueur") : "");
    $$("input[name=dl-sujet]").forEach(x => { x.checked = x.value === reg.sujet; x.disabled = role !== "a"; });
    $$("input[name=dl-n]").forEach(x => { x.checked = Number(x.value) === reg.n; x.disabled = role !== "a"; });
    $$("input[name=dl-pays]").forEach(x => { x.checked = x.value === (reg.facile === true ? "facile" : "tous"); x.disabled = role !== "a"; });
    // Prêt : l'hôte et au moins un adversaire en ligne. Une page d'avant ne sait jouer ni sur la carte, ni à trois.
    const la = ["b", "c"].filter(r => enLigneJ(j[r])), pret = enLigneJ(j.a) && la.length > 0;
    const vieuxCarte = reg.sujet === "carte" ? la.find(r => !(j[r].v >= 3)) : null, vieuxTrois = la.length > 1 ? la.find(r => !(j[r].v >= 4)) : null;
    const vieux = vieuxCarte || vieuxTrois, absent = ["b", "c"].find(r => j[r] && !enLigneJ(j[r]));
    if (reg.sujet === "carte" && carte()) vue.charger().catch(() => {});
    $("#dl-commencer").hidden = role !== "a"; $("#dl-commencer").disabled = !pret || !!vieux;
    $("#dl-attente").textContent = role === "a" ? (vieux ? `${j[vieux].nom} doit recharger sa page pour jouer ${vieuxCarte ? "sur la carte" : "à trois"}.`
      : pret ? "" : absent ? `${j[absent].nom} est hors ligne.` : "Donnez le code (ou le lien) à un ou deux adversaires.")
      : `${j.a.nom} choisit le quiz et lance la partie…`;
  }
  $$("input[name=dl-sujet], input[name=dl-n], input[name=dl-pays]").forEach(x => x.addEventListener("change", () => {
    if (role !== "a" || !code) return;
    const sujet = ($("input[name=dl-sujet]:checked") || {}).value, n = Number(($("input[name=dl-n]:checked") || {}).value),
      facile = ($("input[name=dl-pays]:checked") || {}).value === "facile";
    if (!SUJETS[sujet] || !NOMBRES.includes(n)) return;
    local.sujet = sujet; local.n = n; local.facile = facile; ecrireLocal();
    modifierSalle({ reglages: { sujet, n, facile } });
  }));

  // L'hôte tire les questions et les envoie toutes d'un coup ; la première s'affiche dans DEPART ms (3, 2, 1).
  function commencer() {
    if (role !== "a" || !salle || !PAYS.length) return;
    const reg = salle.reglages || {}, sujet = SUJETS[reg.sujet] ? reg.sujet : "drapcap", n = NOMBRES.includes(reg.n) ? reg.n : 10;
    const facile = reg.facile === true && DIFFICILES.size > 0;   // les leurres, eux, peuvent venir des 50 retirés
    // Les joueurs en ligne au départ ; une page d'avant doit d'abord se recharger (carte, ou partie à trois).
    const j = salle.joueurs || {}, parts = ROLES.filter(r => r === "a" || enLigneJ(j[r]));
    if (parts.length < 2) return;
    if (sujet === "carte" && parts.some(r => r !== "a" && !(j[r].v >= 3))) return;
    if (parts.length > 2 && parts.some(r => r !== "a" && !(j[r].v >= 4))) return;
    const q = melanger(facile ? PAYS.filter(p => !DIFFICILES.has(p.pays)) : PAYS).slice(0, n).map(p => sujet === "carte" ? { p: p.pays } : question(p, sujet));
    const avant = salle.partie, id = ((avant && avant.id) || 0) + 1;
    // Clics et résultats de la partie précédente effacés un à un : rejouée plus tard par le réseau, cette écriture ne touche
    // pas la nouvelle partie. (manche et finT : restes de l'ancienne version de la page.)
    const maj = { etat: "jeu", partie: { id, sujet, n, facile, limite: sujet === "carte" ? LIMITE_CARTE : LIMITE, j: parts, t0: Math.round(maintenant() + DEPART), q }, manche: null, finT: null, revanche: null };
    if (avant && avant.q) avant.q.forEach((x, i) => { maj["res/" + cleDe(avant, i)] = null; maj["clics/" + cleDe(avant, i)] = null; });
    modifierSalle(maj);
  }
  $("#dl-commencer").addEventListener("click", commencer);
  /* Revanche : chacun la demande (« revanche/a », « revanche/b »… : le numéro de la partie finie) ; elle part quand tous les joueurs
     encore en ligne l'ont demandée, lancée par l'hôte. Face à une page d'avant cette règle (sans version), l'hôte la lance seul. */
  $("#dl-revanche").addEventListener("click", () => {
    const P = salle && salle.partie; if (!P || !role) return;
    const aut = autres();
    if (role === "a" && aut.length === 1 && !(((salle.joueurs || {})[aut[0]] || {}).v >= 2)) return commencer();
    modifierSalle({ ["revanche/" + role]: P.id });
  });
  $("#dl-reglages").addEventListener("click", () => { if (role === "a") modifierSalle({ etat: "salon", revanche: null }); });

  /* ---------- Partie ---------- */
  const cleDe = (P, i) => P.id + "-" + i;
  // Question en cours : la première sans résultat. Son départ (t0) est inscrit dans le résultat précédent (dans la partie pour
  // la première) ; après la dernière, fini, et t0 est l'heure du bilan.
  function enCours() {
    const P = salle && salle.partie, R = (salle && salle.res) || {};
    if (!P || !Array.isArray(P.q) || !P.q.length) return null;
    const n = Math.min(Number(P.n) || P.q.length, P.q.length);
    let i = 0;
    while (i < n && R[cleDe(P, i)]) i++;
    return { i, n, t0: i ? Number(R[cleDe(P, i - 1)].t) || 0 : Number(P.t0) || 0, fini: i >= n };
  }
  // Joueurs de la partie (fixés au départ) ; une partie lancée par une page d'avant : a et b.
  const joueursDe = P => P && Array.isArray(P.j) && P.j.filter(r => ROLES.includes(r)).length >= 2 ? P.j.filter(r => ROLES.includes(r)) : ["a", "b"];
  const participants = () => joueursDe(salle && salle.partie);
  const dansPartie = () => participants().includes(role);
  const autres = () => participants().filter(r => r !== role);
  const trois = () => participants().length > 2;
  // Place à l'écran : vous, puis vos adversaires dans l'ordre (« lui », « lui2 »).
  const camp = r => r === role ? "moi" : autres().indexOf(r) === 1 ? "lui2" : "lui";
  const noms = l => l.length > 1 ? l.slice(0, -1).join(", ") + " et " + l[l.length - 1] : l[0] || "";
  function points() {
    const P = salle.partie, parts = joueursDe(P), t = Object.fromEntries(parts.map(r => [r, 0])), pre = P.id + "-";
    for (const [k, v] of Object.entries(salle.res || {})) if (k.startsWith(pre) && v) for (const r of parts) t[r] += Number(v[r]) || 0;
    return t;
  }
  // Rang d'un joueur (1 = en tête, ex æquo compris) et issue pour vous : « gagne » (seul en tête), « egal » (ex æquo en tête), « perdu ».
  const rangDe = (t, r) => 1 + Object.values(t).filter(x => x > t[r]).length;
  const enTete = t => { const max = Math.max(...Object.values(t)); return Object.keys(t).filter(r => t[r] === max); };
  const issue = t => { const tete = enTete(t); return !tete.includes(role) ? "perdu" : tete.length > 1 ? "egal" : "gagne"; };
  const place = n => n === 1 ? "1<sup>re</sup>" : `${n}<sup>e</sup>`;
  const nomDe = r => r === role ? "Vous" : ((salle.joueurs || {})[r] || {}).nom || "Adversaire";

  function rendrePartie(m) {
    const P = salle.partie;
    // Le résultat porte le départ de la question suivante : pendant la pause, la question tranchée reste affichée avec sa
    // réponse ; la suivante se prépare 100 ms avant son t0. Après la dernière, sa réponse reste jusqu'au bilan.
    let i = m.i;
    const avant = m.t0 - maintenant();
    if (i > 0 && (avant > 120 || m.fini)) { i--; if (avant > 120 && !m.fini) rendreId = setTimeout(rendre, avant - 100); }
    const cle = cleDe(P, i), q = P.q[i]; if (!q) return;
    const res = (salle.res || {})[cle], clics = (salle.clics || {})[cle] || {}, pts = points();
    const aut = autres();
    $("#dl-tableau").classList.toggle("dl-trois", aut.length > 1); $("#dl-camp-lui2").hidden = aut.length < 2;
    $("#dl-nom-moi").textContent = (salle.joueurs[role] || {}).nom || "Vous";
    poserPortrait("#dl-av-moi", (salle.joueurs[role] || {}).av, "petit");
    $("#dl-pts-moi").textContent = pts[role];
    aut.forEach((r, k) => {
      const s = k ? "2" : "";
      $("#dl-nom-lui" + s).textContent = nomDe(r); poserPortrait("#dl-av-lui" + s, (salle.joueurs[r] || {}).av, "petit");
      $("#dl-pts-lui" + s).textContent = pts[r]; $("#dl-a-clique" + s).hidden = !clics[r] || !!res;
    });
    if (aut.length < 2) $("#dl-a-clique2").hidden = true;
    $("#dl-rang").textContent = `${i + 1} / ${m.n}`;
    if (!tour || tour.cle !== cle) preparer(cle, i, i === m.i ? m.t0 : 0, q, P.sujet, clics[role]);
    for (const r of aut) if (clics[r] && !tour.vus.has(r)) { tour.vus.add(r); if (tour.revele && !res) audio.jouer("autre"); }
    if (res && !tour.fini) conclure(res, q, clics, P.sujet);
  }

  function finTour() { if (tour) tour.ids.forEach(clearTimeout); tour = null; }
  // Un seul écran à la fois par-dessus la question (décompte, manche, intro) ; null : aucun.
  function ecrans(garde) { for (const e of ["#dl-decompte", "#dl-manche", "#dl-intro"]) $(e).hidden = e !== garde; }
  // Crans dorés : autant d'allumés que de secondes au compteur (le bonus en jeu, ou gagné).
  const crans = n => $$("#dl-crans i").forEach((x, k) => x.classList.toggle("dl-on", k < n));
  function monter(sel, n) { const g = $(sel); g.textContent = n ? "+" + n : ""; g.classList.remove("dl-monte"); if (n) { void g.offsetWidth; g.classList.add("dl-monte"); } }

  // Nouvelle question : prête mais masquée jusqu'à t0 (les drapeaux sont déjà chargés), puis affichée en même temps sur les deux appareils.
  function preparer(cle, i, t0, q, sujet, dejaClic) {
    finTour();
    const p = parNom(q.p) || { pays: q.p, drapeau: "" };
    tour = { cle, i, t0, revele: false, debut: 0, clic: dejaClic ? dejaClic.c : null, mesMs: dejaClic ? dejaClic.ms : 0, fini: false, ids: [], vus: new Set() };
    const surCarte = sujet === "carte";
    $("#dl-partie").classList.toggle("dl-sur-carte", surCarte);
    $("#dl-choix").hidden = surCarte; $("#dl-carte").hidden = !surCarte;
    $("#dl-consigne").textContent = SUJETS[sujet].consigne;
    $("#dl-question").innerHTML = surCarte ? `${esc((p.capitales || [""])[0])}<small class="dl-q-pays">${esc(p.pays)}</small>`
      : sujet === "capitale" ? esc(p.pays) : `<img class="cp-drapeau dl-drapeau" src="${esc(p.drapeau)}" alt="Drapeau à reconnaître" width="320" height="240">`;
    if (surCarte && carte()) vue.charger().then(() => { if (tour && tour.cle === cle) viderCarte(dejaClic); })
      .catch(() => { if (tour && tour.cle === cle) $("#dl-bonne").textContent = "La carte n'a pas pu être chargée. Rechargez la page."; });
    $("#dl-choix").innerHTML = (q.o || []).map((c, k) => `<button type="button" class="cp-option" data-k="${k}" disabled><span class="cp-touche" aria-hidden="true">${k + 1}</span><span class="cp-option-nom">${esc(c)}</span></button>`).join("");
    // Au toucher (pointerdown) plutôt qu'au relâchement : la course se joue au centième. Le clavier passe par « click ».
    $$("#dl-choix .cp-option").forEach(b => {
      const k = Number(b.dataset.k);
      b.addEventListener("pointerdown", e => { if (e.button === 0) { e.preventDefault(); repondre(k); } });
      b.addEventListener("click", () => repondre(k));
    });
    $("#dl-verdict").textContent = ""; $("#dl-verdict").className = "dl-verdict"; $("#dl-bonne").innerHTML = ""; $("#dl-mise").textContent = "";
    crans(10); monter("#dl-gain-moi", 0); monter("#dl-gain-lui", 0); monter("#dl-gain-lui2", 0);
    $(".dl-scene").classList.add("dl-cache");
    // Drapeaux de la partie : tous préchargés dès la première question.
    if (i === 0 && sujet !== "capitale" && !surCarte) for (const x of salle.partie.q) { const d = (parNom(x.p) || {}).drapeau; if (d) new Image().src = d; }
    const reste = t0 - maintenant();
    if (reste <= 0) { reveler(); return; }
    if (i === 0) {
      // Décompte dans la rose des vents : 3, 2, 1, « En route ! » (DEPART ms).
      $("#dl-decompte-sur").textContent = `${SUJETS[sujet].nom} · ${salle.partie.n}\u00a0questions` + (salle.partie.facile ? " · " + SANS50 : "");
      $("#dl-decompte-note").innerHTML = surCarte ? "Jusqu'à 20 points par épingle :<br>plus elle est près et rapide, plus elle rapporte" : "10 points par bonne réponse,<br>plus 1 par demi-seconde qui reste";
      // Face à face : les portraits de part et d'autre du « contre » (à trois : « Vous contre X et Y », le 2e arrive du haut).
      const aut = autres(), face = (r, cls) => `<span class="dl-face ${cls}">${av((salle.joueurs[r] || {}).av, "moyen")}<span>${esc(nomDe(r))}</span></span>`;
      $("#dl-decompte-duel").className = "dl-ecran-duel" + (aut.length > 1 ? " dl-trois" : "");
      $("#dl-decompte-duel").innerHTML = face(role, "dl-face-moi") + " <i>contre</i> "
        + (aut.length > 1 ? face(aut[0], "dl-face-haut") + " <i>et</i> " + face(aut[1], "dl-face-lui") : face(aut[0], "dl-face-lui"));
      ecrans("#dl-decompte");
      const voile = $("#dl-voile");
      let vu = "";
      const compte = () => {
        const r = t0 - maintenant(), t = r > 2600 ? "3" : r > 1600 ? "2" : r > 600 ? "1" : "En route !";
        if (t === vu) return;
        vu = t; voile.textContent = t; voile.classList.toggle("dl-va", t.length > 1);
        voile.classList.remove("dl-pop"); void voile.offsetWidth; voile.classList.add("dl-pop");
        audio.jouer(t.length > 1 ? "depart" : "tic");
      };
      compte(); tour.ids.push(setInterval(compte, 50));
    } else if (reste > 150 && $("#dl-intro").hidden) { $("#dl-intro-n").textContent = i + 1; ecrans("#dl-intro"); }
    tour.ids.push(setTimeout(reveler, reste));
  }

  function reveler() {
    if (!tour || tour.revele) return;
    tour.ids.forEach(clearTimeout); tour.ids = [];
    tour.revele = true; tour.debut = performance.now();
    $("#dl-voile").textContent = "";
    ecrans(null);
    $(".dl-scene").classList.remove("dl-cache");
    $$("#dl-choix .cp-option").forEach(b => { b.disabled = tour.clic !== null; if (Number(b.dataset.k) === tour.clic) b.classList.add("dl-choisi"); });
    tour.ids.push(setTimeout(() => { if (tour && !tour.fini && tour.clic === null) $$("#dl-choix .cp-option").forEach(b => { b.disabled = true; }); }, limite()));
    // Points en jeu : un cran s'éteint à chaque demi-seconde, jusqu'au clic.
    const mise = $("#dl-mise");
    const surCarte = salle.partie.sujet === "carte";
    if (tour.clic !== null) {   // déjà répondu avant un rechargement
      const q = salle.partie.q[tour.i], v = surCarte ? ptsEpingle({ c: tour.clic, ms: tour.mesMs }, q) || 0 : tour.clic === q.b ? valeur(tour.mesMs) : 0;
      crans(surCarte ? Math.round(v / 2) : v ? reste(tour.mesMs) : 0); mise.textContent = v ? `Vous +${v}` : "Vous · 0";
      return;
    }
    const enJeu = () => {
      if (!tour || tour.fini || tour.clic !== null) return;
      const ms = performance.now() - tour.debut, v = valeur(ms), t = ms >= limite() ? "temps écoulé" : surCarte ? `jusqu'à ${v} pts` : `vaut ${v} pt${pluriel(v)}`;
      if (mise.textContent !== t) { mise.textContent = t; crans(reste(ms)); }
    };
    enJeu(); tour.ids.push(setInterval(enJeu, 100));
  }

  function repondre(k) {
    if (!tour || !tour.revele || tour.fini || tour.clic !== null || !salle || !salle.partie || salle.partie.sujet === "carte") return;
    const ms = Math.round(performance.now() - tour.debut);
    if (ms > limite()) return;
    tour.clic = k;
    const ok = k === salle.partie.q[tour.i].b, v = valeur(ms);
    $$("#dl-choix .cp-option").forEach(b => { b.disabled = true; if (Number(b.dataset.k) === k) b.classList.add(ok ? "cp-bon" : "cp-faux", "dl-choisi"); });
    crans(ok ? reste(ms) : 0); $("#dl-mise").textContent = ok ? `Vous +${v}` : "Vous · 0";
    audio.jouer(ok ? "bon" : "faux");
    $("#dl-verdict").textContent = ok ? `Bonne réponse en ${secondes(ms)} : +${v} points (${BONNE} + ${reste(ms)} pour la vitesse)` : "Raté : 0 point pour cette question.";
    $("#dl-verdict").className = "dl-verdict " + (ok ? "cp-ok" : "cp-non");
    const clic = { [`clics/${tour.cle}/${role}`]: { c: k, ms } };
    modifierSalle(clic, () => setTimeout(() => modifierSalle(clic), 300));
  }

  // Sur la carte : un toucher plante l'épingle, réponse définitive.
  function epingler(x, y) {
    if (!tour || !tour.revele || tour.fini || tour.clic !== null || !salle || !salle.partie || salle.partie.sujet !== "carte" || !vue) return;
    const ms = Math.round(performance.now() - tour.debut);
    if (ms > limite()) return;
    const [la, lo] = vue.versLL(x, y), c = [Math.round(Math.max(-90, Math.min(90, la)) * 1000) / 1000, Math.round(Math.max(-180, Math.min(180, lo)) * 1000) / 1000];
    tour.clic = c;
    const d = distanceDe({ c }, salle.partie.q[tour.i]), v = d === null ? 0 : valeurCarte(ms, d);
    poserEpingle(role, c);
    crans(Math.round(v / 2)); $("#dl-mise").textContent = `Vous +${v}`;
    audio.jouer(v >= BONNE ? "bon" : "faux");
    const pr = d === null ? null : MorandCarteVue.precision(d);
    $("#dl-verdict").textContent = !pr ? `Épinglé en ${secondes(ms)}` : `${pr.mot} · ${kmTexte(d)}, en ${secondes(ms)} : +${v} point${pluriel(v)}`;
    $("#dl-verdict").className = "dl-verdict " + (pr ? pr.classe : "");
    const clic = { [`clics/${tour.cle}/${role}`]: { c, ms } };
    modifierSalle(clic, () => setTimeout(() => modifierSalle(clic), 300));
  }

  function conclure(res, q, clics, sujet) {
    if (!tour.revele) reveler();
    tour.fini = true; tour.ids.forEach(clearTimeout); tour.ids = [];
    const surCarte = sujet === "carte";
    if (surCarte && vue && vue.carte) montrerEpingles(q, clics);
    $$("#dl-choix .cp-option").forEach(b => {
      const k = Number(b.dataset.k), qui = participants().filter(r => clics[r] && clics[r].c === k);
      b.disabled = true;
      if (k === q.b) b.classList.add("cp-bon"); else if (qui.length) b.classList.add("cp-faux");
      if (qui.length) b.querySelector(".cp-option-nom").insertAdjacentHTML("beforeend",
        qui.map(r => ` <span class="dl-qui${r === role ? " dl-qui-moi" : ""}">${esc(nomDe(r))} · ${k === q.b ? `+${Number(res[r]) || 0} · ` : ""}${secondes(clics[r].ms)}</span>`).join(""));
    });
    const v = $("#dl-verdict"), aut = autres(), pts = Object.fromEntries(participants().map(r => [r, Number(res[r]) || 0])), moi = pts[role];
    crans(surCarte ? Math.round(moi / 2) : Math.max(0, moi - BONNE)); $("#dl-mise").textContent = `Vous +${moi}`;
    const tete = enTete(pts), max = pts[tete[0]];
    if (aut.length === 1) {
      const lui = pts[aut[0]];
      if (moi > lui) { v.textContent = `Manche pour vous : +${moi} contre +${lui}`; v.className = "dl-verdict cp-ok"; }
      else if (lui > moi) { v.textContent = `Manche pour ${nomDe(aut[0])} : +${lui} contre +${moi}`; v.className = "dl-verdict cp-non"; }
      else if (moi) { v.textContent = `Égalité : +${moi} chacun`; v.className = "dl-verdict"; }
      else { v.textContent = "Personne ne marque"; v.className = "dl-verdict"; }
    } else if (!max) { v.textContent = "Personne ne marque"; v.className = "dl-verdict"; }
    else if (tete.length === 1 && tete[0] === role) { v.textContent = `Manche pour vous : +${moi} (${aut.map(r => `${nomDe(r)} +${pts[r]}`).join(", ")})`; v.className = "dl-verdict cp-ok"; }
    else if (tete.includes(role)) { v.textContent = `Égalité en tête : +${max}`; v.className = "dl-verdict"; }
    else { v.textContent = `Manche pour ${noms(tete.map(nomDe))} : +${max} (vous +${moi})`; v.className = "dl-verdict cp-non"; }
    $("#dl-bonne").innerHTML = reponse(q, sujet);
    monter("#dl-gain-moi", moi); aut.forEach((r, k) => monter("#dl-gain-lui" + (k ? "2" : ""), pts[r]));
    // L'écran de la manche reste jusqu'à INTRO ms avant la question suivante, que son numéro annonce ; après la dernière, le bilan.
    // Sur la carte, il vient VUE_CARTE ms après les épingles (s'il reste le temps de le voir).
    const m = enCours(), n = tour.i + 2;
    if (!surCarte) ecranManche(res, q, clics, sujet, pts);
    else tour.ids.push(setTimeout(() => { const m2 = enCours(); if (!m2 || m2.t0 - maintenant() > INTRO + 500) ecranManche(res, q, clics, sujet, pts); }, VUE_CARTE));
    if (m && !m.fini && m.i > tour.i) tour.ids.push(setTimeout(() => { $("#dl-intro-n").textContent = n; ecrans("#dl-intro"); }, Math.max(0, m.t0 - INTRO - maintenant())));
  }

  // Résultat de la manche, par-dessus la question : sceau de cire (gagnée), rafale de sable (perdue), égalité. À trois, un
  // mini-podium de la question : chaque joueur classé, avec son portrait, son temps et ses points.
  function ecranManche(res, q, clics, sujet, pts) {
    const e = $("#dl-manche"), aut = autres(), moi = pts[role], avMoi = (salle.joueurs[role] || {}).av;
    const ligne = r => { const c = clics[r], d = sujet === "carte" ? distanceDe(c, q) : null;
      return !c ? "pas de réponse" : sujet === "carte" ? `${d === null ? "" : `${MorandCarteVue.precision(d).mot} : ${kmTexte(d)} · `}+${Number(res[r]) || 0} en ${secondes(c.ms)}`
        : c.c === q.b ? `+${Number(res[r]) || 0} en ${secondes(c.ms)}` : "mauvaise réponse"; };
    const tete = enTete(pts), max = pts[tete[0]], genre = !max ? "egal" : issue(pts), devant = tete.filter(r => r !== role);
    let lignes;
    if (aut.length === 1) {
      const lm = `<span>Vous · ${ligne(role)}</span>`, ll = `<span>${esc(nomDe(aut[0]))} · ${ligne(aut[0])}</span>`;
      lignes = `<p class="dl-lignes">${genre === "perdu" ? ll + lm : lm + ll}</p>`;
    } else {
      const ordre = participants().slice().sort((x, y) => pts[y] - pts[x] || (x === role ? -1 : y === role ? 1 : 0));
      lignes = `<ol class="dl-podium-manche">${ordre.map(r => { const n = rangDe(pts, r);
        return `<li class="dl-pm-${pts[r] ? n : 0}${r === role ? " dl-pm-moi" : ""}"><b>${pts[r] ? n : "–"}</b>${av((salle.joueurs[r] || {}).av, "petit")}<span>${esc(nomDe(r))}</span><em>${ligne(r)}</em></li>`; }).join("")}</ol>`;
    }
    let html;
    // Gagnée : votre portrait dans le sceau, « +N » sur le bord. Perdue : le portrait de celui qui mène passe avec la rafale.
    if (genre === "gagne") html = `<div class="dl-sceau${valide(avMoi) ? " dl-sceau-portrait" : ""}"><span class="dl-etincelles">${"<i></i>".repeat(8)}</span><b>${valide(avMoi) ? `${av(avMoi, "grand")}<em>+${moi}</em>` : `+${moi}`}</b></div><p class="dl-ecran-titre">Manche gagnée</p>${lignes}`;
    else if (genre === "perdu") html = `<span class="dl-rafales">${"<i></i>".repeat(7)}</span>${MC ? `<div class="dl-passe">${av((salle.joueurs[devant[0]] || {}).av, "grand")}</div>` : ""}<p class="dl-ecran-titre">${esc(noms(devant.map(nomDe)))} ${devant.length > 1 ? "passent" : "passe"} devant vous</p>${lignes}`;
    else html = `<div class="dl-egal">=</div><p class="dl-ecran-titre">${!max ? "Personne ne marque" : aut.length > 1 ? "Égalité en tête" : "Égalité"}</p>${lignes}`;
    e.className = "dl-ecran dl-manche dl-" + (genre === "gagne" ? "gagne" : genre === "perdu" ? "perd" : "nul");
    e.innerHTML = html + `<p class="dl-ecran-bonne">${reponse(q, sujet)}</p>`;
    ecrans("#dl-manche");
    audio.jouer(genre);
  }

  /* ---------- Arbitrage ---------- */
  // L'hôte tranche ; l'invité, RELAIS ms après l'heure limite, si rien n'est venu. Sans écho de la base au bout de RENVOI ms,
  // le résultat est renvoyé.
  const tranches = new Map();   // question → heure de l'envoi de son résultat
  // On ne tranche que sur une partie à jour : flux ouvert, et pas muet (sinon, l'autre joueur relaie).
  const fluxSain = () => connecte && Date.now() - dernierFlux < SILENCE;
  function arbitrer() {
    clearTimeout(arbMin);
    if (!role || !salle || salle.etat !== "jeu" || !dansPartie()) return;
    const m = enCours(); if (!m || m.fini) return;
    if (!fluxSain()) { arbMin = setTimeout(arbitrer, 1000); return; }
    const P = salle.partie, cle = cleDe(P, m.i), q = P.q[m.i], envoi = tranches.get(cle);
    if (envoi !== undefined && Date.now() - envoi < RENVOI) { arbMin = setTimeout(arbitrer, RENVOI - (Date.now() - envoi) + 5); return; }
    const clics = (salle.clics || {})[cle] || {}, t = maintenant(), fin = m.t0 + limite() + MARGE + RELAIS * participants().indexOf(role);
    if ((role === "a" && participants().every(r => clics[r])) || t >= fin) return trancher(cle, clics, q);
    arbMin = setTimeout(arbitrer, fin - t + 5);
  }
  // Résultat et départ de la suite en une seule écriture.
  function trancher(cle, clics, q) {
    const surCarte = salle.partie.sujet === "carte";
    const pts = r => surCarte ? ptsEpingle(clics[r], q) : clics[r] && clics[r].c === q.b ? valeur(clics[r].ms) : 0;
    const v = {};
    for (const r of participants()) {
      v[r] = pts(r);
      if (v[r] === null) { if (carte()) vue.charger().catch(() => {}); arbMin = setTimeout(arbitrer, 500); return; }   // carte pas encore là
    }
    tranches.set(cle, Date.now());
    modifierSalle({ ["res/" + cle]: { ...v, t: Math.round(maintenant() + (surCarte ? PAUSE_CARTE : PAUSE)) } }, () => tranches.delete(cle));
  }

  /* ---------- Fin ---------- */
  function rendreFin() {
    const P = salle.partie, j = salle.joueurs, pts = points(), moi = pts[role], aut = autres(), deux = aut.length === 1;
    const tete = enTete(pts), fin = issue(pts), devant = tete.filter(r => r !== role), nl = nomDe(aut[0]);
    $("#dl-fin-titre").textContent = fin === "gagne" ? "Victoire !" : fin === "egal" ? (deux ? "Égalité !" : "Égalité en tête !")
      : `${noms(devant.map(nomDe))} ${devant.length > 1 ? "à égalité" : "gagne"}`;
    const ep = $("#dl-fin-portraits");
    if (deux) {
      // Le portrait du vainqueur en grand ; les deux en cas d'égalité.
      const gagnants = tete.length > 1 ? [role, aut[0]] : tete, cleFin = code + P.id + gagnants.map(r => (j[r] || {}).av || "").join();
      if (ep.dataset.cle !== cleFin) { ep.dataset.cle = cleFin; ep.className = "dl-fin-portraits" + (gagnants.length > 1 ? " dl-deux" : ""); ep.innerHTML = gagnants.map(r => av((j[r] || {}).av, "grand")).join(""); }
      $("#dl-fin-score").textContent = `${moi} à ${pts[aut[0]]}`;
    } else {
      // Podium : or au centre, argent à gauche, bronze à droite (ex æquo : même marche).
      const ordre = participants().slice().sort((x, y) => pts[y] - pts[x] || (x === role ? -1 : y === role ? 1 : 0));
      const vue3 = [ordre[1], ordre[0], ordre[2]], cleFin = code + P.id + vue3.map(r => `${r}${pts[r]}${(j[r] || {}).av || ""}`).join();
      if (ep.dataset.cle !== cleFin) {
        ep.dataset.cle = cleFin; ep.className = "dl-fin-portraits dl-podium";
        ep.innerHTML = vue3.map(r => `<span class="dl-marche dl-m${rangDe(pts, r)}${r === role ? " dl-marche-moi" : ""}">${av((j[r] || {}).av, "moyen")}<span>${esc(nomDe(r))}</span><b>${pts[r]}</b><i>${rangDe(pts, r)}</i></span>`).join("");
      }
      $("#dl-fin-score").innerHTML = `${place(rangDe(pts, role))} place · ${moi} point${pluriel(moi)}`;
    }
    // Bonnes réponses et leur temps moyen, pour chaque joueur.
    const moyennes = [role, ...aut].map(r => {
      if (P.sujet === "carte") {
        const d = P.q.map((x, i) => { const c = ((salle.clics || {})[cleDe(P, i)] || {})[r]; return c && c.ms < limite() ? distanceDe(c, x) : null; }).filter(x => x != null);
        return d.length ? `${nomDe(r)} : ${d.length} épingle${pluriel(d.length)}, à ${kmTexte(d.reduce((a, b) => a + b, 0) / d.length)} en moyenne` : "";
      }
      const t = P.q.map((x, i) => { const c = ((salle.clics || {})[cleDe(P, i)] || {})[r]; return c && c.c === x.b && c.ms < limite() ? c.ms : null; }).filter(x => x != null);
      return t.length ? `${nomDe(r)} : ${t.length} bonne${pluriel(t.length)} réponse${pluriel(t.length)}, ${secondes(t.reduce((a, b) => a + b, 0) / t.length)} en moyenne` : "";
    }).filter(Boolean);
    $("#dl-fin-temps").textContent = `${SUJETS[P.sujet].nom} · ${P.n}\u00a0questions` + (P.facile ? " · " + SANS50 : "") + (moyennes.length ? ` · ${moyennes.join(" · ")}` : "");
    $("#dl-recap").innerHTML = `<ul>${P.q.map((x, i) => {
      const p = parNom(x.p) || { pays: x.p, capitales: [(x.o || [])[x.b] || ""] }, r = (salle.res || {})[cleDe(P, i)] || {};
      const pm = Number(r[role]) || 0, pa = aut.map(x => Number(r[x]) || 0);
      return `<li><span>${drap(p)} ${esc(p.pays)}</span><b>${esc(P.sujet === "drapeau" || P.sujet === "carte" ? p.capitales[0] : p.capitales.join(", "))}</b><span class="dl-gagnant${pa.every(x => pm > x) ? " dl-moi-gagne" : ""}" title="Vous : ${pm} · ${aut.map((x, k) => `${esc(nomDe(x))} : ${pa[k]}`).join(" · ")}">${[pm, ...pa].join(deux ? " – " : " · ")}</span></li>`;
    }).join("")}</ul>`;
    // Revanche : chaque joueur la demande ; l'hôte la lance quand tous ceux encore en ligne l'ont demandée.
    const ancien = deux && !((j[aut[0]] || {}).v >= 2), rv = salle.revanche || {}, moiOk = rv[role] === P.id, bR = $("#dl-revanche");
    const la = aut.filter(r => enLigneJ(j[r])), hors = aut.filter(r => !enLigneJ(j[r]));
    const offerts = la.filter(r => rv[r] === P.id), attendus = la.filter(r => rv[r] !== P.id);
    $("#dl-fin-hote").hidden = role !== "a" && ancien;
    $("#dl-reglages").hidden = role !== "a";
    bR.disabled = moiOk || !la.length;
    bR.textContent = moiOk ? "Revanche demandée" : offerts.length ? "Accepter la revanche" : "Revanche";
    bR.classList.toggle("dl-revanche-offerte", offerts.length > 0 && !moiOk);
    const verbe = (l, un, plus) => `${noms(l.map(nomDe))} ${l.length > 1 ? plus : un}`;
    $("#dl-fin-invite").textContent = !la.length ? `${verbe(hors, "est", "sont")} hors ligne.` : role !== "a" && ancien ? `${j.a.nom} peut lancer la revanche…`
      : moiOk ? (attendus.length ? `En attente de ${noms(attendus.map(nomDe))}…` : "") : offerts.length ? `${verbe(offerts, "veut", "veulent")} une revanche !` : "";
    if (vueFin !== code + P.id) {
      vueFin = code + P.id; $("#dl-fin-titre").focus({ preventScroll: true }); audio.jouer(fin === "gagne" ? "victoire" : fin === "perdu" ? "defaite" : "egal");
      // Classement des duels (compte facultatif) : une fois par partie, même après un rechargement.
      // Puis les meilleurs duellistes, une fois ce duel compté.
      Promise.resolve(MC && MC.duel({ id: `${code}-${salle.cree}-${P.id}`, victoire: fin === "gagne", nul: fin === "egal", points: moi, invite: { nom: monNom, av: monPortrait, autreNom: nomAuHasard } }))
        .catch(() => {}).then(() => afficherTop("#dl-top-fin"));
    }
    // Tous ont demandé la revanche : l'hôte la lance (une seule fois), après avoir compté ce duel.
    if (role === "a" && moiOk && la.length && !attendus.length && revancheLancee !== code + P.id) { revancheLancee = code + P.id; commencer(); }
  }

  /* ---------- Clavier : 1 à 4 ---------- */
  document.addEventListener("keydown", e => {
    if ($("#dl-partie").hidden || e.altKey || e.ctrlKey || e.metaKey || !/^[1-4]$/.test(e.key)) return;
    repondre(Number(e.key) - 1);
  });

  /* ---------- Reprise après un rechargement (même onglet) ---------- */
  let reprise = null;
  try { reprise = JSON.parse(sessionStorage.getItem(SESSION)); } catch (e) { /* rien */ }
  if (reprise && /^[A-Z]{4}$/.test(reprise.code) && ROLES.includes(reprise.role) && (!duLien || duLien === reprise.code)) entrer(reprise.code, reprise.role);
})();
