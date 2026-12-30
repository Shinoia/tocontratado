/* Currículo DEZ — formulário em passos, montagem, checagem e Word. O PDF está em pdf.js. */
'use strict';
const CHAVE = 'tocontratado_rascunho';
const VAZIO = () => ({ modo: 'emprego', nome: '', objetivo: '', cidade: '', tel: '', email: '', link: '', resumo: '', form: [{}], exp: [{}], cursos: [], idiomas: [], hab: '', extra: '', vaga: '' });
let S = VAZIO();
try { S = Object.assign(S, JSON.parse(localStorage.getItem(CHAVE) || '{}')); } catch (e) { /* sem armazenamento */ }

const GRAUS = ['Ensino fundamental', 'Ensino médio', 'Curso técnico', 'Tecnólogo', 'Graduação', 'Licenciatura', 'Bacharelado', 'Especialização', 'MBA', 'Mestrado', 'Doutorado'];
const TIPOS = ['Emprego', 'Estágio', 'Jovem aprendiz', 'Trabalho por conta própria', 'Monitoria', 'Iniciação científica', 'Projeto de extensão', 'Projeto da escola ou faculdade', 'Trabalho voluntário'];
const PROF = TIPOS.slice(0, 4);
const VERBOS = ['Atendi', 'Organizei', 'Vendi', 'Criei', 'Ensinei', 'Pesquisei', 'Apresentei', 'Coordenei', 'Reduzi', 'Aumentei'];
const LISTAS = {
  form: { novo: 'Adicionar formação', campos: [['grau', 'Nível', 'sel', GRAUS], ['curso', 'Curso', 'txt', 'Ex.: Administração (deixe vazio no ensino médio)'], ['local', 'Escola ou faculdade', 'txt', ''], ['ini', 'Começo', 'mes'], ['fim', 'Fim ou previsão', 'mes'], ['sit', 'Situação', 'sel', ['Concluído', 'Em andamento', 'Trancado']], ['det', 'Destaques', 'area', 'Um por linha. Ex.: bolsa por mérito, tema do TCC, média 9,2']] },
  exp: { novo: 'Adicionar experiência', campos: [['tipo', 'Tipo', 'sel', TIPOS], ['cargo', 'O que você era', 'txt', 'Ex.: Monitor de Matemática'], ['local', 'Empresa, escola ou projeto', 'txt', ''], ['ini', 'Começo', 'mes'], ['fim', 'Fim', 'mes', 'Vazio = até hoje'], ['det', 'O que você fez', 'area', 'Um por linha: ação + o que fez + resultado. Ex.: Atendi 40 clientes por dia no caixa', 1]] },
  cursos: { novo: 'Adicionar curso', campos: [['nome', 'Curso ou certificado', 'txt', ''], ['local', 'Onde fez', 'txt', ''], ['ano', 'Ano', 'ano'], ['horas', 'Carga horária', 'txt', 'Ex.: 40h']] },
  idiomas: { novo: 'Adicionar idioma', campos: [['nome', 'Idioma', 'txt', ''], ['nivel', 'Nível', 'sel', ['Básico', 'Intermediário', 'Avançado', 'Fluente', 'Nativo']]] },
};

// ---------- formulário ----------
let uid = 0;
function campo([k, rot, tipo, ex, verbos], v, attr) {
  const id = 'c' + (++uid), at = `id="${id}" ${attr} data-k="${k}"`;
  if (tipo === 'sel') return `<label>${rot}<select ${at}><option value="">Escolha</option>${ex.map((o) => `<option${o === v ? ' selected' : ''}>${o}</option>`).join('')}</select></label>`;
  const aj = ex ? `<small>${esc(ex)}</small>` : '';
  if (tipo === 'area') return `<div class="cheio"><label>${rot}<textarea ${at}>${esc(v)}</textarea>${aj}</label>${verbos ? `<div class="linha verbos" style="margin-top:8px" aria-label="Começar linha com">${VERBOS.map((x) => `<button type="button" class="leve" data-verbo="${x}" data-alvo="${id}">${x}</button>`).join('')}</div>` : ''}</div>`;
  if (tipo === 'mes') return `<label>${rot}<input ${at} value="${esc(v)}" inputmode="numeric" maxlength="7" placeholder="mm/aaaa" data-mes>${aj}</label>`;
  if (tipo === 'ano') return `<label>${rot}<input ${at} value="${esc(v)}" inputmode="numeric" maxlength="4" placeholder="aaaa"></label>`;
  return `<label>${rot}<input ${at} value="${esc(v)}">${aj}</label>`;
}
function lista(n) {
  const L = LISTAS[n];
  return S[n].map((it, i) => `<div class="item"><div class="grade">${L.campos.map((c) => campo(c, it[c[0]] || '', `data-l="${n}" data-i="${i}"`)).join('')}</div><div><button type="button" class="tira" data-tira="${n}" data-i="${i}">Remover este</button></div></div>`).join('')
    + `<div><button type="button" class="leve" data-mais="${n}">${L.novo}</button></div>`;
}
const simples = (k, rot, ex, extra = '', cls = '') => `<label class="${cls}">${rot}<input data-s="${k}" value="${esc(S[k])}" ${extra}>${ex ? `<small>${ex}</small>` : ''}</label>`;
const area = (k, rot, ex) => `<label>${rot}<textarea data-s="${k}">${esc(S[k])}</textarea><small>${ex}</small></label>`;
const PASSOS = ['Seus dados', 'Estudos', 'Experiências', 'Cursos e habilidades', 'Revisar'];
const modos = () => `<fieldset><legend>Para que é o currículo?</legend>
  <label class="op"><input type="radio" name="modo" value="emprego"${S.modo === 'emprego' ? ' checked' : ''}><span>Emprego, estágio ou jovem aprendiz<small>Uma página, direto ao ponto.</small></span></label>
  <label class="op"><input type="radio" name="modo" value="academico"${S.modo === 'academico' ? ' checked' : ''}><span>Bolsa, mestrado ou área acadêmica<small>Estudos e pesquisa primeiro, pode passar de uma página.</small></span></label></fieldset>`;
function desenhaForm() {
  const corpo = [
    modos() + `<div class="grade">${simples('nome', 'Nome completo', '', 'autocomplete="name"', 'cheio')}${simples('objetivo', 'Vaga ou área que você quer', 'Ex.: Auxiliar administrativo', '', 'cheio')}${simples('tel', 'Celular com DDD', '', 'inputmode="tel" autocomplete="tel"')}${simples('email', 'E-mail', '', 'type="email" autocomplete="email"')}${simples('cidade', 'Cidade e estado', 'Ex.: Santos, SP. Não precisa do endereço.')}${simples('link', 'LinkedIn, Lattes ou site', 'Se tiver')}</div>`,
    `<p>Comece pelo estudo mais recente. Pode ser o que você ainda está fazendo.</p><div id="l-form">${lista('form')}</div>`,
    `<p>Nunca trabalhou? Vale monitoria, projeto da escola, voluntariado e ajuda no negócio da família.</p><div id="l-exp">${lista('exp')}</div>`,
    area('hab', 'Habilidades', 'Separe por vírgula. Ex.: Excel, atendimento, Canva, inglês técnico') + `<h3>Cursos e certificados</h3><div id="l-cursos">${lista('cursos')}</div><h3>Idiomas</h3><div id="l-idiomas">${lista('idiomas')}</div>`,
    area('resumo', 'Resumo', 'Vazio = o site escreve um para você com o que já foi preenchido. Veja também os <a href="profissoes.html">exemplos por profissão</a>.') + '<div><button type="button" class="leve" id="puxa">Trazer o resumo automático para eu editar</button></div>' + area('extra', 'Prêmios e publicações', 'Um por linha, se tiver.') + area('vaga', 'Cole aqui o anúncio da vaga (opcional)', 'O site mostra quais palavras do anúncio já estão no seu currículo.') + '<div id="compara" aria-live="polite"></div>',
  ];
  $('#form').innerHTML = `<ol class="trilha">${PASSOS.map((t, i) => `<li><button type="button" data-ir="${i}" aria-label="Passo ${i + 1}: ${t}"></button></li>`).join('')}</ol>
  <h2 id="titulo-passo" tabindex="-1"></h2>` + corpo.map((c, i) => `<div class="passo" id="passo-${i}" hidden>${c}</div>`).join('')
  + `<div class="linha navega"><button type="button" class="leve" id="volta">Voltar</button><button type="button" id="segue"></button></div>
  <div class="linha rodape-form"><button type="button" class="tira" id="exemplo">Ver um exemplo</button><button type="button" class="tira" id="apaga">Apagar tudo deste aparelho</button></div>`;
  vai(S.p || 0, false);
}
function vai(n, foca = true) {
  S.p = Math.max(0, Math.min(PASSOS.length - 1, n));
  PASSOS.forEach((_, i) => { $('#passo-' + i).hidden = i !== S.p; const b = $(`[data-ir="${i}"]`); b.className = i < S.p ? 'feito' : ''; if (i === S.p) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
  $('#titulo-passo').innerHTML = `<small>Passo ${S.p + 1} de ${PASSOS.length}</small>${PASSOS[S.p]}`;
  $('#volta').hidden = S.p === 0; $('#segue').textContent = S.p === PASSOS.length - 1 ? 'Ver meu currículo' : 'Próximo';
  if (foca) { atualiza(); $('#titulo-passo').focus({ preventScroll: true }); $('#form').scrollIntoView({ block: 'start' }); }
}

// ---------- montagem ----------
const linhas = (t) => String(t || '').split('\n').map((x) => x.trim()).filter(Boolean);
const maius = (t) => t.charAt(0).toUpperCase() + t.slice(1);
// limpa a frase: tira marcador, "eu", "fui responsável por" e ponto final
const limpa = (t) => maius(t.replace(/^[-•*–\s]+/, '').replace(/^eu\s+/i, '').replace(/^(fui |era |sou )?respons[aá]vel (por|pela|pelo|pelas|pelos)\s+/i, '').replace(/\s+/g, ' ').replace(/[.;,\s]+$/, ''));
// ---------- palavras vazias (clichês e termos que só ocupam espaço) ----------
// [padrão sem acento, o que fazer]. Se a palavra estiver no anúncio da vaga, ela é liberada.
const VAZIAS = [
  ['pro-?ativ(?:[oa]s?|idade)', 'conte algo que você fez sem ninguém pedir'],
  ['dinamic(?:o|a(?! de))|dinamismo', 'diga quais tarefas você dava conta'],
  ['esforcad[oa]|dedicad[oa]|batalhador[a]?|trabalhador[a]?', 'mostre um resultado do seu esforço'],
  ['auto-?motivad[oa]|motivad[oa]|apaixonad[oa](?: por desafios?)?', 'conte o que você já fez nessa área'],
  ['focad[oa](?: em resultados?)?|foco em resultados?|orientad[oa] (?:a|para) resultados?|movid[oa] (?:a|por) (?:resultados?|desafios?)', 'escreva o resultado, com número'],
  ['perfeccionista|detalhista', 'cite um trabalho que exigia cuidado'],
  ['(?:pens\\w+ )?fora da caixa|inovador[a]?', 'conte a ideia que você teve e o que mudou'],
  ['comunicativ[oa]|(?:boa|excelente|otima) comunicacao', 'diga com quem você falava: clientes, turma, público'],
  ['trabalh\\w+ (?:bem )?em equipe|espirito de equipe', 'diga com quantas pessoas trabalhou e no quê'],
  ['aprend\\w+ rapido|(?:facilidade|facil) (?:de|em|para) aprend\\w+|rapido aprendizado', 'cite algo que você aprendeu e já usa'],
  ['multi-?tarefas?|sinergia|lider nat[oa]|pensador[a]? estrategic[oa]', 'troque por um exemplo real'],
  ['desempregad[oa]', 'tire: as datas já mostram isso'],
  ['pretensao salarial|salario pretendido', 'tire: só informe se a vaga pedir'],
  ['referencias (?:a pedido|disponiveis)', 'tire: a empresa pede se precisar'],
].map(([p, d]) => [new RegExp('\\b(?:' + p + ')\\b', 'g'), d]);
const SOBRA = new Set('sou eu pessoa profissional muito muita bem bastante e com um uma sempre tenho ser perfil de a o'.split(' '));
const plano = (t) => String(t).toLowerCase().replace(/[\u00c0-\u017f]/g, (c) => c.normalize('NFD')[0]); // mesmo tamanho do original
function acha(t) { const v = plano(S.vaga), p = plano(t), out = []; for (const [re, d] of VAZIAS) if (v.search(re) < 0) for (const m of p.matchAll(re)) out.push({ p: String(t).substr(m.index, m[0].length), d }); return out; }
function soVazia(t) { // a frase inteira é clichê?
  if (!acha(t).length) return false;
  const v = plano(S.vaga); let p = plano(t); for (const [re] of VAZIAS) if (v.search(re) < 0) p = p.replace(re, ' ');
  return (p.match(/[a-z0-9]+/g) || []).every((w) => SOBRA.has(w));
}
const partes = (t) => String(t).split(/(?<=[.;!?])\s+|\n+/).map((x) => x.trim()).filter(Boolean);
const frases = (t) => linhas(t).map(limpa).filter((x) => x && !soVazia(x));
const itensHab = () => String(S.hab).split(/[,;\n]/).map((x) => x.trim()).filter(Boolean);
const chaveMes = (m) => { const r = /^(\d{2})\/(\d{4})$/.exec(m || ''); return r ? +r[2] * 100 + +r[1] : 0; };
const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const mes = (m) => { const r = /^(\d{2})\/(\d{4})$/.exec(m || ''); return r ? `${MES[r[1] - 1] || r[1]} ${r[2]}` : (m || ''); };
const habs = () => [...new Set(itensHab().filter((x) => !soVazia(x)).map(maius))];
const cheio = (o, ks) => ks.some((k) => (o[k] || '').trim());
const nomeForm = (f) => !f.curso ? (f.grau || 'Formação') : f.grau ? `${f.grau} em ${f.curso}` : f.curso;
const recentes = (arr, atual) => [...arr].sort((a, b) => ((atual(b) ? 1e7 : chaveMes(b.fim)) - (atual(a) ? 1e7 : chaveMes(a.fim))) || chaveMes(b.ini) - chaveMes(a.ini));
const formacoes = () => recentes(S.form.filter((f) => cheio(f, ['grau', 'curso', 'local'])), (f) => f.sit === 'Em andamento');
const experiencias = () => recentes(S.exp.filter((f) => cheio(f, ['cargo', 'local', 'det'])), (f) => !f.fim);
const junta = (a) => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1];
function resumoAuto() {
  const f = formacoes()[0], ex = experiencias(), h = itensHab().filter((x) => !soVazia(x)).slice(0, 4), p = [];
  if (f) p.push(`${nomeForm(f)}${f.sit === 'Em andamento' ? ' em andamento' : ''}${f.local ? ` (${f.local})` : ''}.`);
  const cs = [...new Set(ex.map((e) => e.cargo).filter(Boolean))].slice(0, 2);
  if (cs.length) p.push(`Experiência como ${junta(cs.map((c) => c.charAt(0).toLowerCase() + c.slice(1)))}.`);
  if (h.length) p.push(`Conhecimento em ${junta(h)}.`);
  return p.length > 1 ? p.join(' ') : '';
}
function secoes() {
  const acad = S.modo === 'academico', out = [];
  const res = partes(S.resumo).filter((x) => !soVazia(x)).join(' ') || resumoAuto();
  const F = formacoes().map((f) => ({ a: nomeForm(f), d: [mes(f.ini), f.sit === 'Em andamento' ? (f.fim ? `previsão ${mes(f.fim)}` : 'em andamento') : mes(f.fim)].filter(Boolean).join(' – '), s: [f.local, f.sit === 'Trancado' ? 'Trancado' : ''].filter(Boolean).join(' · '), b: frases(f.det) }));
  const E = experiencias(), it = (e) => ({ a: e.cargo || e.tipo || e.local, d: e.ini ? `${mes(e.ini)} – ${e.fim ? mes(e.fim) : 'atual'}` : mes(e.fim), s: [e.cargo || e.tipo ? e.local : '', e.cargo && e.tipo && e.tipo !== 'Emprego' ? e.tipo : ''].filter(Boolean).join(' · '), b: frases(e.det) });
  const ehProf = (e) => !e.tipo || PROF.includes(e.tipo);
  const P = E.filter(ehProf).map(it), A = E.filter((e) => !ehProf(e)).map(it);
  const add = (t, x) => { if (x.p ? x.p : (x.itens || []).length) out.push({ t, ...x }); };
  add('Resumo', { p: res });
  const sF = () => add('Formação acadêmica', { itens: F }), sP = () => add('Experiência profissional', { itens: P }), sA = () => add('Experiência acadêmica e projetos', { itens: A }), sX = () => add('Prêmios e publicações', { itens: frases(S.extra).length ? [{ b: frases(S.extra) }] : [] });
  // quem já tem 2 empregos mostra o trabalho antes; estudante mostra os estudos antes
  if (acad) { sF(); sA(); sX(); sP(); } else if (P.length >= 2) { sP(); sF(); sA(); } else { sF(); sP(); sA(); }
  const C = S.cursos.filter((c) => cheio(c, ['nome'])).sort((a, b) => (+b.ano || 0) - (+a.ano || 0)).map((c) => [c.nome, c.local, c.horas, c.ano].filter(Boolean).join(', '));
  add('Cursos e certificados', { itens: C.length ? [{ b: C }] : [] });
  add('Habilidades', { p: habs().join(', ') });
  add('Idiomas', { p: S.idiomas.filter((i) => cheio(i, ['nome'])).map((i) => i.nome + (i.nivel ? ` (${i.nivel.toLowerCase()})` : '')).join(', ') });
  if (!acad) sX();
  return out;
}
const contato = () => [S.cidade, S.tel, S.email, S.link.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')].map((x) => x.trim()).filter(Boolean);

function htmlFolha(sec) {
  return `<table class="curr" role="presentation"><thead><tr><td class="esp"></td></tr></thead><tbody><tr><td><div class="corpo"><h2>${esc(S.nome.trim() || 'Seu nome')}</h2>${S.objetivo.trim() ? `<p class="obj">${esc(S.objetivo.trim())}</p>` : ''}<p class="cont">${contato().map(esc).join(' | ')}</p>`
    + sec.map((s) => `<h3>${esc(s.t.toUpperCase())}</h3>` + (s.p ? `<p>${esc(s.p)}</p>` : s.itens.map((i) => `<div class="it">${i.a ? `<div class="cab"><b>${esc(i.a)}</b><span>${esc(i.d)}</span></div>` : ''}${i.s ? `<div>${esc(i.s)}</div>` : ''}${i.b.length ? `<ul>${i.b.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}</div>`).join(''))).join('')
    + '</div></td></tr></tbody><tfoot><tr><td class="esp"></td></tr></tfoot></table>';
}

// ---------- checagem ----------
const semAcento = (t) => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const ACAO = /(ei|i|eu|ou|iu|ando|endo|indo|ar|er|ir|cao|sao|mento|agem|oes)$/;
const ACAO2 = ['apoio', 'suporte', 'controle', 'monitoria', 'venda', 'vendas', 'fiz', 'fui', 'limpeza', 'entrega', 'pesquisa', 'leitura', 'analise', 'estudo', 'aulas'];
const STOP = new Set('para com como mais pela pelo pelas pelos dos das nos nas uma umas uns que sera seja ser ter tem estar esta este essa esse sao somos nossa nosso voce sua seu suas seus vaga vagas empresa trabalho trabalhar area areas buscamos procuramos profissional profissionais candidato candidatos requisitos beneficios salario local horario segunda sexta sabado experiencia conhecimento conhecimentos desejavel necessario atividades responsabilidades vale transporte refeicao alimentacao plano saude odontologico contratacao regime sobre entre todos todas toda todo cada onde quando ainda tambem muito boa bom ate por sem outros outras demais oferecemos envie curriculo interessados anos ano dias dia mes horas hora completo presencial'.split(' '));
function textoFolha(sec) { return [S.nome, S.objetivo, ...sec.flatMap((s) => [s.t, s.p || '', ...(s.itens || []).flatMap((i) => [i.a, i.s, ...i.b])])].join(' '); }
function palavrasVaga(sec) {
  const cont = new Map();
  (semAcento(S.vaga).match(/[a-z][a-z+#]{3,}/g) || []).forEach((p) => { if (!STOP.has(p)) { const r = p.slice(0, 6), o = cont.get(r) || { p, n: 0 }; o.n++; cont.set(r, o); } });
  const curr = (semAcento(textoFolha(sec)).match(/[a-z][a-z+#]{3,}/g) || []).map((p) => p.slice(0, 6)), tem = new Set(curr);
  const orig = {}; (S.vaga.match(/[\p{L}+#]{4,}/gu) || []).forEach((p) => { orig[semAcento(p)] ??= p.toLowerCase(); });
  return [...cont].sort((a, b) => b[1].n - a[1].n).slice(0, 16).map(([r, o]) => ({ p: orig[o.p] || o.p, tem: tem.has(r) }));
}
function vazias(sec) { // tiradas sozinhas x as que a pessoa precisa trocar
  const det = [...S.exp, ...S.form].flatMap((e) => linhas(e.det)), todas = [...itensHab(), ...partes(S.resumo), ...det, ...linhas(S.extra)];
  const troca = new Map(); acha(sec.flatMap((s) => [s.p || '', ...(s.itens || []).flatMap((i) => i.b)]).join(' \n ')).forEach((x) => troca.set(plano(x.p), x));
  return { tirou: [...new Set(todas.filter(soVazia))], troca: [...troca.values()] };
}
function checar(sec, paginas) {
  const b = experiencias().flatMap((e) => frases(e.det)), tudo = [S.nome, S.objetivo, S.resumo, S.extra, S.hab, ...contato(), ...b, ...S.form.map((f) => f.det || '')].join(' ');
  const verbo = b.filter((x) => { const w = semAcento(x.split(' ')[0]); return ACAO.test(w) || ACAO2.includes(w); }).length;
  const mail = S.email.trim(), pv = S.vaga.trim() ? palavrasVaga(sec) : [];
  const r = [
    [8, S.nome.trim().includes(' '), 'Nome completo', 'Coloque nome e sobrenome.'],
    [10, S.tel.replace(/\D/g, '').length >= 10 && /^\S+@\S+\.\S+$/.test(mail), 'Celular com DDD e e-mail', 'Preencha celular com DDD e um e-mail válido.'],
    [5, !!mail && !/\d{5,}|gat[ao]|lind[ao]|delicia|princes|louc[ao]|zoeira/i.test(mail), 'E-mail com cara profissional', 'Use um e-mail simples, com seu nome.'],
    [10, !!S.objetivo.trim(), 'Vaga ou área definida', 'Diga qual vaga ou área você quer.'],
    [12, formacoes().some((f) => f.local && (f.fim || f.sit === 'Em andamento')), 'Estudos com escola e data', 'Preencha escola e data nos estudos.'],
    [12, b.length >= 2, 'Experiências explicadas', 'Conte ao menos 2 coisas que você fez. Vale projeto escolar e voluntariado.'],
    [10, b.length > 0 && verbo / b.length >= 0.7, 'Frases começam com ação', 'Comece cada frase com uma ação: atendi, organizei, criei.'],
    [13, b.some((x) => /\d/.test(x)), 'Tem números que provam resultado', 'Ponha pelo menos um número: quantas pessoas, quanto tempo, quanto melhorou.'],
    [8, habs().length >= 4, 'Quatro habilidades ou mais', 'Liste pelo menos 4 habilidades que você tem mesmo.'],
    [7, !/\b(cpf|rg|estado civil|solteir[oa]|casad[oa]|religi[aã]o)\b|\d{3}\.\d{3}\.\d{3}-\d{2}/i.test(tudo) && !!S.nome.trim(), 'Sem CPF, RG ou dados pessoais demais', S.nome.trim() ? 'Tire CPF, RG e estado civil: não ajudam e expõem você.' : 'Preencha seus dados sem CPF nem RG.'],
    [5, S.modo === 'academico' ? paginas <= 4 && sec.length > 1 : paginas === 1 && sec.length > 1, S.modo === 'academico' ? 'Tamanho bom' : 'Cabe em uma página', sec.length > 1 ? 'Passou do tamanho: corte o mais antigo.' : 'Preencha mais seções.'],
  ];
  const falta = /\[(ANOS|EMPRESA|CIDADE)\]/.test(tudo);
  if (falta) r.push([20, false, '', 'Complete ou apague o que está entre colchetes no resumo: [ANOS], [EMPRESA], [CIDADE].']);
  const vz = vazias(sec);
  r.push([8, sec.length > 0 && !vz.troca.length, 'Sem palavras vazias', sec.length ? 'Troque as palavras vazias listadas acima.' : 'Preencha para o site procurar palavras vazias.']);
  if (pv.length) r.push([10, pv.filter((x) => x.tem).length / pv.length >= 0.4, 'Fala a língua da vaga', 'Use as palavras do anúncio que forem verdade para você.']);
  const tot = r.reduce((s, x) => s + x[0], 0);
  return { nota: Math.round(100 * r.filter((x) => x[1]).reduce((s, x) => s + x[0], 0) / tot), r, pv, vz };
}

// ---------- desenha ----------
const MM = 96 / 25.4;
let escala = 1;
function ajusta() {
  const m = $('#moldura'), f = $('#folha');
  if (!m.clientWidth) return;
  escala = m.clientWidth / (210 * MM); f.style.transform = `scale(${escala})`; m.style.height = f.offsetHeight * escala + 'px';
}
const doc = () => ({ nome: S.nome.trim() || 'Seu nome', obj: S.objetivo.trim(), contato: contato().join(' | '), sec });
let sec = [], ult = {}, notaAtual = null;
function atualiza() {
  sec = secoes(); const html = htmlFolha(sec), m = PDF.ajuste(doc(), S.modo !== 'academico'), f = $('#folha');
  f.style.setProperty('--pt', m.pt + 'pt'); f.innerHTML = html; ult = { ...m };
  const algo = sec.length > 0 || S.nome.trim();
  document.body.classList.toggle('tem-folha', !!algo); $('#vazio').hidden = !!algo;
  const c = checar(sec, m.paginas);
  // a nota só aparece quando já existe o que avaliar
  const pronto = sec.some((x) => x.t === 'Formação acadêmica') && (S.p === PASSOS.length - 1 || sec.some((x) => x.t.startsWith('Exp')));
  $('#avalia').hidden = !pronto; $('#espera').hidden = pronto;
  $('#nota').textContent = `Checagem: ${c.nota} de 100`; $('#medidor').value = c.nota; notaAtual = pronto ? c.nota : null;
  $('#carimbo').hidden = !pronto || c.nota < 90;
  $('#checa').innerHTML = [...c.r].sort((a, b) => a[1] - b[1]).map((x) => `<li class="${x[1] ? 's' : 'n'}"><span>${x[1] ? x[2] : x[3]}</span></li>`).join('');
  $('#vazias').innerHTML = (c.vz.tirou.length ? `<p><b>Tiramos do currículo:</b> ${c.vz.tirou.map(esc).join('; ')}<small>São palavras que todo mundo usa e não provam nada. Se a vaga pedir uma delas, cole o anúncio em “Comparar com a vaga” e ela volta.</small></p>` : '') + (c.vz.troca.length ? `<p><b>Troque estas palavras:</b></p><ul>${c.vz.troca.map((x) => `<li><b>${esc(x.p)}</b>: ${x.d}</li>`).join('')}</ul>` : '');
  $('#compara').innerHTML = c.pv.length ? `<b>Palavras do anúncio</b><ul class="palavras">${c.pv.map((x) => `<li class="${x.tem ? 'tem' : 'falta'}">${x.tem ? '✓' : '+'} ${esc(x.p)}</li>`).join('')}</ul><small>✓ já está no currículo. + falta: só acrescente se for verdade.</small>` : '';
  if (!document.body.classList.contains('ver')) $('#alterna').textContent = 'Ver currículo' + (pronto ? ` (${c.nota}/100)` : '');
  ajusta();
  grava();
}
function grava() { try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch (e) { /* sem armazenamento */ } }
let t; const logo = () => { clearTimeout(t); t = setTimeout(atualiza, 200); };

// ---------- Word (.docx de verdade, sem biblioteca) ----------
const CRC = (() => { const T = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; }); return (u) => { let c = ~0; for (const b of u) c = T[(c ^ b) & 255] ^ (c >>> 8); return ~c >>> 0; }; })();
function zip(arqs) {
  const enc = new TextEncoder(), partes = [], dir = []; let pos = 0, tamDir = 0;
  for (const [nome, txt] of arqs) {
    const n = enc.encode(nome), d = enc.encode(txt), h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46)), crc = CRC(d);
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(12, 0x21, true); h.setUint32(14, crc, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, n.length, true);
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x800, true); c.setUint16(14, 0x21, true); c.setUint32(16, crc, true); c.setUint32(20, d.length, true); c.setUint32(24, d.length, true); c.setUint16(28, n.length, true); c.setUint32(42, pos, true);
    partes.push(h.buffer, n, d); dir.push(c.buffer, n); pos += 30 + n.length + d.length; tamDir += 46 + n.length;
  }
  const f = new DataView(new ArrayBuffer(22)); f.setUint32(0, 0x06054b50, true); f.setUint16(8, arqs.length, true); f.setUint16(10, arqs.length, true); f.setUint32(12, tamDir, true); f.setUint32(16, pos, true);
  return new Blob([...partes, ...dir, f.buffer], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}
function docx() {
  const x = (s) => esc(String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')), meio = Math.round((ult.pt || 11) * 2);
  const run = (s, neg, tam) => `<w:r><w:rPr>${neg ? '<w:b/>' : ''}${tam ? `<w:sz w:val="${tam}"/>` : ''}</w:rPr><w:t xml:space="preserve">${x(s)}</w:t></w:r>`;
  const p = (c, pr = '') => `<w:p><w:pPr>${pr}</w:pPr>${c}</w:p>`;
  let b = p(run(S.nome.trim() || 'Seu nome', 1, Math.round(meio * 1.75)), '<w:spacing w:after="20"/>');
  if (S.objetivo.trim()) b += p(run(S.objetivo.trim(), 1), '<w:spacing w:after="40"/>');
  b += p(run(contato().join(' | ')), '<w:spacing w:after="40"/>');
  for (const s of sec) {
    b += p(run(s.t.toUpperCase()), '<w:pStyle w:val="Heading1"/>');
    if (s.p) b += p(run(s.p), '<w:spacing w:after="40"/>');
    for (const i of s.itens || []) {
      if (i.a) b += p(run(i.a, 1) + (i.d ? '<w:r><w:tab/></w:r>' + run(i.d) : ''), '<w:keepNext/><w:tabs><w:tab w:val="right" w:pos="9978"/></w:tabs>');
      if (i.s) b += p(run(i.s));
      i.b.forEach((q) => { b += p(run(q), '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>'); });
      b += p('', '<w:spacing w:after="0" w:line="100" w:lineRule="exact"/>');
    }
  }
  const N = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"', H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', M = 'application/vnd.openxmlformats-officedocument.wordprocessingml.';
  return zip([
    ['[Content_Types].xml', `${H}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${M}document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${M}styles+xml"/><Override PartName="/word/numbering.xml" ContentType="${M}numbering+xml"/></Types>`],
    ['_rels/.rels', `${H}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="${R}/officeDocument" Target="word/document.xml"/></Relationships>`],
    ['word/_rels/document.xml.rels', `${H}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="${R}/styles" Target="styles.xml"/><Relationship Id="r2" Type="${R}/numbering" Target="numbering.xml"/></Relationships>`],
    ['word/styles.xml', `${H}<w:styles ${N}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:sz w:val="${meio}"/><w:lang w:val="pt-BR"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="000000"/></w:pBdr><w:spacing w:before="200" w:after="80"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/></w:rPr></w:style></w:styles>`],
    ['word/numbering.xml', `${H}<w:numbering ${N}><w:abstractNum w:abstractNumId="0"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="284" w:hanging="227"/></w:pPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>`],
    ['word/document.xml', `${H}<w:document ${N}><w:body>${b}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="794" w:right="964" w:bottom="794" w:left="964" w:header="400" w:footer="400" w:gutter="0"/></w:sectPr></w:body></w:document>`],
  ]);
}
const arquivo = () => 'Curriculo ' + (S.nome.trim().replace(/[^\p{L}\d ]/gu, '') || 'Meu');

// ---------- eventos ----------
desenhaForm();
const F = $('#form');
F.addEventListener('submit', (e) => e.preventDefault());
F.addEventListener('input', (e) => {
  const c = e.target;
  if ('mes' in c.dataset && e.inputType !== 'deleteContentBackward') { const d = c.value.replace(/\D/g, '').slice(0, 6); c.value = d.length >= 2 ? d.slice(0, 2) + '/' + d.slice(2) : d; }
  if (c.name === 'modo') S.modo = c.value;
  else if (c.dataset.s) { S[c.dataset.s] = c.value; if (c.dataset.s === 'nome') delete S.ex; }
  else if (c.dataset.l) S[c.dataset.l][c.dataset.i][c.dataset.k] = c.value;
  logo();
});
const refaz = (n) => { $('#l-' + n).innerHTML = lista(n); logo(); };
F.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.ir) vai(+b.dataset.ir);
  else if (b.id === 'segue') { if (S.p < PASSOS.length - 1) vai(S.p + 1); else if (innerWidth < 1000) mostra(true); else $('#lado').scrollIntoView({ behavior: 'smooth' }); }
  else if (b.id === 'volta') vai(S.p - 1);
  else if (b.dataset.mais) { const n = b.dataset.mais; S[n].push({}); refaz(n); $(`#l-${n} .item:nth-last-child(2) :is(input,select)`).focus(); }
  else if (b.dataset.tira) { S[b.dataset.tira].splice(+b.dataset.i, 1); refaz(b.dataset.tira); $(`#l-${b.dataset.tira} [data-mais]`).focus(); }
  else if (b.dataset.verbo) { const a = document.getElementById(b.dataset.alvo); a.value = a.value.replace(/\s*$/, '') + (a.value.trim() ? '\n' : '') + b.dataset.verbo + ' '; a.focus(); a.dispatchEvent(new Event('input', { bubbles: true })); }
  else if (b.id === 'puxa') { const r = resumoAuto(); if (r) { S.resumo = r; const a = $('[data-s=resumo]'); a.value = r; a.focus(); logo(); } else { b.textContent = 'Preencha estudos e experiências antes'; } }
  else if (b.id === 'exemplo' || b.id === 'apaga') {
    const usado = S.nome.trim() || sec.length;
    if (usado && !confirm(b.id === 'apaga' ? 'Apagar tudo que você digitou?' : 'O exemplo troca o que você digitou. Continuar?')) return;
    S = b.id === 'apaga' ? VAZIO() : { ...EXEMPLO(), ex: 1 }; desenhaForm(); atualiza();
    if (b.id === 'exemplo') mostra(true);
  }
});
function mostra(v) { document.body.classList.toggle('ver', v); $('#alterna').textContent = 'Voltar e editar'; if (innerWidth < 1000) scrollTo(0, 0); atualiza(); }
$('#alterna').onclick = () => mostra(!document.body.classList.contains('ver'));
const vazioAviso = () => { if (document.body.classList.contains('tem-folha')) return false; $('#aviso').textContent = 'Preencha seus dados primeiro.'; return true; };
// Guarda na planilha (uma linha por pessoa) quando a pessoa baixa. O exemplo não é guardado.
const junto = (a) => a.filter(Boolean).join(', ');
function guarda() {
  if (!API_URL || S.ex || !S.nome.trim()) return;
  const quem = [S.tel, S.email].map((x) => x.trim().toLowerCase());
  if (!S.id || (S.quem && quem[0] !== S.quem[0] && quem[1] !== S.quem[1])) S.id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
  S.quem = quem; atualiza();
  const per = (x) => (x.ini ? `(${x.ini} a ${x.fim || 'hoje'})` : x.fim ? `(até ${x.fim})` : '');
  S.pend = 1; grava(); // sem internet, tenta de novo quando ela voltar
  api({ acao: 'curriculo', id: S.id, dados: {
    nome: S.nome, celular: S.tel, email: S.email, cidade: S.cidade, vaga: S.objetivo, link: S.link, tipo: S.modo === 'academico' ? 'Acadêmico' : 'Emprego',
    estudos: S.form.filter((f) => cheio(f, ['grau', 'curso', 'local'])).map((f) => junto([nomeForm(f), f.local, f.sit, per(f), linhas(f.det).join('; ')])).join('\n'),
    experiencias: S.exp.filter((f) => cheio(f, ['cargo', 'local', 'det'])).map((e) => junto([e.tipo, e.cargo, e.local, per(e), linhas(e.det).join('; ')])).join('\n'),
    cursos: S.cursos.filter((c) => cheio(c, ['nome'])).map((c) => junto([c.nome, c.local, c.horas, c.ano])).join('\n'),
    idiomas: S.idiomas.filter((x) => cheio(x, ['nome'])).map((x) => junto([x.nome, x.nivel])).join('\n'),
    habilidades: S.hab, resumo: S.resumo.trim() || resumoAuto(), premios: S.extra, nota: notaAtual == null ? '' : String(notaAtual) } }).then((r) => { if (r.ok) { delete S.pend; grava(); } });
}
function baixa(blob, ext) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = arquivo() + ext; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  $('#aviso').textContent = 'Baixado! Procure na pasta Downloads. Não apareceu? Abra o site no Chrome ou no Safari.'; guarda();
}
$('#pdf').onclick = () => { if (vazioAviso()) return; atualiza(); baixa(PDF.arquivo(doc(), S.modo !== 'academico'), '.pdf'); };
$('#word').onclick = () => { if (vazioAviso()) return; atualiza(); baixa(docx(), '.docx'); };
$('#imprime').onclick = () => { if (vazioAviso()) return; atualiza(); const t0 = document.title; document.title = arquivo(); print(); document.title = t0; };
$('#comeca').onclick = () => $('#form').scrollIntoView({ behavior: 'smooth' });
if (API_URL) $('#guarda').innerHTML = 'Ao baixar, o que você digitou fica guardado com a equipe do Currículo DEZ. <a href="privacidade.html">Saiba mais</a>';
addEventListener('resize', ajusta);
const EXEMPLO = () => ({ ...VAZIO(), nome: 'Marina Exemplo da Silva', objetivo: 'Auxiliar administrativo', cidade: 'Santos, SP', tel: '(13) 90000-0000', email: 'marina.silva@exemplo.com', link: '',
  form: [{ grau: 'Curso técnico', curso: 'Administração', local: 'Escola Técnica Exemplo', ini: '02/2026', fim: '12/2027', sit: 'Em andamento', det: 'Média 9,1 no primeiro ano' }, { grau: 'Ensino médio', local: 'Escola Estadual Exemplo', ini: '02/2023', fim: '12/2025', sit: 'Concluído' }],
  exp: [{ tipo: 'Jovem aprendiz', cargo: 'Aprendiz de escritório', local: 'Mercado Exemplo', ini: '03/2026', det: 'Atendi cerca de 30 clientes por dia no balcão e no telefone\nOrganizei 400 notas fiscais em planilha, com busca por data\nReduzi de 2 dias para 1 o fechamento semanal do estoque' }, { tipo: 'Monitoria', cargo: 'Monitora de Matemática', local: 'Escola Estadual Exemplo', ini: '03/2025', fim: '11/2025', det: 'Ensinei 12 colegas em encontros semanais\nCriei listas de exercícios para as provas do bimestre' }],
  cursos: [{ nome: 'Excel do básico ao intermediário', local: 'Curso online', ano: '2026', horas: '40h' }], idiomas: [{ nome: 'Inglês', nivel: 'Básico' }], hab: 'Excel, atendimento ao cliente, organização de arquivos, Google Planilhas, e-mail profissional' });
// folha de exemplo do topo
{ const meu = S; S = EXEMPLO(); $('#mostra').innerHTML = htmlFolha(secoes()); S = meu; }
atualiza();
const pendente = () => { if (S.pend && navigator.onLine) guarda(); };
addEventListener('online', pendente); pendente();
