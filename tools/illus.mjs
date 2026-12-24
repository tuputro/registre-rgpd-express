// Illustrations originales du site, dessinées en SVG. Palette : cobalt, nuit, menthe, blanc, beurre.
export const C = '#1B3FC4', N = '#0F2378', M = '#CDEBDD', M2 = '#8CC9B0', M3 = '#5FA88B', W = '#FFFFFF', F = '#F4FBF8', B = '#FFE07A', B2 = '#EFC443', G = '#C5D0E6';
const ln = (x1, y1, x2, y2, c = G, w = 3) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
const r = (x, y, w, h, f, rx = 0, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${extra}/>`;
const c = (x, y, q, f, extra = '') => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}" ${extra}/>`;
const p = (d, f = 'none', extra = '') => `<path d="${d}" fill="${f}" ${extra}/>`;
const st = (col, w) => `stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
/* textes des dessins : chasse étroite, comme sur les étiquettes de classeur */
const t = (x, y, s, z, f = N, a = 'middle', w = 660) => `<text x="${x}" y="${y}" font-size="${+(z * 1.08).toFixed(2)}" font-weight="${w}" fill="${f}" text-anchor="${a}" style="font-stretch:80%">${s}</text>`;

/* ---------- objets, centrés sur 0,0, environ 100 x 100 ---------- */
export const O = {
  carnet: () => r(-40, -48, 82, 98, N, 6) + r(-32, -42, 70, 86, W, 3) + r(-32, -42, 70, 18, M) + t(-28, -29.5, 'Réservations', 7.6, N, 'start') + [-12, 2, 16, 30].map((y, i) => ln(-20, y, [18, 26, 12, 22][i], y) + c(-26, y, 2, C)).join('') + [-34, -18, -2, 14, 30].map(y => p(`M-46 ${y}a6 5 0 1 1 12 0`, 'none', st(M2, 3))).join('') + p('M25 -48v22l5 -5 5 5v-22z', B),
  telephone: () => r(-30, -52, 60, 104, N, 11) + r(-25, -43, 50, 84, W, 4) + r(-19, -35, 34, 20, M, 7) + p('M-13 -16l-3 7 9 -6z', M) + ln(-13, -28, 7, -28, C, 2.6) + ln(-13, -22, 0, -22, C, 2.6) + r(-13, -4, 32, 16, C, 7) + p('M12 11l5 6 1 -9z', C) + ln(-6, 4, 11, 4, W, 2.6) + r(-19, 20, 26, 14, M, 6) + ln(-13, 27, 0, 27, C, 2.6) + c(0, 46, 2.6, M2) + r(-7, -49, 14, 2.6, M3, 1.3),
  cv: () => p('M-38 -50h62l16 16v84h-78z', W, st(N, 3)) + p('M24 -50v16h16', M, st(N, 3)) + r(-30, -40, 24, 28, M, 2) + c(-18, -30, 5.5, N) + p('M-28 -12c0 -13 20 -13 20 0z', N) + t(12, -30, 'CV', 13, C) + ln(1, -20, 28, -20) + [0, 10, 20, 32, 41].map((y, i) => ln(-30, y, [30, 22, 28, 16, 26][i], y)).join(''),
  camera: () => r(-54, -20, 9, 56, N, 2) + p('M-45 12h18l14 -13', 'none', st(N, 7)) + `<g class="o-cam">${p('M-34 -26l70 13-5 27-70-13z', C) + p('M-39 -34l80 15-1.300 7-80-15z', N) + p('M36 -13l13 2.500-5 27-13-2.500z', B) + c(41, 3, 5, N) + c(-25, -13, 2.6, B)}</g>` + p('M52 6l30 -10M53 13l32 6', 'none', st(M2, 2.5) + ' stroke-dasharray="2 6"'),
  ticket: () => p('M-26 -52h52v96l-6.500 6-6.500-6-6.500 6-6.500-6-6.500 6-6.500-6-6.500 6-6.500-6z', W, st(N, 3)) + t(0, -36, 'TICKET', 9, C) + [-26, -16, -6].map((y, i) => ln(-18, y, [2, -2, 4][i], y, G, 2.6) + ln(12, y, 18, y, N, 2.6)).join('') + ln(-18, 4, 18, 4, N, 2) + t(-18, 18, '48,00', 11, N, 'start') + [-16, -11, -8, -3, 1, 5, 11, 15].map((x, i) => r(x, 24, i % 3 ? 2 : 3.2, 13, N)).join(''),
  facture: () => p('M-38 -50h76v100h-76z', W, st(N, 3)) + r(-38, -50, 76, 20, C) + t(-30, -36, 'Facture', 11, W, 'start') + ln(-28, -18, 2, -18) + ln(-28, -9, -8, -9) + r(-30, 2, 60, 9, M) + [18, 27].map(y => ln(-28, y, 4, y) + ln(18, y, 28, y, N)).join('') + t(28, 44, '€', 14, C, 'end'),
  postit: () => p('M-40 -38h78v58l-20 20h-58z', B) + p('M38 20h-20v20z', B2) + t(-2, -14, 'Rappeler', 13) + t(-2, 2, 'Mme B.', 13) + ln(-26, 14, 20, 14, N, 2.4) + r(-14, -46, 28, 13, M, 1, 'opacity=".85"'),
  cle: () => `<g transform="rotate(-18)">${r(-40, -14, 58, 28, C, 7) + r(18, -9, 24, 18, M2, 1) + r(24, -5, 5, 4, N) + r(24, 2, 5, 4, N) + r(-22, -7, 26, 14, W, 2) + ln(-17, 0, -1, 0, N, 2.6) + c(-33, 0, 3.4, N)}</g>`,
  fidelite: () => `<g transform="rotate(7)">${r(-50, -31, 100, 62, W, 7, st(N, 3)) + r(-50, -31, 100, 17, M, 0) + t(-41, -19, 'Fidélité', 10.5, N, 'start') + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => { const x = -38 + (i % 5) * 19, y = i < 5 ? 0 : 18; return i < 6 ? c(x, y, 6.4, C) + p(`M${x - 3} ${y}l2.200 2.400 4 -4.800`, 'none', st(W, 2)) : c(x, y, 6.4, W, st(G, 2)); }).join('')}</g>`,
  badge: () => p('M-22 -56l16 30M22 -56l-16 30', 'none', st(C, 6)) + r(-10, -30, 20, 9, M3, 3) + r(-31, -22, 62, 74, W, 6, st(N, 3)) + r(-20, -12, 40, 34, M, 3) + c(0, -1, 7, N) + p('M-14 22c0 -17 28 -17 28 0z', N) + ln(-16, 32, 16, 32, C, 3.4) + ln(-9, 41, 9, 41),
  enveloppe: () => r(-48, -32, 96, 64, W, 5, st(N, 3)) + p('M-47 -29l47 34 47 -34', 'none', st(N, 3)) + p('M-46 30l32 -28M46 30l-32 -28', 'none', st(G, 3)) + c(34, -28, 13, C) + t(34, -23.5, '1', 13, W),
  biscuit: () => p('M-4 -44c-26 0 -44 20 -44 44s20 46 46 46 46 -20 46 -46c-10 4 -18 -2 -19 -11 -11 3 -20 -5 -18 -16 -7 -2 -11 -9 -11 -17z', B) + p('M-48 0c0 26 20 46 46 46s46 -20 46 -46c-6 24 -24 36 -46 36s-42 -12 -46 -36z', B2) + [[-22, -16, 6], [-26, 10, 5], [-4, 0, 5.5], [2, 24, 6.5], [22, 10, 5], [-10, 28, 3.6]].map(a => c(a[0], a[1], a[2], N)).join('') + c(30, -30, 3, B2) + c(40, -20, 2, B2),
  bulletin: () => p('M-36 -48h72v96h-72z', W, st(N, 3)) + t(0, -33, 'Paie', 12, C) + ln(-26, -24, 26, -24, N, 2) + [-13, -3, 7, 17].map(y => ln(-26, y, 0, y) + ln(14, y, 26, y)).join('') + r(-26, 27, 52, 13, M, 2) + ln(-20, 33.500, 0, 33.500, N, 2.6) + ln(12, 33.500, 21, 33.500, C, 2.6),
  dossier: () => r(-104, -146, 214, 292, '#0A1957', 8) + r(-110, -150, 214, 292, C, 8) + r(-110, -150, 26, 292, N, 8) + r(-64, -112, 146, 74, M2, 5) + r(-58, -106, 134, 62, W, 3) + c(-52, -75, 2.500, M3) + c(70, -75, 2.500, M3) + t(9, -80, 'Dossier', 19) + t(9, -58, 'données personnelles', 11.500) + `<g transform="translate(9 58) scale(1.35)">${p('M-22 -8v-16a22 22 0 0 1 44 0v16', 'none', st(M, 10)) + r(-36, -10, 72, 52, B, 9) + c(0, 12, 7, N) + r(-2.500, 12, 5, 16, N)}</g>`,
  /* objets des guides */
  loupe: () => ln(20, 22, 44, 48, N, 11) + c(-6, -6, 32, 'rgba(255,255,255,.55)', st(N, 7)) + p('M-24 -14a20 20 0 0 1 14 -12', 'none', st(W, 4)),
  sablier: () => r(-34, -54, 68, 10, N, 4) + r(-34, 44, 68, 10, N, 4) + p('M-26 -44h52c0 26 -20 34 -20 44s20 18 20 44h-52c0 -26 20 -34 20 -44s-20 -18 -20 -44z', W, st(N, 3)) + p('M-18 -28h36c-3 12 -13 18 -16 25h-4c-3 -7 -13 -13 -16 -25z', C) + `<g class="o-sable">${p('M-21 42c1 -13 12 -20 21 -22 9 2 20 9 21 22z', C)}</g>` + ln(0, 0, 0, 24, C, 2.4),
  calendrier: () => r(-46, -40, 92, 86, W, 6, st(N, 3)) + p('M-46 -34a6 6 0 0 1 6 -6h80a6 6 0 0 1 6 6v14h-92z', C) + [-26, 0, 26].map(x => r(x - 3, -50, 6, 18, N, 3)).join('') + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => r(-36 + (i % 4) * 19, -10 + Math.floor(i / 4) * 17, 13, 11, i === 6 ? B : M, 2)).join(''),
  chrono: () => r(-7, -58, 14, 12, N, 2) + `<g transform="rotate(42)">${r(-5, -55, 10, 11, N, 2)}</g>` + c(0, 4, 46, N) + c(0, 4, 38, W) + p('M0 4L0 -34A38 38 0 1 1 -33 23z', M) + [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(a => `<path d="M0 -29v-5" transform="translate(0 4) rotate(${a})" ${st(N, 3)}/>`).join('') + `<g class="o-aig">${ln(0, 4, 0, -22, C, 5)}</g>` + c(0, 4, 5, N) + t(0, 26, '72 h', 13),
  cadenas: (ouvert) => `<g class="o-anse"${ouvert ? ' transform="translate(0 -14) rotate(-24 22 -8)"' : ''}>${p('M-22 -8v-16a22 22 0 0 1 44 0v16', 'none', st(N, 10))}</g>` + r(-36, -10, 72, 58, B, 9) + r(-36, 36, 72, 12, B2, 6) + r(-27, 2, 54, 22, N, 4) + [0, 1, 2].map(i => r(-23 + i * 16, 5, 14, 16, W, 2) + `<g class="o-mol o-m${i}">${t(-16 + i * 16, 18, ['7', '2', '0'][i], 13)}</g>`).join(''),
  megaphone: () => p('M-40 -8l56 -28v70l-56 -24z', C) + r(-52, -9, 16, 22, N, 5) + p('M16 -36c12 8 12 62 0 70z', N) + p('M-30 14l8 28h14l-8 -24z', N) + `<g class="o-onde">${p('M36 -16q14 16 0 32', 'none', st(B2, 5)) + p('M46 -28q24 28 0 56', 'none', st(B2, 5))}</g>`,
  hamecon: () => p('M8 -70v66a26 26 0 1 1 -52 0', 'none', st(N, 7)) + p('M-44 -6l-9 14M-44 -6l12 10', 'none', st(N, 6)) + c(8, -70, 6, 'none', st(N, 5)),
  tampon: () => c(0, -36, 14, N) + p('M-9 -28h18l5 30h-28z', C) + r(-34, 2, 68, 18, N, 5) + r(-30, 20, 60, 8, M3, 2),
  affiche: () => r(-38, -52, 76, 104, W, 4, st(N, 3)) + r(-38, -52, 76, 38, C) + `<g transform="translate(-4 -30) scale(.46)">${p('M-34 -26l70 13-5 27-70-13z', W) + p('M36 -13l13 2.500-5 27-13-2.500z', B) + r(-48, -20, 8, 50, W, 2)}</g>` + ln(-20, -2, 20, -2, C, 4) + [12, 22, 32, 41].map((y, i) => ln(-28, y, [26, 20, 24, 10][i], y)).join(''),
  boutique: () => r(-52, -18, 104, 68, F, 2, st(N, 3)) + r(-42, 4, 44, 32, M, 1, st(N, 3)) + r(14, 0, 26, 50, C, 1, st(N, 3)) + c(34, 26, 2.6, B) + p('M-60 -48h120l8 30h-136z', W, st(N, 3)) + [0, 1, 2, 3].map(i => p(`M${-51 + i * 30} -48h15l${1 + i * 2 - 3} 30h-17z`, C)).join('') + p('M-68 -18a9.700 9 0 0 0 19.400 0a9.700 9 0 0 0 19.400 0a9.700 9 0 0 0 19.400 0a9.700 9 0 0 0 19.400 0a9.700 9 0 0 0 19.400 0a9.700 9 0 0 0 19.400 0a9.700 9 0 0 0 19.400 0z', M2, st(N, 3)) + r(-34, 14, 10, 22, W) + r(-20, 20, 14, 16, B) + ln(-60, 50, 60, 50, N, 4),
  broyeur: () => `<g class="o-feuille">${p('M-22 -56h44v50h-44z', W, st(N, 3)) + ln(-13, -44, 12, -44) + ln(-13, -34, 6, -34) + ln(-13, -24, 12, -24)}</g>` + p('M-38 8h76l-6 44h-64z', M, st(N, 3)) + [-24, -14, -4, 6, 16, 26].map((x, i) => p(`M${x} 10q${i % 2 ? 4 : -4} 14 0 34`, 'none', st(W, 4))).join('') + r(-44, -14, 88, 22, N, 5) + r(-30, -14, 60, 4, M2, 2) + c(34, -2, 3, B),
  bouclier: () => p('M0 -52l42 14v32c0 28 -20 44 -42 56c-22 -12 -42 -28 -42 -56v-32z', C) + p('M0 -52l42 14v32c0 28 -20 44 -42 56z', N) + p('M-17 0l12 13 24 -27', 'none', st(B, 8))
};
export const obj = (k, x, y, s = 1, rot = 0, cls = '', arg) => `<g transform="translate(${x} ${y})"><g class="${cls}"><g transform="rotate(${rot}) scale(${s})">${O[k](arg)}</g></g></g>`;

/* ---------- façade de tiroir ---------- */
const facade = (w, h, label, n) => r(0, 0, w, h, F, 4) + r(0, h - 7, w, 7, M2, 3) + `<rect x="7" y="7" width="${w - 14}" height="${h - 20}" rx="3" fill="none" stroke="${M}" stroke-width="2"/>` + `<g transform="translate(${w / 2 - 62} ${h * .17})">${r(0, 0, 124, 34, M2, 4) + r(4, 4, 116, 26, W, 2) + c(-0, 17, 0, N) + c(9, 17, 2, M3) + c(115, 17, 2, M3) + t(62, 23, label, 15.5)}</g>` + `<g transform="translate(${w / 2 - 40} ${h * .62})">${p('M0 0h80v6c0 9 -10 12 -40 12s-40 -3 -40 -12z', C) + r(0, 0, 80, 5, N, 2)}</g>` + (n ? c(w - 26, h * .3, 11, C) + t(w - 26, h * .3 + 4.5, n, 12, W) : '') + c(26, h * .3, 5.5, N) + r(25, h * .3, 2, 8, W);

/* classeur en perspective cavalière : l'avant sort vers le bas à gauche */
export const classeur = ({ x = 0, y = 0, w = 290, dh = 118, labels = ['Clients', 'Équipe', 'Internet', 'Locaux'], open = 1, ext = 74, prof = 48, cls = 'cl', papiers = true, pieds = true }) => {
  const g = 9, H = labels.length * (dh + g) + g, px = prof, py = -prof / 2, ex = -ext, ey = ext / 2, X = i => 12, Y = i => g + i * (dh + g), fw = w - 24;
  let s = `<g transform="translate(${x} ${y})" class="${cls}">`;
  s += p(`M0 0l${px} ${py}h${w}l${-px} ${-py}z`, F) + p(`M${w} 0l${px} ${py}v${H}l${-px} ${-py}z`, M3) + r(0, 0, w, H, M);
  if (pieds) s += p(`M12 ${H}h26v14h-26zM${w - 38} ${H}h26v14h-26z`, '#0A1957') + p(`M${w + px - 26} ${H + py}h16v12h-16z`, '#0A1957');
  labels.forEach((l, i) => { if (i === open) return; s += `<g transform="translate(${X(i)} ${Y(i)})" class="${cls}-f f${i}">${facade(fw, dh, l)}</g>`; });
  if (open != null) {
    const ox = X(open), oy = Y(open);
    s += r(ox, oy, fw, dh, N, 3);
    s += `<g transform="matrix(1 0 ${ex / 100} ${ey / 100} ${ox} ${oy})"><rect class="${cls}-haut" width="${fw}" height="100" fill="#0A1957"/></g>`;
    const dos = [[.16, M2, '2024'], [.36, B, '2025'], [.56, W, '2026'], [.76, M, 'À trier']];
    dos.forEach(([f, col, tx], i) => { const tx0 = 14 + i * ((fw - 74) / 3.2); s += `<g transform="translate(${ox + 6} ${oy})"><g class="${cls}-d" style="--dx:${(ex * f).toFixed(1)}px;--dy:${(ey * f).toFixed(1)}px">${p(`M0 -6h${tx0}l5 -15h48l5 15h${fw - 12 - tx0 - 58}v${dh - 20}h${-(fw - 12)}z`, col, `stroke="${N}" stroke-width="1.5"`)}${t(tx0 + 29, -9.500, tx, 9.500)}</g></g>`; if (papiers && i === 1) s += `<g transform="translate(${ox + fw / 2 + ex * .46} ${oy + ey * .46})"><g class="${cls}-p p1">${feuille(1)}</g><g class="${cls}-p p2">${feuille(2)}</g><g class="${cls}-p p3">${feuille(3)}</g></g>`; });
    s += `<g transform="matrix(${ex / 100} ${ey / 100} 0 1 ${ox + fw} ${oy})"><rect class="${cls}-cote" width="100" height="${dh}" fill="${M3}"/></g>`;
    s += `<g transform="translate(${ox} ${oy})"><g class="${cls}-av" style="--dx:${ex}px;--dy:${ey}px">${facade(fw, dh, labels[open])}</g></g>`;
  }
  return s + '</g>';
};
const feuille = i => p('M-44 -58h72l16 16v96h-88z', W, `stroke="${N}" stroke-width="2.500"`) + p('M28 -58v16h16', M, `stroke="${N}" stroke-width="2.500"`) + (i === 1 ? r(-34, -46, 40, 9, C, 2) + [-28, -18, -8, 2, 12].map((y, k) => ln(-34, y, [32, 26, 30, 14, 28][k], y)).join('') : i === 2 ? r(-34, -46, 22, 22, M, 2) + c(-23, -38, 4.500, N) + p('M-32 -25c0 -10 18 -10 18 0z', N) + ln(-4, -42, 18, -42, N) + [-14, -4, 6].map(y => ln(-34, y, 30, y)).join('') : r(-34, -46, 60, 12, B, 2) + [-24, -14, -4].map(y => r(-34, y - 4, 7, 7, W, 1.500, st(C, 2)) + ln(-20, y, 28, y)).join(''));

export const svg = (vb, body, o = {}) => `<svg viewBox="${vb}" ${o.label ? `role="img" aria-label="${o.label}"` : 'aria-hidden="true"'} class="${o.cls || 'ill'}" font-family="Instrument Sans, Arial, sans-serif" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

/* ---------- scènes des guides et des outils (400 x 300) ---------- */
const sol = (y = 262) => ln(24, y, 376, y, N, 3);
const S = {
  registre: () => `<g transform="translate(140 44) scale(.56)">${classeur({ w: 280, dh: 112, labels: ['Registre', 'Durées', 'Mentions'], open: 0, ext: 74, cls: 'cm', papiers: false, pieds: false })}</g>` + sol(255) + obj('tampon', 356, 226, .82, 0, 'o-tamp') + obj('facture', 52, 214, .74, -9),
  petite: () => obj('boutique', 200, 176, 1.75) + obj('carnet', 338, 214, .7, 8, 'o-flot') + obj('camera', 74, 88, .7, 0) + sol(),
  politique: () => r(112, 30, 170, 232, W, 5, st(N, 3.5)) + r(112, 30, 170, 34, C) + t(197, 53, 'Politique de confidentialité', 11, W) + [84, 100, 116].map((y, i) => ln(130, y, [262, 250, 226][i], y)).join('') + r(130, 134, 134, 26, M, 2) + ln(140, 147, 216, 147, N) + [178, 194, 210, 226, 242].map((y, i) => ln(130, y, [258, 240, 262, 222, 250][i], y)).join('') + `<g class="o-loupe">${obj('loupe', 262, 168, 1.15)}</g>` + sol(),
  client: () => obj('carnet', 130, 170, 1.7, -4) + obj('sablier', 288, 184, 1.42) + sol(),
  cameras: () => obj('affiche', 284, 158, 1.75, 0) + obj('camera', 112, 92, 1.45) + p('M150 116L250 96M150 128L252 186', 'none', st(M2, 3) + ' stroke-dasharray="4 8"') + sol(),
  demande: () => obj('enveloppe', 136, 146, 1.75, -5, 'o-flot') + obj('cv', 292, 172, 1.55, 6) + obj('calendrier', 74, 232, .62) + sol(268),
  fuite: () => obj('cadenas', 132, 186, 1.55, 0, '', true) + obj('chrono', 286, 168, 1.72) + sol(),
  prospection: () => obj('megaphone', 116, 168, 1.62, -6) + obj('telephone', 296, 162, 1.78, 5) + sol(),
  arnaque: () => obj('hamecon', 214, 98, 1.32, 0, 'o-peche') + `<g class="o-peche">${obj('enveloppe', 172, 176, 1.5, 8) + `<g transform="translate(228 214) rotate(-12)"><rect x="-56" y="-14" width="112" height="28" rx="3" fill="none" stroke="${C}" stroke-width="3.500"/>${t(0, 5, 'Officiel ?', 15, C)}</g>`}</g>` + sol(272),
  test: () => obj('bouclier', 200, 150, 1.95) + obj('postit', 330, 210, .8, 6) + obj('cle', 78, 222, .9) + sol(),
  durees: () => obj('broyeur', 208, 172, 1.7) + obj('calendrier', 70, 214, .85) + obj('sablier', 342, 206, .92) + sol(),
  mention: () => r(84, 44, 232, 218, W, 6, st(N, 3.500)) + r(84, 44, 232, 26, M, 5) + c(100, 57, 4, C) + c(114, 57, 4, B2) + r(108, 88, 184, 26, F, 3, st(G, 2.500)) + r(108, 124, 184, 44, F, 3, st(G, 2.500)) + ln(118, 101, 190, 101, N) + ln(118, 138, 262, 138) + ln(118, 150, 226, 150) + `<g class="o-ment">${r(108, 178, 184, 32, B, 3) + ln(118, 188, 278, 188, N, 2.600) + ln(118, 199, 238, 199, N, 2.600)}</g>` + r(108, 220, 82, 26, C, 4) + t(149, 238, 'Envoyer', 12, W) + sol()
};
export const scene = (k, label) => svg('0 0 400 290', S[k](), { cls: 'ill ill-' + k, label });

/* petite marque : tiroir et serrure */
export const marque = `<svg viewBox="0 0 40 40" aria-hidden="true" class="marque"><rect x="2" y="4" width="36" height="32" rx="4" fill="${C}"/><rect x="2" y="28" width="36" height="8" rx="4" fill="${N}"/><rect x="9" y="9" width="22" height="9" rx="1.500" fill="#fff"/><rect x="12" y="12.500" width="16" height="2" rx="1" fill="${C}"/><rect x="12" y="22" width="16" height="4" rx="2" fill="${B}"/></svg>`;
export const marqueClaire = `<svg viewBox="0 0 40 40" aria-hidden="true" class="marque"><rect x="2" y="4" width="36" height="32" rx="4" fill="${M}"/><rect x="2" y="28" width="36" height="8" rx="4" fill="${M2}"/><rect x="9" y="9" width="22" height="9" rx="1.500" fill="#fff"/><rect x="12" y="12.500" width="16" height="2" rx="1" fill="${C}"/><rect x="12" y="22" width="16" height="4" rx="2" fill="${C}"/></svg>`;
export const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="7" fill="${C}"/><path d="M0 30h40v3a7 7 0 0 1-7 7H7a7 7 0 0 1-7-7z" fill="${N}"/><rect x="7" y="7" width="26" height="12" rx="2" fill="#fff"/><path d="M11 13h18" stroke="${C}" stroke-width="3" stroke-linecap="round"/><rect x="11" y="23" width="18" height="5" rx="2.500" fill="${B}"/></svg>`;
