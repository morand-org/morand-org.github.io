/* Examen CMFC (Morand) : relecture des questions par un médecin (audit du 25 déc. 2026). Page sans lien depuis le site.
   Une question : approuver, ou noter ce qui est à corriger. Tout reste sur l'appareil ; le fichier téléchargé est reporté dans la banque par
   outils/cmfc/appliquer-relecture.mjs. L'empreinte du texte accompagne chaque relecture : une question modifiée depuis est à relire. */
(() => {
  "use strict";
  const $ = s => document.querySelector(s), SU = window.CmfcSuivi, CLE = "morand-cmfc-relecture", FORMAT = "morand-cmfc-relecture-1";
  const typo = t => String(t).replace(/ (?=[?!:;%»])/g, "\u00a0").replace(/« /g, "«\u00a0");
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = typo(txt); return e; };
  const lire = () => { try { const x = JSON.parse(localStorage.getItem(CLE)); return x && typeof x === "object" && !Array.isArray(x) ? x : {}; } catch (e) { return {}; } };
  const ecrire = r => { try { localStorage.setItem(CLE, JSON.stringify(r)); return true; } catch (e) { $("#rl-message").textContent = "L'appareil n'a pas pu garder cette relecture. Téléchargez le fichier maintenant."; return false; } };
  const s = n => n > 1 ? "s" : "";
  let B, Q, charger, liste = [], i = 0, demande = 0;

  // Les traitements et les urgences d'abord, puis le reste ; les questions d'un même cas restent ensemble, dans leur ordre.
  const priorite = q => (q.phase === "prise_en_charge" ? 0 : 2) + (q.cas && ["urgence", "hopital"].includes(B.cas[q.cas].milieu) ? 0 : 1);
  function composer() {
    const r = lire(), su = $("#rl-sujet").value, f = $("#rl-format").value, e = $("#rl-etat").value, rang = new Map();
    for (const q of [...B.questions, ...B.eclair]) { const k = q.cas || q.id; rang.set(k, Math.min(rang.get(k) ?? 9, priorite(q))); }
    liste = [...B.questions, ...B.eclair].filter(q => (!su || q.sujet === su) && (!f || (q.format === "eclair") === (f === "eclair")) && (e === "reste" ? !r[q.id] && !q.relue : r[q.id] && r[q.id].v === e))
      .map((q, n) => [q, rang.get(q.cas || q.id), n]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => x[0].id);
    i = 0; montrer();
  }
  function bilan() {
    const r = Object.values(lire()), oui = r.filter(x => x.v === "oui").length, non = r.length - oui, total = Q.size, deja = [...Q.values()].filter(q => q.relue).length;
    $("#rl-compte").textContent = `${liste.length} question${s(liste.length)} pour ce choix${liste.length ? ` · ${i + 1} / ${liste.length}` : ""}`;
    $("#rl-bilan").textContent = typo(`${oui} approuvée${s(oui)}, ${non} à corriger, sur ${total} questions${deja ? ` (${deja} déjà marquées « relue »)` : ""}.`);
    $("#rl-telecharger").disabled = !r.length;
  }
  async function montrer(focus) {
    const n = ++demande, id = liste[i]; bilan();
    $("#rl-vide").hidden = !!id; $("#rl-carte").hidden = !id; if (!id) return;
    const q = Q.get(id); $("#rl-carte").setAttribute("aria-busy", "true"); for (const b of document.querySelectorAll(".rl-actions button")) b.disabled = true;
    try { await charger([q.sujet]); } catch (e) { if (n === demande) { $("#rl-carte").hidden = true; $("#rl-message").textContent = "La question n'a pas pu être chargée. Vérifiez la connexion."; } return; }
    if (n !== demande) return;
    const r = lire()[id], su = B.sujets.find(x => x.id === q.sujet), c = q.cas && B.cas[q.cas], change = r && r.e !== q.empreinte;
    $("#rl-meta").textContent = typo([su.titre, c ? `${B.milieux[c.milieu].nom}, question ${c.questions.indexOf(id) + 1} sur ${c.questions.length}` : "Éclair", B.phases[q.phase].nom, id, change ? "modifiée depuis votre relecture" : ""].filter(Boolean).join(" · "));
    $("#rl-cas").hidden = !c; $("#rl-vignette").textContent = c ? typo(c.vignette) : "";
    $("#rl-suite").replaceChildren(...(c ? c.questions.slice(0, c.questions.indexOf(id)).map(x => Q.get(x).info).filter(Boolean) : []).map(t => el("li", "", t)));
    $("#rl-enonce").textContent = typo(q.enonce);
    $("#rl-choix").replaceChildren(...q.choix.map((t, k) => { const bon = q.bonnes.includes(k), li = el("li", bon ? "rl-bon" : "", t), p = (q.pourquoi_pas || {})[k]; if (bon) li.append(" ", el("b", "", "Bonne réponse")); if (p) li.append(el("small", "", p)); return li; }));
    $("#rl-explication").textContent = typo(q.explication);
    $("#rl-plus").replaceChildren(...[["Perle de sécurité", q.perle], ["Au Québec", q.nuance_qc]].filter(x => x[1]).flatMap(([t, x]) => [el("h3", "", t), el("p", "", x)]));
    $("#rl-objectifs").replaceChildren(...q.objectifs.map(o => el("p", "", [B.objectifs[o].element, B.objectifs[o].sous].filter(Boolean).join(" "))));
    $("#rl-sources").replaceChildren(...q.sources.map(x => { const e = B.extraits[x.extrait], src = B.sources[e.source], li = el("li"), a = el("a", "", src.titre);
      a.href = src.lien; a.target = "_blank"; a.rel = "noopener"; li.append(a, typo(` · ${src.organisme} · ${src.annee}`), ...e.citation.map(t => el("blockquote", "", `« ${t} »`))); return li; }));
    $("#rl-note").value = r && r.note || "";
    $("#rl-carte").removeAttribute("aria-busy"); $("#rl-oui").disabled = $("#rl-non").disabled = false; $("#rl-passer").disabled = i + 1 >= liste.length; $("#rl-avant").disabled = !i;
    if (focus) { $("#rl-enonce").focus({ preventScroll: true }); $("#rl-carte").scrollIntoView({ block: "start" }); }
    if (liste[i + 1]) charger([Q.get(liste[i + 1]).sujet]).catch(() => {});
  }
  function noter(v) {
    const id = liste[i], q = Q.get(id), note = $("#rl-note").value.trim(), r = lire();
    if (v === "non" && !note) { $("#rl-message").textContent = ""; $("#rl-note").focus(); $("#rl-note").placeholder = "Dites en quelques mots ce qui est inexact."; return; }
    r[id] = { v, e: q.empreinte, j: SU.aujourdhui(), ...(note ? { note } : {}) }; if (!ecrire(r)) return;
    if (i + 1 < liste.length) i++; else return composer();
    montrer(true);
  }
  $("#rl-oui").addEventListener("click", () => noter("oui")); $("#rl-non").addEventListener("click", () => noter("non"));
  $("#rl-passer").addEventListener("click", () => { if (i + 1 < liste.length) { i++; montrer(true); } });
  $("#rl-avant").addEventListener("click", () => { if (i) { i--; montrer(true); } });
  for (const x of ["#rl-sujet", "#rl-format", "#rl-etat"]) $(x).addEventListener("change", composer);
  $("#rl-telecharger").addEventListener("click", () => {
    const u = URL.createObjectURL(new Blob([JSON.stringify({ format: FORMAT, date: SU.aujourdhui(), questions: lire() }, null, 1)], { type: "application/json" })), a = el("a");
    a.href = u; a.download = `relecture-cmfc-${SU.aujourdhui()}.json`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000);
    $("#rl-message").textContent = "Fichier téléchargé.";
  });
  // Un fichier déjà téléchargé (autre appareil) : les relectures s'ajoutent ; la plus récente l'emporte.
  $("#rl-fichier").addEventListener("change", async e => {
    const f = e.target.files[0]; e.target.value = ""; if (!f) return;
    try {
      const d = JSON.parse(await f.text()); if (d.format !== FORMAT || typeof d.questions !== "object") throw new Error("format");
      const r = lire(); let n = 0;
      for (const [k, x] of Object.entries(d.questions)) if (Q.has(k) && x && ["oui", "non"].includes(x.v) && /^\d{4}-\d{2}-\d{2}$/.test(x.j) && /^[0-9a-f]{8}$/.test(x.e) && !(r[k] && r[k].j >= x.j)) { r[k] = { v: x.v, e: x.e, j: x.j, ...(x.note ? { note: String(x.note).slice(0, 1200) } : {}) }; n++; }
      ecrire(r); composer(); $("#rl-message").textContent = `${n} relecture${s(n)} ajoutée${s(n)}.`;
    } catch (x) { $("#rl-message").textContent = "Ce fichier n'est pas une relecture du CMFC."; }
  });
  SU.chargerBanque().then(x => {
    ({ B, Q, charger } = x);
    for (const su of B.sujets) { const o = el("option", "", su.titre); o.value = su.id; $("#rl-sujet").append(o); }
    $("#rl-chargement").textContent = ""; $("#rl-barre").hidden = $("#rl-fin").hidden = false; composer();
  }).catch(() => { $("#rl-chargement").textContent = "Les questions n'ont pas pu être chargées. Vérifiez la connexion, puis rechargez la page."; });
})();
