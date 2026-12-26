/**
 * Tô Contratado — Apps Script da planilha
 * Menu EXECUTAR: só a função "executar" (as outras terminam com _).
 * doGet e doPost precisam ter esse nome para o app da web funcionar.
 *
 * Abas: LOG, MANUAL, NOMES, KEY (equipe), CURRICULOS (1 pessoa por linha), CONTATO.
 * As senhas são digitadas direto na aba KEY. Nunca escreva senha neste código: o repositório é público.
 */
const VERSAO_PLANILHA = '0006';
const TAM_TEXTO = 10, TAM_CAB = 13; // cabeçalho 3 tamanhos maior
const CAMPOS = ['nome', 'celular', 'email', 'cidade', 'vaga', 'link', 'tipo', 'estudos', 'experiencias', 'cursos', 'idiomas', 'habilidades', 'resumo', 'premios', 'nota'];
const ABAS = {
  LOG: ['Data/hora', 'Versão', 'Tipo', 'Descrição'],
  MANUAL: ['Item', 'Descrição'],
  NOMES: ['Data', 'Nome', 'Domínio', 'Situação', 'Gostei'],
  KEY: ['Usuário', 'Senha', 'Perfil', 'Celular', 'Criado em', 'Último acesso'],
  CURRICULOS: ['Data/hora', 'Nome', 'Celular', 'E-mail', 'Cidade', 'Vaga', 'Link', 'Tipo', 'Estudos', 'Experiências', 'Cursos', 'Idiomas', 'Habilidades', 'Resumo', 'Prêmios', 'Nota', 'Atualizado em', 'ID'],
  CONTATO: ['Data/hora', 'Nome', 'Celular', 'E-mail', 'Mensagem'],
};

/** Única função do menu EXECUTAR: cria as abas que faltarem e arruma o visual. */
function executar() {
  ScriptApp.requireAllScopes(ScriptApp.AuthMode.FULL); // pede as permissões que faltarem
  const ss = SpreadsheetApp.getActive();
  Object.keys(ABAS).forEach((nome) => {
    const sh = aba_(ss, nome);
    if (nome === 'KEY' && sh.getLastRow() < 2) sh.getRange(2, 1, 2, 6).setValues([['TÉCNICA', '', 'SUPREME', '', agora_(), ''], ['shino', '', 'ADMIN', '', agora_(), '']]);
    if (nome === 'KEY') { const t = LockService.getScriptLock(); t.waitLock(20000); try { fechaTodas_(sh, 2); } finally { t.releaseLock(); } }
    estilo_(sh.getRange(1, 1, Math.max(1, sh.getLastRow()), ABAS[nome].length), false);
    estilo_(sh.getRange(1, 1, 1, ABAS[nome].length), true);
  });
  limpaCurriculos_(ss);
  // roda sozinho uma vez por dia, de madrugada, para apagar os currículos vencidos
  if (!ScriptApp.getProjectTriggers().some((t) => t.getHandlerFunction() === 'executar')) ScriptApp.newTrigger('executar').timeBased().everyDays(1).atHour(4).inTimezone('America/Sao_Paulo').create();
  const em = testaEmail_();
  ss.toast(em, 'Currículo DEZ', 10);
  Logger.log(em);
}

function aba_(ss, nome) {
  let sh = ss.getSheetByName(nome);
  if (!sh) { sh = ss.insertSheet(nome); sh.getRange(1, 1, 1, ABAS[nome].length).setValues([ABAS[nome]]); sh.setFrozenRows(1); estilo_(sh.getRange(1, 1, 1, ABAS[nome].length), true); }
  return sh;
}
function estilo_(rg, cab) {
  rg.setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID)
    .setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true).setFontSize(cab ? TAM_CAB : TAM_TEXTO)
    .setFontWeight(cab ? 'bold' : 'normal').setBackground(cab ? '#1c3f94' : '#ffffff').setFontColor(cab ? '#ffffff' : '#000000');
}
function agora_() { return Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm'); }
function resposta_(o) { o.versaoPlanilha = VERSAO_PLANILHA; return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
/** Texto seguro: corta o tamanho e não deixa virar fórmula. */
function texto_(v, max) { const t = String(v == null ? '' : v).trim().slice(0, max || 3000); return /^[=+\-@]/.test(t) ? "'" + t : t; }
/** Coloca uma linha nova logo abaixo do cabeçalho (mais recente no topo). */
function noTopo_(sh, valores) {
  sh.insertRowBefore(2);
  const rg = sh.getRange(2, 1, 1, valores.length);
  estilo_(rg, false); rg.setNumberFormat('@').setValues([valores]);
}
function log_(ss, tipo, desc) { const sh = aba_(ss, 'LOG'), v = sh.getLastRow() > 1 ? sh.getRange(2, 2).getDisplayValue() : ''; noTopo_(sh, [agora_(), v, tipo, desc]); }
/** Freio contra robô: no máximo "max" pedidos do mesmo tipo por hora. */
function freio_(nome, max) { const c = CacheService.getScriptCache(), k = 'f_' + nome + '_' + Math.floor(Date.now() / 3600000), n = Number(c.get(k) || 0) + 1; c.put(k, String(n), 3700); return n > max; }

/** App da web: devolve só a versão da planilha, para o rodapé. O LOG nunca sai daqui. */
function doGet() { return resposta_({ ok: true }); }
function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return resposta_({ ok: false, erro: 'Pedido inválido.' }); }
  const f = { curriculo: curriculo_, contato: contato_, login: login_, admin: admin_ }[d && d.acao];
  if (!f) return resposta_({ ok: false, erro: 'Pedido inválido.' });
  const trava = LockService.getScriptLock();
  try { trava.waitLock(20000); } catch (err) { return resposta_({ ok: false, erro: 'Muita gente agora. Tente de novo.' }); }
  try { return resposta_(f(SpreadsheetApp.getActive(), d)); } catch (err) { console.error(err); return resposta_({ ok: false, erro: 'Não deu certo. Tente de novo.' }); } finally { trava.releaseLock(); }
}

/** Guarda o currículo: a mesma pessoa (mesmo ID) atualiza a própria linha. */
function curriculo_(ss, d) {
  const x = d.dados || {}, id = String(d.id || '');
  if (!/^[a-f0-9]{32}$/.test(id) || !String(x.nome || '').trim()) return { ok: false, erro: 'Faltou o nome.' };
  if (freio_('curriculo', 500)) return { ok: false, erro: 'Muitos envios agora. Tente mais tarde.' };
  const sh = aba_(ss, 'CURRICULOS'), v = CAMPOS.map((c) => texto_(x[c], 5000)), lin = linhaPorId_(sh, id);
  if (lin) { sh.getRange(lin, 2, 1, v.length).setNumberFormat('@').setValues([v]); sh.getRange(lin, v.length + 2).setNumberFormat('@').setValue(agora_()); } else noTopo_(sh, [agora_(), ...v, agora_(), id]);
  return { ok: true };
}
/** Apaga currículos parados há mais de 6 meses (conta da última vez que a pessoa baixou). Se a aba passar de 1 GB, o prazo cai para 2 meses. */
function limpaCurriculos_(ss) {
  const trava = LockService.getScriptLock();
  if (!trava.tryLock(20000)) return 0;
  try {
    const sh = aba_(ss, 'CURRICULOS'), n = sh.getLastRow() - 1, cols = ABAS.CURRICULOS.length;
    if (n < 1) return 0;
    // tamanho estimado: média das primeiras 200 linhas vezes o total de linhas
    const am = Math.min(200, n), bytes = Utilities.newBlob(JSON.stringify(sh.getRange(2, 1, am, cols).getDisplayValues())).getBytes().length / am * n;
    const meses = bytes > 1e9 ? 2 : 6, corte = new Date();
    corte.setMonth(corte.getMonth() - meses);
    const dia = (v) => { const m = String(v).match(/^(\d{2})\/(\d{2})\/(\d{4})/); return m ? new Date(+m[3], m[2] - 1, +m[1]) : null; };
    const c = ABAS.CURRICULOS.indexOf('Atualizado em') + 1, atu = sh.getRange(2, c, n, 1).getDisplayValues(), cri = sh.getRange(2, 1, n, 1).getDisplayValues();
    let k = 0;
    for (let i = n - 1; i >= 0; i--) { // de baixo para cima, em blocos
      const velho = (j) => { const q = dia(atu[j][0]) || dia(cri[j][0]); return !!q && q < corte; }; // sem data, não apaga
      if (!velho(i)) continue;
      let ini = i; while (ini > 0 && velho(ini - 1)) ini--;
      const q = i - ini + 1; if (sh.getMaxRows() - q < 2) sh.insertRowAfter(sh.getMaxRows());
      sh.deleteRows(ini + 2, q); k += q; i = ini;
    }
    if (k) log_(ss, 'Planilha', k + (k === 1 ? ' currículo apagado, parado' : ' currículos apagados, parados') + ' há ' + meses + ' meses');
    return k;
  } finally { trava.releaseLock(); }
}
function linhaPorId_(sh, id) {
  const n = sh.getLastRow() - 1, c = ABAS.CURRICULOS.length;
  if (n < 1) return 0;
  const i = sh.getRange(2, c, n, 1).getDisplayValues().findIndex((r) => r[0] === id);
  return i < 0 ? 0 : i + 2;
}
function contato_(ss, d) {
  const x = d.dados || {};
  if (!String(x.nome || '').trim() || !String(x.mensagem || '').trim()) return { ok: false, erro: 'Preencha nome e mensagem.' };
  if (freio_('contato', 60)) return { ok: false, erro: 'Muitas mensagens agora. Tente mais tarde.' };
  noTopo_(aba_(ss, 'CONTATO'), [agora_(), texto_(x.nome, 100), texto_(x.celular, 30), texto_(x.email, 120), texto_(x.mensagem, 2000)]);
  const L = (v, n) => String(v || '').trim().slice(0, n), nome = L(x.nome, 100), email = L(x.email, 120);
  avisaPorEmail_('Currículo DEZ: mensagem de ' + nome, email, 'Nome: ' + nome + '\nE-mail: ' + (email || 'não informou') + '\nTelefone: ' + (L(x.celular, 30) || 'não informou') + '\n\n' + L(x.mensagem, 2000) + '\n\nEstá na aba CONTATO: ' + ss.getUrl());
  return { ok: true };
}

/** Login da equipe (aba KEY). 5 erros seguidos travam o usuário por 15 minutos. */
function login_(ss, d) {
  const limpo = (t) => String(t || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const sh = aba_(ss, 'KEY'), n = sh.getLastRow() - 1, u = limpo(d.usuario), c = CacheService.getScriptCache(), k = 'erro_' + u.slice(0, 40);
  if (Number(c.get(k) || 0) >= 5) return { ok: false, erro: 'Muitos erros. Espere 15 minutos.' };
  fechaTodas_(sh, 2);
  const L = n > 0 ? sh.getRange(2, 1, n, 3).getDisplayValues() : [], i = L.findIndex((r) => r[0] && limpo(r[0]) === u);
  if (i >= 0 && !L[i][1]) return { ok: false, erro: 'Defina a senha na aba KEY da planilha.' };
  if (i < 0 || !senhaCerta_(L[i][1], d.senha) || ['ADMIN', 'SUPREME'].indexOf(L[i][2]) < 0) { c.put(k, String(Number(c.get(k) || 0) + 1), 900); return { ok: false, erro: 'Usuário ou senha errados.' }; }
  c.remove(k);
  const token = Utilities.getUuid() + Utilities.getUuid();
  c.put('t_' + token, JSON.stringify({ usuario: L[i][0], em: Date.now() }), 21600);
  sh.getRange(i + 2, 6).setNumberFormat('@').setValue(agora_());
  return { ok: true, token, usuario: L[i][0], perfil: L[i][2] };
}
/** Confere a sessão e relê o perfil na aba KEY a cada pedido. */
function sessao_(ss, token) {
  const v = CacheService.getScriptCache().get('t_' + String(token || '').slice(0, 80));
  if (!v) return null;
  const s = JSON.parse(v);
  if (Number(CacheService.getScriptCache().get('troca_' + s.usuario) || 0) > Number(s.em || 0)) return null; // a senha mudou depois desta entrada
  const sh = aba_(ss, 'KEY'), r = sh.getRange(2, 1, Math.max(1, sh.getLastRow() - 1), 3).getDisplayValues().find((l) => l[0] === s.usuario);
  return r && ['ADMIN', 'SUPREME'].indexOf(r[2]) >= 0 ? { usuario: r[0], perfil: r[2] } : null;
}
/** O próprio usuário troca a senha. Confere a atual, grava na KEY e derruba as outras entradas dele. */
function trocaSenha_(ss, d, s) {
  const atual = String(d.atual || ''), nova = String(d.nova || ''), c = CacheService.getScriptCache(), k = 'erroSenha_' + s.usuario;
  if (Number(c.get(k) || 0) >= 5) return { ok: false, erro: 'Muitos erros. Espere 15 minutos.' };
  const sh = aba_(ss, 'KEY'), L = sh.getRange(2, 1, Math.max(1, sh.getLastRow() - 1), 2).getDisplayValues(), i = L.findIndex((r) => r[0] === s.usuario);
  if (i < 0 || !senhaCerta_(L[i][1], atual)) { c.put(k, String(Number(c.get(k) || 0) + 1), 900); return { ok: false, erro: 'A senha atual está errada.' }; }
  if (nova.length < 8 || nova.length > 50) return { ok: false, erro: 'A senha nova precisa ter de 8 a 50 caracteres.' };
  if (nova !== nova.trim() || /^[=+\-@']/.test(nova)) return { ok: false, erro: "A senha não pode começar com = + - @ ' nem ter espaço no começo ou no fim." };
  if (nova === atual) return { ok: false, erro: 'A senha nova precisa ser diferente da atual.' };
  c.remove(k);
  sh.getRange(i + 2, 2).setNumberFormat('@').setValue(fecha_(nova));
  const agora = Date.now();
  c.put('troca_' + s.usuario, String(agora), 21600);
  c.put('t_' + d.token, JSON.stringify({ usuario: s.usuario, em: agora }), 21600); // quem trocou continua dentro
  log_(ss, 'Planilha', 'Senha trocada pelo próprio usuário: ' + s.usuario);
  return { ok: true };
}
function admin_(ss, d) {
  const s = sessao_(ss, d.token);
  if (!s) return { ok: false, sair: true, erro: 'Entre de novo.' };
  const sh = aba_(ss, 'CURRICULOS');
  if (d.op === 'sair') { CacheService.getScriptCache().remove('t_' + d.token); return { ok: true }; }
  if (d.op === 'senha') return trocaSenha_(ss, d, s);
  if (d.op === 'lista') {
    const le = (a) => { const n = a.getLastRow() - 1; return n > 0 ? a.getRange(2, 1, n, a === sh ? ABAS.CURRICULOS.length : 5).getDisplayValues().filter((r) => r[1]) : []; };
    return { ok: true,
      pessoas: le(sh).map((r) => { const o = { id: r[r.length - 1], atualizado: r[r.length - 2] }; CAMPOS.forEach((c, i) => { o[c] = r[i + 1]; }); return o; }),
      mensagens: le(aba_(ss, 'CONTATO')).map((r) => ({ data: r[0], nome: r[1], celular: r[2], email: r[3], mensagem: r[4] })) };
  }
  const lin = linhaPorId_(sh, String(d.id || ''));
  if (!lin) return { ok: false, erro: 'Pessoa não encontrada.' };
  if (d.op === 'editar') {
    const x = d.dados || {};
    if (!String(x.nome || '').trim()) return { ok: false, erro: 'O nome não pode ficar vazio.' };
    sh.getRange(lin, 2, 1, 4).setNumberFormat('@').setValues([['nome', 'celular', 'email', 'cidade'].map((c) => texto_(x[c], 300))]);
    return { ok: true };
  }
  if (d.op === 'excluir') {
    if (s.perfil !== 'SUPREME') return { ok: false, erro: 'Só o SUPREME pode excluir.' };
    sh.deleteRow(lin); log_(ss, 'Planilha', 'Uma pessoa foi excluída pelo painel');
    return { ok: true };
  }
  return { ok: false, erro: 'Pedido inválido.' };
}

// ================= SENHAS EMBARALHADAS =================
/* Na planilha a senha fica assim: ##sal.código##. Ninguém consegue ler, nem quem abre a planilha.
   Digitou uma senha nova na KEY? Ela é embaralhada no próximo login de qualquer pessoa ou ao rodar o menu Executar.
   A propriedade SEGREDO_SENHA (Configurações do projeto) faz parte do código: se for apagada, todas as senhas param de valer. */
function segredoSenha_() {
  const p = PropertiesService.getScriptProperties();
  let s = p.getProperty('SEGREDO_SENHA');
  if (!s) { s = Utilities.getUuid() + Utilities.getUuid(); p.setProperty('SEGREDO_SENHA', s); }
  return s;
}
function fechada_(v) { return /^##[0-9a-f]{12}\.[\w-]{43}(\.[\w-]{43})?##$/.test(String(v)); }
function base64_(b) { return Utilities.base64EncodeWebSafe(b).replace(/=+$/, ''); }
function codigoSenha_(sal, senha) { return base64_(Utilities.computeHmacSha256Signature(sal + '|' + senha, segredoSenha_(), Utilities.Charset.UTF_8)); }
function fecha_(senha) {
  const sal = Utilities.getUuid().replace(/-/g, '').slice(0, 12);
  return '##' + sal + '.' + codigoSenha_(sal, String(senha)) + '##';
}
/** Compara a senha digitada com a da planilha (embaralhada ou recém-digitada na KEY). */
function senhaCerta_(guardada, digitada) {
  guardada = String(guardada || ''); digitada = String(digitada || '');
  if (!guardada || !digitada) return false;
  if (!fechada_(guardada)) return guardada === digitada;
  const p = guardada.slice(2, -2).split('.');
  return codigoSenha_(p[0], digitada) === p[1];
}
/** Embaralha as senhas que ainda estão legíveis na coluna. Chame sempre com a trava ligada. */
function fechaTodas_(sh, col) {
  const n = sh.getLastRow() - 1;
  if (n < 1) return 0;
  const rg = sh.getRange(2, col, n, 1), v = rg.getValues();
  let k = 0;
  v.forEach(function (l) { const s = String(l[0]).trim(); if (s && !fechada_(s)) { l[0] = fecha_(s); k++; } });
  if (k) rg.setNumberFormat('@').setValues(v);
  return k;
}

// ================= ENVIO DE E-MAIL =================
/* Os e-mails para visitantes saem de curriculodez@estudaevai.com.br, pelo Resend.
   A chave fica em Configurações do projeto > Propriedades do script, com o nome RESEND_KEY. Nunca escreva a chave aqui no código.
   Sem a chave, o envio continua saindo pela conta Google dona da planilha. */
function chaveEmail_() { return String(PropertiesService.getScriptProperties().getProperty('RESEND_KEY') || '').trim(); }
function mandaEmail_(para, assunto, corpo, responder) {
  const chave = chaveEmail_();
  if (!chave) {
    if (MailApp.getRemainingDailyQuota() < 1) throw new Error('Limite diário de e-mails atingido. Tente amanhã.');
    MailApp.sendEmail(para, assunto, corpo, { name: 'Currículo DEZ' });
    return;
  }
  const r = UrlFetchApp.fetch('https://api.resend.com/emails', { method: 'post', contentType: 'application/json', headers: { Authorization: 'Bearer ' + chave }, muteHttpExceptions: true,
    payload: JSON.stringify({ from: 'Currículo DEZ <curriculodez@estudaevai.com.br>', to: [String(para)], reply_to: responder || 'contato@estudaevai.com.br', subject: assunto, text: corpo }) });
  const c = r.getResponseCode();
  if (c >= 200 && c < 300) return;
  console.error('Resend ' + c + ': ' + r.getContentText().slice(0, 300)); // aparece em Execuções
  throw new Error(c === 429 ? 'Limite de e-mails atingido. Tente mais tarde.' : 'Não foi possível enviar o e-mail agora. Tente mais tarde.');
}
/** Aviso de mensagem do site: sai do endereço do site e chega em contato@. "Responder" vai direto para a pessoa.
    Até 15 por dia pelo Resend, para sobrar limite para as senhas; depois disso, ou sem a chave, vai pela conta Google. A mensagem já está na planilha. */
function avisaPorEmail_(assunto, email, corpo) {
  assunto = String(assunto).replace(/\s+/g, ' ').slice(0, 150);
  const resp = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '')) ? String(email) : '';
  if (!resp) corpo += '\n\nA pessoa não deixou e-mail. Não use Responder: chame pelo telefone.';
  const p = PropertiesService.getScriptProperties(), hoje = Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyy-MM-dd');
  const v = String(p.getProperty('AVISOS_DIA') || '').split('|'), n = v[0] === hoje ? Number(v[1]) : 0;
  if (chaveEmail_() && n < 15) {
    try { mandaEmail_('contato@estudaevai.com.br', assunto, corpo, resp); p.setProperty('AVISOS_DIA', hoje + '|' + (n + 1)); return; } catch (e) { console.warn('aviso: ' + e.message); }
  }
  try {
    const m = { to: Session.getEffectiveUser().getEmail(), subject: assunto, body: corpo, name: 'Currículo DEZ' };
    if (resp) m.replyTo = resp;
    MailApp.sendEmail(m);
  } catch (e) { console.warn('aviso: ' + e.message); }
}
/** No Executar: manda um e-mail de teste para o dono da planilha, só uma vez para cada chave. */
function testaEmail_() {
  const p = PropertiesService.getScriptProperties(), chave = chaveEmail_();
  if (!chave) return 'E-mail: falta a propriedade RESEND_KEY.';
  if (p.getProperty('RESEND_TESTE') === chave.slice(-4)) return 'E-mail: OK.';
  try {
    const eu = Session.getEffectiveUser().getEmail();
    mandaEmail_(eu, 'Currículo DEZ: teste de e-mail', 'Funcionou! Os e-mails do Currículo DEZ agora saem de curriculodez@estudaevai.com.br.');
    p.setProperty('RESEND_TESTE', chave.slice(-4));
    return 'E-mail: teste enviado para ' + eu + '.';
  } catch (e) { return 'E-mail: ERRO. ' + e.message + ' Confira a RESEND_KEY.'; }
}
