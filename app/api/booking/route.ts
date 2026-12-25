import { NextResponse } from "next/server";
import { customerConfirmation, markBookingEmailed, parseBooking, saveBooking } from "@/lib/booking";
import { mailConfigured, sendBookingEmails } from "@/lib/mail";

export async function POST(request: Request) {
  let booking;
  try {
    booking = parseBooking(await request.json());
  } catch (error) {
    const message = error instanceof Error ? error.message : "Please check the booking form.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  let id = "";
  try {
    id = await saveBooking(booking);
  } catch {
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
