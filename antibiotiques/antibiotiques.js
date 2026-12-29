/* Antibiotiques courants : interface. Rien n'est transmis ni conservé. */
(function () {
  "use strict";
  const X = window.ATB, R = window.ATB_RAISONS, E = window.ATB_MOTEUR, $ = id => document.getElementById(id);
  const MQ = window.MARQUES.nommer; /* nom commercial après chaque nom générique */
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = c === "src" ? x : MQ(x); return n; };
  const norm = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  let vus = false; const bouton = () => { $("voir").hidden = !raison || vus; };
  const p = E.vide(); let raison = null, choisi = null, tout = false, copieT;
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
  function pil(txt, on, data) { const b = el("button", "pil" + (on ? " on" : ""), txt); b.type = "button"; b.setAttribute("aria-pressed", on ? "true" : "false"); Object.assign(b.dataset, data); return b; }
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
    $("grp-terrain").hidden = !raison || !$("terrain").childElementCount; $("grp-medic").hidden = !raison || !$("medic").childElementCount;
    remplir("autres", Object.keys(X.AUTRES).map(k => pil(X.AUTRES[k], p.aut.has(k), { t: "aut", k })));
    remplir("recents", Object.keys(X.RECENTS).map(k => pil(X.RECENTS[k], p.r.has(k), { t: "r", k })));
    $("tout-afficher").hidden = !raison; $("tout-afficher").textContent = tout ? "Afficher seulement l'utile" : "Afficher tous les terrains et médicaments";
    $("age-note").textContent = p.age == null ? "Âge vide : doses adultes." : p.enf ? (p.kg == null ? "Enfant : inscrire le poids pour calculer les doses." : "Doses pédiatriques.") : "Doses adultes.";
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
  function noteTxt(o, gr, ev) {
    const v0 = varsDe(raison).find(x => x[0] === p.v), v = v0 && raison.id === "cystite" && p.v === "f" && p.vl ? [p.v, p.vl] : v0, cs = (raison.c || []).filter(c => p.c.has(c[0])).map(c => c[1].toLowerCase()), l = [];
    l.push(raison.n + (v ? " : " + v[1].charAt(0).toLowerCase() + v[1].slice(1) : "") + (cs.length ? " ; " + cs.join(" ; ") : "") + ".");
    const pt = [p.age == null ? "" : $("age").value + ($("age-u").value === "m" ? " mois" : " ans"), p.kg ? E.nb(p.kg) + " kg" : "", p.cl ? "clairance " + E.nb(p.cl) + " ml/min" : "", p.g ? "grossesse, " + { t1: "1er", t2: "2e", t3: "3e" }[p.g] + " trimestre" : "", p.al ? "allaitement" : ""].filter(Boolean);
    const at = [...p.t].map(k => X.TERRAIN[k]).concat([...p.md].map(k => X.MEDIC[k])); if (pt.length || at.length) l.push("Patient : " + pt.concat(at.map(x => /^[A-Z]{2}/.test(x) ? x : x.charAt(0).toLowerCase() + x.slice(1))).join(", ") + ".");
    l.push("Allergie : " + (p.pen ? "pénicilline, " + AL[p.pen].charAt(0).toLowerCase() + AL[p.pen].slice(1) : "aucune connue à la pénicilline") + (p.aut.size ? " ; " + [...p.aut].map(k => X.AUTRES[k].toLowerCase()).join(", ") : "") + ".");
    const ec = ev.ecartes.slice(0, 3).map(e => nomOpt(e.o).replace(/, (mono|macro).*/, "") + ", " + e.motifs.filter(m => m.n === "ci").map(m => m.t.charAt(0).toLowerCase() + m.t.slice(1).replace(/\.$/, "")).join(", ")).filter((t, i, l) => l.indexOf(t) === i);
    const hs = X.SRC[ev.s].hors;
    l.push("Choix : " + nomOpt(o) + " (" + groupe(gr.t) + ", " + (hs ? X.SRC[ev.s].t : "INESSS") + ")." + (ec.length ? " Écarté : " + ec.join(" ; ") + "." : ""));
    const re = ev.fin.find(f => /éévaluer|evoir|48|72|contrôle|Confirmer/.test(f)); if (re) l.push(re);
    return l.join("\n");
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
    if (choisi && !sel) choisi = null;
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
    if (b.id === "tout-afficher") { tout = !tout; rendreFormulaire(); return; }
    if (b.id === "cl-prendre") { $("clcr").value = d.cl; rendre(); return; }
    if (d.copie) return copier(b, $(d.copie));
    if (d.opt) { choisi = choisi === d.opt ? null : d.opt; const y = b.getBoundingClientRect().top; rendreResultats(); const n = [...document.querySelectorAll("[data-opt]")].find(x => x.dataset.opt === d.opt); if (n) { n.focus({ preventScroll: true }); window.scrollBy(0, n.getBoundingClientRect().top - y); } $("etat").textContent = choisi ? "Ordonnance et note prêtes." : ""; return; }
    if (d.t === "borne" || d.t === "format") { reg(d.k)[d.t === "borne" ? "b" : "f"] = +d.i; rendreResultats(); const n = [...document.querySelectorAll("[data-t]")].find(x => x.dataset.t === d.t && x.dataset.k === d.k && x.dataset.i === d.i); if (n) n.focus({ preventScroll: true }); return; }
    if (d.t === "v") p.v = d.k; else if (d.t === "g") p.g = d.k; else if (d.t === "al") p.al = !p.al; else if (d.t) bascule(p[d.t], d.k); else return;
    rendre();
  });
  $("profil").addEventListener("submit", e => e.preventDefault());
  $("profil").addEventListener("reset", () => setTimeout(() => { [p.t, p.md, p.r, p.aut, p.c].forEach(s => s.clear()); p.g = ""; p.al = false; p.pen = ""; Object.keys(reglages).forEach(k => delete reglages[k]); rendre(); }));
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
