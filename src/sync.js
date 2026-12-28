/**
 * Ligação ao Trello e ao Google Sheets (Google Apps Script).
 * As credenciais ficam em Definições do projeto > Propriedades do script:
 * TRELLO_KEY, TRELLO_TOKEN, TRELLO_BOARD_ID. Nunca no código.
 */

var ABA = 'Reservas';

function propriedade_(nome) {
  var valor = PropertiesService.getScriptProperties().getProperty(nome);
  if (!valor) throw new Error('Falta a propriedade do script: ' + nome);
  return valor;
}

function trello_(recurso, campos) {
  var url = 'https://api.trello.com/1/boards/' + encodeURIComponent(propriedade_('TRELLO_BOARD_ID')) +
    '/' + recurso + '?fields=' + campos;
  var resposta = UrlFetchApp.fetch(url, {
    headers: {
      Authorization: 'OAuth oauth_consumer_key="' + propriedade_('TRELLO_KEY') +
        '", oauth_token="' + propriedade_('TRELLO_TOKEN') + '"'
    },
    muteHttpExceptions: true
  });
  if (resposta.getResponseCode() !== 200) {
    throw new Error('Trello devolveu o código ' + resposta.getResponseCode() + ' ao pedir ' + recurso);
  }
  return JSON.parse(resposta.getContentText());
}

function sincronizar() {
  var bloqueio = LockService.getScriptLock();
  bloqueio.waitLock(30000);
  try {
    var folha = SpreadsheetApp.getActive().getSheetByName(ABA);
    if (!folha) throw new Error('Não existe a aba "' + ABA + '"');
    var valores = folha.getDataRange().getDisplayValues();
    var resultado = planear({
      cabecalho: valores[0],
      linhas: valores.slice(1),
      listas: trello_('lists', 'name'),
      cartoes: trello_('cards', 'name,desc,idList'),
      ano: new Date().getFullYear()
    });
    if (resultado.novas.length) {
      var intervalo = folha.getRange(folha.getLastRow() + 1, 1, resultado.novas.length, valores[0].length);
      intervalo.setNumberFormat('@'); // mantém datas e telefones como texto
      intervalo.setValues(resultado.novas);
    }
    Logger.log('Novas: %s | Duplicadas: %s', resultado.novas.length, resultado.duplicados);
    resultado.avisos.forEach(function (aviso) { Logger.log(aviso); });
  } finally {
    bloqueio.releaseLock();
  }
}

/** Correr uma única vez: apaga o gatilho anterior e agenda para as 7h. */
function criarGatilhoDiario() {
  ScriptApp.getProjectTriggers().forEach(function (g) {
    if (g.getHandlerFunction() === 'sincronizar') ScriptApp.deleteTrigger(g);
  });
  ScriptApp.newTrigger('sincronizar').timeBased().everyDays(1).atHour(7).create();
}
