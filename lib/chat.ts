import { randomBytes, timingSafeEqual } from "node:crypto";
import { sql } from "@/lib/db";

export type ChatSender = "guest" | "room";

export type ChatMessage = {
  id: string;
  conversation_id: string;
  sender: ChatSender;
  body: string;
  created_at: string;
};

export type ChatConversation = {
  id: string;
  created_at: string;
  updated_at: string;
  last_message: string | null;
  message_count: number;
};

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isConversationId(value: string) {
  return uuidPattern.test(value);
}

export function isChatReplyHours(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? "0");
  const minute = Number(parts.find((part) => part.type === "minute")?.value ?? "0");
  const minutes = hour * 60 + minute;
  return minutes >= 10 * 60 + 30 && minutes < 19 * 60 + 30;
}

export function automaticReply(now = new Date()) {
  if (isChatReplyHours(now)) {
    return "Thanks for writing to The Scissor Room. We have your message and will reply here between 10:30 AM and 7:30 PM.";
  }
  return "Thanks for writing. Chat replies are available from 10:30 AM to 7:30 PM India time. Your message is saved. You can also WhatsApp the salon.";
}

function newGuestToken() {
  return randomBytes(32).toString("hex");
}

export function isGuestToken(value: string) {
  return /^[a-f0-9]{64}$/.test(value);
}

export async function createConversation() {
  const guestToken = newGuestToken();
  const rows = await sql<{ id: string; guest_token: string }>(
    "insert into chat_conversations (guest_token) values ($1) returning id, guest_token",
    [guestToken],
  );
  return { conversationId: rows[0].id, guestToken: rows[0].guest_token };
}

export async function conversationExists(id: string) {
  const rows = await sql<{ id: string }>("select id from chat_conversations where id = $1", [id]);
  return Boolean(rows[0]);
}

export async function guestOwnsConversation(id: string, guestToken: string) {
  if (!isConversationId(id) || !isGuestToken(guestToken)) return false;
  const rows = await sql<{ id: string }>(
    "select id from chat_conversations where id = $1 and guest_token = $2",
    [id, guestToken],
  );
  return Boolean(rows[0]);
}

export async function listMessages(conversationId: string) {
  return sql<ChatMessage>(
    `select id, conversation_id, sender, body, created_at
     from chat_messages
     where conversation_id = $1
     order by created_at asc`,
    [conversationId],
  );
}

export async function addMessage(conversationId: string, sender: ChatSender, body: string) {
  const rows = await sql<ChatMessage>(
    `insert into chat_messages (conversation_id, sender, body)
     values ($1, $2, $3)
     returning id, conversation_id, sender, body, created_at`,
    [conversationId, sender, body],
  );
  await sql("update chat_conversations set updated_at = now() where id = $1", [conversationId]);
  return rows[0];
}

export async function saveGuestMessage(
  conversationId: string | null,
  guestToken: string | null,
  body: string,
) {
  const text = body.trim();
  if (!text) throw new Error("Write a message.");
  if (text.length > 1000) throw new Error("Keep the message under 1000 characters.");

  let id = conversationId && isConversationId(conversationId) ? conversationId : null;
  let token = guestToken && isGuestToken(guestToken) ? guestToken : null;
  if (!id || !token || !(await guestOwnsConversation(id, token))) {
    const created = await createConversation();
    id = created.conversationId;
    token = created.guestToken;
  }

  const previous = await listMessages(id);
  await addMessage(id, "guest", text);
  if (!previous.some((message) => message.sender === "guest")) {
    await addMessage(id, "room", automaticReply());
  }
  return {
    conversationId: id,
    guestToken: token,
    messages: await listMessages(id),
    repliesOpen: isChatReplyHours(),
  };
}

export async function saveStaffReply(conversationId: string, body: string) {
  const text = body.trim();
  if (!isConversationId(conversationId) || !(await conversationExists(conversationId))) {
    throw new Error("Conversation not found.");
  }
  if (!text) throw new Error("Write a reply.");
  if (text.length > 1000) throw new Error("Keep the reply under 1000 characters.");
  if (!isChatReplyHours()) {
    throw new Error("Chat replies can be sent from 10:30 AM to 7:30 PM India time.");
  }
  await addMessage(conversationId, "room", text);
  return listMessages(conversationId);
}

export async function clearConversation(conversationId: string) {
  if (!isConversationId(conversationId) || !(await conversationExists(conversationId))) {
    throw new Error("Conversation not found.");
  }
  await sql("delete from chat_messages where conversation_id = $1", [conversationId]);
  await sql("delete from chat_conversations where id = $1", [conversationId]);
}

export async function listConversations() {
  return sql<ChatConversation>(
    `select c.id, c.created_at, c.updated_at,
            (
              select body from chat_messages m
              where m.conversation_id = c.id
              order by m.created_at desc
              limit 1
            ) as last_message,
            (
              select count(*)::int from chat_messages m
              where m.conversation_id = c.id
            ) as message_count
     from chat_conversations c
     order by c.updated_at desc`,
  );
}

function keysMatch(provided: string, expected: string) {
  const left = Buffer.from(provided);
  const right = Buffer.from(expected);
  if (left.length !== right.length) {
    timingSafeEqual(right, right);
    return false;
  }
  return timingSafeEqual(left, right);
}

export function inboxKeyAllowed(provided: string | null) {
  const expected = process.env.CHAT_INBOX_KEY?.trim() ?? "";
  if (!expected) return process.env.NODE_ENV !== "production";
  return Boolean(provided) && keysMatch(provided ?? "", expected);
}

export function staffRequestKey(request: Request) {
  return request.headers.get("x-chat-key");
}
