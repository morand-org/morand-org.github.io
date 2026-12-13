// Les « i » repliables du site (<details class="info">) : un seul ouvert à la fois ; un toucher ailleurs ou Échap le referme.
(() => {
  "use strict";
  const ouverts = () => document.querySelectorAll("details.info[open]");
  // « toggle » ne remonte pas : on l'écoute à la descente.
  document.addEventListener("toggle", e => {
    const d = e.target;
    if (!(d instanceof HTMLDetailsElement) || !d.classList.contains("info") || !d.open) return;
    for (const autre of ouverts()) if (autre !== d) autre.open = false;
  }, true);
  document.addEventListener("click", e => {
    for (const d of ouverts()) if (!d.contains(e.target)) d.open = false;
  });
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    for (const d of ouverts()) {
      const dedans = d.contains(document.activeElement);
      d.open = false;
      if (dedans) d.querySelector("summary").focus();
    }
  });
})();
