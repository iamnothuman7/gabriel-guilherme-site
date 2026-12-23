// Liga a rolagem da página à câmera da casa.
import { criar } from './motor.js';
import { C, estado, lim, macio } from './roteiro.js';
const $ = s => document.querySelector(s);
const semMovimento = matchMedia('(prefers-reduced-motion: reduce)');
const jornada = $('#jornada'), palco = $('#palco'), canvas = $('#casa'), cena = $('#cena'), regua = $('.regua'), passos = [...document.querySelectorAll('.passo')];

let usuario = 50, emPe = false;

/* Rolagem -> posição no roteiro (ver estado() em roteiro.js) */
let marcos = [];
const medir = () => { const y0 = scrollY, vh = palco.offsetHeight; marcos = passos.map(p => { const r = p.getBoundingClientRect(); return [r.top + y0, r.top + y0 + r.height - vh]; }); emPe = palco.clientWidth / vh < .85; };
function rolagem() { const y = scrollY; for (let i = 0; i < marcos.length; i++) { const [a, b] = marcos[i]; if (y < a) { const f = marcos[i - 1]?.[1] ?? a - 1; return 2 * i - (a - y) / (a - f || 1); } if (y <= b) return 2 * i + (y - a) / (b - a || 1); } return marcos.length * 2 - 1; }

const mover = v => { usuario = lim(v, 0, 100); regua.value = usuario; regua.setAttribute('aria-valuetext', `${Math.round(usuario)}% casa pronta, ${100 - Math.round(usuario)}% estrutura`); pedir(); };
const posX = e => e.clientX / palco.clientWidth * 100;
let arrasta = false, mexeu = false, rato = [0, 0];
cena.addEventListener('pointerdown', e => { if (e.button || e.target.closest('a')) return; mexeu = arrasta = true; cena.setPointerCapture(e.pointerId); if (e.pointerType === 'mouse') mover(posX(e)); });
cena.addEventListener('pointermove', e => { if (arrasta) mover(posX(e)); });
for (const t of ['pointerup', 'pointercancel']) cena.addEventListener(t, () => { arrasta = false; });
cena.addEventListener('click', e => { if (!e.target.closest('a')) mover(posX(e)); });
regua.addEventListener('input', () => { mexeu = true; mover(+regua.value); });
if (matchMedia('(hover: hover) and (pointer: fine)').matches) addEventListener('pointermove', e => { rato = [e.clientX / innerWidth - .5, e.clientY / innerHeight - .5]; pedir(); }, { passive: true });

let motor = null, atual = { p: 0, v: 0, x: 0, y: 0 }, parou = 0, veuAtivo = false, antes = 0, quadro = 0, escala = 1, lento = 0, visivel = true;
const pedir = () => { if (motor && !quadro && visivel) quadro = requestAnimationFrame(pintar); };
const tamanho = () => { medir(); telar(1); antes = 0; pedir(); };
// No celular a barra de endereço some e volta durante a rolagem: isso não pode mexer na câmera
let medida = ''; const mudou = () => { const m = `${palco.clientWidth}x${palco.offsetHeight}`; if (m !== medida) { medida = m; tamanho(); } };
const telar = q => { const d = Math.min(devicePixelRatio || 1, 2) * q, w = Math.round(palco.clientWidth * d), h = Math.round(palco.offsetHeight * d), k = Math.min(1, Math.sqrt(2.6e6 / (w * h))); if (canvas.width !== (w * k | 0) || canvas.height !== (h * k | 0)) { canvas.width = w * k | 0; canvas.height = h * k | 0; } };
function compor(p, t, px = 0, py = 0) {
  const e = estado(p, emPe, usuario / 100), g = px * .05, d = e.eye.map((v, j) => v - e.tgt[j]), c = Math.cos(g), n = Math.sin(g);
  e.eye = [e.tgt[0] + d[0] * c + d[2] * n, e.tgt[1] + d[1] * (1 - py * .06), e.tgt[2] - d[0] * n + d[2] * c]; e.t = t; e.divisa = e.div;
  const asp = canvas.width / canvas.height; if (asp < 1.5) e.fov = 2 * Math.atan(Math.min(1.25, Math.tan(e.fov / 2) * Math.min(emPe ? 1.72 : 1.5, 1.5 / asp)));
  return e;
}
// Salto longo (menu, barra de rolagem): fecha e abre, em vez de atravessar a casa correndo
const veu = $('.veu');
function saltar(acao) {
  if (veuAtivo) { if (acao) setTimeout(() => saltar(acao), 120); return; } veuAtivo = true; veu.classList.add('fechado');
  setTimeout(() => { acao?.(); atual.p = rolagem(); atual.v = 0; antes = 0; pedir(); requestAnimationFrame(() => requestAnimationFrame(() => { veu.classList.remove('fechado'); veuAtivo = false; })); }, semMovimento.matches ? 0 : 240);
}
document.addEventListener('click', e => {
  const l = e.target.closest('a[href^="#"]'), alvo = l && document.getElementById(l.hash.slice(1)); if (!alvo || e.ctrlKey || e.metaKey || e.shiftKey || Math.abs(alvo.getBoundingClientRect().top) < innerHeight * 1.2) return;
  e.preventDefault(); saltar(() => { history.pushState(null, '', l.hash); alvo.scrollIntoView({ behavior: 'instant' }); alvo.tabIndex = -1; alvo.focus({ preventScroll: true }); });
});
// Botão voltar do celular: retorna à seção anterior com o mesmo corte
addEventListener('popstate', () => {
  const alvo = document.getElementById(location.hash.slice(1)) || $('#inicio');
  if (Math.abs(alvo.getBoundingClientRect().top) < innerHeight * 1.2) alvo.scrollIntoView(); else saltar(() => alvo.scrollIntoView({ behavior: 'instant' }));
});
function pintar(agora) {
  mudou(); quadro = 0; const dt = antes ? Math.min(.1, (agora - antes) / 1000) : 0, livre = !semMovimento.matches; let alvo = rolagem(); if (!livre) alvo = 2 * Math.round(Math.max(0, alvo - .5) / 2) + .5;
  if (!livre || !antes) { atual.p = alvo; atual.v = 0; } else { // mola sem balanço: arranca e para com suavidade
    const w = 8, d = atual.p - alvo, q = (atual.v + w * d) * dt, x = Math.exp(-w * dt); atual.v = (atual.v - w * q) * x; atual.p = alvo + (d + q) * x; }
  if (livre && antes && Math.abs(alvo - atual.p) > 4) saltar();
  const k = antes ? 1 - Math.exp(-dt * 5) : 1; atual.x += (rato[0] - atual.x) * k; atual.y += (rato[1] - atual.y) * k; const real = antes ? (agora - antes) / 1000 : 0; antes = agora;
  const andando = livre && Math.abs(alvo - atual.p) > .0015; if (andando) parou = agora; const nitido = agora - parou > 160; telar(nitido ? 1 : escala);
  const e = compor(atual.p, livre ? agora / 1000 % 600 : 0, atual.x, atual.y); motor.desenhar(e);
  const x = lim(e.div, 0, 1); palco.style.setProperty('--x', x * 100 + '%'); cena.style.setProperty('--x', x * 100 + '%'); palco.classList.toggle('sem-divisa', x < .002 || x > .998); palco.classList.toggle('so-linha', atual.p > 1.04);
  // o texto sai antes de a câmera acelerar e entra quando ela está chegando
  passos.forEach((s, i) => { const d = Math.max(0, 2 * i - atual.p, atual.p - 2 * i - 1); s.firstElementChild.style.opacity = +(1 - macio(lim(d / .36, 0, 1))).toFixed(3); });
  // Aparelho que não acompanha: menos definição só durante o movimento, nitidez total ao parar
  if (andando && real > .008 && real < .075) { lento = lento * .93 + real * .07; if (lento > .03 && escala > .6) { escala = Math.max(.6, escala * .85); lento = .017; } }
  if (livre && (escala === 1 || !nitido)) pedir();
}
async function iniciar() {
  try {
    motor = await criar(canvas); canvas.addEventListener('webglcontextlost', () => { motor = null; palco.classList.remove('vivo'); document.documentElement.classList.add('sem-3d'); });
    mudou(); addEventListener('resize', mudou); addEventListener('scroll', pedir, { passive: true }); document.fonts?.ready.then(tamanho);
    new IntersectionObserver(([x]) => { visivel = x.isIntersecting; antes = 0; pedir(); }).observe(jornada);
    document.addEventListener('visibilitychange', () => { antes = 0; pedir(); });
    pintar(performance.now()); palco.classList.add('vivo');
    if (!semMovimento.matches && scrollY < 40 && !document.hidden) { // uma passada da divisa na chegada
      const t0 = performance.now(), passo = () => { if (mexeu) return; const p = lim((performance.now() - t0 - 700) / 2400, 0, 1); mover(50 + 22 * Math.sin(p * Math.PI * 2) * (1 - p * .5)); if (p < 1) requestAnimationFrame(passo); }; passo(); }
    if (location.hostname === 'localhost') window.casa3d = { ver: p => { const e = compor(p, 1); motor.desenhar(e); return e; }, C, medir, tamanho, motor, atual };
  } catch (e) { console.warn('Casa em 3D indisponível:', e.message); document.documentElement.classList.add('sem-3d'); }
}
iniciar();
