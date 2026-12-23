// Percorre a câmera inteira e acusa parede atravessada, tranco e velocidade irregular. Uso: node testes/roteiro.mjs
import { estado, C } from '../site/js/roteiro.js';
import { casa, estrutura } from '../site/js/casa.js';
const m = { casa: casa(), estrutura: estrutura() }, FOLGA = .2, N = 600; let erros = 0;
const caixas = q => [...m[q].p, ...m[q].vidros];
const longe = (o, e, corte) => { if (o.a[1] > corte) return 99; const b1 = Math.min(o.b[1], corte), d = [Math.max(o.a[0] - e[0], 0, e[0] - o.b[0]), Math.max(o.a[1] - e[1], 0, e[1] - b1), Math.max(o.a[2] - e[2], 0, e[2] - o.b[2])]; return Math.hypot(...d); };
for (const emPe of [false, true]) for (let i = 0; i < C.length; i++) for (const fase of [0, 1]) {
  if (fase && i === C.length - 1) continue; const L = []; for (let k = 0; k <= N; k++) L.push(estado(2 * i + fase + k / N * (1 - 1e-9), emPe));
  const telas = { 1: 1.7, 3: 2.2, 4: 1.7, 8: 1.7, 9: 2.2, 10: 1.7 }[i] || 1; let min = 99, onde = 0, peca, salto = 0, tranco = 0, vmax = 0, vm = 0, rot = 0; const V = [], G = [];
  L.forEach((e, k) => { for (const q of e.div >= .999 ? ['casa'] : e.div <= .001 ? ['estrutura'] : ['casa', 'estrutura']) for (const o of caixas(q)) { const d = longe(o, e.eye, e.corte); if (d < min) { min = d; onde = k / N; peca = `${q} ${o.a.map(v => v.toFixed(1))}..${o.b.map(v => v.toFixed(1))}`; } }
    if (k) { const a = L[k - 1], v = Math.hypot(...e.eye.map((x, j) => x - a.eye[j])) * N, dir = z => { const d = z.tgt.map((x, j) => x - z.eye[j]), n = Math.hypot(...d); return d.map(x => x / n); }, p = dir(a), q = dir(e), g = Math.hypot(...p.map((x, j) => x - q[j])) * N * 57.3; V.push(v); G.push(g); } });
  const J = V.map((v, k) => Math.hypot(v, C[i + 1]?.via.length ? 10 * G[k] / 57.3 : 0)), ritmo = Math.max(...J) / (J.reduce((a, b) => a + b) / J.length); vmax = Math.max(...V); vm = V.reduce((a, b) => a + b) / V.length; rot = Math.max(...G); for (let k = 1; k < V.length; k++) { tranco = Math.max(tranco, Math.abs(V[k] - V[k - 1]) / (vmax || 1)); salto = Math.max(salto, Math.abs(G[k] - G[k - 1]) / Math.max(rot, 20)); }
  const ruim = min < FOLGA || tranco > .03 || salto > .05 || rot / telas > 260 || vmax / telas > 70 || fase && ritmo > 1.9; if (ruim) erros++;
  if (fase || ruim) console.log(`${ruim ? 'ERRO' : 'ok  '} ${emPe ? 'em pé ' : 'deitado'} ${i}${fase ? '→' + (i + 1) : ' parada'}  folga ${min.toFixed(2)}${min < .4 ? ` (em ${onde.toFixed(2)}: ${peca})` : ''}  veloc. ${(vmax / telas).toFixed(0)} m/tela  ritmo ${ritmo.toFixed(2)}  giro máx ${(rot / telas).toFixed(0)}°/tela  tranco ${tranco.toFixed(3)} ${salto.toFixed(3)}`);
}
// Emendas: o fim de um trecho tem que ser igual ao começo do outro
for (const emPe of [false, true]) for (let k = 1; k < C.length * 2 - 1; k++) { const a = estado(k - 1e-7, emPe), b = estado(k + 1e-7, emPe); for (const x of ['eye', 'tgt', 'sol', 'ceu', 'lamp']) if (a[x].some((v, j) => Math.abs(v - b[x][j]) > 1e-3)) { console.log('ERRO emenda', k, x); erros++; } for (const x of ['fov', 'dx', 'dy', 'corte', 'cresce', 'exp', 'div']) if (Math.abs(a[x] - b[x]) > 1e-3) { console.log('ERRO emenda', k, x, a[x], b[x]); erros++; } }
console.log(erros ? `${erros} erro(s)` : 'Tudo certo'); process.exit(erros ? 1 : 0);
