/* Ajuda Currículo — painel da equipe. ADMIN vê e corrige contatos; SUPREME também apaga. A permissão é conferida na planilha. */
'use strict';
{
  const box = $('#pn'); let s = null, D = null, aba = 'pessoas', busca = '';
  try { s = JSON.parse(sessionStorage.getItem('tocontratado_sessao')); } catch (e) { /* sem armazenamento */ }
  const lembra = () => { try { s ? sessionStorage.setItem('tocontratado_sessao', JSON.stringify(s)) : sessionStorage.removeItem('tocontratado_sessao'); } catch (e) { /* idem */ } };
  const pede = async (op, x = {}) => { const r = await api({ acao: 'admin', op, token: s.token, ...x }); if (r.sair) { s = null; lembra(); entrar(r.erro); } return r; };
  const ROT = { nome: 'Nome', celular: 'Celular', email: 'E-mail', cidade: 'Cidade', vaga: 'Vaga', link: 'Link', tipo: 'Tipo', estudos: 'Estudos', experiencias: 'Experiências', cursos: 'Cursos', idiomas: 'Idiomas', habilidades: 'Habilidades', resumo: 'Resumo', premios: 'Prêmios', nota: 'Nota', atualizado: 'Atualizado' };
  const EDITA = ['nome', 'celular', 'email', 'cidade'];
  function entrar(msg = '') {
    if (!API_URL) { box.innerHTML = '<p>O site ainda não está ligado à planilha.</p>'; return; }
    box.innerHTML = `<form id="fe"><label>Usuário<input name="usuario" required autocomplete="username"></label><label>Senha<input name="senha" id="sn" type="password" required autocomplete="current-password"></label><label class="linha"><input type="checkbox" id="ms" style="width:20px;min-height:20px;margin:0"> Mostrar senha</label><button>Entrar</button><p role="status">${esc(msg)}</p></form>`;
    $('#ms').onchange = (e) => { $('#sn').type = e.target.checked ? 'text' : 'password'; };
    $('#fe').onsubmit = async (e) => { e.preventDefault(); const st = $('[role=status]', e.target); st.textContent = 'Entrando...'; const r = await api({ acao: 'login', ...Object.fromEntries(new FormData(e.target)) }); if (!r.ok) { st.textContent = r.erro; return; } s = r; lembra(); carrega(); };
  }
  async function carrega() { box.innerHTML = '<p>Carregando...</p>'; const r = await pede('lista'); if (r.ok) { D = r; desenha(); } else if (s) box.innerHTML = `<p>${esc(r.erro)}</p>`; }
  function desenha() {
    const f = busca.toLowerCase(), L = D[aba].filter((x) => !f || Object.values(x).join(' ').toLowerCase().includes(f)), sup = s.perfil === 'SUPREME';
    box.innerHTML = `<p>Olá, <b>${esc(s.usuario)}</b> (${esc(s.perfil)})</p><div class="linha"><button data-aba="pessoas" class="${aba === 'pessoas' ? '' : 'leve'}">Pessoas (${D.pessoas.length})</button><button data-aba="mensagens" class="${aba === 'mensagens' ? '' : 'leve'}">Mensagens (${D.mensagens.length})</button><button class="tira" data-op="atualiza">Atualizar</button>${String(D.versaoPlanilha) >= '0003' ? '<button class="tira" data-op="senha">Trocar senha</button>' : ''}<button class="tira" data-op="sair">Sair</button></div>
    <label style="margin-top:14px">Buscar<input id="q" type="search" value="${esc(busca)}"></label><div class="fichas">${L.map((x) => aba === 'pessoas'
      ? `<details data-id="${esc(x.id)}"><summary>${esc(x.nome)} <span>${esc([x.cidade, x.celular, x.vaga].filter(Boolean).join(' · '))}</span></summary><dl>${Object.keys(ROT).filter((k) => !EDITA.includes(k) && x[k]).map((k) => `<dt>${ROT[k]}</dt><dd>${esc(x[k])}</dd>`).join('')}</dl><div class="grade">${EDITA.map((k) => `<label>${ROT[k]}<input data-k="${k}" value="${esc(x[k])}"></label>`).join('')}</div><div class="linha" style="margin-top:12px"><button data-op="editar">Salvar contato</button>${sup ? '<button class="tira" data-op="excluir">Excluir pessoa</button>' : ''}<span role="status"></span></div></details>`
      : `<details><summary>${esc(x.nome)} <span>${esc(x.data)}</span></summary><dl><dt>Celular</dt><dd>${esc(x.celular)}</dd><dt>E-mail</dt><dd>${esc(x.email)}</dd><dt>Mensagem</dt><dd>${esc(x.mensagem)}</dd></dl></details>`).join('') || '<p>Nada por aqui ainda.</p>'}</div>`;
    $('#q').oninput = (e) => { busca = e.target.value; const p = e.target.selectionStart; desenha(); $('#q').focus(); $('#q').setSelectionRange(p, p); };
  }
  function senha() {
    box.innerHTML = `<form id="ft"><h2>Trocar senha</h2><input type="text" name="usuario" value="${esc(s.usuario)}" autocomplete="username" hidden><label>Senha atual<input name="atual" type="password" required autocomplete="current-password"></label><label>Senha nova (8 caracteres ou mais)<input name="nova" type="password" required minlength="8" maxlength="50" autocomplete="new-password"></label><label>Repita a senha nova<input name="repete" type="password" required maxlength="50" autocomplete="new-password"></label><label class="linha"><input type="checkbox" id="mt" style="width:20px;min-height:20px;margin:0"> Mostrar senha</label><div class="linha"><button>Salvar senha nova</button><button type="button" class="tira" data-op="volta">Voltar</button></div><p role="status"></p></form>`;
    const f = $('#ft'), st = $('[role=status]', f);
    $('#mt').onchange = (e) => ['atual', 'nova', 'repete'].forEach((n) => { f.elements[n].type = e.target.checked ? 'text' : 'password'; });
    f.elements.atual.focus();
    f.onsubmit = async (e) => {
      e.preventDefault();
      const atual = f.elements.atual.value, nova = f.elements.nova.value;
      if (nova !== f.elements.repete.value) { st.textContent = 'As duas senhas novas estão diferentes.'; return; }
      st.textContent = 'Salvando...';
      const r = await pede('senha', { atual, nova });
      if (!r.ok) { if (st.isConnected) st.textContent = r.erro; return; }
      box.innerHTML = '<p role="status"><b>Senha trocada.</b> Use a senha nova na próxima vez que entrar.</p><button data-op="volta">Voltar ao painel</button>';
    };
  }
  box.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.aba) { aba = b.dataset.aba; desenha(); return; }
    const op = b.dataset.op; if (!op) return;
    if (op === 'sair') { pede('sair'); s = null; lembra(); entrar(); return; }
    if (op === 'atualiza') { carrega(); return; }
    if (op === 'senha') { senha(); return; }
    if (op === 'volta') { desenha(); return; }
    const d = b.closest('details'), id = d.dataset.id, st = $('[role=status]', d);
    if (op === 'excluir' && !b.dataset.certeza) { b.dataset.certeza = 1; b.textContent = 'Apagar de vez? Clique de novo'; return; }
    const dados = Object.fromEntries([...d.querySelectorAll('[data-k]')].map((i) => [i.dataset.k, i.value]));
    st.textContent = 'Salvando...'; const r = await pede(op, { id, dados });
    if (!r.ok) { st.textContent = r.erro; return; }
    if (op === 'excluir') { D.pessoas = D.pessoas.filter((x) => x.id !== id); desenha(); } else { Object.assign(D.pessoas.find((x) => x.id === id), dados); st.textContent = 'Salvo.'; }
  });
  s ? carrega() : entrar();
}
