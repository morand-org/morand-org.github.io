/* Réunit des guides de visite dans une seule page (/periodique/) : chaque guide garde ses questions, son calcul et ses sources. Un guide assemblé
   devient un groupe de questions courtes et un calcul ; ses clés, ses options et ses sources reçoivent un préfixe pour ne jamais se confondre avec
   celles d'un autre. Une correction faite dans un guide se répercute donc ici. */
(function (r) {
  "use strict";
  const SEC = typeof module === "object" && module.exports ? require("./securite.js") : r.SECUR;
  const vide = c => c.t === "multi" ? new Set() : c.t === "meds" || c.t === "rx" ? [] : c.t === "nb" ? null : "";
  /* sources : une même référence, citée par plusieurs guides, n'apparaît qu'une fois */
  function registre() { const S = {}, vu = {}; let n = 0; return { S, ajoute(x) { const c = x.join("|"); if (!vu[c]) { vu[c] = "r" + ++n; S[vu[c]] = x; } return vu[c]; } }; }
  /* o : id, t (nom), type, court (champs montrés), partage(S) → valeurs communes, si(S), sansEtapes (titres), sansChoix (clés), normal, pret(S) */
  function assembler(C, o, reg) {
    const P = o.id + "_", court = new Set((o.court || "").split(" ")), type = o.type || "suivi", src = {}; Object.keys(C.src).forEach(k => { src[k] = null; });
    const rs = k => { if (k == null) return k; if (Array.isArray(k)) return k.map(rs); const [i, p] = String(k).split("#"); if (!(i in src)) return k; if (!src[i]) src[i] = reg.ajoute(C.src[i]); return src[i] + (p ? "#" + p : ""); };
    Object.keys(C.src).forEach(rs); /* toutes les sources du guide sont listées au bas de la page */
    const montre = (x, s) => (!x.types || x.types.split(" ").includes(type)) && (!x.si || !!x.si(s));
    const champs = C.groupes.filter(g => !g.types || g.types.split(" ").includes(type)).flatMap(g => g.ch.filter(c => (!c.types || c.types.split(" ").includes(type)) && c.k !== "rcx" && c.k !== "attx").map(c => [g, c]));
    /* état du guide, reconstruit dans l'ordre de ses champs : valeurs communes de la visite, puis réponses courtes */
    function etat(S) {
      const s = { type, abs: new Set(), sn: new Set(), neg: new Set() }, p = o.partage ? o.partage(S) : {}; champs.forEach(([, c]) => { s[c.k] = vide(c); if (c.t === "ta") s[c.k + "s"] = s[c.k + "d"] = null; }); C.groupes.forEach(g => g.ch.forEach(c => { if (!(c.k in s)) { s[c.k] = vide(c); if (c.t === "ta") s[c.k + "s"] = s[c.k + "d"] = null; } }));
      Object.assign(s, p.$); s.rxa = (k, cl) => (s[k] || []).filter(m => m.def && (!cl || cl.split(" ").some(x => m.def.cl.includes(x))));
      champs.forEach(([g, c]) => { if (!montre(g, s) || !montre(c, s)) return; const ok = v => c.o.some(x => x[0] === v && (!x[3] || x[3](s)));
        if (court.has(c.k)) { const v = S[P + c.k]; if (c.t === "ta") { s[c.k + "s"] = S[P + c.k + "s"]; s[c.k + "d"] = S[P + c.k + "d"]; } else if (c.t === "multi") s[c.k] = new Set([...(v || [])].map(x => x.slice(P.length)).filter(ok)); else if (v != null) s[c.k] = v; return; }
        const v = p[c.k]; if (v == null || v === "") return; if (c.t === "ta") { s[c.k + "s"] = v[0]; s[c.k + "d"] = v[1]; } else if (c.t === "multi") s[c.k] = new Set([].concat(v).filter(ok)); else if (c.t === "meds" || c.t === "rx" || c.t === "nb" || c.t === "txt") s[c.k] = v; else if (ok(v)) s[c.k] = v; });
      return s;
    }
    const cond = f => f ? S => !!f(etat(S)) : undefined;
    const ch = champs.filter(([, c]) => court.has(c.k)).map(([g, c]) => { const d = Object.assign({}, c, { k: P + c.k, lire: null, types: undefined, sec: undefined, si: g.si || c.si ? S => { const s = etat(S); return montre(g, s) && montre(c, s); } : undefined }, (o.champs || {})[c.k]);
      if (c.o) d.o = c.o.map(x => { const y = x.slice(); if (c.t === "multi") y[0] = P + x[0]; if (x[3]) y[3] = cond(x[3]); return y; }); if (c.seul) d.seul = c.seul.map(x => P + x); if (c.n === undefined && !(o.champs || {})[c.k]) d.n = c.l; return d; });
    function calc(S, api) {
      const s = etat(S), al = S.alg === "anon" ? "" : [S.algx, S.alu].filter(Boolean).join(", "); if (al && "allx" in s && !s.allx) s.allx = al; const x = al ? SEC.filtrer(C.calc(s, api) || {}, al, C.src) : C.calc(s, api) || {}, note = C.note ? C.note(s, x, api) : {}, garde = e => !(o.sansEtapes && o.sansEtapes.test(e.t)), pasChoix = new Set((o.sansChoix || "").split(" "));
      const R = { alertes: (x.alertes || []).map(a => Object.assign({}, a, { s: rs(a.s) })), resume: (x.resume || []).map(y => Object.assign({}, y, { s: rs(y.s) })), rv: [] };
      R.impact = (x.impact || []).map(m => Object.assign({}, m, { s: rs(m.s) }));
      R.etapes = (x.etapes || []).filter(e => { if (/rendez-vous/i.test(e.t)) { (e.choix || []).forEach(c => R.rv.push({ l: c.l, note: c.note, s: rs(c.s || e.s) })); return false; } return garde(e); }).map(e => Object.assign({}, e, { s: rs(e.s), choix: e.choix && e.choix.filter(c => !pasChoix.has(c.k)).map(c => Object.assign({}, c, { k: P + c.k, x: c.x && P + c.x, s: rs(c.s) })) })).filter(e => e.choix && e.choix.length || e.d).map(e => { const c = new Set((e.choix || []).flatMap(y => [].concat(y.s || []))); if (e.s && [].concat(e.s).every(y => c.has(y))) e.s = undefined; return e; });
      R.options = (x.options || []).map(g => Object.assign({}, g, { cartes: g.cartes.map(c => Object.assign({}, c, { k: P + c.k, x: P + (c.x || c.k), s: rs(c.s), m: c.m && c.m.map(m => Object.assign({}, m, { s: rs(m.s) })) })) }));
      R.brut = x; R.ecartes = (x.ecartes || []).map(e => Object.assign({}, e, { m: e.m.map(m => Object.assign({}, m, { s: rs(m.s) })) }));
      R.suivi = (x.suivi || []).map(y => Object.assign({}, y, { l: y.l.map(i => Array.isArray(i) ? [i[0], rs(i[1])] : i) })); R.note = note; R.etat = s;
      return o.apres ? o.apres(R, S, s) || R : R;
    }
    return { id: o.id, t: o.t, guide: o.guide, si: o.si, ch, calc, etat, normal: o.normal };
  }
  const A = { assembler, registre, vide }; if (typeof module === "object" && module.exports) module.exports = A; else r.ASSEMBLEUR = A;
})(typeof window !== "undefined" ? window : globalThis);
