"use client";

import { FormEvent, useEffect, useState } from "react";
import { SendIcon, TrashIcon } from "./Icons";

type Conversation = {
  id: string;
  updated_at: string;
  last_message: string | null;
  message_count: number;
};

type Message = {
  id: string;
  sender: "guest" | "room";
  body: string;
  created_at: string;
};

export function ChatInbox() {
  const [key, setKey] = useState("");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  async function loadInbox(nextKey = key) {
    const response = await fetch(`/api/chat/inbox${nextKey ? `?key=${encodeURIComponent(nextKey)}` : ""}`);
    const body = (await response.json()) as { conversations?: Conversation[]; error?: string };
    if (!response.ok) {
      setError(body.error || "Could not open the inbox.");
      return;
    }
    setError("");
    setConversations(body.conversations ?? []);
  }

  async function openConversation(id: string) {
    setActiveId(id);
    const response = await fetch(
      `/api/chat/inbox?conversationId=${encodeURIComponent(id)}${key ? `&key=${encodeURIComponent(key)}` : ""}`,
    );
    const body = (await response.json()) as { messages?: Message[]; error?: string };
    if (!response.ok) {
      setError(body.error || "Could not open this conversation.");
      return;
    }
    setMessages(body.messages ?? []);
  }

  useEffect(() => {
    void loadInbox("");
  }, []);

  async function onReply(event: FormEvent) {
    event.preventDefault();
    if (!activeId || !draft.trim()) return;
    const response = await fetch(`/api/chat/inbox${key ? `?key=${encodeURIComponent(key)}` : ""}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ conversationId: activeId, text: draft }),
    });
    const body = (await response.json()) as { messages?: Message[]; error?: string };
    if (!response.ok) {
      setError(body.error || "Could not send this reply.");
      return;
    }
    setDraft("");
    setError("");
    setMessages(body.messages ?? []);
    await loadInbox();
  }

  async function clearChat() {
    if (!activeId) return;
    const confirmed = window.confirm("Clear this chat from the inbox and the visitor chat window?");
    if (!confirmed) return;
    const response = await fetch(
      `/api/chat/inbox?conversationId=${encodeURIComponent(activeId)}${key ? `&key=${encodeURIComponent(key)}` : ""}`,
      { method: "DELETE" },
    );
    const body = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(body.error || "Could not clear this chat.");
      return;
    }
    setActiveId(null);
    setMessages([]);
    setDraft("");
    setError("");
    await loadInbox();
  }

  return (
    <main className="section">
      <div className="shell grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="kicker">Chat inbox</p>
          <h1 className="display mt-3 text-5xl">Messages from the site.</h1>
          <p className="mt-4 text-[var(--muted)]">
            Chat messages are saved here. Replies can be sent from 9 AM to 8 PM India time.
          </p>
          <form
            className="mt-6 grid gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              void loadInbox(key);
            }}
          >
            <label className="grid gap-2 text-sm">
              Inbox key
              <input value={key} onChange={(event) => setKey(event.target.value)} placeholder="Leave blank on this local preview" />
            </label>
            <button className="btn btn-primary" type="submit">
              Open inbox
            </button>
          </form>
          {error && <p className="mt-4 text-red-400">{error}</p>}
          <div className="mt-6 grid gap-3">
            {conversations.map((conversation) => (
              <button
                key={conversation.id}
                type="button"
                className="card p-4 text-left"
                onClick={() => void openConversation(conversation.id)}
              >
                <p className="text-sm text-[var(--muted)]">{conversation.message_count} messages</p>
                <p className="mt-2">{conversation.last_message}</p>
              </button>
            ))}
          </div>
        </div>
        <div className="card flex min-h-[28rem] flex-col p-4">
          {activeId ? (
            <>
              <div className="flex-1 space-y-3 overflow-y-auto">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
                      message.sender === "guest" ? "bg-[var(--bg-soft)]" : "ml-auto bg-[var(--accent)] text-[#071014]"
                    }`}
                  >
                    {message.body}
                  </div>
                ))}
              </div>
              <form className="mt-4 flex gap-2" onSubmit={onReply}>
                <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Write a reply" />
                <button className="btn btn-primary min-h-11 px-4" type="submit">
                  <SendIcon />
                  Reply
                </button>
              </form>
              <button className="btn btn-ghost mt-3" type="button" onClick={() => void clearChat()}>
                <TrashIcon />
                Clear chat
              </button>
            </>
          ) : (
            <p className="text-[var(--muted)]">Choose a conversation to read it.</p>
          )}
        </div>
      </div>
    </main>
  );
}
