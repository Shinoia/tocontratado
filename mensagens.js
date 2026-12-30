/* Currículo DEZ: mensagens prontas. Nada sai do aparelho */
'use strict';
(function () {
  const sem = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const F = [...document.querySelectorAll('[data-fichas] details')], C = { nome: $('#nome'), tel: $('#tel'), emp: $('#emp'), serv: $('#serv'), cid: $('#cid'), lnk: $('#lnk') };
  try { const S = JSON.parse(localStorage.getItem('tocontratado_rascunho') || '{}'); C.nome.value = S.nome || ''; C.tel.value = S.tel || S.telefone || S.cel || ''; C.cid.value = (S.cidade || '').split(/[,/-]/)[0].trim(); } catch (e) { /* sem rascunho */ }
  const troca = () => F.forEach((d) => d.querySelectorAll('[data-t]').forEach((p) => {
    const k = { NOME: C.nome.value.trim(), TELEFONE: C.tel.value.trim(), EMPRESA: C.emp.value.trim(), VAGA: d.dataset.v, 'SERVIÇO': C.serv.value.trim(), CIDADE: C.cid.value.trim(), 'LINK DOS TRABALHOS': C.lnk.value.trim() };
    let t = p.dataset.t; if (!k['LINK DOS TRABALHOS']) t = t.replace(/[^.?!\n]*\[LINK DOS TRABALHOS\][.?!]?/g, '').replace(/ {2,}/g, ' ');
    p.textContent = t.replace(/\[([^\]]+)\]/g, (x, n) => k[n] || x);
  }));
  Object.values(C).forEach((i) => { i.oninput = troca; }); troca();
  $('#busca').oninput = (e) => { const q = sem(e.target.value.trim()); let n = 0; F.forEach((d) => { d.hidden = !!q && !sem(d.dataset.n).includes(q); if (!d.hidden) n++; }); $('#achou').textContent = q ? (n ? n + (n > 1 ? ' profissões' : ' profissão') : 'Não achei. Tente outra palavra.') : ''; };
  const diz = (b, t) => { let s = b.parentNode.nextElementSibling; if (!s || s.tagName !== 'SMALL') { s = document.createElement('small'); s.setAttribute('role', 'status'); b.parentNode.after(s); } s.textContent = t; };
  document.querySelectorAll('[data-fichas]').forEach((g) => { g.onclick = clique; });
  async function clique(e) {
    const b = e.target.closest('button'); if (!b) return;
    const t = b.parentNode.previousElementSibling.textContent;
    if ('copia' in b.dataset) { try { await navigator.clipboard.writeText(t); diz(b, 'Copiado.'); } catch (x) { diz(b, 'Não deu para copiar. Segure o dedo no texto e escolha Copiar.'); } return; }
    if (/\[[^\]]+\]/.test(t) && !b.dataset.sim) { b.dataset.sim = 1; diz(b, 'Ainda falta preencher o que está entre colchetes. Preencha os campos ou toque de novo para abrir assim.'); return; }
    diz(b, 'f' in b.closest('details').dataset ? 'Confira o texto antes de mandar.' : 'Não esqueça de juntar o currículo.');
    if ('zap' in b.dataset) window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
    else location.href = 'mailto:?subject=' + encodeURIComponent(b.parentNode.previousElementSibling.previousElementSibling.querySelector('span').textContent) + '&body=' + encodeURIComponent(t);
  }
})();
