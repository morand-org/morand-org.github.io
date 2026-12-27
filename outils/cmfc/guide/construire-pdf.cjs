// PDF du guide de lecture CMFC, à partir des mêmes pages (feuille d'impression de cmfc/guide/guide.css).
//   node outils/cmfc/guide/construire-pdf.cjs              PDF des sujets modifiés (empreintes dans outils/cmfc/guide/pdf.json)
//   node outils/cmfc/guide/construire-pdf.cjs --complet    et le PDF complet (table des matières, puis tous les sujets)
//   node outils/cmfc/guide/construire-pdf.cjs --verifier   vérifie seulement que les PDF sont à jour (code 1 sinon)
// Ensuite, relancer construire-guide.mjs : les boutons PDF n'apparaissent que si le fichier existe.
const { execFileSync } = require("child_process"), os = require("os");
const http = require("http"), fs = require("fs"), path = require("path"), crypto = require("crypto");
const R = path.resolve(__dirname, "..", "..", ".."), G = path.join(R, "cmfc", "guide"), P = path.join(G, "pdf"), M = path.join(__dirname, "pdf.json");
const TYPES = { html: "text/html", css: "text/css", js: "text/javascript", json: "application/json", webp: "image/webp", woff2: "font/woff2", svg: "image/svg+xml", png: "image/png" };
const verifier = process.argv.includes("--verifier"), complet = process.argv.includes("--complet");
const sujets = Object.entries(JSON.parse(fs.readFileSync(path.join(G, "renvois.json"), "utf8")).sujets).sort(([a], [b]) => a.localeCompare(b));
const css = fs.readFileSync(path.join(G, "guide.css"), "utf8").replace(/^[\s\S]*@media print/, "");
// Empreinte du texte imprimé : ni les boutons ni le style d'écran ne refont un PDF.
const corps = slug => fs.readFileSync(path.join(G, slug, "index.html"), "utf8").replace(/<span class="gl-src-m gl-src-verif">.*?<\/span>/g, "").replace(/<aside class="gl-verif".*?<\/aside>/s, "").replace(/<div class="gl-fin">.*?<\/p><\/div>/gs, "").replace(/<p class="gl-actions">.*?<\/p>/s, "").replace(/<p class="gl-avis gl-perime">.*?<\/p>/, "").replace(/<nav class="gl-voisins".*?<\/nav>/s, "").replace(/<(p|header) class="gl-lu".*?<\/p>/gs, "").replace(/^[\s\S]*?<main/, "<main");
const empreinte = t => crypto.createHash("sha256").update(t + css).digest("hex").slice(0, 16);
const memo = fs.existsSync(M) ? JSON.parse(fs.readFileSync(M, "utf8")) : {};
const nom = ([id, s]) => `${id}-${s.slug}.pdf`, aFaire = sujets.filter(x => memo[x[0]] !== empreinte(corps(x[1].slug)) || !fs.existsSync(path.join(P, nom(x))));
if (verifier) { console.log(aFaire.length ? `PDF à refaire : ${aFaire.map(x => x[0]).join(", ")}` : `PDF à jour (${sujets.length}).`); process.exit(aFaire.length ? 1 : 0); }
// Couverture et table des matières du PDF complet (seulement ici : ne change pas l'empreinte des PDF par sujet).
const COUVERTURE = `.pc-couv{display:flex;flex-direction:column;align-items:center;justify-content:center;box-sizing:border-box;width:calc(100% - 1mm);height:236mm;text-align:center;border:1px solid #7f6125;outline:1px solid #7f6125;outline-offset:-2mm}
.pc-marque{margin:0;font:500 12pt var(--serif);letter-spacing:.3em;text-transform:uppercase}.pc-couv img{width:82mm;margin:14mm 0 10mm}.gl-corps .pc-couv h1{margin:0;font:500 38pt/1.1 var(--serif);color:#1f4a3a}
.pc-sous{max-width:110mm;margin:5mm 0 0;font:400 13pt/1.4 var(--serif);text-wrap:balance}.pc-avis{max-width:120mm;margin:22mm 0 0;font:400 8.5pt/1.5 var(--sans);color:#444}
.pc-titre{break-before:page;margin:0 0 5mm;font:500 20pt/1.2 var(--serif);color:#1f4a3a}.pc-table{columns:2;column-gap:10mm;margin:0;padding:0;list-style:none;font:400 7.9pt/1.2 var(--sans)}
.pc-table li{break-inside:avoid;border-bottom:1px solid #ddd2b8}.pc-table a{display:flex;justify-content:space-between;gap:4mm;padding:.36mm 0;color:#111;text-decoration:none}.pc-page{flex:none;color:#444;font-variant-numeric:tabular-nums}`;
const pied = titre => `<div style="width:100%;padding:0 16mm;display:flex;justify-content:space-between;font:7.5pt Helvetica,Arial,sans-serif;color:#666"><span>${titre} · Guide de lecture CMFC · Morand · non relu par un médecin</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`;
(async () => {
  const { chromium } = require("playwright"), polices = fs.mkdtempSync(path.join(os.tmpdir(), "polices-")), py = (...a) => execFileSync("python3", ["-I", path.join(__dirname, "polices-pdf.py"), ...a]);
  py("polices", R, polices);
  const STATIQUES = [["Newsreader", [400, 500, 700]], ["Inter", [400, 500, 600, 700]]].flatMap(([n, g]) => g.map(w => `@font-face{font-family:"${n} PDF";font-weight:${w};src:url("/polices-pdf/${n.toLowerCase()}-${w}.woff2") format("woff2")}`)).join("")
    + `:root,body{--serif:"Newsreader PDF",serif!important;--sans:"Inter PDF",sans-serif!important}body *{font-synthesis:none}`;
  const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split("?")[0]); let p = u.startsWith("/polices-pdf/") ? path.join(polices, path.basename(u)) : path.join(R, u); if (p.endsWith("/")) p += "index.html"; fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": TYPES[p.split(".").pop()] || "text/plain" }); r.end(b); }); }).listen(0);
  const U = `http://localhost:${s.address().port}/cmfc/guide/`, b = await chromium.launch(); fs.mkdirSync(P, { recursive: true });
  const options = titre => ({ format: "Letter", margin: { top: "15mm", bottom: "17mm", left: "16mm", right: "16mm" }, printBackground: true, displayHeaderFooter: true, headerTemplate: "<span></span>", footerTemplate: pied(titre), tagged: true, outline: true });
  // Les liens internes du site deviennent des adresses publiques dans le PDF.
  const publics = async p => { await p.addStyleTag({ content: STATIQUES }); await p.evaluate(() => document.fonts.ready); await p.evaluate(() => { for (const a of document.querySelectorAll('a[href^="/"]')) a.href = "https://www.morand.org" + a.getAttribute("href"); }); };
  const file = aFaire.slice(), un = async () => { const p = await b.newPage({ colorScheme: "light", bypassCSP: true }); for (let x; (x = file.shift());) { await p.goto(U + x[1].slug + "/", { waitUntil: "networkidle" }); await publics(p); await p.pdf({ path: path.join(P, nom(x)), ...options(x[1].titre) }); memo[x[0]] = empreinte(corps(x[1].slug)); } await p.close(); };
  await Promise.all([un(), un(), un()]);
  for (const k of Object.keys(memo)) if (!sujets.some(([id]) => id === k)) delete memo[k];
  fs.writeFileSync(M, JSON.stringify(Object.fromEntries(Object.entries(memo).sort()), null, 1) + "\n");
  for (const f of fs.readdirSync(P)) if (f !== "guide-cmfc-complet.pdf" && !sujets.some(x => nom(x) === f)) fs.rmSync(path.join(P, f));
  if (complet) {
    const p = await b.newPage({ colorScheme: "light", bypassCSP: true }); await p.goto(U + sujets[0][1].slug + "/", { waitUntil: "networkidle" });
    await p.addStyleTag({ content: COUVERTURE });
    await p.evaluate(async l => {
      const pages = await Promise.all(l.map(([, s]) => fetch(`/cmfc/guide/${s.slug}/`).then(r => r.text()))), main = document.querySelector("main"), t = document.createElement("section");
      const avis = document.querySelector(".gl-avis").textContent, parSlug = new Map(l.map(([id, s]) => [s.slug, id]));
      document.title = "Guide de lecture pour l'examen de médecine familiale | Morand";
      t.className = "pc-couv"; t.innerHTML = `<p class="pc-marque">Morand</p><img src="/cmfc/gravures/livres.webp" alt=""><h1>Guide de lecture</h1><p class="pc-sous">Les ${l.length} sujets de l'examen de médecine familiale du CMFC, dans l'ordre officiel</p><p class="pc-avis"></p>`;
      t.querySelector(".pc-avis").textContent = avis + " Version à jour en ligne : morand.org/cmfc/guide/";
      const h2 = document.createElement("h2"), ol = document.createElement("ol"); h2.className = "pc-titre"; h2.textContent = "Table des matières"; ol.className = "pc-table"; main.replaceChildren(t, h2, ol);
      pages.forEach((h, i) => { const d = new DOMParser().parseFromString(h, "text/html"), a = document.createElement("article"), id = l[i][0]; a.id = "sujet-" + id; a.className = "gl-imprime";
        for (const e of d.querySelectorAll("main [id]")) e.id = id + "-" + e.id; for (const e of d.querySelectorAll('main a[href^="#"]')) e.setAttribute("href", "#" + id + "-" + e.getAttribute("href").slice(1));
        // Un renvoi vers un autre sujet reste dans le document.
        for (const e of d.querySelectorAll('main a[href^="/cmfc/guide/"]')) { const m = e.getAttribute("href").match(/^\/cmfc\/guide\/([^/#]+)\/(?:#(.+))?$/), c = m && parSlug.get(m[1]); if (c) e.setAttribute("href", m[2] ? `#${c}-${m[2]}` : `#sujet-${c}`); }
        a.append(...d.querySelector("main").children); main.append(a);
        const li = document.createElement("li"), x = document.createElement("a"), t = document.createElement("span"), n = document.createElement("span"); x.href = "#sujet-" + id; t.textContent = `${Number(id)}. ${l[i][1].titre}`; n.className = "pc-page"; n.dataset.sujet = id; n.textContent = "0000"; x.append(t, n); li.append(x); ol.append(li); });
    }, sujets);
    await publics(p); const F = path.join(P, "guide-cmfc-complet.pdf"), ecrire = () => p.pdf({ path: F, timeout: 0, ...options("Les 105 sujets") });
    // Deux passes : la première donne la page de chaque sujet, la seconde l'écrit dans la table.
    await ecrire(); const num = JSON.parse(py("pages", F).toString());
    await p.evaluate(n => { for (const e of document.querySelectorAll(".pc-page")) e.textContent = n["sujet-" + e.dataset.sujet]; }, num);
    await ecrire(); if (JSON.stringify(JSON.parse(py("pages", F).toString())) !== JSON.stringify(num)) throw new Error("PDF complet : la table des matières a déplacé les pages"); await p.close();
  }
  py("resserrer", ...aFaire.map(x => path.join(P, nom(x))), ...(complet ? [path.join(P, "guide-cmfc-complet.pdf")] : [])); fs.rmSync(polices, { recursive: true });
  await b.close(); s.close(); console.log(`PDF : ${aFaire.length} sujet(s)${complet ? " et le PDF complet" : ""}.`);
})();
