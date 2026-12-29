/* Lumisigouin dans le navigateur : galerie, lecture, et lumière (lampe du téléphone ou écran) calée sur l'horloge du son.
   Rien n'est envoyé : la caméra ne sert qu'à commander la lampe, et les choix restent dans ce navigateur (clés « lumisigouin. »). */
(() => {
  "use strict";
  const PISTES = window.LUMISIGOUIN, NUIT = 4;
  const RUBRIQUES = [["Explorer", "Grands voyages, lumière intense"], ["Se détendre", "Rythme lent, lumière douce"], ["Prendre de l'élan", "Rythmes organiques qui portent"], ["Beats", "Grosse basse, groove et binaural"], ["Dormir", "Binaural posé, sans aucune lumière"]];
  const AIDE = {
    lampe: "Lampe vers tes paupières fermées, à 30 cm ou plus. Casque conseillé.",
    ecran: "Luminosité au maximum, pièce sombre, écran face à tes paupières fermées. Casque conseillé.",
    son: "La musique seule, sans clignotement. Casque conseillé pour le binaural.",
    nuit: "Aucune lumière. Volume bas, casque léger. Tu peux verrouiller le téléphone." };
  const $ = id => document.getElementById(id), attendre = ms => new Promise(r => setTimeout(r, ms));
  const borner = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), duree = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const memo = { lire(k) { try { return localStorage.getItem("lumisigouin." + k); } catch (e) { return null; } }, ecrire(k, v) { try { localStorage.setItem("lumisigouin." + k, v); } catch (e) { /* stockage indisponible */ } } };
  const audio = $("audio"), scene = $("scene");
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let mode = memo.lire("mode") || (calme ? "son" : /Android/.test(navigator.userAgent) ? "lampe" : "ecran");
  let minutes = Number(memo.lire("minutes") ?? 10), T = null, etat = "repos", tour = 0, finA = 0, verrou = null, declencheur = null;
  const eclaire = () => T.groupe !== NUIT && mode !== "son";

  /* ---------- Partition de lumière à l'instant t (s). Noir les 3 premières secondes, puis la lumière ne s'arrête plus.
     max : vitesse que la lampe peut suivre (Hz) ; au-delà, le rythme entier juste en dessous, toujours calé sur le temps ---------- */
  const DEBUT = 3;
  function lumiere(P, t, max = 99) {
    const noir = { hz: 0, allume: false, eclat: 0 };
    if (!P.flashs || t < DEBUT) return noir;
    const temps = 60 / P.bpm, mesure = temps * 4, m = Math.floor(t / mesure);
    if (m >= P.mesures) return noir;
    let n = P.flashs[m >> 3]; while (n > 1 && n / temps > max) n--;
    const x = (t - m * mesure) / temps, ph = x * n, f = ph - Math.floor(ph);
    let i = 1; const F = P.force, b = t / mesure; while (i < F.length - 1 && b > F[i][0]) i++;
    const force = F[i - 1][1] + (F[i][1] - F[i - 1][1]) * borner((b - F[i - 1][0]) / (F[i][0] - F[i - 1][0]));
    const accent = Math.floor(ph) % n === 0 ? 1 : 0.78;
    return { hz: n / temps, allume: f < 0.18 + 0.2 * force, eclat: force * accent * Math.pow(0.5 + 0.5 * Math.cos(2 * Math.PI * f), 1.5) };
  }
  window.lumisigouinLumiere = lumiere;   // pour les tests

  /* ---------- Galerie ---------- */
  RUBRIQUES.forEach(([titre, texte], g) => {
    const s = document.createElement("section"), h = document.createElement("h2"), p = document.createElement("p"), ul = document.createElement("ul");
    s.className = "rangee"; h.textContent = titre; p.textContent = texte;
    for (const t of PISTES) {
      if (t.groupe !== g || t.id === "perihelie") continue;
      const li = document.createElement("li"), b = document.createElement("button"), i = document.createElement("img"), n = document.createElement("strong"), d = document.createElement("small");
      b.type = "button"; b.className = "carte"; b.dataset.piste = t.id; i.src = `/lumisigouin/images/${t.id}-vignette.webp`; i.alt = ""; i.loading = "lazy"; i.width = 480; i.height = 666;
      n.textContent = t.nom; d.textContent = t.style; b.append(i, n, d); li.append(b); ul.append(li);
    }
    s.append(h, p, ul); $("rangees").append(s);
  });
  document.addEventListener("click", e => { const b = e.target.closest("[data-piste]"); if (b) { declencheur = b; location.hash = b.dataset.piste; } });

  /* ---------- Scène : l'adresse (#piste) dit laquelle est ouverte, donc « Retour » du téléphone la ferme ---------- */
  function suivreAdresse() {
    const t = PISTES.find(x => "#" + x.id === location.hash);
    if (t === T) return;
    if (T) arreter();
    T = t || null;
    scene.hidden = !T; document.body.classList.toggle("ouvert", !!T); $("galerie").inert = !!T;
    if (!T) { $("accord").hidden = true; declencheur?.focus({ preventScroll: true }); return; }
    $("rubrique").textContent = RUBRIQUES[T.groupe][0]; $("nom").textContent = T.nom; $("style").textContent = T.style; $("info").textContent = T.info;
    $("fond").src = `/lumisigouin/images/${T.id}.webp`; T.couleurs.forEach((c, i) => scene.style.setProperty(`--c${i + 1}`, c));
    $("message").textContent = ""; $("position").value = 0; $("temps").textContent = "0:00"; afficher(); cadrer(); scene.focus({ preventScroll: true });
  }
  // Le sujet de l'illustration reste au-dessus du nom, quelle que soit la hauteur de l'écran.
  function cadrer() { if (!T) return; const l = $("fond").clientWidth, h = l * 20 / 9, y = $("nom").offsetTop + document.querySelector(".bas").offsetTop - 14; $("fond").style.top = `${Math.min(0, Math.round(y - h * T.bas / 2400))}px`; }
  addEventListener("resize", cadrer); addEventListener("hashchange", suivreAdresse); document.fonts?.ready.then(cadrer);
  $("retour").onclick = () => { if (declencheur) history.back(); else location.hash = ""; };

  function afficher() {
    const nuit = T.groupe === NUIT;
    $("modes").hidden = nuit; $("durees").hidden = !nuit; $("aide").textContent = AIDE[nuit ? "nuit" : mode];
    for (const b of $("modes").children) b.setAttribute("aria-pressed", String(b.dataset.mode === mode));
    for (const b of $("durees").children) b.setAttribute("aria-pressed", String(Number(b.dataset.min) === minutes));
    scene.classList.toggle("joue", etat === "joue"); scene.classList.toggle("suspendu", etat === "pause");
    $("lancer").disabled = etat === "charge"; $("lancer").setAttribute("aria-label", etat === "joue" ? "Pause" : etat === "pause" ? "Reprendre" : "Lancer");
  }
  $("modes").onclick = e => { const b = e.target.closest("button"); if (!b) return; arreter(); mode = b.dataset.mode; memo.ecrire("mode", mode); $("message").textContent = ""; afficher(); };
  $("durees").onclick = e => { const b = e.target.closest("button"); if (!b) return; minutes = Number(b.dataset.min); memo.ecrire("minutes", minutes); if (etat !== "repos") regler(); afficher(); };

  /* ---------- Lampe : par la caméra, seule façon de la commander dans un navigateur ---------- */
  const lampe = { piste: null, etat: false, occupee: false, delai: 0, flashs: 0,
    async ouvrir() {
      const essai = async v => {
        const flux = await navigator.mediaDevices.getUserMedia({ video: { ...v, width: { ideal: 320 }, height: { ideal: 240 } } }), p = flux.getVideoTracks()[0];
        $("camera").srcObject = flux; $("camera").play().catch(() => {});
        for (let i = 0; i < 8; i++) { if (p.getCapabilities?.().torch) return p; await attendre(120); }
        flux.getTracks().forEach(x => x.stop()); return null; };
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("absente");
      let p = await essai({ facingMode: { ideal: "environment" } });
      if (!p) for (const c of (await navigator.mediaDevices.enumerateDevices()).filter(x => x.kind === "videoinput" && !/front|avant|user/i.test(x.label))) { p = await essai({ deviceId: { exact: c.deviceId } }).catch(() => null); if (p) break; }
      if (!p) { this.fermer(); throw new Error("absente"); }
      this.piste = p; this.etat = false; const mesures = [];   // combien de temps le téléphone met-il à obéir ?
      for (let i = 0; i < 6; i++) { const a = performance.now(); await p.applyConstraints({ advanced: [{ torch: i % 2 === 0 }] }); mesures.push(performance.now() - a); await attendre(260); }
      this.delai = mesures.sort((a, b) => a - b)[3] / 1000;
    },
    max() { return 1 / Math.max(0.02, this.delai * 2.2); },   // le temps de s'allumer puis de s'éteindre
    mettre(v) {
      if (!this.piste || this.occupee || v === this.etat) return;
      const p = this.piste; this.occupee = true;
      p.applyConstraints({ advanced: [{ torch: v }] }).then(() => { this.etat = v; if (v) this.flashs++; }, () => {}).finally(() => { this.occupee = false; if (this.etat && !(etat === "joue" && T && eclaire())) this.mettre(false); });
    },
    fermer() { this.piste?.stop(); this.piste = null; this.etat = false; const f = $("camera").srcObject; f?.getTracks().forEach(x => x.stop()); $("camera").srcObject = null; } };

  /* ---------- Son : fichier entier en mémoire avant de jouer, donc pas de coupure réseau ---------- */
  const fichiers = new Map(); let decalage = 0;
  async function charger(t, actif) {
    if (fichiers.has(t.id)) return fichiers.get(t.id);
    const r = await fetch(`/lumisigouin/sons/${t.id}.ogg`); if (!r.ok) throw new Error("son");
    const lecteur = r.body.getReader(), morceaux = [], total = Number(r.headers.get("content-length")); let n = 0;
    for (;;) { const { done, value } = await lecteur.read(); if (done) break; if (!actif()) { lecteur.cancel(); return null; } morceaux.push(value); n += value.length; $("message").textContent = total ? `Chargement : ${Math.min(100, Math.round(n / total * 100))} %` : "Chargement…"; }
    const u = URL.createObjectURL(new Blob(morceaux, { type: "audio/ogg" })); fichiers.set(t.id, u);
    if (fichiers.size > 2) { const k = fichiers.keys().next().value; URL.revokeObjectURL(fichiers.get(k)); fichiers.delete(k); }
    return u;
  }
  function horloge() { const p = performance.now() / 1000, e = audio.currentTime - p - decalage; decalage += Math.abs(e) > 0.12 ? e : e * 0.03; return p + decalage; }   // currentTime, lissé
  function regler() { const nuit = T.groupe === NUIT; audio.loop = nuit && minutes !== 10; audio.volume = 1; finA = nuit && minutes > 10 ? Date.now() + minutes * 6e4 : 0; }

  async function lancer() {
    if (etat === "charge") return;
    const moi = ++tour, actif = () => moi === tour, rate = m => { arreter(); $("message").textContent = m; };
    etat = "charge"; $("message").textContent = ""; afficher();
    if (eclaire()) document.documentElement.requestFullscreen?.({ navigationUI: "hide" }).catch(() => {});
    let u; try { u = await charger(T, actif); } catch (e) { if (actif()) rate("La piste n'a pas pu se charger. Vérifie la connexion et réessaie."); return; }
    if (!actif()) return;
    if (audio.src !== u) audio.src = u; audio.currentTime = 0; regler();
    if (eclaire() && mode === "lampe" && !lampe.piste) {
      $("message").textContent = "Mesure de la lampe…";
      try { await lampe.ouvrir(); } catch (e) { if (actif()) rate(e.name === "NotAllowedError" ? "La lampe passe par la caméra, et l'accès est refusé. Autorise la caméra pour ce site, ou choisis « Écran ». Aucune image n'est enregistrée." : "Ce navigateur ne peut pas commander la lampe. Choisis « Écran », ou installe l'app Android."); return; }
      if (!actif()) { lampe.fermer(); return; }
    }
    lampe.flashs = 0; $("message").textContent = "";
    try { await jouer(actif); } catch (e) { if (actif()) rate("Le téléphone attend un nouveau toucher : appuie encore sur le bouton."); }
  }
  async function jouer(actif = () => true) {
    await audio.play(); if (!actif() || !T) { audio.pause(); return; }
    etat = "joue"; decalage = audio.currentTime - performance.now() / 1000; $("pause").hidden = true; $("seance").hidden = !eclaire(); afficher(); annoncer();
    if (eclaire()) { seconde = -1; boucle(); boucleLampe(); try { verrou = await navigator.wakeLock.request("screen"); } catch (e) { verrou = null; } }
  }
  let seconde = -1;
  function boucleLampe() { if (etat !== "joue" || !eclaire() || mode !== "lampe") return; const t = horloge() + lampe.delai; lampe.mettre(lumiere(T, t, lampe.max()).allume); setTimeout(boucleLampe, 2); }
  function boucle() {
    if (etat !== "joue" || !eclaire()) return;
    const t = horloge(), m = t * T.bpm / 240, e = Math.max(0, T.etapes.findLastIndex(x => x[0] <= m));
    if (mode === "ecran") $("eclat").style.opacity = lumiere(T, t).eclat.toFixed(3);
    if (Math.floor(t) !== seconde) { seconde = Math.floor(t); const c = T.couleurs[e % 4];
      $("eclat").style.background = `radial-gradient(circle, color-mix(in srgb, ${c} 50%, #fff), color-mix(in srgb, ${c} 88%, #fff) 75%)`;
      $("ligne").textContent = mode === "ecran" && t > DEBUT ? "" : `${T.etapes[e][1]} · touche pour arrêter`; }
    requestAnimationFrame(boucle);
  }
  function eteindre() { $("eclat").style.opacity = 0; lampe.mettre(false); verrou?.release?.().catch(() => {}); verrou = null; }
  function suspendre(titre = "En pause", texte = "La lumière est éteinte.") {
    if (etat !== "joue") return; const lumineux = eclaire(); etat = "pause"; eteindre(); audio.pause(); afficher();
    if (!lumineux) return;
    const fini = titre !== "En pause", max = lampe.max();
    if (mode === "lampe" && lampe.piste) texte += ` Lampe : ${Math.round(lampe.delai * 1000)} ms par commande, ${lampe.flashs} flashs.${max < Math.max(...T.flashs) * T.bpm / 60 ? ` Elle suit jusqu'à ${Math.round(max)} flashs par seconde. L'app Android est souvent plus rapide.` : ""}`;
    $("pause-titre").textContent = titre; $("pause-texte").textContent = texte; $("reprendre").hidden = fini; $("pause").hidden = false; (fini ? $("terminer") : $("reprendre")).focus();
  }
  function arreter() {
    tour++; etat = "repos"; eteindre(); audio.pause(); lampe.fermer(); $("seance").hidden = $("pause").hidden = true; $("message").textContent = "";
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    if (T) afficher();
  }
  const reprendre = () => jouer().catch(() => {});
  $("lancer").onclick = () => { if (etat === "joue") return suspendre(); if (etat === "pause") return reprendre(); if (eclaire() && memo.lire("accord") !== "1") { $("ok").checked = false; $("commencer").disabled = true; $("accord").hidden = false; $("ok").focus(); return; } lancer(); };
  $("ok").onchange = () => { $("commencer").disabled = !$("ok").checked; };
  $("commencer").onclick = () => { if (!$("ok").checked) return; memo.ecrire("accord", "1"); $("accord").hidden = true; lancer(); };
  $("sans").onclick = () => { mode = "son"; memo.ecrire("mode", mode); $("accord").hidden = true; afficher(); lancer(); };
  $("reprendre").onclick = reprendre; $("terminer").onclick = arreter;
  $("seance").addEventListener("pointerdown", () => suspendre());
  addEventListener("keydown", e => {
    if (etat === "joue" && T && eclaire()) { if (e.key === "Escape" || e.key === " " || e.key === "Enter") { e.preventDefault(); suspendre(); } }
    else if (e.key === "Escape" && !$("accord").hidden) { $("accord").hidden = true; $("lancer").focus(); }
    else if (e.key === "Escape" && T) $("retour").click(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && T && eclaire()) { if (etat === "joue") suspendre("En pause", "La page est passée en arrière-plan."); else if (etat === "charge") arreter(); } });
  addEventListener("pagehide", () => { if (T && (eclaire() || etat === "charge")) arreter(); });
  audio.addEventListener("pause", () => { if (etat === "joue" && !audio.ended) suspendre("En pause", "La lecture a été interrompue."); });   // appel, autre app
  audio.addEventListener("ended", () => { if (etat !== "joue") return; if (eclaire()) suspendre("Retour", "Garde les yeux fermés encore un instant, respire, puis bouge les mains."); else arreter(); });
  let glisse = false;
  $("position").addEventListener("input", () => { glisse = true; }); $("position").addEventListener("change", () => { glisse = false; audio.currentTime = $("position").value / 1000 * (audio.duration || 0); });
  audio.addEventListener("timeupdate", () => {
    if (etat !== "joue") return;
    if (finA) { const reste = (finA - Date.now()) / 1000; if (reste <= 0) return arreter(); audio.volume = borner(reste / 60); }
    if (!glisse) $("position").value = audio.currentTime / (audio.duration || 1) * 1000; $("temps").textContent = duree(audio.currentTime); });
  function annoncer() { try { const s = navigator.mediaSession; s.metadata = new MediaMetadata({ title: T.nom, artist: "Lumisigouin", artwork: [{ src: `/lumisigouin/images/${T.id}-vignette.webp`, type: "image/webp" }] }); s.setActionHandler("play", reprendre); s.setActionHandler("pause", () => suspendre()); s.setActionHandler("stop", arreter); } catch (e) { /* non pris en charge */ } }
  /* ---------- Partage : le menu du téléphone, sinon le lien copié ---------- */
  async function partager(url, titre, dire) {
    const texte = "Musique et lumière, les yeux fermés. À éviter en cas d'épilepsie.";
    if (navigator.share) { try { await navigator.share({ title: titre, text: `${titre} : ${texte.charAt(0).toLowerCase()}${texte.slice(1)}`, url }); return; } catch (e) { if (e.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(url); dire("Lien copié. Colle-le où tu veux."); } catch (e) { dire(`Lien à copier : ${url}`); }
  }
  const PAGE = "https://www.morand.org/lumisigouin/";
  $("partager").onclick = () => partager(PAGE, "Lumisigouin", m => { $("partage").textContent = m; });
  $("partager-piste").onclick = () => { const t = T; partager(`${PAGE}#${t.id}`, `${t.nom}, sur Lumisigouin`, m => { if (T === t) $("message").textContent = m; }); };
  suivreAdresse();
})();
