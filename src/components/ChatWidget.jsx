"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatPrice } from "@/components/packages/PackageCard";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

const GREETING = {
  role: "assistant",
  text: "Hi! I am the CaterPro assistant. Tell me about your event (type, guests, budget) and I will suggest packages.",
  greeting: true,
};

const SUGGESTIONS = ["Wedding for 150 guests", "Birthday party under ৳800 per person", "Corporate lunch for 50 people"];

// Happy face licking its lips: lines follow the text color, tongue is orange
function YummyIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M7 9.5q1.5-2 3 0" />
      <path d="M14 9.5q1.5-2 3 0" />
      <path d="M7 14q5 3.5 10 0" />
      <path d="M13 15.7v1a1.8 1.8 0 0 0 3.6 0v-2.4z" fill="#fb923c" stroke="#fb923c" />
    </svg>
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading, open]);

  async function send(text) {
    const message = text.trim();
    if (!message || loading) return;

    // Only real conversation turns go to the AI (not the greeting or error notes)
    const history = messages
      .filter((m) => !m.greeting && !m.error)
      .slice(-10)
      .map((m) => ({ role: m.role, text: String(m.text).slice(0, 1500) }));

    setMessages((prev) => [...prev, { role: "user", text: message }]);
    setInput("");
    setLoading(true);

    try {
      const res = await api("/api/chat", { method: "POST", body: { message, history } });
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: res.data.reply, packages: res.data.packages || [] },
      ]);
    } catch (e) {
      setMessages((prev) => [...prev, { role: "assistant", text: e.message, error: true }]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    send(input);
  }

  const onlyGreeting = messages.length === 1;

  return (
    <div className="fixed bottom-4 right-4 z-50 sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="mb-3 flex h-[32rem] max-h-[75vh] w-[min(92vw,24rem)] flex-col overflow-hidden rounded-2xl border bg-background shadow-2xl"
            role="dialog"
            aria-label="CaterPro assistant"
          >
            <div className="flex items-center justify-between bg-primary px-4 py-3 text-primary-foreground">
              <div className="flex items-center gap-2">
                <YummyIcon className="size-6" />
                <div>
                  <p className="text-sm font-semibold leading-none">CaterPro Assistant</p>
                  <p className="mt-1 text-xs opacity-80">Suggests real packages</p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Close chat" className="rounded p-1 hover:bg-white/20">
                <X className="size-5" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.map((m, i) => (
                <div key={i} className={cn("flex flex-col gap-2", m.role === "user" ? "items-end" : "items-start")}>
                  <div
                    className={cn(
                      "max-w-[85%] whitespace-pre-line rounded-2xl px-3 py-2 text-sm",
                      m.role === "user"
                        ? "rounded-br-sm bg-primary text-primary-foreground"
                        : m.error
                          ? "rounded-bl-sm bg-destructive/10 text-destructive"
                          : "rounded-bl-sm bg-muted"
                    )}
                  >
                    {m.text}
                  </div>

                  {m.packages?.length > 0 && (
                    <div className="w-full max-w-[85%] space-y-2">
                      {m.packages.map((p) => (
                        <Link
                          key={p.id}
                          href={`/packages/${p.id}`}
                          onClick={() => setOpen(false)}
                          className="block rounded-lg border bg-card p-3 text-sm transition-colors hover:bg-accent"
                        >
                          <p className="font-medium">{p.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {p.category} · min {p.minGuests} guests
                          </p>
                          <p className="mt-1 font-semibold text-primary">{formatPrice(p.pricePerPerson)} / person</p>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {onlyGreeting && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => send(s)}
                      className="rounded-full border bg-background px-3 py-1 text-xs hover:bg-accent"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}

              {loading && (
                <div className="flex w-fit gap-1 rounded-2xl rounded-bl-sm bg-muted px-3 py-3" aria-label="Assistant is typing">
                  {[0, 1, 2].map((d) => (
                    <span
                      key={d}
                      className="size-1.5 animate-bounce rounded-full bg-muted-foreground"
                      style={{ animationDelay: `${d * 0.15}s` }}
                    />
                  ))}
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            <form onSubmit={handleSubmit} className="flex gap-2 border-t p-3">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about packages..."
                maxLength={500}
                disabled={loading}
                aria-label="Your message"
              />
              <Button type="submit" size="icon" disabled={loading || !input.trim()} aria-label="Send">
                <Send className="size-4" />
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex justify-end">
        <div className="relative">
          {/* soft light coming out of the button */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2 rounded-full bg-white/40 blur-xl motion-safe:animate-pulse"
          />
          <button
            onClick={() => setOpen((v) => !v)}
            className="relative flex size-14 items-center justify-center overflow-hidden rounded-full border border-white/30 bg-gradient-to-br from-neutral-600 via-neutral-950 to-black text-white shadow-[0_0_24px_rgba(255,255,255,0.45),inset_0_1px_1px_rgba(255,255,255,0.5)] transition-transform hover:scale-105"
            aria-label={open ? "Close chat" : "Open chat assistant"}
            aria-expanded={open}
          >
            {/* glossy highlight */}
            <span
              aria-hidden="true"
              className="absolute inset-x-2 top-1 h-5 rounded-full bg-gradient-to-b from-white/50 to-transparent"
            />
            {open ? <X className="relative size-6" /> : <YummyIcon className="relative size-8 text-red-500" />}
          </button>
        </div>
      </div>
    </div>
  );
}