import { useEffect, useMemo, useRef, useState } from "react";
import { useChat } from "@tanstack/ai-react";
import { MessageSquare, X, Send, Bot, User, Loader2, Cpu } from "lucide-react";
import { createChatConnection } from "#/lib/chat-engine";

// ── Component ──────────────────────────────────────────────────────────────────

export default function ChatBubble() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Connection is memoised so it's created once per mount
  const connection = useMemo(() => createChatConnection(), []);

  const { messages, sendMessage, isLoading, clear } = useChat({ connection });

  // Scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Focus input when chat opens
  useEffect(() => {
    if (open) requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  async function handleSend() {
    const q = input.trim();
    if (!q || isLoading) return;
    setInput("");
    await sendMessage(q);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <>
      {/* ── Chat window ─────────────────────────────────────────────────────── */}
      {open && (
        <div className="fixed bottom-20 right-4 z-50 flex h-[520px] w-[370px] flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-2xl backdrop-blur-sm sm:right-6">
          {/* Header */}
          <div className="flex shrink-0 items-center justify-between border-b border-[var(--line)] bg-[var(--brand-btn)] px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4 text-white" />
              <span className="text-sm font-semibold text-white">ABAP Assistant</span>
            </div>
            <div className="flex items-center gap-2">
              {messages.length > 0 && (
                <button
                  onClick={clear}
                  className="rounded px-1.5 py-0.5 text-[10px] font-medium text-white/60 hover:bg-white/10 hover:text-white"
                  title="Clear chat"
                >
                  Clear
                </button>
              )}
              <button
                onClick={() => setOpen(false)}
                className="text-white/60 transition hover:text-white"
                aria-label="Close chat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Empty state */}
            {messages.length === 0 && !isLoading && (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--sand)] mb-3">
                  <Bot className="h-6 w-6 text-[var(--brand-btn)]" />
                </div>
                <p className="text-sm font-semibold text-[var(--sea-ink)]">ABAP Assistant</p>
                <p className="mt-1 text-xs text-[var(--sea-ink-soft)] max-w-[240px]">
                  Ask anything about ABAP programming, SAP modules, HANA administration, or the docs.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {[
                    "What are internal tables?",
                    "How does MM procurement work?",
                    "Explain CDS views",
                  ].map(q => (
                    <button
                      key={q}
                      onClick={() => { setInput(q); inputRef.current?.focus(); }}
                      className="rounded-full border border-[var(--line)] bg-[var(--chip-bg)] px-3 py-1 text-[11px] text-[var(--sea-ink-soft)] transition hover:border-[var(--lagoon)] hover:text-[var(--sea-ink)]"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Message list */}
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
              >
                {/* Avatar */}
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                    msg.role === "user"
                      ? "bg-[var(--brand-btn)] text-white"
                      : "bg-[var(--sand)] border border-[var(--line)]"
                  }`}
                >
                  {msg.role === "user" ? (
                    <User className="h-3.5 w-3.5 text-white" />
                  ) : (
                    <Bot className="h-3.5 w-3.5 text-[var(--sea-ink-soft)]" />
                  )}
                </div>

                {/* Bubble */}
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "rounded-tr-sm bg-[var(--brand-btn)] text-white"
                      : "rounded-tl-sm bg-[var(--sand)] text-[var(--sea-ink)]"
                  }`}
                >
                  {msg.parts.map((part, i) =>
                    part.type === "text" ? (
                      <span key={i} className="whitespace-pre-wrap break-words">
                        {part.content}
                      </span>
                    ) : null
                  )}
                </div>
              </div>
            ))}

            {/* Loading indicator */}
            {isLoading && (
              <div className="flex gap-2.5">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--sand)] border border-[var(--line)]">
                  <Bot className="h-3.5 w-3.5 text-[var(--sea-ink-soft)]" />
                </div>
                <div className="rounded-2xl rounded-tl-sm bg-[var(--sand)] px-3.5 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--lagoon)] animate-bounce [animation-delay:0ms]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--lagoon)] animate-bounce [animation-delay:150ms]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--lagoon)] animate-bounce [animation-delay:300ms]" />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="shrink-0 border-t border-[var(--line)] p-3">
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about ABAP…"
                disabled={isLoading}
                className="flex-1 rounded-xl border border-[var(--line)] bg-[var(--foam)] px-3 py-2 text-sm text-[var(--sea-ink)] placeholder:text-[var(--sea-ink-soft)] focus:outline-none focus:ring-1 focus:ring-[var(--lagoon)] disabled:opacity-50"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                aria-label="Send"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-btn)] text-white transition hover:opacity-80 disabled:opacity-40"
              >
                {isLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
            <div className="mt-1.5 flex items-center justify-center gap-1 text-[10px] text-[var(--sea-ink-soft)] opacity-50">
              <Cpu className="h-2.5 w-2.5" />
              <span>Gemma 4 · runs locally in your browser</span>
            </div>
          </div>
        </div>
      )}

      {/* ── Bubble trigger ───────────────────────────────────────────────────── */}
      <button
        onClick={() => setOpen(v => !v)}
        aria-label={open ? "Close AI assistant" : "Open AI assistant"}
        className={`fixed bottom-4 right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition-all hover:scale-105 hover:shadow-xl sm:bottom-6 sm:right-6 ${
          open
            ? "bg-[var(--sea-ink)] text-white"
            : "bg-[var(--brand-btn)] text-white"
        }`}
      >
        {open ? (
          <X className="h-5 w-5" />
        ) : (
          <MessageSquare className="h-5 w-5" />
        )}
        {/* Unread badge — shown when chat is closed and has messages */}
        {!open && messages.length > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3 items-center justify-center rounded-full bg-[var(--lagoon)] ring-2 ring-[var(--bg-base)]" />
        )}
      </button>
    </>
  );
}
