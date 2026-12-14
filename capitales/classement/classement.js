/* Morand, Géographie : classement. Une épreuve à la fois (adresse : /capitales/classement/#épreuve), les 50 meilleurs joueurs,
   votre rang si vous êtes plus loin (compte, ou invité du duel déjà au classement) ; un administrateur peut retirer un joueur.
   Données : compte/compte.js (MorandCompte).
   « Du jour » : Palette et Défi du jour d'aujourd'hui ou d'hier (date de l'Est), une partie par joueur.
   Toucher un joueur ouvre son profil : portrait, pseudo et bilan des duels (public). Onglet Duels : « N parties · X % » sous chaque nom. */
(function () {
  "use strict";
  const C = window.MorandCompte, $ = s => document.querySelector(s);
  const QUIZ = {
    jour: { defi: "Défi du jour", palette: "Palette" },
    chrono: { "capitale-choix": "Capitales · choix multiples", "capitale-tape": "Capitales · réponse tapée", drapeau: "Drapeaux",
      "drapcap-choix": "Drapeaux et capitales · choix multiples", "drapcap-tape": "Drapeaux et capitales · réponse tapée", silhouette: "Silhouettes" },
    serie: { "capitale-choix": "Capitales · choix multiples", "capitale-tape": "Capitales · réponse tapée", drapeau: "Drapeaux",
      "drapcap-choix": "Drapeaux et capitales · choix multiples", "drapcap-tape": "Drapeaux et capitales · réponse tapée", silhouette: "Silhouettes", carte: "Épingle sur la carte" },
    duel: { victoires: "Victoires", points: "Points marqués" },
  };
  // Date de l'Est (AAAAMMJJ) d'aujourd'hui (0) ou d'hier (1).
  const dateEst = (recul = 0) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit" })
    .format(new Date(Date.now() - recul * 864e5)).replace(/-/g, "");
  const DEFAUT = "chrono-capitale-choix-120";
  const place = r => r === 1 ? "1<sup>er</sup>" : `${r}<sup>e</sup>`;
  let demande = 0, demandeProfil = 0;

  // Épreuve ↔ réglages
  function lireEpreuve(e) {
    const j = C.DU_JOUR.exec(e);
    if (j) return { e, type: "jour", quiz: j[1], duree: null, jour: e.slice(-8) === dateEst(1) ? "1" : e.slice(-8) === dateEst() ? "0" : null };
    if (!C.EPREUVES.includes(e)) e = DEFAUT;
    const p = e.split("-"), type = p[0];
    if (type === "chrono") return { e, type, quiz: p.slice(1, -1).join("-"), duree: p[p.length - 1] };
    return { e, type, quiz: p.slice(1).join("-"), duree: null };
  }
  function epreuveChoisie() {
    const type = $("[name=mc-type]:checked").value, quiz = $("#mc-quiz").value;
    if (type === "jour") return `${quiz}-${dateEst(Number($("[name=mc-jour]:checked").value))}`;
    return type === "chrono" ? `chrono-${quiz}-${$("[name=mc-duree]:checked").value}` : `${type}-${quiz}`;
  }
  function remplirQuiz(type, quiz) {
    const o = QUIZ[type];
    $("#mc-quiz").innerHTML = Object.entries(o).map(([v, n]) => `<option value="${v}">${C.esc(n)}</option>`).join("");
    $("#mc-quiz").value = o[quiz] ? quiz : Object.keys(o)[0];
    $("#mc-duree").hidden = type !== "chrono";
    $("#mc-jour").hidden = type !== "jour";
  }
  function regle(r) {
    if (r.type === "jour") return r.quiz === "palette" ? "Moins d'essais d'abord, puis le temps." : "Bonnes réponses sur 10 d'abord, puis le temps.";
    if (r.type === "chrono") return `Bonnes réponses en ${Number(r.duree) / 60} minutes.`;
    if (r.type === "serie") return r.quiz === "carte" ? "Capitales épinglées de suite, sans faute." : "Bonnes réponses de suite, sans faute.";
    return r.quiz === "victoires" ? "Duels gagnés, au total." : "Points marqués en duel, au total.";
  }

  async function charger() {
    const r = lireEpreuve(decodeURIComponent(location.hash.slice(1)));
    $(`[name=mc-type][value=${r.type}]`).checked = true;
    remplirQuiz(r.type, r.quiz);
    if (r.duree) $(`[name=mc-duree][value="${r.duree}"]`).checked = true;
    if (r.type === "jour") { for (const x of document.querySelectorAll("[name=mc-jour]")) x.checked = x.value === r.jour; }
    $("#mc-epreuve").textContent = C.nomEpreuve(r.e);
    $("#mc-regle").textContent = regle(r);
    const g = C.invite && C.invite(), n = ++demande, s = C.session() || (g && g.profil ? g : null), moi = s && s.uid, tab = $("#mc-tableau"), vous = $("#mc-vous"), msg = $("#mc-message");
    tab.innerHTML = `<li class="mc-attente">Chargement…</li>`; vous.hidden = true; msg.hidden = true;
    let liste, fiches = {}, victoires = new Map();
    // Duels : le bilan de chacun (fiches publiques) et, pour l'onglet des points, ses victoires.
    const extra = r.type === "duel" ? Promise.all([C.fiches().catch(() => ({})),
      r.quiz === "points" ? C.lireClassement("duel-victoires", 1000).catch(() => []) : []]) : null;
    try { liste = await C.lireClassement(r.e, 50); if (extra) { const [f, v] = await extra; fiches = f; for (const x of v) victoires.set(x.uid, x.s); } }
    catch (err) { if (n !== demande) return; tab.innerHTML = ""; msg.hidden = false; msg.textContent = "Le classement n'a pas pu être joint. Réessayez dans un moment."; return; }
    if (n !== demande) return;
    if (!liste.length) { tab.innerHTML = `<li class="mc-attente">Personne encore. Le premier score sera le vôtre ?</li>`; }
    else {
      const ligneBilan = j => {
        if (r.type !== "duel") return "";
        const f = fiches[j.uid], V = r.quiz === "victoires" ? j.s : victoires.has(j.uid) ? victoires.get(j.uid) : f ? f.v : 0;
        const t = C.texteBilan(C.bilanDe(f, V, r.quiz === "points" ? j.s : 0));
        return t ? `<small class="mc-bilan-ligne">${C.esc(t)}</small>` : "";
      };
      tab.innerHTML = liste.map(j => {
        const rang = 1 + liste.filter(x => x.s > j.s).length, cMoi = j.uid === moi, a = C.affiche(r.e, j.s);
        return `<li class="mc-ligne mc-r${rang}${cMoi ? " mc-c-moi" : ""}"><span class="mc-rang">${rang}</span>${C.avatar(j.a, "petit")}`
          + `<span class="mc-qui"><button type="button" class="mc-nom" data-profil="${C.esc(j.uid)}" data-nom="${C.esc(j.p || "?")}" data-av="${C.esc(j.a || "")}"`
          + ` aria-haspopup="dialog">${C.esc(j.p || "?")}${cMoi ? " (vous)" : ""}</button>${ligneBilan(j)}</span>`
          + `<span class="mc-score">${C.esc(a.v)}<small>${C.esc(a.u)}</small></span>`
          + (s && s.admin && !cMoi ? `<button type="button" class="mc-retirer" data-retirer="${C.esc(j.uid)}" data-nom="${C.esc(j.p || "?")}">Retirer du classement</button>` : "") + `</li>`;
      }).join("");
    }
    // Vous êtes plus loin que les 50 premiers
    const mien = s && s.profil && s.profil.scores && s.profil.scores[r.e];
    if (mien > 0 && !liste.some(j => j.uid === moi) && !s.banni) {
      try { const x = await C.rang(r.e, mien); if (n === demande) { vous.hidden = false; vous.innerHTML = `Vous : ${place(x.rang)} sur ${x.total} · ${C.esc(C.unite(r.e, mien))}`; } } catch (err) { /* rien */ }
    }
  }

  // Réglages → adresse → tableau
  const choisir = () => { const e = epreuveChoisie(); if (location.hash.slice(1) !== e) history.replaceState(null, "", "#" + e); charger(); };
  for (const x of document.querySelectorAll("[name=mc-type]")) x.addEventListener("change", () => { remplirQuiz(x.value, $("#mc-quiz").value); choisir(); });
  for (const x of document.querySelectorAll("[name=mc-duree], [name=mc-jour]")) x.addEventListener("change", choisir);
  $("#mc-quiz").addEventListener("change", choisir);
  addEventListener("hashchange", charger);
  // Profil d'un joueur : portrait, pseudo et bilan des duels.
  const dlg = $("#mc-profil-dlg");
  async function ouvrirProfil(b) {
    const n = ++demandeProfil, zone = $("#mc-profil-bilan");
    $("#mc-profil-av").innerHTML = C.avatar(b.dataset.av, "grand");
    $("#mc-profil-nom").textContent = b.dataset.nom;
    zone.innerHTML = `<p class="mc-bilan-vide">Chargement…</p>`;
    if (!dlg.open) dlg.showModal();
    try { const x = await C.bilan(b.dataset.profil); if (n === demandeProfil) C.afficherBilan(zone, x); }
    catch (err) { if (n === demandeProfil) zone.innerHTML = `<p class="mc-bilan-vide">Le profil n'a pas pu être joint. Réessayez dans un moment.</p>`; }
  }
  $("#mc-profil-fermer").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });   // toucher hors de la fiche la ferme
  // Toucher une ligne ouvre le profil ; admin : retirer un joueur (tout le classement, sans retour possible)
  $("#mc-tableau").addEventListener("click", async e => {
    const b = e.target.closest("[data-retirer]");
    if (!b) { const l = e.target.closest(".mc-ligne"), q = l && l.querySelector("[data-profil]"); if (q) ouvrirProfil(q); return; }
    if (!confirm(`Retirer ${b.dataset.nom} de tout le classement ? Ce joueur ne pourra plus y revenir.`)) return;
    b.disabled = true;
    try { await C.retirer(b.dataset.retirer); charger(); } catch (err) { b.disabled = false; alert("Le retrait a échoué : réessayez."); }
  });

  if (!C.disponible) { $("#mc-ferme").hidden = false; $("#mc-choix").hidden = true; return; }
  charger();
  // Profil chargé (pseudo, admin) après l'ouverture : tableau à jour.
  const etat = () => { const s = C.session(); return s ? JSON.stringify([s.uid, s.admin, s.banni, s.profil]) : ""; };
  let vu = etat();
  document.addEventListener("morand-compte", () => { const n = etat(); if (n !== vu) { vu = n; charger(); } });
})();
