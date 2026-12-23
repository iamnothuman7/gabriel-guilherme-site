// Liga a rolagem da página à câmera da casa.
import { criar } from './motor.js';
const $ = s => document.querySelector(s), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const semMovimento = matchMedia('(prefers-reduced-motion: reduce)');
const jornada = $('#jornada'), palco = $('#palco'), canvas = $('#casa'), cena = $('#cena'), regua = $('.regua'), passos = [...document.querySelectorAll('.passo')];

/* Cenas. eye/tgt: câmera e alvo. dx: onde a casa fica na tela (-1 esquerda, 1 direita).
   v: ajustes para celular em pé (dy sobe a casa). via: pontos por onde a câmera passa até chegar.
   div: 1 = casa pronta, 0 = estrutura. giro: quanto a câmera anda enquanto o texto está parado. */
const DIA = { sol: [2.75, 2.2, 1.6], ceu: [.5, .64, .86], lamp: [.5, .36, .2], exp: .78 };
const DENTRO = { sol: [2.7, 2.2, 1.65], ceu: [.95, 1.03, 1.15], lamp: [.85, .6, .36], exp: .74 };
const NOITE = { sol: [.02, .025, .04], ceu: [.07, .1, .17], lamp: [2.3, 1.5, .8], exp: 1.05 };
const AZ = [rgb('#17253d'), rgb('#2c4b6c')], VE = [rgb('#17322f'), rgb('#2a5552')], NO = [rgb('#0a1120'), rgb('#16243c')], SA = [rgb('#4f7460'), rgb('#a9c0ae')];
const base = { dx: 0, dy: 0, fov: .56, corte: 9, cresce: 0, div: 1, giro: 0, g: AZ, m: VE, via: [], ...DIA };
const C = [
  { eye: [-9, 4.2, 31], tgt: [4.6, 3.3, 3], fov: .56, dy: -.07, div: null, v: { eye: [-10, 5, 35], tgt: [4.2, 3.4, 3], fov: .52, dy: .06 } },
  { eye: [-14, 5.6, 27], tgt: [4.4, 3.2, 3.5], dx: .4, giro: .12, v: { eye: [-16, 6, 26], dy: .36, dx: 0 } },
  { eye: [21, 8, 26], tgt: [4.6, 3.2, 3.5], dx: -.42, div: 0, giro: -.12, v: { eye: [23, 8, 27], dy: .36, dx: 0 } },
  { eye: [3.6, 27, 15], tgt: [5, .8, 4.4], corte: 1.95, dx: .4, giro: .16, via: [{ eye: [14, 20, 20], tgt: [5, 2, 4] }], exp: .95, lamp: [.9, .66, .4], ceu: [1, 1.1, 1.25], v: { eye: [3.8, 30, 19], dy: .36, dx: 0 } },
  { eye: [6.7, 1.85, 1.75], tgt: [3.7, 1.15, 5], fov: 1.0, giro: .06, via: [{ eye: [5.4, 5.5, 17], tgt: [5, 1.6, 4], corte: 9 }, { eye: [5.4, 1.8, 9.5], tgt: [4.6, 1.4, 3.6] }], ...DENTRO, v: { eye: [6.9, 1.9, 1.7], tgt: [3.7, 1.0, 4.7], fov: .86, dy: .3 } },
  { eye: [-6, 1.5, 18], tgt: [3.6, 3.9, 3], fov: .68, div: 0, dx: .36, giro: .14, via: [{ eye: [5.4, 1.9, 10.5], tgt: [4.4, 1.6, 3.6], ...DIA }], v: { eye: [-10, 1.8, 19], tgt: [3.4, 3.4, 3], fov: .6, dy: .36, dx: 0 } },
  { eye: [-10, 14, 23], tgt: [4.6, 3.1, 3.8], div: 0, dx: -.38, cresce: 1, giro: .12, v: { eye: [-11, 14, 27], dy: .36, dx: 0 } },
  { eye: [-6, 15.5, 16], tgt: [3, 6, 3.8], fov: .5, dx: .38, giro: .16, g: SA, v: { eye: [-7, 17, 20], dy: .36, dx: 0 } },
  { eye: [10.4, 2.9, 25], tgt: [5.2, 2.7, 6], fov: .58, dx: .36, giro: .12, via: [{ eye: [8, 12, 22], tgt: [5, 3, 5] }], v: { eye: [17, 4, 23], tgt: [6, 2.5, 6], fov: .6, dy: .34, dx: 0 } },
  { eye: [3.5, 1.8, 5.9], tgt: [8.4, 1.25, 2.6], fov: .98, giro: -.06, via: [{ eye: [5.6, 1.9, 10], tgt: [6.6, 1.5, 3] }], ...DENTRO, v: { eye: [4.9, 1.95, 4.7], tgt: [8.1, 1.3, 1.2], fov: .9, dy: .26 } },
  { eye: [2.2, 5.15, 5.55], tgt: [-1.4, 4.35, 3.9], fov: .98, giro: .06, via: [{ eye: [5.4, 2, 10.5], tgt: [5, 2.2, 3] }, { eye: [.6, 5.5, 10.5], tgt: [.2, 4.9, 3] }, { eye: [.5, 5.3, 7], tgt: [-.6, 4.7, 3.4] }], ...DENTRO, v: { eye: [2.1, 5.2, 5.5], tgt: [-1.2, 4.3, 3.9], fov: .84, dy: .28 } },
  { eye: [13.5, 3.2, 23], tgt: [4.8, 3, 4], dx: .32, giro: -.1, g: NO, via: [{ eye: [.6, 5.3, 8], tgt: [.4, 4.8, 3], ...DIA }, { eye: [5, 5, 17], tgt: [3.5, 4, 3], sol: [.8, .5, .3], ceu: [.25, .3, .45], lamp: [1.4, .95, .5], exp: .9 }], ...NOITE, v: { eye: [15, 4, 32], tgt: [4.6, 3, 4], dy: .3, dx: 0 } },
].map(c => ({ ...base, ...c }));

const NUM = ['fov', 'dx', 'dy', 'corte', 'cresce', 'div', 'exp'], VET = ['eye', 'tgt', 'sol', 'ceu', 'lamp'];
const mix = (a, b, t) => a + (b - a) * t, suave = t => t * t * t * (t * (t * 6 - 15) + 10), lim = (x, a, b) => Math.min(b, Math.max(a, x));
const catm = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
let usuario = 50, emPe = false;
const pronta = i => { const c = { ...C[i], ...(emPe ? C[i].v : {}) }; if (c.div === null) c.div = usuario / 100; return c; };
function caminho(i) { // da cena i para a i+1, com os pontos de passagem
  const a = pronta(i), b = pronta(i + 1), n = b.via.length, l = [a]; b.via.forEach((v, k) => { const t = (k + 1) / (n + 1), q = {}; for (const x of NUM) q[x] = v[x] ?? (x === 'div' ? a[x] : mix(a[x], b[x], t)); for (const x of VET) q[x] = v[x] ?? a[x].map((y, j) => mix(y, b[x][j], t)); if (emPe && v.eye) { q.fov = Math.max(q.fov, .8); } l.push(q); }); l.push(b); return l;
}
function estado(s) {
  s = lim(s, 0, C.length - 1); const i = Math.min(C.length - 2, Math.floor(s)), l = caminho(i), p = suave(s - i) * (l.length - 1), k = Math.min(l.length - 2, Math.floor(p)), t = p - k;
  const q = [l[Math.max(0, k - 1)], l[k], l[k + 1], l[Math.min(l.length - 1, k + 2)]], r = {};
  for (const x of NUM) r[x] = mix(q[1][x], q[2][x], t); for (const x of VET) r[x] = q[1][x].map((_, j) => x === 'eye' || x === 'tgt' ? catm(q[0][x][j], q[1][x][j], q[2][x][j], q[3][x][j], t) : mix(q[1][x][j], q[2][x][j], t));
  const f = suave(s - i), A = C[i], B = C[i + 1]; r.fundoG = [0, 1].map(j => A.g[j].map((y, z) => mix(y, B.g[j][z], f))); r.fundoM = [0, 1].map(j => A.m[j].map((y, z) => mix(y, B.m[j][z], f)));
  // a divisa varre a tela na metade final do movimento, já do lado de fora
  if (A.div !== B.div && B.via.length === 0) r.div = mix(l[0].div, l[1].div, suave(lim((s - i) * 1.5 - .25, 0, 1)));
  r.corTampa = [.93, .94, .96]; return r;
}

/* Posição da rolagem em "cenas": parada enquanto o texto está preso, andando na troca */
let marcos = [];
const medir = () => { const y0 = scrollY, vh = palco.offsetHeight; marcos = passos.map(p => { const r = p.getBoundingClientRect(); return [r.top + y0, r.top + y0 + r.height - vh]; }); emPe = palco.clientWidth / vh < .85; };
function rolagem() { const y = scrollY; for (let i = 0; i < marcos.length; i++) { const [a, b] = marcos[i]; if (y < a) return { s: i - (a - y) / (a - marcos[i - 1]?.[1] || 1), h: 0, i }; if (y <= b) return { s: i, h: (y - a) / (b - a || 1), i }; } return { s: marcos.length - 1, h: 1, i: marcos.length - 1 }; }

const mover = v => { usuario = lim(v, 0, 100); regua.value = usuario; regua.setAttribute('aria-valuetext', `${Math.round(usuario)}% casa pronta, ${100 - Math.round(usuario)}% estrutura`); pedir(); };
const posX = e => e.clientX / palco.clientWidth * 100;
let arrasta = false, mexeu = false, rato = [0, 0];
cena.addEventListener('pointerdown', e => { if (e.button || e.target.closest('a')) return; mexeu = arrasta = true; cena.setPointerCapture(e.pointerId); if (e.pointerType === 'mouse') mover(posX(e)); });
cena.addEventListener('pointermove', e => { if (arrasta) mover(posX(e)); });
for (const t of ['pointerup', 'pointercancel']) cena.addEventListener(t, () => { arrasta = false; });
cena.addEventListener('click', e => { if (!e.target.closest('a')) mover(posX(e)); });
regua.addEventListener('input', () => { mexeu = true; mover(+regua.value); });
if (matchMedia('(hover: hover) and (pointer: fine)').matches) addEventListener('pointermove', e => { rato = [e.clientX / innerWidth - .5, e.clientY / innerHeight - .5]; pedir(); }, { passive: true });

let motor = null, atual = { s: 0, h: 0, x: 0, y: 0 }, antes = 0, quadro = 0, escala = 1, lento = 0, visivel = true;
const pedir = () => { if (motor && !quadro && visivel) quadro = requestAnimationFrame(pintar); };
const tamanho = () => { medir(); telar(1); antes = 0; pedir(); };
const telar = q => { const d = Math.min(devicePixelRatio || 1, 2) * q, w = Math.round(palco.clientWidth * d), h = Math.round(palco.offsetHeight * d), k = Math.min(1, Math.sqrt(2.6e6 / (w * h))); if (canvas.width !== (w * k | 0) || canvas.height !== (h * k | 0)) { canvas.width = w * k | 0; canvas.height = h * k | 0; } };
function compor(s, h, t, px = 0, py = 0) {
  const e = estado(s), i = Math.round(s), g = (C[i].giro || 0) * (h - .5) * Math.max(0, 1 - Math.abs(s - i) * 2) + px * .05, d = e.eye.map((v, j) => v - e.tgt[j]), c = Math.cos(g), n = Math.sin(g);
  e.eye = [e.tgt[0] + d[0] * c + d[2] * n, e.tgt[1] + d[1] * (1 - py * .06), e.tgt[2] - d[0] * n + d[2] * c]; e.t = t; e.divisa = e.div;
  const asp = canvas.width / canvas.height; if (asp < 1.5) e.fov = 2 * Math.atan(Math.min(1.25, Math.tan(e.fov / 2) * Math.min(emPe ? 1.72 : 1.5, 1.5 / asp))); if (canvas.height < 1 ) return e;
  return e;
}
function pintar(agora) {
  quadro = 0; const dt = antes ? Math.min(.1, (agora - antes) / 1000) : 0, r = rolagem(), k = semMovimento.matches || !antes ? 1 : 1 - Math.exp(-dt * 6.5); antes = agora;
  const s = semMovimento.matches ? Math.round(r.s) : r.s; atual.s += (s - atual.s) * k; atual.h += ((semMovimento.matches ? .5 : r.h) - atual.h) * k; atual.x += (rato[0] - atual.x) * k; atual.y += (rato[1] - atual.y) * k;
  const andando = Math.abs(s - atual.s) > .0006 || Math.abs(r.h - atual.h) > .004 && !semMovimento.matches; telar(andando ? escala : 1);
  const e = compor(atual.s, atual.h, semMovimento.matches ? 0 : agora / 1000 % 600, atual.x, atual.y); motor.desenhar(e);
  const x = lim(e.div, 0, 1); palco.style.setProperty('--x', x * 100 + '%'); cena.style.setProperty('--x', x * 100 + '%'); palco.classList.toggle('sem-divisa', x < .002 || x > .998); palco.classList.toggle('so-linha', atual.s > .04);
  passos.forEach((p, i) => { const d = Math.abs(atual.s - i); p.firstElementChild.style.opacity = i ? lim(1.7 - d * 2.6, 0, 1) : lim(1.4 - d * 2.2, 0, 1); });
  // Aparelho que não acompanha: menos definição só durante o movimento, nitidez total ao parar
  if (andando && dt > .008 && dt < .075) { lento = lento * .93 + dt * .07; if (lento > .03 && escala > .6) { escala = Math.max(.6, escala * .85); lento = .017; } }
  if (!semMovimento.matches && (andando || escala === 1)) pedir(); else if (andando) pedir();
}
async function iniciar() {
  try {
    motor = await criar(canvas); canvas.addEventListener('webglcontextlost', () => { motor = null; palco.classList.remove('vivo'); document.documentElement.classList.add('sem-3d'); });
    tamanho(); addEventListener('resize', tamanho); addEventListener('scroll', pedir, { passive: true }); document.fonts?.ready.then(tamanho);
    new IntersectionObserver(([x]) => { visivel = x.isIntersecting; antes = 0; pedir(); }).observe(jornada);
    document.addEventListener('visibilitychange', () => { antes = 0; pedir(); });
    pintar(performance.now()); palco.classList.add('vivo');
    if (!semMovimento.matches && scrollY < 40 && !document.hidden) { // uma passada da divisa na chegada
      const t0 = performance.now(), passo = () => { if (mexeu) return; const p = lim((performance.now() - t0 - 400) / 1600, 0, 1); mover(84 - 34 * (1 - Math.pow(1 - p, 4))); if (p < 1) requestAnimationFrame(passo); }; passo(); }
    if (location.hostname === 'localhost') window.casa3d = { ver: (s, h = .5) => { atual.s = s; const e = compor(s, h, 1); motor.desenhar(e); return e; }, C, medir, tamanho, motor };
  } catch (e) { console.warn('Casa em 3D indisponível:', e.message); document.documentElement.classList.add('sem-3d'); }
}
iniciar();
