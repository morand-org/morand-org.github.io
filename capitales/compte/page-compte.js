/* Morand, Capitales : page « Mon compte ». Retour de Google, pseudo et portrait, mes classements, déconnexion, suppression. */
(function () {
  "use strict";
  const C = window.MorandCompte, $ = s => document.querySelector(s);
  const VUES = ["mc-attente", "mc-ferme", "mc-dehors", "mc-profil", "mc-moi"];
  let retour = null;   // page d'où l'on venait (après une première connexion)

  const montrer = id => { for (const v of VUES) $("#" + v).hidden = v !== id; };
  function message(texte, erreur) {
    const m = $("#mc-message");
    m.hidden = !texte; m.textContent = texte || ""; m.classList.toggle("mc-erreur", !!erreur);
  }
  const place = r => r === 1 ? "1<sup>er</sup>" : `${r}<sup>e</sup>`;

  // Galerie des 15 portraits (boutons radio : clavier et lecteurs d'écran compris).
  $("#mc-portraits").innerHTML = Object.entries(C.PORTRAITS).map(([id, nom]) =>
    `<label class="mc-portrait" title="${C.esc(nom)}"><input type="radio" name="mc-avatar" value="${id}"><img src="/capitales/compte/avatars/${id}.webp" alt="${C.esc(nom)}" width="240" height="240" decoding="async"></label>`).join("");

  function formulaire(modifier) {
    const s = C.session(), p = s && s.profil;
    montrer("mc-profil");
    $("#mc-profil-intro").textContent = modifier ? "Modifiez votre pseudo ou votre portrait : le classement suit." : "Bienvenue ! Choisissez un pseudo et un portrait : c'est ce qu'on verra au classement.";
    $("#mc-pseudo").value = p ? p.pseudo : "";
    for (const r of document.querySelectorAll("[name=mc-avatar]")) r.checked = !!(p && r.value === p.avatar);
    $("#mc-annuler").hidden = !modifier; $("#mc-sortir-form").hidden = !!modifier;
    $("#mc-enregistrer").textContent = modifier ? "Enregistrer" : "Créer mon profil";
    if (!modifier) $("#mc-pseudo").focus();
  }

  let demandeBilan = 0;
  async function profil() {
    const s = C.session(), p = s.profil;
    montrer("mc-moi");
    $("#mc-moi-avatar").innerHTML = C.avatar(p.avatar, "grand");
    $("#mc-moi-pseudo").textContent = p.pseudo;
    $("#mc-moi-statut").textContent = s.banni ? "Vous avez été retiré du classement. Votre progrès reste gardé d'un appareil à l'autre."
      : s.admin ? "Progrès gardé d'un appareil à l'autre · administrateur : vous pouvez retirer un joueur depuis le classement."
      : "Progrès gardé d'un appareil à l'autre.";
    $("#mc-uid").textContent = `Identifiant du compte : ${s.uid}`;
    const zone = $("#mc-bilan"), n = ++demandeBilan;
    if (!zone.firstChild) zone.innerHTML = `<p class="mc-bilan-vide">Chargement…</p>`;
    C.bilan(s.uid).then(b => { if (n === demandeBilan) C.afficherBilan(zone, b); },
      () => { if (n === demandeBilan) zone.innerHTML = `<p class="mc-bilan-vide">Le bilan n'a pas pu être joint. Réessayez dans un moment.</p>`; });
    const liste = $("#mc-scores"), scores = Object.entries(p.scores || {}).filter(([e, v]) => C.EPREUVES.includes(e) && v > 0)
      .sort((a, b) => C.EPREUVES.indexOf(a[0]) - C.EPREUVES.indexOf(b[0]));
    if (!scores.length) {
      liste.innerHTML = `<li><span class="mc-vide">Aucun score encore. Jouez un contre-la-montre ou une série sans faute avec tous les pays, ou un duel : votre meilleur score entrera au classement.</span></li>`;
      return;
    }
    liste.innerHTML = scores.map(([e, v]) => `<li><a href="/capitales/classement/#${e}"><span class="mc-ep">${C.esc(C.nomEpreuve(e))}</span><span class="mc-val">${C.esc(C.unite(e, v))}</span><span class="mc-sous" data-rang="${e}">&nbsp;</span></a></li>`).join("");
    if (s.banni) return;
    await Promise.all(scores.map(async ([e, v]) => {
      const el = liste.querySelector(`[data-rang="${e}"]`);
      try { const r = await C.rang(e, v); el.innerHTML = `${place(r.rang)} sur ${r.total}`; } catch (err) { el.textContent = ""; }
    }));
  }

  function afficher() {
    if (!C.disponible) return montrer("mc-ferme");
    const s = C.session();
    if (!s) { montrer("mc-dehors"); $("#mc-connexion").innerHTML = C.boutonGoogle(); return; }
    if (!s.profil || !s.profil.avatar) return formulaire(false);
    profil();
  }

  $("#mc-profil").addEventListener("submit", async e => {
    e.preventDefault();
    const b = $("#mc-enregistrer"), av = (document.querySelector("[name=mc-avatar]:checked") || {}).value, nouveau = !(C.session() || {}).profil;
    b.disabled = true; message("");
    try {
      await C.enregistrerProfil($("#mc-pseudo").value, av);
      const cree = Object.keys((C.session().profil || {}).scores || {}).length ? "Profil créé ! Vos records de cet appareil sont au classement." : "Profil créé !";
      if (nouveau && retour && retour !== location.pathname) {
        message(cree);
        await profil();
        const lien = document.createElement("p"); lien.className = "mc-centre";
        lien.innerHTML = `<a class="mc-bouton" href="${C.esc(retour)}">Reprendre où j'étais</a>`;
        $("#mc-message").after(lien);
      } else { message(nouveau ? cree : "Profil enregistré."); await profil(); }
      $("#mc-titre").focus();
    } catch (err) { message(err.message, true); }
    finally { b.disabled = false; }
  });
  $("#mc-annuler").addEventListener("click", () => { message(""); profil(); });
  $("#mc-modifier").addEventListener("click", () => { message(""); formulaire(true); });
  const sortir = () => { C.deconnecter(); message("Vous êtes déconnecté. Vos données restent en place : reconnectez-vous pour les retrouver."); afficher(); };
  $("#mc-deconnecter").addEventListener("click", sortir);
  $("#mc-sortir-form").addEventListener("click", sortir);
  $("#mc-supprimer").addEventListener("click", async () => {
    if (!confirm("Supprimer votre compte ? Votre pseudo, votre portrait, vos scores au classement et votre progrès gardé en ligne seront effacés. C'est définitif.")) return;
    const b = $("#mc-supprimer"); b.disabled = true;
    try { await C.supprimer(); message("Votre compte est supprimé. Le progrès de cet appareil reste ici."); afficher(); }
    catch (err) { message(err.message || "La suppression a échoué : réessayez.", true); }
    finally { b.disabled = false; }
  });

  // Ouverture : retour de Google s'il y a lieu, sinon profil à jour et progrès synchronisé.
  (async () => {
    montrer("mc-attente");
    if (!C.disponible) return afficher();
    try {
      const r = await C.retourGoogle();
      if (r) {
        retour = r.retour;
        // Déjà un profil : on retourne directement là où on était (sauf si c'était cette page).
        if (!r.nouveau && retour && retour !== location.pathname) { location.replace(retour); return; }
      } else if (C.session()) {
        await C.chargerProfil(); await C.synchroniser(false);
      }
    } catch (err) { message(err.message || "La connexion a échoué : réessayez.", true); }
    afficher();
    // Bilan des duels : la fiche de départ (victoires d'avant), puis les résultats qui attendent sur l'appareil.
    if (C.session() || C.invite()) C.amorcerBilan().then(() => C.envoyerDuels()).catch(() => {});
  })();
})();
