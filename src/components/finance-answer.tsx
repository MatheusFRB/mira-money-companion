import { ArrowDownLeft, ArrowUpRight, Wallet, CreditCard } from "lucide-react";
import {
  accounts,
  categories,
  dateLabel,
  isConsumption,
  money,
  sum,
  type Answer,
  type Transaction,
} from "../lib/financeService";
function TransactionList({ rows }: { rows: Transaction[] }) {
  return (
    <div className="transaction-list">
      {rows.map((t, i) => (
        <div className="transaction-row" key={`${t.name}-${i}`}>
          <span className={`transaction-icon ${t.amount < 0 ? "income" : ""}`}>
            {t.amount < 0 ? <ArrowDownLeft size={17} /> : <ArrowUpRight size={17} />}
          </span>
          <div className="transaction-detail">
            <strong>{t.name}</strong>
            <span>
              {categories[t.category]} · {accounts.find((a) => a.id === t.account)?.name}
            </span>
          </div>
          <div className="transaction-value">
            <strong>
              {t.amount < 0 ? "+" : "−"} {money(Math.abs(t.amount))}
            </strong>
            <span>
              {dateLabel(t.date)} {t.pending && <em>Pendente</em>}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
export function FinanceAnswer({ answer }: { answer: Answer }) {
  const confirmed = answer.rows.filter((t) => !t.pending);
  const expenses = confirmed.filter((t) => t.amount > 0),
    incoming = confirmed.filter((t) => t.amount < 0),
    pending = answer.rows.filter((t) => t.pending);
  const totals = Object.entries(categories)
    .map(([key, label]) => ({
      label,
      value: sum(answer.rows.filter((t) => t.category === key && isConsumption(t))),
    }))
    .filter((c) => c.value > 0)
    .sort((a, b) => b.value - a.value);
  const max = Math.max(...totals.map((c) => c.value), 1);
  return (
    <>
      <p className="answer-intro">{answer.text}</p>
      {(answer.kind === "accounts" || answer.kind === "balances") && (
        <>
          {answer.kind === "balances" && (
            <div className="balance-totals">
              <div>
                <span>Dinheiro disponível</span>
                <strong>
                  {money(
                    answer.accounts
                      .filter((a) => a.kind === "deposit")
                      .reduce((s, a) => s + (a.available ?? 0), 0),
                  )}
                </strong>
                <small>Somente contas de depósito</small>
              </div>
              <div>
                <span>Dívidas em cartões</span>
                <strong>
                  {money(
                    answer.accounts
                      .filter((a) => a.kind === "credit")
                      .reduce((s, a) => s + a.current, 0),
                  )}
                </strong>
                <small>Não é dinheiro disponível</small>
              </div>
            </div>
          )}
          <div className="account-grid">
            {answer.accounts.map((a) => (
              <div className="account-card" key={a.id}>
                <div className="account-title">
                  {a.kind === "credit" ? <CreditCard size={20} /> : <Wallet size={20} />}
                  <span>USD</span>
                </div>
                <h3>{a.name}</h3>
                <p>{a.type}</p>
                {answer.kind === "balances" && (
                  <>
                    <dl>
                      <dt>{a.kind === "credit" ? "Saldo devedor" : "Saldo atual"}</dt>
                      <dd>{money(a.current)}</dd>
                      <dt>{a.kind === "credit" ? "Limite disponível" : "Disponível"}</dt>
                      <dd>{money(a.available)}</dd>
                    </dl>
                  </>
                )}
              </div>
            ))}
          </div>
        </>
      )}
      {["summary", "category", "transactions"].includes(answer.kind) &&
        answer.rows.length === 0 && (
          <div className="empty-result">
            Nenhuma transação encontrada nesse período e nessas contas. Tente agosto ou setembro de
            2026.
          </div>
        )}
      {answer.rows.length > 0 && (answer.kind === "category" || answer.kind === "summary") && (
        <>
          <div className="balance-totals">
            <div>
              <span>
                {answer.kind === "category" ? "Gastos confirmados" : "Saídas confirmadas"}
              </span>
              <strong>{money(sum(expenses))}</strong>
              <small>{expenses.length} transações confirmadas</small>
            </div>
            <div>
              <span>
                {answer.kind === "category" ? "Saídas pendentes" : "Entradas confirmadas"}
              </span>
              <strong>
                {money(
                  answer.kind === "category"
                    ? sum(pending.filter((t) => t.amount > 0))
                    : -sum(incoming),
                )}
              </strong>
              <small>
                {answer.kind === "category" ? pending.length : incoming.length} transações ·{" "}
                {answer.kind === "category" ? "fora do total" : "valores recebidos"}
              </small>
            </div>
          </div>
          {answer.kind === "summary" && (
            <>
              <h3 className="chart-heading">
                Onde você gastou <span>Consumo confirmado</span>
              </h3>
              <div className="bar-chart">
                {totals.map((c) => (
                  <div className="bar-row" key={c.label}>
                    <div>
                      <span>{c.label}</span>
                      <strong>{money(c.value)}</strong>
                    </div>
                    <div className="bar-track">
                      <span style={{ width: `${(c.value / max) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <p className="summary-note">
                Consumo: {money(sum(answer.rows.filter(isConsumption)))}. As saídas incluem{" "}
                {money(sum(expenses.filter((t) => t.category === "LOAN_PAYMENTS")))} de pagamento de
                dívidas e {money(sum(expenses.filter((t) => t.category === "TRANSFER_OUT")))} de
                transferência. Fora dos totais confirmados:{" "}
                {money(sum(pending.filter((t) => t.amount > 0)))} em {pending.length} transações
                pendentes.
              </p>
            </>
          )}
        </>
      )}
      {["category", "transactions"].includes(answer.kind) && <TransactionList rows={answer.rows} />}
      {answer.scope && <p className="answer-scope">{answer.scope}</p>}
      <div className="answer-footnote">
        Amostra local de demonstração: 4 contas e 16 transações. Não corresponde ao ensaio de 14
        contas e 48 transações.
      </div>
    </>
  );
}
