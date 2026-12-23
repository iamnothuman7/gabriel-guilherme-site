const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

// A casa em 3D é um extra: se ela falhar, o menu e o WhatsApp continuam funcionando
import('./jornada.js').then(() => mostra(), e => { console.warn('Casa em 3D indisponível:', e.message); document.documentElement.classList.add('sem-3d'); });

// Menu
const abre = $('.abre-menu'), menu = $('#menu');
const alterna = v => { document.body.classList.toggle('menu-aberto', v); abre.setAttribute('aria-expanded', v);
  abre.querySelector('use').setAttribute('href', v ? '#i-fechar' : '#i-menu'); abre.querySelector('span').textContent = v ? 'Fechar' : 'Menu'; $('main').inert = $('.rodape').inert = v; /* com o menu aberto, o teclado não passeia por trás dele */ };
matchMedia('(min-width: 900px)').addEventListener('change', () => alterna(false));
abre.addEventListener('click', () => alterna(!document.body.classList.contains('menu-aberto')));
menu.addEventListener('click', e => { if (e.target.closest('a')) alterna(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-aberto')) { alterna(false); abre.focus(); } });

// Mensagem do WhatsApp. É um link de verdade: abre também dentro do Instagram e sem JavaScript. O número fica no index.html
const chamar = $('#chamar'), numero = chamar.href, pedido = $('#pedido'), saida = $('#mensagem');
const texto = () => { const d = new FormData(pedido), c = d.get('cidade').trim(); return `Olá, Gabriel! Vi o seu site. Quero ${d.get('tipo')}${c ? ` em ${c}` : ''} e gostaria de conversar.`; };
const atualiza = () => { saida.textContent = texto(); chamar.href = `${numero}?text=${encodeURIComponent(texto())}`; };
pedido.addEventListener('input', atualiza); atualiza();
pedido.addEventListener('submit', e => { e.preventDefault(); chamar.click(); });

// Botão flutuante: aparece depois da abertura e some no contato e no rodapé
const flut = $('.flutuante'), visiveis = new Set(), casa = $('#jornada');
let olhou = false; const mostra = () => { if (olhou) flut.hidden = document.documentElement.classList.contains('assistida') ? scrollY > casa.offsetHeight * .1 : visiveis.size > 0; };
const olho = new IntersectionObserver(l => { olhou = true; l.forEach(x => x.isIntersecting ? visiveis.add(x.target) : visiveis.delete(x.target)); mostra(); });
addEventListener('scroll', mostra, { passive: true }); addEventListener('resize', mostra); mostra();
['.inicio', '.noite', '.contato', '.rodape'].forEach(s => olho.observe($(s)));

// Cabeçalho ganha fundo quando a casa termina
new IntersectionObserver(([x]) => $('.topo').classList.toggle('solido', !x.isIntersecting), { rootMargin: '-80px 0px 0px 0px' }).observe($('#jornada'));
