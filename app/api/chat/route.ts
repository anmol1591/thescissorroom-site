import { NextResponse } from "next/server";
import {
  conversationExists,
  guestOwnsConversation,
  isConversationId,
  listMessages,
  saveGuestMessage,
} from "@/lib/chat";
import { clientIp, rateLimitResponse, takeRateLimit } from "@/lib/rate-limit";

const WINDOW_MS = 15 * 60 * 1000;

export async function GET(request: Request) {
  const limited = takeRateLimit(`chat-get:${clientIp(request)}`, 180, WINDOW_MS);
  if (!limited.ok) return rateLimitResponse(limited.retryAfter);

  const conversationId = new URL(request.url).searchParams.get("conversationId") ?? "";
  const guestToken = request.headers.get("x-chat-guest") ?? "";
  if (!isConversationId(conversationId)) {
    return NextResponse.json({ messages: [], cleared: false });
  }
  if (!(await conversationExists(conversationId))) {
    return NextResponse.json({ conversationId, messages: [], cleared: true });
  }
  if (!(await guestOwnsConversation(conversationId, guestToken))) {
    return NextResponse.json({ messages: [], cleared: true });
  }
  const messages = await listMessages(conversationId);
  return NextResponse.json({ conversationId, messages, cleared: false });
}

export async function POST(request: Request) {
  const limited = takeRateLimit(`chat-post:${clientIp(request)}`, 30, WINDOW_MS);
  if (!limited.ok) return rateLimitResponse(limited.retryAfter);

  let conversationId: string | null = null;
  let guestToken: string | null = null;
  let text = "";
  try {
    const body = (await request.json()) as {
      conversationId?: unknown;
      guestToken?: unknown;
      text?: unknown;
    };
    conversationId = typeof body.conversationId === "string" ? body.conversationId : null;
    guestToken = typeof body.guestToken === "string" ? body.guestToken : null;
    text = typeof body.text === "string" ? body.text : "";
  } catch {
    return NextResponse.json({ error: "Write a message." }, { status: 400 });
  }

  try {
    const saved = await saveGuestMessage(conversationId, guestToken, text);
    return NextResponse.json(saved);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not send this message.";
    const status = message.startsWith("Write") || message.startsWith("Keep") ? 400 : 500;
    return NextResponse.json(
      { error: status === 400 ? message : "Could not send this message." },
      { status },
    );
  }
}
