/* Moteur commun des guides de visite (HTA, diabète, ITSS, ménopause, MPOC, asthme, ostéoporose). Chaque guide fournit ses questions, son calcul et sa
   note : VISITE({ nom, src, types, groupes, calc, note }). Rien n'est transmis ni conservé. Voir outils/visite/README.md. */
(function () {
  "use strict";
  window.VISITE = function (G) {
    const MQ = window.MARQUES ? window.MARQUES.nommer : x => x; /* nom commercial après chaque nom générique */
    const $ = id => document.getElementById(id), el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = c === "src" ? x : MQ(x); return n; };
    const V = { type: G.types ? G.types[0][0] : "" }, plan = new Map(); let copieT, vus = false, touche = false, res = null, S = null;
    const CH = {}; G.groupes.forEach(g => g.ch.forEach(c => { CH[c.k] = c; c.g = g; V[c.k] = vide(c); }));
    function vide(c) { return c.t === "multi" ? new Set() : c.t === "meds" ? [] : ""; }
    const nombre = v => { const x = parseFloat(String(v).replace(/\s/g, "").replace(/[\u2212\u2013]/g, "-").replace(",", ".")); return isFinite(x) ? x : null; };
    const nb = (x, d) => (d == null ? String(Math.round(x * 100) / 100) : x.toFixed(d)).replace(".", ",");

    /* ---------------------------------------------- valeurs utiles : un champ caché ne compte pas */
    function lire() {
      const s = { type: V.type }; Object.values(CH).forEach(c => { s[c.k] = c.t === "nb" ? null : vide(c); if (c.t === "ta") { s[c.k + "s"] = null; s[c.k + "d"] = null; } });
      G.groupes.forEach(g => { if (!montre(g, s)) return; g.ch.forEach(c => { if (!montre(c, s)) return; const v = V[c.k];
        if (c.t === "nb") s[c.k] = nombre(v); else if (c.t === "ta") { s[c.k + "s"] = nombre(V[c.k + "s"] || ""); s[c.k + "d"] = nombre(V[c.k + "d"] || ""); }
        else if (c.t === "multi") s[c.k] = new Set([...v].filter(k => c.o.some(o => o[0] === k && (!o[3] || o[3](s)))));
        else if (c.t === "meds") s[c.k] = v.filter(m => m.v).map(m => Object.assign({}, m, { def: c.liste.find(x => x.v === m.v) }));
        else if (c.t === "txt") s[c.k] = v.trim(); else s[c.k] = c.o.some(o => o[0] === v && (!o[3] || o[3](s))) ? v : ""; }); });
      if (G.extra) G.extra.lire(s); return s;
    }
    const montre = (x, s) => (!x.types || x.types.split(" ").includes(s.type)) && (!x.si || !!x.si(s));

    /* ---------------------------------------------- formulaire */
    const pil = (txt, on, d) => { const b = el("button", "pil" + (on ? " on" : ""), txt); b.type = "button"; b.setAttribute("aria-pressed", on ? "true" : "false"); Object.assign(b.dataset, d); return b; };
    function champ(c) {
      const d = el("div", "v-ch v-" + c.t); d.dataset.ch = c.k;
      if (c.t === "nb") { const l = el("label", "champ"), lt = el("span", "", c.l), i = el("input"); if (c.u) lt.append(" ", el("span", "u", "(" + c.u + ")")); l.append(lt); i.id = "f-" + c.k; i.inputMode = c.neg ? "text" : "decimal"; i.maxLength = 6; if (c.ex) i.placeholder = c.ex; i.dataset.n = c.k; l.append(i); d.append(l); }
      else if (c.t === "ta") { const l = el("div", "champ", c.l), z = el("span", "duo"); [[c.k + "s", "systolique"], [c.k + "d", "diastolique"]].forEach(([k, a], n) => { if (n) z.append(el("span", "barre", "/")); const i = el("input"); i.id = "f-" + k; i.inputMode = "numeric"; i.maxLength = 3; i.dataset.n = k; i.setAttribute("aria-label", c.l + ", " + a); z.append(i); }); l.append(z); d.append(l); }
      else if (c.t === "txt") { const l = el("label", "champ large-l", c.l), i = el("input"); i.id = "f-" + c.k; i.maxLength = 300; i.dataset.n = c.k; if (c.ex) i.placeholder = c.ex; l.append(i); d.append(l); }
      else if (c.t === "meds") { d.append(el("div", "v-lignes")); const b = el("button", "lien", c.plus || "Ajouter un médicament"); b.type = "button"; b.dataset.ajout = c.k; d.append(b); if (c.l) { d.prepend(el("p", "sous", c.l)); d.setAttribute("role", "group"); d.setAttribute("aria-label", c.l); } }
      else { const id = "l-" + c.k; if (c.l) { const p = el("p", c.t === "q" ? "v-ql" : "sous", c.l); p.id = id; d.append(p); } const z = el("div", "choix"); z.setAttribute("role", "group"); if (c.l) z.setAttribute("aria-labelledby", id); else z.setAttribute("aria-label", c.a || c.g.t); d.append(z); }
      if (c.i) d.append(el("p", "mini", c.i));
      return d;
    }
    function batir() {
      const z = $("groupes"); let n = 0; const rom = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
      if (G.types) { const c = $("type"); G.types.forEach(t => c.append(pil(t[1], false, { type: t[0] }))); }
      G.groupes.forEach(g => {
        const f = el("fieldset", "grp"), l = el("legend"); f.dataset.g = g.id; l.append(el("span", "no", rom[n++] + "."), el("span", "t", g.t)); f.append(l);
        if (g.normal) { const p = el("p", "v-normal"), b = el("button", "lien", g.normal === true ? "Tout normal" : g.normal); b.type = "button"; b.dataset.normal = g.id; p.append(b, el("span", "mini", "Remplit les questions sans réponse.")); f.append(p); }
        if (g.i) f.append(el("p", "mini", g.i));
        let nbz = null; g.ch.forEach(c => { const d = champ(c); if (c.t === "nb" || c.t === "ta") { if (!nbz) { nbz = el("div", "champs"); f.append(nbz); } nbz.append(d); } else { nbz = null; f.append(d); } });
        z.append(f);
      });
    }
    function lignes(c) {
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
      let n = 0; const rom = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
      G.groupes.forEach(g => { const f = document.querySelector('[data-g="' + g.id + '"]'), on = montre(g, S) && g.ch.some(c => montre(c, S)); f.hidden = !on; if (on) f.querySelector(".no").textContent = rom[n++] + ".";
        g.ch.forEach(c => { const d = f.querySelector('[data-ch="' + c.k + '"]'); d.hidden = !montre(c, S); if (!["multi", "pil", "q"].includes(c.t)) return;
          const z = d.querySelector(".choix"), os = c.o.filter(o => !o[3] || o[3](S)), v = V[c.k], a = document.activeElement, foc = a && z.contains(a) ? a.dataset.v : null;
          z.replaceChildren(...os.map(o => pil(o[1], c.t === "multi" ? v.has(o[0]) : v === o[0], { k: c.k, v: o[0] }))); if (foc != null) { const b = [...z.children].find(b => b.dataset.v === foc); if (b) b.focus({ preventScroll: true }); } }); });
    }

    /* ---------------------------------------------- résultats */
    function lienSrc(k) { const w = el("span", "v-src"); (Array.isArray(k) ? k : [k]).filter(Boolean).forEach((x, i) => { const [id, page] = String(x).split("#"), s = G.src[id]; if (!s) return; if (i) w.append(" · "); const t = i && page && [].concat(k).findIndex(y => String(y).split("#")[0] === id) < i ? "p. " + page : s[0] + (s[1] ? " (" + s[1] + ")" : ""), a = el(s[2] ? "a" : "span", "src", t); if (s[2]) { a.href = s[2] + (page ? "#page=" + page : ""); a.target = "_blank"; a.rel = "noopener"; } w.append(a); }); return w; }
    function motifs(l) { const u = el("ul", "motifs"); l.forEach(m => { const li = el("li", "m-" + m.n, m.t + " "); if (m.s) li.append(lienSrc(m.s)); u.append(li); }); return u; }
    function boutonPlan(k, txt, note, data) { const b = pil(txt, plan.has(k), Object.assign({ plan: k }, data)); b.dataset.note = note; return b; }
    const cles = new Set();
    function rendre() {
      peindre(); const z = $("sortie"); z.replaceChildren(); cles.clear();
      const r = res = G.calc(S, { nb }) || {};
      (r.alertes || []).forEach(a => { const p = el("p", "ban b-" + a.n, a.t + " "); if (a.s) p.append(lienSrc(a.s)); z.append(p); });
      const extra = G.extra ? G.extra.rendre(r, S, { el, lienSrc, pil, refaire: rendre }) : null; if (extra) z.append(...extra.avant); /* panneau propre à un guide (éruptions) */
      const bloc = (t, rep) => { const s = el(rep ? "details" : "section", "rgr"); s.append(el(rep ? "summary" : "h3", "gt", t)); z.append(s); return s; };
      (r.resume || []).forEach(x => { const s = bloc(x.t); if (x.v) s.append(el("p", "v-grand", x.v)); if (x.d) s.append(el("p", "intro-r", x.d)); if (x.l) { const u = el("ul", "v-liste"); x.l.forEach(t => u.append(el("li", "", t))); s.append(u); } if (x.s) { const p = el("p", "source-l"); p.append(lienSrc(x.s)); s.append(p); } });
      const etapes = l => l.filter(e => e.choix && e.choix.length || e.d).forEach(e => { const s = bloc(e.t, e.replie); if (e.replie && (e.choix || []).some(c => plan.has(c.k))) s.open = true; if (e.d) s.append(el("p", "intro-r", e.d)); const u = el("div", "v-etapes");
        (e.choix || []).forEach(c => { cles.add(c.k); const d = el("div", "v-etape" + (plan.has(c.k) ? " choisie" : "")), b = boutonPlan(c.k, plan.has(c.k) ? "Au plan ✓" : "Ajouter", c.note || c.l); b.setAttribute("aria-label", (plan.has(c.k) ? "Retirer du plan : " : "Ajouter au plan : ") + c.l); if (c.x) b.dataset.x = c.x; const g = el("div"); g.append(el("b", "", c.l)); if (c.d) g.append(el("p", "", c.d)); if (c.s) g.append(lienSrc(c.s)); d.append(g, b); u.append(d); }); s.append(u); if (e.s) { const p = el("p", "source-l"); p.append(lienSrc(e.s)); s.append(p); } });
      etapes((r.etapes || []).filter(e => !e.fin));
      (r.options || []).filter(g => g.cartes.length).forEach(g => { const s = el(g.replie ? "details" : "section", "rgr"); s.append(el(g.replie ? "summary" : "h3", "gt", g.t)); if (g.d) s.append(el("p", "intro-r", g.d)); let garde = false;
        g.cartes.forEach(c => { const pris = c.doses.some(d => plan.has(c.k + "|" + d)); if (pris) garde = true; const a = el("article", "carte atb n-" + (c.niv || "ok") + (pris ? " choisie" : "")), t = el("div", "tete-carte"); t.append(el("span", "rang", c.rang || ""), el("h3", "", c.t)); a.append(t); if (c.sous) a.append(el("p", "v-sous", c.sous));
          if (c.l && c.l.length) { const dl = el("dl", "poso"); c.l.forEach(x => dl.append(el("dt", "", x[0]), el("dd", "", x[1]))); a.append(dl); }
          if (c.doses.length) { const w = el("div", "choix petit"); w.append(el("span", "lbl", c.lbl || "Dose de départ")); c.doses.forEach(d => { const k = c.k + "|" + d; cles.add(k); w.append(boutonPlan(k, d, (c.verbe || "Débuter ") + c.t.charAt(0).toLowerCase() + c.t.slice(1) + " " + d + (c.fin ? ". " + c.fin : ""), { x: c.x || c.k })); }); a.append(w); }
          if (c.m && c.m.length) a.append(motifs(c.m)); if (c.s) { const p = el("p", "source-l"); p.append(lienSrc(c.s)); a.append(p); } s.append(a); });
        if (g.replie && garde) s.open = true; z.append(s); });
      if (r.ecartes && r.ecartes.length) { const d = el("section", "ecartees"); d.append(el("h3", "", "Écartés chez ce patient")); const u = el("ul"); r.ecartes.forEach(e => { const li = el("li"); li.append(el("b", "", e.t), motifs(e.m)); u.append(li); }); d.append(u); z.append(d); }
      (r.suivi || []).filter(x => x.l.length).forEach(x => { const s = bloc(x.t), u = el("ul", "v-liste"); x.l.forEach(i => { const li = el("li", "", (Array.isArray(i) ? i[0] : i) + " "); if (Array.isArray(i)) li.append(lienSrc(i[1])); u.append(li); }); s.append(u); });
      etapes((r.etapes || []).filter(e => e.fin));
      if (extra) z.append(...extra.apres);
      [...plan.keys()].forEach(k => { if (!cles.has(k)) plan.delete(k); });
      if (!z.childElementCount) z.append(el("p", "neutre", G.attente || "Les conduites s'affichent à mesure que la visite se remplit."));
      ecrireNote(r);
      const u = (r.alertes || []).filter(a => a.n === "stop" || a.n === "att").length, e = (r.etapes || []).reduce((n, x) => n + (x.choix || []).length, 0) + (r.options || []).reduce((n, g) => n + g.cartes.length, 0);
      $("compte").textContent = r.compte ? r.compte : u ? u + (u > 1 ? " alertes" : " alerte") : e ? e + (e > 1 ? " conduites offertes" : " conduite offerte") : "Note de la visite"; const a0 = (r.alertes || [])[0]; $("voir-top").textContent = r.top != null ? r.top : a0 ? a0.t : (r.resume || [])[0] ? (r.resume[0].v || r.resume[0].t) : ""; bouton();
    }
    const valeur = c => { const v = S[c.k]; if (c.t === "ta") { const a = S[c.k + "s"], b = S[c.k + "d"]; return a ? a + (b ? "/" + b : "") : ""; } if (c.t === "nb") return v == null ? "" : nb(v); if (c.t === "txt") return v; if (c.t === "multi") return c.o.filter(o => v.has(o[0])).map(o => o[2] != null ? o[2] : bas(o[1])).filter(Boolean).join(", "); if (c.t === "meds") return v.map(m => m.def.l + (m.d ? " " + m.d : "") + (m.r ? " (" + bas(c.motifs.find(x => x[0] === m.r)[1]) + ")" : "")).join(" ; "); const o = c.o.find(o => o[0] === v); return o ? o[2] || bas(o[1]) : ""; };
    const bas = t => /^[A-ZÀ-Ý]{2}|^[A-Z]\d/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);
    function ecrireNote(r) {
      const t = $("note"); if (touche) { $("note-refaire").hidden = false; return; }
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
      if (G.extra && G.extra.clic(d)) { touche = false; rendre(); const n = document.getElementById(G.extra.vise); if (n) n.scrollIntoView({ block: "start" }); return; }
      if (d.normal) { const g = G.groupes.find(x => x.id === d.normal); g.ch.forEach(c => { if (c.t === "q" && montre(c, S) && !V[c.k]) V[c.k] = c.o[0][0]; }); return rendre(); }
      if (d.ajout) { V[d.ajout].push({ v: "", d: "" }); lignes(CH[d.ajout]); const s = document.querySelectorAll('[data-med="' + d.ajout + '"]'); s[s.length - 1].focus(); return rendre(); }
      if (d.retire) { V[d.retire].splice(+d.i, 1); lignes(CH[d.retire]); document.querySelector('[data-ajout="' + d.retire + '"]').focus({ preventScroll: true }); return rendre(); }
      if (d.plan) { if (plan.has(d.plan)) plan.delete(d.plan); else { if (d.x) document.querySelectorAll("[data-plan]").forEach(o => { if (o.dataset.x === d.x) plan.delete(o.dataset.plan); }); plan.set(d.plan, d.note); } touche = false; rendre(); const n = [...document.querySelectorAll("[data-plan]")].find(o => o.dataset.plan === d.plan); if (n) { n.focus({ preventScroll: true }); window.scrollBy(0, n.getBoundingClientRect().top - haut); } $("etat").textContent = plan.has(d.plan) ? "Ajouté au plan." : "Retiré du plan."; return; }
      if (d.k) { const c = CH[d.k]; if (c.t === "multi") { const s = V[c.k]; if (s.has(d.v)) s.delete(d.v); else { if ((c.seul || []).includes(d.v)) s.clear(); else (c.seul || []).forEach(x => s.delete(x)); s.add(d.v); } } else V[c.k] = V[c.k] === d.v ? "" : d.v; return rendre(); }
      if (b.id === "note-refaire") { touche = false; return rendre(); }
      if (b.id === "copier") return copier(b);
    });
    $("profil").addEventListener("input", e => { const t = e.target; if (t.dataset.n) { V[t.dataset.n] = t.value; rendre(); } });
    $("profil").addEventListener("change", e => { const t = e.target, d = t.dataset; if (d.med) { V[d.med][+d.i] = { v: t.value, d: "" }; lignes(CH[d.med]); rendre(); const s = document.querySelector('[data-dose="' + d.med + '"][data-i="' + d.i + '"]'); if (s) s.focus({ preventScroll: true }); } else if (d.dose) { V[d.dose][+d.i].d = t.value; rendre(); } else if (d.motif) { V[d.motif][+d.i].r = t.value; rendre(); } });
    $("profil").addEventListener("submit", e => e.preventDefault());
    $("profil").addEventListener("reset", () => setTimeout(() => { Object.values(CH).forEach(c => { V[c.k] = vide(c); if (c.t === "meds") lignes(c); if (c.t === "ta") V[c.k + "s"] = V[c.k + "d"] = ""; }); plan.clear(); if (G.extra) G.extra.vider(); touche = false; rendre(); }));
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
