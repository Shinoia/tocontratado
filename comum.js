/* Tô Contratado — topo, rodapé e versão (todas as páginas) */
'use strict';
// Cole aqui a URL do app da web do Apps Script (termina em /exec). Vazio = site funciona igual.
const API_URL = '';
const VERSAO_SITE = '0004';
const VERSAO_PLANILHA = '0001';
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
(function () {
  const atual = location.pathname.split('/').pop() || 'index.html';
  const pg = [['index.html', 'Currículo'], ['dicas.html', 'Dicas']];
  $('#topo').innerHTML = `<div class="wrap"><a class="logo" href="index.html">Tô Contratado</a><nav aria-label="Páginas">${pg.map(([h, t]) => `<a href="${h}"${h === atual ? ' aria-current="page"' : ''}>${t}</a>`).join(' ')}</nav></div>`;
  $('#rodape').innerHTML = '<div class="wrap"><span>Grátis e sem propaganda. <a href="privacidade.html">Privacidade</a> · <a href="log.html">LOG</a></span><span id="versao"></span></div>';
  $('#versao').textContent = `Si v${VERSAO_SITE.slice(-3)} - Pla v${VERSAO_PLANILHA.slice(-3)}`;
})();
