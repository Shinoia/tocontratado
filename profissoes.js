/* Currículo DEZ: busca, copiar e levar o exemplo para o rascunho (só neste aparelho) */
'use strict';
(function () {
  const CHAVE = 'tocontratado_rascunho', sem = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const f = [...document.querySelectorAll('#fichas details')];
  $('#busca').oninput = (e) => { const q = sem(e.target.value.trim()); let n = 0; f.forEach((d) => { d.hidden = !!q && !sem(d.dataset.n).includes(q); if (!d.hidden) n++; }); $('#achou').textContent = q ? (n ? n + (n > 1 ? ' profissões' : ' profissão') : 'Não achei. Tente outra palavra.') : ''; };
  const diz = (b, t) => { let s = b.parentNode.nextElementSibling; if (!s || s.tagName !== 'SMALL') { s = document.createElement('small'); s.setAttribute('role', 'status'); b.parentNode.after(s); } s.textContent = t; };
  const texto = (b) => b.parentNode.previousElementSibling.textContent;
  $('#fichas').onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if ('copia' in b.dataset) { try { await navigator.clipboard.writeText(texto(b)); diz(b, 'Copiado.'); } catch (x) { diz(b, 'Não deu para copiar. Segure o dedo no texto e escolha Copiar.'); } return; }
    let S = {}; try { S = JSON.parse(localStorage.getItem(CHAVE) || '{}'); } catch (x) { /* começa vazio */ }
    if ((S.resumo || '').trim() && !b.dataset.sim) { b.dataset.sim = 1; b.textContent = 'Trocar mesmo assim'; diz(b, 'Seu currículo já tem um resumo. Toque de novo para trocar.'); return; }
    const d = b.closest('details'), cid = (S.cidade || '').split(/[,/-]/)[0].trim();
    S.resumo = texto(b).replace(/\[CIDADE\]/g, cid || '[CIDADE]');
    if (!(S.objetivo || '').trim()) S.objetivo = d.dataset.n;
    if (!(S.hab || '').trim()) S.hab = d.dataset.h;
    S.p = 4;
    try { localStorage.setItem(CHAVE, JSON.stringify(S)); location.href = 'index.html#form'; } catch (x) { diz(b, 'Este navegador não guarda dados. Use o botão Copiar.'); }
  };
})();
