/* LOG do site: mais novo no topo, descrição com até 10 palavras.
   Com a API_URL preenchida em comum.js, a lista vem da planilha. */
'use strict';
const LOG = [
  ['22/12/2026', '18:15', '0007-0002', 'App abre sem internet e envia dados depois'],
  ['22/12/2026', '18:15', '0007-0002', 'Botão Instalar app para celular e computador'],
  ['22/12/2026', '18:06', '0007-0002', 'Pedido: botão para instalar app'],
  ['22/12/2026', '17:55', '0006-0002', 'Site ligado à planilha: currículos, contato e login'],
  ['22/12/2026', '17:55', '0005-0002', 'Adicionados 28 nomes; aba NOMES passa de 100'],
  ['22/12/2026', '17:55', '0005-0002', 'Criadas abas KEY, CURRICULOS e CONTATO na planilha'],
  ['22/12/2026', '17:55', '0005-0002', 'Capa com imagem ao enviar o link no WhatsApp'],
  ['22/12/2026', '17:55', '0005-0002', 'Página de contato e painel com login da equipe'],
  ['22/12/2026', '17:55', '0005-0002', 'Dados digitados vão para a planilha ao baixar'],
  ['22/12/2026', '17:55', '0005-0002', 'Topo novo com currículo pronto e carimbo'],
  ['22/12/2026', '17:55', '0005-0002', 'Formulário em 5 passos e PDF baixado direto'],
  ['22/12/2026', '17:31', '0005-0002', 'Pedido: aplicar recomendações e salvar pessoas na planilha'],
  ['22/12/2026', '17:16', '0004-0001', 'Rodapé mostra versões no formato Si e Pla'],
  ['22/12/2026', '16:52', '0003-0001', 'Abreviação de currículo retirada do código e dos nomes'],
  ['22/12/2026', '16:49', '0003-0001', 'Pedido: não usar a abreviação de currículo'],
  ['22/12/2026', '13:25', '0002-0001', 'Dicas explicam como a IA das empresas escolhe currículos'],
  ['22/12/2026', '13:25', '0002-0001', 'Site tira palavras vazias e sugere trocas'],
  ['22/12/2026', '13:19', '0002-0001', 'Pedido: evitar palavras que atrapalham na triagem por IA'],
  ['22/12/2026', '02:25', '0001-0001', 'Agendados 50 nomes novos por dia na planilha'],
  ['22/12/2026', '02:25', '0001-0001', 'Adicionados 50 nomes livres na aba NOMES'],
  ['22/12/2026', '02:25', '0001-0001', 'Criada planilha com abas LOG, MANUAL e NOMES'],
  ['22/12/2026', '02:11', '0001-0001', 'Criada página LOG com versões do site e planilha'],
  ['22/12/2026', '02:11', '0001-0001', 'Criadas páginas de dicas e privacidade'],
  ['22/12/2026', '02:11', '0001-0001', 'Criado gerador de currículo com PDF, Word e checagem'],
  ['22/12/2026', '02:11', '0001-0001', 'Pedido: site que cria currículo com informações acadêmicas'],
];
function mostraLog(l, pla) {
  $('#versoes').textContent = 'Versão do código: ' + VERSAO_SITE + ' · Versão da planilha: ' + pla;
  $('#linhas').innerHTML = l.map((r) => '<tr>' + r.map((c) => '<td>' + esc(c) + '</td>').join('') + '</tr>').join('');
}
mostraLog(LOG, VERSAO_PLANILHA);
if (API_URL) fetch(API_URL).then((r) => r.json()).then((j) => { if (j.ok) mostraLog(j.log, j.versaoPlanilha); }).catch(() => { /* fica a lista local */ });
