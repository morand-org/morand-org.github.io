/* Notes inventées pour la lecture (tdah/note.js) : [note, attendu]. Aucun vrai patient. Lancer : node outils/tdah/notes.cjs
   attendu : type, ans, act "id{prise:dose}", ess "id+manque|ei|effet", q "id=réponse", c, d, eff, rx, nb ; « ! » devant un code : ne doit pas être lu. */
const N = [
  ["ID: Homme de 34 ans, commis\nRC: Suivi TDAH\nRx: Vyvanse 40 mg PO die, sertraline 50 mg die\nATCD: TAG\nAllergies: aucune\nHDV: ne fume pas, alcool social, pas de drogue\nHMA: Bonne réponse en AM, perte d'effet vers 15 h. Bien toléré. Pas de perte d'appétit, dort bien. Pas de palpitations ni de douleur thoracique. Pas d'idées suicidaires.\nEP: TA 124/78, FC 76, poids 78 kg",
    { type: "ajust", ans: 34, act: "vyvanse{am:40}", ess: "", q: "rep=bon ei=non duree=court app=bon som=bon card=non suic=non cons=leg", c: "isrs anx !tus", rx: "sertraline", nb: "tas=124 tad=78 fc=76 poids=78", fin: "15 h" }],
  ["Garçon de 9 ans, 3e année\nRC : évaluation TDAH\nATCD : aucun, pas d'ATCD familial de mort subite\nHMA : Difficultés de concentration depuis la maternelle, à l'école et à la maison. Ne termine pas ses travaux, perd ses crayons, facilement distrait, oublie ses devoirs, désorganisé. Se lève en classe, parle beaucoup, coupe la parole. Échec scolaire en français. Pas de tics. Pas d'insomnie.\nEP : TA 100/62, FC 84, poids 29 kg, taille 134 cm\nSNAP-IV : 2,1",
    { type: "eval", ans: 9, act: "", d: "i2 i4 i5 i7 i8 i9 h2 h6 h9 cr_debut cr_ctx cr_fct cr_duree !i1", q: "fct=diff tic=non fam=non som=bon", c: "!tics !insom", nb: "taille=134 poids=29" }],
  ["Femme de 28 ans, suivi TDAH. Prend Concerta 36 mg le matin depuis 6 semaines. Réponse partielle. Moins d'appétit, insomnie, céphalées. Essai de Biphentin cessé pour anxiété, Strattera inefficace. Stérilet Mirena. TA 118/70.",
    { type: "ajust", ans: 28, act: "concerta{am:36}", ess: "biphentin+ei+anx atx+manque", q: "rep=part app=bas som=ins gros=non", eff: "cep", c: "!anx !insom", nb: "tas=118" }],
  ["Garçon de 15 ans. RC: contrôle TDAH. Rx: Intuniv XR 3 mg die, Ritalin 10 mg BID. HMA: fonctionne bien à l'école, bon appétit, dort bien. Oublie parfois ses doses. Somnolence légère. Vapotage. Pas d'idées noires. Pas de syncope. EP: TA 104/60, FC 62, poids 58 kg",
    { type: "suivi", ans: 15, act: "gxr{am:3} ritalin{am:10,midi:10}", q: "fct=bon obs=oubli app=bon som=somn card=non suic=non", nb: "fc=62" }],
  ["Homme 45 ans\nRC: suspicion de TDAH\nRx: bupropion 300 mg die, ramipril 10 mg die\nATCD: HTA, dépression majeure, glaucome\nHMA: procrastine, évite les tâches administratives, mauvaise gestion du temps, oublis fréquents. Sx depuis l'enfance. Impact sur le travail et le couple. Alcool tous les jours. Deux contraventions.",
    { type: "eval", ans: 45, act: "", d: "i5 i6 i9 cr_debut cr_fct", q: "cons=prob cond=risq", c: "cyp2d6 dep !glau !hta", rx: "bupropion ramipril", avis: 2 }],
  ["Fille de 11 ans, Biphentin 20 mg AM. Mère rapporte irritabilité en fin de journée et perte de poids. Poids 31 kg (était 33 kg). TA 98/60. Pas de tics, pas de palpitations.",
    { ans: 11, act: "biphentin{am:20}", q: "app=perte hum=reb tic=non card=non", nb: "poids=31 poids0=33" }],
  ["F 38 ans\nRC : renouvellement Vyvanse 50 mg die\nATCD : dépression, migraine\nRx : venlafaxine 150 mg die, sumatriptan prn\nHMA : stable, bon fonctionnement au travail, bonne observance, humeur stable, dort bien, pas d'effets secondaires. Condom. Pas de drogue.\nTA 122/76 FC 80",
    { type: "suivi", ans: 38, act: "vyvanse{am:50}", q: "fct=bon obs=bon hum=ok som=bon ei=non gros=non cons=non", rx: "venlafaxine sumatriptan", c: "isrs" }],
  ["Homme de 52 ans. TDAH traité par Strattera 80 mg die. Prend aussi métoprolol 25 mg BID et paroxétine 20 mg. Nausées, baisse de libido. A déjà essayé Adderall XR 20 mg, cessé pour palpitations. Raynaud connu. TA 132/84.",
    { ans: 52, act: "atx{am:80}", ess: "adderall+ei+cv", eff: "gi sex", c: "bblo cyp2d6 isrs rayn", rx: "metoprolol paroxetine", nb: "tas=132", q: "!card" }],
  ["Adolescente de 16 ans\nRC : suivi TDAH\nRx : Foquest 45 mg die\nHMA : efficace jusqu'au soir, insomnie, idées suicidaires sans plan, cannabis tous les jours, partage ses comprimés avec une amie\nEP : TA 110/68, poids 52 kg <- 54 kg",
    { type: "suivi", ans: 16, act: "foquest{am:45}", q: "rep=bon som=ins suic=pas cons=prob det=oui", nb: "poids=52 poids0=54" }],
  ["Homme de 30 ans, TDAH ?\nPas d'ATCD\nHMA : ne nomme aucun symptôme dans l'enfance. Aucune difficulté de concentration avant le deuil. Pas de cannabis.",
    { type: "eval", ans: 30, act: "", d: "!i2 !cr_debut", q: "cons=non" }]
];
function verifier(A) {
  const E = [], liste = (x, l, quoi, n) => (x || "").split(" ").filter(Boolean).forEach(k => { const non = k[0] === "!", c = non ? k.slice(1) : k; if (l.includes(c) === non) E.push("note " + n + " : " + quoi + " " + k); });
  N.forEach(([t, a], i) => { const o = A.lire(t), n = i + 1, dit = (q, x, y) => { if (y !== undefined && x !== y) E.push("note " + n + " : " + q + " « " + x + " » au lieu de « " + y + " »"); };
    dit("type", o.type, a.type); dit("âge", o.ans, a.ans); dit("fin", o.fin, a.fin); dit("avis", o.avis.length, a.avis);
    dit("actuel", o.act.map(x => x.id + "{" + Object.keys(x.doses).map(k => k + ":" + x.doses[k]).join(",") + "}").join(" "), a.act); dit("essais", o.passes.map(x => [x.id].concat(x.manque ? "manque" : [], x.ei ? "ei" : [], x.effets).join("+")).join(" "), a.ess);
    liste(a.q, Object.keys(o.q).flatMap(k => [k, k + "=" + o.q[k]]), "réponse", n); liste(a.c, o.c, "profil", n); liste(a.d, o.d, "critère", n); liste(a.eff, o.eff, "effet", n); liste(a.rx, o.rx.map(x => x.id), "médicament", n); liste(a.nb, Object.keys(o.nb).map(k => k + "=" + o.nb[k]), "mesure", n); });
  return E;
}
module.exports = { N, verifier };
if (require.main === module) { const e = verifier(require("../../tdah/note.js")); console.log(e.length ? e.join("\n") : N.length + " notes lues sans erreur"); process.exit(e.length ? 1 : 0); }
