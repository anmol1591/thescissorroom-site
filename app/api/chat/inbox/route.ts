import { NextResponse } from "next/server";
import {
  clearConversation,
  inboxKeyAllowed,
  isConversationId,
  listConversations,
  listMessages,
  saveStaffReply,
} from "@/lib/chat";

function requestKey(request: Request) {
  const url = new URL(request.url);
  return url.searchParams.get("key") ?? request.headers.get("x-chat-key");
}

export async function GET(request: Request) {
  if (!inboxKeyAllowed(requestKey(request))) {
    return NextResponse.json({ error: "Inbox key required." }, { status: 401 });
  }
  try {
    const conversationId = new URL(request.url).searchParams.get("conversationId") ?? "";
    if (conversationId) {
      if (!isConversationId(conversationId)) {
        return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
      }
      return NextResponse.json({ messages: await listMessages(conversationId) });
    }
    return NextResponse.json({ conversations: await listConversations() });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not open the inbox.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!inboxKeyAllowed(requestKey(request))) {
    return NextResponse.json({ error: "Inbox key required." }, { status: 401 });
  }
  let conversationId = "";
  let text = "";
  try {
    const body = (await request.json()) as { conversationId?: unknown; text?: unknown };
    conversationId = typeof body.conversationId === "string" ? body.conversationId : "";
    text = typeof body.text === "string" ? body.text : "";
  } catch {
    return NextResponse.json({ error: "Write a reply." }, { status: 400 });
  }

  try {
    const messages = await saveStaffReply(conversationId, text);
    return NextResponse.json({ messages });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not send this reply.";
    const status = message.includes("not found") ? 404 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function DELETE(request: Request) {
  if (!inboxKeyAllowed(requestKey(request))) {
    return NextResponse.json({ error: "Inbox key required." }, { status: 401 });
  }
  const conversationId = new URL(request.url).searchParams.get("conversationId") ?? "";
  try {
    await clearConversation(conversationId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not clear this chat.";
    const status = message.includes("not found") ? 404 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
