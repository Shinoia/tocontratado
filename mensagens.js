/* Currículo DEZ: mensagens prontas. Nada sai do aparelho */
'use strict';
(function () {
  const sem = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const F = [...document.querySelectorAll('#fichas details')], C = { nome: $('#nome'), tel: $('#tel'), emp: $('#emp') };
  try { const S = JSON.parse(localStorage.getItem('tocontratado_rascunho') || '{}'); C.nome.value = S.nome || ''; C.tel.value = S.tel || S.telefone || S.cel || ''; } catch (e) { /* sem rascunho */ }
  const troca = () => F.forEach((d) => d.querySelectorAll('[data-t]').forEach((p) => {
    const k = { NOME: C.nome.value.trim(), TELEFONE: C.tel.value.trim(), EMPRESA: C.emp.value.trim(), VAGA: d.dataset.v };
    p.textContent = p.dataset.t.replace(/\[(NOME|TELEFONE|EMPRESA|VAGA)\]/g, (t, n) => k[n] || t);
  }));
  Object.values(C).forEach((i) => { i.oninput = troca; }); troca();
  $('#busca').oninput = (e) => { const q = sem(e.target.value.trim()); let n = 0; F.forEach((d) => { d.hidden = !!q && !sem(d.dataset.n).includes(q); if (!d.hidden) n++; }); $('#achou').textContent = q ? (n ? n + (n > 1 ? ' profissões' : ' profissão') : 'Não achei. Tente outra palavra.') : ''; };
  const diz = (b, t) => { let s = b.parentNode.nextElementSibling; if (!s || s.tagName !== 'SMALL') { s = document.createElement('small'); s.setAttribute('role', 'status'); b.parentNode.after(s); } s.textContent = t; };
  $('#fichas').onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const t = b.parentNode.previousElementSibling.textContent;
    if ('copia' in b.dataset) { try { await navigator.clipboard.writeText(t); diz(b, 'Copiado.'); } catch (x) { diz(b, 'Não deu para copiar. Segure o dedo no texto e escolha Copiar.'); } return; }
    if (/\[(NOME|EMPRESA|TELEFONE)\]/.test(t) && !b.dataset.sim) { b.dataset.sim = 1; diz(b, 'Ainda falta preencher o que está entre colchetes. Preencha lá em cima ou toque de novo para abrir assim.'); return; }
    diz(b, 'Não esqueça de juntar o currículo.');
    if ('zap' in b.dataset) window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
    else location.href = 'mailto:?subject=' + encodeURIComponent(b.parentNode.previousElementSibling.previousElementSibling.querySelector('span').textContent) + '&body=' + encodeURIComponent(t);
  };
})();
