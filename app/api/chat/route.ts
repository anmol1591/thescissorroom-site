import { NextResponse } from "next/server";
import { conversationExists, isConversationId, listMessages, saveGuestMessage } from "@/lib/chat";

export async function GET(request: Request) {
  const conversationId = new URL(request.url).searchParams.get("conversationId") ?? "";
  if (!isConversationId(conversationId)) {
    return NextResponse.json({ messages: [], cleared: false });
  }
  if (!(await conversationExists(conversationId))) {
    return NextResponse.json({ conversationId, messages: [], cleared: true });
  }
  const messages = await listMessages(conversationId);
  return NextResponse.json({ conversationId, messages, cleared: false });
}

export async function POST(request: Request) {
  let conversationId: string | null = null;
  let text = "";
  try {
    const body = (await request.json()) as { conversationId?: unknown; text?: unknown };
    conversationId = typeof body.conversationId === "string" ? body.conversationId : null;
    text = typeof body.text === "string" ? body.text : "";
  } catch {
    return NextResponse.json({ error: "Write a message." }, { status: 400 });
  }

  try {
    const saved = await saveGuestMessage(conversationId, text);
    return NextResponse.json(saved);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not send this message.";
    const status = message.startsWith("Write") || message.startsWith("Keep") ? 400 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
