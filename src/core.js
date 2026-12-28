/**
 * Lógica pura da sincronização. Corre no Google Apps Script e no Node.
 */

var COLUNAS = ['Nome', 'Apelido', 'Telefone', 'País', 'Tour', 'Data do Tour', 'Guia', 'Plataforma', 'Bilhetes'];
var CHAVE = ['Nome', 'Apelido', 'Tour', 'Data do Tour'];
var CAMPOS = { 'país': 'País', 'pais': 'País', 'telefone': 'Telefone', 'tour': 'Tour', 'guia': 'Guia', 'plataforma': 'Plataforma', 'bilhetes': 'Bilhetes' };

function normalizar(valor) {
  return String(valor === undefined || valor === null ? '' : valor)
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ').trim().toLowerCase();
}

/** "12/06 - Sexta" + 2026 -> "12/06/2026"; devolve null se a lista não for uma data. */
function dataDaLista(nomeLista, ano) {
  var m = String(nomeLista).match(/^\s*(\d{1,2})\/(\d{1,2})/);
  if (!m) return null;
  var dia = Number(m[1]), mes = Number(m[2]);
  var data = new Date(Date.UTC(ano, mes - 1, dia));
  if (data.getUTCMonth() !== mes - 1 || data.getUTCDate() !== dia) return null;
  return ('0' + dia).slice(-2) + '/' + ('0' + mes).slice(-2) + '/' + ano;
}

/** Lê um cartão, com ou sem negrito nos rótulos. */
function lerCartao(cartao, data) {
  var partes = String(cartao.name || '').trim().split(/\s+/);
  var registo = { 'Nome': partes.shift() || '', 'Apelido': partes.join(' '), 'Data do Tour': data };
  String(cartao.desc || '').split(/\r?\n/).forEach(function (linha) {
    var m = linha.replace(/\*/g, '').match(/^\s*[-•]?\s*([^:]+):\s*(.*)$/);
    if (!m) return;
    var coluna = CAMPOS[m[1].trim().toLowerCase()];
    if (coluna) registo[coluna] = m[2].trim();
  });
  return registo;
}

/** Posição de cada coluna, pelo nome do cabeçalho e não por um número fixo. */
function mapearCabecalho(cabecalho) {
  var nomes = cabecalho.map(normalizar);
  var mapa = {}, emFalta = [];
  COLUNAS.forEach(function (coluna) {
    var i = nomes.indexOf(normalizar(coluna));
    if (i === -1) emFalta.push(coluna); else mapa[coluna] = i;
  });
  if (emFalta.length) throw new Error('Colunas em falta na folha: ' + emFalta.join(', '));
  return mapa;
}

function chaveDe(registo) {
  return CHAVE.map(function (c) { return normalizar(registo[c]); }).join('|');
}

/** Impede que texto de um cartão seja interpretado como fórmula na folha. */
function protegerCelula(valor) {
  var texto = String(valor === undefined || valor === null ? '' : valor);
  return /^[=+\-@]/.test(texto) ? "'" + texto : texto;
}

/**
 * @param {Object} entrada { cabecalho, linhas, listas, cartoes, ano }
 * @return {Object} { novas, duplicados, avisos }
 */
function planear(entrada) {
  var mapa = mapearCabecalho(entrada.cabecalho);
  var existentes = {};
  entrada.linhas.forEach(function (linha) {
    var registo = {};
    CHAVE.forEach(function (c) { registo[c] = linha[mapa[c]]; });
    existentes[chaveDe(registo)] = true;
  });

  var listas = {};
  entrada.listas.forEach(function (l) { listas[l.id] = l.name; });

  var resultado = { novas: [], duplicados: 0, avisos: [] };
  entrada.cartoes.forEach(function (cartao) {
    var data = dataDaLista(listas[cartao.idList], entrada.ano);
    if (!data) return; // lista sem data (ex.: "Modelos")
    var registo = lerCartao(cartao, data);
    var faltam = ['Nome', 'Tour', 'Telefone'].filter(function (c) { return !registo[c]; });
    if (faltam.length) {
      resultado.avisos.push('Cartão "' + cartao.name + '" ignorado: falta ' + faltam.join(', '));
      return;
    }
    var chave = chaveDe(registo);
    if (existentes[chave]) { resultado.duplicados++; return; }
    existentes[chave] = true;

    var linha = entrada.cabecalho.map(function () { return ''; });
    COLUNAS.forEach(function (c) { linha[mapa[c]] = protegerCelula(registo[c]); });
    resultado.novas.push(linha);
  });
  return resultado;
}

if (typeof module !== 'undefined') {
  module.exports = { COLUNAS: COLUNAS, dataDaLista: dataDaLista, lerCartao: lerCartao, planear: planear, protegerCelula: protegerCelula };
}
