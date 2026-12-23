// Calcula a luz da casa ponto a ponto no processador: node luz.mjs casa 64
// Saída: out/luz_<modelo>.f32, com sol, céu, lâmpadas e validade por ponto. Depois: python luz.py
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import os from 'node:os'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const AQ = path.dirname(fileURLToPath(import.meta.url));
const src = fs.readFileSync(path.join(AQ, '../site/js/casa.js')); const K = await import('data:text/javascript;base64,' + src.toString('base64'));
if (isMainThread) {
  const nome = process.argv[2] || 'casa', spp = +(process.argv[3] || 32), { tam } = K.MAPA[nome], { usado } = K.faces(K[nome](), K.MAPA[nome]);
  if (usado > tam) throw 'mapa cheio ' + usado;
  const sab = new SharedArrayBuffer(tam * tam * 16), prox = new SharedArrayBuffer(4), t0 = Date.now(), n = Math.max(1, os.cpus().length - 1);
  await Promise.all(Array.from({ length: n }, () => new Promise((ok, no) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: { nome, spp, sab, prox }, resourceLimits: { maxOldGenerationSizeMb: 128 } }); w.on('error', no); w.on('exit', ok); })));
  fs.mkdirSync(AQ + '/out', { recursive: true }); fs.writeFileSync(`${AQ}/out/luz_${nome}.f32`, new Uint8Array(sab)); console.log(nome, spp, 'amostras', n, 'núcleos', (Date.now() - t0) / 1000 | 0, 's');
} else {
  const { nome, spp, sab, prox } = workerData, mo = K[nome](), { tam } = K.MAPA[nome], { F } = K.faces(mo, K.MAPA[nome]), S = new Float32Array(sab), px = new Int32Array(prox);
  const O = mo.p.filter(o => !o.no).map(o => ({ a: o.a, b: o.b, l: (o.cor[0] * .3 + o.cor[1] * .55 + o.cor[2] * .15) * (o.mat == 10 ? .35 : .92), t: 0 }));
  for (const t of mo.arvores) { for (const [x, y, z, r] of K.copas(t)) { const q = r * .86; O.push({ a: [x - q, y - q, z - q], b: [x + q, y + q, z + q], l: .12, t: 1 }); } O.push({ a: [t.x - .09, 0, t.z - .09], b: [t.x + .09, t.h * .6, t.z + .09], l: .1, t: 0 }); }
  // árvore de caixas em ordem de profundidade, com salto
  const N = []; const cx = l => { const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (const o of l) for (let k = 0; k < 3; k++) { a[k] = Math.min(a[k], o.a[k]); b[k] = Math.max(b[k], o.b[k]); } return [a, b]; };
  const area = l => { const [a, b] = cx(l), d = b.map((v, k) => v - a[k]); return (d[0] * d[1] + d[1] * d[2] + d[0] * d[2]) * l.length; };
  const monta = l => { const [a, b] = cx(l), n = { a, b, o: -1 }; N.push(n); if (l.length == 1) n.o = O.indexOf(l[0]); else { let best = 1e18, bl, bm; for (let k = 0; k < 3; k++) { const q = [...l].sort((p, r) => p.a[k] + p.b[k] - r.a[k] - r.b[k]); for (let s = 1; s < q.length; s += Math.max(1, q.length >> 4)) { const c = area(q.slice(0, s)) + area(q.slice(s)); if (c < best) { best = c; bl = q; bm = s; } } } monta(bl.slice(0, bm)); monta(bl.slice(bm)); } n.s = N.length; };
  monta(O);
  const nn = N.length, B = new Float64Array(nn * 6), OB = new Int32Array(nn), SK = new Int32Array(nn), TP = new Uint8Array(nn), AL = new Float64Array(nn);
  N.forEach((n, i) => { B.set([...n.a, ...n.b], i * 6); OB[i] = n.o; SK[i] = n.s; if (n.o >= 0) { TP[i] = O[n.o].t; AL[i] = O[n.o].l; } });
  let seed = 1; const rnd = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 4294967296; };
  let ht = 0, hi = 0;
  const traca = (ox, oy, oz, dx, dy, dz, mx, qq) => { const ix = 1 / (dx || 1e-12), iy = 1 / (dy || 1e-12), iz = 1 / (dz || 1e-12); let t = mx, id = -1, i = 0;
    while (i < nn) { const j = i * 6; let p = (B[j] - ox) * ix, q = (B[j + 3] - ox) * ix, e, s; if (p < q) { e = p; s = q; } else { e = q; s = p; }
      p = (B[j + 1] - oy) * iy; q = (B[j + 4] - oy) * iy; if (p > q) { const w = p; p = q; q = w; } if (p > e) e = p; if (q < s) s = q;
      p = (B[j + 2] - oz) * iz; q = (B[j + 5] - oz) * iz; if (p > q) { const w = p; p = q; q = w; } if (p > e) e = p; if (q < s) s = q;
      if (e > s || s < 0 || e > t) { i = SK[i]; continue; }
      if (OB[i] >= 0) { let h = -1; if (!TP[i]) { if (e > 0) h = e; } else { const R = (B[j + 3] - B[j]) * .5, ex = ox - B[j] - R, ey = oy - B[j + 1] - R, ez = oz - B[j + 2] - R, b = ex * dx + ey * dy + ez * dz, D = b * b - (ex * ex + ey * ey + ez * ez - R * R); if (D > 0) h = -b - Math.sqrt(D); } if (h > 0 && h < t) { t = h; id = i; if (qq) return true; } }
      i++; } ht = t; hi = id; return id >= 0; };
  const dentro = (x, y, z) => { let i = 0; while (i < nn) { const j = i * 6; if (x < B[j] || y < B[j + 1] || z < B[j + 2] || x > B[j + 3] || y > B[j + 4] || z > B[j + 5]) { i = SK[i]; continue; } if (OB[i] >= 0 && !TP[i]) return true; i++; } return false; };
  const sl = Math.hypot(.62, .62, .7), SX = -.62 / sl, SY = .62 / sl, SZ = .7 / sl, L = mo.luzes, nl = L.length;
  // sorteio das lâmpadas por proximidade, para reduzir o chiado
  const pe = new Float64Array(nl);
  const ponto = (px0, py0, pz0, f, out) => { const n0 = [0, 0, 0]; n0[f >> 1] = f & 1 ? -1 : 1; const qx = px0 + n0[0] * .003, qy = py0 + n0[1] * .003, qz = pz0 + n0[2] * .003; if (dentro(qx, qy, qz)) return false;
    let a0 = 0, a1 = 0, a2 = 0;
    for (let s = 0; s < spp; s++) { let x = qx, y = qy, z = qz, nx = n0[0], ny = n0[1], nz = n0[2], th = 1;
      for (let k = 0; k < 5; k++) {
        let dx = SX + .02 * (rnd() * 2 - 1), dy = SY + .02 * (rnd() * 2 - 1), dz = SZ + .02 * (rnd() * 2 - 1), ns = dx * nx + dy * ny + dz * nz; if (ns > 0 && !traca(x, y, z, dx, dy, dz, 1e4, true)) a0 += th * ns;
        if (nl) { let tot = 0; for (let i = 0; i < nl; i++) { const l = L[i], ex = l[0] + l[3] / 2 - x, ey = l[1] - y, ez = l[2] + l[4] / 2 - z; tot += pe[i] = ey > 0 ? l[5] * l[3] * l[4] / (.05 + ex * ex + ey * ey + ez * ez) : 0; }
          if (tot > 0) { let r = rnd() * tot, i = 0; while (i < nl - 1 && (r -= pe[i]) > 0) i++; if (pe[i] > 0) { const l = L[i]; dx = l[0] + rnd() * l[3] - x; dy = l[1] - .001 - y; dz = l[2] + rnd() * l[4] - z; const D = Math.sqrt(dx * dx + dy * dy + dz * dz); dx /= D; dy /= D; dz /= D; const cs = dx * nx + dy * ny + dz * nz; if (dy > 0 && cs > 0 && D > .01 && !traca(x, y, z, dx, dy, dz, D - .004, true)) a2 += Math.min(20, th * tot / pe[i] * l[5] * dy * cs * l[3] * l[4] / (Math.max(.02, D * D) * Math.PI)); } } }
        const an = 6.2831853 * rnd(), w = rnd() * 2 - 1, q = Math.sqrt(1 - w * w); dx = nx * 1.0001 + q * Math.cos(an); dy = ny * 1.0001 + q * Math.sin(an); dz = nz * 1.0001 + w; const m = 1 / Math.hypot(dx, dy, dz); dx *= m; dy *= m; dz *= m;
        if (!traca(x, y, z, dx, dy, dz, 1e4, false)) { a1 += th * (dy > 0 ? .55 + .45 * Math.sqrt(dy) : .2); break; }
        const j = hi * 6; x += dx * ht; y += dy * ht; z += dz * ht; const hx = (B[j + 3] - B[j]) / 2, hy = (B[j + 4] - B[j + 1]) / 2, hz = (B[j + 5] - B[j + 2]) / 2, vx = (x - B[j] - hx) / hx, vy = (y - B[j + 1] - hy) / hy, vz = (z - B[j + 2] - hz) / hz;
        if (TP[hi]) { const l = 1 / Math.hypot(vx, vy, vz); nx = vx * l; ny = vy * l; nz = vz * l; } else { const ax = Math.abs(vx), ay = Math.abs(vy), az = Math.abs(vz); nx = ny = nz = 0; if (ax > ay && ax > az) nx = Math.sign(vx); else if (ay > az) ny = Math.sign(vy); else nz = Math.sign(vz); }
        x += nx * .002; y += ny * .002; z += nz * .002; th *= AL[hi]; if (k > 0) { const pr = Math.min(1, Math.max(.1, th * 1.3)); if (rnd() > pr) break; th /= pr; }
      } }
    out[0] = a0 / spp; out[1] = a1 / spp; out[2] = a2 / spp; return true; };
  const B0 = F.filter(f => !f.nb), out = [0, 0, 0], q = [0, 0, 0];
  for (;;) { const i = Atomics.add(px, 0, 1); if (i >= B0.length) break; const f = B0[i], o = mo.p[f.i]; seed = (i * 2654435761 ^ 0x5bd1e995) | 1;
    for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) { q[f.a] = f.f & 1 ? o.a[f.a] : o.b[f.a]; q[f.u] = o.a[f.u] + f.lu * (x + .5) / f.w; q[f.v] = o.a[f.v] + f.lv * (y + .5) / f.h; const k = ((f.y + y) * tam + f.x + x) * 4; if (ponto(q[0], q[1], q[2], f.f, out)) { S[k] = out[0]; S[k + 1] = out[1]; S[k + 2] = out[2]; S[k + 3] = 1; } } }
}
