# Growth Engine (demo): sincronização Trello para Google Sheets

Versão de demonstração, reescrita com o Claude, de uma sincronização de reservas para um operador turístico. **A empresa, os clientes e os dados são fictícios.** Não contém código, dados nem credenciais de nenhuma empresa.

## Problema
As reservas viviam em cartões do Trello, com texto pouco uniforme. Passá-las à mão para uma folha de acompanhamento é lento e gera duplicados.

## O que faz
- Lê listas (uma por data) e cartões do Trello
- Extrai os dados do cliente, com ou sem negrito nos rótulos
- Acrescenta apenas reservas novas, sem tocar nas colunas preenchidas à mão
- Avisa quando um cartão está incompleto

## Lições do projeto original
| O que correu mal | Como esta demo responde |
|---|---|
| Mudar colunas partiu a deteção de duplicados, sem erro visível | Colunas encontradas pelo nome; se faltar uma, há erro |
| Texto dos cartões inconsistente | Leitor tolerante e avisos por cartão |
| Credenciais expostas durante o desenvolvimento | Propriedades do script, fora do código |

## Experimentar (Node 18 ou superior, sem instalar dependências)

    node demo/correr.js
    node --test

## Usar com Trello e Google Sheets
1. Criar uma folha com a aba `Reservas` e, na primeira linha: Nome, Apelido, Telefone, País, Tour, Data do Tour, Guia, Plataforma, Bilhetes
2. Em Extensões > Apps Script, copiar `src/core.js` e `src/sync.js`
3. Definir as propriedades `TRELLO_KEY`, `TRELLO_TOKEN` e `TRELLO_BOARD_ID`
4. Correr `sincronizar`; depois, uma vez, `criarGatilhoDiario`

## Limitações
- A ligação real ao Trello e ao Sheets desta versão ainda não foi testada; os testes cobrem a lógica
- O ano das listas é assumido como o ano atual
- Dois clientes com o mesmo nome, no mesmo tour e dia, contam como um só
