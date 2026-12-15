# Evidências do MCP da Pluggy

Consultas feitas em 14/12/2026 ao servidor `https://mcp.pluggy.ai/mcp` (Streamable HTTP, sem chave).

## Ferramentas expostas (`tools/list`)

`query`, `search_docs`, `search_changelog`, `list_changelog_changes`, `search_recipes`, `search_qa`, `get_guide`, `list_guides`, `get_api_endpoint`, `list_endpoints`, `list_specs`, `search_endpoints`, `submit_feedback`, `execute_request`, `create_request`, `update_request`, `delete_request`, `list_teams`, `list_applications`, `select_application`, `get_application`, `list_connectors`, `get_stats`, `get_item`, `debug_item`, `get_execution_reports`, `summarize_api_calls`, `list_api_calls`, `summarize_of_calls`, `list_of_calls`, `check_incidents`, `get_billing_url`, `get_reports`, `list_webhook_events`, `get_webhook_event`, `dev_portal_tools_introduction`

## `query`: "O que é um Item na Pluggy e como ele se relaciona com contas e transações? Qual endpoint lista transações?"

Um Item na Pluggy representa uma conexão com uma conta bancária ou financeira do usuário. Quando o usuário conecta sua conta, os dados recuperados estão associados a esse Item. O Item é essencial para realizar ações futuras com os dados bancários conectados, pois seu ID é necessário para acessar informações específicas, como transações e relatórios [1].

As transações são recuperadas para o produto **Account** ao sincronizar o Item pela primeira vez e podem ser listadas para todos os tipos de conta, como `CREDIT` (cartões de crédito e empréstimos) ou `BANK` (conta corrente e poupança) [2]. 

O endpoint que lista transações é o endpoint de Transações, que pode ser revisado na documentação [aqui](https://docs.pluggy.com/reference/transactions-list-by-cursor) [2].

Sources:
1. [Criando um caso de uso do zero](/pt/docs/integration-checklist/use-case)
2. [Transação](/pt/docs/products/transactions)
3. [Webhook](/pt/docs/developer-tools/webhooks-ref)
4. [Parcelas de Cartão de Crédito](/pt/docs/products/credit-card-installments)

## `search_endpoints`: "transactions list"

| Método | Caminho | Resumo | Grupo |
|---|---|---|---|
| GET | `/transactions` | List by Page (deprecated) | Transaction |
| GET | `/v2/investments` | List investments by cursor | Investment |
| GET | `/v2/investments/{id}/transactions` | List investment transactions by cursor | Investment |
| GET | `/v2/transactions` | List | Transaction |
| GET | `/investments/{id}/transactions` | List investment transactions | Investment |

Conclusão usada no projeto: o Item é a conexão com a instituição; contas e transações pertencem a ele; o endpoint atual de transações é `GET /v2/transactions` (por cursor), e `GET /transactions` por página está marcado como deprecated.
