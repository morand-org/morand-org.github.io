/* Antibiotiques courants : interface. Rien n'est transmis ni conservé. */
(function () {
  "use strict";
  const X = window.ATB, R = window.ATB_RAISONS, E = window.ATB_MOTEUR, $ = id => document.getElementById(id);
  const MQ = window.MARQUES.nommer; /* nom commercial après chaque nom générique */
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = c === "src" ? x : MQ(x); return n; };
  const norm = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  let vus = false; const bouton = () => { $("voir").hidden = !raison || vus; };
  const p = E.vide(); let raison = null, choisi = null, tout = false, copieT;
  const M2 = window.MEDIC, NT = window.ATB_NOTE, meds = [], lu = new Map(); let lecture = null, posee = null; /* note collée : extraits par case ; médicaments nommés */
  const reglages = {};   /* par option : format, borne de dose, durée */
  const num = id => { const v = parseFloat(String($(id).value).replace(",", ".")); return isFinite(v) && v > 0 ? v : null; };

  /* ------------------------------------------------ raisons et recherche */
  const visible = x => x === undefined || x === null || (x === "enf") === p.enf;
  const varsDe = r => (r.vars || []).filter(v => visible(v[2]));
  const INDEX = R.flatMap(r => (r.vars || [[null, ""]]).map(v => ({ r, v: v[0], n: r.n, l: v[1], q: norm(r.n + " " + v[1] + " " + r.mots + " " + r.g), enf: v[2] })));
  function chercher(t) {
    const mots = norm(t).replace(/[<>=]/g, " ").split(/[^a-z]+/).filter(m => m.length > 1 && !["jours", "jour", "sem", "de", "du", "la", "le", "les", "chez", "plus", "non", "sans"].includes(m));
    if (!mots.length) return null;
    const neg = /\b(non|sans)\b/.test(norm(t)), l = INDEX.filter(x => mots.every(m => x.q.includes(m)));
    return l.map(x => ({ x, s: (norm(x.n).includes(mots[0]) ? 2 : 0) + (neg && /^non/i.test(x.l) ? 1 : 0) })).sort((a, b) => b.s - a.s).map(o => o.x);
  }
  function listeRaisons() {
    const z = $("raisons"), t = $("cherche").value, l = chercher(t); z.replaceChildren();
    if (l) {
      if (!l.length) z.append(el("p", "neutre", "Aucune raison trouvée. Essayez un autre mot, ou effacez la recherche pour voir la liste."));
      const d = el("div", "trouve"); l.slice(0, 14).forEach(x => { const b = el("button", "res"); b.type = "button"; b.dataset.raison = x.r.id; if (x.v) b.dataset.var = x.v; b.append(el("b", "", x.n)); if (x.l) b.append(el("span", "", x.l)); d.append(b); }); z.append(d); return;
    }
    const gs = [...new Set(R.map(r => r.g))];
    gs.forEach(g => { const d = el("div", "fam"); d.append(el("h3", "", g)); const c = el("div", "choix petit"); R.filter(r => r.g === g).forEach(r => { const b = el("button", "pil", r.n); b.type = "button"; b.dataset.raison = r.id; c.append(b); }); d.append(c); z.append(d); });
  }
  function choisirRaison(id, v) {
    raison = R.find(r => r.id === id) || null; p.c.clear(); choisi = null; tout = false;
    p.v = raison && raison.vars ? v || varsDe(raison)[0][0] : null; $("cherche").value = "";
    history.replaceState(null, "", raison ? "#" + id : location.pathname);
    rendre();
  }

  /* ------------------------------------------------ pastilles */
  function pil(txt, on, data) { const b = el("button", "pil" + (on ? " on" : ""), txt); b.type = "button"; b.setAttribute("aria-pressed", on ? "true" : "false"); Object.assign(b.dataset, data); const x = on && lu.get(data.t === "aut" || data.t === "md" || data.t === "r" || data.t === "t" ? data.t + "|" + data.k : data.t); if (x) { b.classList.add("lu"); b.title = "Note : " + x; } return b; }
  function remplir(id, l) { const z = $(id), f = document.activeElement, cle = f && z.contains(f) ? f.dataset.t + "|" + f.dataset.k : null; z.replaceChildren(...l); if (cle) { const n = l.find(b => b.dataset.t + "|" + b.dataset.k === cle); if (n) n.focus({ preventScroll: true }); } return l.length; }

  function rendreFormulaire() {
    $("etape-raison").hidden = !!raison; $("raison-choisie").hidden = !raison;
    if (!raison) { listeRaisons(); }
    else {
      $("raison-nom").textContent = raison.n;
      const vs = varsDe(raison); if (vs.length && !vs.some(v => v[0] === p.v)) p.v = vs[0][0];
      $("var").hidden = !remplir("var", vs.map(v => pil(v[1], p.v === v[0], { t: "v", k: v[0] })));
      const cs = (raison.c || []).filter(c => (!c[2] || c[2].includes(p.v)) && visible(c[3])); [...p.c].forEach(k => { if (!cs.some(c => c[0] === k)) p.c.delete(k); });
      $("prec").hidden = !remplir("prec", cs.map(c => pil(c[1], p.c.has(c[0]), { t: "c", k: c[0] })));
    }
    const u = raison && !tout ? E.utiles(raison, p) : null, montrer = k => !u || u.k.has(k);
    remplir("gros", [["", "Non"], ["t1", "1er trimestre"], ["t2", "2e trimestre"], ["t3", "3e trimestre"]].map(x => pil(x[1], p.g === x[0], { t: "g", k: x[0] })).concat(pil("Allaitement", p.al, { t: "al", k: "al" })));
    remplir("terrain", Object.keys(X.TERRAIN).filter(k => p.t.has(k) || montrer(k)).map(k => pil(X.TERRAIN[k], p.t.has(k), { t: "t", k })));
    remplir("medic", Object.keys(X.MEDIC).filter(k => p.md.has(k) || montrer(k)).map(k => pil(X.MEDIC[k], p.md.has(k), { t: "md", k })));
    $("grp-terrain").hidden = !raison || !$("terrain").childElementCount; $("grp-medic").hidden = !raison && !meds.length; listeRx();
    remplir("autres", Object.keys(X.AUTRES).map(k => pil(X.AUTRES[k], p.aut.has(k), { t: "aut", k })));
    remplir("recents", Object.keys(X.RECENTS).map(k => pil(X.RECENTS[k], p.r.has(k), { t: "r", k })));
    $("tout-afficher").hidden = !raison; $("tout-afficher").textContent = tout ? "Afficher seulement l'utile" : "Afficher tous les terrains et médicaments";
    $("age-note").textContent = p.age == null ? "Âge vide : doses adultes." : p.enf ? (p.kg == null ? "Enfant : inscrire le poids pour calculer les doses." : "Doses pédiatriques.") : "Doses adultes.";
  }

  /* ------------------------------------------------ médicaments nommés */
  const maj = s => s.charAt(0).toUpperCase() + s.slice(1), nomRx = m => maj(M2.P[m.id].n) + (m.dose ? " " + m.dose : "");
  function listeRx() {
    $("liste-rx").replaceChildren(...meds.map(m => { const li = el("li"), k = NT.classes(m.id), a = p2(m); li.append(el("span", "", nomRx(m)), el("p", "mini", a.length ? a.join(" ") : k.length ? "Case d'interaction cochée." : "Aucune interaction retenue dans cette page.")); const b = el("button", "lien", "Retirer"); b.type = "button"; b.dataset.oter = m.id; li.append(b); return li; }));
  }
  /* effet du médicament sur les options affichées : motifs déjà sourcés par le moteur */
  function p2(m) { if (!raison) return []; const k = NT.classes(m.id), q = Object.assign({}, p, { md: new Set(k) }), z = Object.assign({}, p, { md: new Set() }), l = new Map(), lire = (x, f) => { const r0 = E.evaluer(raison, x); r0.g.flatMap(g => g.opts).concat(r0.ecartes).forEach(e => (e.motifs || []).forEach(y => f(y.t + "|" + E.cleOpt(e.o), y, e))); }; const base = new Set(); lire(z, c => base.add(c)); lire(q, (c, y, e) => { if (!base.has(c)) { const n = nomOpt(e.o).replace(/, (mono|macro).*/, ""); if (!l.has(y.t)) l.set(y.t, new Set()); l.get(y.t).add(n); } }); return [...l].map(([t, n]) => [...n].slice(0, 4).join(", ") + " : " + t.charAt(0).toLowerCase() + t.slice(1)); }
  function chercherRx() { const l = M2.chercher($("cherche-rx").value).filter(x => !meds.some(m => m.id === x.id)).slice(0, 6); $("trouve-rx").replaceChildren(...l.map(x => { const b = el("button", "pil", maj(x.n)); b.type = "button"; b.dataset.rx = x.id; return b; })); }
  function ajouterRx(id, dose) { if (meds.some(m => m.id === id)) return; meds.push({ id, dose: dose || "" }); NT.classes(id).forEach(k => p.md.add(k)); }
  function oterRx(id) { const i = meds.findIndex(m => m.id === id); if (i < 0) return; meds.splice(i, 1); const reste = new Set(meds.flatMap(m => NT.classes(m.id))); NT.classes(id).forEach(k => { if (!reste.has(k)) p.md.delete(k); }); }

  /* ------------------------------------------------ note collée */
  function defaire() { if (!posee) return; posee.t.forEach(k => p.t.delete(k)); posee.md.forEach(k => p.md.delete(k)); posee.r.forEach(k => p.r.delete(k)); posee.aut.forEach(k => p.aut.delete(k)); posee.rx.forEach(oterRx); posee.ch.forEach(k => { $(k).value = ""; }); if (posee.pen) p.pen = $("pen").value = ""; if (posee.g) p.g = ""; if (posee.al) p.al = false; posee = null; lu.clear(); }
  function lireNote() {
    defaire(); const t = $("colle").value; if (!t.trim()) { lecture = null; $("lus").replaceChildren(); return rendre(); }
    const o = lecture = NT.lire(t); posee = { t: [], md: [], r: [], aut: [], rx: [], ch: [], pen: 0, g: 0, al: 0 };
    const ch = (id, v, k) => { if (v == null || $(id).value) return; $(id).value = String(v).replace(".", ","); posee.ch.push(id); lu.set(id, o.ex[k || id]); };
    if (o.age != null && !$("age").value) $("age-u").value = o.mois ? "m" : "a"; ch("age", o.age); ch("poids", o.kg); ch("clcr", o.cl); ch("creat", o.creat); if (o.sexe) $("sexe").value = o.sexe;
    if (o.creat && !o.cl) document.querySelector(".calc").open = true;
    [["t", o.t], ["r", o.r], ["aut", o.aut]].forEach(([c, s]) => s.forEach(k => { if (!p[c].has(k)) { p[c].add(k); posee[c].push(k); } lu.set(c + "|" + k, o.ex[c + "|" + k]); }));
    o.rx.forEach(m => { if (!meds.some(x => x.id === m.id)) { ajouterRx(m.id, m.dose); posee.rx.push(m.id); } }); o.md.forEach(k => { if (!p.md.has(k)) { p.md.add(k); posee.md.push(k); } lu.set("md|" + k, o.ex["md|" + k]); });
    if (o.pen && !p.pen) { p.pen = $("pen").value = o.pen; posee.pen = 1; lu.set("pen", o.ex.pen); } if (o.g && !p.g) { p.g = o.g; posee.g = 1; lu.set("g", o.ex.g); } if (o.al && !p.al) { p.al = true; posee.al = 1; lu.set("al", o.ex.al); }
    lireNombres(); if (o.raisons.length) poser(o.raisons[0]); else rendre(); etatNote();
  }
  function poser(id) { const r = R.find(x => x.id === id), s = lecture.sit(id), ok = s && varsDe(r).some(v => v[0] === s); choisirRaison(id, ok ? s : undefined); lecture.vu = !(r.vars && varsDe(r).length > 1) || !!ok; lecture.precisions(id).forEach(k => { if ((r.c || []).some(c => c[0] === k && (!c[2] || c[2].includes(p.v)) && visible(c[3]))) p.c.add(k); }); rendre(); etatNote(); }
  function etatNote() {
    const z = $("lus"), o = lecture; if (!o) return z.replaceChildren(); const l = [], pils = ids => { const d = el("div", "choix petit"); ids.forEach(i => { const r = R.find(x => x.id === i), b = pil(r.n, raison && raison.id === i, {}); b.dataset.poser = i; d.append(b); }); return d; };
    if (!o.raisons.length) { l.push(el("p", "", o.propos.length ? "Aucun diagnostic écrit. Raisons possibles selon les symptômes :" : "Raison non reconnue : la choisir plus bas.")); if (o.propos.length) l.push(pils(o.propos)); }
    else if (o.raisons.length > 1) l.push(el("p", "", "Plusieurs raisons dans la note :"), pils(o.raisons));
    if (raison && o.vu === false && (o.raisons.includes(raison.id) || o.propos.includes(raison.id))) l.push(el("p", "ban b-att", "Situation non précisée dans la note : à confirmer plus bas."));
    o.avis.forEach(t => l.push(el("p", "ban b-att", t)));
    const NOMS = { age: "Âge", poids: "Poids", creat: "Créatinine", clcr: "Clairance", g: "Grossesse", al: "Allaitement", pen: "Allergie à une pénicilline", raison: "Raison" }, D = { t: X.TERRAIN, md: X.MEDIC, r: X.RECENTS, aut: X.AUTRES };
    const d = el("details", "v-lus"), n = Object.keys(o.ex); d.append(el("summary", "", n.length + (n.length > 1 ? " éléments reconnus" : " élément reconnu"))); const u = el("ul"); n.forEach(k => { const [c, x] = k.split("|"), li = el("li"); li.append(el("b", "", x ? (c === "aut" ? "Allergie : " : c === "r" ? "Reçu : " : "") + D[c][x] : NOMS[k])); const e = el("p", "mini"); e.textContent = "« " + o.ex[k] + " »"; li.append(e); u.append(li); }); d.append(u); if (n.length) l.push(d); z.replaceChildren(...l);
  }

  /* ------------------------------------------------ résultats */
  const src = k => { const s = X.SRC[k]; if (!s) return null; const t = s.t + (s.d ? " (" + s.d + ")" : ""), a = el(s.u ? "a" : "span", "src", t); if (s.u) { a.href = s.u; a.target = "_blank"; a.rel = "noopener"; } if (s.hors) { const w = el("span"); w.append(el("span", "hors", "Hors INESSS"), " ", a); return w; } return a; };
  function motifs(l) { const u = el("ul", "motifs"); l.forEach(m => { const li = el("li", "m-" + m.n, m.t + " "); const s = X.SRC[m.s] && src(m.s); if (s) li.append(s); u.append(li); }); return u; }
  const reg = c => reglages[c] || (reglages[c] = { f: 0, b: null, j: null });
  const intervalle = o => o.comp.map(c => Array.isArray(E.taux(c.ph[0])) ? E.taux(c.ph[0]) : null).find(Boolean);
  const total = o => o.comp[0].ph.reduce((s, h) => s + (h.j || 0), 0);
  const nomOpt = o => o.nom || o.comp.map(c => X.M[c.m].n).join(o.puis ? ", puis " : " + ");
  const cle = o => raison.id + ":" + E.cleOpt(o) + ":" + (o.d || "");

  function rx(o) { const g = reg(cle(o)); return o.comp.map(c => E.ligne(c, p, o.comp.length === 1 ? g.j : null, g.f, g.b, o.d && !/unique|avant/.test(o.d) ? "pendant " + o.d : o.d && /avant/.test(o.d) ? o.d.replace("une dose, ", "") : "")).join(o.puis ? "\nPuis : " : "\n"); }
  const AL = Object.fromEntries(X.ALLERGIES);
  const groupe = t => { const x = t.split(" : ")[0]; return x.charAt(0).toLowerCase() + x.slice(1); };
  /* l'indication comme on l'écrit au dossier */
  const DIT = { "oma:ns": "OMA non perforée, non sévère", "oma:sev": "OMA sévère", "oma:perf": "OMA perforée", "oma:echec": "OMA, échec du traitement après 48 à 72 h", "oma:tubes": "Otorrhée légère sur tubes transtympaniques", "pharyngite:pos": "Pharyngite à streptocoque du groupe A, test positif", "pharyngite:att": "Pharyngite, test pour le streptocoque en attente", "sinus:leg": "Rhinosinusite aiguë légère ou de moins de 10 jours", "sinus:mod": "Rhinosinusite aiguë bactérienne modérée", "sinus:imp": "Rhinosinusite aiguë bactérienne importante", "sinus:echec": "Rhinosinusite aiguë bactérienne, échec de la 1re intention", "bronchite:court": "Bronchite aiguë, toux de 3 semaines ou moins", "bronchite:long": "Bronchite, toux de plus de 3 semaines", "pac:bac": "Pneumonie acquise en communauté", "pac:aty": "Pneumonie atypique", "pac:vir": "Pneumonie virale", "pac:echec": "Pneumonie acquise en communauté, échec après 72 h", "eampoc:leg": "EAMPOC légère ou non bactérienne", "eampoc:fai": "EAMPOC modérée ou sévère, risque d'échec faible", "eampoc:ele": "EAMPOC modérée ou sévère, risque d'échec élevé", "eampoc:echec": "EAMPOC, échec de la 1re intention",
    "cystite:f": "Cystite aiguë non compliquée", "cystite:fc": "Cystite aiguë compliquée ou à risque", "cystite:h": "Cystite aiguë chez l'homme", "pyelo:f": "Pyélonéphrite", "pyelo:h": "Pyélonéphrite chez l'homme", "iuprev:post": "Cystites récidivantes, prévention postcoïtale", "iuprev:cont": "Cystites récidivantes, prévention continue", "cellulite:leg": "Cellulite légère ou modérée", "cellulite:iv": "Cellulite modérée, à risque de complications", "cellulite:sarm": "Cellulite, SARM suspecté ou confirmé", "cellulite:abces": "Abcès cutané drainé", "dentaire:leg": "Cellulite d'origine dentaire", "dentaire:ext": "Cellulite d'origine dentaire, modérée étendue ou échec", "preseptale:sim": "Cellulite préseptale simple", "preseptale:large": "Cellulite préseptale, couverture plus large requise", "morsure:chat": "Morsure de chat, sans infection", "morsure:chien": "Morsure de chien ou d'un autre animal domestique, sans infection", "morsure:hum": "Morsure humaine, sans infection", "morsure:inf": "Morsure infectée", "morsure:exo": "Morsure d'un animal non conventionnel", "pied:leg": "Pied diabétique infecté, atteinte légère", "pied:mod": "Pied diabétique infecté, atteinte modérée", "pied:grave": "Pied diabétique infecté, atteinte grave", "pied:sarm": "Pied diabétique infecté, SARM", "pied:pseudo": "Pied diabétique infecté, P. aeruginosa",
    "cervicite": "Cervicite ou urétrite, traitement avant les résultats", "chlamydia:ct": "Infection à C. trachomatis non compliquée", "chlamydia:lgv": "Lymphogranulomatose vénérienne", "gono": "Infection à N. gonorrhoeae", "epidid:itss": "Épididymite, ITSS probable", "epidid:gram": "Épididymite, origine entérique", "epidid:deux": "Épididymite, ITSS ou origine entérique", "syphilis:prec": "Syphilis primaire, secondaire ou latente précoce", "syphilis:tard": "Syphilis latente tardive ou de durée inconnue", "syphilis:neuro": "Neurosyphilis", "divert:nc": "Diverticulite aiguë non compliquée", "divert:comp": "Diverticulite aiguë compliquée", "cdiff:un": "Infection à C. difficile, premier épisode", "cdiff:rec1": "Infection à C. difficile, 1re récidive", "cdiff:rec2": "Infection à C. difficile, 2e récidive", "cdiff:comp": "Infection à C. difficile compliquée", "hpylori:un": "Infection à H. pylori, 1re intention", "hpylori:deux": "Infection à H. pylori, après échec", "lyme:em": "Maladie de Lyme, érythème migrant isolé", "lyme:emm": "Maladie de Lyme, érythèmes multiples ou atteinte précoce disséminée", "lyme:art": "Arthrite de Lyme", "lyme:sev": "Maladie de Lyme, atteinte du SNC ou cardite grave", "endocardite:po": "Prophylaxie de l'endocardite avant un soin dentaire", "endocardite:iv": "Prophylaxie de l'endocardite avant un soin dentaire, voie orale impossible", "herpes:un": "Herpès génital, premier épisode", "herpes:rec": "Herpès génital, récurrence", "herpes:sup": "Herpès génital, traitement suppressif", "influenza:tx": "Influenza", "influenza:pro": "Prophylaxie de l'influenza après contact" };
  const DITC = { resist: "risque de résistance", comor: "avec comorbidité", main: "main, pied, visage ou organes génitaux", "morsure:main": "zone à risque (main, pied, visage ou organes génitaux)" };
  const generique = t => { const q = M2.trouver(t).filter(m => { const d = M2.P[m.id]; return !M2.net(t).includes(M2.net(d.n)) && d.m.some(x => M2.net(x) === M2.net(m.mot)); }).sort((a, b) => b.i - a.i); q.forEach(m => { const d = M2.P[m.id], x = d.m.find(y => M2.net(y) === M2.net(m.mot)); t = t.slice(0, m.i) + (m.i ? d.n : d.n.charAt(0).toUpperCase() + d.n.slice(1)) + " (" + x + ")" + t.slice(m.f); }); return t; }; /* « Celexa » écrit : nom générique d'abord, comme les guides de visite */
  /* note complète : les phrases de la note collée, puis l'impression et le plan */
  function noteEntiere(o, gr, ev, court) {
    const T = lecture.texte, S = [["ID", "Identification"], ["RC", "Raison de consultation"], ["ATT", "Attentes"], ["RX", "Médication pertinente"], ["ATCD", "ATCD pertinents"], ["ALL", "Allergies"], ["HDV", "Habitudes de vie"], ["HMA", "HMA"], ["EP", "Examen physique"], ["BIL", "Bilans"]], L = [], b = x => (/^\d+\s?[-.)]/.test(x) ? "" : "- ") + x;
    S.forEach(([k, t]) => { const l = (T[k] || []).map(x => k === "ID" ? x.replace(/^(homme|femme|[hf])\s?(\d+)\s?(?:ans|a)\b/i, (m, y, n) => (/^h/i.test(y) ? "Homme" : "Femme") + " de " + n + " ans") : k === "RX" ? generique(x) : x); if (k === "RX") meds.filter(m => !posee || !posee.rx.includes(m.id)).forEach(m => l.push(nomRx(m))); if (l.length) L.push((L.length ? "\n" : "") + t, ...l.map(b)); });
    const at = [...p.t].filter(k => !posee || !lu.has("t|" + k)).map(k => X.TERRAIN[k]), pl = court.slice(1).filter(x => !/^(Patient|Allergie) : /.test(x)), ch = pl.filter(x => /^Choix : /.test(x)), su = pl.filter(x => !/^Choix : /.test(x));
    L.push("\nImpression", "1- " + court[0].replace(/\.$/, "")); if (at.length) L.push("- Aussi : " + at.map(x => /^[A-Z]{2}/.test(x) ? x : x.charAt(0).toLowerCase() + x.slice(1)).join(", ")); if (p.pen && !T.ALL) L.push("- " + court.find(x => /^Allergie : /.test(x)).replace(/\.$/, "")); ch.forEach(x => (o ? x.replace(/^Choix : .* \(([^()]*), ([^(),]*)\)\./, "Choix selon $2 : $1.").replace("selon INESSS", "selon l'INESSS").replace(/\.$/, "").split(". Écarté : ").map((y, i) => (i ? "Écarté : " : "") + y) : [x.replace(/^Choix : [^.]*\. /, "").replace(/\.$/, "")]).forEach(y => L.push("- " + y)));
    L.push("\nPlan", ...(o ? rx(o).split("\n").map(x => "- " + x.replace(/\.$/, "")) : ["- " + (/^Attendre/.test(ev.b.find(b => b.n === "stop").t) ? "Antibiotique selon le résultat du test" : "Pas d'antibiotique")]), ...su.map(x => "- " + x.replace(/\.$/, ""))); return L.join("\n");
  }
  const sansAtb = b => b.n === "stop" && !/ vise|visent|exclue du guide/.test(b.t); /* un patient hors du guide n'est pas un « sans antibiotique » */
  function noteTxt(o, gr, ev) {
    const v0 = varsDe(raison).find(x => x[0] === p.v), v = v0 && raison.id === "cystite" && p.v === "f" && p.vl ? [p.v, p.vl] : v0, cs = (raison.c || []).filter(c => p.c.has(c[0])).map(c => DITC[raison.id + ":" + c[0]] || DITC[c[0]] || (/^[A-Z]{2}/.test(c[1]) ? c[1] : c[1].charAt(0).toLowerCase() + c[1].slice(1))), dit = v && v !== v0 ? null : DIT[raison.id + (v0 ? ":" + v0[0] : "")], l = [];
    l.push((dit || raison.n + (v ? " : " + v[1].charAt(0).toLowerCase() + v[1].slice(1) : "")) + (cs.length ? " ; " + cs.join(" ; ") : "") + ".");
    const pt = [p.age == null ? "" : $("age").value + ($("age-u").value === "m" ? " mois" : " ans"), p.kg ? E.nb(p.kg) + " kg" : "", p.cl ? "clairance " + E.nb(p.cl) + " ml/min" : "", p.g ? "grossesse, " + { t1: "1er", t2: "2e", t3: "3e" }[p.g] + " trimestre" : "", p.al ? "allaitement" : ""].filter(Boolean);
    const at = [...p.t].map(k => X.TERRAIN[k]).concat([...p.md].map(k => X.MEDIC[k])); if (pt.length || at.length) l.push("Patient : " + pt.concat(at.map(x => /^[A-Z]{2}/.test(x) ? x : x.charAt(0).toLowerCase() + x.slice(1))).join(", ") + ".");
    l.push("Allergie : " + (p.pen ? "pénicilline, " + AL[p.pen].charAt(0).toLowerCase() + AL[p.pen].slice(1) : "aucune connue à la pénicilline") + (p.aut.size ? " ; " + [...p.aut].map(k => X.AUTRES[k].toLowerCase()).join(", ") : "") + ".");
    const ec = ev.ecartes.slice(0, 3).map(e => nomOpt(e.o).replace(/, (mono|macro).*/, "") + ", " + e.motifs.filter(m => m.n === "ci").map(m => m.t.charAt(0).toLowerCase() + m.t.slice(1).replace(/\.$/, "")).join(", ")).filter((t, i, l) => l.indexOf(t) === i);
    const hs = X.SRC[ev.s].hors;
    const st = o ? null : ev.b.find(b => b.n === "stop");
    l.push(st ? "Choix : sans antibiotique (" + (hs ? X.SRC[ev.s].t : "INESSS") + "). " + st.t : "Choix : " + nomOpt(o) + " (" + groupe(gr.t) + ", " + (hs ? X.SRC[ev.s].t : "INESSS") + ")." + (ec.length ? " Écarté : " + ec.join(" ; ") + "." : ""));
    const re = ev.fin.find(f => /éévaluer|evoir|48|72|contrôle|Confirmer/.test(f)); if (re) l.push(re);
    return lecture ? noteEntiere(o, gr, ev, l) : l.join("\n");
  }

  function carte(e, gr, n) {
    const o = e.o, k = cle(o), g = reg(k), a = el("article", "carte atb n-" + e.niv + (choisi === k ? " choisie" : "")), t = el("div", "tete-carte");
    t.append(el("span", "rang", gr.rang === "ordre" && gr.opts.length > 1 ? n + "." : ""));
    const h = el("h3", "", nomOpt(o)); t.append(h);
    const b = el("button", "pil prendre" + (choisi === k ? " on" : ""), choisi === k ? "Choisi ✓" : "Choisir"); b.type = "button"; b.dataset.opt = k; b.setAttribute("aria-label", (choisi === k ? "Choisi : " : "Choisir ") + nomOpt(o)); t.append(b); a.append(t);
    const po = el("dl", "poso"), multi = o.comp.length > 1;
    o.comp.forEach(c => {
      const re = E.rein(c, p), d = el("dd"); po.append(el("dt", "", multi ? X.M[c.m].n : "Dose"));
      d.append(el("b", "", E.dosage(c, p).map((x, i) => x + (c.ph.length > 1 && !(c.ph[i].j === 1 && c.ph[i].mg && c.ph[i].f === "DIE") ? " " + (c.ph[i].j === 1 ? "le 1er jour" : c.ph[i].j + " jours") : "")).join(", puis ")));
      const mx = c.ph[0].max; if (mx) { const mg = E.doseMg(c.ph[0], p, g.b); if (mg != null) d.append(el("span", "calc-d", " soit " + E.nb(Math.round(mg)) + " mg par dose" + (mg >= mx ? " (maximum)" : ""))); d.append(el("span", "pt", " maximum " + E.nb(mx) + " mg par dose")); }
      if (re && re.dose) d.append(el("span", "rein", " Dose ajustée à la clairance" + (re.t ? " (" + re.t + ")" : "") + ". "), src(re.s));
      else if (re && !re.ci) { d.append(el("span", "rein", " Rein : " + re.t + " ")); const s = X.SRC[re.s] && src(re.s); if (s) d.append(s); }
      po.append(d);
    });
    const du = E.duree(o); if (du) po.append(el("dt", "", "Durée"), el("dd", "", du));
    a.append(po);
    const iv = intervalle(o);
    if (iv && o.comp.some(c => !c.ph[0].mg && !c.ph[0].texte)) { const z = el("div", "choix petit"); z.append(el("span", "lbl", "Dose à prescrire")); iv.forEach((x, i) => z.append(pil(E.nb(x) + " mg/kg" + (o.comp.find(c => Array.isArray(E.taux(c.ph[0]))).ph[0].kgj ? "/jour" : ""), g.b === i, { t: "borne", k: k, i }))); a.append(z); }
    if (!multi) { const fs = E.formats(o.comp[0], p, g.b); if (fs.some(f => f.su)) { const z = el("div", "choix petit"); z.append(el("span", "lbl", "Format")); fs.forEach((f, i) => z.append(pil(E.nomF(f, o.comp[0].m) + (f.su ? " : " + E.nb(f.ml[0]) + " ml" : ""), g.f === i, { t: "format", k, i }))); a.append(z); } }
    if (o.n) a.append(el("p", "note-r", o.n));
    if (e.motifs.length) a.append(motifs(e.motifs));
    return a;
  }

  function rendreResultats() {
    const z = $("sortie"); z.replaceChildren(); $("ordo").hidden = true; $("voir-top").textContent = "";
    if (!raison) { z.append(el("p", "neutre", "Choisissez d'abord la raison : tapez « bronchite », « OMA » ou « cystite ».")); $("compte").textContent = "Aucune raison choisie"; return; }
    const ev = E.evaluer(raison, p); let sel = null;
    ev.b.forEach(b => { const d = el("p", "ban b-" + b.n); if (b.n === "stop") d.setAttribute("role", "note"); d.textContent = MQ(b.t); z.append(d); });
    if (ev.b.some(sansAtb)) { const d = el("p", "sans-atb"), b = el("button", "pil prendre" + (choisi === "sans" ? " on" : ""), choisi === "sans" ? "Sans antibiotique ✓" : "Sans antibiotique"); b.type = "button"; b.dataset.opt = "sans"; b.setAttribute("aria-pressed", choisi === "sans" ? "true" : "false"); d.append(b); z.append(d); }
    if (ev.deplace) z.append(el("p", "exaequo", "La 1re intention est déconseillée ou exige des précautions chez ce patient : les options suivantes passent devant."));
    let premier = "";
    ev.g.forEach(gr => {
      const s = el(gr.replie ? "details" : "section", "rgr k-" + (gr.k || "un")), titre = el(gr.replie ? "summary" : "h3", "gt", gr.t); s.append(titre);
      if (gr.opts.length > 1) s.append(el("p", "intro-r", (gr.rang === "ordre" ? "Ordre du guide. " : "À égalité. ") + (gr.pourquoi || (gr.rang === "ordre" ? "" : "Aucune préférence écrite dans le guide."))));
      if (gr.note) s.append(el("p", "note-r", gr.note));
      gr.opts.forEach((e, i) => { const k = cle(e.o); if (k === choisi && !sel) sel = [e.o, gr]; if (!premier && gr.k !== "non" && e.niv !== "nec") premier = nomOpt(e.o); s.append(carte(e, gr, i + 1)); });
      if (gr.replie && sel && sel[1] === gr) s.open = true;
      z.append(s);
    });
    if (ev.ecartes.length) { const d = el("section", "ecartees"); d.append(el("h3", "", "Écartés chez ce patient")); const u = el("ul"); ev.ecartes.forEach(e => { const li = el("li"); li.append(el("b", "", nomOpt(e.o)), motifs(e.motifs.filter(m => m.n === "ci"))); u.append(li); }); d.append(u); z.append(d); }
    if (ev.fin.length) { const d = el("section", "suite"); d.append(el("h3", "", "Suivi")); const u = el("ul"); ev.fin.forEach(f => u.append(el("li", "", f))); d.append(u); z.append(d); }
    const ps = el("p", "source-g"); ps.append("Source : "); [...new Set([ev.s].concat(raison.s.filter(s => s === ev.s || !/-(ad|enf)$/.test(s) || s.endsWith(p.enf ? "-enf" : "-ad"))))].forEach((s, i) => { if (i) ps.append(" · "); ps.append(src(s)); }); z.append(ps);
    const n = ev.g.reduce((s, g) => s + g.opts.length, 0);
    $("compte").textContent = n ? n + (n > 1 ? " options" : " option") : "Aucun antibiotique proposé"; $("voir-top").textContent = MQ(premier) || (ev.b[0] ? ev.b[0].t : "");
    if (choisi === "sans" && ev.b.some(sansAtb)) { $("ordo").hidden = false; $("ordo-rx").hidden = true; $("note-txt").value = noteTxt(null, null, ev).split("\n").map(MQ).join("\n"); haut($("note-txt")); return; }
    $("ordo-rx").hidden = false; if (choisi && !sel) choisi = null;
    if (sel) {
      $("ordo").hidden = false; const g = reg(choisi), o = sel[0], seul = o.comp.length === 1 && total(o) > 1 && o.comp[0].ph.length === 1 && !o.comp[0].ph[0].qte;
      $("duree-z").hidden = !seul; $("jours").value = seul ? g.j || total(o) : "";
      const mq = t => t.split("\n").map(MQ).join("\n"); $("ordo-txt").value = mq(rx(o)); $("note-txt").value = mq(noteTxt(o, sel[1], ev)); [$("ordo-txt"), $("note-txt")].forEach(haut);
    }
  }
  const haut = t => { t.style.height = "auto"; t.style.height = t.scrollHeight + 2 + "px"; };
  function lireNombres() {
    const a = num("age"); p.age = a == null && $("age").value.trim() === "0" ? 0 : a; if (p.age != null && $("age-u").value === "m") p.age /= 12;
    p.enf = p.age != null && p.age < 18; p.kg = num("poids"); p.cl = num("clcr");
    const c = E.cockcroft(p.age, p.kg, num("creat"), $("sexe").value === "f");
    $("cl-calc").textContent = p.enf ? "Formule réservée à l'adulte." : c ? "Environ " + c + " ml/min (Cockcroft et Gault)." : "Âge, poids et créatinine requis."; $("cl-prendre").hidden = !c || p.enf; $("cl-prendre").dataset.cl = c || "";
  }
  function rendre() { lireNombres(); rendreFormulaire(); rendreResultats(); bouton(); }

  /* ------------------------------------------------ événements */
  const bascule = (s, k) => { if (s.has(k)) s.delete(k); else s.add(k); };
  document.addEventListener("click", ev => {
    const b = ev.target.closest("button"); if (!b) return; const d = b.dataset;
    if (d.raison) { choisirRaison(d.raison, d.var); $("raison-changer").focus({ preventScroll: true }); return; }
    if (b.id === "raison-changer") { choisirRaison(null); $("cherche").focus(); return; }
    if (b.id === "lire-note") return lireNote();
    if (d.poser) return poser(d.poser);
    if (d.rx) { ajouterRx(d.rx); $("cherche-rx").value = ""; chercherRx(); rendre(); $("cherche-rx").focus({ preventScroll: true }); return; }
    if (d.oter) { oterRx(d.oter); rendre(); $("cherche-rx").focus({ preventScroll: true }); return; }
    if (b.id === "tout-afficher") { tout = !tout; rendreFormulaire(); return; }
    if (b.id === "cl-prendre") { $("clcr").value = d.cl; rendre(); return; }
    if (d.copie) return copier(b, $(d.copie));
    if (d.opt) { choisi = choisi === d.opt ? null : d.opt; const y = b.getBoundingClientRect().top; rendreResultats(); const n = [...document.querySelectorAll("[data-opt]")].find(x => x.dataset.opt === d.opt); if (n) { n.focus({ preventScroll: true }); window.scrollBy(0, n.getBoundingClientRect().top - y); } $("etat").textContent = choisi ? "Ordonnance et note prêtes." : ""; return; }
    if (d.t === "borne" || d.t === "format") { reg(d.k)[d.t === "borne" ? "b" : "f"] = +d.i; rendreResultats(); const n = [...document.querySelectorAll("[data-t]")].find(x => x.dataset.t === d.t && x.dataset.k === d.k && x.dataset.i === d.i); if (n) n.focus({ preventScroll: true }); return; }
    if (d.t === "v") p.v = d.k; else if (d.t === "g") p.g = d.k; else if (d.t === "al") p.al = !p.al; else if (d.t) bascule(p[d.t], d.k); else return;
    rendre();
  });
  $("profil").addEventListener("submit", e => e.preventDefault());
  $("profil").addEventListener("reset", () => setTimeout(() => { [p.t, p.md, p.r, p.aut, p.c].forEach(s => s.clear()); p.g = ""; p.al = false; p.pen = ""; Object.keys(reglages).forEach(k => delete reglages[k]); meds.length = 0; lu.clear(); lecture = posee = null; $("lus").replaceChildren(); $("trouve-rx").replaceChildren(); rendre(); }));
  $("cherche-rx").addEventListener("input", chercherRx);
  $("cherche-rx").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); const b = $("trouve-rx").querySelector(".pil"); if (b) b.click(); } });
  $("cherche").addEventListener("input", listeRaisons);
  $("cherche").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); const b = $("raisons").querySelector(".res"); if (b) b.click(); } });
  ["age", "poids", "clcr", "creat"].forEach(i => $(i).addEventListener("input", rendre));
  ["age-u", "sexe"].forEach(i => $(i).addEventListener("change", rendre));
  $("pen").addEventListener("change", () => { p.pen = $("pen").value; rendre(); });
  $("jours").addEventListener("input", () => { const j = parseInt($("jours").value, 10); if (!choisi || !(j > 0 && j < 100)) return; reg(choisi).j = j; const o = R && E.evaluer(raison, p).g.flatMap(g => g.opts).find(e => cle(e.o) === choisi); if (o) { $("ordo-txt").value = rx(o.o); haut($("ordo-txt")); } });
  function copier(b, ta) {
    const lib = b.dataset.lib || (b.dataset.lib = b.textContent), ok = () => { b.textContent = "Copié ✓"; $("etat").textContent = "Texte copié."; clearTimeout(copieT); copieT = setTimeout(() => { b.textContent = lib; }, 2000); };
    const repli = () => { ta.focus(); ta.select(); let r = false; try { r = document.execCommand("copy"); } catch (e) { r = false; } if (r) ok(); else $("etat").textContent = "Copie impossible : le texte est sélectionné."; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(ok, repli); else repli();
  }
  X.ALLERGIES.forEach(a => { const o = el("option", "", a[1]); o.value = a[0]; $("pen").append(o); });
  $("pen").value = "";
  const depart = () => { const id = location.hash.slice(1); if (R.some(r => r.id === id) && (!raison || raison.id !== id)) choisirRaison(id); };
  window.addEventListener("hashchange", depart);
  if ("IntersectionObserver" in window) new IntersectionObserver(l => { vus = l[l.length - 1].isIntersecting; bouton(); }, { rootMargin: "0px 0px -120px 0px" }).observe($("resultats"));
  rendre(); depart();
})();
