/* Adresse canonique d'une page (<link rel="canonical">), ajoutée ou mise à jour après la description.
     canonique("locomoteur/genou/index.html", html) → html ; une page noindex ou un fichier qui n'est pas une page est rendu tel quel. */
export function canonique(fichier, html) {
  if (!/(^|\/)index\.html$/.test(fichier) || /<meta name="robots"[^>]*noindex/.test(html) || /http-equiv="refresh"/.test(html)) return html;
  const lien = `<link rel="canonical" href="https://www.morand.org/${fichier.replace(/index\.html$/, "")}">`;
  const sans = html.replace(/<link rel="canonical"[^>]*>\n?/, "");
  const avec = sans.replace(/(<meta name="description"[^>]*>\n)/, `$1${lien}\n`);
  if (avec === sans) throw new Error(`${fichier} : description introuvable, adresse canonique non ajoutée.`);
  return avec;
}
