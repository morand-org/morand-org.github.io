/* Pièces communes aux pages qui ont leur propre moteur (/tdah/, /grossesse/) : ce qui a été reconnu dans la note collée, recherche d'un médicament,
   sections de la note au dossier. La lecture elle-même est dans visite/lecture.js. Rien n'est transmis ni conservé. */
(function (r) {
  "use strict";
  const M2 = r.MEDIC, MQ = r.MARQUES.nommer, maj = t => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
  function el(t, c, x) { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = MQ(String(x)); return n; }
  const bouton = (t, c) => { const b = el("button", c, t); b.type = "button"; return b; };
  /* « Celexa » écrit : le nom générique d'abord */
  function generique(t) { M2.trouver(t).filter(m => { const d = M2.P[m.id]; return !M2.net(t).includes(M2.net(d.n)) && !(t[m.i - 1] === "(" && M2.net(d.n).split(" ").some((w, i) => (!i || w.length > 8) && M2.net(t.slice(0, m.i)).includes(w))) && d.m.some(x => M2.net(x) === M2.net(m.mot)); }).sort((a, b) => b.i - a.i).forEach(m => { const d = M2.P[m.id], x = d.m.find(y => M2.net(y) === M2.net(m.mot)); t = t.slice(0, m.i) + (m.i ? d.n : maj(d.n)) + " (" + x + ")" + t.slice(m.f); }); return t; }
  const SECTIONS = [["ID", "Identification"], ["RC", "Raison de consultation"], ["ATT", "Attentes"], ["RX", "Médication pertinente"], ["ATCD", "ATCD pertinents"], ["ALL", "Allergies"], ["HDV", "Habitudes de vie"], ["HMA", "HMA"], ["EP", "Examen physique"], ["BIL", "Bilans"]];
  /* phrases de la note collée, section par section, dans l'ordre du dossier */
  const phrases = T => SECTIONS.map(([k, t]) => [k, t, (T[k] || []).map(x => k === "RX" ? generique(x) : k === "ID" ? x.replace(/^(homme|femme|[hf])\s?(\d+)\s?(?:ans|a)\b/i, (m, y, n) => (/^h/i.test(y) ? "Homme" : "Femme") + " de " + n + " ans") : x)]);
  /* l : [[libellé, extrait]] ; avis : ce qui reste à préciser */
  function recu(z, l, avis) {
    z.replaceChildren(...(avis || []).map(t => el("p", "avis-l", t))); if (!l.length) return z.append(el("p", "", "Rien de reconnu : remplir la visite plus bas."));
    const d = el("details", "v-lus"), u = el("ul"); d.append(el("summary", "", l.length + (l.length > 1 ? " éléments reconnus" : " élément reconnu")));
    l.forEach(([t, x]) => { const i = el("li"); i.append(el("b", "", t)); if (x) { const e = el("p", "mini"); e.textContent = "« " + x + " »"; i.append(e); } u.append(i); }); d.append(u); z.append(d);
  }
  /* recherche et liste de médicaments. o : boite, impact(id) → [textes], change(). Rend la liste, ajouter, retirer, vider, peindre */
  function medicaments(o) {
    const l = [], b = o.boite, lab = el("label", "v-rech"), i = document.createElement("input"), t = el("div", "v-trouve"), u = el("ul", "v-rx"); i.type = "search"; i.autocomplete = "off"; i.placeholder = "Nom générique ou commercial"; i.className = "v-cherche"; lab.append(el("span", "", "Chercher un médicament"), i); b.append(lab, t, u);
    const nom = m => maj(M2.P[m.id].n) + (m.dose ? " " + m.dose : "");
    const chercher = () => t.replaceChildren(...M2.chercher(i.value).filter(x => !l.some(m => m.id === x.id)).slice(0, 6).map(x => { const y = bouton(maj(x.n)); y.dataset.id = x.id; return y; }));
    const peindre = () => u.replaceChildren(...l.map(m => { const li = el("li"), y = bouton("Retirer"); y.dataset.oterRx = m.id; y.setAttribute("aria-label", "Retirer " + nom(m)); li.append(el("span", "", nom(m)), y); o.impact(m.id).forEach(x => li.append(el("p", "mini", x))); return li; }));
    const ajouter = (id, dose, lu) => { if (!M2.P[id] || l.some(m => m.id === id)) return false; l.push({ id, dose: dose || "", lu: !!lu }); return true; }, retirer = id => { const k = l.findIndex(m => m.id === id); if (k >= 0) l.splice(k, 1); };
    const fini = () => { i.value = ""; chercher(); peindre(); o.change(); };
    /* le formulaire de la page n'a pas à relire cette recherche */
    i.addEventListener("input", e => { e.stopPropagation(); chercher(); }); i.addEventListener("change", e => e.stopPropagation());
    i.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); const y = t.querySelector("button"); if (y) y.click(); } });
    t.addEventListener("click", e => { const y = e.target.closest("button"); if (y) { ajouter(y.dataset.id); fini(); i.focus({ preventScroll: true }); } });
    u.addEventListener("click", e => { const y = e.target.closest("button"); if (y) { retirer(y.dataset.oterRx); fini(); i.focus({ preventScroll: true }); } });
    return { liste: l, nom, ajouter, retirer, peindre, vider: () => { l.length = 0; i.value = ""; chercher(); peindre(); } };
  }
  r.COLLER = { recu, medicaments, phrases, generique, SECTIONS };
})(window);
