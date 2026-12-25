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
  return minutes >= 9 * 60 && minutes < 20 * 60;
}

export function automaticReply(now = new Date()) {
  if (isChatReplyHours(now)) {
    return "Thanks for writing to The Scissor Room. We have your message and will reply here between 9 AM and 8 PM.";
  }
  return "Thanks for writing. Chat replies are available from 9 AM to 8 PM India time. Your message is saved. You can also WhatsApp the salon.";
}

export async function createConversation() {
  const rows = await sql<{ id: string }>(
    "insert into chat_conversations default values returning id",
  );
  return rows[0].id;
}

export async function conversationExists(id: string) {
  const rows = await sql<{ id: string }>("select id from chat_conversations where id = $1", [id]);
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

export async function saveGuestMessage(conversationId: string | null, body: string) {
  const text = body.trim();
  if (!text) throw new Error("Write a message.");
  if (text.length > 1000) throw new Error("Keep the message under 1000 characters.");

  let id = conversationId && isConversationId(conversationId) ? conversationId : null;
  if (!id || !(await conversationExists(id))) id = await createConversation();

  const previous = await listMessages(id);
  await addMessage(id, "guest", text);
  if (!previous.some((message) => message.sender === "guest")) {
    await addMessage(id, "room", automaticReply());
  }
  return { conversationId: id, messages: await listMessages(id), repliesOpen: isChatReplyHours() };
}

export async function saveStaffReply(conversationId: string, body: string) {
  const text = body.trim();
  if (!isConversationId(conversationId) || !(await conversationExists(conversationId))) {
    throw new Error("Conversation not found.");
  }
  if (!text) throw new Error("Write a reply.");
  if (text.length > 1000) throw new Error("Keep the reply under 1000 characters.");
  if (!isChatReplyHours()) {
    throw new Error("Chat replies can be sent from 9 AM to 8 PM India time.");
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

export function inboxKeyAllowed(provided: string | null) {
  const expected = process.env.CHAT_INBOX_KEY?.trim() ?? "";
  if (!expected) return process.env.NODE_ENV !== "production";
  return Boolean(provided) && provided === expected;
}
