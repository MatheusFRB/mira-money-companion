# Mirante · Agente financeiro com MCP

Projeto final do bootcamp **Bradesco · Agentes de IA do Zero à Prática** (DIO): "Levando o Banco para Onde o Cliente Já Está: Um Agente Financeiro com MCP".

> **Demonstração · Dados fictícios.** Nenhum dado bancário real é usado. Os registros seguem o formato da Plaid Sandbox.

**App publicado:** https://mira-money-companion.lovable.app

## 1. Onde o cliente está e o que o assistente responde

**Cenário escolhido: app de banco digital.** O cliente já abre o app do banco todos os dias para olhar saldo e extrato. Em vez de mandá-lo para outro canal, a assistente **Mira** fica dentro do próprio app **Mirante**, na tela principal, como uma conversa.

O que a Mira responde (somente leitura):

| Pergunta | O que aparece |
|---|---|
| Mostrar minhas contas | Contas, tipos e moeda |
| Consultar meus saldos | Saldo atual e disponível, separando dinheiro disponível, dívida e limite |
| Ver minhas últimas transações | As 5 mais recentes, com data, descrição, conta, valor e situação |
| Quanto gastei com alimentação? | Total confirmado da categoria, quantidade de registros e período |
| Resumir minhas movimentações | Entradas e saídas por categoria, com gráfico de barras |

Ela não faz pagamentos, transferências nem contratação de crédito. Perguntas sem dados (score, previsão de gastos) recebem uma explicação da limitação e sugestões válidas.

## 2. De onde vem cada dado

| Dado | Origem |
|---|---|
| Conceitos (Item, contas, transações, paginação, endpoints) | Documentação da **Pluggy**, consultada pelo servidor MCP da Pluggy |
| Contas e saldos | **Plaid Sandbox**, `POST /accounts/get` (no app: amostra local de 4 contas copiada desse formato) |
| Transações | **Plaid Sandbox**, `POST /transactions/get` (no app: amostra local de 16 transações) |
| Totais, categorias e gráfico | Calculados por código sobre a mesma amostra, nunca pela IA |

A amostra do app **não** representa as 14 contas e 48 transações do ensaio com a Plaid; isso fica explícito na interface.

Regras aplicadas: valores em USD formatados como `US$ 110,00`; na Plaid, valor positivo é saída e negativo é entrada; pendentes ficam fora dos totais confirmados; saldo de cartão é dívida, e "disponível" em cartão é limite; campos nulos aparecem como "Não informado"; transferências e pagamentos de fatura não contam como consumo.

## 3. Configuração dos servidores MCP

### Pluggy (documentação)
Servidor remoto via Streamable HTTP, sem chave para consultar a documentação.

```toml
[mcp_servers.pluggy]
url = "https://mcp.pluggy.ai/mcp"
```

Ferramentas usadas: `query`, `search_docs`, `search_endpoints`, `get_api_endpoint`. Exemplo de evidência: perguntando "O que é um Item na Pluggy?", o servidor responde que o Item representa a conexão com uma conta financeira do usuário e que o endpoint atual de transações é `GET /v2/transactions` (lista por cursor; `GET /transactions` por página está marcado como deprecated).

### Plaid (dados de teste)
Servidor local via STDIO com `uvx`:

```toml
[mcp_servers.plaid]
command = "uvx"            # ou o caminho absoluto de `command -v uvx`
args = ["mcp-server-plaid"]
startup_timeout_sec = 60

[mcp_servers.plaid.env]
PLAID_CLIENT_ID = "COLE_SEU_CLIENT_ID"
PLAID_SECRET = "COLE_SEU_SANDBOX_SECRET"
```

Passos: instalar o `uv`, criar a conta de desenvolvedor na Plaid, copiar Client ID e Secret **da Sandbox** para o arquivo local de configuração (nunca para o repositório), criar um Item padrão com o produto `transactions` sem webhook e consultar `/accounts/get` e `/transactions/get` percorrendo todas as páginas, apenas em `https://sandbox.plaid.com`.

> Nenhuma chave, token ou senha está versionada neste repositório nem aparece nos prints.

## 4. Especificação enviada ao Lovable

O pedido completo está em [`docs/prompt-lovable.md`](docs/prompt-lovable.md). Ele segue a SDD do guia (páginas 25 a 28): objetivo, identidade, funcionalidades, regras de dados, Etapa 1 com dados locais, Etapa 2 preparada e critérios de aceite.

Ajustes em relação ao modelo do guia:
- Marca definida: **Mirante** (monograma M, verde profundo, branco e cinza claro) e assistente **Mira**.
- Amostra local fechada em JSON (4 contas e 16 transações) com **valores de conferência**, para o Lovable não inventar números.
- Camada `financeService` substituível, para a Etapa 2 trocar a amostra pelo backend sem mexer na interface.

Depois da primeira versão:
- Testei na prévia e no app publicado os cinco pedidos sugeridos, um pedido de Pix (bloqueado) e a tela de celular. Os totais bateram com os valores de conferência (alimentação US$ 516,33; consumo US$ 2.195,96; saídas confirmadas US$ 5.299,46), então não foi preciso pedir correções de cálculo.
- O Lovable criou testes automáticos das regras financeiras em `src/test/finance.test.ts` (16 testes passando) e manteve a amostra e o `financeService` em `src/lib/financeService.ts`.
- O Lovable nomeou o projeto "Mira Money Companion"; o subdomínio publicado ficou `mira-money-companion`.

## 5. Melhoria escolhida

**Resumo por categoria com gráfico de barras dentro da conversa.** Ao pedir "Resumir minhas movimentações", a Mira mostra as saídas confirmadas por categoria num gráfico simples, separando o que é consumo do que é pagamento de dívida ou transferência, e informa o período e a quantidade de registros analisados.

## 6. Próximo passo (Etapa 2)

Backend próprio com os segredos `PLAID_CLIENT_ID`, `PLAID_SECRET` e `PLAID_ACCESS_TOKEN` guardados só no servidor. Fluxo: pergunta → backend interpreta a intenção → consulta a Plaid Sandbox → código calcula → assistente explica → interface apresenta. Tratamento de `PRODUCT_NOT_READY` com até três tentativas e sem webhook nesta versão.

## Prints

| Tela | Arquivo |
|---|---|
| Início com as sugestões | ![início](docs/prints/01-inicio.png) |
| Saldos: disponível, dívida e limite | ![saldos](docs/prints/02-saldos.png) |
| Últimas transações | ![transações](docs/prints/03-ultimas-transacoes.png) |
| Gasto com alimentação | ![alimentação](docs/prints/04-alimentacao.png) |
| Resumo por categoria (melhoria) | ![resumo](docs/prints/05-resumo-categorias.png) |
| Pedido de Pix bloqueado | ![bloqueio](docs/prints/06-operacao-bloqueada.png) |
| Celular | <img src="docs/prints/07-celular.png" width="280"> |

Evidência das consultas ao MCP da Pluggy: [`docs/evidencias-mcp.md`](docs/evidencias-mcp.md).

## Rodar localmente

```sh
git clone https://github.com/MatheusFRB/mira-money-companion.git
cd mira-money-companion
npm i
npm run dev
```

Projeto construído com [Lovable](https://lovable.dev) e sincronizado com este repositório.
