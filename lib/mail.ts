import nodemailer from "nodemailer";
import {
  bookingFromEmail,
  bookingNoReplyNote,
  bookingNotifyEmails,
  bookingSummary,
  customerConfirmation,
  type BookingInput,
} from "@/lib/booking";
import { salon } from "@/lib/salon";

export function mailConfigured() {
  return Boolean(process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim());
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
