/* Morand, Capitales : classement. Une épreuve à la fois (adresse : /capitales/classement/#épreuve), les 50 meilleurs joueurs,
   votre rang si vous êtes plus loin ; un administrateur peut retirer un joueur. Données : compte/compte.js (MorandCompte). */
(function () {
  "use strict";
  const C = window.MorandCompte, $ = s => document.querySelector(s);
  const QUIZ = {
    chrono: { "capitale-choix": "Capitales · choix multiples", "capitale-tape": "Capitales · réponse tapée", drapeau: "Drapeaux",
      "drapcap-choix": "Drapeaux et capitales · choix multiples", "drapcap-tape": "Drapeaux et capitales · réponse tapée" },
    serie: { "capitale-choix": "Capitales · choix multiples", "capitale-tape": "Capitales · réponse tapée", drapeau: "Drapeaux",
      "drapcap-choix": "Drapeaux et capitales · choix multiples", "drapcap-tape": "Drapeaux et capitales · réponse tapée", carte: "Épingle sur la carte" },
    duel: { victoires: "Victoires", points: "Points marqués" },
  };
  const DEFAUT = "chrono-capitale-choix-120";
  const place = r => r === 1 ? "1<sup>er</sup>" : `${r}<sup>e</sup>`;
  let demande = 0;

  // Épreuve ↔ réglages
  function lireEpreuve(e) {
    if (!C.EPREUVES.includes(e)) e = DEFAUT;
    const p = e.split("-"), type = p[0];
    if (type === "chrono") return { e, type, quiz: p.slice(1, -1).join("-"), duree: p[p.length - 1] };
    return { e, type, quiz: p.slice(1).join("-"), duree: null };
  }
  function epreuveChoisie() {
    const type = $("[name=mc-type]:checked").value, quiz = $("#mc-quiz").value;
    return type === "chrono" ? `chrono-${quiz}-${$("[name=mc-duree]:checked").value}` : `${type}-${quiz}`;
  }
  function remplirQuiz(type, quiz) {
    const o = QUIZ[type];
    $("#mc-quiz").innerHTML = Object.entries(o).map(([v, n]) => `<option value="${v}">${C.esc(n)}</option>`).join("");
    $("#mc-quiz").value = o[quiz] ? quiz : Object.keys(o)[0];
    $("#mc-duree").hidden = type !== "chrono";
  }
  function regle(r) {
    if (r.type === "chrono") return `Bonnes réponses en ${Number(r.duree) / 60} minutes.`;
    if (r.type === "serie") return r.quiz === "carte" ? "Capitales épinglées de suite, sans faute." : "Bonnes réponses de suite, sans faute.";
    return r.quiz === "victoires" ? "Duels gagnés, au total." : "Points marqués en duel, au total.";
  }

  async function charger() {
    const r = lireEpreuve(decodeURIComponent(location.hash.slice(1)));
    $(`[name=mc-type][value=${r.type}]`).checked = true;
    remplirQuiz(r.type, r.quiz);
    if (r.duree) $(`[name=mc-duree][value="${r.duree}"]`).checked = true;
    $("#mc-epreuve").textContent = C.nomEpreuve(r.e);
    $("#mc-regle").textContent = regle(r);
    const n = ++demande, s = C.session(), moi = s && s.uid, tab = $("#mc-tableau"), vous = $("#mc-vous"), msg = $("#mc-message");
    tab.innerHTML = `<li class="mc-attente">Chargement…</li>`; vous.hidden = true; msg.hidden = true;
    let liste;
    try { liste = await C.lireClassement(r.e, 50); }
    catch (err) { if (n !== demande) return; tab.innerHTML = ""; msg.hidden = false; msg.textContent = "Le classement n'a pas pu être joint. Réessayez dans un moment."; return; }
    if (n !== demande) return;
    if (!liste.length) { tab.innerHTML = `<li class="mc-attente">Personne encore. Le premier score sera le vôtre ?</li>`; }
    else {
      tab.innerHTML = liste.map(j => {
        const rang = 1 + liste.filter(x => x.s > j.s).length, cMoi = j.uid === moi;
        return `<li class="mc-ligne mc-r${rang}${cMoi ? " mc-c-moi" : ""}"><span class="mc-rang">${rang}</span>${C.avatar(j.a, "petit")}`
          + `<span class="mc-nom">${C.esc(j.p || "?")}${cMoi ? " (vous)" : ""}</span><span class="mc-score">${j.s}<small>${C.esc(C.unite(r.e, j.s).replace(/^\d+\s*/, ""))}</small></span>`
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
  for (const x of document.querySelectorAll("[name=mc-duree]")) x.addEventListener("change", choisir);
  $("#mc-quiz").addEventListener("change", choisir);
  addEventListener("hashchange", charger);
  // Admin : retirer un joueur (tout le classement, sans retour possible)
  $("#mc-tableau").addEventListener("click", async e => {
    const b = e.target.closest("[data-retirer]"); if (!b) return;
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
