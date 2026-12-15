Crie uma aplicação web chamada **Mirante**, um app de banco digital com um chat onde o cliente consulta contas, saldos e transações e entende os próprios gastos em linguagem simples. O cliente já está dentro do app do banco: o assistente aparece ali, na tela principal, e não numa landing page. É uma demonstração educacional de IA, MCP e APIs financeiras. Todos os registros bancários são fictícios, no formato da Plaid Sandbox.

## Contexto
No ambiente local já consultamos a documentação da Pluggy (servidor MCP de documentação) e configuramos o MCP da Plaid, criando um Item de Sandbox com o produto transactions (14 contas e 48 transações entre 28/06/2026 e 25/09/2026). A Pluggy foi a fonte de documentação; a Plaid forneceu os dados de teste. Os MCPs locais NÃO estão conectados a esta aplicação web. Esta primeira versão usa uma amostra local pequena; a integração real exigirá um backend próprio (Etapa 2).

## Identidade e experiência
- Nome do app: Mirante. Nome do assistente: Mira. Idioma: português brasileiro.
- Estilo de banco digital simples e acolhedor: verde profundo (#0F5132 ou próximo), branco e cinza claro. Monograma "M" no logo e no avatar do assistente. Boa legibilidade, espaçamento confortável, layout responsivo (desktop e celular).
- Foco total em conversa. Mostrar sempre o selo "Demonstração · Dados fictícios" e a data de referência "Dados de 25/09/2026".
- Saudação inicial: "Olá! Sou a Mira. O que você quer entender sobre suas finanças?"
- Sugestões clicáveis (enviam o pedido de verdade): Mostrar minhas contas; Consultar meus saldos; Ver minhas últimas transações; Quanto gastei com alimentação?; Resumir minhas movimentações.
- Campo de mensagem fixo no rodapé, botão de envio, indicador de carregamento ("Mira está consultando…"), mensagens de erro compreensíveis e histórico. Enter envia; Shift+Enter quebra a linha. Mensagens vazias não podem ser enviadas.
- As respostas podem conter cartões, tabelas e gráficos simples dentro da conversa, legíveis no celular (tabelas viram cartões empilhados em telas estreitas).
- Botão "Nova conversa" e uma lista de conversas anteriores (histórico salvo no localStorage do navegador, sem dados sensíveis).

## O que a interface deve fazer
1. Listar contas, tipos e moedas.
2. Mostrar saldo atual e disponível por conta.
3. Separar dinheiro disponível, dívidas e limites de crédito.
4. Listar transações por período e por conta (ex.: "transações do cartão em setembro").
5. Mostrar as cinco transações mais recentes.
6. Resumir movimentações por categoria, com um gráfico de barras simples das saídas confirmadas por categoria.
7. Responder apenas com base nos dados disponíveis.
8. Nova conversa e histórico.

Não incluir pagamentos, transferências, contratação de crédito nem nenhuma operação bancária de escrita. Se o usuário pedir algo assim, explicar que o assistente só consulta e sugerir perguntas válidas.

## Regras dos dados e das respostas
- Preservar USD, formatado em padrão brasileiro: "US$ 110,00" e "US$ 5.020,00". Não converter para reais.
- Saldo devedor (cartões) NÃO é dinheiro disponível. Em cartões, "disponível" é limite de crédito.
- Campos ausentes (null) aparecem como "Não informado".
- Como na Plaid: valor positivo de transação = saída; negativo = entrada.
- Separar transações pendentes das confirmadas nos totais. Não tratar transferência nem pagamento de fatura como consumo.
- Toda resposta com números informa o período e a quantidade de registros analisados (ex.: "Analisei 16 transações de 22/08/2026 a 25/09/2026").
- Não inventar transações, categorias, recorrências ou conclusões. Datas e descrições vêm dos registros.
- Não simular atualização em tempo real e nunca mostrar "Conectado" a uma API.
- Perguntas sem suporte (ex.: "qual meu score?", "quanto vou gastar mês que vem?") recebem explicação da limitação e sugestões válidas.

## Etapa 1: frontend demonstrável (fazer agora)
Interface funcional com os dados locais abaixo, sem pedir credenciais. Todos os cálculos são feitos por código sobre esta mesma amostra. Interpretar a intenção da pergunta com regras simples por palavras-chave (contas, saldo, transações/extrato, alimentação/comida, transporte/uber, viagem, resumo/categorias, cartão, período/mês). Deixar claro, no rodapé das respostas, que é uma amostra local de demonstração: as 4 contas e 16 transações abaixo NÃO são as 14 contas e 48 transações do ensaio.

Contas (USD):
```json
[
 {"id":"chk","name":"Plaid Checking","type":"Conta corrente","current":110.00,"available":100.00,"currency":"USD","kind":"deposit"},
 {"id":"sav","name":"Plaid Saving","type":"Poupança","current":210.00,"available":200.00,"currency":"USD","kind":"deposit"},
 {"id":"cc","name":"Plaid Credit Card","type":"Cartão de crédito","current":410.00,"available":null,"currency":"USD","kind":"credit"},
 {"id":"bcc","name":"Plaid Business Credit Card","type":"Cartão empresarial","current":5020.00,"available":4980.00,"currency":"USD","kind":"credit"}
]
```
Exibição esperada: Checking saldo US$ 110,00 / disponível US$ 100,00; Saving US$ 210,00 / US$ 200,00; Credit Card US$ 410,00 de dívida / Não informado; Business Credit Card US$ 5.020,00 de dívida / US$ 4.980,00 de limite disponível. Dinheiro disponível em contas de depósito: US$ 300,00. Dívidas em cartões: US$ 5.430,00. Nunca somar dívida com saldo.

Transações (amount positivo = saída):
```json
[
 {"date":"2026-09-25","name":"Uber 092515 SF**POOL**","account":"chk","amount":5.40,"category":"TRANSPORTATION","pending":true},
 {"date":"2026-09-24","name":"Uber 072515 SF**POOL**","account":"chk","amount":6.33,"category":"TRANSPORTATION","pending":false},
 {"date":"2026-09-21","name":"Tectra Inc","account":"cc","amount":500.00,"category":"ENTERTAINMENT","pending":false},
 {"date":"2026-09-20","name":"AUTOMATIC PAYMENT - THANK","account":"cc","amount":2078.50,"category":"LOAN_PAYMENTS","pending":false},
 {"date":"2026-09-20","name":"KFC","account":"cc","amount":500.00,"category":"FOOD_AND_DRINK","pending":false},
 {"date":"2026-09-20","name":"Madison Bicycle Shop","account":"cc","amount":500.00,"category":"GENERAL_MERCHANDISE","pending":false},
 {"date":"2026-09-15","name":"McDonald's","account":"chk","amount":12.00,"category":"FOOD_AND_DRINK","pending":false},
 {"date":"2026-09-14","name":"Starbucks","account":"chk","amount":4.33,"category":"FOOD_AND_DRINK","pending":false},
 {"date":"2026-09-12","name":"United Airlines","account":"bcc","amount":500.00,"category":"TRAVEL","pending":false},
 {"date":"2026-09-10","name":"CREDIT CARD 3333 PAYMENT *//","account":"chk","amount":25.00,"category":"LOAN_PAYMENTS","pending":false},
 {"date":"2026-09-08","name":"INTRST PYMNT","account":"sav","amount":-4.22,"category":"INCOME","pending":false},
 {"date":"2026-09-05","name":"Uber 063015 SF**POOL**","account":"chk","amount":5.40,"category":"TRANSPORTATION","pending":false},
 {"date":"2026-09-01","name":"CD DEPOSIT .INITIAL.","account":"sav","amount":1000.00,"category":"TRANSFER_OUT","pending":false},
 {"date":"2026-08-28","name":"Touchstone Climbing","account":"cc","amount":78.50,"category":"ENTERTAINMENT","pending":false},
 {"date":"2026-08-25","name":"SparkFun","account":"chk","amount":89.40,"category":"GENERAL_MERCHANDISE","pending":false},
 {"date":"2026-08-22","name":"United Airlines","account":"bcc","amount":-500.00,"category":"TRANSFER_IN","pending":false}
]
```
Traduzir categorias na exibição: TRANSPORTATION = Transporte; ENTERTAINMENT = Lazer; LOAN_PAYMENTS = Pagamento de dívidas; FOOD_AND_DRINK = Alimentação e bebidas; GENERAL_MERCHANDISE = Mercadorias em geral; TRAVEL = Viagens; INCOME = Rendimentos; TRANSFER_OUT = Transferência de saída; TRANSFER_IN = Transferência de entrada (estorno).

Valores de conferência (devem bater): alimentação confirmada = US$ 516,33 em 3 transações; transporte confirmado = US$ 11,73 em 2 transações, mais US$ 5,40 pendente; entradas confirmadas = US$ 504,22; saídas confirmadas = US$ 5.299,46 em 13 transações (incluem US$ 2.103,50 de pagamento de dívidas e US$ 1.000,00 de transferência, que não são consumo).

## Etapa 2: backend e integração (não implementar agora, apenas preparar)
Separar os dados locais por uma camada de serviço substituível (ex.: `financeService` com `getAccounts()` e `getTransactions(start, end)`), para depois trocar a amostra por um backend. Fluxo futuro: usuário pergunta > backend interpreta a intenção > consulta a Plaid (POST /accounts/get e POST /transactions/get, percorrendo todas as páginas, apenas em https://sandbox.plaid.com) > código calcula > assistente explica > frontend apresenta. Tratar PRODUCT_NOT_READY, autenticação inválida e indisponibilidade com mensagens claras e no máximo três tentativas. Segredos previstos, só no backend: PLAID_CLIENT_ID, PLAID_SECRET, PLAID_ACCESS_TOKEN. Não pedir credenciais, não usar variáveis públicas nem o navegador para guardar segredos. Sem webhook nesta versão.

## Critérios de aceite
Marca Mirante e chat como foco; desktop e celular utilizáveis; envio por botão e Enter; sugestões clicáveis e mensagens vazias bloqueadas; contas, saldos e transações claros; totais coerentes com a amostra; perguntas sem resposta tratadas sem inventar números; carregamento, erro e conjunto vazio previstos; nova conversa e histórico funcionando; modo local claramente diferente de integração ativa; nenhuma credencial no navegador; nenhuma operação bancária de escrita.

Comece pela Etapa 1. Ao entregar a prévia, explique objetivamente o que já funciona e o que falta para ativar a Etapa 2.
