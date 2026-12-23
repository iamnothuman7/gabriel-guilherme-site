// Roteiro da câmera: só contas, sem página. O teste (testes/roteiro.mjs) usa este mesmo arquivo.
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
/* Cenas. eye/tgt: câmera e alvo. dx: onde a casa fica na tela (-1 esquerda, 1 direita).
   v: ajustes para celular em pé (dy sobe a casa). via: pontos por onde a câmera passa até chegar.
   div: 1 = casa pronta, 0 = estrutura. giro: quanto a câmera anda enquanto o texto está parado. */
const DIA = { sol: [2.75, 2.2, 1.6], ceu: [.5, .64, .86], lamp: [.5, .36, .2], exp: .78 };
const DENTRO = { sol: [2.7, 2.2, 1.65], ceu: [.95, 1.03, 1.15], lamp: [.85, .6, .36], exp: .74 };
const NOITE = { sol: [.02, .025, .04], ceu: [.07, .1, .17], lamp: [2.3, 1.5, .8], exp: 1.05 };
const AZ = [rgb('#17253d'), rgb('#2c4b6c')], VE = [rgb('#17322f'), rgb('#2a5552')], NO = [rgb('#0a1120'), rgb('#16243c')], SA = [rgb('#4f7460'), rgb('#a9c0ae')];
const base = { dx: 0, dy: 0, fov: .56, corte: 8.2, cresce: 0, div: 1, giro: 0, g: AZ, m: VE, via: [], ...DIA };
export const C = [
  { eye: [-9, 4.2, 31], tgt: [4.6, 3.3, 3], fov: .56, dy: -.07, div: null, v: { eye: [-10, 5, 35], tgt: [4.2, 3.4, 3], fov: .52, dy: .06 } },
  { eye: [-14, 5.6, 27], tgt: [4.4, 3.2, 3.5], dx: .4, giro: .12, v: { eye: [-16, 6, 26], dy: .36, dx: 0 } },
  { eye: [21, 8, 26], tgt: [4.6, 3.2, 3.5], dx: -.42, div: 0, giro: -.12, v: { eye: [23, 8, 27], dy: .36, dx: 0 } },
  { eye: [3.6, 27, 15], tgt: [5, .8, 4.4], corte: 1.95, dx: .4, giro: .16, exp: .95, lamp: [.9, .66, .4], ceu: [1, 1.1, 1.25], v: { eye: [3.8, 30, 19], dy: .36, dx: 0 } },
  { eye: [6.7, 1.85, 1.75], tgt: [3.7, 1.15, 5], fov: 1.0, giro: .06, via: [{ eye: [5.2, 8, 18.5], tgt: [5, 1.7, 4.2], corte: 8.2 }, { eye: [5.4, 2.1, 10.5], tgt: [4.7, 1.45, 3.8] }, { eye: [5.42, 1.85, 6.6], tgt: [3.4, 1.3, 3.6] }, { eye: [6.3, 1.85, 3.7], tgt: [2.8, 1.2, 4.2] }], ...DENTRO, v: { eye: [6.9, 1.9, 1.7], tgt: [3.7, 1.0, 4.7], fov: .86, dy: .3 } },
  { eye: [-6, 1.5, 18], tgt: [3.6, 3.9, 3], fov: .68, div: 0, dx: .36, giro: .14, via: [{ eye: [6.3, 1.85, 3.7], tgt: [2.8, 1.2, 4.2] }, { eye: [5.42, 1.85, 6.6], tgt: [3.8, 1.4, 3.4] }, { eye: [4.6, 1.8, 11.5], tgt: [4.2, 2, 3.4], ...DIA }], v: { eye: [-10, 1.8, 19], tgt: [3.4, 3.4, 3], fov: .6, dy: .36, dx: 0 } },
  { eye: [-10, 14, 23], tgt: [4.6, 3.1, 3.8], div: 0, dx: -.38, cresce: 1, giro: .12, v: { eye: [-11, 14, 27], dy: .36, dx: 0 } },
  { eye: [-6, 15.5, 16], tgt: [3, 6, 3.8], fov: .5, cresce: 1, dx: .38, giro: .16, g: SA, v: { eye: [-7, 17, 20], dy: .36, dx: 0 } },
  { eye: [10.4, 2.9, 25], tgt: [5.2, 2.7, 6], fov: .58, dx: .36, giro: .12, v: { eye: [17, 4, 23], tgt: [6, 2.5, 6], fov: .6, dy: .34, dx: 0 } },
  { eye: [3.5, 1.8, 5.9], tgt: [8.4, 1.25, 2.6], fov: .98, giro: -.06, via: [{ eye: [6, 2.1, 13], tgt: [5.8, 1.7, 3.4] }, { eye: [5.5, 1.85, 6.9], tgt: [6.5, 1.4, 2.6] }, { eye: [4.7, 1.83, 5.9], tgt: [7.6, 1.3, 2.4] }], ...DENTRO, v: { via: [{ eye: [6, 2.1, 13], tgt: [5.8, 1.7, 3.4] }, { eye: [5.45, 1.88, 6.7], tgt: [6.7, 1.4, 2.4] }], eye: [4.9, 1.95, 4.7], tgt: [8.1, 1.3, 1.2], fov: .9, dy: .26 } },
  { eye: [2.2, 5.15, 5.55], tgt: [-1.4, 4.35, 3.9], fov: .98, giro: .06, via: [{ eye: [4.7, 1.83, 5.9], tgt: [7.2, 1.4, 2.4] }, { eye: [5.45, 1.9, 7.2], tgt: [5.9, 1.7, 2] }, { eye: [3.6, 3.4, 13], tgt: [2.9, 3.2, 2.6], ...DIA }, { eye: [.6, 5.4, 9.2], tgt: [.1, 4.9, 3] }, { eye: [.45, 5.4, 6], tgt: [-.8, 4.7, 3] }, { eye: [1.2, 5.3, 5.3], tgt: [-.8, 4.35, 2.7] }], ...DENTRO, v: { via: [{ eye: [5.45, 1.9, 7], tgt: [6.2, 1.6, 2] }, { eye: [3.6, 3.4, 13], tgt: [2.9, 3.2, 2.6], ...DIA }, { eye: [.6, 5.4, 9.2], tgt: [.1, 4.9, 3] }, { eye: [.45, 5.4, 6], tgt: [-.8, 4.7, 3] }, { eye: [1.2, 5.3, 5.3], tgt: [-.8, 4.35, 2.7] }], eye: [2.1, 5.2, 5.5], tgt: [-1.2, 4.3, 3.9], fov: .84, dy: .28 } },
  { eye: [13.5, 3.2, 23], tgt: [4.8, 3, 4], dx: .32, giro: -.1, g: NO, via: [{ eye: [1.2, 5.3, 5.3], tgt: [-.8, 4.35, 2.7] }, { eye: [.45, 5.4, 6], tgt: [-.6, 4.7, 3] }, { eye: [.8, 5.45, 9.2], tgt: [.4, 4.7, 3] }, { eye: [5, 5.1, 16.5], tgt: [3.2, 4, 3.2], sol: [.8, .5, .3], ceu: [.25, .3, .45], lamp: [1.4, .95, .5], exp: .9 }], ...NOITE, v: { eye: [15, 4, 32], tgt: [4.6, 3, 4], dy: .3, dx: 0 } },
].map(c => ({ ...base, ...c }));

const NUM = ['fov', 'dx', 'dy', 'corte', 'cresce', 'div', 'exp'], VET = ['eye', 'tgt', 'sol', 'ceu', 'lamp'];
export const lim = (x, a, b) => Math.min(b, Math.max(a, x)), macio = t => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t, dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
const girar = (c, g) => { const x = c.eye[0] - c.tgt[0], z = c.eye[2] - c.tgt[2], k = Math.cos(g), n = Math.sin(g); return { ...c, eye: [c.tgt[0] + x * k + z * n, c.eye[1], c.tgt[2] - x * n + z * k] }; };

/* Curva que passa por todos os pontos sem quina. manso: não passa do valor (luz, corte, divisa) */
function curva(X, Y, x, manso) {
  const n = X.length; if (n === 1) return Y[0]; let k = 0; while (k < n - 2 && x > X[k + 1]) k++;
  const inc = i => (Y[i + 1] - Y[i]) / (X[i + 1] - X[i]);
  const m = i => { if (i === 0) return manso ? 0 : n > 2 ? 1.5 * inc(0) - .5 * m(1) : inc(0); if (i === n - 1) return manso ? 0 : n > 2 ? 1.5 * inc(n - 2) - .5 * m(n - 2) : inc(n - 2);
    const a = inc(i - 1), b = inc(i), p = X[i] - X[i - 1], q = X[i + 1] - X[i]; if (!manso) return (a * q + b * p) / (p + q); return a * b <= 0 ? 0 : 3 * (p + q) / ((2 * q + p) / a + (q + 2 * p) / b); };
  const h = X[k + 1] - X[k], t = lim((x - X[k]) / h, 0, 1), t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * Y[k] + (t3 - 2 * t2 + t) * h * m(k) + (3 * t2 - 2 * t3) * Y[k + 1] + (t3 - t2) * h * m(k + 1);
}

/* p: posição no roteiro. Cada cena ocupa [2i, 2i+1] parada no texto; [2i+1, 2i+2] é a passagem para a próxima.
   divisa: posição escolhida na abertura (0 a 1). */
export function estado(p, emPe = false, divisa = .5) {
  p = lim(p, 0, C.length * 2 - 1); const i = Math.floor(p / 2), u = p - 2 * i;
  const pronta = (j, g) => { const c = { ...C[j], ...(emPe ? C[j].v : {}) }; if (c.div === null) c.div = divisa; return girar(c, c.giro * g); };
  if (u <= 1) { const c = pronta(i, macio(u) - .5); return { ...c, fundoG: c.g, fundoM: c.m, corTampa: TAMPA }; }
  const a = pronta(i, .5), b = pronta(i + 1, -.5), t = u - 1, f = macio(t), r = {};
  if (!b.via.length) { // por fora: contorna a casa mantendo a distância
    for (const x of NUM) r[x] = mix(a[x], b[x], f); for (const x of VET) r[x] = a[x].map((v, j) => mix(v, b[x][j], f));
    const pol = c => { const d = c.eye.map((v, j) => v - c.tgt[j]), R = Math.hypot(...d); return [Math.atan2(d[0], d[2]), Math.asin(d[1] / R), R]; }, A = pol(a), B = pol(b), q = A.map((v, j) => mix(v, B[j], f));
    r.eye = [r.tgt[0] + Math.sin(q[0]) * Math.cos(q[1]) * q[2], r.tgt[1] + Math.sin(q[1]) * q[2], r.tgt[2] + Math.cos(q[0]) * Math.cos(q[1]) * q[2]];
    r.div = mix(a.div, b.div, macio(lim((t - .16) / .62, 0, 1))); r.corte = mix(a.corte, b.corte, macio(lim((t - .3) / .7, 0, 1)));
  } else { // por dentro: passa pelos pontos de "via" em velocidade constante
    const n = b.via.length + 1, l = [a, ...b.via.map((v, k) => { const w = (k + 1) / n, q = {}; for (const x of NUM) q[x] = v[x] ?? (x === 'div' ? a[x] : mix(a[x], b[x], w)); for (const x of VET) q[x] = v[x] ?? a[x].map((y, j) => mix(y, b[x][j], w)); if (emPe) q.fov = Math.max(q.fov, .8); return q; }), b];
    // olhar em ângulos: o giro é repartido pelo caminho, e onde a câmera vira mais ela anda mais devagar
    const olhar = l.map(q => { const d = q.tgt.map((v, j) => v - q.eye[j]), R = Math.hypot(...d); return [Math.atan2(d[0], -d[2]), Math.asin(d[1] / R), R]; });
    for (let k = 1; k <= n; k++) while (Math.abs(olhar[k][0] - olhar[k - 1][0]) > Math.PI) olhar[k][0] += olhar[k][0] < olhar[k - 1][0] ? 2 * Math.PI : -2 * Math.PI;
    const X = [0]; for (let k = 1; k <= n; k++) X.push(X[k - 1] + Math.hypot(dist(l[k].eye, l[k - 1].eye), PESO * (olhar[k][0] - olhar[k - 1][0]), PESO * (olhar[k][1] - olhar[k - 1][1]))); const x = f * X[n];
    for (const y of NUM) r[y] = curva(X, l.map(q => q[y]), x, 1); for (const y of ['sol', 'ceu', 'lamp']) r[y] = a[y].map((_, j) => curva(X, l.map(q => q[y][j]), x, 1));
    r.eye = a.eye.map((_, j) => curva(X, l.map(q => q.eye[j]), x)); const [w, h, R] = [0, 1, 2].map(j => curva(X, olhar.map(o => o[j]), x, j === 2));
    r.tgt = [r.eye[0] + Math.sin(w) * Math.cos(h) * R, r.eye[1] + Math.sin(h) * R, r.eye[2] - Math.cos(w) * Math.cos(h) * R];
  }
  r.fundoG = a.g.map((c, j) => c.map((v, z) => mix(v, b.g[j][z], f))); r.fundoM = a.m.map((c, j) => c.map((v, z) => mix(v, b.m[j][z], f))); r.corTampa = TAMPA; return r;
}
const PESO = 10, TAMPA = [.93, .94, .96];
