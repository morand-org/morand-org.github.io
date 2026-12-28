/* Guide de lecture CMFC (Morand) : outil principal de la section ; sections lues (gardées avec le progrès de la section, donc avec le compte), plan qui suit la lecture,
   recherche dans tout le guide et sections à relire selon les erreurs. Pages construites par outils/cmfc/guide/construire-guide.mjs. */
(function () {
  "use strict";
  const SU = window.CmfcSuivi, $ = s => document.querySelector(s), tous = s => [...document.querySelectorAll(s)], sujet = document.body.dataset.sujet;
  const el = (n, c, t) => { const e = document.createElement(n); if (c) e.className = c; if (t !== undefined) e.textContent = t; return e; };
  const s = n => n > 1 ? "s" : "";

  /* ---------- Un sujet ---------- */
  function lues() {
    const l = SU.lire().lus || {}, b = tous("[data-lu]"); let n = 0;
    for (const x of b) { const oui = l[sujet + "#" + x.dataset.lu] > 0; n += oui; x.setAttribute("aria-pressed", String(oui)); x.textContent = oui ? "Section lue" : "Marquer comme lue"; const p = $(`[data-plan="${x.dataset.lu}"]`); p.classList.toggle("gl-vu", oui); }
    $("[data-lu-total]").textContent = `${n} lue${s(n)} sur ${b.length} · ${SU.partLue(n, b.length)}\u00a0%`; $("[data-lu-piste]").style.setProperty("--p", 100 * n / b.length + "%");
  }
  if (sujet) {
    for (const b of tous("[data-lu]")) b.addEventListener("click", () => { SU.marquerLu(sujet, b.dataset.lu, b.getAttribute("aria-pressed") !== "true"); lues(); });
    lues();
    if (matchMedia("(max-width: 900px)").matches) $(".gl-plan").open = false;
    const plan = new Map(tous(".gl-plan a").map(a => [a.hash.slice(1), a])), secs = tous(".gl-section");
    const suivre = () => { let c = null; for (const x of secs) if (x.getBoundingClientRect().top < innerHeight * 0.35) c = x.id; for (const [k, a] of plan) if (k === c) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); };
    let t = 0; addEventListener("scroll", () => { if (!t) t = requestAnimationFrame(() => { t = 0; suivre(); }); }, { passive: true }); suivre();
    $(".gl-plan nav").addEventListener("click", e => { if (e.target.closest("a") && matchMedia("(max-width: 900px)").matches) $(".gl-plan").open = false; });
    document.addEventListener("morand-cmfc-synchro", lues);
    return;
  }

  /* ---------- Accueil du guide ---------- */
  function progres() {
    const v = SU.lire().lus || {}, l = Object.keys(v).filter(k => v[k] > 0), par = {}, total = Number(document.body.dataset.total); let n = 0;
    for (const k of l) par[k.slice(0, 3)] = (par[k.slice(0, 3)] || 0) + 1;
    for (const li of tous(".gl-sujets [data-id]")) { const m = Math.min(par[li.dataset.id] || 0, Number(li.dataset.n)); n += m; SU.jauge(li.querySelector(".gl-su-j"), m, Number(li.dataset.n)); }
    SU.chargerRenvois().then(R => { const [x] = Object.keys(R.sujets).length ? SU.lecture(SU.lire(), R).suite : [], b = $("[data-reprendre]"); if (x && n) { b.href = x.lien; b.textContent = `${x.lues ? "Reprendre" : "Lire ensuite"} : ${x.titre}`; } });
    // L'écoute en cours, sur cet appareil ou un autre du même compte.
    const e = SU.derniereEcoute(), bs = $("[data-reprendre-son]"), lien = e && $(`.gl-sujets [data-id="${e.sujet}"] a`); bs.hidden = !lien;
    if (lien) { const m = Math.floor(e.t / 60) % 60, h = Math.floor(e.t / 3600), z = x => String(x).padStart(2, "0"); bs.href = lien.getAttribute("href") + "#ecouter"; bs.textContent = `Reprendre l'écoute : ${lien.querySelector(".gl-su-t").textContent}, ${h ? h + ":" + z(m) : m}:${z(e.t % 60)}`; }
    const p = $("[data-progres]"); p.hidden = !n; if (n) { p.querySelector("p").textContent = `${n} section${s(n)} lue${s(n)} sur ${total} · ${SU.partLue(n, total)}\u00a0%`; p.querySelector("i").style.setProperty("--p", 100 * n / total + "%"); }
  }
  async function relire() {
    const l = await SU.sectionsFaibles(SU.lire(), 6); $("[data-relire]").hidden = !l.length;
    $("[data-relire] ol").replaceChildren(...l.map(x => { const li = el("li"), a = el("a", "", `${x.sujet} : ${x.titre}`); a.href = x.lien; a.append(el("small", "", `${x.n} question${s(x.n)} manquée${s(x.n)}`)); li.append(a); return li; }));
  }
  progres(); relire(); document.addEventListener("morand-cmfc-synchro", () => { progres(); relire(); });

  const plat = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/œ/g, "oe").replace(/[’]/g, "'");
  // Même longueur que le texte d'origine, pour surligner au bon endroit.
  const platExact = t => [...t].map(c => { const x = c.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); return x.length === c.length ? x : c; }).join("");
  const titres = new Map(tous(".gl-sujets [data-id]").map(li => [li.dataset.id, { t: li.querySelector(".gl-su-t").textContent, h: li.querySelector("a").getAttribute("href") }]));
  let index = null, enCours = 0;
  const charger = () => index || (index = fetch("/cmfc/guide/recherche.json").then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(l => l.map(([id, a, t, x]) => ({ id, a, t, x, p: platExact(x), pt: plat(titres.get(id).t + " " + t) }))).catch(e => { index = null; throw e; }));
  function extrait(x, mots) {
    const i = Math.max(0, Math.min(...mots.map(m => x.p.indexOf(m)).filter(k => k >= 0), x.p.length)), d = i >= x.p.length ? 0 : Math.max(0, i - 60), f = Math.min(x.x.length, d + 190), r = el("small");
    let k = d; if (d) r.append("… ");
    while (k < f) { let j = f, m = ""; for (const w of mots) { const y = x.p.indexOf(w, k); if (y >= 0 && y < j) { j = y; m = w; } } r.append(x.x.slice(k, j)); if (m) r.append(el("mark", "", x.x.slice(j, j + m.length))); k = m ? j + m.length : f; }
    if (f < x.x.length) r.append(" …"); return r;
  }
  async function chercher() {
    const q = $("#gl-q").value.trim(), n = ++enCours, mots = plat(q).split(/[^a-z0-9,.%]+/).filter(m => m.length > 1 && !["de", "la", "le", "les", "du", "des", "et", "en", "un", "une", "au"].includes(m)).map(m => m.length > 4 ? m.replace(/s$/, "") : m);
    const liste = $("#gl-resultats"), aucun = $("#gl-aucun");
    if (!mots.length) { liste.hidden = aucun.hidden = true; $("#gl-sujets").hidden = false; return; }
    let I; try { I = await charger(); } catch (e) { aucun.textContent = "La recherche n'a pas pu être chargée. Vérifiez la connexion, puis réessayez."; aucun.hidden = false; return; }
    if (n !== enCours) return;
    const r = I.map(x => { let p = 0; for (const m of mots) { const t = x.pt.includes(m), k = x.p.split(m).length - 1; if (!t && !k) return null; p += (t ? 6 : 0) + Math.min(4, k); } return { x, p }; }).filter(Boolean).sort((a, b) => b.p - a.p).slice(0, 30);
    $("#gl-sujets").hidden = true; liste.hidden = !r.length; aucun.hidden = false;
    aucun.textContent = r.length ? `${r.length}${r.length === 30 ? " premières" : ""} section${s(r.length)}` : `Aucune section ne contient « ${q} ». Essayez un seul mot, ou un synonyme.`;
    liste.replaceChildren(...r.map(({ x }) => { const li = el("li"), a = el("a", "", `${titres.get(x.id).t} : ${x.t}`); a.href = `${titres.get(x.id).h}#${x.a}`; a.append(extrait(x, mots)); li.append(a); return li; }));
  }
  let att = 0; $("#gl-q").addEventListener("input", () => { clearTimeout(att); att = setTimeout(chercher, 120); });
  $("#gl-q").addEventListener("focus", () => charger().catch(() => {}), { once: true });
  if ($("#gl-q").value) chercher();
})();
