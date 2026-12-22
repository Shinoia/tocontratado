/* Tô Contratado — topo, rodapé, versão e conversa com a planilha (todas as páginas) */
'use strict';
// Cole aqui a URL do app da web do Apps Script (termina em /exec).
// Vazio = o site funciona, mas não guarda dados, e Contato e Entrar ficam escondidos.
const API_URL = 'https://script.google.com/macros/s/AKfycbycFtz2VfscmCjjmOX7HDM0PB-mWfsROSzCn-HoTZ7CyBcWA5txn4pS65fMq89mIda8/exec';
const VERSAO_SITE = '0006';
const VERSAO_PLANILHA = '0002';
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
async function api(d) {
  if (!API_URL) return { ok: false, erro: 'O site ainda não está ligado à planilha.' };
  try { return await (await fetch(API_URL, { method: 'POST', body: JSON.stringify(d), keepalive: JSON.stringify(d).length < 60000 })).json(); } catch (e) { return { ok: false, erro: 'Sem conexão. Tente de novo.' }; }
}
(function () {
  const atual = location.pathname.split('/').pop() || 'index.html';
  const pg = [['index.html', 'Currículo'], ['dicas.html', 'Dicas'], ...(API_URL ? [['contato.html', 'Contato']] : [])];
  $('#topo').innerHTML = `<div class="wrap"><a class="logo" href="index.html">Tô Contratado</a><nav aria-label="Páginas">${pg.map(([h, t]) => `<a href="${h}"${h === atual ? ' aria-current="page"' : ''}>${t}</a>`).join(' ')}</nav></div>`;
  $('#rodape').innerHTML = `<div class="wrap"><span>Grátis e sem propaganda. <a href="privacidade.html">Privacidade</a> · <a href="log.html">LOG</a>${API_URL ? ' · <a href="admin.html">Entrar</a>' : ''}</span><span id="versao"></span></div>`;
  $('#versao').textContent = `Si v${VERSAO_SITE.slice(-3)} - Pla v${VERSAO_PLANILHA.slice(-3)}`;
  document.querySelectorAll('[data-com-api]').forEach((e) => { e.hidden = !API_URL; });
  document.querySelectorAll('[data-sem-api]').forEach((e) => { e.hidden = !!API_URL; });
})();
