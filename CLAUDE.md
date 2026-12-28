# Regras do projeto

- Demo pública: usar apenas dados fictícios. Nunca credenciais, IDs ou dados de empresas reais.
- Lógica em `src/core.js` (sem APIs externas); Trello e Sheets em `src/sync.js`.
- Antes de concluir qualquer alteração, correr `node --test`.

## Próximos passos
1. Testar com um quadro Trello e uma folha criados só para a demo
2. Resolver o caso de dois clientes com o mesmo nome (chave com o ID do cartão)
3. Acrescentar um resumo de reservas por tour e país
