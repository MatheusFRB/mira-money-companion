import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  ChartNoAxesColumnIncreasing,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  CreditCard,
  History,
  Menu,
  MessageSquare,
  Plus,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import { answerQuestion, type Answer } from "../lib/financeService";
import { FinanceAnswer } from "../components/finance-answer";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mirante · Suas finanças, com clareza" },
      {
        name: "description",
        content:
          "Converse com a Mira e entenda suas contas, saldos e movimentações em uma demonstração com dados fictícios.",
      },
      { property: "og:title", content: "Mirante · Suas finanças, com clareza" },
      {
        property: "og:description",
        content: "Um novo olhar para suas finanças. Demonstração educacional com dados fictícios.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});
type Message = { id: string; role: "user" | "assistant"; text: string; answer?: Answer };
type Conversation = { id: string; title: string; messages: Message[] };
const suggestions = [
  { text: "Mostrar minhas contas", caption: "Conheça suas contas e tipos", icon: Wallet },
  { text: "Consultar meus saldos", caption: "Disponível, dívidas e limites", icon: CreditCard },
  { text: "Ver minhas últimas transações", caption: "Suas movimentações recentes", icon: History },
  {
    text: "Quanto gastei com alimentação?",
    caption: "Entenda seus gastos por categoria",
    icon: ChartNoAxesColumnIncreasing,
  },
];
function Mark({ small = false }: { small?: boolean }) {
  return (
    <span className={`brand-mark ${small ? "small" : ""}`} aria-hidden="true">
      M<span />
    </span>
  );
}
function Index() {
  const [conversations, setConversations] = useState<Conversation[]>([]),
    [active, setActive] = useState<string | null>(null),
    [input, setInput] = useState(""),
    [loading, setLoading] = useState(false),
    [ready, setReady] = useState(false),
    [sidebar, setSidebar] = useState(false),
    [storageError, setStorageError] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const conversation = conversations.find((c) => c.id === active);
  const messages = conversation?.messages ?? [];
  useEffect(() => {
    try {
      const saved = localStorage.getItem("mirante-conversations");
      if (saved) {
        const data: unknown = JSON.parse(saved);
        if (Array.isArray(data)) {
          const valid = data.filter(
            (c): c is Conversation =>
              typeof c === "object" &&
              c !== null &&
              typeof c.id === "string" &&
              typeof c.title === "string" &&
              Array.isArray(c.messages) &&
              c.messages.every(
                (m: Message) =>
                  m && typeof m.text === "string" && ["user", "assistant"].includes(m.role),
              ),
          );
          setConversations(valid);
        }
      }
    } catch {
      setStorageError(true);
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem("mirante-conversations", JSON.stringify(conversations));
      } catch {
        setStorageError(true);
      }
  }, [conversations, ready]);
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, loading]);
  function select(id: string | null) {
    setActive(id);
    setInput("");
    setSidebar(false);
  }
  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading || !ready) return;
    const id = active ?? crypto.randomUUID();
    setActive(id);
    setInput("");
    setLoading(true);
    const user: Message = { id: crypto.randomUUID(), role: "user", text: trimmed };
    setConversations((prev) =>
      prev.some((c) => c.id === id)
        ? prev.map((c) => (c.id === id ? { ...c, messages: [...c.messages, user] } : c))
        : [{ id, title: trimmed, messages: [user] }, ...prev],
    );
    try {
      await new Promise((resolve) => setTimeout(resolve, 550));
      const answer = await answerQuestion(trimmed);
      const reply: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        text: answer.text,
        answer,
      };
      setConversations((prev) =>
        prev.map((c) => (c.id === id ? { ...c, messages: [...c.messages, reply] } : c)),
      );
    } catch {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === id
            ? {
                ...c,
                messages: [
                  ...c.messages,
                  {
                    id: crypto.randomUUID(),
                    role: "assistant",
                    text: "Não consegui consultar a amostra agora. Sua pergunta foi mantida no histórico. Tente enviar novamente.",
                  },
                ],
              }
            : c,
        ),
      );
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="app-shell">
      {sidebar && (
        <button
          className="sidebar-backdrop"
          aria-label="Fechar menu"
          onClick={() => setSidebar(false)}
        />
      )}
      <aside className={`sidebar ${sidebar ? "is-open" : ""}`}>
        <a href="/" className="brand">
          <Mark />
          <span>
            mirante<span className="brand-dot">.</span>
          </span>
        </a>
        <div className="workspace-label">SEU ESPAÇO FINANCEIRO</div>
        <button className="nav-selected" onClick={() => setSidebar(false)}>
          <Sparkles size={18} />
          <span>Converse com a Mira</span>
          <span className="nav-dot" />
        </button>
        <button className="new-chat" onClick={() => select(null)} disabled={loading}>
          <Plus size={18} />
          Nova conversa
        </button>
        <div className="history-heading">
          <span>CONVERSAS RECENTES</span>
          <MessageSquare size={14} />
        </div>
        <div className="history-list">
          {conversations.length === 0 ? (
            <p>Suas conversas aparecerão aqui.</p>
          ) : (
            conversations.map((c) => (
              <button
                className={c.id === active ? "active" : ""}
                key={c.id}
                onClick={() => select(c.id)}
                disabled={loading}
              >
                <MessageSquare size={16} />
                <span>{c.title}</span>
                <ChevronRight size={14} />
              </button>
            ))
          )}
        </div>
        <div className="sidebar-bottom">
          <div className="privacy-note">
            <ShieldCheck size={20} />
            <div>
              <strong>Um espaço para explorar</strong>
              <p>Dados fictícios. Nenhuma operação bancária é realizada.</p>
            </div>
          </div>
          <button
            className="help-button"
            onClick={() => send("O que você pode fazer?")}
            disabled={loading}
          >
            <CircleHelp size={17} />
            Sobre esta demonstração
            <ArrowUpRight size={15} />
          </button>
          <div className="profile">
            <span className="profile-avatar">V</span>
            <div>
              <strong>Você</strong>
              <span>Conta de demonstração</span>
            </div>
            <ChevronDown size={16} />
          </div>
        </div>
      </aside>
      <main className="main-panel">
        <header className="topbar">
          <div className="header-title">
            <button
              className="mobile-menu"
              aria-label="Abrir menu"
              onClick={() => setSidebar(true)}
            >
              <Menu size={22} />
            </button>
            <span>Seu assistente financeiro</span>
          </div>
          <span className="demo-badge">
            <span />
            Demonstração · Dados fictícios
          </span>
        </header>
        <div className="conversation-header">
          <div className="mira-identity">
            <Mark small />
            <div>
              <strong>
                Mira <span>ASSISTENTE MIRANTE</span>
              </strong>
              <p>Um novo olhar para suas finanças.</p>
            </div>
          </div>
          <span className="reference-date">Dados de 25/09/2026</span>
          <button
            className="mobile-new"
            aria-label="Nova conversa"
            onClick={() => select(null)}
            disabled={loading}
          >
            <Plus size={20} />
          </button>
        </div>
        <div className="chat-scroll" ref={scrollRef}>
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-symbol">
                <Mark />
                <span className="sparkle">
                  <Sparkles size={16} />
                </span>
              </div>
              <span className="eyebrow">MAIS CLAREZA. MENOS COMPLICAÇÃO.</span>
              <h1>
                Suas finanças,
                <br />
                <span>em uma boa conversa.</span>
              </h1>
              <p className="greeting">
                Olá! Sou a Mira. O que você quer entender
                <br className="desktop-break" /> sobre suas finanças?
              </p>
              <div className="suggestions">
                {suggestions.map((s) => (
                  <button key={s.text} onClick={() => send(s.text)} disabled={!ready || loading}>
                    <span className="suggestion-icon">
                      <s.icon size={20} />
                    </span>
                    <div>
                      <strong>{s.text}</strong>
                      <span>{s.caption}</span>
                    </div>
                    <ArrowUpRight size={17} />
                  </button>
                ))}
              </div>
              <button
                className="summary-suggestion"
                onClick={() => send("Resumir minhas movimentações")}
                disabled={!ready || loading}
              >
                <Sparkles size={15} />
                Resumir minhas movimentações
                <ChevronRight size={15} />
              </button>
              <div className="welcome-note">
                <ShieldCheck size={15} />
                <span>Aqui, você consulta e entende. Sem movimentar seu dinheiro.</span>
              </div>
            </div>
          ) : (
            <div className="messages">
              <div className="chat-start">
                Olá! Sou a Mira. O que você quer entender sobre suas finanças?
              </div>
              {messages.map((m) => (
                <div key={m.id} className={`message ${m.role}`}>
                  <div className="message-avatar">
                    {m.role === "assistant" ? <Mark small /> : "V"}
                  </div>
                  <div className="message-body">
                    <div className="message-name">
                      {m.role === "assistant" ? "Mira" : "Você"}
                      {m.role === "assistant" && <span>ASSISTENTE MIRANTE</span>}
                    </div>
                    {m.answer ? (
                      <FinanceAnswer answer={m.answer} />
                    ) : (
                      <p className="message-text">{m.text}</p>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="loading-message" role="status">
                  <Mark small />
                  <span className="loading-dots">•••</span>Mira está consultando…
                </div>
              )}
            </div>
          )}
        </div>
        <div className="composer-area">
          {storageError && (
            <p className="storage-error" role="alert">
              Não foi possível salvar o histórico neste navegador. A conversa continua disponível
              nesta sessão.
            </p>
          )}
          <form
            className="composer"
            onSubmit={(e) => {
              e.preventDefault();
              void send(input);
            }}
          >
            <textarea
              aria-label="Mensagem para Mira"
              placeholder="Pergunte à Mira sobre suas finanças…"
              value={input}
              rows={1}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  void send(input);
                }
              }}
            />
            <button
              aria-label="Enviar mensagem"
              disabled={!input.trim() || loading || !ready}
              type="submit"
            >
              <ArrowUp size={21} />
            </button>
          </form>
          <div className="composer-hint">
            <span>
              <ShieldCheck size={13} />
              Amostra local · Sem conexão com APIs financeiras
            </span>
            <span>
              Enter para enviar <span className="keycap">↵</span>
            </span>
          </div>
          <p className="legal-note">
            A Mira usa apenas dados fictícios desta demonstração. Não é aconselhamento financeiro.
          </p>
        </div>
      </main>
    </div>
  );
}
