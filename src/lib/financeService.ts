export type Account = {
  id: string;
  name: string;
  type: string;
  current: number;
  available: number | null;
  currency: string;
  kind: "deposit" | "credit";
};
export type Transaction = {
  date: string;
  name: string;
  account: string;
  amount: number;
  category: string;
  pending: boolean;
};
export const accounts: Account[] = [
  {
    id: "chk",
    name: "Plaid Checking",
    type: "Conta corrente",
    current: 110,
    available: 100,
    currency: "USD",
    kind: "deposit",
  },
  {
    id: "sav",
    name: "Plaid Saving",
    type: "Poupança",
    current: 210,
    available: 200,
    currency: "USD",
    kind: "deposit",
  },
  {
    id: "cc",
    name: "Plaid Credit Card",
    type: "Cartão de crédito",
    current: 410,
    available: null,
    currency: "USD",
    kind: "credit",
  },
  {
    id: "bcc",
    name: "Plaid Business Credit Card",
    type: "Cartão empresarial",
    current: 5020,
    available: 4980,
    currency: "USD",
    kind: "credit",
  },
];
export const transactions: Transaction[] = [
  {
    date: "2026-09-25",
    name: "Uber 092515 SF**POOL**",
    account: "chk",
    amount: 5.4,
    category: "TRANSPORTATION",
    pending: true,
  },
  {
    date: "2026-09-24",
    name: "Uber 072515 SF**POOL**",
    account: "chk",
    amount: 6.33,
    category: "TRANSPORTATION",
    pending: false,
  },
  {
    date: "2026-09-21",
    name: "Tectra Inc",
    account: "cc",
    amount: 500,
    category: "ENTERTAINMENT",
    pending: false,
  },
  {
    date: "2026-09-20",
    name: "AUTOMATIC PAYMENT - THANK",
    account: "cc",
    amount: 2078.5,
    category: "LOAN_PAYMENTS",
    pending: false,
  },
  {
    date: "2026-09-20",
    name: "KFC",
    account: "cc",
    amount: 500,
    category: "FOOD_AND_DRINK",
    pending: false,
  },
  {
    date: "2026-09-20",
    name: "Madison Bicycle Shop",
    account: "cc",
    amount: 500,
    category: "GENERAL_MERCHANDISE",
    pending: false,
  },
  {
    date: "2026-09-15",
    name: "McDonald's",
    account: "chk",
    amount: 12,
    category: "FOOD_AND_DRINK",
    pending: false,
  },
  {
    date: "2026-09-14",
    name: "Starbucks",
    account: "chk",
    amount: 4.33,
    category: "FOOD_AND_DRINK",
    pending: false,
  },
  {
    date: "2026-09-12",
    name: "United Airlines",
    account: "bcc",
    amount: 500,
    category: "TRAVEL",
    pending: false,
  },
  {
    date: "2026-09-10",
    name: "CREDIT CARD 3333 PAYMENT *//",
    account: "chk",
    amount: 25,
    category: "LOAN_PAYMENTS",
    pending: false,
  },
  {
    date: "2026-09-08",
    name: "INTRST PYMNT",
    account: "sav",
    amount: -4.22,
    category: "INCOME",
    pending: false,
  },
  {
    date: "2026-09-05",
    name: "Uber 063015 SF**POOL**",
    account: "chk",
    amount: 5.4,
    category: "TRANSPORTATION",
    pending: false,
  },
  {
    date: "2026-09-01",
    name: "CD DEPOSIT .INITIAL.",
    account: "sav",
    amount: 1000,
    category: "TRANSFER_OUT",
    pending: false,
  },
  {
    date: "2026-08-28",
    name: "Touchstone Climbing",
    account: "cc",
    amount: 78.5,
    category: "ENTERTAINMENT",
    pending: false,
  },
  {
    date: "2026-08-25",
    name: "SparkFun",
    account: "chk",
    amount: 89.4,
    category: "GENERAL_MERCHANDISE",
    pending: false,
  },
  {
    date: "2026-08-22",
    name: "United Airlines",
    account: "bcc",
    amount: -500,
    category: "TRANSFER_IN",
    pending: false,
  },
];
export const categories: Record<string, string> = {
  TRANSPORTATION: "Transporte",
  ENTERTAINMENT: "Lazer",
  LOAN_PAYMENTS: "Pagamento de dívidas",
  FOOD_AND_DRINK: "Alimentação e bebidas",
  GENERAL_MERCHANDISE: "Mercadorias em geral",
  TRAVEL: "Viagens",
  INCOME: "Rendimentos",
  TRANSFER_OUT: "Transferência de saída",
  TRANSFER_IN: "Transferência de entrada (estorno)",
};
export const money = (n: number | null) =>
  n === null
    ? "Não informado"
    : `US$ ${n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const dateLabel = (date: string) => date.split("-").reverse().join("/");
export const sum = (rows: Transaction[]) =>
  rows.reduce((total, t) => total + Math.round(t.amount * 100), 0) / 100;
export const isConsumption = (t: Transaction) =>
  t.amount > 0 &&
  !t.pending &&
  !["LOAN_PAYMENTS", "TRANSFER_OUT", "TRANSFER_IN"].includes(t.category);
export const financeService = {
  async getAccounts(): Promise<Account[]> {
    return accounts.map((a) => ({ ...a }));
  },
  async getTransactions(start = "2026-08-22", end = "2026-09-25"): Promise<Transaction[]> {
    return transactions.filter((t) => t.date >= start && t.date <= end).map((t) => ({ ...t }));
  },
};
export type Answer = {
  kind: "accounts" | "balances" | "transactions" | "summary" | "category" | "text";
  text: string;
  accounts: Account[];
  rows: Transaction[];
  scope: string;
  category?: string;
};
const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
export async function answerQuestion(question: string): Promise<Answer> {
  const q = normalize(question);
  const blank: Answer = { kind: "text", text: "", accounts: [], rows: [], scope: "" };
  if (/\b(pagar|pague|transferir|transfira|pix|contratar|emprestar|emprestimo)\b/.test(q))
    return {
      ...blank,
      text: "A Mira só consulta dados nesta demonstração. Não posso fazer pagamentos, transferências ou contratar crédito. Você pode consultar seus saldos ou ver suas transações.",
    };
  if (/score|previs|mes que vem|proximo mes|vou gastar|tempo real|atualiz|hoje|ontem/.test(q))
    return {
      ...blank,
      text: "Não tenho dados para responder a essa pergunta. Esta amostra não permite consultar score, prever gastos ou obter valores atuais. Posso mostrar os saldos da amostra, as transações ou um resumo por categoria.",
    };
  let start = "2026-08-22",
    end = "2026-09-25";
  const months = [
    "janeiro",
    "fevereiro",
    "marco",
    "abril",
    "maio",
    "junho",
    "julho",
    "agosto",
    "setembro",
    "outubro",
    "novembro",
    "dezembro",
  ];
  const month = months.findIndex((m) => q.includes(m));
  const year = q.match(/\b(20\d{2})\b/)?.[1] ?? "2026";
  if (month >= 0) {
    const m = String(month + 1).padStart(2, "0");
    start = `${year}-${m}-01`;
    end = `${year}-${m}-${new Date(Number(year), month + 1, 0).getDate()}`;
  }
  const dates = [...q.matchAll(/(\d{2})\/(\d{2})\/(\d{4})/g)].map((m) => `${m[3]}-${m[2]}-${m[1]}`);
  if (dates[0]) {
    start = dates[0];
    end = dates[1] ?? dates[0];
  }
  if (
    dates.some((d) => Number.isNaN(Date.parse(d)) || new Date(d).toISOString().slice(0, 10) !== d)
  )
    return {
      ...blank,
      text: "Essa data não é válida. Use dia/mês/ano, por exemplo 01/09/2026 a 25/09/2026.",
    };
  if (start > end)
    return {
      ...blank,
      text: "O início do período precisa ser anterior ao fim. Tente, por exemplo, transações de 01/09/2026 a 25/09/2026.",
    };
  let ac = await financeService.getAccounts();
  if (q.includes("empresarial") || q.includes("business")) ac = ac.filter((a) => a.id === "bcc");
  else if (q.includes("cartao") || q.includes("cartoes"))
    ac = ac.filter((a) => a.kind === "credit");
  else if (q.includes("poupanca") || q.includes("saving")) ac = ac.filter((a) => a.id === "sav");
  else if (q.includes("corrente") || q.includes("checking")) ac = ac.filter((a) => a.id === "chk");
  let rows = (await financeService.getTransactions(start, end)).filter((t) =>
    ac.some((a) => a.id === t.account),
  );
  const scope = () =>
    `Analisei ${rows.length} transações de ${dateLabel(start)} a ${dateLabel(end)}. ${month < 0 && !dates.length ? "Período completo da amostra." : "Filtro aplicado; dados disponíveis até 25/09/2026."}`;
  if (/saldo|disponivel|divida|limite/.test(q))
    return {
      ...blank,
      kind: "balances",
      accounts: ac,
      text: "Aqui estão seus saldos. Dinheiro em conta e dívidas de cartão ficam separados.",
      scope: `Analisei ${ac.length} contas. Saldos de referência em 25/09/2026 (não representam movimentações do período).`,
    };
  if (/contas/.test(q) && !/transac|extrato|moviment|resum/.test(q))
    return {
      ...blank,
      kind: "accounts",
      accounts: ac,
      text: "Estas são as contas disponíveis na amostra. Todas estão em dólar americano (USD).",
      scope: `Analisei ${ac.length} contas. Referência: 25/09/2026.`,
    };
  let category: string | undefined;
  if (/alimenta|comida|restaurante/.test(q)) category = "FOOD_AND_DRINK";
  else if (/transporte|uber/.test(q)) category = "TRANSPORTATION";
  else if (/viage|viagem/.test(q)) category = "TRAVEL";
  if (category) {
    rows = rows.filter((t) => t.category === category);
    return {
      ...blank,
      kind: "category",
      category,
      rows,
      text: `Vamos olhar suas movimentações em ${categories[category]?.toLowerCase()}. Só as saídas confirmadas entram no total de gastos.`,
      scope: scope(),
    };
  }
  if (/resum|categoria|gasto|moviment/.test(q))
    return {
      ...blank,
      kind: "summary",
      rows,
      text: "Aqui está uma visão das suas movimentações. Transferências e pagamentos de dívidas não são tratados como consumo.",
      scope: scope(),
    };
  if (/transac|extrato/.test(q)) {
    if (/ultim|recente/.test(q)) rows = rows.slice(0, 5);
    return {
      ...blank,
      kind: "transactions",
      rows,
      text: /ultim|recente/.test(q)
        ? "Estas são as cinco transações mais recentes disponíveis."
        : "Estas são as transações do período e das contas solicitadas.",
      scope: scope(),
    };
  }
  return {
    ...blank,
    text: "Não consegui identificar uma consulta disponível nessa pergunta. Experimente “Mostrar minhas contas”, “Consultar meus saldos”, “Transações do cartão em setembro” ou “Quanto gastei com alimentação?”.",
  };
}
