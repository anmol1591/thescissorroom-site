import nodemailer from "nodemailer";
import {
  bookingFromEmail,
  bookingNoReplyNote,
  bookingNotifyEmails,
  bookingSummary,
  customerConfirmation,
  type BookingInput,
} from "@/lib/booking";
import {
  newsletterHtml,
  newsletterImageCid,
  newsletterText,
  type NewsletterDraft,
  type NewsletterImage,
} from "@/lib/newsletter-email";
import { salon } from "@/lib/salon";
import { unsubscribePath } from "@/lib/subscribers";

export function mailConfigured() {
  return Boolean(process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim());
}

export function mailFromAddress() {
  return process.env.SMTP_FROM?.trim() || bookingFromEmail;
}

export function publicOrigin(request: Request) {
  const configured = process.env.SITE_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || request.headers.get("host") || new URL(request.url).host;
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const proto = forwardedProto || (host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https");
  return `${proto}://${host}`;
}

export function unsubscribeUrl(origin: string, token: string) {
  return `${origin.replace(/\/$/, "")}${unsubscribePath(token)}`;
}

function transporter() {
  const port = Number(process.env.SMTP_PORT?.trim() || "465");
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST?.trim() || "smtp.gmail.com",
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER?.trim(),
      pass: process.env.SMTP_PASS?.trim(),
    },
  });
}

export async function sendBookingEmails(booking: BookingInput) {
  if (!mailConfigured()) {
    throw new Error("Email sending is not configured.");
  }

  const from = process.env.SMTP_FROM?.trim() || bookingFromEmail;
  const summary = bookingSummary(booking);
  const mailer = transporter();

  await mailer.sendMail({
    from,
    to: bookingNotifyEmails.join(", "),
    replyTo: booking.email,
    subject: `Booking request from ${booking.name} for ${booking.date} ${booking.time}`,
    text: `A booking request was submitted on the ${salon.name} website.\n\n${summary}`,
  });

  const confirmation = customerConfirmation(booking);
  await mailer.sendMail({
    from,
    to: booking.email,
    subject: confirmation.subject,
    text: `${confirmation.text}\n\n${bookingNoReplyNote}`,
    headers: {
      "Auto-Submitted": "auto-generated",
      "X-Auto-Response-Suppress": "All",
    },
  });
}

function requireMailer() {
  if (!mailConfigured()) {
    throw new Error("Email sending is not configured.");
  }
  return transporter();
}

export async function sendWelcomeEmail(email: string, unsubscribeLink: string) {
  const mailer = requireMailer();
  await mailer.sendMail({
    from: mailFromAddress(),
    to: email,
    subject: `You are subscribed to ${salon.name}`,
    text: [
      "Hi,",
      "",
      `You are subscribed to the ${salon.name} newsletter.`,
      "We will send salon offers and news to this address.",
      "",
      "To unsubscribe, open this link:",
      unsubscribeLink,
      "",
      "Warm regards,",
      "",
      `${salon.name} Team`,
      "",
      salon.phoneDisplay,
    ].join("\n"),
  });
}

export async function sendNewsletterEmail(
  email: string,
  draft: NewsletterDraft,
  origin: string,
  unsubscribeLink: string,
  image?: NewsletterImage,
) {
  const mailer = requireMailer();
  await mailer.sendMail({
    from: mailFromAddress(),
    to: email,
    subject: draft.subject,
    text: newsletterText({
      origin,
      headline: draft.headline,
      message: draft.message,
      unsubscribeLink,
    }),
    html: newsletterHtml({
      origin,
      headline: draft.headline,
      message: draft.message,
      imageSrc: image ? `cid:${newsletterImageCid}` : undefined,
      unsubscribeLink,
    }),
    attachments: image
      ? [
          {
            filename: image.filename,
            content: image.content,
            contentType: image.contentType,
            cid: newsletterImageCid,
          },
        ]
      : undefined,
  });
}
