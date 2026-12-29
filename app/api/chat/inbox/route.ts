import { NextResponse } from "next/server";
import {
  clearConversation,
  isConversationId,
  listConversations,
  listMessages,
  saveStaffReply,
} from "@/lib/chat";
import { authorizeStaff } from "@/lib/staff-auth";

export async function GET(request: Request) {
  const auth = authorizeStaff(request);
  if (!auth.ok) return auth.response;
  try {
    const conversationId = new URL(request.url).searchParams.get("conversationId") ?? "";
    if (conversationId) {
      if (!isConversationId(conversationId)) {
        return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
      }
      return NextResponse.json({ messages: await listMessages(conversationId) });
    }
    return NextResponse.json({ conversations: await listConversations() });
  } catch {
    return NextResponse.json({ error: "Could not open the inbox." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = authorizeStaff(request);
  if (!auth.ok) return auth.response;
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
    const safe =
      status === 404 || message.startsWith("Write") || message.startsWith("Keep") || message.startsWith("Chat replies")
        ? message
        : "Could not send this reply.";
    return NextResponse.json({ error: safe }, { status: safe === message ? status : 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = authorizeStaff(request);
  if (!auth.ok) return auth.response;
  const conversationId = new URL(request.url).searchParams.get("conversationId") ?? "";
  try {
    await clearConversation(conversationId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not clear this chat.";
    const status = message.includes("not found") ? 404 : 400;
    return NextResponse.json(
      { error: status === 404 ? "Conversation not found." : "Could not clear this chat." },
      { status },
    );
  }
}
