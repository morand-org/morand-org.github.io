/* Lecture d'une note collée, par règles et sans IA : âge, sexe, signes vitaux, analyses, symptômes présents ou niés, durée, médicaments et doses. Tout se passe dans le
   navigateur. LECTURE.lire(texte, G) rend ce qui est reconnu, avec l'extrait ; ce qui n'est pas reconnu n'est jamais supposé normal. Voir outils/visite/README.md. */
(function (r) {
  "use strict";
  const N = typeof module === "object" && module.exports, MED = N ? require("./medicaments.js") : r.MEDIC;
  /* minuscules sans accents, même longueur que l'original pour retrouver l'extrait */
  const net = t => [...String(t || "")].map(c => { if (/[\u2019\u2018`]/.test(c)) return "'"; if (/[\u2013\u2014\u2212]/.test(c)) return "-"; if (c === "\u00a0") return " "; const x = c.normalize("NFD")[0].toLowerCase(); return c === "œ" || c === "Œ" ? "e" : x.length === c.length ? x : " "; }).join("");
  const TITRES = [["id", /^(id|identification)\b/], ["rc", /^(rc|raison de consultation|motif( de consultation)?|raison)\b/], ["att", /^attentes?\b/], ["fam", /^(atcd|antecedents?) (familia|fam)/], ["atcd", /^(atcds?|actd|antecedents?|apps?|maladies?)\b/], ["all", /^allergies?\b/], ["rx", /^(rx|medicaments?( pertinents?| actuels?| habituels?)?|medications?( pertinentes?| actuelles?)?|pharmaco\w*|mx)\b/], ["hdv", /^(hdv|habitudes( de vie)?|hdvs?)\b/], ["hma", /^(hma|histoire( de la maladie( actuelle)?)?|anamnese|subjectif|s)\b/],
    ["ep", /^(e\/p|ep|examen( physique| objectif)?|objectif|o|sv|signes vitaux)\b/], ["bilan", /^(bilans?|labos?|laboratoires?|analyses|resultats|investigations?|imagerie)\b/], ["dx", /^(donc|impressions?|imp|dx|diagnostics?|a|analyse|evaluation|assessment)\b/], ["cat", /^(cat|conduite|plan|p|pic|recommandations?|suivi)\b/]];
  const IDENT = /^((homme|femme|gar[cç]on|fille|patiente?|h|f|enfant|dame|monsieur|b[ée]b[ée]|nourrisson)\b.{0,60}\b(ans|a|mois)\b.{0,60}|(double identification|patiente? (de|du|suivi)|rencontr|accompagn|dossier|date).*)$/i;
  const COURTS = ["rc", "att", "all"]; /* titre et réponse sur la même ligne : la ligne suivante, sans puce, est l'histoire */
  /* le texte tel qu'écrit, par section : ce qui précède le premier titre est l'identification, un texte sans titre est l'histoire */
  const VERS = { id: "ID", rc: "RC", att: "ATT", rx: "RX", atcd: "ATCD", fam: "ATCD", all: "ALL", hdv: "HDV", hma: "HMA", ep: "EP", bilan: "BIL", dx: "DX", cat: "CAT" };
  function sections(texte) {
    const o = {}; let sec = "", vu = false, court = false; const met = (k, t) => { if (t) (o[k] = o[k] || []).push(t); };
    String(texte || "").slice(0, 20000).split("\n").forEach(l => { const n = net(l), nu = n.replace(/^[\s\-*•·>#]+/, ""); if (court && nu && !/^\s*[-*•·>]/.test(n)) sec = "hma"; if (nu) court = false; const m = nu.match(/^(?:\d+[.)-]\s*)?([a-z][a-z\/ ()]{0,40}?)\s*(:|$)/); let reste = l;
      if (m) { const mot = m[1].trim(), t = TITRES.find(x => x[1].test(mot) && (m[2] === ":" || mot.length < 26 && mot.match(x[1])[0].length >= mot.length - 14)); if (t && (m[2] === ":" || mot.length > 1)) { sec = t[0]; vu = true; reste = m[2] === ":" ? l.slice(n.indexOf(":") + 1) : ""; court = COURTS.includes(sec) && reste.trim().length > 1; if (sec === "fam" && reste.trim()) reste = "Familiaux : " + reste.trim(); } }
      if (/^\s*(tabac|alcool|drogues?|cannabis|vapot|fumeu|non.?fumeu|ex.?fumeu)/.test(net(reste)) && ["", "atcd", "rx", "all", "hma"].includes(sec)) { met("HDV", reste.replace(/^[\s\-*•·>]+/, "").trim()); return; }
      reste = reste.replace(/^[\s\-*•·>]+/, "").replace(/\s+/g, " ").replace(/\s*[.;]$/, "").trim(); if (reste.length > 1) met(VERS[sec] || "", reste.charAt(0).toUpperCase() + reste.slice(1)); });
    if (o[""]) { const id = o[""].filter(t => IDENT.test(t)), h = o[""].filter(t => !IDENT.test(t)); delete o[""]; if (id.length) o.ID = id.concat(o.ID || []); if (h.length) o.HMA = h.concat(o.HMA || []); }
    if (!vu && o.HMA && /^(homme|femme|gar[cç]on|fille|patiente?|h|f|enfant|dame|b[ée]b[ée])\b.{0,60}\b(ans|mois)\b/i.test(o.HMA[0]) && o.HMA[0].length < 70) o.ID = [o.HMA.shift()]; if (o.HMA && !o.HMA.length) delete o.HMA;
    return ranger(o, vu);
  }
  /* phrases rangées dans leur section : signes vitaux, analyses et échelles ; sans aucun titre, aussi identification, médicaments, allergies et habitudes */
  const SV = /^(ta|fc|fr|sat\w*|spo2|t°|temp\w*|poids|pds|imc|sv|e\/p|examen)\b[^a-z]*\d|^(e\/p|examen( physique)?) ?:/, LAB = /^(phq|gad|wsas|tsh|hb|hba1c|a1c|na|k|creat\w*|dfge?|ldl|fsc|ferritine|b12|glycemie|crp|ecg|qtc|inr)\b.{0,14}\d/;
  function ranger(o, vu) {
    const met = (k, t, tete) => { t = t.replace(/^[\s,;:]+|[\s.;,]+$/g, ""); if (t) (o[k] = o[k] || [])[tete ? "unshift" : "push"](t.charAt(0).toUpperCase() + t.slice(1)); };
    (vu ? ["HMA", "EP"] : ["ID", "HMA"]).forEach(k => { const l0 = o[k]; if (!l0) return; delete o[k]; const garde = []; l0.forEach(l => { const ph = l.split(/(?<=[.;])\s+(?=[A-ZÀ-ÝØ])/), r = []; ph.forEach(p => { const n = net(p);
      if (LAB.test(n)) return met("BIL", p); if (k === "HMA" && SV.test(n)) return met("EP", p); if (vu) return r.push(p);
      if (/^(rx|medicaments?|medication|mx)\s*:/.test(n)) { const t = p.slice(p.indexOf(":") + 1), v = t.split(/,\s+/); return (v.length > 1 && v.every(x => /\d/.test(x)) ? v : [t]).forEach(x => met("RX", x)); } if (/^(aucun medicament|aucune medication|pas de (medicament|medication))/.test(n)) return met("RX", p); if (/^(allergies? ?:|allergique|aucune allergie|pas d'allergie)/.test(n)) return met("ALL", p.replace(/^allergies?\s*:\s*/i, "")); if (/^(atcds?|antecedents?|connue? pour)\b/.test(n)) return met("ATCD", p.replace(/^(atcds?|ant[ée]c[ée]dents?)\s*:?\s*/i, ""));
      if (n.length < 60 && /^(boit|fume|tabac|alcool|pas d'alcool|pas de (tabac|drogue|cannabis)|non.?fumeu|vapote|consomme|cannabis)/.test(n)) return met("HDV", p);
      const id = n.match(/^((homme|femme|garcon|fille|patiente?|dame|h|f|enfant|bebe)\s*(de\s*)?(\d{1,3})\s*(ans|mois|a)\b)\s*[.,;]?\s*/); if (id && !o.IDf) { o.IDf = 1; const suite = p.slice(id[0].length).replace(/[.;\s]+$/, ""), at = suite && suite.split(/,\s*/).every(x => x.split(/\s+/).length <= 3 && !/enceinte|droiti|gauch|retrait|travail|allait|etudiant|conjoint/.test(net(x))); met("ID", at || !suite ? p.slice(0, id[1].length) : p, true); if (at) met("ATCD", suite, true); return; }
      r.push(p); }); if (r.length) garde.push(r.join(" ").replace(/[\s.;]+$/, "")); }); if (garde.length) o[k] = k === "ID" && o.ID ? o.ID.concat(garde) : garde.concat(o[k] || []); });
    delete o.IDf; return o;
  }
  /* phrases, chacune avec sa section et sa place dans le texte */
  function decouper(texte) {
    const o = []; let sec = "", i = 0, court = false;
    texte.split("\n").forEach(l => { const n = net(l), nu = n.replace(/^[\s\-*•·>#\d.)]+/, "").replace(/^\s+/, ""); if (court && nu && !/^\s*[-*•·>]/.test(n)) sec = ""; if (nu) court = false; const m = nu.match(/^([a-z][a-z\/ ()]{0,40}?)\s*(:|$)/); let debut = 0;
      if (m) { const t = TITRES.find(x => x[1].test(m[1].trim()) && (m[2] === ":" || m[1].trim().length < 26 && m[1].trim().match(x[1])[0].length >= m[1].trim().length - 14)); if (t && (m[2] === ":" || m[1].trim().length > 1)) { sec = t[0]; debut = m[2] === ":" ? n.indexOf(":") + 1 : l.length; court = COURTS.includes(sec) && n.slice(debut).trim().length > 1; } }
      const c = n.slice(debut), re = /[^.;]+(?:\.(?=\d)[^.;]*)*[.;]?/g; let k; while ((k = re.exec(c))) if (k[0].trim().length > 1) o.push({ sec, t: k[0], i: i + debut + k.index });
      i += l.length + 1; }); return o;
  }
  const NEG = /(^|[^a-z])(pas|aucune?s?|absence|sans|ss|nie|nient|niee?|denie|ni|jamais|0|ø)(?![a-z])/g, FORT = /(^|[^a-z])(nie|nient|denie|absence)(?![a-z])/;
  const BRIS = /(^|[^a-z])(mais|par contre|cependant|toutefois|avec|presence|present|presente|puis|sauf|excepte|hormis|depuis)(?![a-z])|:/;
  /* présent, nié ou incertain : le terme va de a à b dans la phrase p */
  function polarite(p, a, b) {
    const av = p.slice(0, a), ap = p.slice(b, b + 34);
    if (/^\s*(\?|(non|pas) (confirme|mesure|evalue|verifie|precise|objective)|(est )?a (eliminer|exclure|ecarter)|a verifier)/.test(ap) || /(r\/o|eliminer|exclure|ecarter|craint|peur (de|d')|risque (de|d')|surveiller( la| le| l'| une?)?|si|prevenir)\s*$/.test(av)) return "?";
    if (/^\s*(:|=)?\s*(non|absente?s?|negatif|negative|neg|nil|0|aucune?|niee?s?)(?![a-z0-9,.])/.test(ap) || /^\s*\(?-\)?\s*($|[,;.])/.test(ap)) return "non";
    let d = null, m; NEG.lastIndex = 0; while ((m = NEG.exec(av))) { d = { i: m.index + m[1].length, mot: m[2] }; NEG.lastIndex = m.index + m[0].length; }
    if (!d) return "oui";
    const entre = av.slice(d.i + d.mot.length); if (/^\s*(de |d'|du )?(change|amelior|efface|plus que|seulement|que )/.test(entre) || BRIS.test(entre)) return "oui";
    if (d.mot === "pas" && /^\s*(plus|assez)\b/.test(entre)) return "oui";
    if (!entre.includes(",")) return entre.trim().split(/\s+/).length <= 9 ? "non" : "oui";
    if (FORT.test(" " + d.mot)) return "non"; /* « nie fièvre, toux, dyspnée » */
    const suite = entre + p.slice(a), liste = suite.split(BRIS)[0], items = liste.split(","); /* « pas de fièvre, toux ou dyspnée » : la liste finit par « ou » ou « ni » */
    const dernier = items[items.length - 1]; if (items.slice(1).every(x => x.trim().split(/\s+/).length <= 6) && /(^|\s)(ou|ni)\s/.test(dernier)) return "non";
    return /^\s*(de |d'|ni )/.test(entre.split(",").pop() + p.slice(a, a + 3)) ? "non" : "oui";
  }
  const VITAUX = { age: null, temp: /(?:temperature|temp|t°|t|fievre a|fievre de|fievre|fievre \(?)\s*[:=]?\s*(\d{2}(?:[.,]\d)?)\s*(?:°|c\b|(?=[^\d\/a-z]|$))/, fc: /(?:fc|pouls|pls|freq\w* cardiaque|rc)\s*[:=]?\s*(\d{2,3})\b/, fr: /(?:fr|freq\w* respiratoire)\s*[:=]?\s*(\d{1,2})\b/, sat: /(?:sat\w*|spo2|o2sat|sao2)\s*[:=]?\s*(\d{2,3})\s*%?/, poids: /(?:poids|pds)\s*[:=]?\s*(\d{1,3}(?:[.,]\d)?)|(\d{1,3}(?:[.,]\d)?)\s*kg\b/, taille: /(?:taille)\s*[:=]?\s*(\d{2,3}(?:[.,]\d)?)|(\d{3})\s*cm\b/, imc: /imc\s*[:=]?\s*(\d{2}(?:[.,]\d)?)/,
    a1c: /(?:hb ?a1c|a1c|hemoglobine glyquee)\s*[:=]?\s*(?:de |a )?(\d{1,2}(?:[.,]\d{1,2})?)/, dfg: /(?:dfge?|egfr|tfge?|clcr)\s*[:=]?\s*(?:de |a )?(\d{1,3})/, creat: /(?:creatinine|creat|cr)\s*[:=]?\s*(?:de |a )?(\d{2,4})/, k: /(?:potassium|k\+?|kaliemie)\s*[:=]?\s*(?:de |a )?(\d(?:[.,]\d{1,2})?)(?!\d)/, na: /(?:sodium|na\+?)\s*[:=]?\s*(?:de |a )?(1\d{2})/, ldl: /(?:c-)?ldl(?:-c)?\s*[:=]?\s*(?:de |a )?(\d(?:[.,]\d{1,2})?)/, rac: /(?:rac|ratio a\/c|alb\w*\/creat\w*)\s*[:=]?\s*(?:de |a )?(\d{1,3}(?:[.,]\d)?)/, tsh: /tsh\s*[:=]?\s*(?:de |a )?(\d{1,2}(?:[.,]\d{1,2})?)/, alt: /\balt\s*[:=]?\s*(?:de |a )?(\d{1,4})/, ast: /\bast\s*[:=]?\s*(?:de |a )?(\d{1,4})/, plaq: /plaquettes?\s*[:=]?\s*(?:de |a )?(\d{2,4})/, gly: /glycemie(?: a jeun| capillaire)?\s*[:=]?\s*(?:de |a )?(\d{1,2}(?:[.,]\d)?)/, eos: /eosinophiles?\s*[:=]?\s*(?:de |a )?(\d(?:[.,]\d{1,2})?)/, ca: /(?:calcium|ca)\s*[:=]?\s*(?:de |a )?([12](?:[.,]\d{1,2}))/, hb: /(?:hb|hemoglobine)\s*[:=]?\s*(?:de |a )?(\d{2,3})\b/,
    phq: /phq(?:[- ]?9)?\s*[:=]?\s*(?:de |a )?(\d{1,2})(?!\d)/, gad: /gad(?:[- ]?7)?\s*[:=]?\s*(?:de |a )?(\d{1,2})(?!\d)/, wsas: /wsas\s*[:=]?\s*(?:de |a )?(\d{1,2})(?!\d)/, qtc: /qtc\s*[:=]?\s*(?:de |a )?(\d{3})/ };
  const NB = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, quelques: 3, plusieurs: 4 }, U = u => /^h/.test(u) ? 1 / 24 : /^(j|24)/.test(u) ? 1 : /^s/.test(u) ? 7 : /^m/.test(u) ? 30 : 365;
  function depuis(P) { for (const p of P) { if (["cat", "dx", "fam", "atcd", "rx", "hdv"].includes(p.sec) || !p.sec && MED && MED.trouver(p.t).length) continue; const m = p.t.match(/(?:depuis|x|il y a|evolue depuis|dure depuis|debut(?:e|ee)? il y a)\s*(?:environ |plus de |pres de |~ ?)?(\d+(?:[.,]\d)?|un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|quelques|plusieurs)(?:\s*(?:-|a|ou)\s*(\d+))?\s*(heures?|h|jours?|jrs?|j|semaines?|sem|mois|ans?|annees?)(?![a-z])/); if (m) { const n = m[2] ? +m[2] : NB[m[1]] || parseFloat(m[1].replace(",", ".")); return { j: n * U(m[3]), ex: m[0].trim() }; } if (/depuis (hier|ce matin|aujourd'hui|cette nuit)/.test(p.t)) return { j: /hier/.test(p.t) ? 1 : .5, ex: p.t.match(/depuis (hier|ce matin|aujourd'hui|cette nuit)/)[0] }; } return null; }
  /* délai depuis le début du médicament : « 9 jours après le début d'amoxicilline », « sertraline débutée il y a 6 semaines », « depuis 2 mois » */
  function jours(t, a, b) { const av = t.slice(Math.max(0, a - 60), a), ap = t.slice(b, b + 70), Q = "(\\d+|un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix)\\s*(jours?|jrs?|j|semaines?|sem|mois|ans?)", v = m => (NB[m[1]] || +m[1]) * U(m[2]); let m = av.match(new RegExp(Q + "\\s*(?:apres|suivant)[^,.;]{0,30}$")) || ap.match(new RegExp("^[^,;]{0,40}?(?:depuis|il y a|x)\\s*" + Q)); return m ? v(m) : null; }
  const VIDE = /^(aucune?|autres?|oui|non|inconnue?|normale?|ne sait pas|absente?|presente?)( connue?| pertinent)?$/;
  const auto = l => net(l).replace(/\([^)]*\)/g, "").split(/ ou |, |\//).map(x => x.trim()).filter(x => x.length > 4 && !VIDE.test(x)).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "[ -]"));
  function lire(texte, G) {
    const brut = String(texte || "").slice(0, 20000), P = decouper(brut), tout = net(brut), o = { v: {}, abs: new Set(), ex: {}, conf: [], meds: [], n: 0, texte: sections(brut) }, X = G.lex || {};
    const extrait = (p, a, b) => { let s = brut.slice(p.i, p.i + p.t.length).trim(); if (s.length > 110) { const d = Math.max(0, a - 45); s = (d ? "… " : "") + brut.slice(p.i + d, p.i + Math.min(p.t.length, b + 45)).trim() + " …"; } return s; };
    /* cherche un terme : hors du plan et des antécédents familiaux ; l'impression ne sert qu'à défaut */
    function cherche(re, sections, hors) { const R = new RegExp("(^|[^a-z0-9])(" + re + ")(?![a-z])", "g"), pos = [], neg = []; P.forEach(p => { if (hors && hors.test(p.t) || p.sec === "cat" || p.sec === "dx" || p.sec === "fam" && !(sections || "").includes("fam") || sections && p.sec && !sections.split(" ").includes(p.sec)) return; let m; R.lastIndex = 0; while ((m = R.exec(p.t))) { const a = m.index + m[1].length, b = a + m[2].length, q = polarite(p.t, a, b), x = extrait(p, a, b); if (q === "oui") pos.push(x); else if (q === "non") neg.push(x); if (!m[0]) R.lastIndex++; } }); return { pos, neg }; }
    const ctx = { texte: tout, P, cherche, depuis: depuis(P), a: (re, sec) => { const c = cherche(re, sec); return c.pos.length ? { v: true, ex: c.pos[0] } : c.neg.length ? { v: false, ex: c.neg[0] } : null; } };
    const am = tout.match(/(\d{1,3})\s*(ans|an)(?![a-z])/), mo = tout.match(/(^|[^a-z0-9])(?:bebe|nourrisson|garcon|fille|enfant|age(?:e)?)(?: de)?\s*(\d{1,2})\s*mois/), ident = P.map(p => p.t.match(/(?:homme|femme|patiente?|garcon|fille|dame|monsieur|madame|enfant|h|f)?\s*(?:de |age(?:e)? de )?(\d{1,3})\s*(?:ans|a)(?![a-z])/)).find(Boolean);
    const age = mo ? +mo[2] / 12 : am ? +am[1] : ident ? +ident[1] : null; ctx.age = age;
    ctx.sexe = /(^|[^a-z])(femme|patiente|fille|fillette|dame|madame|mme|enceinte)(?![a-z])/.test(tout) ? "f" : /(^|[^a-z])(homme|patient|garcon|monsieur)(?![a-z])/.test(tout) ? "h" : ""; if (/(^|[^a-z])f\s?\d{1,3}\s?ans/.test(tout)) ctx.sexe = "f"; if (/(^|[^a-z])h\s?\d{1,3}\s?ans/.test(tout)) ctx.sexe = "h";
    /* médicaments : allergies, familiaux et plan exclus ; un médicament cessé ou nié n'est pas actuel */
    if (MED) { const vus = {}; P.forEach(p => { if (["all", "fam", "cat", "dx"].includes(p.sec) || /allerg/.test(p.t)) return; MED.trouver(p.t).forEach(m => { const av = p.t.slice(Math.max(0, m.i - 60), m.i), ap = p.t.slice(m.f, m.f + 60), fini = polarite(p.t, m.i, m.f) === "non" || /(cesse|arrete|ancien|a deja (pris|essaye)|essaye|essai (de|d')|echec (de|a|au|du|d')|tente|sous\s.*dans le passe)[^,]*$/.test(av) || /^[^,;]{0,40}(cesse|arrete|sans (effet|succes|amelioration)|inefficace|echec|non tolere|mal tolere)/.test(ap); const x = { id: m.id, dose: m.dose, n: m.n, fini, ex: extrait(p, m.i, m.f), rx: p.sec === "rx", j: jours(p.t, m.i, m.f), sevrage: /sevrage|diminu/.test(av + ap) }; const d = vus[m.id]; if (!d) { vus[m.id] = x; o.meds.push(x); } else { if (!d.dose && x.dose && !x.fini) { d.dose = x.dose; d.n = x.n; } if (d.fini && !x.fini && x.rx) Object.assign(d, x); } }); }); }
    ctx.meds = o.meds;
    const met = (c, v, ex) => { if (v == null || v === "") return; o.v[c.k] = v; o.ex[c.k] = ex || ""; o.n++; };
    G.groupes.forEach(g => g.ch.forEach(c => {
      if (c.lire === null) return; if (typeof c.lire === "function") { const x = c.lire(ctx); if (x && x.v != null && x.v !== false && x.v !== "") met(c, x.v, x.ex); return; }
      if (c.t === "ta") { const m = tout.match(/(?:ta|tension(?: arterielle)?|pa|sv)\s*[:=]?\s*(?:de |a )?(\d{2,3})\s*\/\s*(\d{2,3})/) || tout.match(/(^|[^\d\/])((?:1|2)?\d{2})\s*\/\s*(\d{2,3})\s*mm ?hg/); if (m) { const v = m.length > 3 ? m.slice(2) : m.slice(1); if (+v[0] >= 60) { o.v[c.k + "s"] = v[0]; o.v[c.k + "d"] = v[1]; o.ex[c.k] = m[0].trim(); o.n++; } } return; }
      if (c.t === "nb") { if (c.k === "age") { if (age != null) met(c, String(Math.round(age * 100) / 100).replace(".", ","), (mo || am || ident)[0].trim()); return; } const re = VITAUX[c.lu || c.k]; if (!re) return; const m = (c.k === "poids" ? tout.replace(/(prise|perte|gain|perdu|pris|baisse|hausse)[^.;\n]{0,25}\d+(?:[.,]\d)?\s*kg/g, x => " ".repeat(x.length)) : tout).match(new RegExp("(?:^|[^a-z0-9])(?:" + re.source + ")")); if (m) { const v = m.slice(1).find(x => x); if (v) met(c, v.replace(".", ","), m[0].trim()); } return; }
      if (c.t === "txt" || c.t === "meds" || c.t === "rx") return;
      if (c.t === "multi") { c.o.forEach(op => { const re = X[op[0]] || (c.seul || []).includes(op[0]) ? X[op[0]] : auto(op[1]).join("|"); if (!re) return; const q = cherche(re, c.sections, c.hors); if (q.pos.length && q.neg.length && !c.posSeul) o.conf.push({ k: c.k, v: op[0], l: op[1], pos: q.pos[0], neg: q.neg[0] }); else if (q.pos.length) { (o.v[c.k] = o.v[c.k] || new Set()).add(op[0]); o.ex[op[0]] = q.pos[0]; o.n++; } else if (q.neg.length && !c.posSeul) { o.abs.add(op[0]); o.ex[op[0]] = q.neg[0]; o.n++; } }); return; }
      /* question oui/non : G.lex[clé du champ] ; choix unique : G.lex[option] ou libellé */
      if (X[c.k]) { const q = ctx.a(X[c.k], c.sections), oui = c.oui || (c.o.find(x => /^oui/i.test(x[1])) || [])[0], non = c.non || (c.o.find(x => /^non/i.test(x[1])) || [])[0]; if (q) met(c, q.v ? oui : non, q.ex); return; }
      const h = c.o.map(op => { const re = X[op[0]] || auto(op[1]).join("|"); if (!re) return null; const q = cherche(re, c.sections); return q.pos.length ? [op[0], q.pos[0]] : null; }).filter(Boolean); if (h.length === 1) met(c, h[0][0], h[0][1]);
    }));
    ctx.o = o; if (G.apresLecture) G.apresLecture(o, ctx); return o;
  }
  const L = { lire, sections, decouper, polarite, net, depuis }; if (N) module.exports = L; else r.LECTURE = L;
})(typeof window !== "undefined" ? window : globalThis);
