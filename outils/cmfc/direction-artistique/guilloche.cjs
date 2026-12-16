// Motif guilloché généré mathématiquement : une courbe de base, recopiée par rotation (fichier léger).
const f = n => n.toFixed(1);
function courbe(cx, cy, R, a, k, pts) {
  let d = '';
  for (let i = 0; i <= pts; i++) { const t = i / pts * 2 * Math.PI, r = R + a * Math.sin(k * t);
    d += (i ? 'L' : 'M') + f(cx + r * Math.cos(t)) + ' ' + f(cy + r * Math.sin(t)); }
  return d + 'Z';
}
function anneau(id, R, a, k, n, pts) {
  let s = `<path id="${id}" d="${courbe(300, 200, R, a, k, pts)}"/>`;
  for (let j = 1; j < n; j++) s += `<use href="#${id}" transform="rotate(${f(360 * j / (n * k))} 300 200)"/>`;
  return s;
}
function vague(id, y, amp, per) {
  let d = ''; for (let x = -20; x <= 620; x += 5) d += (x > -20 ? 'L' : 'M') + x + ' ' + f(y + amp * Math.sin(x / per * 2 * Math.PI));
  return `<path id="${id}" d="${d}"/>`;
}
let v = vague('v', 0, 4, 70), vs = '';
for (let j = 0; j < 6; j++) vs += `<use href="#v" transform="translate(${f(j * 9)} ${352 + j * 6})"/><use href="#v" transform="translate(${f(-j * 9)} ${20 + j * 6})"/>`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice">`
 + `<g fill="none" stroke="#b8924a" stroke-width="0.5">${anneau('a', 150, 7, 22, 14, 320)}${anneau('b', 112, 5, 16, 10, 240)}`
 + `<circle cx="300" cy="200" r="163"/><circle cx="300" cy="200" r="138"/><circle cx="300" cy="200" r="100"/></g>`
 + `<g fill="none" stroke="#b8924a" stroke-width="0.4" opacity="0.7"><defs>${v}</defs>${vs}</g></svg>`;
process.stdout.write(svg.replace(/href="#/g, 'href="#'));
