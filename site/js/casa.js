// Modelo da casa ilustrativa. O mesmo arquivo serve ao site e ao cálculo da luz (maquetes/luz.html).
// Unidades em metros. Y para cima, frente da casa em +Z.
export const M = { reboco: 0, madeira: 1, piso: 2, concreto: 3, grama: 4, tecido: 5, metal: 6, solar: 7, agua: 8, folha: 9, chao: 10, pedra: 11, luz: 12, marmore: 13, cano: 14, azulejo: 15, taco: 16 };
const lin = h => [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));
const BR = '#f0ede6', NA = '#29435f', MD = '#b98050', ME = '#7d5535', PT = '#22262b', CZ = '#d9d4ca';

function base() {
  const p = [], vidros = [], luzes = [], arvores = [];
  // r: arredondado da quina; so: faces desenhadas; dens: definição da luz; no: não faz sombra
  const b = (x, y, z, w, h, d, cor, mat = 0, e = {}) => { p.push({ a: [x, y, z], b: [x + w, y + h, z + d], cor: lin(cor), mat, r: (mat === 0 || mat === 3) && Math.max(w, h, d) > 1.4 ? 0 : .008, ...e }); };
  const vidro = (x, y, z, w, h, d) => vidros.push({ a: [x, y, z], b: [x + w, y + h, z + d] });
  // luz embutida: retângulo virado para baixo
  const luz = (x, y, z, w, d, f = 1) => { luzes.push([x, y, z, w, d, f]); b(x, y, z, w, .012, d, '#fff1d8', M.luz, { no: 1, nb: 1 }); };
  const arvore = (x, z, h, larg, sem, y = .05) => arvores.push({ x, y, z, h, larg, sem });
  b(-45, -1.25, -45, 90, 1, 90, '#8a8a8a', M.chao, { so: [2], dens: .12, r: 0 });
  b(-5.5, -.25, -3.5, 22.5, .3, 18, '#7f9566', M.grama, { dens: .45, r: .02 });
  return { p, vidros, luzes, arvores, b, vidro, luz, arvore };
}

export function casa() {
  const c = base(), { b, vidro, luz, arvore } = c;
  // Terraço, caminho e piscina
  b(-.6, .05, -.6, 12.2, .25, 9.4, CZ, M.pedra);
  for (let i = 0; i < 5; i++) b(2, .05, 9 + i * 1.06, 1.7, .1, .88, CZ, M.pedra);
  b(4.2, .05, 8.8, 10.4, .25, .8, MD, M.taco); b(4.2, .05, 9.6, .8, .25, 3, MD, M.taco); b(11, .05, 9.6, 3.6, .25, 3, MD, M.taco); b(4.2, .05, 12.6, 10.4, .25, .8, MD, M.taco);
  b(5, .05, 9.6, 6, .03, 3, '#5fb0c4', M.azulejo, { r: 0 });
  for (const x of [11.7, 13.1]) { // espreguiçadeiras
    b(x, .42, 10, .75, .07, 1.95, MD, M.madeira); for (const q of [[.03, .05], [.66, .05], [.03, 1.84], [.66, 1.84]]) b(x + q[0], .3, 10 + q[1], .06, .12, .06, MD, M.madeira);
    b(x + .03, .49, 10.02, .69, .1, 1.9, BR, M.tecido, { r: .035 }); b(x + .12, .59, 10.06, .5, .1, .32, NA, M.tecido, { r: .04 });
  }
  b(12.72, .3, 11.1, .05, 2.45, .05, PT, M.metal); b(11.6, 2.62, 9.95, 2.3, .07, 2.3, BR, M.tecido, { r: .03 }); b(12.55, .3, 10.93, .4, .06, .4, PT, M.metal);
  b(12.57, .3, 10.2, .32, .34, .32, ME, M.madeira);

  // Térreo: paredes
  b(0, .3, 0, 10, 3, .2, BR); b(0, .3, .2, .2, 3, 6.8, BR); b(9.8, .3, .2, .2, 3, 6.8, BR); b(.2, .3, 6.8, 2.52, 3, .2, BR);
  b(2.6, .3, .2, .12, 3, 2.7, BR); b(2.6, .3, 3.9, .12, 3, 2.9, BR); b(2.6, 2.6, 2.9, .12, .7, 1, BR); b(.2, .3, 3.3, 2.4, 3, .12, BR);
  for (let i = 0; i < 14; i++) b(.03 + i * .195, .3, 7.02, .085, 3, .1, MD, M.madeira);
  b(2.72, .3, .2, 7.08, .015, 6.55, '#c9c1b3', M.piso, { r: 0 });
  // Esquadrias do térreo
  b(2.72, .3, 6.56, 7.08, .05, .1, PT, M.metal); b(2.72, 3.22, 6.56, 7.08, .08, .1, PT, M.metal);
  for (let i = 0; i < 5; i++) b(2.72 + i * 1.755, .35, 6.57, .06, 2.87, .08, PT, M.metal);
  for (let i = 0; i < 4; i++) if (i !== 1) vidro(2.78 + i * 1.755, .35, 6.6, 1.695, 2.87, .012);
  // Laje do piso superior, com o vão da escada
  b(-2, 3.3, 1.3, 13, .3, 6.3, BR); b(-2, 3.3, -.4, 13, .3, .6, BR); b(-2, 3.3, .2, 5.2, .3, 1.1, BR); b(6.3, 3.3, .2, 4.7, .3, 1.1, BR);
  // Escada solta com ripas até o teto
  for (let i = 0; i < 15; i++) { const x = 3.2 + i * .205, y = .3 + (i + 1) * .206; b(x, y - .06, .24, .3, .06, 1.02, MD, M.madeira, { r: .012 }); if (i < 14) b(x + .13, y, 1.2, .022, 3.3 - y, .022, PT, M.metal, { r: 0 }); }
  // Sala
  b(2.72, .3, 3.95, .05, 3, 2.6, MD, M.madeira); for (let i = 0; i < 26; i++) b(2.77, .3, 3.97 + i * .1, .025, 3, .05, MD, M.madeira, { r: 0 });
  b(2.8, 1.25, 4.55, .05, .82, 1.45, '#121417', M.metal, { liso: 1 }); b(2.8, .52, 4.15, .42, .32, 2.25, BR, M.reboco); b(2.92, .84, 4.3, .2, .05, .3, NA, M.tecido); b(2.95, .84, 6, .14, .3, .14, '#b87444', M.reboco, { r: .03 });
  b(3.45, .315, 3.7, 3.05, .02, 2.75, '#dcd6c8', M.tecido, { r: .006 });
  b(5.35, .42, 3.95, 1.05, .22, 2.35, '#d3ccbe', M.tecido, { r: .03 }); b(6.14, .6, 3.95, .26, .52, 2.35, '#d3ccbe', M.tecido, { r: .05 });
  for (const z of [3.95, 6.1]) b(5.35, .6, z, .95, .24, .2, '#d3ccbe', M.tecido, { r: .05 });
  for (const z of [4.17, 5.14]) { b(5.3, .62, z, .86, .16, .95, '#ddd6c9', M.tecido, { r: .045 }); b(5.98, .76, z + .04, .2, .42, .87, '#ddd6c9', M.tecido, { r: .06 }); }
  b(5.82, .78, 4.24, .15, .4, .42, NA, M.tecido, { r: .055 }); b(5.8, .78, 5.6, .15, .38, .4, '#b87444', M.tecido, { r: .055 }); b(5.78, .78, 4.7, .12, .3, .34, BR, M.tecido, { r: .05 });
  for (const q of [[5.4, 4], [6.3, 4], [5.4, 6.22], [6.3, 6.22]]) b(q[0], .33, q[1], .05, .1, .05, PT, M.metal);
  b(3.95, .62, 4.5, .75, .05, 1.35, MD, M.madeira, { r: .02 }); b(4.02, .45, 4.6, .6, .03, 1.15, ME, M.madeira); for (const q of [[3.98, 4.53], [4.63, 4.53], [3.98, 5.78], [4.63, 5.78]]) b(q[0], .33, q[1], .04, .3, .04, PT, M.metal);
  b(4.1, .67, 4.7, .28, .035, .38, NA, M.tecido); b(4.12, .705, 4.73, .24, .03, .32, BR, M.tecido); b(4.3, .67, 5.35, .22, .1, .22, '#d8cfc0', M.reboco, { r: .04 });
  b(3.9, .5, 2.75, .85, .18, .8, NA, M.tecido, { r: .05 }); b(3.9, .66, 2.75, .85, .5, .2, NA, M.tecido, { r: .07 }); for (const x of [3.88, 4.61]) b(x, .6, 2.8, .15, .28, .74, NA, M.tecido, { r: .05 }); for (const q of [[3.95, 2.8], [4.65, 2.8], [3.95, 3.45], [4.65, 3.45]]) b(q[0], .31, q[1], .04, .2, .04, ME, M.madeira);
  b(6.62, .315, 6.05, .28, .03, .28, PT, M.metal); b(6.75, .34, 6.18, .025, 1.45, .025, PT, M.metal, { r: 0 }); b(6.58, 1.75, 6.01, .36, .3, .36, '#ffe9c4', M.luz, { nb: 1, no: 1, r: .02 });
  // Jantar
  b(7.15, 1.02, 3.75, 2.1, .055, 1.02, MD, M.madeira, { r: .015 }); for (const x of [7.5, 8.8]) b(x, .315, 3.95, .08, .705, .62, PT, M.metal);
  b(7.9, 1.075, 4.12, .6, .05, .26, '#d8cfc0', M.reboco, { r: .02 }); for (const z of [3.92, 4.38]) for (const x of [7.3, 8.65]) b(x, 1.075, z, .26, .012, .22, BR, M.reboco);
  for (const x of [7.25, 7.97, 8.69]) for (const s of [0, 1]) { const z = s ? 4.72 : 3.35; b(x, .72, z, .45, .06, .45, '#cbbfae', M.tecido, { r: .025 }); b(x, .8, s ? z + .4 : z, .45, .4, .05, '#cbbfae', M.tecido, { r: .022 }); for (const q of [[.02, .02], [.4, .02], [.02, .4], [.4, .4]]) b(x + q[0], .315, z + q[1], .03, .41, .03, ME, M.madeira, { r: 0 }); }
  for (const x of [7.55, 8.1, 8.65]) { b(x + .075, 2.3, 4.2, .008, 1, .008, PT, M.metal, { r: 0, no: 1, nb: 1 }); b(x, 2.08, 4.12, .16, .24, .16, '#ffe6bd', M.luz, { nb: 1, no: 1, r: .03 }); }
  // Cozinha
  b(6.75, .4, .2, 3.05, .8, .6, NA, M.reboco); b(6.75, .315, .25, 3.05, .085, .5, PT, M.metal); b(6.75, 1.2, .2, 3.05, .035, .63, '#e9e6e0', M.marmore); b(6.75, 1.235, .2, 3.05, .75, .02, '#e9e6e0', M.marmore);
  for (let i = 1; i < 5; i++) b(6.75 + i * .61, .42, .8, .006, .76, .004, PT, M.metal, { r: 0 });
  for (let i = 0; i < 5; i++) b(6.75 + i * .61, 2, .2, .602, .85, .36, MD, M.madeira, { r: .004 });
  b(8, 1.235, .3, .7, .01, .42, PT, M.metal, { liso: 1 }); b(7.3, 1.235, .3, .02, .28, .02, PT, M.metal); b(7.3, 1.5, .3, .02, .02, .2, PT, M.metal);
  b(7.1, .315, 1.95, 2.3, .885, .75, BR, M.reboco); b(7, 1.2, 1.88, 2.5, .045, 1.05, '#e9e6e0', M.marmore, { r: .01 }); b(8.8, 1.245, 2.2, .34, .08, .34, MD, M.madeira, { r: .03 });
  for (const x of [7.35, 8.05, 8.75]) { b(x, .95, 2.95, .36, .05, .36, MD, M.madeira, { r: .018 }); for (const q of [[.02, .02], [.31, .02], [.02, .31], [.31, .31]]) b(x + q[0], .315, 2.95 + q[1], .025, .635, .025, PT, M.metal, { r: 0 }); b(x + .02, .55, 2.97, .32, .02, .02, PT, M.metal, { r: 0 }); }
  // Lavabo e escritório
  b(.2, .3, .2, 2.4, .012, 3.1, '#b9c3c6', M.azulejo, { r: 0 }); b(.3, .7, .25, 1.2, .3, .5, MD, M.madeira); b(.28, 1, .23, 1.24, .05, .54, '#e9e6e0', M.marmore); b(.5, 1.3, .2, .8, .95, .02, '#bcd0d8', M.metal, { liso: 1 });
  b(1.85, .312, .3, .42, .42, .68, BR, M.reboco, { r: .06 }); b(1.8, .312, .22, .52, .82, .18, BR, M.reboco, { r: .03 }); b(.2, .32, 2.2, 1.1, .02, 1.05, '#8fa0a5', M.azulejo); vidro(1.3, .32, 2.2, .012, 2, 1.05);
  b(.2, .3, 3.42, 2.4, .015, 3.38, MD, M.taco, { r: 0 }); b(.3, 1, 5, .65, .045, 1.6, MD, M.madeira); for (const z of [5.05, 6.5]) b(.35, .315, z, .55, .685, .04, PT, M.metal); b(.35, 1.045, 5.5, .04, .4, .65, PT, M.metal); b(1.1, .72, 5.55, .5, .07, .5, NA, M.tecido, { r: .03 }); b(1.55, .79, 5.55, .06, .5, .5, NA, M.tecido, { r: .025 }); b(1.3, .315, 5.77, .06, .41, .06, PT, M.metal);
  for (let i = 0; i < 4; i++) { b(.2, .8 + i * .55, 3.45, .28, .03, 1.3, MD, M.madeira); b(.22, .83 + i * .55, 3.5 + i * .12, .2, .26, .4, [NA, '#b87444', BR, NA][i], M.tecido); }

  // Superior: paredes
  b(-2, 3.6, -.4, 9.6, 2.8, .2, BR); b(-2, 3.6, -.2, .2, 2.8, 7.8, BR); b(7.4, 3.6, -.2, .2, 2.8, 7.8, BR);
  for (const [x, w] of [[-1.8, 3.4], [2.5, .5], [3.9, 3.5]]) b(x, 3.6, 2.5, w, 2.8, .12, BR); for (const x of [1.6, 3]) b(x, 5.8, 2.5, .9, .6, .12, BR);
  b(2.68, 3.6, 2.62, .12, 2.8, 3.26, BR);
  b(-1.8, 3.6, 2.62, 4.48, .02, 3.26, MD, M.taco, { r: 0 }); b(2.8, 3.6, 2.62, 4.6, .02, 3.26, MD, M.taco, { r: 0 });
  b(-1.8, 3.6, 5.86, 9.2, .06, .08, PT, M.metal); b(-1.8, 6.33, 5.86, 9.2, .07, .08, PT, M.metal);
  for (const x of [-1.8, -.32, 1.16, 2.71, 4.28, 5.84, 7.35]) b(x, 3.66, 5.87, .05, 2.67, .06, PT, M.metal);
  for (const [x, w] of [[-1.75, 1.43], [1.21, 1.5], [2.76, 1.52], [5.89, 1.46]]) vidro(x, 3.66, 5.89, w, 2.67, .012);
  b(-1.8, 3.6, 5.94, 9.2, .015, 1.66, CZ, M.pedra, { r: 0 });
  vidro(-1.78, 3.65, 7.46, 5.1, .95, .014); b(-1.8, 4.6, 7.44, 5.14, .035, .05, PT, M.metal); b(-1.8, 3.6, 7.43, 5.14, .06, .07, PT, M.metal);
  for (let i = 0; i < 18; i++) b(3.38 + i * .232, 3.6, 7.4, .085, 2.8, .12, MD, M.madeira);
  // guarda-corpo do vão da escada
  for (let i = 0; i < 16; i++) b(3.25 + i * .2, 3.6, 1.34, .02, 1, .02, PT, M.metal, { r: 0 }); b(3.2, 4.6, 1.33, 3.1, .03, .04, PT, M.metal);
  // Cobertura
  b(-2, 6.4, -.4, 9.6, .3, 8, BR); for (const q of [[-2, -.4, 9.6, .16], [-2, 7.44, 9.6, .16]]) b(q[0], 6.7, q[1], q[2], .28, q[3], BR); for (const x of [-2, 7.44]) b(x, 6.7, -.24, .16, .28, 7.68, BR);
  b(-1.84, 6.7, -.24, 9.28, .03, 7.68, '#aaa79f', M.pedra, { r: 0 });
  b(4.9, 6.73, .1, 2.2, 1.15, 1.7, BR); b(4.8, 7.88, 0, 2.4, .08, 1.9, BR);
  for (let j = 0; j < 2; j++) { for (let i = 0; i < 7; i++) b(-1.3 + i * 1.14, 6.86, 2.55 + j * 2.05, 1.1, .045, 1.95, '#10233f', M.solar, { r: .006 }); for (const z of [.4, 1.5]) b(-1.35, 6.8, 2.55 + j * 2.05 + z, 8.0, .06, .05, '#b9bfc4', M.metal); for (let i = 0; i < 5; i++) for (const z of [.4, 1.5]) b(-1.2 + i * 1.9, 6.73, 2.55 + j * 2.05 + z, .05, .07, .05, '#b9bfc4', M.metal, { r: 0 }); }
  // Floreira sobre a marquise
  b(8.2, 3.6, 6.6, 2.6, .35, .7, BR);

  // Quarto principal
  b(-1.8, 3.62, 2.62, .06, 1.35, 3.24, MD, M.madeira); b(-1.74, 3.75, 3.3, 2.12, .2, 1.85, ME, M.madeira, { r: .015 }); b(-1.7, 3.95, 3.34, 2.04, .24, 1.77, BR, M.tecido, { r: .06 });
  b(-1.05, 4.0, 3.31, 1.42, .23, 1.83, '#d9d2c5', M.tecido, { r: .065 }); b(-.35, 4.04, 3.29, .62, .22, 1.87, NA, M.tecido, { r: .06 });
  for (const z of [3.45, 4.28]) { b(-1.66, 4.18, z, .3, .32, .72, BR, M.tecido, { r: .09 }); b(-1.42, 4.19, z + .1, .18, .28, .52, z < 4 ? '#b87444' : NA, M.tecido, { r: .075 }); }
  for (const z of [2.72, 5.22]) { b(-1.74, 3.8, z, .48, .32, .5, MD, M.madeira, { r: .012 }); b(-1.5, 4.85, z + .25, .008, 1.55, .008, PT, M.metal, { r: 0, nb: 1, no: 1 }); b(-1.57, 4.62, z + .18, .15, .24, .15, '#ffe6bd', M.luz, { nb: 1, no: 1, r: .03 }); }
  b(-1.6, 4.12, 2.8, .2, .04, .26, NA, M.tecido); b(-1.4, 3.62, 2.95, 2.9, .02, 2.6, '#dcd6c8', M.tecido, { r: .006 }); b(.5, 3.98, 3.55, .42, .1, 1.35, '#b87444', M.tecido, { r: .035 }); for (const z of [3.62, 4.78]) b(.54, 3.64, z, .34, .34, .04, PT, M.metal);
  b(2.62, 4.3, 3.5, .05, .75, 1.3, '#121417', M.metal, { liso: 1 }); b(2.32, 3.95, 3.1, .36, .28, 2.2, BR, M.reboco);
  b(-1.72, 5.2, 3.75, .03, .75, .95, MD, M.madeira); b(-1.69, 5.24, 3.79, .012, .67, .87, BR, M.reboco); b(-1.678, 5.34, 3.9, .008, .3, .38, NA, M.tecido, { r: 0 }); b(-1.678, 5.5, 4.22, .008, .28, .3, '#b87444', M.tecido, { r: 0 });
  // Quarto 2
  b(5.4, 3.8, 3.0, 1.95, .16, 1.1, MD, M.madeira); b(5.42, 3.96, 3.03, 1.9, .2, 1.04, BR, M.tecido, { r: .055 }); b(5.42, 4.02, 3.01, 1.1, .17, 1.08, '#b87444', M.tecido, { r: .05 }); b(6.92, 4.15, 3.15, .34, .13, .75, NA, M.tecido, { r: .055 });
  b(2.85, 4.3, 3.9, .6, .04, 1.6, MD, M.madeira); for (const z of [3.95, 5.42]) b(2.9, 3.62, z, .5, .68, .03, PT, M.metal); b(3.6, 4.02, 4.4, .46, .07, .46, NA, M.tecido, { r: .03 }); b(4.03, 4.1, 4.4, .05, .45, .46, NA, M.tecido, { r: .022 }); b(3.8, 3.62, 4.6, .06, .4, .06, PT, M.metal);
  b(4.6, 3.62, 2.63, 2.7, 2.5, .3, BR, M.reboco); for (let i = 1; i < 4; i++) b(4.6 + i * .675, 3.66, 2.93, .006, 2.42, .004, PT, M.metal, { r: 0 });

  // Luzes embutidas
  for (const l of [[3.9, 3.29, 4.6, 1.3, .9], [7.4, 3.29, 4.1, 1.5, .35], [7.4, 3.29, 1.4, 1.7, .3], [.9, 3.29, 1.2, .7, .7, .7], [.9, 3.29, 4.8, .7, .7, .7], [4, 3.29, 7.05, .35, .12, 2], [6.4, 3.29, 7.05, .35, .12, 2], [8.8, 3.29, 7.05, .35, .12, 2], [-1.2, 3.29, 6.2, .35, .12, 1.6], [-.2, 6.39, 4, .9, .5], [4.8, 6.39, 4.3, .9, .5], [1.5, 6.39, 1.2, 1.6, .3, .7], [-.6, 6.39, 6.7, .35, .12, 1.6], [2, 6.39, 6.7, .35, .12, 1.6]]) luz(...l);
  arvore(-4.3, .9, 5.2, 1.7, 3); arvore(2.2, -2.7, 8.6, 2.1, 7); arvore(15.2, 1.6, 6.4, 2.3, 11); arvore(14.8, -1.8, 4.6, 1.7, 5); arvore(-2.6, -2.4, 6.8, 2, 17);
  return c;
}

export function estrutura() {
  const c = base(), { b, arvore } = c, C = '#c6cbb8', L = '#d3d8c6', A = '#c0703a';
  b(-.6, .05, -.6, 12.2, .25, 9.4, '#aeb7a2', M.concreto);
  b(4.6, .05, 9.2, 6.8, .25, .4, L, M.concreto); b(4.6, .05, 12.6, 6.8, .25, .4, L, M.concreto); b(4.6, .05, 9.6, .4, .25, 3, L, M.concreto); b(11, .05, 9.6, .4, .25, 3, L, M.concreto); b(5, .05, 9.6, 6, .03, 3, '#a9b3a0', M.concreto, { r: 0 });
  const XT = [0, 3.0, 6.4, 9.7], XS = [-2, .6, 4.0, 7.3], ZT = [0, 3.3, 6.6], ZS = [-.4, 3.3, 7.3];
  for (const x of XT) for (const z of ZT) { b(x - .25, .3, z - .25, .8, .14, .8, L, M.concreto); b(x, .44, z, .3, 2.46, .3, C, M.concreto); }
  for (const z of ZT) b(0, 2.9, z, 10, .4, .3, C, M.concreto); for (const x of XT) for (const [z, d] of [[.3, 3], [3.6, 3]]) b(x, 2.9, z, .3, .4, d, C, M.concreto);
  b(-2, 3.3, 1.3, 13, .3, 6.3, L, M.concreto); b(-2, 3.3, -.4, 13, .3, .6, L, M.concreto); b(-2, 3.3, .2, 5.2, .3, 1.1, L, M.concreto); b(6.3, 3.3, .2, 4.7, .3, 1.1, L, M.concreto);
  // escada em concreto
  for (let i = 0; i < 15; i++) b(3.2 + i * .205, .3 + i * .206, .24, .205, .206, 1.02, C, M.concreto, { r: 0 });
  for (const x of XS) for (const z of ZS) b(x, 3.6, z, .3, 2.4, .3, C, M.concreto);
  for (const z of ZS) b(-2, 6, z, 9.6, .4, .3, C, M.concreto); for (const x of XS) for (const [z, d] of [[-.1, 3.4], [3.6, 3.7]]) b(x, 6, z, .3, .4, d, C, M.concreto);
  b(-2, 6.4, -.4, 9.6, .3, 8, L, M.concreto);
  for (const x of XS) for (const z of ZS) { for (const [p, q] of [[.04, .04], [.23, .04], [.04, .23], [.23, .23]]) b(x + p, 6.7, z + q, .03, .85, .03, A, M.metal, { r: 0 }); for (const y of [6.85, 7.05, 7.25]) { b(x + .03, y, z + .03, .24, .015, .015, A, M.metal, { r: 0 }); b(x + .03, y, z + .255, .24, .015, .015, A, M.metal, { r: 0 }); b(x + .03, y, z + .03, .015, .015, .24, A, M.metal, { r: 0 }); b(x + .255, y, z + .03, .015, .015, .24, A, M.metal, { r: 0 }); } }
  // material de obra
  for (let k = 0; k < 4; k++) for (let i = 0; i < 4 - (k > 2); i++) b(8.2 + i * .42, .3 + k * .2, 4.6, .4, .19, .9, '#b9683c', M.reboco, { r: .01 });
  for (let i = 0; i < 6; i++) b(12.4 + i * .03, .05 + i * .06, 2, 1.1, .055, 3.6, MD, M.madeira);
  for (let i = 0; i < 8; i++) b(-3.8 + i * .09, .05, 6.5, .035, .035, 5, A, M.metal, { r: 0 });
  // andaime
  for (const x of [11.3, 12.2]) for (const z of [-.2, 1.8]) b(x, .05, z, .05, 5.6, .05, '#8b989a', M.metal, { r: 0 });
  for (const y of [1.9, 3.75]) { b(11.3, y, -.2, .95, .05, 2.05, MD, M.madeira); for (const x of [11.3, 12.2]) b(x, y + .95, -.2, .04, .04, 2.05, '#8b989a', M.metal, { r: 0 }); }
  arvore(-4.3, .9, 5.2, 1.7, 3); arvore(2.2, -2.7, 8.6, 2.1, 7); arvore(15.2, 1.6, 6.4, 2.3, 11); arvore(14.8, -1.8, 4.6, 1.7, 5); arvore(-2.6, -2.4, 6.8, 2, 17);
  return c;
}

// Instalações: linhas que crescem com a rolagem. Cada caminho é uma lista de pontos.
export const CANOS = [
  { cor: '#3fa9e8', e: .085, p: [[5.9, 7.7, 1], [5.9, 6.95, 1], [2.9, 6.95, 1], [2.9, 6.95, 2.7], [2.45, 6.95, 2.7], [2.45, 3.75, 2.7], [2.45, .75, 2.7], [.7, .75, 2.7], [.7, .75, .5], [.7, 1.3, .5]] },
  { cor: '#3fa9e8', e: .085, p: [[5.9, 6.95, 1], [7.1, 6.95, 1], [7.1, 3.75, 1], [7.1, 1.1, 1], [7.1, 1.1, .6], [9.2, 1.1, .6], [9.2, 1.5, .6]] },
  { cor: '#3fa9e8', e: .085, p: [[2.45, 3.75, 2.7], [-1, 3.75, 2.7], [-1, 3.75, 1], [-1, 4.4, 1]] },
  { cor: '#58c27d', e: .14, p: [[-1.3, 3.72, 1.6], [2.1, 3.72, 1.6], [2.1, .42, 1.6], [2.1, .42, 8.2], [2.1, .16, 8.2], [2.1, .16, 14]] },
  { cor: '#58c27d', e: .14, p: [[9, .42, 1.3], [2.1, .42, 1.3], [2.1, .42, 1.6]] },
  { cor: '#ffb53d', e: .055, p: [[-.1, 1.6, 7.1], [-.1, 3.1, 7.1], [-.1, 3.72, 7.1], [1.6, 3.72, 7.1], [1.6, 3.72, 4.8], [5, 3.72, 4.8], [5, 3.72, 5], [8.2, 3.72, 5], [8.2, 3.72, 2], [8.2, 1.5, 2]] },
  { cor: '#ffb53d', e: .055, p: [[5, 3.72, 5], [5, 2.55, 5]] },
  { cor: '#ffb53d', e: .055, p: [[1.6, 3.72, 4.8], [1.6, 6.8, 4.8], [-.4, 6.8, 4.8], [-.4, 5.6, 4.8]] },
  { cor: '#ffb53d', e: .055, p: [[1.6, 6.8, 4.8], [5.4, 6.8, 4.8], [5.4, 5.6, 4.8]] },
];

// Empacota as faces no mapa de luz. Tem de ser determinístico: o site refaz a mesma conta.
export const MAPA = { casa: { tam: 2048, dens: 38 }, estrutura: { tam: 1024, dens: 23 } };
export function faces(modelo, { tam, dens }) {
  const F = [], P = modelo.p, eps = .002;
  P.forEach((o, i) => { for (let f = 0; f < 6; f++) {
    if (o.so && !o.so.includes(f)) continue;
    const a = f >> 1, u = (a + 1) % 3, v = (a + 2) % 3, lado = f & 1 ? o.a[a] - eps : o.b[a] + eps;
    // face totalmente encostada em outra peça não aparece
    if (!o.nb && P.some((q, j) => j !== i && !q.no && lado > q.a[a] && lado < q.b[a] && o.a[u] >= q.a[u] - 1e-6 && o.b[u] <= q.b[u] + 1e-6 && o.a[v] >= q.a[v] - 1e-6 && o.b[v] <= q.b[v] + 1e-6)) continue;
    const lu = o.b[u] - o.a[u], lv = o.b[v] - o.a[v], k = dens * (o.dens || 1);
    F.push({ i, f, a, u, v, lu, lv, nb: !!o.nb, w: Math.min(tam - 4, Math.max(2, Math.ceil(lu * k))), h: Math.min(tam - 4, Math.max(2, Math.ceil(lv * k))) });
  } });
  const ordem = F.filter(f => !f.nb).sort((m, n) => n.h - m.h || n.w - m.w || m.i - n.i || m.f - n.f);
  let x = 0, y = 0, alt = 0;
  for (const f of ordem) { if (x + f.w + 4 > tam) { x = 0; y += alt; alt = 0; } f.x = x + 2; f.y = y + 2; x += f.w + 4; alt = Math.max(alt, f.h + 4); }
  return { F, usado: y + alt };
}
// Bolas de folhagem de cada árvore (sombra no cálculo da luz e miolo no site)
export function copas(t) {
  let s = t.sem * 7919; const al = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const r = []; for (let i = 0; i < 9; i++) { const an = i * 2.4 + al(), q = i ? t.larg * (.35 + .3 * al()) : 0; r.push([t.x + Math.cos(an) * q, t.y + t.h * (.55 + .36 * (i / 9)) + (al() - .5) * .3, t.z + Math.sin(an) * q, t.larg * (.42 + .16 * al()) * (i > 6 ? .8 : 1)]); }
  return r;
}
