// Empreinte du contenu d'une question (énoncé, choix, réponse, explications, vignette) : une relecture ne vaut que pour le texte relu.
import crypto from "node:crypto";
export const empreinte = (q, vignette = "") => crypto.createHash("sha256").update(JSON.stringify([vignette, q.enonce, q.choix, q.bonnes, q.explication,
  Object.entries(q.pourquoi_pas || {}).sort(), q.perle || "", q.nuance_qc || ""])).digest("hex").slice(0, 8);
