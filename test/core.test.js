const test = require('node:test');
const assert = require('node:assert');
const core = require('../src/core.js');
const dados = require('../demo/dados.json');

test('importa só o que é novo e avisa sobre cartões incompletos', () => {
  const r = core.planear(dados);
  assert.strictEqual(r.novas.length, 2);
  assert.strictEqual(r.duplicados, 1);
  assert.strictEqual(r.avisos.length, 1);
});

test('correr duas vezes não duplica', () => {
  const primeira = core.planear(dados);
  const segunda = core.planear({ ...dados, linhas: dados.linhas.concat(primeira.novas) });
  assert.strictEqual(segunda.novas.length, 0);
});

test('mudar a ordem das colunas não parte a sincronização', () => {
  const inverter = (l) => [...l].reverse();
  const r = core.planear({ ...dados, cabecalho: inverter(dados.cabecalho), linhas: dados.linhas.map(inverter) });
  assert.strictEqual(r.novas.length, 2);
  assert.strictEqual(r.duplicados, 1);
});

test('coluna em falta dá erro em vez de falhar em silêncio', () => {
  assert.throws(() => core.planear({ ...dados, cabecalho: ['Nome'] }), /Colunas em falta/);
});

test('datas inválidas são ignoradas', () => {
  assert.strictEqual(core.dataDaLista('31/02', 2026), null);
  assert.strictEqual(core.dataDaLista('Modelos', 2026), null);
});

test('texto que parece fórmula é neutralizado', () => {
  assert.strictEqual(core.protegerCelula('=1+1'), "'=1+1");
});
