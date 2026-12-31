"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { salon } from "@/lib/salon";
import { ChatIcon, CloseIcon, SendIcon } from "./Icons";
import { SiteAudio } from "./SiteAudio";

type ChatMessage = { id?: string; sender: "guest" | "room"; body: string };

const storageKey = "scissor-chat-id";
const tokenKey = "scissor-chat-token";
const pendingPrefix = "pending-";
const welcomeMessage: ChatMessage = {
  sender: "room",
  body: "Welcome to The Scissor Room. Chat replies are available from 10:30 AM to 7:30 PM India time.",
};

export function ChatWindow() {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([welcomeMessage]);
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const messageCount = useRef(0);
  const conversationIdRef = useRef<string | null>(null);
  const guestTokenRef = useRef<string | null>(null);
  const sendChain = useRef(Promise.resolve());

  useEffect(() => {
    const saved = window.localStorage.getItem(storageKey);
    const savedToken = window.localStorage.getItem(tokenKey);
    if (saved && savedToken) {
      conversationIdRef.current = saved;
      guestTokenRef.current = savedToken;
      setConversationId(saved);
    } else {
      window.localStorage.removeItem(storageKey);
      window.localStorage.removeItem(tokenKey);
    }
  }, []);

  useEffect(() => {
    if (!open || messages.length === messageCount.current) return;
    messageCount.current = messages.length;
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, open]);

  useEffect(() => {
    if (!open || !conversationId) return;
    let cancelled = false;
    let inFlight = false;

    async function refresh() {
      if (inFlight || document.hidden) return;
      inFlight = true;
      try {
        const response = await fetch(`/api/chat?conversationId=${encodeURIComponent(conversationId ?? "")}`, {
          headers: guestTokenRef.current ? { "x-chat-guest": guestTokenRef.current } : undefined,
        });
        if (!response.ok || cancelled) return;
        const body = (await response.json()) as { messages?: ChatMessage[]; cleared?: boolean };
        if (body.cleared) {
          window.localStorage.removeItem(storageKey);
          window.localStorage.removeItem(tokenKey);
          conversationIdRef.current = null;
          guestTokenRef.current = null;
          setConversationId(null);
          setMessages([welcomeMessage]);
          setDraft("");
          setError("");
          return;
        }
        if (!body.messages?.length) return;
        setMessages((current) => mergeServerMessages(current, body.messages ?? []));
      } finally {
        inFlight = false;
      }
    }

    void refresh();
    const timer = window.setInterval(() => void refresh(), 4000);
    const onVisible = () => {
      if (!document.hidden) void refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [open, conversationId]);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const pendingId = `${pendingPrefix}${crypto.randomUUID()}`;
    setError("");
    setDraft("");
    setMessages((current) => [...current, { id: pendingId, sender: "guest", body: text }]);
    sendChain.current = sendChain.current.then(() => persistMessage(text, pendingId)).catch(() => undefined);
  }

  async function persistMessage(text: string, pendingId: string) {
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          conversationId: conversationIdRef.current,
          guestToken: guestTokenRef.current,
          text,
        }),
      });
      const body = (await response.json()) as {
        conversationId?: string;
        guestToken?: string;
        messages?: ChatMessage[];
        error?: string;
      };
      if (!response.ok || !body.conversationId || !body.guestToken) {
        setMessages((current) => current.filter((message) => message.id !== pendingId));
        setDraft((current) => current || text);
        setError(body.error || "Could not send this message.");
        return;
      }
      conversationIdRef.current = body.conversationId;
      guestTokenRef.current = body.guestToken;
      window.localStorage.setItem(storageKey, body.conversationId);
      window.localStorage.setItem(tokenKey, body.guestToken);
      setConversationId(body.conversationId);
      setMessages((current) => {
        const remainingPending = current.filter((message) => isPending(message) && message.id !== pendingId);
        return [...(body.messages ?? []), ...remainingPending];
      });
    } catch {
      setMessages((current) => current.filter((message) => message.id !== pendingId));
      setDraft((current) => current || text);
      setError("Could not send this message.");
    }
  }

  return (
    <>
      <div className="float-actions" data-testid="float-actions">
        <SiteAudio />
        <button
          type="button"
          className="chat-fab btn btn-primary"
          onClick={() => setOpen(true)}
          aria-label="Open chat"
          data-testid="open-chat"
        >
          <ChatIcon />
        </button>
      </div>

      {open && (
        <div
          className="fixed inset-x-3 bottom-20 z-50 md:inset-auto md:right-6 md:bottom-20 md:w-[380px]"
          data-testid="chat-window"
        >
          <div className="card flex h-[min(70dvh,520px)] flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b px-4 py-3" style={{ borderColor: "var(--line)" }}>
              <div>
                <p className="font-semibold">The Scissor Room</p>
                <p className="text-xs text-[var(--muted)]">Replies 10:30 AM–7:30 PM India time</p>
              </div>
              <button type="button" className="btn btn-ghost min-h-10 px-3" onClick={() => setOpen(false)}>
                <CloseIcon />
                Close
              </button>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.map((message, index) => (
                <div
                  key={message.id ?? index}
                  className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
                    message.sender === "guest" ? "ml-auto bg-[var(--accent)] text-[#071014]" : "bg-[var(--bg-soft)]"
                  }`}
                >
                  {message.body}
                </div>
              ))}
              <div ref={endRef} />
            </div>
            <form className="flex gap-2 border-t p-3" style={{ borderColor: "var(--line)" }} onSubmit={onSubmit}>
              <input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Write a message"
                aria-label="Chat message"
              />
              <button className="btn btn-primary min-h-11 px-4" type="submit">
                <SendIcon />
                Send
              </button>
            </form>
            {error && <p className="px-4 pb-2 text-sm text-red-400">{error}</p>}
            <a
              className="border-t px-4 py-3 text-center text-sm text-[var(--accent)]"
              style={{ borderColor: "var(--line)" }}
              href={salon.whatsapp}
              target="_blank"
              rel="noreferrer"
            >
              Continue on WhatsApp
            </a>
          </div>
        </div>
      )}
    </>
  );
}

function isPending(message: ChatMessage) {
  return Boolean(message.id?.startsWith(pendingPrefix));
}

function sameMessages(current: ChatMessage[], next: ChatMessage[]) {
  if (current.length !== next.length) return false;
  return current.every((message, index) => message.id === next[index]?.id && message.body === next[index]?.body);
}

function mergeServerMessages(current: ChatMessage[], server: ChatMessage[]) {
  const pending = current.filter(isPending);
  if (!pending.length) return sameMessages(current, server) ? current : server;
  const confirmedGuests = current.filter((message) => message.sender === "guest" && !isPending(message)).length;
  const serverGuests = server.filter((message) => message.sender === "guest").length;
  const absorbed = Math.max(0, serverGuests - confirmedGuests);
  return [...server, ...pending.slice(absorbed)];
}
