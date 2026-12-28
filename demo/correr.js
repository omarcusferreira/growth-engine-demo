const { planear } = require('../src/core.js');
const dados = require('./dados.json');

function mostrar(titulo, resultado) {
  console.log('\n=== ' + titulo + ' ===');
  console.log('Novas: ' + resultado.novas.length + ' | Duplicadas: ' + resultado.duplicados);
  console.table(resultado.novas.map((l) => Object.fromEntries(dados.cabecalho.map((c, i) => [c, l[i]]))));
  resultado.avisos.forEach((a) => console.log('AVISO: ' + a));
}

const primeira = planear(dados);
mostrar('1.ª sincronização', primeira);
mostrar('2.ª sincronização (nada deve ser repetido)',
  planear({ ...dados, linhas: dados.linhas.concat(primeira.novas) }));
