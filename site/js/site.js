// Números com DDI e DDD, só dígitos. Exemplo: '5588900000000'. Vazio = ainda não recebido.
const WHATSAPP = { gabriel: '5588992285461', guilherme: '' };
const NOMES = { gabriel: 'Gabriel', guilherme: 'Guilherme' };
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

import './jornada.js';

// Menu
const abre = $('.abre-menu'), menu = $('#menu');
const alterna = v => { document.body.classList.toggle('menu-aberto', v); abre.setAttribute('aria-expanded', v);
  abre.querySelector('use').setAttribute('href', v ? '#i-fechar' : '#i-menu'); abre.querySelector('span').textContent = v ? 'Fechar' : 'Menu'; };
abre.addEventListener('click', () => alterna(!document.body.classList.contains('menu-aberto')));
menu.addEventListener('click', e => { if (e.target.closest('a')) alterna(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-aberto')) { alterna(false); abre.focus(); } });

// Mensagem do WhatsApp
const pedido = $('#pedido'), saida = $('#mensagem'), aviso = $('#aviso');
const texto = () => { const d = new FormData(pedido), c = d.get('cidade').trim(); return `Olá! Vi o site de vocês. Quero ${d.get('tipo')}${c ? ` em ${c}` : ''} e gostaria de conversar.`; };
const atualiza = () => { saida.textContent = texto(); aviso.textContent = ''; };
pedido.addEventListener('input', atualiza); atualiza();
pedido.addEventListener('submit', e => { e.preventDefault(); const q = e.submitter?.value || 'gabriel';
  if (!WHATSAPP[q]) { aviso.textContent = `O WhatsApp do ${NOMES[q]} ainda não foi cadastrado neste site.`; return; }
  open(`https://wa.me/${WHATSAPP[q]}?text=${encodeURIComponent(texto())}`, '_blank', 'noopener'); });

// Botão flutuante: aparece depois da abertura e some no contato e no rodapé
const flut = $('.flutuante'), visiveis = new Set();
const olho = new IntersectionObserver(l => { l.forEach(x => x.isIntersecting ? visiveis.add(x.target) : visiveis.delete(x.target)); flut.hidden = visiveis.size > 0; });
['.inicio', '.noite', '.contato', '.rodape'].forEach(s => olho.observe($(s)));

// Cabeçalho ganha fundo quando a casa termina
new IntersectionObserver(([x]) => $('.topo').classList.toggle('solido', !x.isIntersecting), { rootMargin: '0px 0px -95% 0px' }).observe($('#jornada'));
