/* Guide de lecture CMFC (Morand) : version audio d'un sujet. Le bouton « Écouter » ouvre une petite barre au bas de l'écran (avancer, reculer, vitesse,
   section en cours). La position suit le progrès
   de la section, donc le compte ; la vitesse reste sur l'appareil. Enregistrements : dépôt « audio » (/audio/cmfc/), voir outils/cmfc/guide/README.md. */
(function () {
  "use strict";
  const b = document.querySelector("[data-audio]"); if (!b) return;
  const el = (n, c, t) => { const e = document.createElement(n); if (c) e.className = c; if (t !== undefined) e.textContent = t; return e; };
  const CLE = "morand-cmfc-ecoute", sujet = document.body.dataset.sujet, titre = document.querySelector("h1").textContent, debuts = b.dataset.debuts.split(",").map(Number), duree = Number(b.dataset.duree);
  const secs = [...document.querySelectorAll(".gl-section:not(.gl-sources)")].map((x, k) => ({ id: x.id, d: debuts[k], t: document.querySelector(`[data-plan="${x.id}"]`).textContent }));
  const VITESSES = [1, 1.1, 1.25, 1.5, 1.75, 2, 0.8];
  const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { return {}; } };
  const garder = f => { try { const m = lire(); f(m); localStorage.setItem(CLE, JSON.stringify(m)); } catch (e) { /* navigation privée */ } };
  const hms = s => { s = Math.max(0, Math.floor(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, z = String(s % 60).padStart(2, "0"); return h ? `${h}:${String(m).padStart(2, "0")}:${z}` : `${m}:${z}`; };
  const SU = window.CmfcSuivi, arret = () => { const x = SU.ecoutes()[sujet], p = x ? x[0] : 0; return p > 5 && p < duree - 10 ? p : 0; };
  let a = null, cible = null, envoi = 0, barre, jouer, piste, temps, ou, vitesse, avis, glisse = false, vu = 0;

  function ouvrir() {
    a = new Audio(); a.preload = "metadata"; a.src = b.dataset.audio;
    barre = el("section", "ec-barre"); barre.setAttribute("aria-label", "Version audio");
    const bouton = (c, t, nom, f) => { const x = el("button", "ec-b " + c, t); x.type = "button"; x.setAttribute("aria-label", nom); x.addEventListener("click", f); return x; };
    jouer = bouton("ec-jouer", "", "Lire", basculer);
    ou = el("a", "ec-ou"); temps = el("span", "ec-temps"); avis = el("p", "ec-avis"); avis.setAttribute("role", "status"); avis.hidden = true;
    piste = el("input", "ec-piste"); piste.type = "range"; piste.min = 0; piste.max = Math.round(duree); piste.step = 1; piste.setAttribute("aria-label", "Position dans l'enregistrement");
    piste.addEventListener("input", () => { glisse = true; afficher(Number(piste.value)); }); piste.addEventListener("change", () => { glisse = false; aller(Number(piste.value)); });
    vitesse = bouton("ec-vitesse", "", "Vitesse", () => { const v = VITESSES[(VITESSES.indexOf(a.defaultPlaybackRate) + 1) % VITESSES.length]; regler(v); garder(m => { m.vitesse = v; }); });
    const haut = el("div", "ec-haut"), bas = el("div", "ec-bas"); haut.append(ou, temps);
    bas.append(bouton("ec-saut", "−15", "Reculer de 15 secondes", () => aller(ici() - 15)), jouer, bouton("ec-saut", "+15", "Avancer de 15 secondes", () => aller(ici() + 15)), piste, vitesse, bouton("ec-fermer", "×", "Fermer le lecteur", fermer));
    barre.append(haut, bas, avis); document.body.append(barre); document.body.classList.add("ec-ouvert");
    const m = lire(); regler(VITESSES.includes(m.vitesse) ? m.vitesse : 1); const p = arret(); if (p) placer(p); afficher(p);
    for (const t of ["play", "pause", "ended"]) a.addEventListener(t, etat);
    a.addEventListener("timeupdate", () => { if (!a || cible !== null) return; if (!glisse) afficher(a.currentTime); if (Math.abs(a.currentTime - vu) > 5) noter(); if (Date.now() - envoi > 60000) partager(); });
    a.addEventListener("seeked", () => { if (a && cible !== null && Math.abs(a.currentTime - cible) < 3) cible = null; });
    a.addEventListener("pause", () => { if (a && !a.ended) { noter(); partager(); } });
    a.addEventListener("ended", () => { garder(x => { if (x.pos) delete x.pos[sujet]; (x.quand = x.quand || {})[sujet] = Date.now(); }); partager(); });
    a.addEventListener("playing", () => { avis.hidden = true; if (cible !== null) a.currentTime = cible; }); a.addEventListener("error", echec);
    if ("mediaSession" in navigator) { const s = navigator.mediaSession, f = (k, g) => { try { s.setActionHandler(k, g); } catch (e) { /* commande absente */ } };
      try { s.metadata = new MediaMetadata({ title: titre, artist: "Morand", album: "Guide de lecture CMFC", artwork: [{ src: "/morand/apple-touch-icon.png", sizes: "180x180", type: "image/png" }] }); } catch (e) { /* sans affichage */ }
      f("play", () => a.play()); f("pause", () => a.pause()); f("seekbackward", () => aller(a.currentTime - 15)); f("seekforward", () => aller(a.currentTime + 15)); f("seekto", e => aller(e.seekTime));
      f("previoustrack", () => { const k = section(a.currentTime); aller(k < 0 ? 0 : a.currentTime - secs[k].d > 4 ? secs[k].d : k ? secs[k - 1].d : 0); }); f("nexttrack", () => { const k = section(a.currentTime) + 1; if (secs[k]) aller(secs[k].d); }); }
  }
  const section = t => { let k = -1; secs.forEach((x, i) => { if (t >= x.d - 0.2) k = i; }); return k; };
  const partager = () => { envoi = Date.now(); SU.garderEcoute(); };
  const noter = () => { if (!a || a.ended || cible !== null) return; vu = a.currentTime; garder(m => { (m.pos = m.pos || {})[sujet] = Math.round(vu); (m.quand = m.quand || {})[sujet] = Date.now(); }); };
  // Avant l'arrivée du fichier, Safari (iPhone) ignore une position demandée : la redonner dès que la durée est connue, puis au départ du son.
  function placer(t) { cible = t; if (a.readyState >= 1) a.currentTime = t; else a.addEventListener("loadedmetadata", () => { if (a && cible !== null) a.currentTime = cible; }, { once: true }); }
  const regler = v => { a.defaultPlaybackRate = a.playbackRate = v; vitesse.textContent = String(v).replace(".", ",") + "×"; vitesse.setAttribute("aria-label", `Vitesse : ${String(v).replace(".", ",")}`); };
  const ici = () => cible !== null ? cible : a.currentTime;
  const aller = t => { t = Math.min(Math.max(0, t), duree - 0.5); placer(t); afficher(t); };
  function afficher(t) {
    const k = section(t), s = secs[k]; piste.value = Math.round(t); piste.style.setProperty("--p", 100 * t / duree + "%"); piste.setAttribute("aria-valuetext", `${hms(t)} sur ${hms(duree)}`);
    temps.textContent = `${hms(t)} / ${hms(duree)}`; const nom = s ? `${k + 1}. ${s.t}` : titre; if (ou.textContent !== nom) { ou.textContent = nom; ou.href = s ? "#" + s.id : "#cibles-cmfc"; }
  }
  function etat() {
    const oui = Boolean(a) && !a.paused && !a.ended; b.classList.toggle("ec-joue", oui); const p = a ? a.ended ? 0 : ici() : arret(); b.querySelector("span").textContent = oui ? "Pause" : p > 5 ? `Reprendre à ${hms(p)}` : "Écouter";
    if (a) { jouer.classList.toggle("ec-joue", oui); jouer.setAttribute("aria-label", oui ? "Pause" : "Lire"); }
  }
  function echec() { avis.textContent = "L'enregistrement n'a pas pu être chargé. Vérifiez la connexion, puis réessayez."; avis.hidden = false; etat(); }
  function basculer() { if (!a.paused) { a.pause(); return; } if (a.error) { const t = ici(); a.load(); placer(t); } const p = a.play(); if (p) p.catch(e => { if (e.name === "NotAllowedError") etat(); else if (e.name !== "AbortError") echec(); }); }
  function fermer() { noter(); partager(); a.pause(); a.removeAttribute("src"); a.load(); a = cible = null; barre.remove(); document.body.classList.remove("ec-ouvert"); etat(); b.focus(); }
  b.addEventListener("click", () => { if (!a) ouvrir(); basculer(); });
  // Écran verrouillé, onglet fermé ou retour en arrière : garder la seconde exacte.
  addEventListener("pagehide", noter); document.addEventListener("visibilitychange", () => { if (document.hidden) noter(); });
  etat(); document.addEventListener("morand-cmfc-synchro", () => { if (!a) etat(); });
  // Depuis /cmfc/ (« Écouter ») : la barre s'ouvre ; la lecture part seule si le navigateur l'accepte, sinon au premier appui sur le bouton.
  if (location.hash === "#ecouter") { history.replaceState(null, "", location.pathname + location.search); ouvrir(); basculer(); }
})();
