// Monta a geometria da casa. Roda em segundo plano (Worker), para a página continuar respondendo enquanto isso.
import { casa, estrutura, faces, copas, CANOS, MAPA, M } from './casa.js';
const lin = h => [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));
const PAS = 15; // pos3 normal3 uv2 local2 cor3 material1 brilho1
// Vértice compactado: 36 bytes em vez de 60, metade do tráfego de memória em placas simples
const compacta = V => {
  const n = V.length / PAS, B = new ArrayBuffer(n * 36), f = new Float32Array(B), b = new Int8Array(B), s = new Int16Array(B), us = new Uint16Array(B), ub = new Uint8Array(B), c = x => Math.max(-1, Math.min(1, x));
  for (let i = 0; i < n; i++) { const v = i * PAS, k = i * 9, h = i * 18, o = i * 36;
    f[k] = V[v]; f[k + 1] = V[v + 1]; f[k + 2] = V[v + 2]; for (let j = 0; j < 3; j++) { b[o + 12 + j] = Math.round(c(V[v + 3 + j]) * 127); us[h + 14 + j] = Math.round(c(V[v + 10 + j]) * 65535); }
    s[h + 8] = Math.round(c(V[v + 6]) * 32767); s[h + 9] = Math.round(c(V[v + 7]) * 32767); f[k + 5] = V[v + 8]; f[k + 6] = V[v + 9]; ub[o + 34] = V[v + 13]; ub[o + 35] = Math.round(c(V[v + 14]) * 255); }
  return new Uint8Array(B);
};

/* ---------- Geometria ---------- */
function malha(modelo, conf) {
  const { F } = faces(modelo, conf), V = [], I = [], IF = [], moitas = []; let n = 0; // IF: folhas, em grupos que podem ser pulados ou raleados
  const chao = f => { const m = modelo.p[f.i].mat; return m === 10 ? 2 : m === 4 ? 1 : 0; }; F.sort((a, b) => chao(a) - chao(b)); // o que cobre vem antes do chão
  for (const f of F) {
    const o = modelo.p[f.i], s = f.f & 1 ? -1 : 1, r = Math.min(o.r, f.lu * .3, f.lv * .3, (o.b[f.a] - o.a[f.a]) * .45), cz = f.lu >= f.lv;
    const gu = r ? [0, r, f.lu - r, f.lu] : [0, f.lu], gv = r ? [0, r, f.lv - r, f.lv] : [0, f.lv], q = gu.length;
    const face = s > 0 ? o.b[f.a] : o.a[f.a], k = r * .293; // recuo do meio da quina arredondada
    for (let j = 0; j < q; j++) for (let i = 0; i < q; i++) {
      const p = [0, 0, 0], m = [0, 0, 0], bu = r ? (i === 0 ? -1 : i === q - 1 ? 1 : 0) : 0, bv = r ? (j === 0 ? -1 : j === q - 1 ? 1 : 0) : 0;
      p[f.u] = o.a[f.u] + gu[i] - bu * k; p[f.v] = o.a[f.v] + gv[j] - bv * k; p[f.a] = face - (bu || bv ? s * k : 0);
      m[f.a] = s; m[f.u] = bu; m[f.v] = bv; const l = 1 / Math.hypot(...m);
      const tu = f.nb ? -1 : (f.x + .5 + (f.w - 1) * gu[i] / f.lu) / conf.tam, tv = f.nb ? -1 : (f.y + .5 + (f.h - 1) * gv[j] / f.lv) / conf.tam;
      const lu = o.a[f.u] + gu[i], lv = o.a[f.v] + gv[j];
      V.push(...p, m[0] * l, m[1] * l, m[2] * l, tu, tv, cz ? lu : lv, cz ? lv : lu, ...o.cor, o.mat, o.liso || 0);
    }
    for (let j = 0; j < q - 1; j++) for (let i = 0; i < q - 1; i++) { const a = n + j * q + i, b = a + 1, c = a + q, d = c + 1; s > 0 ? I.push(a, b, d, a, d, c) : I.push(a, d, b, a, c, d); }
    n += q * q;
  }
  // Árvores: tronco, miolo escuro e folhas soltas
  const caixa = (x, y, z, w, h, d, cor, mat) => { for (let f = 0; f < 6; f++) { const a = f >> 1, u = (a + 1) % 3, v = (a + 2) % 3, s = f & 1 ? -1 : 1, A = [x, y, z], D = [w, h, d]; for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const p = [...A], m = [0, 0, 0]; p[a] += s > 0 ? D[a] : 0; p[u] += i * D[u]; p[v] += j * D[v]; m[a] = s; V.push(...p, ...m, -1, -1, i, j, ...cor, mat, 1); } s > 0 ? I.push(n, n + 1, n + 2, n, n + 2, n + 3) : I.push(n, n + 2, n + 1, n, n + 3, n + 2); n += 4; } };
  const verde = [lin('#6f8f5a'), lin('#86a468'), lin('#5b7d52')];
  const folhas = (cx, cy, cz, R, qt, tam, al, achat = .85) => {
    moitas.push({ c: [cx, cy, cz], R: R * 1.12 + tam, i0: IF.length, n: qt });
    for (let i = 0; i < qt; i++) {
      const w = al() * 2 - 1, an = al() * 6.283, h = Math.sqrt(1 - w * w), d = [h * Math.cos(an), w, h * Math.sin(an)], rr = R * (.72 + .36 * al());
      const c = [cx + d[0] * rr, cy + d[1] * rr * achat, cz + d[2] * rr], t = tam * (.7 + .6 * al());
      const e = [al() - .5, al() - .5, al() - .5], u = [d[1] * e[2] - d[2] * e[1], d[2] * e[0] - d[0] * e[2], d[0] * e[1] - d[1] * e[0]], lu = t / (Math.hypot(...u) || 1), a = u.map(x => x * lu);
      const g = [e[1] * a[2] - e[2] * a[1], e[2] * a[0] - e[0] * a[2], e[0] * a[1] - e[1] * a[0]], lg = t * .55 / (Math.hypot(...g) || 1), b = g.map(x => x * lg), cor = verde[al() * 3 | 0], so = .45 + .55 * Math.min(1, Math.max(0, (rr / R - .7) * 1.8 + d[1] * .35 + .2));
      for (const [p, q] of [[-1, 0], [0, -1], [1, 0], [0, 1]]) V.push(c[0] + a[0] * p + b[0] * q, c[1] + a[1] * p + b[1] * q, c[2] + a[2] * p + b[2] * q, ...d, -1, -1, p, q, ...cor, M.folha, so);
      IF.push(n, n + 1, n + 2, n, n + 2, n + 3); n += 4; // frente e verso saem do mesmo par
    }
  };
  const sorte = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const esfera = (cx, cy, cz, R, cor) => { const na = 10, nb = 7, i0 = n; for (let j = 0; j <= nb; j++) for (let i = 0; i <= na; i++) { const t = j / nb * Math.PI, f = i / na * 6.2832, d = [Math.sin(t) * Math.cos(f), Math.cos(t), Math.sin(t) * Math.sin(f)]; V.push(cx + d[0] * R, cy + d[1] * R * .85, cz + d[2] * R, ...d, -1, -1, 0, 0, ...cor, M.folha, .6); n++; } for (let j = 0; j < nb; j++) for (let i = 0; i < na; i++) { const a = i0 + j * (na + 1) + i, b = a + 1, c = a + na + 1, d = c + 1; I.push(a, b, d, a, d, c); } };
  for (const t of modelo.arvores) {
    const al = sorte(t.sem * 331 + 7); caixa(t.x - .09, t.y, t.z - .09, .18, t.h * .62, .18, lin('#7a614a'), M.madeira);
    for (const [x, y, z, r] of copas(t)) { esfera(x, y, z, r * .8, verde[0]); folhas(x, y, z, r, 420 * r * r + 85 | 0, .084, al); }
  }
  if (modelo.vidros.length) { // jardim: moitas junto ao terraço e floreira
    const al = sorte(99); for (let i = 0; i < 15; i++) { const z = -.2 + i * .62, R = .3 + al() * .22; esfera(-1.15 - al() * .25, .15 + R * .5, z, R * .7, verde[2]); folhas(-1.15 - al() * .2, .15 + R * .5, z, R, 64, .089, al); }
    for (let i = 0; i < 9; i++) { const x = 8.4 + i * .28, R = .2 + al() * .1; esfera(x, 4, 6.95, R * .7, verde[2]); folhas(x, 4.02, 6.95, R, 50, .071, al); }
  }
  const i = new Uint32Array(I.length + IF.length); i.set(I); i.set(IF, I.length); for (const m of moitas) m.i0 += I.length;
  return { v: compacta(V), i, solido: I.length, moitas };
}
function malhaCanos() { // tubos com comprimento acumulado, para crescerem
  const V = [], I = []; let n = 0;
  for (const c of CANOS) {
    const cor = lin(c.cor), e = c.e * .75; let tot = 0; const l = c.p.slice(1).map((p, i) => Math.hypot(...p.map((x, k) => x - c.p[i][k]))), T = l.reduce((a, b) => a + b, 0);
    l.forEach((L, i) => {
      const A = c.p[i], B = c.p[i + 1], ax = [0, 1, 2].find(k => Math.abs(A[k] - B[k]) > 1e-6), u = (ax + 1) % 3, v = (ax + 2) % 3, sg = Math.sign(B[ax] - A[ax]), Q = 10;
      for (let j = 0; j < 2; j++) for (let q = 0; q <= Q; q++) { const an = q / Q * 6.2832, p = [...(j ? B : A)], m = [0, 0, 0]; p[ax] += (j ? 1 : -1) * sg * e * .9; m[u] = Math.cos(an); m[v] = Math.sin(an); p[u] += m[u] * e; p[v] += m[v] * e; V.push(...p, ...m, -1, -1, (tot + (j ? L : 0)) / T, 0, ...cor, M.cano, 0); }
      for (let q = 0; q < Q; q++) { const a = n + q, b = a + 1, d = a + Q + 1, f = d + 1; sg > 0 ? I.push(a, b, f, a, f, d) : I.push(a, f, b, a, d, f); } n += 2 * (Q + 1); tot += L;
    });
  }
  return { v: compacta(V), i: new Uint32Array(I) };
}
const simples = l => { const V = [], I = []; let n = 0; for (const o of l) for (let f = 0; f < 6; f++) { const a = f >> 1, u = (a + 1) % 3, v = (a + 2) % 3, s = f & 1 ? -1 : 1; if ((o.b[u] - o.a[u]) < .03 || (o.b[v] - o.a[v]) < .03 || (s < 0)) continue; for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const p = [0, 0, 0], m = [0, 0, 0]; p[a] = (o.a[a] + o.b[a]) / 2; p[u] = i ? o.b[u] : o.a[u]; p[v] = j ? o.b[v] : o.a[v]; m[a] = s; V.push(...p, ...m); } I.push(n, n + 1, n + 2, n, n + 2, n + 3); n += 4; } return { v: new Float32Array(V), i: new Uint32Array(I) }; };
const tampas = m => { const V = [], I = []; let n = 0; for (const o of m.p) { if (o.mat === M.chao || o.b[1] - o.a[1] < .05 || o.b[1] - o.a[1] < .4 && o.b[0] - o.a[0] > 3 && o.b[2] - o.a[2] > .5) continue; /* laje não ganha tampa: viraria uma folha branca */ for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 1]]) V.push(o.a[0], o.a[2], o.b[0], o.b[2], o.a[1], o.b[1], i, j); I.push(n, n + 2, n + 1, n, n + 3, n + 2); n += 4; } return { v: new Float32Array(V), i: new Uint32Array(I) }; };

export function montar() {
  const r = { canos: malhaCanos() };
  for (const [n, fn] of [['casa', casa], ['estrutura', estrutura]]) { const m = fn(); r[n] = { ...malha(m, MAPA[n]), tampa: tampas(m), vidro: m.vidros.length ? simples(m.vidros) : null }; }
  return r;
}
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  const r = montar(), memoria = []; for (const d of [r.canos, r.casa, r.casa.tampa, r.casa.vidro, r.estrutura, r.estrutura.tampa, r.estrutura.vidro]) if (d) memoria.push(d.v.buffer, d.i.buffer);
  self.postMessage(r, memoria);
}
