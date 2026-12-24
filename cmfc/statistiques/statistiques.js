/* Examen CMFC (Morand) : statistiques du joueur (son progrès, cmfc/suivi.js : privé) et classements publics (défi du jour,
   contre-la-montre, série, duels), une épreuve à la fois (adresse : /cmfc/statistiques/#épreuve). */
(function () {
  "use strict";
  const $ = s => document.querySelector(s), SU = window.CmfcSuivi, MC = SU.compte;
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = String(txt).replace(/ (?=[?!:;%»])/g, "\u00a0"); return e; };
  const nombre = n => new Intl.NumberFormat("fr-CA").format(n), s = n => n > 1 ? "s" : "", pct = (ok, n) => n ? Math.round(100 * ok / n) : 0;
  const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juill.", "août", "sept.", "oct.", "nov.", "déc."];
  const jourLisible = j => { const [, m, d] = j.split("-").map(Number); return `${d} ${MOIS[m - 1]}`; };
  let B = null, Q = null, R = { sujets: {}, q: {} };

  /* ---------- Mes statistiques ---------- */
  function calculer(m) {
    const zero = () => ({ n: 0, ok: 0 }), t = { n: 0, ok: 0, vues: 0, maitrisees: 0, sujets: new Map(), phases: {}, milieux: {} };
    const ids = new Set([...Object.keys(m.rep), ...Object.keys(m.jeux)]);
    for (const id of ids) {
      const q = Q.get(id); if (!q) continue;   // question retirée depuis
      const r = m.rep[id] || { n: 0, ok: 0 }, j = m.jeux[id] || [0, 0], n = r.n + j[0], ok = r.ok + j[1];
      const su = t.sujets.get(q.sujet) || { n: 0, ok: 0, vues: 0 }, milieu = q.cas && B.cas[q.cas] ? B.cas[q.cas].milieu : null;
      for (const x of [t, su, t.phases[q.phase] = t.phases[q.phase] || zero(), ...(milieu ? [t.milieux[milieu] = t.milieux[milieu] || zero()] : [])]) { x.n += n; x.ok += ok; }
      t.vues++; su.vues++; t.sujets.set(q.sujet, su); if (r.boite >= 5) t.maitrisees++;
    }
    return t;
  }
  function serie(d) { let j = SU.aujourdhui(), n = 0; if (!(d[j] && d[j].fini)) j = SU.plusJours(j, -1); while (d[j] && d[j].fini) { n++; j = SU.plusJours(j, -1); } return n; }
  const barre = (nom, detail, x) => { const li = el("li", "st-barre"), t = el("span", "", nom + " "), p = el("span", "st-piste"), i = el("i");
    if (detail) t.append(el("small", "", detail)); i.style.setProperty("--p", pct(x.ok, x.n) + "%"); p.append(i);
    const v = el("b", "", x.n ? pct(x.ok, x.n) + " %" : "–"); li.append(t, v, p); li.title = x.n ? `${nom} : ${nombre(x.ok)} réussie${s(x.ok)} sur ${nombre(x.n)}` : `${nom} : aucune réponse`; return li; };
  function afficher() {
    const m = SU.lire(), t = calculer(m), jour = SU.aujourdhui();
    $("#st-chargement").hidden = true; $("#st-moi").hidden = false;
    const c = SU.session();
    $("#st-compte").textContent = !MC || !MC.disponible ? "Vos statistiques sont gardées sur cet appareil." : !c ? "Vos statistiques sont gardées sur cet appareil. Avec un compte, elles vous suivent d'un appareil à l'autre."
      : SU.ouvert === false ? "Vos statistiques sont gardées sur cet appareil ; la synchronisation entre appareils ouvrira bientôt." : "Vos statistiques, visibles par vous seulement, vous suivent d'un appareil à l'autre.";
    const defi = Math.max(serie(m.defi), serie(m.defiE)), L = SU.lecture(m, R);
    $("#st-tuiles").replaceChildren(...[["Lecture du guide", `${nombre(L.lues)} / ${nombre(L.total)}`, `section${s(L.lues)} lue${s(L.lues)}${L.finis ? `, ${nombre(L.finis)} sujet${s(L.finis)} au complet` : ""}`], ["Réponses", nombre(t.n), t.vues ? `${nombre(t.vues)} question${s(t.vues)} vue${s(t.vues)}` : ""], ["Réussite", t.n ? pct(t.ok, t.n) + " %" : "–", t.n ? `${nombre(t.ok)} réussie${s(t.ok)}` : ""],
      ["Sujets commencés", `${t.sujets.size} / ${B.sujets.length}`, t.maitrisees ? `${nombre(t.maitrisees)} question${s(t.maitrisees)} maîtrisée${s(t.maitrisees)}` : ""], ["Série du défi", defi, `jour${s(defi)} de suite`]]
      .map(([a, b, d]) => { const x = el("div", "st-tuile"), v = el("dd", "", b); if (d) v.append(el("small", "", d)); x.append(el("dt", "", a), v); return x; }));

    // Activité : 30 jours, une colonne par jour ; toucher ou survoler un jour l'écrit sous le graphique.
    const jours = Array.from({ length: 30 }, (_, k) => SU.plusJours(jour, k - 29)), val = jours.map(j => m.jours[j] || [0, 0]), max = Math.max(1, ...val.map(v => v[0])), total = val.reduce((a, v) => a + v[0], 0), actifs = val.filter(v => v[0]).length;
    const resume = total ? `${nombre(total)} réponse${s(total)} en ${actifs} jour${s(actifs)} d'étude ; ${nombre(max)} au plus en un jour.` : "Aucune réponse ces 30 derniers jours.", note = $("#st-jours-note");
    note.textContent = resume;
    $("#st-jours").replaceChildren(...jours.map((j, k) => {
      const b = el("button", "st-jour"), i = el("i"), txt = `${jourLisible(j)} : ${val[k][0] ? `${nombre(val[k][0])} réponse${s(val[k][0])}, ${pct(val[k][1], val[k][0])} % réussies` : "aucune réponse"}`;
      b.type = "button"; b.setAttribute("aria-label", txt); i.style.setProperty("--h", val[k][0] ? Math.max(4, Math.round(100 * val[k][0] / max)) + "%" : "0%"); b.append(i);
      for (const e of ["mouseenter", "focus", "click"]) b.addEventListener(e, () => { note.textContent = txt; });
      for (const e of ["mouseleave", "blur"]) b.addEventListener(e, () => { note.textContent = resume; });
      return b;
    }));
    $("#st-axe").replaceChildren(el("span", "", jourLisible(jours[0])), el("span", "", "Aujourd'hui"));

    const nomDe = id => (B.sujets.find(x => x.id === id) || {}).titre || id;
    const faibles = [...t.sujets].filter(([, x]) => x.n >= 5 && x.ok < x.n).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n || b[1].n - a[1].n).slice(0, 5);
    $("#st-revoir-note").textContent = faibles.length ? "Les sujets où votre réussite est la plus basse (au moins 5 réponses)." : "Répondez à au moins 5 questions d'un sujet pour voir ici ceux à revoir.";
    $("#st-revoir").replaceChildren(...faibles.map(([id, x]) => { const li = el("li"), d = el("div"), b = barre(nomDe(id), `${nombre(x.n)} réponses`, x), a = el("a", "", "Réviser");
      d.className = "st-barre"; d.title = b.title; d.append(...b.childNodes); const g = R.sujets[id], lire = el("a", "", "Lire"); if (g) { lire.href = `/cmfc/guide/${g.slug}/`; lire.setAttribute("aria-label", "Lire dans le guide : " + nomDe(id)); } a.href = "/cmfc/#reviser-" + encodeURIComponent(id); a.setAttribute("aria-label", "Réviser : " + nomDe(id)); li.append(d, ...(g ? [lire] : []), a); return li; }));
    SU.sectionsFaibles(m, 6).then(l => SU.remplirRelire($("#st-relire"), l));
    const vide = { n: 0, ok: 0 }, groupe = (sel, def, vals) => $(sel).replaceChildren(...Object.entries(def).map(([k, d]) => barre(d.nom, `(${d.poids} %)`, vals[k] || vide)));
    groupe("#st-phases", B.phases, t.phases); groupe("#st-milieux", B.milieux, t.milieux);
    const totaux = new Map(); for (const q of Q.values()) totaux.set(q.sujet, (totaux.get(q.sujet) || 0) + 1);
    $("#st-sujets-resume").textContent = `Tous les sujets (${B.sujets.length})`;
    $("#st-sujets").replaceChildren(...B.sujets.map(x => { const v = t.sujets.get(x.id) || { n: 0, ok: 0, vues: 0 }, tr = el("tr"), h = el("th", "", x.titre); h.scope = "row";
      tr.append(h, el("td", "", `${v.vues} / ${totaux.get(x.id) || 0}`), el("td", "", nombre(v.n)), el("td", "", v.n ? pct(v.ok, v.n) + " %" : "–")); return tr; }));

    $("#st-bloc-examens").hidden = !m.examens.length;
    $("#st-examens").replaceChildren(...m.examens.slice().reverse().slice(0, 10).map(x => { const li = el("li"), g = el("span", "", jourLisible(x.j) + " ");
      g.append(el("small", "", `· ${x.pts} / ${x.max} points en ${Math.round(x.sec / 60)} min`)); li.append(g, el("b", "", pct(x.pts, x.max) + " %")); return li; }));
    const duels = Object.values(m.duels), nb = r => duels.filter(d => d.r === r).length;
    $("#st-duels-note").textContent = duels.length ? `${nombre(duels.length)} duel${s(duels.length)} : ${nb("v")} victoire${s(nb("v"))}, ${nb("d")} défaite${s(nb("d"))}, ${nb("n")} égalité${s(nb("n"))}.` : "Aucun duel pour l'instant.";
    $("#st-duels").replaceChildren(...duels.slice().reverse().sort((a, b) => b.j.localeCompare(a.j)).slice(0, 10).map(d => { const li = el("li"), g = el("span", "", `${{ v: "Victoire", d: "Défaite", n: "Égalité" }[d.r] || ""} contre ${d.avec || "un adversaire"} `);
      g.append(el("small", "", `· ${d.sujet || "Tous les sujets"} · ${jourLisible(d.j)}`)); li.append(g, el("b", "", `${d.moi} à ${d.lui}`)); return li; }));
  }

  /* ---------- Classements ---------- */
  const sel = $("#st-epreuve"), compact = j => j.replace(/-/g, "");
  function epreuves() { const a = compact(SU.aujourdhui()), h = compact(SU.plusJours(SU.aujourdhui(), -1)); return [`defi-${a}`, `eclair-${a}`, `defi-${h}`, `eclair-${h}`, ...SU.PERMANENTES]; }
  let demande = 0;
  async function classement() {
    const h = decodeURIComponent(location.hash.slice(1)), l = epreuves(), e = l.includes(h) || SU.DU_JOUR.test(h) ? h : "duel-victoires", n = ++demande;
    if (!l.includes(e)) l.unshift(e);
    sel.replaceChildren(...l.map(x => { const o = el("option", "", SU.nomEpreuve(x)); o.value = x; return o; })); sel.value = e;
    const tab = $("#st-tableau"), vous = $("#st-vous"); vous.hidden = true;
    let liste;
    try {
      const ouvert = await SU.classementsOuverts(); if (n !== demande) return;
      $("#st-ferme").hidden = ouvert; $("#st-classement").hidden = !ouvert; if (!ouvert) return;
      tab.replaceChildren(el("li", "mc-attente", "Chargement…")); liste = await SU.classement(e);
    } catch (x) { if (n === demande) { $("#st-classement").hidden = false; tab.replaceChildren(el("li", "mc-attente", "Le classement n'a pas pu être joint. Réessayez dans un moment.")); } return; }
    if (n !== demande) return;
    const c = SU.session(), moi = c && c.uid;
    if (!liste.length) tab.replaceChildren(el("li", "mc-attente", "Personne encore. Le premier score sera le vôtre ?"));
    else tab.replaceChildren(...liste.map(x => { const r = 1 + liste.filter(y => y.s > x.s).length, m = x.uid === moi, li = el("li", `mc-ligne mc-r${r}${m ? " mc-c-moi" : ""}`), a = el("span"), v = el("span", "mc-score", nombre(x.s));
      a.innerHTML = MC.avatar(x.a, "petit"); v.append(el("small", "", SU.unite(e, x.s))); li.append(el("span", "mc-rang", r), a, el("span", "mc-nom", String(x.p || "?").slice(0, 16) + (m ? " (vous)" : "")), v); return li; }));
    if (moi && !liste.some(x => x.uid === moi)) try {
      const x = await MC.requete("GET", `cmfc/classement/${e}/${moi}`); if (!x || n !== demande) return;
      const r = await SU.rang(e, x.s); if (n === demande) { vous.hidden = false; vous.textContent = `Vous : ${r.rang}${r.rang === 1 ? "er" : "e"} sur ${r.total} · ${nombre(x.s)} ${SU.unite(e, x.s)}`; }
    } catch (x) { /* rien */ }
  }
  sel.addEventListener("change", () => { history.replaceState(null, "", "#" + sel.value); classement(); });
  addEventListener("hashchange", classement);

  Promise.all([fetch("/cmfc/banque.json").then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }), SU.chargerRenvois()]).then(([b, rv]) => { B = b; R = rv; Q = new Map([...b.questions, ...b.eclair].map(q => [q.id, q])); afficher(); })
    .catch(() => { $("#st-chargement").textContent = "Les statistiques n'ont pas pu être chargées. Vérifiez la connexion, puis rechargez la page."; });
  document.addEventListener("morand-cmfc-synchro", () => { if (B) afficher(); });
  document.addEventListener("morand-cmfc-classements", classement);
  let compte = JSON.stringify((SU.session() || {}).uid || null);
  document.addEventListener("morand-compte", () => { const n = JSON.stringify((SU.session() || {}).uid || null); if (n !== compte) { compte = n; if (B) afficher(); classement(); } });
  if (!MC || !MC.disponible) $("#st-ferme").hidden = false; else classement();
})();
