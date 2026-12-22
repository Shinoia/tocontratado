/**
 * Tô Contratado — Apps Script da planilha
 * Menu EXECUTAR: só a função "executar" (as outras terminam com _).
 * doGet precisa ter esse nome para o app da web funcionar.
 * O site NÃO manda dados de currículo para cá: só lê a versão e o LOG.
 */
const VERSAO_PLANILHA = '0001';
const TAM_TEXTO = 10, TAM_CAB = 13; // cabeçalho 3 tamanhos maior
const ABAS = {
  LOG: ['Data/hora', 'Versão', 'Tipo', 'Descrição'],
  MANUAL: ['Item', 'Descrição'],
  NOMES: ['Data', 'Nome', 'Domínio', 'Situação', 'Gostei'],
};

/** Única função do menu EXECUTAR: cria as abas que faltarem e arruma o visual. */
function executar() {
  const ss = SpreadsheetApp.getActive();
  Object.keys(ABAS).forEach((nome) => {
    let sh = ss.getSheetByName(nome);
    if (!sh) { sh = ss.insertSheet(nome); sh.getRange(1, 1, 1, ABAS[nome].length).setValues([ABAS[nome]]); }
    arruma_(sh, ABAS[nome].length);
  });
}

function arruma_(sh, cols) {
  sh.setFrozenRows(1);
  sh.getRange(1, 1, Math.max(1, sh.getLastRow()), cols)
    .setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID)
    .setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true).setFontSize(TAM_TEXTO);
  sh.getRange(1, 1, 1, cols).setFontSize(TAM_CAB).setFontWeight('bold').setBackground('#1c3f94').setFontColor('#ffffff');
}

/** App da web: devolve a versão da planilha e o LOG para a página log.html. */
function doGet() {
  const sh = SpreadsheetApp.getActive().getSheetByName('LOG');
  const n = sh ? sh.getLastRow() - 1 : 0;
  const log = n > 0 ? sh.getRange(2, 1, n, 4).getDisplayValues().filter((r) => r[0]).map((r) => {
    const p = r[0].split(' ');
    return [p[0], p[1] || '', r[1], r[3]];
  }) : [];
  return ContentService.createTextOutput(JSON.stringify({ ok: true, versaoPlanilha: VERSAO_PLANILHA, log }))
    .setMimeType(ContentService.MimeType.JSON);
}
