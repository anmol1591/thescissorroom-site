import { NextResponse } from "next/server";
import { mailConfigured, sendNewsletterEmail, siteOrigin, unsubscribeUrl } from "@/lib/mail";
import {
  newsletterImageAllowed,
  parseNewsletterDraft,
  type NewsletterImage,
} from "@/lib/newsletter-email";
import { authorizeStaff } from "@/lib/staff-auth";
import { countActiveSubscribers, listActiveSubscribers } from "@/lib/subscribers";

async function readDraft(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  if (contentType.includes("multipart/form-data")) {
    const form = await request.formData();
    const draft = parseNewsletterDraft({
      subject: form.get("subject"),
      headline: form.get("headline"),
      message: form.get("message"),
    });
    const file = form.get("image");
    let image: NewsletterImage | undefined;
    if (file instanceof File && file.size > 0) {
      if (!newsletterImageAllowed(file.type, file.size)) {
        throw new Error("Use a JPG, PNG, WEBP, or GIF image under 2 MB.");
      }
      image = {
        filename: file.name || "newsletter-image",
        contentType: file.type,
        content: Buffer.from(await file.arrayBuffer()),
      };
    }
    return { draft, image };
  }

  const body = (await request.json()) as { subject?: unknown; headline?: unknown; message?: unknown };
  return { draft: parseNewsletterDraft(body), image: undefined };
}

export async function GET(request: Request) {
  const auth = authorizeStaff(request);
  if (!auth.ok) return auth.response;
  try {
    return NextResponse.json({
      mailConfigured: mailConfigured(),
      subscriberCount: await countActiveSubscribers(),
    });
  } catch {
    return NextResponse.json({ error: "Could not open the newsletter page." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = authorizeStaff(request);
  if (!auth.ok) return auth.response;

  let draft;
  let image;
  try {
    ({ draft, image } = await readDraft(request));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Write a subject, headline, and message.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  if (!mailConfigured()) {
    return NextResponse.json(
      {
        error: "Mail is not configured. Set SMTP_USER and SMTP_PASS.",
        mailConfigured: false,
        sent: 0,
        failed: 0,
      },
      { status: 503 },
    );
  }

  const origin = siteOrigin();
  if (!origin) {
    return NextResponse.json({ error: "SITE_URL is not set." }, { status: 503 });
  }

  const subscribers = await listActiveSubscribers();
  let sent = 0;
  let failed = 0;

  for (const subscriber of subscribers) {
    try {
      await sendNewsletterEmail(
        subscriber.email,
        draft,
        origin,
        unsubscribeUrl(origin, subscriber.unsubscribe_token),
        image,
      );
      sent += 1;
    } catch {
      failed += 1;
    }
  }

  return NextResponse.json({
    ok: failed === 0,
    mailConfigured: true,
    sent,
    failed,
    subscriberCount: subscribers.length,
  });
}
