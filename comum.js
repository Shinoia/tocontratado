/* Currículo DEZ — topo, rodapé, versão e conversa com a planilha (todas as páginas) */
'use strict';
// Cole aqui a URL do app da web do Apps Script (termina em /exec).
// Vazio = o site funciona, mas não guarda dados, e Contato e Entrar ficam escondidos.
const API_URL = 'https://script.google.com/macros/s/AKfycbycFtz2VfscmCjjmOX7HDM0PB-mWfsROSzCn-HoTZ7CyBcWA5txn4pS65fMq89mIda8/exec';
const VERSAO_SITE = '0024'; // a versão da planilha vem da própria planilha
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
async function api(d) {
  if (!API_URL) return { ok: false, erro: 'O site ainda não está ligado à planilha.' };
  try { return await (await fetch(API_URL, { method: 'POST', body: JSON.stringify(d), keepalive: JSON.stringify(d).length < 60000 })).json(); } catch (e) { return { ok: false, erro: 'Sem conexão. Tente de novo.' }; }
}
(function () {
  const atual = location.pathname.split('/').pop() || 'index.html';
  const pg = [['index.html', 'Currículo'], ['profissoes.html', 'Profissões'], ['entrevista.html', 'Entrevista'], ['mensagens.html', 'Mensagens'], ['erros.html', 'Erros'], ['dicas.html', 'Dicas'], ...(API_URL ? [['contato.html', 'Contato']] : [])];
  $('#topo').innerHTML = `<div class="wrap"><a class="logo" href="index.html"><img src="logo.svg" alt="" width="36" height="36">Currículo DEZ</a><nav aria-label="Páginas">${pg.map(([h, t]) => `<a href="${h}"${h === atual ? ' aria-current="page"' : ''}>${t}</a>`).join(' ')}</nav><button type="button" id="instala" hidden>Instalar app</button></div>`;
  $('#rodape').innerHTML = `<div class="wrap"><span>Grátis e sem propaganda. <a href="privacidade.html">Privacidade</a> · <a href="https://estudaevai.com.br/">Mais sites</a>${API_URL ? ' · <a href="admin.html">Entrar</a>' : ''}<br>© 2026 Currículo DEZ. Todos os direitos reservados.</span><span id="versao"></span></div>`;
  const mostra = (p) => { $('#versao').textContent = `Si v${VERSAO_SITE.slice(-3)} - Pla v${String(p || '---').slice(-3)}`; };
  let pla = ''; try { pla = localStorage.getItem('tocontratado_pla') || ''; } catch (e) { /* sem armazenamento */ }
  mostra(pla);
  if (API_URL) fetch(API_URL).then((r) => r.json()).then((j) => { if (!j.versaoPlanilha) return; mostra(j.versaoPlanilha); try { localStorage.setItem('tocontratado_pla', j.versaoPlanilha); } catch (e) { /* idem */ } }).catch(() => { /* sem internet: fica a última */ });
  document.querySelectorAll('[data-com-api]').forEach((e) => { e.hidden = !API_URL; });
  document.querySelectorAll('[data-sem-api]').forEach((e) => { e.hidden = !!API_URL; });
})();

// ---------- instalar como app (celular e computador) ----------
(function () {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { /* site funciona igual */ });
  const b = $('#instala'), ua = navigator.userAgent; let convite = null;
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) return; // já está aberto como app
  b.hidden = false;
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); convite = e; });
  addEventListener('appinstalled', () => { b.hidden = true; const d = $('#como'); if (d) d.close(); });
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua), firefox = /Firefox/.test(ua);
  const safariMac = !ios && /Macintosh/.test(ua) && /Safari/.test(ua) && !/Chrome|Chromium|Edg/.test(ua);
  const passos = () => ios ? ['Abra este site no <b>Safari</b>.', 'Toque em <b>Compartilhar</b> (quadrado com seta para cima).', 'Escolha <b>Adicionar à Tela de Início</b> e toque em <b>Adicionar</b>.']
    : android ? ['Abra este site no <b>Chrome</b>.', 'Toque nos <b>três pontinhos</b>, no canto de cima.', 'Escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.']
    : safariMac ? ['No menu do alto da tela, clique em <b>Arquivo</b>.', 'Escolha <b>Adicionar ao Dock</b>.', 'Clique em <b>Adicionar</b>.']
    : firefox ? ['O Firefox pode não instalar sites como app.', 'Abra este site no <b>Chrome</b> ou no <b>Edge</b>.', 'Clique de novo em <b>Instalar app</b>.']
    : ['Clique nos <b>três pontinhos</b> do navegador, no canto de cima.', 'Procure <b>Instalar Currículo DEZ</b>. No Chrome, fica em <b>Transmitir, salvar e compartilhar</b>. No Edge, em <b>Aplicativos</b>.', 'Se já instalou, abra pelo ícone do app.'];
  b.onclick = async () => {
    if (convite) { const c = convite; convite = null; c.prompt(); const r = await c.userChoice; if (r.outcome === 'accepted') b.hidden = true; return; }
    let d = $('#como');
    if (!d) { d = document.createElement('dialog'); d.id = 'como'; d.setAttribute('aria-labelledby', 'como-t'); document.body.appendChild(d); }
    d.innerHTML = `<h2 id="como-t">Instalar o app</h2><ol>${passos().map((x) => `<li>${x}</li>`).join('')}</ol><button type="button">Entendi</button>`;
    $('button', d).onclick = () => d.close(); d.showModal();
  };
})();
