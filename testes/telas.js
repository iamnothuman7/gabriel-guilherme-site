// Cole no console em http://localhost:5540: confere todas as cenas, o menu e o contato em vários celulares.
// Acusa texto cortado, rolagem lateral, texto sob o topo ou sob o botão do WhatsApp, letra < 15 px e toque < 44 px.
window.telas = async lista => {
  const q = document.createElement('iframe'), espera = t => new Promise(r => setTimeout(r, t)), saida = [];
  q.style.cssText = 'position:fixed;left:0;top:0;border:0;z-index:99;background:#000'; q.width = 390; q.height = 844; q.src = '/?teste'; document.body.append(q);
  await new Promise(r => q.onload = r); const w = q.contentWindow, d = w.document, $ = s => d.querySelector(s);
  for (let i = 0; i < 60 && !w.casa3d; i++) await espera(200);
  w.requestAnimationFrame = f => setTimeout(() => f(w.performance.now()), 30); d.documentElement.style.scrollBehavior = 'auto';
  const bate = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  const caixa = e => { const r = d.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
  const erro = (t, m, e) => saida.push(`${t} ${m}: ${(e.id || e.className || e.tagName) + ' ' + e.textContent.trim().slice(0, 24)}`);
  for (const [L, A] of lista) {
    const t = `${L}x${A}`; q.width = L; q.height = A; await espera(150); w.casa3d.tamanho();
    if (d.documentElement.scrollWidth > d.documentElement.clientWidth) saida.push(t + ' rolagem lateral');
    const P = [...d.querySelectorAll('.passo')], fl = $('.flutuante');
    for (let i = 0; i < P.length; i++) {
      const s = P[i]; if (w.casa3d.h.on) { w.scrollTo(0, 0); w.casa3d.h.s = w.casa3d.h.alvo = i; d.dispatchEvent(new Event('visibilitychange')); await espera(i ? 90 : 350); } else { const r = s.getBoundingClientRect(); w.scrollTo(0, r.top + w.scrollY + (r.height - A) * .5); await espera(i && i < P.length - 1 ? 60 : 350); }
      for (let k = 0; k < 40 && i && i < P.length - 1 && !fl.getClientRects().length; k++) await espera(100); // o navegador em segundo plano atrasa
      const topo = $('.topo').getBoundingClientRect(), f = !fl.getClientRects().length ? null : fl.getBoundingClientRect();
      if (i && i < P.length - 1 && !f) saida.push(`${t} cena ${i} sem botão do WhatsApp`);
      const dica = s.querySelector('.deslize'); if (dica?.getClientRects().length) for (const e of s.querySelectorAll('h1,.botao')) if (bate(caixa(dica), caixa(e))) erro(t, 'dica sobre', e);
      for (const e of s.querySelectorAll('h1,h2,p,li,a')) {
        if (!e.getClientRects().length) continue; const b = caixa(e), k = `${t} cena ${i}`;
        if (b.right > d.documentElement.clientWidth + 1 || b.left < 0 || b.bottom > A + 1) erro(k, 'cortado', e);
        if (b.top < topo.bottom - 1 && !e.classList.contains('lado')) erro(k, 'sob o topo', e);
        if (f && e.tagName !== 'H1' && bate(b, f)) erro(k, 'sob o WhatsApp', e);
        if (parseFloat(w.getComputedStyle(e).fontSize) < 15) erro(k, 'letra pequena', e);
        if (e.tagName === 'A' && e.getBoundingClientRect().height < 44) erro(k, 'toque pequeno', e);
      }
      if (i === 0) { const h = caixa($('h1')); for (const l of d.querySelectorAll('.lado span')) if (bate(caixa(l), h)) erro(t, 'título sobre', l); }
    }
    $('#contato').scrollIntoView(); await espera(60);
    for (const e of d.querySelectorAll('.contato h2,.contato label,.contato legend,.contato output,.contato button,.rodape img,.rodape p')) { const b = e.getBoundingClientRect(); if (b.right > d.documentElement.clientWidth + 1 || b.left < 0) erro(t, 'cortado', e); }
    for (const e of d.querySelectorAll('.opcoes span,.contato button,.contato input[type=text]')) if (e.getBoundingClientRect().height < 44) erro(t, 'toque pequeno', e);
    if (parseFloat(w.getComputedStyle($('.contato input[type=text]')).fontSize) < 16) saida.push(t + ' campo < 16 px (o iPhone dá zoom)');
    const m = $('.abre-menu'); if (m.offsetParent) { m.click(); await espera(300); const n = $('.menu'); for (const e of n.querySelectorAll('a')) { const b = e.getBoundingClientRect(); if (b.right > L || b.height < 44) erro(t, 'menu', e); } if (n.scrollHeight > n.clientHeight + 1 && !/auto|scroll/.test(w.getComputedStyle(n).overflowY)) saida.push(t + ' menu sem rolagem'); m.click(); await espera(100); }
  }
  q.remove(); return saida.length ? saida : ['Tudo certo: ' + lista.map(x => x.join('x')).join(', ')];
};
