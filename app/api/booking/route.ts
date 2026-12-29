import { NextResponse } from "next/server";
import { customerConfirmation, listFullBookingSlots, markBookingEmailed, parseBooking, saveBooking } from "@/lib/booking";
import { BOOKING_SLOT_UNAVAILABLE, pastBookingSlotsForDate } from "@/lib/booking-slots";
import { mailConfigured, sendBookingEmails } from "@/lib/mail";
import { clientIp, rateLimitResponse, takeRateLimit } from "@/lib/rate-limit";

export async function GET(request: Request) {
  const date = new URL(request.url).searchParams.get("date") ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Please choose a date." }, { status: 400 });
  }
  try {
    return NextResponse.json({
      fullSlots: await listFullBookingSlots(date),
      pastSlots: pastBookingSlotsForDate(date),
    });
  } catch {
    return NextResponse.json({ error: "Could not load time slots." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const limited = takeRateLimit(`booking:${clientIp(request)}`, 5, 15 * 60 * 1000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfter);

  let booking;
  try {
    booking = parseBooking(await request.json());
  } catch (error) {
    const message = error instanceof Error ? error.message : "Please check the booking form.";
    const status = message === BOOKING_SLOT_UNAVAILABLE ? 409 : 400;
    return NextResponse.json({ error: message }, { status });
  }

  let id = "";
  try {
    id = await saveBooking(booking);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === BOOKING_SLOT_UNAVAILABLE) {
      return NextResponse.json({ error: message }, { status: 409 });
    }
    return NextResponse.json({ error: "Could not save this booking." }, { status: 500 });
  }

  const confirmation = customerConfirmation(booking);

  if (!mailConfigured()) {
    return NextResponse.json({
      ok: true,
      emailed: false,
      confirmation: confirmation.text,
      message: "Booking saved. Email sending needs SMTP_USER and SMTP_PASS.",
    });
  }

  try {
    await sendBookingEmails(booking);
    await markBookingEmailed(id);
    return NextResponse.json({ ok: true, emailed: true, confirmation: confirmation.text });
  } catch {
    return NextResponse.json(
      {
        ok: true,
        emailed: false,
        confirmation: confirmation.text,
        message: "Booking saved, but the email could not be sent.",
      },
      { status: 502 },
    );
  }
}
