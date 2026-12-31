"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FaCircleInfo,
  FaLeaf,
  FaPaperPlane,
  FaRotateRight,
  FaSeedling,
  FaSpinner,
  FaWandMagicSparkles,
} from "react-icons/fa6";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { formatDate, formatNumber, formatTaka } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const SUGGESTED_QUESTIONS = [
  "Which mango and litchi batches are harvesting this week?",
  "What open harvests are under ৳200/kg for family cooking?",
  "How do I verify that Sundarbans honey is raw and unheated?",
  "Recommend aromatic rice batches from Naogaon or Dinajpur.",
];

const WELCOME_MESSAGE = {
  id: "welcome",
  role: "assistant",
  text: "As-salamu alaykum! Tell me what seasonal produce, district, or budget per kg you are looking for, and I will match you with open harvest batches ready for pre-order.",
  recommendations: [],
};

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function buildHistory(messages) {
  return messages
    .filter((message) => !message.error)
    .map((message) => {
      if (message.role === "user") return { role: "user", text: message.text };
      const titles = (message.recommendations || []).map((batch) => batch.title).filter(Boolean);
      const suffix = titles.length ? `\n[Recommended batches: ${titles.join("; ")}]` : "";
      return { role: "model", text: `${message.text}${suffix}` };
    })
    .slice(-8);
}

function friendlyError(err) {
  const message = String(err?.message || "");
  if (err?.status === 401) {
    return "Your session has expired. Please log in again to keep chatting with the Harvest Assistant.";
  }
  if (err?.status === 403) {
    return "The Harvest Assistant is available for buyer accounts only.";
  }
  if (
    err?.status === 400 ||
    err?.status === 429 ||
    err?.status === 502 ||
    err?.status === 503 ||
    err?.status === 504
  ) {
    return message || "The Harvest Assistant could not answer right now. Please try again in a moment.";
  }
  if (/failed to fetch|network|load failed/i.test(message)) {
    return "I could not reach the Harvest Assistant. Please check your connection and try again.";
  }
  return message && message.length < 220
    ? message
    : "The Harvest Assistant could not answer right now. Please try again in a moment.";
}

function LeafAvatar({ className }) {
  return (
    <span
      className={cn(
        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-container text-primary",
        className,
      )}
    >
      <FaLeaf className="h-3.5 w-3.5" />
    </span>
  );
}

function AssistantBatchCard({ batch }) {
  return (
    <article className="flex flex-col rounded-xl border border-border/80 bg-white p-3 shadow-[0_4px_14px_-6px_rgba(30,35,32,0.14)]">
      <div className="flex gap-3">
        <div className="h-[72px] w-[72px] shrink-0 overflow-hidden rounded-lg bg-surface-low">
          {batch.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={batch.image} alt={batch.title} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <FaSeedling className="h-6 w-6 text-primary/60" />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium text-muted-foreground">
            {batch.district} · {formatDate(batch.harvestDate)}
          </p>
          <h3 className="mt-0.5 line-clamp-2 font-display text-base font-bold leading-snug">
            {batch.title}
          </h3>
          <p className="mt-1 text-xs font-semibold tabular-nums text-foreground/80">
            {formatTaka(batch.pricePerKg)} / kg · {formatNumber(batch.availableKg)} kg left
          </p>
        </div>
      </div>
      <Link
        href={`/batches/${batch._id}`}
        className="mt-3 inline-flex h-9 w-full items-center justify-center rounded-md bg-primary px-3 text-sm font-bold text-on-primary transition-colors hover:bg-primary/90"
      >
        View Details
      </Link>
    </article>
  );
}

function TypingIndicator() {
  return (
    <div className="flex items-start gap-2.5" role="status" aria-live="polite">
      <LeafAvatar className="mt-0.5" />
      <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm bg-surface-low px-4 py-3.5">
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className="h-2 w-2 animate-bounce rounded-full bg-primary/60"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
        <span className="ml-2 text-xs font-medium text-muted-foreground">
          Checking open harvest batches…
        </span>
      </div>
    </div>
  );
}

export function HarvestAssistant() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user || null;
  const role = user?.role || null;
  const isBuyer = Boolean(user) && role === "user";

  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [openCount, setOpenCount] = useState(null);
  const messagesRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    apiFetch("/api/batches?available=true&limit=1", { auth: false })
      .then((data) => {
        if (!cancelled && typeof data?.total === "number") setOpenCount(data.total);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const el = messagesRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  const statusLine =
    typeof openCount === "number"
      ? openCount === 0
        ? "Online · No open harvest batches right now"
        : `Online · Checking ${openCount} open harvest batch${openCount === 1 ? "" : "es"}`
      : "Online · Checking open harvest batches";

  async function sendMessage(rawText, { retry = false } = {}) {
    const text = String(rawText || "").trim();
    if (!text || sending) return;

    if (!user) {
      toast.info("Log in as a buyer to ask the Harvest Assistant");
      router.push("/login?redirect=%2Fai-assistant");
      return;
    }
    if (!isBuyer) {
      toast.info("The Harvest Assistant is available for buyer accounts");
      return;
    }
    if (text.length > 600) {
      toast.error("Please keep your question under 600 characters");
      return;
    }

    const current = messages;
    const base = retry ? current.slice(0, -2) : current;
    const history = buildHistory(base);
    const userMessage = { id: makeId(), role: "user", text };

    setInput("");
    setSending(true);
    setMessages([...base, userMessage]);

    try {
      const data = await apiFetch("/api/ai/chat", {
        method: "POST",
        body: { message: text, history },
      });
      setMessages((prev) => [
        ...prev,
        {
          id: makeId(),
          role: "assistant",
          text: data.reply || "I could not put together an answer that time. Please try again.",
          recommendations: Array.isArray(data.recommendations) ? data.recommendations : [],
        },
      ]);
      if (typeof data.openCount === "number") setOpenCount(data.openCount);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: makeId(),
          role: "assistant",
          error: true,
          text: friendlyError(err),
          retryText: text,
          recommendations: [],
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    sendMessage(input);
  }

  function handleSuggested(question) {
    if (sending) return;
    if (!user) {
      toast.info("Log in as a buyer to ask the Harvest Assistant");
      router.push("/login?redirect=%2Fai-assistant");
      return;
    }
    if (!isBuyer) {
      toast.info("The Harvest Assistant is available for buyer accounts");
      return;
    }
    sendMessage(question);
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
      <div className="inline-flex items-center gap-2 rounded-full bg-accent-container px-3 py-1.5 text-xs font-bold text-on-accent-container">
        <FaWandMagicSparkles className="h-3.5 w-3.5" />
        Live Open-Batch Recommendations
      </div>
      <h1 className="mt-3 text-[2rem] font-bold leading-tight sm:text-5xl">Harvest Assistant</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
        Ask about seasonal Bangladeshi produce, upcoming harvest dates, district origins, or storage
        tips.
      </p>

      <div className="mt-7 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        {/* Chat panel first on mobile */}
        <div className="order-1 min-w-0 lg:order-2">
          <div className="flex h-[600px] flex-col overflow-hidden rounded-lg border border-border/70 bg-white shadow-card sm:h-[640px] lg:h-[700px]">
            <div className="flex items-center justify-between gap-3 border-b border-border/70 bg-surface-low px-4 py-4 sm:px-5">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary">
                  <FaLeaf className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold sm:text-base">
                    KrishiHaat Harvest Assistant
                  </p>
                  <p className="truncate text-xs text-muted-foreground sm:text-sm">{statusLine}</p>
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary-container px-3 py-1 text-xs font-bold text-primary">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                Live
              </span>
            </div>

            <div
              ref={messagesRef}
              className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5"
              aria-live="polite"
            >
              {messages.map((message) =>
                message.role === "user" ? (
                  <div key={message.id} className="flex justify-end">
                    <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-tr-sm bg-primary px-4 py-3 text-sm leading-6 text-on-primary">
                      {message.text}
                    </div>
                  </div>
                ) : (
                  <div key={message.id} className="flex items-start gap-2.5">
                    <LeafAvatar className="mt-0.5" />
                    <div className="min-w-0 flex-1 space-y-3">
                      <div
                        className={cn(
                          "w-fit max-w-full whitespace-pre-wrap break-words rounded-2xl rounded-tl-sm px-4 py-3 text-sm leading-6",
                          message.error
                            ? "border border-[#F4C7C3] bg-[#FEF2F2] text-[#8C1D18]"
                            : "bg-surface-low text-foreground",
                        )}
                      >
                        <p>{message.text}</p>
                        {message.error && message.retryText && (
                          <button
                            type="button"
                            onClick={() => sendMessage(message.retryText, { retry: true })}
                            disabled={sending}
                            className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#E5B4B0] bg-white px-3 py-1.5 text-xs font-bold text-[#8C1D18] transition-colors hover:bg-[#FEE2E2] disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <FaRotateRight className="h-3 w-3" />
                            Try Again
                          </button>
                        )}
                      </div>
                      {message.recommendations?.length > 0 && (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {message.recommendations.map((batch) => (
                            <AssistantBatchCard key={batch._id} batch={batch} />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ),
              )}
              {sending && <TypingIndicator />}
            </div>

            {isPending ? (
              <div className="border-t border-border/70 bg-surface-low/60 p-3 sm:p-4">
                <div className="flex items-center gap-2">
                  <div className="h-11 flex-1 animate-pulse rounded-md bg-white" />
                  <div className="h-11 w-12 animate-pulse rounded-md bg-primary/30" />
                </div>
              </div>
            ) : !user ? (
              <div className="flex flex-col items-center gap-3 border-t border-border/70 bg-surface-low/60 p-4 text-center sm:flex-row sm:justify-between sm:text-left">
                <p className="text-sm text-muted-foreground">
                  Log in as a buyer to ask the Harvest Assistant about open harvests.
                </p>
                <div className="flex shrink-0 items-center gap-2">
                  <Link href="/login?redirect=%2Fai-assistant">
                    <Button size="sm">Log In</Button>
                  </Link>
                  <Link href="/register">
                    <Button size="sm" variant="outline">
                      Register
                    </Button>
                  </Link>
                </div>
              </div>
            ) : !isBuyer ? (
              <div className="flex flex-col items-center gap-3 border-t border-border/70 bg-surface-low/60 p-4 text-center sm:flex-row sm:justify-between sm:text-left">
                <p className="text-sm text-muted-foreground">
                  The Harvest Assistant is available for buyer accounts. Log in as a buyer to plan
                  your pre-orders.
                </p>
                <Link href={`/dashboard/${role}`} className="shrink-0">
                  <Button size="sm" variant="outline">
                    My Dashboard
                  </Button>
                </Link>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-2 border-t border-border/70 bg-surface-low/60 p-3 sm:p-4"
              >
                <label htmlFor="ai-chat-input" className="sr-only">
                  Ask the Harvest Assistant
                </label>
                <input
                  id="ai-chat-input"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  maxLength={600}
                  disabled={sending}
                  autoComplete="off"
                  placeholder="Ask about seasonal crops, harvest dates, or recipes..."
                  className="h-11 min-w-0 flex-1 rounded-md border border-border bg-white px-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/80 focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:opacity-70"
                />
                <Button
                  type="submit"
                  disabled={sending || !input.trim()}
                  className="h-11 shrink-0 px-4 sm:px-5"
                >
                  <span className="hidden sm:inline">{sending ? "Thinking" : "Send"}</span>
                  {sending ? (
                    <FaSpinner className="h-4 w-4 animate-spin" />
                  ) : (
                    <FaPaperPlane className="h-4 w-4" />
                  )}
                </Button>
              </form>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <aside className="order-2 min-w-0 space-y-4 lg:order-1">
          <div className="rounded-lg border border-border/70 bg-white p-5 shadow-card">
            <h2 className="text-lg font-bold">Suggested Questions</h2>
            <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
              Tap a prompt to ask the Harvest Assistant about currently open batches.
            </p>
            <div className="mt-4 flex flex-col gap-2.5">
              {SUGGESTED_QUESTIONS.map((question) => (
                <button
                  key={question}
                  type="button"
                  onClick={() => handleSuggested(question)}
                  disabled={sending}
                  className="cursor-pointer rounded-xl border border-border bg-surface-low px-4 py-3 text-left text-sm font-medium leading-6 text-foreground transition-colors hover:border-primary/40 hover:bg-primary-container/50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-lg border border-border/70 bg-surface-low/70 p-4">
            <FaCircleInfo className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <p className="text-sm leading-6 text-muted-foreground">
              Recommendations reflect live remaining kg across verified farmer groups. Final
              pricing and delivery charges are confirmed on each batch page.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
