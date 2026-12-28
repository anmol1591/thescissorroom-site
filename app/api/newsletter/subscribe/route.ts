import { NextResponse } from "next/server";
import { mailConfigured, publicOrigin, sendWelcomeEmail, unsubscribeUrl } from "@/lib/mail";
import { saveSubscriber } from "@/lib/subscribers";

export async function POST(request: Request) {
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
    return NextResponse.json({ error: message }, { status });
  }

  if (!saved.alreadySubscribed && mailConfigured()) {
    try {
      await sendWelcomeEmail(
        saved.subscriber.email,
        unsubscribeUrl(publicOrigin(request), saved.subscriber.unsubscribe_token),
      );
    } catch {
      // Keep the saved subscription even if the welcome email cannot be sent.
    }
  }

  return NextResponse.json({ ok: true });
}
