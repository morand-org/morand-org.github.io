/* Guide des éruptions en première ligne : formulaire, diagnostics classés selon ce qui est coché, conduite et note. Fiches : fiches1.js et fiches2.js ;
   panneau des diagnostics : dx.js ; photos : photos.js. Le pointage compte les signes décrits par les sources, sans pourcentage. */
(function (r) {
  "use strict";
  const N = typeof module === "object" && module.exports; if (N) { require("./fiches1.js"); require("./fiches2.js"); }
  const R = r.RASH, { F, SRC } = R, FID = Object.fromEntries(F.map(f => [f.id, f])), J = N ? require("./dx.js") : r.RASHDX;
  const petit = s => s.age != null && s.age < 18, fem = s => s.age == null || s.age >= 12 && s.age <= 55;
  const G = [
    { id: "pt", t: "Patient", ch: [
      { k: "age", t: "nb", l: "Âge", u: "ans", n: "Âge", b: [0, 95] }, { k: "poids", t: "nb", l: "Poids", u: "kg", si: petit, b: [4, 80] },
      { k: "gross", t: "pil", l: "Grossesse ou allaitement", n: "", si: fem, o: [["enc", "Enceinte"], ["alla", "Allaite"], ["gnon", "Non", "ni grossesse ni allaitement"]] }] },
    { id: "al", t: "Signes d'alarme", ch: [{ k: "al", t: "multi", l: "", a: "Signes d'alarme", seul: ["alnon"], o: [["alnon", "Aucun", "aucun signe d'alarme"], ["fiev", "Fièvre"], ["fi5j", "Fièvre depuis 5 jours ou plus", null, s => s.age == null || s.age < 16], ["toxi", "Mauvais état général"], ["dysp", "Dyspnée ou stridor"], ["oede", "Œdème de la langue ou de la gorge"], ["choc", "Hypotension ou syncope"], ["vomi", "Vomissements ou douleur abdominale"], ["nuqu", "Raideur de la nuque"], ["tach", "Taches qui ne s'effacent pas à la pression"], ["hors", "Douleur hors de proportion"], ["necr", "Crépitement ou nécrose"], ["deco", "Décollement de la peau"], ["muqe", "Muqueuses érodées"], ["infi", "Visage enflé"], ["toute", "Presque toute la peau est rouge"], ["oeil", "Œil, paupière ou bout du nez atteint"]] }] },
    { id: "hi", t: "Histoire", ch: [
      { k: "dur", t: "pil", l: "Début", n: "Début", o: [["du1", "Moins de 24 h"], ["du7", "1 à 7 jours"], ["du42", "1 à 6 semaines"], ["duc", "Plus de 6 semaines"]] },
      { k: "evo", t: "multi", l: "Évolution", n: "Évolution", o: [["vol", "Chaque plaque dure moins de 24 h", "chaque plaque dure moins de 24 h"], ["mige", "S'agrandit de jour en jour"], ["jour", "Nouvelles lésions chaque jour"], ["mere", "Une plaque isolée d'abord"], ["desc", "Du visage vers le bas"], ["defi", "Fièvre tombée avant l'éruption"], ["prod", "Picotement ou douleur avant les lésions"], ["reci", "Récidive au même endroit"], ["pous", "Par poussées"]] },
      { k: "sym", t: "multi", l: "Symptômes", n: "Symptômes", seul: ["asym"], o: [["asym", "Aucun", "aucun symptôme"], ["prur", "Prurit"], ["noct", "Prurit surtout la nuit"], ["doul", "Douleur"], ["brul", "Brûlure"], ["gorg", "Mal de gorge"], ["cata", "Toux, coryza ou conjonctivite"], ["arth", "Douleurs articulaires"], ["flus", "Bouffées de rougeur au visage"]] }] },
    { id: "ex", t: "Expositions", ch: [
      { k: "medn", t: "q", l: "Nouveau médicament ou produit naturel depuis 2 mois ?", n: "Nouveau médicament", o: [["mnon", "Non", "aucun"], ["medo", "Oui", "oui"]] },
      { k: "medx", t: "txt", l: "Lequel, et depuis quand", n: "Médicament en cause", si: s => s.medn === "medo", ex: "Nom, dose, date de début" },
      { k: "medc", t: "multi", l: "Classe", n: "Classe", si: s => s.medn === "medo", o: [["cpen", "Pénicilline ou céphalosporine"], ["csul", "Sulfamide"], ["cain", "AINS ou aspirine", "AINS ou aspirine"], ["cepi", "Antiépileptique"], ["callo", "Allopurinol"], ["ciec", "IECA"], ["caut", "Autre"]] },
      { k: "del", t: "pil", l: "Délai avant l'éruption", n: "Délai avant l'éruption", si: s => s.medn === "medo", o: [["me1", "Moins de 24 h"], ["me3", "1 à 3 jours"], ["me14", "4 à 14 jours"], ["me56", "2 à 8 semaines"], ["mep", "Plus de 8 semaines"]] },
      { k: "exp", t: "multi", l: "Contacts et milieu", n: "Expositions", seul: ["exnon"], o: [["exnon", "Aucun", "aucune exposition particulière"], ["esav", "Savon, cosmétique ou parfum"], ["vete", "Vêtement, chaussures ou gants"], ["ebij", "Bijou, montre ou boucle"], ["etop", "Crème ou pansement"], ["ehum", "Mains mouillées ou irritants au travail"], ["plan", "Plante"], ["etiq", "Tique ou boisé"], ["epiq", "Piqûre d'insecte"], ["alim", "Aliment"], ["esol", "Soleil"], ["echa", "Chaleur ou transpiration"], ["espa", "Spa ou piscine"], ["eras", "Rasage ou épilation"], ["ectv", "Corticostéroïde au visage, nasal ou inhalé", null], ["anim", "Animal"], ["evoy", "Voyage, hôtel ou camping"], ["egra", "Un proche se gratte"], ["econ", "Un proche a la même éruption"], ["epar", "Nouveau partenaire sexuel", null, s => s.age == null || s.age >= 14]] },
      { k: "expx", t: "txt", l: "Précisions", n: "Précisions", ex: "Produit, lieu, date" }] },
    { id: "at", t: "Antécédents", ch: [
      { k: "atcd", t: "multi", l: "", a: "Antécédents", seul: ["atnon"], o: [["atnon", "Aucun pertinent", "aucun antécédent pertinent"], ["ato", "Atopie, personnelle ou familiale"], ["apso", "Psoriasis, personnel ou familial"], ["aang", "Angine récente"], ["aivr", "Infection virale récente"], ["ahsv", "Herpès"], ["apie", "Pied d'athlète ou plaie"], ["adb", "Diabète"], ["avei", "Insuffisance veineuse ou œdème"], ["aimm", "Immunosuppression"], ["avih", "VIH", "VIH"], ["park", "Parkinson", "Parkinson"], ["ahep", "Maladie du foie"], ["arei", "Maladie du rein"], ["avac", "Vaccination incomplète"]] },
      { k: "allg", t: "multi", l: "Allergies", n: "Allergies", seul: ["alno"], o: [["alno", "Aucune connue"], ["apen", "Pénicilline"], ["asul", "Sulfamide"], ["alau", "Autre"]] },
      { k: "allx", t: "txt", l: "Réaction et autres allergies", n: "Précisions sur les allergies", si: s => ["apen", "asul", "alau"].some(k => s.allg.has(k)) },
      { k: "medl", t: "txt", l: "Médicaments habituels", n: "Médicaments habituels" }, { k: "essai", t: "txt", l: "Déjà essayé", n: "Traitements déjà essayés", ex: "Produit, durée, effet" }] },
    { id: "xp", t: "Examen de la peau", nt: "Examen", ch: [
      { k: "temp", t: "nb", l: "Température", u: "°C", n: "Température", b: [36, 40] }, { k: "ta", t: "ta", l: "TA", n: "TA" },
      { k: "les", t: "multi", l: "Lésions", n: "Lésions", o: [["macu", "Macules ou maculopapules"], ["papu", "Papules"], ["plaq", "Plaques"], ["urti", "Papules œdémateuses (urticaire)"], ["vesi", "Vésicules"], ["bull", "Bulles"], ["pust", "Pustules"], ["nodu", "Nodules profonds"], ["purp", "Purpura ou pétéchies"], ["rien", "Aucune lésion primaire"]] },
      { k: "site", t: "multi", l: "Endroits", n: "Endroits", o: [["gene", "Généralisée"], ["cuir", "Cuir chevelu"], ["visa", "Visage"], ["bouc", "Bouche ou lèvres"], ["coup", "Cou"], ["tron", "Tronc"], ["aiss", "Aisselles"], ["sein", "Seins ou plis sous les seins"], ["plis", "Plis des coudes ou des genoux"], ["ext", "Coudes ou genoux"], ["bras", "Bras"], ["poig", "Poignets"], ["main", "Mains ou paumes"], ["inte", "Entre les doigts"], ["ongl", "Ongles"], ["aine", "Aines"], ["geni", "Organes génitaux"], ["couc", "Siège (couche)", null, s => s.age == null || s.age < 4], ["fess", "Fesses"], ["jamb", "Jambes"], ["orte", "Pieds ou plantes"]] },
      { k: "asp", t: "multi", l: "Disposition et surface", n: "Disposition et surface", o: [["syme", "Symétrique"], ["unil", "Un seul côté"], ["nets", "Bords nets"], ["anne", "Anneau, bordure active"], ["piec", "Rondes, en pièce de monnaie"], ["cibl", "En cible"], ["grou", "Vésicules groupées"], ["derm", "Le long d'un dermatome"], ["lign", "En ligne"], ["sapi", "En sapin sur le dos"], ["dent", "En dentelle"], ["gout", "En gouttes"], ["ages", "Lésions d'âges différents"], ["sate", "Lésions satellites"], ["folc", "Centrées sur les poils"], ["zsol", "Seulement les zones au soleil"], ["squa", "Squames"], ["arge", "Squames argentées épaisses"], ["gras", "Squames grasses"], ["miel", "Croûtes mielleuses"], ["crou", "Autres croûtes"], ["suin", "Suintement"], ["exco", "Excoriations"], ["lich", "Lichénification"], ["fiss", "Fissures"], ["mace", "Macération"], ["viol", "Violacées et planes"], ["hypo", "Plus pâles ou plus foncées que la peau"], ["chau", "Chaude et enflée"], ["rech", "Rugueuse comme du papier sablé"], ["sech", "Peau sèche et craquelée"]] },
      { k: "sig", t: "multi", l: "Signes à chercher", n: "Autres signes", o: [["sill", "Sillons"], ["come", "Comédons"], ["tela", "Télangiectasies"], ["pori", "Autour de la bouche, bord des lèvres épargné"], ["alop", "Perte de cheveux"], ["gang", "Ganglions"], ["wick", "Stries blanches dans la bouche"], ["kopl", "Taches de Koplik"], ["fram", "Langue framboisée"], ["levr", "Lèvres rouges et fissurées"], ["yeux", "Yeux rouges"], ["gifl", "Joues comme giflées"], ["pale", "Pâleur autour de la bouche"], ["enfl", "Mains et pieds enflés"], ["desq", "Desquamation des doigts"]] },
      { k: "exx", t: "txt", l: "Description libre", n: "Description", ex: "Taille, nombre, étendue, couleur" }] }
  ];
  /* code du formulaire vers [champ, libellé] ; signes de chaque fiche décodés une fois */
  const COD = {}, bas = t => /^[A-ZÀ-Ý]{2}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);
  G.forEach(g => g.ch.forEach(ch => (ch.o || []).forEach(o => { if (COD[o[0]]) throw Error("code en double : " + o[0]); COD[o[0]] = { k: ch.k, l: o[1], si: o[3] }; })));
  Object.assign(COD.medo, { l: "Nouveau médicament" }); ["me1", "me3", "me14", "me56", "mep"].forEach(k => COD[k].l = "Éruption " + bas(COD[k].l) + " après le début du médicament"); ["du1", "du7", "du42", "duc"].forEach(k => COD[k].l = "Début : " + bas(COD[k].l));
  Object.entries({ cpen: "Pénicilline ou céphalosporine récente", csul: "Sulfamide récent", cain: "AINS ou aspirine", cepi: "Antiépileptique récent", callo: "Allopurinol récent", plan: "Contact avec une plante", vete: "Vêtement, chaussures ou gants en cause", esol: "Exposition au soleil" }).forEach(([k, v]) => COD[k].l = v);
  const lireSignes = (t, f) => (t || "").split(" ").filter(Boolean).map(x => { let [k, w] = x.split(":"); if (!w && !COD[k]) { w = k.slice(-1); k = k.slice(0, -1); } if (!COD[k]) throw Error(f.id + " : signe inconnu " + x); return [k, w == null ? 1 : +w]; }).filter(x => x[1]);
  F.forEach(f => { f.P = lireSignes(f.p, f); f.C = lireSignes(f.c, f); f.L = f.les.split(" "); f.S = f.si ? f.si.split(" ") : null; f.D = f.du ? f.du.split(" ") : null; [...f.L, ...(f.S || []), ...(f.D || [])].forEach(k => { if (!COD[k]) throw Error(f.id + " : " + k); }); });
  const CH = ["al", "evo", "sym", "medc", "exp", "atcd", "les", "site", "asp", "sig"], UN = ["dur", "medn", "del"];
  function signes(s) {
    const t = new Set(); CH.forEach(k => s[k].forEach(v => t.add(v))); UN.forEach(k => s[k] && t.add(s[k]));
    if (t.has("tach")) t.add("purp"); if (s.temp != null && s.temp >= 38) t.add("fiev"); if (t.has("fi5j")) t.add("fiev"); if (t.has("noct")) t.add("prur"); if (t.has("arge") || t.has("gras")) t.add("squa"); if (t.has("couc")) t.add("aine"); if (s.tas != null && s.tas < 90 && !(s.age != null && s.age < 10)) t.add("choc");
    t.enfant = s.age != null && s.age < 16; t.enf6 = s.age != null && s.age < 6; return t;
  }
  const TYPES = COD && G.find(g => g.id === "xp").ch.find(c => c.k === "les").o.map(o => o[0]);
  function pointer(f, t, s) {
    const pour = [], contre = []; let n = 0;
    f.P.forEach(([k, w]) => { if (t.has(k)) { n += w; pour.push([k, w]); } }); f.C.forEach(([k, w]) => { if (t.has(k)) { n -= w; contre.push([COD[k].l, w]); } });
    const l = TYPES.filter(k => t.has(k)); let type = null;
    if (l.length) { const ok = l.filter(k => f.L.includes(k)); if (ok.length) { type = true; n += 2; ok.forEach(k => { if (!pour.some(x => x[0] === k)) pour.push([k, 2]); }); } else { type = false; n -= 4; contre.push(["Type de lésion inhabituel", 4]); } if (l.includes("purp") && !f.L.includes("purp")) n -= 3; }
    if (s.site.size && f.S) { const ok = [...s.site].filter(k => f.S.includes(k)); if (ok.length) { n += 1; ok.forEach(k => { if (!pour.some(x => x[0] === k)) pour.push([k, 1]); }); if (s.site.size > 2 && ok.length < s.site.size / 2) n -= 1; } else { n -= 2; contre.push(["Endroit inhabituel", 2]); } }
    if (s.dur && f.D) { if (f.D.includes(s.dur)) n += 1; else { n -= 2; contre.push(["Durée inhabituelle", 2]); } }
    if (s.age != null && f.ag && (s.age < f.ag[0] || s.age > f.ag[1])) { n -= 5; contre.push(["Âge inhabituel", 5]); }
    pour.sort((a, b) => b[1] - a[1]); contre.sort((a, b) => b[1] - a[1]);
    return { id: f.id, f, n, type, fort: pour.filter(x => x[1] >= 2).length, distinct: pour.some(x => x[1] === 3), pour: pour.map(x => COD[x[0]].l), contre: contre.map(x => x[0]) };
  }
  function classer(s) {
    const t = signes(s), tous = F.map(f => pointer(f, t, s)).sort((a, b) => b.n - a.n), urg = tous.filter(x => x.f.u && x.f.u(t, s) && !(x.f.ag && x.contre.includes("Âge inhabituel"))), prets = t.size >= 3 && (s.les.size || s.site.size || t.has("purp") || tous[0].distinct), u = new Set(urg.map(x => x.id));
    const reste = tous.filter(x => !u.has(x.id) && !(x.f.g === "urg" && (!x.distinct || x.type !== true))), max = Math.max(...reste.map(x => x.n)), comp = prets ? reste.filter(x => x.n >= 4 && x.n >= max * .45 && x.type !== false && (x.fort >= 2 || x.distinct)).slice(0, 5) : [], cs = new Set(comp.map(x => x.id)), autres = prets ? reste.filter(x => !cs.has(x.id) && x.n >= 2 && x.type !== false).slice(0, 8) : [];
    /* ce qui départagerait les deux premiers : signes d'au moins 2 points, absents, propres à l'un */
    const duel = []; if (comp.length > 1) [[comp[0], comp[1]], [comp[1], comp[0]]].forEach(([a, b]) => { const l = a.f.P.filter(([k, w]) => w >= 2 && !t.has(k) && !b.f.P.some(x => x[0] === k) && COD[k].k !== "al" && montrable(k, s)).sort((x, y) => y[1] - x[1]).slice(0, 4).map(x => ({ k: COD[x[0]].k, v: x[0], l: COD[x[0]].l })); duel.push({ n: a.f.n, l }); });
    return { t, tous, urg, comp, autres, duel: duel.some(d => d.l.length) ? duel : [], prets };
  }
  const montrable = (k, s) => { const o = COD[k], g = G.flatMap(x => x.ch).find(c => c.k === o.k); return (!g.si || g.si(s)) && (!o.si || o.si(s)); };
  const aide = s => ({ a: s.age, e: petit(s), kg: petit(s) && s.poids ? s.poids : null, enc: s.gross === "enc" });
  /* conduites d'une fiche pour ce patient : clés stables, contre-indications retirées et expliquées */
  function conduite(f, s) {
    const H = aide(s), non = [], vus = {}; const e = f.tx(s, H).map(x => ({ t: x.t, d: x.d, choix: x.choix.filter(c => {
      const m = c.gr && (s.gross === "enc" || s.gross === "alla" && /allait/.test(c.gr)) ? c.gr : c.hep && s.atcd.has("ahep") ? "Contre-indiquée : maladie du foie (monographie de Lamisil)." : c.pen && s.allg.has("apen") ? "Allergie à une pénicilline inscrite : préciser la réaction, voir le guide des antibiotiques." : ""; if (m) non.push({ t: c.l, m: [{ n: "ci", t: m, s: c.s }] }); return !m;
    }).map(c => { let k = f.id + "-" + c.l.normalize("NFD").replace(/[^A-Za-z0-9]+/g, "").slice(0, 60); vus[k] = (vus[k] || 0) + 1; if (vus[k] > 1) k += vus[k]; return { k, l: c.l, d: c.d, s: c.s, x: c.x ? f.id + "-" + c.x : undefined, note: c.l + (c.d ? " : " + c.d.charAt(0).toLowerCase() + c.d.slice(1).replace(/\.$/, "") : "") }; }) })).filter(x => x.choix.length);
    return { etapes: e, ecartes: non };
  }
  const ALERTE = { anaph: "Anaphylaxie possible : épinéphrine IM tout de suite.", sjs: "Stevens-Johnson possible : cesser le médicament, hôpital.", dress: "DRESS possible : cesser le médicament, bilan et avis urgent.", meningo: "Purpura avec fièvre ou mauvais état général : méningococcémie jusqu'à preuve du contraire. Hôpital.", fasc: "Fasciite nécrosante possible : hôpital et chirurgie.", kawa: "Kawasaki possible : urgence pédiatrique.", erythro: "Érythrodermie : hôpital.", ekc: "Eczéma herpétique possible : antiviral et avis le jour même.", ssss: "Épidermolyse staphylococcique possible : hôpital.", roug: "Rougeole possible : masque, isolement et santé publique.", pti: "Purpura sans fièvre : FSC aujourd'hui." };
  const RANGA = ["anaph", "meningo", "fasc", "sjs", "ssss", "dress", "kawa", "roug", "ekc", "erythro", "pti"];
  function calc(s) {
    const x = classer(s), al = x.urg.map(u => u.id).sort((a, b) => RANGA.indexOf(a) - RANGA.indexOf(b)).map(id => ({ n: id === "pti" ? "att" : "stop", t: ALERTE[id], s: FID[id].s }));
    if (s.al.has("oeil")) al.push({ n: "att", t: "Œil ou bout du nez atteint : ophtalmologie si zona, herpès ou eczéma herpétique.", s: ["zop", "dek"] });
    if (x.t.has("nuqu") && x.t.has("fiev") && !x.urg.some(u => u.id === "meningo")) al.unshift({ n: "stop", t: "Fièvre et raideur de la nuque : méningite à écarter, hôpital.", s: "mme2" });
    const f = FID[s.dx], c = f ? conduite(f, s) : null, out = { alertes: al, dx: x, rang: x.comp.map(y => y.f.n), etapes: [], ecartes: [], suivi: [] };
    if (c) { if (s.atcd.has("arei") && ["zona", "hsv", "vari", "ekc", "em", "cell", "imp", "scar", "foll", "lyme"].includes(f.id)) al.push({ n: "att", t: "Maladie du rein : ajuster la dose des antiviraux et des antibiotiques selon la clairance.", s: ["kva", "kfa", "gce"] });
      out.fiche = f; out.etapes = c.etapes; out.ecartes = c.ecartes; if (f.sv) out.suivi = [{ t: "Suivi et retour", l: f.sv }]; if (petit(s) && !s.poids && f.tx(s, { e: true, kg: null }).some(e => e.choix.some(k => /mg\/kg|kg :/.test(k.d || "")))) al.push({ n: "info", t: "Inscrivez le poids pour obtenir la dose par prise." }); }
    out.top = f ? "Retenu : " + f.n : al.length ? al[0].t : x.comp.length ? x.comp[0].f.n : ""; const n = x.urg.length + x.comp.length; out.compte = f ? "Conduite" : n ? n + (n > 1 ? " diagnostics" : " diagnostic") : "Diagnostics";
    return out;
  }
  function note(s, res) {
    const l = [], f = res.fiche; if (f) { const p = res.dx.tous.find(x => x.id === f.id); l.push(f.n); if (p.pour.length) l.push("En faveur : " + p.pour.map(bas).join(", ")); if (p.contre.length) l.push("À l'encontre : " + p.contre.map(bas).join(", ")); }
    const d = [...(s.ddx || [])].filter(k => k !== s.dx && FID[k]).map(k => FID[k].n); if (d.length) l.push("Diagnostic différentiel : " + d.map(bas).join(", ")); return { impression: l };
  }
  const C = { nom: "Éruption cutanée", src: SRC, groupes: G, calc, note, attente: "Cochez le type de lésion, l'endroit et les symptômes : les diagnostics se classent à chaque clic.", extra: J && J({ F, FID, conduite, classer, OM: R.OM, COD }) };
  /* pour le vérificateur : un diagnostic retenu au hasard, puis toutes les fiches relues */
  C.tirage = (s, h) => { const x = classer(s); s.dx = h() < .5 && x.comp.length ? x.comp[Math.floor(h() * x.comp.length)].id : h() < .7 ? F[Math.floor(h() * F.length)].id : ""; s.ddx = new Set(h() < .5 ? [F[Math.floor(h() * F.length)].id] : []); };
  C.F = F; C.FID = FID; C.COD = COD; C.M = []; C.NOMS = [];
  if (!N && r.VISITE) r.VISITE(C); if (N) module.exports = C;
})(typeof window !== "undefined" ? window : globalThis);
