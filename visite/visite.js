/* Moteur commun des guides de visite (HTA, diabète, ITSS, ménopause, MPOC, asthme, ostéoporose). Chaque guide fournit ses questions, son calcul et sa
   note : VISITE({ nom, src, types, groupes, calc, note }). Avec v2 : note collée, médicaments actuels, négatifs par section, plan ligne par ligne et note en
   sections (identification, raison, attentes, médication, ATCD, allergies, HMA, examen, bilans, impression, plan). Voir outils/visite/README.md. */
(function () {
  "use strict";
  window.VISITE = function (G) {
    const MQ = window.MARQUES ? window.MARQUES.nommer : x => x; /* nom commercial après chaque nom générique */
    const $ = id => document.getElementById(id), el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = c === "src" ? x : MQ(x); return n; };
    const M2 = G.v2 && window.MEDIC, LX = G.v2 && window.LECTURE;
    if (G.v2) { G.groupes[0].ch.unshift({ k: "rcx", t: "txt", l: "Raison de consultation", sec: "RC", n: "", ex: G.rc }, { k: "attx", t: "txt", l: "Attentes du patient", sec: "ATT", n: "" }); const a = G.groupes.find(g => g.sec === "ATCD"); if (a && !G.groupes.some(g => g.sec === "HDV" || g.ch.some(c => c.sec === "HDV"))) a.ch.push({ k: "hdvx", t: "txt", l: "Habitudes de vie", sec: "HDV", n: "", ex: "Tabac, alcool, drogues, travail, activité" }); }
    const nie = new Set(), negatif = new Set(), lus = new Map(), ote = new Set(), mod = new Map(), perso = []; let edite = "", serie = 0, lecture = null, mots = true; /* v2 ; mots : garder les phrases de la note collée */
    const V = { type: G.types ? G.types[0][0] : "" }, plan = new Map(); let copieT, vus = false, touche = false, res = null, S = null;
    const CH = {}; G.groupes.forEach(g => g.ch.forEach(c => { CH[c.k] = c; c.g = g; V[c.k] = vide(c); }));
    function vide(c) { return c.t === "multi" ? new Set() : c.t === "meds" || c.t === "rx" ? [] : ""; }
    const nombre = v => { const x = parseFloat(String(v).replace(/\s/g, "").replace(/[\u2212\u2013]/g, "-").replace(",", ".")); return isFinite(x) ? x : undefined; }; /* champ vide : undefined, jamais null (null < 60 est vrai en JavaScript) */
    /* âge : « 12 jours », « 5 semaines », « 4 mois », « 1 an 3 mois » ou un nombre d'années */
    const duree = v => { let n = 0, vu = false; String(v || "").toLowerCase().replace(/(\d+(?:[.,]\d+)?)\s*(jours?|j|semaines?|sem|s|mois|m|ans?|a)(?![a-z])/g, (z, x, u) => { vu = true; n += +x.replace(",", ".") / (u[0] === "j" ? 365.25 : u[0] === "s" ? 52.18 : u[0] === "m" ? 12 : 1); }); return vu ? n : nombre(v); };
    const romain = n => ["", "X", "XX", "XXX"][Math.floor(n / 10)] + ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"][n % 10];
    const nb = (x, d) => (d == null ? String(Math.round(x * 100) / 100) : x.toFixed(d)).replace(".", ",");

    /* ---------------------------------------------- valeurs utiles : un champ caché ne compte pas */
    function lire() {
      const s = { type: V.type, alu: lecture && lecture.texte.ALL ? lecture.texte.ALL.join(", ") : "" }; /* alu : allergies de la note collée, lues par le filet de sécurité */ Object.values(CH).forEach(c => { s[c.k] = c.t === "nb" ? undefined : vide(c); if (c.t === "ta") { s[c.k + "s"] = undefined; s[c.k + "d"] = undefined; } });
      G.groupes.forEach(g => { if (!montre(g, s)) return; g.ch.forEach(c => { if (!montre(c, s)) return; const v = V[c.k];
        if (c.t === "nb") { s[c.k] = c.k === "age" ? duree(v) : nombre(v); if (c.u && c.u[0] === "/" && s[c.k] > +c.u.slice(1)) s[c.k] = undefined; } /* score au-delà du maximum : ignoré */ else if (c.t === "ta") { s[c.k + "s"] = nombre(V[c.k + "s"] || ""); s[c.k + "d"] = nombre(V[c.k + "d"] || ""); }
        else if (c.t === "multi") s[c.k] = new Set([...v].filter(k => c.o.some(o => o[0] === k && (!o[3] || o[3](s)))));
        else if (c.t === "meds") s[c.k] = v.filter(m => m.v).map(m => Object.assign({}, m, { def: c.liste.find(x => x.v === m.v) }));
        else if (c.t === "rx") s[c.k] = v.map(m => Object.assign({}, m, { def: M2.P[m.id] }));
        else if (c.t === "txt") s[c.k] = v.trim(); else s[c.k] = c.o.some(o => o[0] === v && (!o[3] || o[3](s))) ? v : ""; }); });
      if (G.v2) { s.abs = new Set(); s.sn = new Set(); s.neg = new Set(negatif); G.groupes.forEach(g => { if (negatif.has(g.id) && montre(g, s)) g.ch.forEach(c => { if (!c.siNeg || !montre(c, s) || c.negSi && !c.negSi(s) || (c.t === "multi" ? s[c.k].size : s[c.k])) return; if (c.t === "multi") s[c.k].add(c.siNeg); else s[c.k] = c.siNeg; s.sn.add(c.k); }); });
        G.groupes.forEach(g => { if (!montre(g, s)) return; g.ch.forEach(c => { if (c.t !== "multi" || !montre(c, s)) return; c.o.forEach(o => { const seul = (c.seul || []).includes(o[0]); if (seul || s[c.k].has(o[0]) || o[3] && !o[3](s)) return; if (nie.has(o[0]) || negatif.has(g.id) && !c.sansneg) s.abs.add(o[0]); }); }); });
        s.rxa = (k, cl) => (s[k] || []).filter(m => m.def && (!cl || cl.split(" ").some(x => m.def.cl.includes(x)))); }
      if (G.extra) G.extra.lire(s); return s;
    }
    const montre = (x, s) => (!x.types || x.types.split(" ").includes(s.type)) && (!x.si || !!x.si(s));

    /* ---------------------------------------------- formulaire */
    const pil = (txt, on, d) => { const b = el("button", "pil" + (on ? " on" : ""), txt); b.type = "button"; b.setAttribute("aria-pressed", on ? "true" : "false"); Object.assign(b.dataset, d); return b; };
    function champ(c) {
      const d = el("div", "v-ch v-" + c.t); d.dataset.ch = c.k;
      if (c.t === "nb") { const l = el("label", "champ"), lt = el("span", "", c.l), i = el("input"); if (c.u) lt.append(" ", el("span", "u", "(" + c.u + ")")); l.append(lt); i.id = "f-" + c.k; const bb = c.k === "age" && c.b && c.b[0] === 0; /* bébé : on peut écrire « 4 mois » */ i.inputMode = c.neg || bb ? "text" : "decimal"; i.maxLength = bb ? 14 : 6; if (c.ex) i.placeholder = c.ex; i.dataset.n = c.k; l.append(i); d.append(l); }
      else if (c.t === "ta") { const l = el("div", "champ", c.l), z = el("span", "duo"); [[c.k + "s", "systolique"], [c.k + "d", "diastolique"]].forEach(([k, a], n) => { if (n) z.append(el("span", "barre", "/")); const i = el("input"); i.id = "f-" + k; i.inputMode = "numeric"; i.maxLength = 3; i.dataset.n = k; i.setAttribute("aria-label", c.l + ", " + a); z.append(i); }); l.append(z); d.append(l); }
      else if (c.t === "txt") { const l = el("label", "champ large-l", c.l), i = el("input"); i.id = "f-" + c.k; i.maxLength = 300; i.dataset.n = c.k; if (c.ex) i.placeholder = c.ex; l.append(i); d.append(l); }
      else if (c.t === "rx") { d.setAttribute("role", "group"); d.setAttribute("aria-label", c.l); d.append(el("p", "sous", c.l)); if (c.cib) { const z = el("div", "choix petit v-cib"); c.cib.forEach(x => z.append(pil(x[1], false, { rxc: c.k, cl: x[0] }))); d.append(z, el("div", "choix petit v-cibl")); } const l = el("label", "champ large-l", c.cherche || "Chercher un médicament"), i = el("input"); i.type = "search"; i.id = "f-" + c.k; i.dataset.rxq = c.k; i.placeholder = "Nom générique ou commercial"; i.maxLength = 40; l.append(i); d.append(l, el("div", "choix petit v-rxr"), el("div", "v-lignes")); }
      else if (c.t === "meds") { d.append(el("div", "v-lignes")); const b = el("button", "lien", c.plus || "Ajouter un médicament"); b.type = "button"; b.dataset.ajout = c.k; d.append(b); if (c.l) { d.prepend(el("p", "sous", c.l)); d.setAttribute("role", "group"); d.setAttribute("aria-label", c.l); } }
      else { const id = "l-" + c.k; if (c.l) { const p = el("p", c.t === "q" ? "v-ql" : "sous", c.l); p.id = id; d.append(p); } const z = el("div", "choix"); z.setAttribute("role", "group"); if (c.l) z.setAttribute("aria-labelledby", id); else z.setAttribute("aria-label", c.a || c.g.t); d.append(z); }
      if (c.i) d.append(el("p", "mini", c.i));
      return d;
    }
    function batir() {
      const z = $("groupes"); let n = 0;
      if (G.types) { const c = $("type"); G.types.forEach(t => c.append(pil(t[1], false, { type: t[0] }))); }
      G.groupes.forEach(g => {
        const f = el("fieldset", "grp"), l = el("legend"); f.dataset.g = g.id; l.append(el("span", "no", romain(++n) + "."), el("span", "t", g.t)); f.append(l);
        if (g.normal) { const p = el("p", "v-normal"), b = el("button", "lien", g.normal === true ? "Tout normal" : g.normal); b.type = "button"; b.dataset.normal = g.id; p.append(b, el("span", "mini", "Remplit les questions sans réponse.")); f.append(p); }
        if (g.i) f.append(el("p", "mini", g.i));
        let nbz = null; g.ch.forEach(c => { const d = champ(c); if (c.t === "nb" || c.t === "ta") { if (!nbz) { nbz = el("div", "champs"); f.append(nbz); } nbz.append(d); } else { nbz = null; f.append(d); } });
        if (G.v2 && g.neg) { const w = el("div", "v-reste"); w.append(pil("Le reste est négatif", false, { reste: g.id })); f.append(w); }
        z.append(f);
      });
      if (LX) { const d = el("details", "v-coller"), l = el("label", "cache", "Note à lire"), t = el("textarea"), b = el("button", "copier", "Lire la note"), w = el("div"); w.id = "lu"; w.setAttribute("aria-live", "polite"); d.append(el("summary", "", "Coller ma note")); t.id = "colle"; t.rows = 6; t.spellcheck = false; t.placeholder = "Collez toute la note : elle est lue ici, dans votre navigateur, sans IA ni envoi."; l.htmlFor = "colle"; b.type = "button"; b.id = "lire-note"; d.append(l, t, b, w); $("type").before(d); t.addEventListener("paste", () => setTimeout(lireNote)); }
    }
    /* ---------------------------------------------- note collée (v2) : remplit ce qui est vide, garde les réponses déjà données */
    function defaire() { lus.forEach((x, k) => { const c = CH[x.k]; if (!c) return; if (c.t === "multi") V[c.k].delete(k); else if (c.t === "rx" || c.t === "meds") { V[c.k] = V[c.k].filter(m => !m.lu); lignes(c); } else if (c.t === "ta") { V[c.k + "s"] = V[c.k + "d"] = ""; ["s", "d"].forEach(y => $("f-" + c.k + y).value = ""); } else { V[c.k] = ""; if (c.t === "nb" || c.t === "txt") $("f-" + c.k).value = ""; } }); lus.clear(); nie.clear(); lecture = null; }
    const deListe = (c, id, m) => { if (m && c.trouve) return c.trouve(m); const n = M2.net(M2.P[id].n); return c.liste.find(x => x.med === id) || c.liste.find(x => M2.net(x.l).split(/ \(/)[0] === n) || c.liste.find(x => M2.net(x.l).startsWith(n + " ")); };
    function lireNote() {
      const texte = $("colle").value; defaire(); if (!texte.trim()) { peindreLu(); return rendre(); } const o = lecture = LX.lire(texte, G);
      if (o.type && G.types) V.type = o.type; [["rcx", "RC"], ["attx", "ATT"]].forEach(([k, t]) => { if (o.texte[t] && !V[k]) { V[k] = o.texte[t].map((x, i) => i && /^[A-ZÀ-Ý][a-zà-ÿ]/.test(x) ? x.charAt(0).toLowerCase() + x.slice(1) : x).join(" ; ").slice(0, 300); $("f-" + k).value = V[k]; lus.set(k, { k, ex: V[k] }); } });
      Object.values(CH).forEach(c => { const v = o.v[c.k]; if ([c, c.g].some(x => x.types && !x.types.split(" ").includes(V.type))) return;
        if (c.t === "multi") { if (v) v.forEach(x => { if (!V[c.k].has(x)) { V[c.k].add(x); lus.set(x, { k: c.k, ex: o.ex[x] }); } }); }
        else if (c.t === "ta") { if (o.v[c.k + "s"] && !V[c.k + "s"]) { ["s", "d"].forEach(y => { V[c.k + y] = o.v[c.k + y]; $("f-" + c.k + y).value = o.v[c.k + y]; }); lus.set(c.k, { k: c.k, ex: o.ex[c.k] }); } }
        else if (c.t === "rx") { o.meds.filter(m => !!m.fini === !!c.passe && !(c.sauf && montre(CH[c.sauf], Object.assign({}, S, { type: V.type })) && deListe(CH[c.sauf], m.id, m)) && (!c.garde || M2.P[m.id].cl.some(x => c.garde.split(" ").includes(x))) && !V[c.k].some(x => x.id === m.id)).forEach(m => { V[c.k].push({ id: m.id, dose: m.dose, dep: !c.passe && m.j != null ? (c.depJ || (j => j < 14 ? "d1" : j <= 28 ? "d2" : j <= 56 ? "d3" : "d4"))(m.j) : "", rep: m.rep && (c.reps || REPS).some(x => x[0] === m.rep) && (c.passe || c.trait === "*" || (c.trait || "").split(" ").some(x => M2.P[m.id].cl.includes(x))) ? m.rep : c.passe && c.repd || "", lu: true }); lus.set(c.k + "|" + m.id, { k: c.k, ex: m.ex, med: m.id }); }); lignes(c); }
        else if (c.t === "meds") { if (!V[c.k].some(m => m.v)) { const l = o.meds.filter(m => !m.fini).map(m => { const d = deListe(c, m.id, m); if (!d) return null; if (d.def) return { v: d.def.v, d: d.d || "", lu: true, ex: m.ex, id: m.id }; const q = m.n == null || !d.d ? "" : (q0 => q0.length > 1 && m.fq ? q0.filter(x => x.toUpperCase().includes(m.fq)) : q0)(d.d.filter(x => parseFloat(x.replace(",", ".")) === m.n)); return { v: d.v, d: q.length === 1 ? q[0] : "", lu: true, ex: m.ex, id: m.id }; }).filter(Boolean); if (l.length) { V[c.k] = l; l.forEach(m => lus.set(c.k + "|" + m.id, { k: c.k, ex: m.ex, med: m.id })); lignes(c); } } }
        else if (v != null && !V[c.k]) { V[c.k] = v; if (c.t === "nb" || c.t === "txt") $("f-" + c.k).value = v; lus.set(c.k, { k: c.k, ex: o.ex[c.k] }); } });
      o.abs.forEach(x => nie.add(x)); o.conf.forEach(x => { V[x.k].delete(x.v); }); touche = false; peindreLu(); rendre(); $("etat").textContent = lus.size + nie.size + " éléments reconnus dans la note.";
    }
    /* nom du médicament lu, avec la marque écrite dans la note */
    const nomLu = x => { const d = M2.P[x.med], l = lecture && lecture.meds.find(m => m.id === x.med), k = l && l.mot && d.m && d.m.find(y => M2.net(y) === M2.net(l.mot)); return k ? d.n.charAt(0).toUpperCase() + d.n.slice(1) + " (" + k + ")" : M2.nom(d); };
    const libelle = k => { for (const c of Object.values(CH)) { const o = (c.o || []).find(x => x[0] === k); if (o && c.t === "multi") return o[1]; } return ""; };
    function peindreLu() {
      const z = $("lu"); if (!z) return; z.replaceChildren(); if (!lecture) return; const n = lus.size + nie.size;
      if (lecture.conf.length) { const w = el("div", "v-conf"); w.append(el("p", "sous", "À trancher")); lecture.conf.forEach((x, i) => { const d = el("div", "v-confl"); d.append(el("p", "", x.l + " : « " + x.pos + " » et « " + x.neg + " »")); const c = el("div", "choix petit"); c.append(pil("Présent", false, { conf: i, r: "1" }), pil("Absent", false, { conf: i, r: "0" })); d.append(c); w.append(d); }); z.append(w); }
      if (!n) { z.append(el("p", "mini", "Rien n'a été reconnu pour ce guide.")); return; }
      const d = el("details", "v-lus"), u = el("ul"); d.append(el("summary", "", n + (n > 1 ? " éléments reconnus" : " élément reconnu"))); const g = el("div", "choix petit"); g.append(pil("Garder mes phrases dans la note", mots, { mots: "1" })); z.append(g);
      const li = (t, ex, k) => { const x = el("li"), b = el("button", "lien", "Retirer"); b.type = "button"; b.dataset.oublie = k; b.setAttribute("aria-label", "Retirer : " + t); x.append(el("b", "", t)); if (ex) { const q = el("span", "mini"); q.textContent = "« " + ex + " »"; x.append(q); } x.append(b); u.append(x); };
      lus.forEach((x, k) => { const c = CH[x.k]; li(x.med ? nomLu(x) : c.t === "multi" ? libelle(k) : c.t === "ta" ? c.l + " : " + V[c.k + "s"] + "/" + V[c.k + "d"] : c.l + " : " + (c.o ? (c.o.find(o => o[0] === V[c.k]) || ["", ""])[1] : V[c.k]), x.ex, k); }); nie.forEach(k => li("Absent : " + bas(libelle(k)), lecture.ex[k], "!" + k)); d.append(u); z.append(d);
    }
    function lignesRx(c) {
      const z = document.querySelector('[data-ch="' + c.k + '"] .v-lignes'); z.replaceChildren();
      V[c.k].forEach((m, i) => { const def = M2.P[m.id], r = el("div", "v-ligne v-lrx"), t = el("span", "v-nom", M2.nom(def)); r.append(t); const suivi = c.trait === "*" || (c.trait || "").split(" ").some(x => def.cl.includes(x)), sel = (p, l, os) => { const b = el("select", "large"); b.setAttribute("aria-label", l + ", " + def.n); [["", l]].concat(os).forEach(x => { const o = el("option", "", x[1]); o.value = x[0]; b.append(o); }); b.value = m[p] || ""; Object.assign(b.dataset, { rxf: c.k, i, p }); r.append(b); };
        if (!c.sansdose) { const d = el("input"); d.type = "text"; d.maxLength = 40; d.placeholder = "Dose"; d.value = m.dose || ""; d.setAttribute("aria-label", "Dose, " + def.n); Object.assign(d.dataset, { rxf: c.k, i, p: "dose" }); r.append(d); }
        if (suivi) { sel("dep", c.depl || "Depuis", c.deps || DEPS); if (!c.reps || c.reps.length) sel("rep", "Réponse", c.reps || REPS); }
        const x = el("button", "lien v-x", "Retirer"); x.type = "button"; x.dataset.rxx = c.k; x.dataset.i = i; x.setAttribute("aria-label", "Retirer " + def.n); r.append(x); z.append(r); });
    }
    const DEPS = [["d1", "moins de 2 semaines"], ["d2", "2 à 4 semaines"], ["d3", "4 à 8 semaines"], ["d4", "plus de 8 semaines"]], REPS = [["bon", "bonne réponse"], ["par", "réponse partielle"], ["nul", "aucun effet"], ["eff", "effets indésirables"]];
    function lignes(c) {
      if (c.t === "rx") return lignesRx(c);
      const z = document.querySelector('[data-ch="' + c.k + '"] .v-lignes'); z.replaceChildren();
      V[c.k].forEach((m, i) => {
        const r = el("div", "v-ligne"), a = el("select", "large"), v = el("option", "", "Choisir"); a.setAttribute("aria-label", (c.nomL || "Médicament") + " " + (i + 1)); a.dataset.med = c.k; a.dataset.i = i; v.value = ""; a.append(v);
        const gs = [...new Set(c.liste.map(x => x.g))]; gs.forEach(g => { const og = g ? el("optgroup") : a; if (g) { og.label = g; a.append(og); } c.liste.filter(x => x.g === g).forEach(x => { const o = el("option", "", x.l); o.value = x.v; og.append(o); }); }); a.value = m.v; r.append(a);
        const def = c.liste.find(x => x.v === m.v);
        if (def && def.d && def.d.length) { const b = el("select", "large"), o0 = el("option", "", "Dose"); b.setAttribute("aria-label", "Dose de " + def.l); o0.value = ""; b.append(o0); def.d.forEach(x => { const o = el("option", "", x); o.value = x; b.append(o); }); b.value = m.d || ""; b.dataset.dose = c.k; b.dataset.i = i; r.append(b); }
        if (c.motifs) { const b = el("select", "large"); b.setAttribute("aria-label", "Résultat de l'essai " + (i + 1)); [["", "Résultat"]].concat(c.motifs).forEach(x => { const o = el("option", "", x[1]); o.value = x[0]; b.append(o); }); b.value = m.r || ""; b.dataset.motif = c.k; b.dataset.i = i; r.append(b); }
        const x = el("button", "lien v-x", "Retirer"); x.type = "button"; x.dataset.retire = c.k; x.dataset.i = i; r.append(x); z.append(r);
      });
    }
    function peindre() {
      S = lire(); document.querySelectorAll("#type .pil").forEach(b => { const on = b.dataset.type === V.type; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      let n = 0;
      G.groupes.forEach(g => { const f = document.querySelector('[data-g="' + g.id + '"]'), on = montre(g, S) && g.ch.some(c => montre(c, S)); f.hidden = !on; if (on) f.querySelector(".no").textContent = romain(++n) + ".";
        g.ch.forEach(c => { const d = f.querySelector('[data-ch="' + c.k + '"]'); d.hidden = !montre(c, S); if (!["multi", "pil", "q"].includes(c.t)) return;
          const z = d.querySelector(".choix"), os = c.o.filter(o => !o[3] || o[3](S)), v = V[c.k], a = document.activeElement, foc = a && z.contains(a) ? a.dataset.v : null;
          z.replaceChildren(...os.map(o => { const b = pil(o[1], c.t === "multi" ? v.has(o[0]) : v === o[0], { k: c.k, v: o[0] }); if (G.v2) { const l = lus.get(c.t === "multi" ? o[0] : c.k); if (l && b.classList.contains("on")) { b.classList.add("lu"); b.title = l.ex; } if (S.abs.has(o[0])) { b.classList.add("abs"); b.setAttribute("aria-description", "absent"); } } return b; })); if (foc != null) { const b = [...z.children].find(b => b.dataset.v === foc); if (b) b.focus({ preventScroll: true }); } }); });
      if (G.v2) document.querySelectorAll("[data-reste]").forEach(b => { const on = negatif.has(b.dataset.reste); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    }

    /* ---------------------------------------------- résultats */
    function lienSrc(k) { const w = el("span", "v-src"); (Array.isArray(k) ? k : [k]).filter(Boolean).forEach((x, i) => { const [id, page] = String(x).split("#"), s = G.src[id]; if (!s) return; if (i) w.append(" · "); const t = i && page && [].concat(k).findIndex(y => String(y).split("#")[0] === id) < i ? "p. " + page : s[0] + (s[1] ? " (" + s[1] + ")" : ""), a = el(s[2] ? "a" : "span", "src", t); if (s[2]) { a.href = s[2] + (page ? "#page=" + page : ""); a.target = "_blank"; a.rel = "noopener"; } w.append(a); }); return w; }
    function motifs(l) { const u = el("ul", "motifs"); l.forEach(m => { const li = el("li", "m-" + m.n, m.t + " "); if (m.s) li.append(lienSrc(m.s)); u.append(li); }); return u; }
    function boutonPlan(k, txt, note, data) { const b = pil(txt, plan.has(k), Object.assign({ plan: k }, data)); b.dataset.note = note; return b; }
    const cles = new Set(), depl = new Map();
    function rendre() {
      peindre(); const z = $("sortie"); z.replaceChildren(); cles.clear();
      const r = res = G.calc(S, { nb }) || {}, alertes = (z, l) => (l || []).forEach(a => { const p = el("p", "ban b-" + a.n, a.t + " "); if (a.s) p.append(lienSrc(a.s)); z.append(p); });
      alertes(z, r.alertes);
      /* plusieurs problèmes dans une même visite : une section dépliable chacun */
      (r.problemes || []).forEach(p => { const d = el("details", "v-prob"), u = el("summary"), w = el("div", "v-pc"); d.dataset.prob = p.id; d.open = depl.has(p.id) ? depl.get(p.id) : !!p.ouvert; u.append(el("span", "v-pn", p.t), el("span", "v-pe" + (p.niv ? " n-" + p.niv : ""), p.etat || "")); alertes(w, p.r.alertes); corps(w, p.r); if (p.bas) w.append(p.bas({ el, pil, lienSrc })); d.append(u, w); z.append(d); });
      const extra = G.extra ? G.extra.rendre(r, S, { el, lienSrc, pil, refaire: rendre, plan: (k, t, note) => { cles.add(k); return boutonPlan(k, t, note); }, pris: k => plan.has(k) }) : null; if (extra) z.append(...extra.avant); /* panneau propre à un guide (éruptions) */
      corps(z, r);
      if (extra) z.append(...extra.apres);
      [...plan.keys()].forEach(k => { if (!cles.has(k)) plan.delete(k); });
      if (G.v2) { const e = editeur(r); if (e) { const ap = G.extra && extra.apres[0]; if (ap && ap.parentNode === z) z.insertBefore(e, ap); else z.append(e); } }
      if (!z.childElementCount) z.append(el("p", "neutre", G.attente || "Les conduites s'affichent à mesure que la visite se remplit."));
      ecrireNote(r);
      const u = (r.alertes || []).filter(a => a.n === "stop" || a.n === "att").length, e = (r.etapes || []).reduce((n, x) => n + (x.choix || []).length, 0) + (r.options || []).reduce((n, g) => n + g.cartes.length, 0);
      $("compte").textContent = r.compte ? r.compte : u ? u + (u > 1 ? " alertes" : " alerte") : e ? e + (e > 1 ? " conduites offertes" : " conduite offerte") : "Note de la visite"; const a0 = (r.alertes || [])[0]; $("voir-top").textContent = r.top != null ? r.top : a0 ? a0.t : (r.resume || [])[0] ? (r.resume[0].v || r.resume[0].t) : ""; bouton();
    }
    function corps(z, r) {
      if (r.impact && r.impact.length) { const s = el("section", "rgr v-imp"); s.append(el("h3", "gt", "Médicaments et essais")); const u = el("ul", "motifs"); r.impact.forEach(m => { const li = el("li", "m-" + m.n); li.append(el("b", "", m.t + " : "), MQ(m.d) + " "); if (m.s) li.append(lienSrc(m.s)); u.append(li); }); s.append(u); z.append(s); }
      const bloc = (t, rep) => { const s = el(rep ? "details" : "section", "rgr"); s.append(el(rep ? "summary" : "h3", "gt", t)); z.append(s); return s; };
      (r.resume || []).forEach(x => { const s = bloc(x.t); if (x.v) s.append(el("p", "v-grand", x.v)); if (x.d) s.append(el("p", "intro-r", x.d)); if (x.l) { const u = el("ul", "v-liste"); x.l.forEach(t => u.append(el("li", "", t))); s.append(u); } if (x.s) { const p = el("p", "source-l"); p.append(lienSrc(x.s)); s.append(p); } });
      const etapes = l => l.filter(e => e.choix && e.choix.length || e.d).forEach(e => { const s = bloc(e.t, e.replie); if (e.replie && (e.choix || []).some(c => plan.has(c.k))) s.open = true; if (e.d) s.append(el("p", "intro-r", e.d)); const u = el("div", "v-etapes");
        (e.choix || []).forEach(c => { cles.add(c.k); const d = el("div", "v-etape" + (plan.has(c.k) ? " choisie" : "")), b = boutonPlan(c.k, plan.has(c.k) ? "Au plan ✓" : "Ajouter", c.note || c.l); b.setAttribute("aria-label", (plan.has(c.k) ? "Retirer du plan : " : "Ajouter au plan : ") + c.l); if (c.x) b.dataset.x = c.x; const g = el("div"); g.append(el("b", "", c.l)); if (c.d) g.append(el("p", "", c.d)); if (c.s) g.append(lienSrc(c.s)); (c.av || []).forEach(a => { const q = el("p", "v-av", a[0] + " "); q.append(lienSrc(a[1])); g.append(q); }); d.append(g, b); u.append(d); }); s.append(u); if (e.s) { const p = el("p", "source-l"); p.append(lienSrc(e.s)); s.append(p); } });
      etapes((r.etapes || []).filter(e => !e.fin));
      (r.options || []).filter(g => g.cartes.length).forEach(g => { const s = el(g.replie ? "details" : "section", "rgr"); s.append(el(g.replie ? "summary" : "h3", "gt", g.t)); if (g.d) s.append(el("p", "intro-r", g.d)); let garde = false;
        g.cartes.forEach(c => { const pris = c.doses.some(d => plan.has(c.k + "|" + d)); if (pris) garde = true; const a = el("article", "carte atb n-" + (c.niv || "ok") + (pris ? " choisie" : "")), t = el("div", "tete-carte"); t.append(el("span", "rang", c.rang || ""), el("h3", "", c.t)); a.append(t); if (c.sous) a.append(el("p", "v-sous", c.sous));
          if (c.l && c.l.length) { const dl = el("dl", "poso"); c.l.forEach(x => dl.append(el("dt", "", x[0]), el("dd", "", x[1]))); a.append(dl); }
          if (c.doses.length) { const w = el("div", "choix petit"); w.append(el("span", "lbl", c.lbl || "Dose de départ")); c.doses.forEach(d => { const k = c.k + "|" + d; cles.add(k); w.append(boutonPlan(k, d, c.notes && c.notes[d] || (c.verbe || "Débuter ") + c.t.charAt(0).toLowerCase() + c.t.slice(1) + " " + d + (c.fin ? ". " + c.fin : ""), { x: c.x || c.k })); }); a.append(w); }
          if (c.m && c.m.length) a.append(motifs(c.m)); if (c.s) { const p = el("p", "source-l"); p.append(lienSrc(c.s)); a.append(p); } s.append(a); });
        if (g.replie && garde) s.open = true; z.append(s); });
      if (r.ecartes && r.ecartes.length) { const d = el("section", "ecartees"); d.append(el("h3", "", "Écartés chez ce patient")); const u = el("ul"); r.ecartes.forEach(e => { const li = el("li"); li.append(el("b", "", e.t), motifs(e.m)); u.append(li); }); d.append(u); z.append(d); }
      (r.suivi || []).filter(x => x.l.length).forEach(x => { const s = bloc(x.t), u = el("ul", "v-liste"); x.l.forEach(i => { const li = el("li", "", (Array.isArray(i) ? i[0] : i) + " "); if (Array.isArray(i)) li.append(lienSrc(i[1])); u.append(li); }); s.append(u); });
      etapes((r.etapes || []).filter(e => e.fin));
    }
    /* plan ligne par ligne (v2) : conduites choisies, lignes proposées par thème, lignes ajoutées ; chacune se retire, se modifie ou se remet */
    function themesPlan(r) {
      const T = new Map(), th = t => { if (!T.has(t)) T.set(t, []); return T.get(t); }; (r.ordre || []).forEach(th); [...plan].forEach(([k, t]) => th(G.themeDe ? G.themeDe(k) : "Traitement").push({ k, t, choisi: 1 })); (r.lignes || []).forEach(x => x.l.forEach(l => { if (l.avec && ![...plan.values()].some(t => l.avec.test(t)) || l.sans && [...plan.values()].some(t => l.sans.test(t))) return; const y = th(x.th); if (!y.some(z => z.t === l.t)) y.push(l); })); perso.forEach(p => th(p.th).push(p)); if (mots && lecture && lecture.texte.CAT) lecture.texte.CAT.forEach((t, i) => th("Déjà dans ma note").push({ k: "cat" + i, t })); return [...T].filter(x => x[1].length);
    }
    const actif = l => l.choisi || l.perso || !(l.off ? !ote.has("+" + l.k) : ote.has(l.k)), dit = l => mod.has(l.k) ? mod.get(l.k) : l.t;
    function editeur(r) {
      const T = themesPlan(r); if (!T.length) return null; const s = el("section", "rgr v-plan"); s.id = "plan-z"; s.append(el("h3", "gt", "Le plan"), el("p", "intro-r", "Tout ce qui est coché va dans la note. Retirez, modifiez ou ajoutez une ligne."));
      T.forEach(([t, l]) => { const h = el("div", "v-pth"), on = l.some(actif), b = el("button", "lien", on ? "Tout retirer" : "Tout remettre"); h.append(el("h4", "", t)); if (l.some(x => !x.choisi && !x.perso)) { b.type = "button"; b.dataset.pth = t; b.dataset.on = on ? "1" : ""; b.setAttribute("aria-label", b.textContent + " : " + t); h.append(b); } s.append(h); const u = el("ul", "v-pl");
        l.forEach(x => { const on1 = actif(x), li = el("li", on1 ? "on" : ""), c = el("button", "v-coche", on1 ? "✓" : "+"); c.type = "button"; c.setAttribute("aria-pressed", on1 ? "true" : "false"); c.setAttribute("aria-label", (on1 ? "Retirer du plan : " : "Ajouter au plan : ") + dit(x)); Object.assign(c.dataset, x.choisi ? { plan: x.k } : x.perso ? { persox: x.k } : { ligne: x.k, off: x.off ? "1" : "" }); li.append(c);
          if (edite === x.k) { const i = el("textarea"); i.rows = 2; i.value = dit(x); i.dataset.mod = x.k; i.setAttribute("aria-label", "Texte de la ligne"); li.append(i); const ok = el("button", "lien", "Terminé"); ok.type = "button"; ok.dataset.fin = x.k; li.append(ok); }
          else { const g = el("div", "v-pt", dit(x) + " "); if (x.s && !mod.has(x.k)) g.append(lienSrc(x.s)); li.append(g); if (on1) { const e = el("button", "lien", "Modifier"); e.type = "button"; e.dataset.edite = x.k; e.setAttribute("aria-label", "Modifier : " + dit(x)); li.append(e); } } u.append(li); }); s.append(u);
        const a = el("button", "lien v-pa", "Ajouter une ligne"); a.type = "button"; a.dataset.perso = t; a.setAttribute("aria-label", "Ajouter une ligne : " + t); s.append(a); }); return s;
    }
    const valeur = (c, S0) => { const S = S0 || res0(), v = S[c.k]; if (c.t === "ta") { const a = S[c.k + "s"], b = S[c.k + "d"]; return a ? a + (b ? "/" + b : "") : ""; } if (c.t === "nb") return v == null ? "" : nb(v); if (c.t === "txt") return v; if (c.t === "multi") return c.o.filter(o => v.has(o[0])).map(o => o[2] != null ? o[2] : bas(o[1])).filter(Boolean).join(", "); if (c.t === "rx") return v.map(m => ligneRx(c, m)).join(" ; "); if (c.t === "meds") return v.map(m => m.def.l + (m.d ? " " + m.d : "") + (m.r ? " (" + bas(c.motifs.find(x => x[0] === m.r)[1]) + ")" : "")).join(" ; "); const o = c.o.find(o => o[0] === v); return o ? o[2] || bas(o[1]) : ""; };
    const res0 = () => S;
    const bas = t => /^[A-ZÀ-Ý]{2}|^[A-Z]\d|^Hb\b/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);
    const ligneRx = (c, m) => { const l = [m.dep && (c.passe || c.deps ? "" : "depuis ") + (c.deps || DEPS).find(x => x[0] === m.dep)[1], m.rep && (c.reps || REPS).find(x => x[0] === m.rep)[1]].filter(Boolean); return M2.nom(m.def) + (m.dose ? " " + m.dose : "") + (l.length ? " : " + l.join(", ") : ""); };
    /* négatifs d'une section, sur une seule ligne : ceux que le guide juge utiles, sinon ceux de la note */
    const phraseNeg = k => { const p = (G.np || {})[k]; if (p === "") return ""; if (p && p[0] === "=") return p.slice(1); const n = p || bas(libelle(k)); return (/^[aeiouyhàâéèêëîïôùûœ]/i.test(n) ? "pas d'" : "pas de ") + n; };
    function negatifs(sec, r, tx) { const ks = Object.values(CH).filter(c => c.t === "multi" && (c.sec || c.g.sec) === sec && montre(c.g, S) && montre(c, S)).flatMap(c => c.o.map(o => o[0])).filter(k => S.abs.has(k)); const u = G.utiles ? G.utiles(S, r, ks, nie) : ks; const l = [...new Set(u.filter(k => S.abs.has(k) && ks.includes(k) && !(tx && nie.has(k))).map(phraseNeg).filter(Boolean))]; return l; }
    /* « Pas de fièvre, de dyspnée ni d'arthralgie ; vaccination à jour » */
    function phrase(l) { const A = [], B = []; l.forEach(x => (/^pas d/.test(x) && !/ ni |, /.test(x) ? A : B).push(x)); const a = A.map((x, i) => i ? (i === A.length - 1 ? " ni " : ", ") + x.slice(4) : x).join(""), t = [a, ...B.filter(x => /^(pas|aucun)/.test(x)), ...B.filter(x => !/^(pas|aucun)/.test(x))].filter(Boolean).join(", "); return t.charAt(0).toUpperCase() + t.slice(1); }
    const SECS = [["ID", "Identification"], ["RC", "Raison de consultation"], ["ATT", "Attentes"], ["RX", "Médication pertinente"], ["ATCD", "ATCD pertinents"], ["ALL", "Allergies"], ["HDV", "Habitudes de vie"], ["HMA", "HMA"], ["RDS", "Revue des systèmes"], ["EP", "Examen physique"], ["BIL", "Bilans"]];
    function ecrireNote2(r) {
      const generique = t => { const q = M2.trouver(t).filter(m => { const d = M2.P[m.id]; return !M2.net(t).includes(M2.net(d.n)) && !(t[m.i - 1] === "(" && M2.net(d.n).split(" ").some((w, i) => (!i || w.length > 8) && M2.net(t.slice(0, m.i)).includes(w))) && d.m.some(x => M2.net(x) === M2.net(m.mot)); }).sort((a, b) => b.i - a.i); q.forEach(m => { const d = M2.P[m.id], x = d.m.find(y => M2.net(y) === M2.net(m.mot)); t = t.slice(0, m.i) + (m.i ? d.n : d.n.charAt(0).toUpperCase() + d.n.slice(1)) + " (" + x + ")" + t.slice(m.f); }); return t; };
      const L = [], D = {}, NG = {}, TX = Object.assign({}, mots && lecture && lecture.texte); if (TX.RX) TX.RX = TX.RX.map(generique); const api = { nb, ligneRx, c: CH, lu: k => (lus.get(k) || {}).ex || "" };
      /* S2 : seulement ce qui a été coché ou écrit en plus de la note collée */
      const S2 = Object.assign({}, S); Object.values(CH).forEach(c => { const v = S[c.k]; if (c.t === "multi") S2[c.k] = new Set([...v].filter(x => !lus.has(x))); else if (c.t === "rx" || c.t === "meds") S2[c.k] = v.filter(m => !m.lu); else if (lus.has(c.k)) { S2[c.k] = c.t === "nb" ? null : ""; if (c.t === "ta") S2[c.k + "s"] = S2[c.k + "d"] = null; } });
      if (G.composer) { const A = G.composer(S, api), B = G.composer(S2, api); new Set([...Object.keys(A), ...Object.keys(B)]).forEach(k => { const l = ((TX[k] ? B : A)[k] || []).filter(Boolean); if (l.length) D[k] = l; }); }
      G.groupes.forEach(g => { if (!montre(g, S)) return; if (g.tete) { const t = g.tete(S); if (t) (D[g.sec] = D[g.sec] || []).push(t); } g.ch.forEach(c => { if (!montre(c, S) || (typeof c.nn === "function" ? c.nn(S) : c.nn)) return; const sec = c.sec || g.sec, SS = (TX[sec] || Object.keys(TX).length && !["ALL", "RX"].includes(sec)) && !["RC", "ATT"].includes(sec) ? S2 : S; if (S.sn.has(c.k)) { if (c.t === "multi") (D[sec] = D[sec] || []).push((c.n ? c.n + " : " : "") + bas(c.o.find(o => o[0] === c.siNeg)[2] || c.o.find(o => o[0] === c.siNeg)[1])); else (NG[sec] = NG[sec] || []).push(c.np); return; } if (c.np && V[c.k] === c.siNeg) { if (!TX[sec] || !lus.has(c.k)) (NG[sec] = NG[sec] || []).push(c.np); return; } const v = valeur(c, SS); if (!v) return; const l = D[sec] = D[sec] || []; if (c.t === "rx") { if (c.passe) l.push((c.n || "Déjà essayé") + " : " + v); else SS[c.k].forEach(m => l.push(ligneRx(c, m))); return; } const lib = c.n === undefined ? c.l : c.n; l.push((lib ? lib + " : " : "") + (lib ? v : v.charAt(0).toUpperCase() + v.slice(1)) + (c.t === "nb" && c.u ? " " + c.u : "")); }); });
      if (!D.RC) D.RC = [(G.types ? G.rc ? G.types.find(x => x[0] === V.type)[1] + " : " + bas(G.rc) : (G.types.find(x => x[0] === V.type)[2] ? G.nom + " : " + G.types.find(x => x[0] === V.type)[2] : G.nom) : G.rc || G.nom)]; if (TX.ID) TX.ID = TX.ID.map(t => t.replace(/^(homme|femme|[hf])\s?(\d+)\s?(?:ans|a)\b/i, (m, x, n) => (/^h/i.test(x) ? "Homme" : "Femme") + " de " + n + " ans")); if (G.ident && !TX.ID) { const i = G.ident(S); if (i) D.ID = [i].concat(D.ID || []); }
      SECS.forEach(([k, t]) => { const l = (TX[k] && !["RC", "ATT"].includes(k) ? TX[k] : []).concat(D[k] || []), n = (NG[k] || []).concat(k === "RDS" && TX.HMA ? negatifs(k, r, TX.HMA) : negatifs(k, r, TX[k])); if (n.length) l.push(phrase(n)); if (!l.length && G.rien && G.rien[k] && G.groupes.some(g => g.sec === k && negatif.has(g.id))) l.push(G.rien[k]); if (l.length) { L.push(L.length ? "\n" + t : t); l.forEach(x => L.push((/^\d+\s?[-.)]/.test(x) ? "" : "- ") + (/^[a-zà-ÿœ][a-zà-ÿœ' ]/.test(x) ? x.charAt(0).toUpperCase() + x.slice(1) : x))); } });
      const x = G.note ? G.note(S, r, { nb }) : {}, im = x.impression || []; if (im.length) { L.push("\nImpression"); let n = 0; im.forEach(i => { if (typeof i === "string") L.push("- " + i); else { L.push(++n + "- " + i.t); i.l.forEach(y => L.push("- " + y)); } }); }
      if (TX.DX && !(im.length && typeof im[0] !== "string")) { if (!im.length) L.push("\nImpression"); TX.DX.forEach(y => L.push((/^\d+\s?[-.)]/.test(y) ? "" : "- ") + y)); }
      const T = themesPlan(r).map(([t, l]) => [t, l.filter(actif).map(dit).filter(y => y.trim())]).filter(y => y[1].length); if (x.plan && x.plan.length) T.push(["Suite", x.plan]); if (T.length) { L.push("\nPlan"); T.forEach(([t, l]) => { if (T.length > 1 || /^(Consulter|À éviter|Évolution)/.test(t)) L.push(t + " :"); l.forEach(y => L.push("- " + y)); }); }
      return L.map(MQ).join("\n");
    }
    function ecrireNote(r) {
      const t = $("note"); if (touche) { $("note-refaire").hidden = false; return; }
      if (G.v2) { t.value = ecrireNote2(r); t.style.height = "auto"; t.style.height = t.scrollHeight + 2 + "px"; $("note-refaire").hidden = true; return; }
      const L = [G.nom + (G.types ? " : " + (G.types.find(x => x[0] === V.type)[2] || bas(G.types.find(x => x[0] === V.type)[1])) : "")];
      const themes = []; G.groupes.forEach(g => { if (!montre(g, S)) return; const l = []; g.ch.forEach(c => { if (!montre(c, S) || c.nn) return; const v = valeur(c); if (!v) return; const lib = c.n === undefined ? c.l : c.n; l.push((lib ? lib + " : " : "") + (lib ? v : v.charAt(0).toUpperCase() + v.slice(1)) + (c.t === "nb" && c.u ? " " + c.u : "")); }); if (l.length) themes.push([g.nt || g.t, l]); });
      const x = G.note ? G.note(S, r, { nb }) : {}; if (x.impression && x.impression.length) themes.push(["Impression", x.impression]);
      const pl = [...plan.values()].concat(x.plan || []); if (pl.length) themes.push(["Plan", pl]);
      themes.forEach(([a, l]) => { L.push("", a); l.forEach(i => L.push("- " + i)); }); t.value = L.map(MQ).join("\n"); t.style.height = "auto"; t.style.height = t.scrollHeight + 2 + "px"; $("note-refaire").hidden = true;
    }
    const bouton = () => { $("voir").hidden = vus; };

    /* ---------------------------------------------- événements */
    document.addEventListener("click", ev => {
      const b = ev.target.closest("button"); if (!b) return; const d = b.dataset, haut = b.getBoundingClientRect().top;
      if (d.type) { V.type = d.type; return rendre(); }
      if (G.v2 && clic2(b, d, haut)) return;
      if (G.extra && G.extra.clic(d)) { touche = false; rendre(); const n = document.getElementById(G.extra.vise); if (n) n.scrollIntoView({ block: "start" }); return; }
      if (d.normal) { const g = G.groupes.find(x => x.id === d.normal); g.ch.forEach(c => { if (c.t === "q" && montre(c, S) && !V[c.k]) V[c.k] = c.o[0][0]; else if (c.norm && montre(c, S)) V[c.k] = new Set(c.o.filter(o => !o[3] || o[3](S)).map(o => o[0])); }); return rendre(); }
      if (d.ajout) { V[d.ajout].push({ v: "", d: "" }); lignes(CH[d.ajout]); const s = document.querySelectorAll('[data-med="' + d.ajout + '"]'); s[s.length - 1].focus(); return rendre(); }
      if (d.retire) { V[d.retire].splice(+d.i, 1); lignes(CH[d.retire]); document.querySelector('[data-ajout="' + d.retire + '"]').focus({ preventScroll: true }); return rendre(); }
      if (d.plan) { if (plan.has(d.plan)) plan.delete(d.plan); else { if (d.x) document.querySelectorAll("[data-plan]").forEach(o => { if (o.dataset.x === d.x) plan.delete(o.dataset.plan); }); plan.set(d.plan, d.note); } touche = false; rendre(); const n = [...document.querySelectorAll("[data-plan]")].find(o => o.dataset.plan === d.plan); if (n) { n.focus({ preventScroll: true }); window.scrollBy(0, n.getBoundingClientRect().top - haut); } $("etat").textContent = plan.has(d.plan) ? "Ajouté au plan." : "Retiré du plan."; return; }
      if (d.k) { const c = CH[d.k]; if (c.t === "multi") { const s = V[c.k]; if (s.has(d.v)) s.delete(d.v); else { if ((c.seul || []).includes(d.v)) s.clear(); else (c.seul || []).forEach(x => s.delete(x)); s.add(d.v); nie.delete(d.v); } } else V[c.k] = V[c.k] === d.v ? "" : d.v; return rendre(); }
      if (b.id === "note-refaire") { touche = false; return rendre(); }
      if (b.id === "copier") return copier(b);
    });
    $("sortie").addEventListener("click", ev => { const u = ev.target.closest(".v-prob > summary"); if (u) depl.set(u.parentNode.dataset.prob, !u.parentNode.open); });
    const garder = (sel, haut) => { const n = document.querySelector(sel); if (n) { n.focus({ preventScroll: true }); window.scrollBy(0, n.getBoundingClientRect().top - haut); } };
    function clic2(b, d, haut) {
      if (b.id === "lire-note") { lireNote(); return true; }
      if (d.mots) { mots = !mots; peindreLu(); const l = document.querySelector(".v-lus"); if (l) l.open = true; touche = false; rendre(); return true; }
      if (d.oublie) { if (d.oublie[0] === "!") nie.delete(d.oublie.slice(1)); else { const x = lus.get(d.oublie), c = CH[x.k]; lus.delete(d.oublie); if (c.t === "multi") V[c.k].delete(d.oublie); else if (x.med) { V[c.k] = V[c.k].filter(m => (m.id || "") !== x.med); lignes(c); } else if (c.t === "ta") ["s", "d"].forEach(y => { V[c.k + y] = ""; $("f-" + c.k + y).value = ""; }); else { V[c.k] = ""; const i = $("f-" + c.k); if (i) i.value = ""; } } peindreLu(); const l = document.querySelector(".v-lus"); if (l) l.open = true; rendre(); return true; }
      if (d.conf) { const x = lecture.conf.splice(+d.conf, 1)[0]; if (d.r === "1") { V[x.k].add(x.v); lus.set(x.v, { k: x.k, ex: x.pos }); } else { nie.add(x.v); lecture.ex[x.v] = x.neg; } peindreLu(); rendre(); return true; }
      if (d.reste) { if (negatif.has(d.reste)) negatif.delete(d.reste); else negatif.add(d.reste); touche = false; rendre(); return true; }
      if (d.rxc) { const z = b.closest(".v-ch"), l = z.querySelector(".v-cibl"), on = b.classList.contains("on"); z.querySelectorAll("[data-rxc]").forEach(x => { x.classList.remove("on"); x.setAttribute("aria-pressed", "false"); }); l.replaceChildren(); if (!on) { b.classList.add("on"); b.setAttribute("aria-pressed", "true"); d.cl.split(" ").forEach(k => M2.de(k).forEach(x => { if (![...l.children].some(y => y.dataset.id === x.id)) l.append(pil(M2.nom(x), false, { rxa: d.rxc, id: x.id })); })); } return true; }
      if (d.rxa) { if (!V[d.rxa].some(m => m.id === d.id)) V[d.rxa].push({ id: d.id, dose: "", dep: "", rep: "" }); lignes(CH[d.rxa]); const z = document.querySelector('[data-ch="' + d.rxa + '"]'), q = z.querySelector("[data-rxq]"); q.value = ""; z.querySelector(".v-rxr").replaceChildren(); rendre(); const n = z.querySelector(".v-lrx:last-child input, .v-lrx:last-child select"); if (n) n.focus({ preventScroll: true }); $("etat").textContent = "Médicament ajouté."; return true; }
      if (d.rxx) { const m = V[d.rxx].splice(+d.i, 1)[0]; if (m && lus.delete(d.rxx + "|" + m.id)) peindreLu(); lignes(CH[d.rxx]); $("f-" + d.rxx).focus({ preventScroll: true }); rendre(); return true; }
      if (d.ligne) { const k = d.off ? "+" + d.ligne : d.ligne; if (ote.has(k)) ote.delete(k); else ote.add(k); touche = false; rendre(); garder('[data-ligne="' + d.ligne + '"]', haut); return true; }
      if (d.persox) { perso.splice(perso.findIndex(p => p.k === d.persox), 1); mod.delete(d.persox); touche = false; rendre(); return true; }
      if (d.pth) { const l = themesPlan(res).find(x => x[0] === d.pth)[1].filter(x => !x.choisi && !x.perso); l.forEach(x => { if (d.on) x.off ? ote.delete("+" + x.k) : ote.add(x.k); else x.off ? ote.add("+" + x.k) : ote.delete(x.k); }); touche = false; rendre(); garder('[data-pth="' + d.pth + '"]', haut); return true; }
      if (d.edite) { edite = d.edite; rendre(); garder('[data-mod="' + d.edite + '"]', haut); return true; }
      if (d.fin) { edite = ""; const p = perso.find(x => x.k === d.fin); if (p && !(mod.get(p.k) || "").trim()) perso.splice(perso.indexOf(p), 1); touche = false; rendre(); garder('[data-edite="' + d.fin + '"]', haut); return true; }
      if (d.perso) { const k = "p" + ++serie; perso.push({ k, th: d.perso, t: "", perso: 1 }); edite = k; rendre(); garder('[data-mod="' + k + '"]', haut); return true; }
      return false;
    }
    if (G.v2) {
      $("sortie").addEventListener("input", e => { const d = e.target.dataset; if (d.mod) { mod.set(d.mod, e.target.value.replace(/\n/g, " ")); touche = false; ecrireNote(res); } });
      $("sortie").addEventListener("keydown", e => { if (e.target.dataset.mod && e.key === "Enter") { e.preventDefault(); const b = document.querySelector("[data-fin]"); if (b) b.click(); } });
      $("profil").addEventListener("keydown", e => { if (e.target.dataset.rxq && e.key === "Enter") { e.preventDefault(); const b = e.target.closest(".v-ch").querySelector(".v-rxr button"); if (b) b.click(); } });
    }
    $("profil").addEventListener("input", e => { const t = e.target; if (t.dataset.rxq) { const c = CH[t.dataset.rxq], z = t.closest(".v-ch").querySelector(".v-rxr"), l = M2.chercher(t.value, (c.cib || []).flatMap(x => x[0].split(" "))); z.replaceChildren(...l.map(x => pil(M2.nom(x), false, { rxa: c.k, id: x.id }))); if (!l.length && t.value.trim().length > 2) z.append(el("span", "mini", "Aucun médicament de ce nom.")); return; } if (t.dataset.rxf) { V[t.dataset.rxf][+t.dataset.i][t.dataset.p] = t.value; return rendre(); } if (t.dataset.n) { V[t.dataset.n] = t.value; rendre(); } });
    $("profil").addEventListener("change", e => { const t = e.target, d = t.dataset; if (d.med) { V[d.med][+d.i] = { v: t.value, d: "" }; lignes(CH[d.med]); rendre(); const s = document.querySelector('[data-dose="' + d.med + '"][data-i="' + d.i + '"]'); if (s) s.focus({ preventScroll: true }); } else if (d.dose) { V[d.dose][+d.i].d = t.value; rendre(); } else if (d.motif) { V[d.motif][+d.i].r = t.value; rendre(); } });
    $("profil").addEventListener("submit", e => e.preventDefault());
    $("profil").addEventListener("reset", () => setTimeout(() => { Object.values(CH).forEach(c => { V[c.k] = vide(c); if (c.t === "meds" || c.t === "rx") lignes(c); if (c.t === "ta") V[c.k + "s"] = V[c.k + "d"] = ""; }); plan.clear(); depl.clear(); document.querySelectorAll(".v-cibl, .v-rxr").forEach(x => x.replaceChildren()); document.querySelectorAll("[data-rxc]").forEach(x => { x.classList.remove("on"); x.setAttribute("aria-pressed", "false"); }); [nie, negatif, lus, ote, mod].forEach(x => x.clear()); perso.length = 0; edite = ""; lecture = null; peindreLu(); if (G.extra) G.extra.vider(); touche = false; rendre(); }));
    $("note").addEventListener("input", () => { touche = true; $("note-refaire").hidden = false; });
    function copier(b) {
      const ta = $("note"), ok = () => { b.textContent = "Copié ✓"; $("etat").textContent = "Note copiée."; clearTimeout(copieT); copieT = setTimeout(() => { b.textContent = "Copier la note"; }, 2000); };
      const repli = () => { ta.focus(); ta.select(); let r = false; try { r = document.execCommand("copy"); } catch (e) { r = false; } if (r) ok(); else $("etat").textContent = "Copie impossible : le texte est sélectionné."; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(ok, repli); else repli();
    }
    batir(); { const u = $("sources"); if (u) Object.keys(G.src).forEach(k => { const li = el("li"); li.append(lienSrc(k)); u.append(li); }); }
    if ("IntersectionObserver" in window) new IntersectionObserver(l => { vus = l[l.length - 1].isIntersecting; bouton(); }, { rootMargin: "0px 0px -120px 0px" }).observe($("resultats"));
    rendre();
  };
})();
