/* Diagnostics classés et fiches dépliables, communs aux guides de visite v2 (modèle : guide des éruptions). DIAG(D) rend la configuration attendue par
   VISITE : classement selon les signes cochés, motifs, signes qui départagent, un ou plusieurs diagnostics retenus, moins probables, plan et impression.
   Le pointage compte les signes décrits par les sources ; ce n'est pas une probabilité. Format des fiches : outils/visite/README.md. */
(function (r) {
  "use strict";
  const N = typeof module === "object" && module.exports, SEC = N ? require("./securite.js") : r.SECUR, PROPRE = /^([A-ZÀ-Ý]{2}|Hb\b|[A-ZÀ-Ý][.\d-]|[A-Z]+\d)/;
  const TH = { Z: "Sécurité", B: "Bilan", U: "Traitement", P: "Psychothérapie", C: "Conseils", E: "À éviter", A: "Évolution attendue", R: "Consulter sans attendre si", S: "Suivi", F: "Référence" };
  const SURETE = { prob: "probable", poss: "possible", conf: "diagnostic clinique" }, ROM = ["I.", "II.", "III.", "IV.", "V.", "VI.", "VII.", "VIII."];
  const cle = t => t.normalize("NFD").replace(/[^A-Za-z0-9]+/g, "").slice(0, 60);
  function DIAG(D) {
    const PR = D.propres, bas = t => PROPRE.test(t) || PR && PR.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1), maj = t => t.charAt(0).toUpperCase() + t.slice(1);
    const F = D.fiches, FID = Object.fromEntries(F.map(f => [f.id, f])), G = D.groupes, NP = D.np || {}, PH = D.photos || {}, COD = {};
    G.forEach(g => g.ch.forEach(ch => ["multi", "pil", "q"].includes(ch.t) && ch.o.forEach(o => { if (COD[o[0]]) throw Error("code en double : " + o[0]); COD[o[0]] = { k: ch.k, multi: ch.t === "multi", l: (D.lib || {})[o[0]] || o[1], n: (D.pp || {})[o[0]] || (typeof o[2] === "string" && o[2]) || bas(o[1]), si: o[3], ch, g }; })));
    Object.entries(D.derives || {}).forEach(([k, l]) => { COD[k] = { k: "", l, n: (D.pp || {})[k] || bas(l) }; });
    const lireS = (t, f) => (t || "").split(" ").filter(Boolean).map(x => { const m = x.match(/^(.+?):?([123](?:\.5)?)?$/); let k = x, w = 1; if (!COD[k]) { k = m[1]; w = +(m[2] || 1); } if (!COD[k]) throw Error(f.id + " : signe inconnu " + x); return [k, w]; });
    F.forEach(f => { f.P = lireS(f.p, f); f.C = lireS(f.c, f); f.M = f.m ? Object.fromEntries(lireS(f.m, f)) : {}; f.R = (f.req || "").split(" ").filter(Boolean).map(x => x.split("|")); f.Q = (f.rq || "").split("|").filter(Boolean).map(x => x.split(" ")); f.R.concat(f.Q).flat().forEach(k => { if (!COD[k]) throw Error(f.id + " : " + k); }); f.x.forEach(([k]) => { if (/^[a-z][a-z0-9]*$/.test(k) && !FID[k]) throw Error(f.id + " : fiche inconnue " + k); }); });
    /* signes présents : cases cochées, choix uniques, signes déduits (score, analyse, médicament) */
    function signes(s) { const t = new Set(); G.forEach(g => g.ch.forEach(c => { if (c.t === "multi") s[c.k].forEach(v => t.add(v)); else if ((c.t === "pil" || c.t === "q") && s[c.k]) t.add(s[c.k]); })); if (D.derive) D.derive(t, s); return t; }
    const montrable = (k, s) => { const o = COD[k]; return !!o.k && (!o.g.types || o.g.types.split(" ").includes(s.type)) && (!o.g.si || o.g.si(s)) && (!o.ch.types || o.ch.types.split(" ").includes(s.type)) && (!o.ch.si || o.ch.si(s)) && (!o.si || o.si(s)); };
    function pointer(f, t, s) {
      const pour = [], contre = [], nonvu = []; let n = 0, moins = 0;
      f.P.forEach(([k, w]) => { if (t.has(k)) { n += w; pour.push([k, w]); } else if (s.abs && s.abs.has(k)) { const v = f.M[k] != null ? f.M[k] : w >= 3 ? 1.5 : w >= 2 ? 1 : 0; moins += v; if (v && NP[k] !== "") nonvu.push([k, v]); } });
      Object.keys(f.M).forEach(k => { if (s.abs && s.abs.has(k) && !f.P.some(x => x[0] === k)) { moins += f.M[k]; nonvu.push([k, f.M[k]]); } });
      f.C.forEach(([k, w]) => { if (t.has(k)) { n -= w; contre.push([COD[k].n, w]); } }); n -= Math.min(4, moins);
      const type = f.R.every(l => l.some(k => t.has(k))) && (!f.Q.length || f.Q.some(l => l.every(k => t.has(k)))); let hors = false;
      if (s.age != null && f.ag && (s.age < f.ag[0] || s.age > f.ag[1])) { n -= 5; hors = true; contre.push(["âge inhabituel", 5]); }
      if (f.sx && s.sexe && s.sexe !== f.sx) { n -= 20; hors = true; contre.push(["autre sexe", 9]); }
      if (f.ex && f.ex(t, s)) { n -= 20; hors = true; contre.push([f.exl || "exclu par un élément coché", 9]); }
      pour.sort((a, b) => b[1] - a[1]); contre.sort((a, b) => b[1] - a[1]); nonvu.sort((a, b) => b[1] - a[1]);
      return { id: f.id, f, t, n, type, hors, fort: pour.filter(x => x[1] >= 2).length, distinct: pour.some(x => x[1] >= 3), codes: pour.map(x => x[0]), pour: pour.map(x => COD[x[0]].l), contre: contre.map(x => x[0]), nonvu: nonvu.map(x => neg(x[0])) };
    }
    const neg = k => { const p = NP[k]; if (p) return p[0] === "=" ? p.slice(1) : (/^[aeiouyhàâéèêëîïôùûœ]/i.test(p) ? "pas d'" : "pas de ") + p; const n = COD[k].n; return (/^[aeiouyhàâéèêëîïôùûœ]/i.test(n) ? "pas d'" : "pas de ") + n; };
    function classer(s) {
      const t = signes(s), tous = F.map(f => pointer(f, t, s)).sort((a, b) => b.n - a.n), urg = tous.filter(x => x.f.u && !x.hors && x.f.u(t, s)), u = new Set(urg.map(x => x.id)), prets = D.prets ? D.prets(t, s) : t.size >= 3;
      const reste = tous.filter(x => !u.has(x.id)), max = Math.max(...reste.filter(x => x.type).map(x => x.n), 0), seuil = D.seuil || 4;
      const comp = prets ? reste.filter(x => x.type && !x.hors && x.n >= seuil && x.n >= max * .45 && (x.fort >= 2 || x.distinct)).slice(0, D.max || 5) : [], cs = new Set(comp.map(x => x.id)), autres = prets ? reste.filter(x => !cs.has(x.id) && !x.hors && x.n >= 2 && (x.type || D.large)).slice(0, 8) : [];
      const duel = []; if (comp.length > 1) [[comp[0], comp[1]], [comp[1], comp[0]]].forEach(([a, b]) => { const l = a.f.P.filter(([k, w]) => w >= 2 && !t.has(k) && !(s.abs && s.abs.has(k)) && !b.f.P.some(x => x[0] === k) && montrable(k, s)).sort((x, y) => y[1] - x[1]).slice(0, 4).map(x => ({ k: COD[x[0]].k, v: x[0], l: COD[x[0]].l })); duel.push({ n: a.f.n, l }); });
      /* présentation courte (une plainte, une durée) : rien ne se classe encore ; pistes avec les signes à chercher, urgences à part */
      const cherche = x => [...new Set([...x.f.R.flat(), ...x.f.P.filter(y => y[1] >= 2).sort((a, b) => b[1] - a[1]).map(y => y[0])])].filter(k => COD[k].k && !t.has(k) && !(s.abs && s.abs.has(k)) && montrable(k, s)).filter((k, i, a) => !a.slice(0, i).some(j => COD[j].l.startsWith(COD[k].l) || COD[k].l.startsWith(COD[j].l))).slice(0, 3).map(k => ({ k: COD[k].k, v: k, l: COD[k].l }));
      const aUrg = F.some(f => f.g === "urg"), grave = x => aUrg ? x.f.g === "urg" : !!x.f.u; const dit = [...t].some(k => COD[k] && COD[k].k && COD[k].ch.k !== "sexe"), piste = l => l.map(x => ({ id: x.id, n: x.f.n, l: cherche(x) })), sain = x => !x.hors && !u.has(x.id), pistes = dit && !comp.length && s.type !== "suivi" ? { urg: piste(F.map(f => tous.find(x => x.id === f.id)).filter(x => sain(x) && grave(x) && x.n >= 0 && cherche(x).length).slice(0, 6)), l: piste((l => l.filter(x => x.n >= 2).length > 2 ? l.filter(x => x.n >= 2) : l)(reste.filter(x => sain(x) && !grave(x) && x.n >= 1 && x.pour.length && !autres.includes(x))).slice(0, 6)) } : { urg: [], l: [] };
      return { t, tous, urg, comp, autres, pistes, duel: duel.some(d => d.l.length) ? duel : [], prets, id: Object.fromEntries(tous.map(x => [x.id, x])) };
    }
    const aide = s => Object.assign({ a: s.age, e: s.age != null && s.age < 18, vieux: s.age != null && s.age >= 65, enc: s.gross === "enc", alla: s.gross === "alla", kg: s.poids || null, t: signes(s) }, D.aide ? D.aide(s) : {});
    /* conduites propres à une fiche ; choix sous contre-indication écartés et expliqués */
    const txt = c => c.note || c.l + (c.d && !c.court ? " : " + bas(c.d).replace(/\.$/, "") : ""), brut = c => c.note || c.l + (c.d ? " : " + c.d : "");
    /* avant 12 ans : un choix identique à celui d'un adulte sans poids inscrit porte une dose d'adulte */
    const adulte = (f, s) => { if (!f.tx || s.age == null || s.age >= 12) return null; const z = Object.assign({}, s, { age: 40, poids: undefined }); return new Set(f.tx(z, aide(z)).filter(Boolean).flatMap(x => (x.choix || []).filter(Boolean).map(brut))); };
    function conduite(f, s) {
      const non = [], vus = {}, H = aide(s), X = SEC.contexte(s, H, COD), ad = adulte(f, s); const e = (f.tx ? f.tx(s, H) : []).filter(Boolean).map(x => ({ t: x.t, d: x.d ? SEC.ligne(x.d, X) : x.d, s: x.s, choix: (x.choix || []).filter(Boolean).map(c => { const m = D.interdit ? D.interdit(c, s, H) : ""; if (m) { non.push({ t: c.nom || c.l, m: [{ n: "ci", t: m.t || m, s: m.s || c.s }] }); return null; } const z = SEC.choix(c, X, f, D, ad); if (z.non) { non.push({ t: c.nom || c.l, m: [{ n: "ci", t: z.non.t, s: z.non.s || undefined }] }); return null; } return Object.assign({}, c, z); }).filter(Boolean).map(c => { let k = f.id + "-" + cle(c.l); vus[k] = (vus[k] || 0) + 1; if (vus[k] > 1) k += vus[k]; return { k, l: c.l, d: c.d, s: c.s, av: c.av, x: c.x ? f.id + "-" + c.x : undefined, note: txt(c) + (c.nt ? " ; " + c.nt : "") }; }) })).filter(x => x.choix.length || x.d);
      return { etapes: e, ecartes: non };
    }
    /* Urgence retenue : le transfert s'écrit dans le plan même si l'étape n'est pas cliquée ; un choix cliqué le remplace. */
    const TRANSF = /ransfert|urgence|ambulance|hôpital|9-?1-?1|urgent|aujourd'hui|jour même|immédiat/i, transfert = (e, u) => { const t = e.find(y => /^Transfert/.test(y.t) && y.choix.length) || u && e.find(y => y.choix.length && /^(Transfert|9-?1-?1|Hôpital|Dermatologie de garde|Évaluation psychiatrique urgente)/.test(y.choix[0].l)), c = t && t.choix[0]; return c ? ["Z", c.note || c.l, c.s, null, { sans: TRANSF }] : null; };
    const lignesDe = (l, pre, s, H) => { const o = {}, X = SEC.contexte(s, H, COD); l.filter(Boolean).filter(x => !x[3] || x[3](s, H)).map(x => { if (x[0] === "E" || x[0] === "Z") return x; const t = SEC.ligne(x[1], X); return t === x[1] ? x : t ? [x[0], t, ...x.slice(2)] : null; }).filter(Boolean).forEach(x => (o[x[0]] = o[x[0]] || []).push({ k: pre + "~" + x[0] + cle(x[1]), t: x[1], s: x[2] || undefined, off: x[4] === 0, avec: x[4] instanceof RegExp ? x[4] : undefined, sans: x[4] && x[4].sans, libre: x[4] === "libre" })); return o; };
    function moins(s, x) { const connu = s.dxl.every(d => (s.dxs || {})[d] === "sans"), non = s.ddxnon || new Set(), pris = new Set(s.dxl), ok = k => FID[k] && !x.id[k].hors, fx = s.dxl.flatMap(d => FID[d].x.map(y => y[0])).filter(ok).sort((a, b) => x.id[b].n - x.id[a].n), l = [...new Set([...x.urg.map(y => y.id), ...x.comp.map(y => y.id).filter(k => fx.includes(k)), ...x.comp.map(y => y.id), ...fx.filter(k => x.id[k].n > 0 && x.id[k].type || x.id[k].nonvu.length && !FID[k].nd)])].filter(k => !connu || x.urg.some(y => y.id === k)).filter(k => !pris.has(k) && !FID[k].sit).slice(0, 3).filter(k => !non.has(k)); [...(s.ddx || [])].forEach(k => { if (!pris.has(k) && FID[k] && !l.includes(k)) l.push(k); }); return l; }
    function calc(s, api) {
      s.dxl = s.dxl || (s.dx ? [s.dx] : []); s.dx = s.dxl[0] || ""; const x = classer(s), H = aide(s), fs = s.dxl.map(k => FID[k]), al = [];
      (D.ordreUrg ? x.urg.slice().sort((a, b) => D.ordreUrg.indexOf(a.id) - D.ordreUrg.indexOf(b.id)) : x.urg).forEach(u => { if (u.f.al) al.push({ n: u.f.aln || "stop", t: u.f.al, s: u.f.als || u.f.s }); });
      const out = { alertes: al.concat(D.alertes ? D.alertes(s, x, H, api) : []), dx: x, rang: x.comp.map(y => y.f.n), etapes: [], ecartes: [], suivi: [], fiches: fs };
      const M = {}; fs.forEach(f => { const c = conduite(f, s); c.etapes.forEach(e => out.etapes.push(fs.length > 1 ? Object.assign({}, e, { t: (f.nc || f.n) + " : " + bas(e.t) }) : e)); out.ecartes.push(...c.ecartes); const o = lignesDe([transfert(c.etapes, x.urg.some(y => y.id === f.id)), ...(f.l ? f.l(s, H) : [])], f.id, s, H); Object.keys(o).forEach(k => (M[k] = M[k] || []).push(...o[k])); });
      if (D.plus) D.plus(out, s, x, H, api); if (D.lignes) { const o = lignesDe(D.lignes(s, x, fs, H, out), "g", s, H); Object.keys(o).forEach(k => M[k] = o[k].concat(M[k] || [])); }
      if (D.retour && fs.length && !M.R && !fs.every(f => f.g === "urg")) { const y = D.retour(s, H, fs); if (y) Object.assign(M, lignesDe([y], "g", s, H)); }
      const vu = new Set(); out.lignes = Object.keys(TH).filter(k => M[k]).map(k => ({ th: TH[k], l: M[k].filter(y => !vu.has(y.t) && vu.add(y.t)) })).filter(y => y.l.length);
      out.impact = D.impact ? D.impact(s, x, H) : []; if (fs.length) out.ddx = moins(s, x);
      const n = x.urg.length + x.comp.length; if (out.top == null) out.top = fs.length ? "Retenu : " + fs.map(f => f.nc || f.n).join(", ") : al.length ? al[0].t : x.comp.length ? x.comp[0].f.n : ""; out.compte = fs.length ? "Conduite" : n ? n + (n > 1 ? " diagnostics" : " diagnostic") : D.compte || "Diagnostics";
      return out;
    }
    const presents = (y, max, s) => { const l = []; y.codes.forEach(k => { const c = COD[k], n = y.f.tait && y.f.tait.split(" ").includes(k) ? "" : D.dire ? D.dire(k, y, c.n, s) : c.n; if (n && !l.includes(n)) l.push(n); }); return l.slice(0, max); };
    function note(s, res) {
      const fs = res.fiches, x = res.dx, im = [];
      if (!fs.length) { const l = [...x.urg, ...x.comp].slice(0, 4).map(y => bas(y.f.n)); if (l.length) im.push((D.vague || D.nom + ", diagnostic à préciser") + ". À considérer : " + l.join(", ")); if (D.impression) im.push(...D.impression(s, x, null, res)); return { impression: im }; }
      fs.forEach((f, i) => { const y = x.id[f.id], pour = presents(y, 6, s), l = [], g = f.grav ? f.grav(s, aide(s)) : ""; if (pour.length && !(f.sit && (s.dxs || {})[f.id] !== "sans")) l.push(((s.dxs || {})[f.id] === "sans" ? "Actuellement : " : "En faveur : ") + pour.join(", ")); if (y.contre.length) l.push("Atypique : " + y.contre.slice(0, 3).map(bas).join(", ")); if (D.impression) l.push(...D.impression(s, x, f, res, i)); if (i === fs.length - 1) { const d = (res.ddx || []).map(k => { const z = x.id[k], m = z.nonvu.slice(0, 2).concat(z.contre.slice(0, z.nonvu.length ? 1 : 2)).map(bas); return bas(FID[k].n).replace(/ à écarter$/, "") + (m.length ? " (" + m.join(", ") + ")" : ""); }); if (d.length) l.push((d.length > 1 ? "Moins probables : " : "Moins probable : ") + d.join(" ; ")); } im.push({ t: f.n + (g ? ", " + g : "") + (f.sit || (s.dxs || {})[f.id] === "sans" || / à écarter$/.test(f.n) && !(s.dxs || {})[f.id] ? "" : ", " + (!(s.dxs || {})[f.id] && f.sur && f.sur(s) || SURETE[(s.dxs || {})[f.id] || "prob"])), l }); });
      return { impression: im };
    }
    /* négatifs utiles : niés dans la note collée, signes de base du guide, puis signes des diagnostics discutés */
    function utiles(s, res, ks, nie) { const x = res.dx, ids = s.dxl.length ? [...s.dxl, ...(res.ddx || [])] : [...x.urg, ...x.comp].slice(0, 4).map(y => y.id), w = {}; ids.forEach((id, i) => { const f = FID[id]; f.P.forEach(([k, n]) => { w[k] = Math.max(w[k] || 0, n + (i ? 0 : 1)); }); Object.keys(f.M).forEach(k => { w[k] = Math.max(w[k] || 0, f.M[k] + 1); }); }); const v = k => (nie.has(k) ? 9 : 0) + ((D.base || []).includes(k) ? 5 : 0) + (w[k] || 0), g = ks.filter(k => NP[k] !== "" && v(k) >= 2 && !(D.taire && D.taire(k, s))).sort((a, b) => v(b) - v(a)).slice(0, D.maxNeg || 9); return ks.filter(k => g.includes(k)); }

    /* ---------------------------------------------- panneau : urgences, diagnostics, fiches, photos */
    function panneau() {
      const E = { dx: [], ddx: new Set(), non: new Set(), sur: {}, vu: "", con: [] }, ouverts = new Set(); let S = null, A = null, X = null, AU = [];
      const lien = (t, d) => { const b = A.el("button", "lien", t); b.type = "button"; Object.assign(b.dataset, d); return b; };
      function pli(k, titre, remplir) { const d = A.el("details", "rx-pli"), s = A.el("summary", "", titre); d.append(s); let plein = false; const ouvrir = () => { if (!plein) { plein = true; remplir(d); } }; if (ouverts.has(k)) { d.open = true; ouvrir(); } d.addEventListener("toggle", () => { if (d.open) { ouverts.add(k); ouvrir(); } else ouverts.delete(k); }); return d; }
      const phs = f => PH[f.ph || f.id] || [];
      function photos(f, z) { const g = A.el("div", "rx-photos"); phs(f).forEach(p => { const fi = A.el("figure"), i = A.el("img"), c = A.el("figcaption", "", p[1] + ". "), a = A.el("a", "src", p[2] + " · " + p[3]); i.src = D.photoBase + p[0]; i.alt = p[1]; i.loading = "lazy"; i.decoding = "async"; a.href = p[4]; a.target = "_blank"; a.rel = "noopener"; c.append(a); fi.append(i, c); g.append(fi); }); z.append(g); }
      const listeS = l => { const u = A.el("ul", "v-liste"); l.forEach(([t, src]) => { const li = A.el("li", "", t + " "); if (src) li.append(A.lienSrc(src)); u.append(li); }); return u; };
      function ddx(f, z) { const u = A.el("ul", "v-liste"); f.x.forEach(([k, t]) => { const li = A.el("li"); if (FID[k]) li.append(lien(FID[k].n, { fiche: k })); else li.append(A.el("b", "", k)); li.append(" : " + r.MARQUES.nommer(bas(t))); u.append(li); }); z.append(A.el("p", "sous", "Diagnostic différentiel"), u); }
      function traitement(f, z) { conduite(f, S).etapes.forEach(e => { z.append(A.el("p", "sous", e.t)); if (e.d) z.append(A.el("p", "mini", e.d)); const u = A.el("ul", "v-liste"); e.choix.forEach(c => { const li = A.el("li", "", c.l + (c.d ? " : " + bas(c.d) : "") + " "); if (c.s) li.append(A.lienSrc(c.s)); (c.av || []).forEach(a => { const p = A.el("span", "v-av", a[0] + " "); p.append(A.lienSrc(a[1])); li.append(p); }); u.append(li); }); z.append(u); }); const H = aide(S), o = lignesDe(f.l ? f.l(S, H) : [], f.id, S, H); Object.keys(TH).filter(k => o[k] && o[k].length).forEach(k => z.append(A.el("p", "sous", TH[k]), listeS(o[k].map(x => [x.t, x.s])))); }
      function carte(x, rang, ou) {
        const f = x.f, a = A.el("article", "carte atb rx" + (rang === "!" ? " n-ci" : " n-ok")), t = A.el("div", "tete-carte"), pris = E.dx.includes(f.id); t.append(A.el("span", "rang", rang || ""), A.el("h3", "", f.n)); a.append(t); if (ou) a.id = ou;
        if (x.pour.length) { const p = A.el("p", "rx-m"); p.append(A.el("b", "", "Pour : "), x.pour.map(bas).join(", ")); a.append(p); }
        const co = x.contre.concat(x.nonvu); if (co.length) { const p = A.el("p", "rx-m rx-c"); p.append(A.el("b", "", "Contre : "), co.map(bas).join(", ")); a.append(p); }
        const w = A.el("div", "choix petit"); w.append(A.pil(pris ? "Retenu ✓" : D.multi && E.dx.length ? "Retenir aussi" : "Retenir", pris, { retenir: f.id })); if (!pris) w.append(A.pil("Au différentiel", E.ddx.has(f.id) || !!(E.dx.length && AU.includes(f.id)), { differentiel: f.id })); a.append(w);
        if (pris && !f.sit) { const v = A.el("div", "choix petit"); v.append(A.el("span", "lbl", "Certitude" + (f.sur && f.sur(S) && !E.sur[f.id] ? " : " + f.sur(S) : ""))); [...(D.connus && D.connus(S).includes(f.id) ? [["sans", "Connu"]] : []), ["prob", "Probable"], ["poss", "Possible"], ["conf", "Diagnostic clinique"]].forEach(([k, n]) => v.append(A.pil(n, (E.sur[f.id] || (f.sur && f.sur(S) ? "" : "prob")) === k, { surete: k, de: f.id }))); a.append(v); }
        if (f.k) a.append(pli(f.id + "|k", f.k.t || "Critères", z => { if (f.k.d) z.append(A.el("p", "", f.k.d)); z.append(listeS(f.k.l.map(y => Array.isArray(y) ? y : [y]))); if (f.k.s) { const p = A.el("p", "source-l"); p.append(A.lienSrc(f.k.s)); z.append(p); } }));
        if (f.e) a.append(pli(f.id + "|e", "Ce que disent les études", z => z.append(listeS(f.e))));
        a.append(pli(f.id + "|d", "Description et diagnostic différentiel", z => { z.append(A.el("p", "", f.d)); ddx(f, z); })); const n = phs(f).length; if (n) a.append(pli(f.id + "|p", "Photos (" + n + ")", z => photos(f, z)));
        if (!pris && (f.tx || f.l)) a.append(pli(f.id + "|t", "Traitement et plan", z => traitement(f, z))); const p = A.el("p", "source-l"); p.append(A.lienSrc(f.s)); if (f.o) { const q = A.el("a", "src", "Omnipratique (abonnés)"); q.href = f.o; q.target = "_blank"; q.rel = "noopener"; p.append(" · ", q); } if (f.g2) { const q = A.el("a", "src", f.g2[0]); q.href = f.g2[1]; p.append(" · ", q); } a.append(p); return a;
      }
      const bloc = (t, d, tag) => { const s = A.el(tag ? "details" : "section", "rgr"); s.append(A.el(tag ? "summary" : "h3", "gt", t)); if (d) s.append(A.el("p", "intro-r", d)); return s; }, suivre = (s, k) => { if (ouverts.has(k)) s.open = true; s.addEventListener("toggle", ev => { if (ev.target === s) s.open ? ouverts.add(k) : ouverts.delete(k); }); };
      function liste(replie) {
        const L = [], h = y => !E.dx.includes(y.id), u = X.urg.filter(h), c = X.comp.filter(h), o = X.autres.filter(h); if (!replie && X.prets && !X.comp.length && !u.length && !X.pistes.l.length) L.push(A.el("p", "mini", D.peu || "Pas encore assez de signes pour classer."));
        let duel = null; if (X.duel.length && !replie) { duel = A.el("div", "rx-dep"); duel.append(A.el("h4", "", "Pour départager les deux premiers")); X.duel.filter(d => d.l.length).forEach(d => { const w = A.el("div", "choix petit rx-duel"); w.append(A.el("span", "lbl", d.n)); d.l.forEach(y => w.append(A.pil(y.l, false, { k: y.k, v: y.v }))); duel.append(w); }); }
        const P = X.pistes, rang = (l, t, d) => { const s = bloc(t, d); l.forEach(y => { const w = A.el("div", "choix petit rx-duel rx-piste"); w.append(lien(y.n, { fiche: y.id })); y.l.forEach(z => w.append(A.pil(z.l, false, { k: z.k, v: z.v }))); s.append(w); }); return s; };
        if (!replie && P.urg.length && !u.length) L.push(rang(P.urg, "Urgences à écarter", "Signes à chercher pour chacune."));
        if (!replie && P.l.length) L.push(rang(P.l, "Pistes à préciser", "Trop peu de signes pour classer. Cochez ce qui est présent."));
        if (u.length) { const s = bloc("À écarter d'abord"); u.forEach(x => s.append(carte(x, "!"))); L.push(s); }
        if (c.length) { const s = bloc(replie ? "Autres diagnostics compatibles" : "Les plus compatibles", "", replie && !D.multi); if (replie && !D.multi) suivre(s, "comp"); c.forEach((x, i) => { s.append(carte(x, ROM[i])); if (i === 1 && duel) s.append(duel); }); L.push(s); }
        if (o.length) { const s = bloc("Autres à considérer (" + o.length + ")", "", true); suivre(s, "autres"); o.forEach(x => s.append(carte(x, ""))); L.push(s); }
        return L;
      }
      function choix() {
        const s = A.el("section", "rgr"), l = A.el("label", "champ large-l", "Ouvrir une fiche"), e = A.el("select", "large"), o0 = A.el("option", "", (D.toutes || "Tous les diagnostics") + " (" + F.length + ")"); e.id = "rx-fiche"; o0.value = ""; e.append(o0);
        D.gr.forEach(([g, t]) => { const og = A.el("optgroup"); og.label = t; F.filter(f => f.g === g).slice().sort((a, b) => a.n.localeCompare(b.n, "fr")).forEach(f => { const o = A.el("option", "", f.n); o.value = f.id; og.append(o); }); if (og.children.length) e.append(og); });
        e.value = E.vu; e.addEventListener("change", () => { E.vu = e.value; A.refaire(); const n = document.getElementById("rx-fiche"); if (n) n.focus({ preventScroll: true }); }); l.append(e); s.append(l); if (E.vu && !E.dx.includes(E.vu)) s.append(carte(X.id[E.vu], "", "rx-vu")); return s;
      }
      return {
        vise: "", etat: E,
        lire(s) { if (D.connus) { const c = D.connus(s); E.dx = E.dx.filter(k => !E.con.includes(k) || c.includes(k)); c.forEach(k => { if (!E.con.includes(k) && !E.dx.includes(k)) { E.dx.push(k); E.sur[k] = "sans"; } }); E.con = c; } s.dxl = [...E.dx]; s.dx = E.dx[0] || ""; s.dxs = Object.assign({}, E.sur); s.ddx = new Set(E.ddx); s.ddxnon = new Set(E.non); },
        rendre(res, s, api) {
          S = s; A = api; X = res.dx; AU = res.ddx || []; if (!E.dx.length) return { avant: [...liste(false), choix()], apres: [] };
          const z = bloc(E.dx.length > 1 ? "Diagnostics retenus" : "Diagnostic retenu"); z.id = "rx-dx"; E.dx.forEach(k => { const c = carte(X.id[k], "✓"); c.classList.add("choisie"); z.append(c); });
          const q = A.el("div", "rx-moins"); q.append(A.el("h4", "", "Moins probables, dans l'impression")); const v = A.el("div", "choix petit"); AU.forEach(k => { const b = A.pil(FID[k].n, true, { differentiel: k }); b.setAttribute("aria-label", "Retirer du différentiel : " + FID[k].n); v.append(b); }); const e = A.el("select", "large"), o0 = A.el("option", "", "Ajouter un diagnostic"); e.setAttribute("aria-label", "Ajouter un diagnostic moins probable"); o0.value = ""; e.append(o0); F.filter(y => !E.dx.includes(y.id) && !AU.includes(y.id)).sort((a, b) => a.n.localeCompare(b.n, "fr")).forEach(y => { const o = A.el("option", "", y.n); o.value = y.id; e.append(o); }); e.addEventListener("change", () => { if (e.value) { E.ddx.add(e.value); E.non.delete(e.value); A.refaire(); } }); q.append(v, e); z.append(q);
          return { avant: [z], apres: [...liste(true), choix()] };
        },
        clic(d) {
          this.vise = ""; if (d.surete) { E.sur[d.de] = d.surete; return true; }
          if (d.retenir) { const k = d.retenir; E.non.clear(); if (E.dx.includes(k)) { E.dx = E.dx.filter(y => y !== k); delete E.sur[k]; } else { E.dx = D.multi ? [...E.dx, k].slice(-4) : [k]; E.ddx.delete(k); if (E.vu === k) E.vu = ""; this.vise = "rx-dx"; } return true; }
          if (d.differentiel) { const k = d.differentiel; if (E.ddx.has(k) || E.dx.length && AU.includes(k)) { E.ddx.delete(k); E.non.add(k); } else { E.ddx.add(k); E.non.delete(k); } return true; }
          if (d.fiche) { if (E.dx.includes(d.fiche)) { this.vise = "rx-dx"; return true; } E.vu = d.fiche; ouverts.add(d.fiche + "|d"); this.vise = "rx-vu"; return true; }
          return false;
        },
        vider() { E.dx = []; E.vu = ""; E.ddx.clear(); E.non.clear(); E.sur = {}; E.con = []; ouverts.clear(); }
      };
    }
    const np = {}; Object.keys(COD).forEach(k => { if (COD[k].multi) np[k] = NP[k] === "" ? "" : "=" + neg(k); });
    const C = { v2: true, rc: D.rc, nom: D.nom, types: D.types, src: Object.assign({}, SEC.SRC, D.src), groupes: G, np, utiles, rien: D.rien, lex: D.lex, ident: D.ident || ident, composer: D.composer ? (s, api) => D.composer(s, api, COD, { bas, maj }) : null, apresLecture: D.apresLecture, calc, note, attente: D.attente, extra: N ? null : panneau() };
    if (!C.composer) delete C.composer; if (!C.types) delete C.types; if (!C.apresLecture) delete C.apresLecture;
    C.tirage = (s, h) => { const x = classer(s), n = D.multi && h() < .3 ? 2 : 1; s.dxl = []; for (let i = 0; i < n; i++) { const k = h() < .5 && x.comp.length ? x.comp[Math.floor(h() * x.comp.length)].id : h() < .7 ? F[Math.floor(h() * F.length)].id : ""; if (k && !s.dxl.includes(k)) s.dxl.push(k); } s.dx = s.dxl[0] || ""; s.dxs = {}; s.ddxnon = new Set(); s.ddx = new Set(h() < .5 ? [F[Math.floor(h() * F.length)].id] : []); };
    C.F = F; C.FID = FID; C.COD = COD; C.classer = classer; C.conduite = conduite; C.D = D;
    return C;
  }
  /* « Femme de 34 ans, enceinte » */
  function ident(s) { const e = s.age != null && s.age < 18, f = s.sexe === "sf", h = s.sexe === "sh", a = s.age == null ? "" : s.age < .083 ? (j => j + " jour" + (j > 1 ? "s" : ""))(Math.round(s.age * 365.25)) : s.age < .24 ? Math.round(s.age * 52.18) + " semaines" : s.age < 2 ? Math.round(s.age * 12) + " mois" : Math.floor(s.age) + " ans"; if (!a && !f && !h) return ""; const q = e ? s.age < 2 ? "Nourrisson" : f ? "Fille" : h ? "Garçon" : "Enfant" : f ? "Femme" : h ? "Homme" : "Adulte"; return [q + (a ? " de " + a : ""), s.gross === "enc" ? "enceinte" : s.gross === "alla" ? "allaite" : ""].filter(Boolean).join(", "); }
  DIAG.ident = ident; DIAG.TH = TH; if (N) module.exports = DIAG; else r.DIAG = DIAG;
})(typeof window !== "undefined" ? window : globalThis);
