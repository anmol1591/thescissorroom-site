import { NextResponse } from "next/server";
import { mailConfigured, sendWelcomeEmail, siteOrigin, unsubscribeUrl } from "@/lib/mail";
import { clientIp, rateLimitResponse, takeRateLimit } from "@/lib/rate-limit";
import { saveSubscriber } from "@/lib/subscribers";

export async function POST(request: Request) {
  const limited = takeRateLimit(`subscribe:${clientIp(request)}`, 5, 15 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfter);

  let email = "";
  try {
    const body = (await request.json()) as { email?: unknown };
    email = typeof body.email === "string" ? body.email : "";
  } catch {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  let saved;
  try {
    saved = await saveSubscriber(email);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save this email.";
    const status = message === "Enter a valid email address." ? 400 : 500;
    return NextResponse.json(
      { error: status === 400 ? message : "Could not save this email." },
      { status },
    );
  }

  const origin = siteOrigin();
  if (!saved.alreadySubscribed && mailConfigured() && origin) {
    try {
      await sendWelcomeEmail(
        saved.subscriber.email,
        unsubscribeUrl(origin, saved.subscriber.unsubscribe_token),
      );
    } catch {
      // Keep the saved subscription even if the welcome email cannot be sent.
    }
  }

  return NextResponse.json({ ok: true });
}
