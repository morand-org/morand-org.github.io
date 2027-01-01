/* Guide des éruptions : panneau des diagnostics (urgences, diagnostics classés avec motifs, signes qui départagent, fiches dépliables, photos). */
(function (r) {
  "use strict";
  const GR = [["urg", "Urgences"], ["med", "Médicaments et urticaire"], ["ecz", "Eczémas"], ["pap", "Psoriasis et apparentés"], ["myc", "Mycoses"], ["par", "Parasites et piqûres"], ["bac", "Infections bactériennes"], ["vir", "Infections virales"], ["vis", "Visage"], ["aut", "Autres"]];
  const usine = ({ F, FID, ET, conduite, OM }) => {
    const E = { dx: "", ddx: new Set(), non: new Set(), sur: "prob", vu: "" }, ouverts = new Set(); let S = null, A = null, X = null, AU = [];
    const bas = t => /^([A-ZÀ-Ý]{2}|Stevens|Gianotti)/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);
    const lien = (t, d) => { const b = A.el("button", "lien", t); b.type = "button"; Object.assign(b.dataset, d); return b; };
    /* section dépliable : contenu créé à l'ouverture (photos chargées seulement si demandées), restée ouverte d'un clic à l'autre */
    function pli(cle, titre, remplir) { const d = A.el("details", "rx-pli"), s = A.el("summary", "", titre); d.append(s); let plein = false; const ouvrir = () => { if (!plein) { plein = true; remplir(d); } }; if (ouverts.has(cle)) { d.open = true; ouvrir(); } d.addEventListener("toggle", () => { if (d.open) { ouverts.add(cle); ouvrir(); } else ouverts.delete(cle); }); return d; }
    function photos(f, z) { const g = A.el("div", "rx-photos"); (r.RASH_PHOTOS[f.ph || f.id] || []).forEach(p => { const fi = A.el("figure"), i = A.el("img"), c = A.el("figcaption", "", p[1] + ". "), a = A.el("a", "src", p[2] + " · " + p[3]); i.src = "/rash/photos/" + p[0]; i.alt = p[1]; i.loading = "lazy"; i.decoding = "async"; a.href = p[4]; a.target = "_blank"; a.rel = "noopener"; c.append(a); fi.append(i, c); g.append(fi); }); z.append(g); }
    function ddx(f, z) { const u = A.el("ul", "v-liste"); f.x.forEach(([k, t]) => { const li = A.el("li"); if (FID[k]) li.append(lien(FID[k].n, { fiche: k })); else li.append(A.el("b", "", k)); li.append(" : " + r.MARQUES.nommer(bas(t))); u.append(li); }); z.append(u); }
    function traitement(f, z) { conduite(f, S).etapes.forEach(e => { z.append(A.el("p", "sous", e.t)); if (e.d) z.append(A.el("p", "mini", e.d)); const u = A.el("ul", "v-liste"); e.choix.forEach(c => { const li = A.el("li", "", c.l + (c.d ? " : " + bas(c.d) : "") + " "); if (c.s) li.append(A.lienSrc(c.s)); (c.av || []).forEach(a => { const p = A.el("span", "v-av", a[0] + " "); p.append(A.lienSrc(a[1])); li.append(p); }); u.append(li); }); z.append(u); }); }
    function sources(f) { const p = A.el("p", "source-l"); p.append(A.lienSrc(f.s)); if (f.o) { const a = A.el("a", "src", "Omnipratique (abonnés)"); a.href = OM(f.o); a.target = "_blank"; a.rel = "noopener"; p.append(" · ", a); } return p; }
    function carte(x, rang, ou) {
      const f = x.f, a = A.el("article", "carte atb rx" + (rang === "!" ? " n-ci" : " n-ok")), t = A.el("div", "tete-carte"); t.append(A.el("span", "rang", rang || ""), A.el("h3", "", f.n)); a.append(t); if (ou) a.id = ou;
      if (x.pour.length) { const p = A.el("p", "rx-m"); p.append(A.el("b", "", "Pour : "), x.pour.map(bas).join(", ")); a.append(p); }
      if (x.contre.length) { const p = A.el("p", "rx-m rx-c"); p.append(A.el("b", "", "Contre : "), x.contre.map(bas).join(", ")); a.append(p); }
      const w = A.el("div", "choix petit"); w.append(A.pil(E.dx === f.id ? "Retenu ✓" : "Retenir", E.dx === f.id, { retenir: f.id }), A.pil("Au différentiel", E.ddx.has(f.id) || !!(E.dx && AU.includes(f.id)), { differentiel: f.id })); a.append(w);
      if (ET[f.id]) a.append(pli(f.id + "|e", "Ce que disent les études", z => { const u = A.el("ul", "v-liste"); ET[f.id].forEach(([t, src]) => { const li = A.el("li", "", t + " "); li.append(A.lienSrc(src)); u.append(li); }); z.append(u); }));
      const n = (r.RASH_PHOTOS[f.ph || f.id] || []).length;
      a.append(pli(f.id + "|d", "Description et diagnostic différentiel", z => { z.append(A.el("p", "", f.d)); ddx(f, z); }));
      if (n) a.append(pli(f.id + "|p", "Photos (" + n + ")", z => photos(f, z)));
      a.append(pli(f.id + "|t", "Traitement", z => traitement(f, z)), sources(f)); return a;
    }
    const bloc = (t, d, tag) => { const s = A.el(tag ? "details" : "section", "rgr"); s.append(A.el(tag ? "summary" : "h3", "gt", t)); if (d) s.append(A.el("p", "intro-r", d)); return s; }, ROM = ["I.", "II.", "III.", "IV.", "V.", "VI.", "VII.", "VIII."];
    function liste(replie) {
      const L = []; if (!replie && X.prets && !X.comp.length) L.push(A.el("p", "mini", "Pas encore assez de signes pour classer : précisez le type de lésion, la surface et l'endroit."));
      const u = X.urg.filter(x => x.id !== E.dx), c = X.comp.filter(x => x.id !== E.dx), o = X.autres.filter(x => x.id !== E.dx);
      let duel = null; if (X.duel.length && !replie) { duel = A.el("div", "rx-dep"); duel.append(A.el("h4", "", "Pour départager les deux premiers")); X.duel.filter(d => d.l.length).forEach(d => { const w = A.el("div", "choix petit rx-duel"); w.append(A.el("span", "lbl", d.n)); d.l.forEach(y => w.append(A.pil(y.l, false, { k: y.k, v: y.v }))); duel.append(w); }); }
      if (u.length) { const s = bloc("À écarter d'abord"); u.forEach(x => s.append(carte(x, "!"))); L.push(s); }
      if (c.length) { const s = bloc(replie ? "Autres diagnostics compatibles" : "Les plus compatibles", "", replie); if (replie && ouverts.has("comp")) s.open = true; if (replie) s.addEventListener("toggle", ev => { if (ev.target === s) s.open ? ouverts.add("comp") : ouverts.delete("comp"); }); c.forEach((x, i) => { s.append(carte(x, ROM[i])); if (i === 1 && duel) s.append(duel); }); L.push(s); }
      if (o.length) { const s = bloc("Autres à considérer (" + o.length + ")", "", true); if (ouverts.has("autres")) s.open = true; s.addEventListener("toggle", ev => { if (ev.target === s) s.open ? ouverts.add("autres") : ouverts.delete("autres"); }); o.forEach(x => s.append(carte(x, ""))); L.push(s); }
      return L;
    }
    function choix() {
      const s = A.el("section", "rgr"), l = A.el("label", "champ large-l", "Ouvrir une fiche"), e = A.el("select", "large"), o0 = A.el("option", "", "Toutes les éruptions (" + F.length + ")"); e.id = "rx-fiche"; o0.value = ""; e.append(o0);
      GR.forEach(([g, t]) => { const og = A.el("optgroup"); og.label = t; F.filter(f => f.g === g).slice().sort((a, b) => a.n.localeCompare(b.n, "fr")).forEach(f => { const o = A.el("option", "", f.n); o.value = f.id; og.append(o); }); e.append(og); });
      e.value = E.vu; e.addEventListener("change", () => { E.vu = e.value; A.refaire(); const n = document.getElementById("rx-fiche"); if (n) n.focus({ preventScroll: true }); }); l.append(e); s.append(l);
      if (E.vu && E.vu !== E.dx) s.append(carte(X.tous.find(x => x.id === E.vu), "", "rx-vu")); return s;
    }
    E.api = {
      vise: "",
      lire(s) { s.dx = E.dx; s.dxs = E.sur; s.ddx = new Set(E.ddx); s.ddxnon = new Set(E.non); },
      rendre(res, s, api) {
        S = s; A = api; X = res.dx; AU = res.ddx || []; const f = FID[E.dx];
        if (!f) return { avant: [...liste(false), choix()], apres: [] };
        const x = X.tous.find(y => y.id === E.dx), z = bloc("Diagnostic retenu"), c = carte(x, "✓"); c.classList.add("choisie"); c.id = "rx-dx"; c.querySelector(".choix").replaceChildren(A.pil("Retenu ✓", true, { retenir: f.id })); [...c.querySelectorAll(".rx-pli")].filter(d => d.querySelector("summary").textContent === "Traitement").forEach(d => d.remove()); z.append(c);
        const w = A.el("div", "choix petit"); w.append(A.el("span", "lbl", "Certitude")); [["prob", "Probable"], ["poss", "Possible"], ["conf", "Diagnostic clinique"]].forEach(([k, t]) => w.append(A.pil(t, E.sur === k, { surete: k }))); c.querySelector(".choix").after(w);
        const q = A.el("div", "rx-moins"); q.append(A.el("h4", "", "Moins probables, dans l'impression")); const v = A.el("div", "choix petit"); AU.forEach(k => { const b = A.pil(FID[k].n, true, { differentiel: k }); b.setAttribute("aria-label", "Retirer du différentiel : " + FID[k].n); v.append(b); }); const e = A.el("select", "large"), o0 = A.el("option", "", "Ajouter un diagnostic"); e.setAttribute("aria-label", "Ajouter un diagnostic moins probable"); o0.value = ""; e.append(o0); F.filter(y => y.id !== E.dx && !AU.includes(y.id)).sort((a, b) => a.n.localeCompare(b.n, "fr")).forEach(y => { const o = A.el("option", "", y.n); o.value = y.id; e.append(o); }); e.addEventListener("change", () => { if (e.value) { E.ddx.add(e.value); E.non.delete(e.value); A.refaire(); } }); q.append(v, e); z.append(q);
        return { avant: [z], apres: [...liste(true), choix()] };
      },
      clic(d) {
        this.vise = "";
        if (d.surete) { E.sur = d.surete; return true; }
        if (d.retenir) { E.non.clear(); E.sur = "prob"; if (E.dx === d.retenir) E.dx = ""; else { E.dx = d.retenir; E.ddx.delete(d.retenir); if (E.vu === d.retenir) E.vu = ""; this.vise = "rx-dx"; } return true; }
        if (d.differentiel) { const k = d.differentiel; if (E.ddx.has(k) || E.dx && AU.includes(k)) { E.ddx.delete(k); E.non.add(k); } else { E.ddx.add(k); E.non.delete(k); } return true; }
        if (d.fiche) { if (d.fiche === E.dx) { this.vise = "rx-dx"; return true; } E.vu = d.fiche; ouverts.add(d.fiche + "|d"); this.vise = "rx-vu"; return true; }
        return false;
      },
      vider() { E.dx = ""; E.vu = ""; E.ddx.clear(); E.non.clear(); E.sur = "prob"; ouverts.clear(); }
    };
    return E.api;
  };
  if (typeof module === "object" && module.exports) module.exports = usine; else r.RASHDX = usine;
})(typeof window !== "undefined" ? window : globalThis);
