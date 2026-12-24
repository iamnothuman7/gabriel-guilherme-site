// Liga a rolagem da página à câmera da casa.
import { criar } from './motor.js';
import { C, estado, lim, macio } from './roteiro.js';
const $ = s => document.querySelector(s);
const semMovimento = matchMedia('(prefers-reduced-motion: reduce)');
const jornada = $('#jornada'), palco = $('#palco'), canvas = $('#casa'), cena = $('#cena'), regua = $('.regua'), passos = [...document.querySelectorAll('.passo')];

let usuario = 50, emPe = false;

/* Rolagem assistida (celular e tablet): cada rolada leva a câmera, macia, até a próxima seção e para no lugar certo. */
const telaDeToque = matchMedia('(pointer: coarse), (max-width: 899px)'), raiz = document.documentElement;
const ULTIMA = passos.length - 1, DURA = passos.slice(1).map(s => s.matches('.extra') ? 2.3 : s.matches('.longa') ? 1.9 : 1.4); // segundos de cada passagem
const h = { on: false, s: 0, alvo: 0, v: 0, puxa: false, ini: 0, dy: 0 };
const irPara = i => { mexeu = true; h.alvo = lim(i, 0, ULTIMA); pedir(); };
function andar(dt, livre) {
  if (!livre) { h.s = h.alvo; h.v = 0; return; }
  if (h.puxa) { h.s += (lim(h.ini + h.dy, 0, ULTIMA) - h.s) * (1 - Math.exp(-dt * 22)); h.v = 0; return; }
  const d = h.alvo - h.s; if (Math.abs(d) < 1e-4) { h.s = h.alvo; h.v = 0; return; }
  const k = lim(d > 0 ? Math.floor(h.s) : Math.ceil(h.s) - 1, 0, ULTIMA - 1), vel = Math.sign(d) * (Math.abs(d) > 1.3 ? 2 : 1) / DURA[k];
  h.v += (vel - h.v) * (1 - Math.exp(-dt * 9)); const n = h.s + h.v * dt; if ((h.alvo - n) * d <= 0) { h.s = h.alvo; h.v = 0; } else h.s = n;
}
const posicao = () => h.s >= ULTIMA ? 2 * ULTIMA : 2 * Math.floor(h.s) + 1 + h.s % 1;
function modo() {
  const on = telaDeToque.matches; if (on === h.on) return; const cena = h.on ? h.alvo : Math.round(lim((atual.p - .5) / 2, 0, ULTIMA)), dentro = scrollY < jornada.offsetHeight - 50;
  h.on = on; raiz.classList.toggle('assistida', on); h.s = h.alvo = cena; h.v = 0; antes = 0; medida = '';
  if (dentro && on) scrollTo({ top: 0, behavior: 'instant' }); else if (dentro && cena) passos[cena].scrollIntoView({ behavior: 'instant' }); pedir();
}

/* Rolagem -> posição no roteiro (ver estado() em roteiro.js) */
let marcos = [];
const medir = () => { const y0 = scrollY, vh = palco.offsetHeight; marcos = passos.map(p => { const r = p.getBoundingClientRect(); return [r.top + y0, r.top + y0 + r.height - vh]; }); emPe = palco.clientWidth / vh < .85; };
function rolagem() { const y = scrollY; for (let i = 0; i < marcos.length; i++) { const [a, b] = marcos[i]; if (y < a) { const f = marcos[i - 1]?.[1] ?? a - 1; return 2 * i - (a - y) / (a - f || 1); } if (y <= b) return 2 * i + (y - a) / (b - a || 1); } return marcos.length * 2 - 1; }

const mover = v => { usuario = lim(v, 0, 100); regua.value = usuario; regua.setAttribute('aria-valuetext', `${Math.round(usuario)}% casa pronta, ${100 - Math.round(usuario)}% estrutura`); pedir(); };
const posX = e => e.clientX / palco.clientWidth * 100;
let arrasta = false, mexeu = false, rato = [0, 0];
// Com o dedo, a divisória só anda se o toque começar no botão dela e for para os lados: para cima e para baixo é sempre rolagem. Com o mouse, em qualquer ponto.
const noBotao = e => { const b = $('.divisa span').getBoundingClientRect(); return Math.hypot(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2) < 46; };
cena.addEventListener('pointerdown', e => { if (e.button || e.target.closest('a') || h.on || e.pointerType !== 'mouse' && !noBotao(e)) return; mexeu = arrasta = true; cena.setPointerCapture(e.pointerId); if (e.pointerType === 'mouse') mover(posX(e)); });
cena.addEventListener('pointermove', e => { if (arrasta) mover(posX(e)); });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { arrasta = false; });
cena.addEventListener('click', e => { if (!h.on && e.pointerType === 'mouse' && !e.target.closest('a')) mover(posX(e)); });
regua.addEventListener('input', () => { mexeu = true; mover(+regua.value); });

// A pessoa rola normalmente e o site completa o movimento até a próxima seção. Toque simples não faz nada.
let dedo = null, engole = false;
const contato = $('#contato'), aoContato = () => contato.scrollIntoView({ behavior: semMovimento.matches ? 'instant' : 'smooth' });
const aoTopo = () => scrollTo({ top: 0, behavior: semMovimento.matches ? 'instant' : 'smooth' });
const virar = n => { if (scrollY > 4) return n > 0 ? aoContato() : aoTopo(); if (n > 0 && h.alvo === ULTIMA) return aoContato(); irPara(lim(h.alvo + n, h.s - 2, h.s + 2) | 0); };
jornada.addEventListener('pointerdown', e => { engole = false; if (!h.on || !e.isPrimary || e.button || arrasta) return; dedo = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, botao: cena.contains(e.target) && h.alvo === 0 && noBotao(e), solta: Math.abs(h.alvo - h.s) < .02 && scrollY < 5, eixo: 0 }; });
addEventListener('pointermove', e => {
  if (!dedo || e.pointerId !== dedo.id) return; const dx = e.clientX - dedo.x, dy = e.clientY - dedo.y;
  if (!dedo.eixo) { if (Math.hypot(dx, dy) < 9) return; if (Math.abs(dx) > Math.abs(dy) * (dedo.botao ? 1 : 1.5)) { if (dedo.botao) { arrasta = mexeu = true; try { cena.setPointerCapture(e.pointerId); } catch {} } dedo = null; return; } dedo.eixo = 'y'; engole = true; try { jornada.setPointerCapture(e.pointerId); } catch {} if (dedo.solta) { h.puxa = true; h.ini = h.s; mexeu = true; } }
  dedo.d = -dy / innerHeight; h.dy = lim(dedo.d * .5, -.2, .2); pedir();
});
const soltar = (e, vale) => {
  if (!dedo || e.pointerId !== dedo.id) return; const a = dedo; dedo = null; h.puxa = false; h.dy = 0; pedir(); if (!vale) return;
  if (a.eixo) { const px = Math.abs(a.d) * innerHeight; if (px > 60 || px > 22 && px / Math.max(1, e.timeStamp - a.t) > .25) virar(Math.sign(a.d)); }
};
addEventListener('pointerup', e => soltar(e, true)); addEventListener('pointercancel', e => soltar(e, false));
jornada.addEventListener('click', e => { if (engole) { engole = false; e.preventDefault(); e.stopPropagation(); } }, true); // deslizar por cima de um botão não é tocar nele
jornada.addEventListener('dragstart', e => e.preventDefault());
jornada.addEventListener('touchmove', e => { if (h.on && e.cancelable && e.touches.length === 1) e.preventDefault(); }, { passive: false });
let roda = 0; jornada.addEventListener('wheel', e => { if (!h.on || e.ctrlKey || scrollY > 4) return; e.preventDefault(); if (e.timeStamp - roda < 700 || Math.abs(e.deltaY) < 8) return; roda = e.timeStamp; virar(Math.sign(e.deltaY)); }, { passive: false });
addEventListener('keydown', e => { if (!h.on || scrollY > 4 || e.target.closest('input,button') || document.body.classList.contains('menu-aberto')) return; const n = { ArrowDown: 1, PageDown: 1, ' ': 1, ArrowUp: -1, PageUp: -1 }[e.key]; if (n) { e.preventDefault(); virar(n); } });
jornada.addEventListener('focusin', e => { const i = passos.indexOf(e.target.closest('.passo')); if (h.on && i >= 0 && i !== h.alvo) irPara(i); });
// Voltando do contato, a casa não para pela metade
let assenta = 0, tocando = false; for (const [t, v] of [['touchstart', true], ['touchend', false], ['touchcancel', false]]) addEventListener(t, e => { tocando = v || e.touches.length > 0; ajeitar(); }, { passive: true });
const ajeitar = () => { clearTimeout(assenta); if (h.on) assenta = setTimeout(() => { const H = jornada.offsetHeight; if (!tocando && scrollY > 4 && scrollY < H * .82) scrollY < H * .5 ? aoTopo() : aoContato(); }, 160); };
addEventListener('scroll', ajeitar, { passive: true });
if (matchMedia('(hover: hover) and (pointer: fine)').matches) addEventListener('pointermove', e => { rato = [e.clientX / innerWidth - .5, e.clientY / innerHeight - .5]; pedir(); }, { passive: true });

let motor = null, atual = { p: 0, v: 0, x: 0, y: 0 }, parou = 0, veuAtivo = false, antes = 0, quadro = 0, lento = .0166, visivel = true;
const pedir = () => { if ((motor || h.on) && !quadro && visivel) quadro = requestAnimationFrame(pintar); };
const tamanho = () => { medir(); telar(); antes = 0; pedir(); };
// No celular a barra de endereço some e volta durante a rolagem: isso não pode mexer na câmera
let medida = ''; const mudou = () => { const m = `${palco.clientWidth}x${palco.offsetHeight}`; if (m !== medida) { medida = m; tamanho(); } };
const telar = () => { const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(palco.clientWidth * d), h = Math.round(palco.offsetHeight * d), k = Math.min(1, Math.sqrt(2.6e6 / (w * h))); if (canvas.width !== (w * k | 0) || canvas.height !== (h * k | 0)) { canvas.width = w * k | 0; canvas.height = h * k | 0; } };
function compor(p, t, px = 0, py = 0) {
  const e = estado(p, emPe, usuario / 100, h.on ? 0 : 1), g = px * .05 + (h.on ? Math.sin(t * .45) * .012 : 0), d = e.eye.map((v, j) => v - e.tgt[j]), c = Math.cos(g), n = Math.sin(g);
  e.eye = [e.tgt[0] + d[0] * c + d[2] * n, e.tgt[1] + d[1] * (1 - py * .06), e.tgt[2] - d[0] * n + d[2] * c]; e.t = t; e.divisa = e.div;
  const asp = canvas.width / canvas.height; if (asp < 1.5) e.fov = 2 * Math.atan(Math.min(1.25, Math.tan(e.fov / 2) * Math.min(emPe ? 1.72 : 1.5, 1.5 / asp)));
  return e;
}
// Salto longo (menu, barra de rolagem): fecha e abre, em vez de atravessar a casa correndo
const veu = $('.veu');
function saltar(acao) {
  if (veuAtivo) { if (acao) setTimeout(() => saltar(acao), 120); return; } veuAtivo = true; veu.classList.add('fechado');
  setTimeout(() => { acao?.(); atual.p = h.on ? posicao() : rolagem(); atual.v = 0; antes = 0; pedir(); requestAnimationFrame(() => requestAnimationFrame(() => { veu.classList.remove('fechado'); veuAtivo = false; })); }, semMovimento.matches ? 0 : 240);
}
const abrirCena = i => { if (scrollY < 5 && Math.abs(i - h.s) < 1.01) irPara(i); else saltar(() => { mexeu = true; scrollTo({ top: 0, behavior: 'instant' }); h.s = h.alvo = i; h.v = 0; }); };
document.addEventListener('click', e => {
  const l = e.target.closest('a[href^="#"]'), alvo = l && document.getElementById(l.hash.slice(1)); if (h.on && alvo && !e.ctrlKey && !e.metaKey && !e.shiftKey) { const i = passos.indexOf(alvo); if (i >= 0) { e.preventDefault(); if (location.hash !== l.hash) history.pushState(null, '', l.hash); abrirCena(i); } return; }
  if (!alvo || e.ctrlKey || e.metaKey || e.shiftKey || Math.abs(alvo.getBoundingClientRect().top) < innerHeight * 1.2) return;
  e.preventDefault(); saltar(() => { history.pushState(null, '', l.hash); alvo.scrollIntoView({ behavior: 'instant' }); alvo.tabIndex = -1; alvo.focus({ preventScroll: true }); });
});
// Dentro da página quem reposiciona é o site; ao sair ou recarregar, volta a ser o navegador
const assume = () => setTimeout(() => { history.scrollRestoration = 'manual'; }, 300); document.readyState === 'complete' ? assume() : addEventListener('load', assume); addEventListener('pagehide', () => { history.scrollRestoration = 'auto'; }); addEventListener('pageshow', e => { if (e.persisted) history.scrollRestoration = 'manual'; });
// Botão voltar do celular: retorna à seção anterior com o mesmo corte
addEventListener('popstate', () => {
  const alvo = document.getElementById(location.hash.slice(1)) || $('#inicio');
  if (h.on) { const i = passos.indexOf(alvo); if (i >= 0) abrirCena(i); else aoContato(); return; }
  if (Math.abs(alvo.getBoundingClientRect().top) < innerHeight * 1.2) alvo.scrollIntoView(); else saltar(() => alvo.scrollIntoView({ behavior: 'instant' }));
});
// Qualidade durante o movimento, da melhor para a mais leve: [definição, folhas]
const NIVEIS = [[1, 1], [.85, .7], [.72, .5], [.6, .35]]; let nivel = 0, arrastado = 0, calmo = false, visto = '', textos = [], chegada = 0;
function pintar(agora) {
  cancelAnimationFrame(quadro); quadro = 1; mudou(); quadro = 0; // uma rotina só: duas juntas desenhariam a casa em dobro
  // parada, a casa só tem água e folhas mexendo: 30 quadros bastam e a placa descansa
  if (calmo && antes && agora - antes < 28 && !arrasta && (h.on ? h.s === h.alvo && !h.puxa : Math.abs(rolagem() - atual.p) < .0015)) return pedir(); const dt = antes ? Math.min(.1, (agora - antes) / 1000) : 0, livre = !semMovimento.matches; let alvo = h.on ? 0 : rolagem();
  if (h.on) { andar(dt, livre); alvo = atual.p = posicao(); atual.v = 0; } else if (!livre) alvo = 2 * Math.round(Math.max(0, alvo - .5) / 2) + .5;
  if (h.on) ; else if (!livre || !antes) { atual.p = alvo; atual.v = 0; } else { // mola sem balanço: arranca e para com suavidade
    const w = 10, d = atual.p - alvo, q = (atual.v + w * d) * dt, x = Math.exp(-w * dt); atual.v = (atual.v - w * q) * x; atual.p = alvo + (d + q) * x; }
  if (!h.on && livre && antes && Math.abs(alvo - atual.p) > 4) saltar();
  const k = antes ? 1 - Math.exp(-dt * 5) : 1; atual.x += (rato[0] - atual.x) * k; atual.y += (rato[1] - atual.y) * k; const real = antes ? (agora - antes) / 1000 : 0; antes = agora;
  const andando = livre && (h.on ? h.puxa || h.s !== h.alvo : Math.abs(alvo - atual.p) > .0015); if (andando) parou = agora; const nitido = agora - parou > 450; const vinhaCalmo = calmo; calmo = nitido && agora > chegada && Math.abs(rato[0] - atual.x) + Math.abs(rato[1] - atual.y) < .004;
  const e = compor(atual.p, livre ? agora / 1000 % 600 : 0, atual.x, atual.y); motor?.desenhar(e, nitido ? 1 : NIVEIS[nivel][0]);
  const x = lim(e.div, 0, 1), marca = `${(x * 100).toFixed(2)}%${atual.p > 1.04}`; // só mexe na página quando algo mudou
  if (marca !== visto) { visto = marca; const v = (x * 100).toFixed(2) + '%'; palco.style.setProperty('--x', v); cena.style.setProperty('--x', v); palco.classList.toggle('sem-divisa', x < .002 || x > .998); palco.classList.toggle('so-linha', atual.p > 1.04); }
  // o texto sai antes de a câmera acelerar e entra quando ela está chegando
  passos.forEach((s, i) => { const d = Math.max(0, 2 * i - atual.p, atual.p - 2 * i - 1); const o = +(1 - macio(lim(d / .36, 0, 1))).toFixed(3); if (textos[i] !== o) textos[i] = s.firstElementChild.style.opacity = o; });
  if (h.on) { const c = Math.round(h.s); if (raiz.dataset.cena !== `${c}`) { raiz.dataset.cena = c; raiz.classList.toggle('na-ultima', c === ULTIMA); passos.forEach((s, i) => s.classList.toggle('agora', i === c)); } }
  // Aparelho que não acompanha: desce um nível de qualidade. A definição volta inteira ao parar
  if (andando && !vinhaCalmo && real > .004 && real < .4) { lento = lento * .95 + Math.min(real, .034) * .05; /* um soluço isolado não conta: só lentidão repetida */ if (lento > .0205 && nivel < NIVEIS.length - 1) { nivel++; motor?.folhas(NIVEIS[nivel][1]); lento = .0166; } }
  // Aparelho sem força para 3D (menos de 8 quadros por segundo): vai direto ao nível leve e, se nem assim der, fica com a imagem parada
  if (motor && andando) { arrastado = real > .12 ? arrastado + 1 : 0; if (arrastado > 4) { arrastado = 0; if (nivel < NIVEIS.length - 1) { nivel = NIVEIS.length - 1; motor.folhas(NIVEIS[nivel][1]); } else if (motor.custo(e) > 70) { const g = motor.gl; semCasa(); g.getExtension('WEBGL_lose_context')?.loseContext(); } /* placa boa e quadros raros: é o navegador ocupado ou em segundo plano, e passa */ } }
  if (livre && (motor || andando)) pedir();
}
const semCasa = () => { motor = null; palco.classList.remove('vivo'); raiz.classList.add('sem-3d'); for (const x of [palco, cena]) x.style.removeProperty('--x'); visto = ''; };
async function iniciar() {
  try {
    const novo = await criar(canvas);
    // O celular pode descarregar o 3D com o site em segundo plano: mostra a imagem parada e refaz a casa quando ele devolver
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); semCasa(); });
    canvas.addEventListener('webglcontextrestored', async () => { try { const m = await criar(canvas); m.folhas(NIVEIS[nivel][1]); motor = m; raiz.classList.remove('sem-3d'); antes = 0; visto = ''; textos = []; pintar(performance.now()); palco.classList.add('vivo'); } catch {} });
    mudou();
    addEventListener('resize', mudou); addEventListener('scroll', pedir, { passive: true }); document.fonts?.ready.then(tamanho);
    new IntersectionObserver(([x]) => { visivel = x.isIntersecting; antes = 0; pedir(); }).observe(jornada);
    document.addEventListener('visibilitychange', () => { antes = 0; pedir(); });
    if (!document.hidden) for (const p of [10.6, 6.5, 4.5, 18.5]) await novo.aquecer(compor(p, 0)); // aquece a placa agora, aos poucos, e não no meio da rolagem
    if (novo.gl.isContextLost()) return; motor = novo; antes = 0; pintar(performance.now()); palco.classList.add('vivo');
    if (!semMovimento.matches && scrollY < 40 && !mexeu && !document.hidden) { // uma passada da divisa na chegada
      const t0 = performance.now(); chegada = t0 + 3300; const passo = () => { if (mexeu) return; const p = lim((performance.now() - t0 - 700) / 2400, 0, 1); mover(50 + 22 * Math.sin(p * Math.PI * 2) * (1 - p * .5)); if (p < 1) requestAnimationFrame(passo); }; passo(); }
    if (location.hostname === 'localhost') window.casa3d = { ver: p => { const e = compor(p, 1); motor.desenhar(e); return e; }, C, medir, tamanho, motor, atual, h, irPara, nivel: () => nivel };
  } catch (e) { console.warn('Casa em 3D indisponível:', e.message); document.documentElement.classList.add('sem-3d'); }
}
modo(); telaDeToque.addEventListener('change', modo);
if (h.on) { const i = passos.findIndex(s => '#' + s.id === location.hash); if (i > 0) h.s = h.alvo = i; pedir(); }
iniciar();
