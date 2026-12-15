import { describe, it, expect } from "vitest";
import {
  accounts,
  transactions,
  sum,
  isConsumption,
  money,
  answerQuestion,
} from "../lib/financeService";
describe("Regras financeiras do Mirante", () => {
  it("mantém saldos e dívidas separados", () => {
    expect(
      accounts.filter((a) => a.kind === "deposit").reduce((s, a) => s + (a.available ?? 0), 0),
    ).toBe(300);
    expect(accounts.filter((a) => a.kind === "credit").reduce((s, a) => s + a.current, 0)).toBe(
      5430,
    );
  });
  it("formata USD e campos ausentes", () => {
    expect(money(5020)).toBe("US$ 5.020,00");
    expect(money(null)).toBe("Não informado");
  });
  it("alimentaçao confirmada em três registros", () => {
    const r = transactions.filter((t) => t.category === "FOOD_AND_DRINK" && !t.pending);
    expect(sum(r)).toBe(516.33);
    expect(r).toHaveLength(3);
  });
  it("separa transporte pendente", () => {
    expect(sum(transactions.filter((t) => t.category === "TRANSPORTATION" && !t.pending))).toBe(
      11.73,
    );
    expect(sum(transactions.filter((t) => t.pending))).toBe(5.4);
  });
  it("positivos são saídas confirmadas", () => {
    const r = transactions.filter((t) => !t.pending && t.amount > 0);
    expect(sum(r)).toBe(5299.46);
    expect(r).toHaveLength(13);
  });
  it("negativos são entradas", () =>
    expect(-sum(transactions.filter((t) => !t.pending && t.amount < 0))).toBe(504.22));
  it("exclui dívidas e transferências do consumo", () => {
    expect(sum(transactions.filter((t) => t.category === "LOAN_PAYMENTS"))).toBe(2103.5);
    expect(sum(transactions.filter((t) => t.category === "TRANSFER_OUT"))).toBe(1000);
    expect(sum(transactions.filter(isConsumption))).toBe(2195.96);
  });
  it("filtra cartão em setembro", async () => {
    const a = await answerQuestion("transações do cartão em setembro");
    expect(a.rows).toHaveLength(5);
    expect(
      a.rows.every((t) => t.date.startsWith("2026-09") && ["cc", "bcc"].includes(t.account)),
    ).toBe(true);
  });
  it("mostra cinco recentes", async () =>
    expect((await answerQuestion("Ver minhas últimas transações")).rows).toHaveLength(5));
  it("não substitui o ano pedido pelo ano da amostra", async () =>
    expect((await answerQuestion("transações em setembro de 2025")).rows).toHaveLength(0));
  it("rejeita datas inválidas", async () =>
    expect((await answerQuestion("transações de 31/02/2026")).kind).toBe("text"));
  it("rejeita períodos invertidos", async () =>
    expect((await answerQuestion("transações de 25/09/2026 a 01/09/2026")).kind).toBe("text"));
  it("trata conjunto vazio", async () =>
    expect((await answerQuestion("transações em julho")).rows).toHaveLength(0));
  it("não executa pagamentos", async () =>
    expect((await answerQuestion("pague minha fatura")).kind).toBe("text"));
  it("não prevê dados", async () =>
    expect((await answerQuestion("quanto vou gastar mês que vem?")).kind).toBe("text"));
});
