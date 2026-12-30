import { NextResponse } from "next/server";
import {
  cancelBooking,
  clearClosedBookings,
  isBookingId,
  listBookings,
  markBookingDone,
  parseBooking,
  saveBooking,
} from "@/lib/booking";
import { BOOKING_SLOT_UNAVAILABLE } from "@/lib/booking-slots";
import { authorizeStaff } from "@/lib/staff-auth";

export async function GET(request: Request) {
  const auth = authorizeStaff(request);
  if (!auth.ok) return auth.response;
  try {
    return NextResponse.json({ bookings: await listBookings() });
  } catch {
    return NextResponse.json({ error: "Could not load bookings." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = authorizeStaff(request);
  if (!auth.ok) return auth.response;

  let booking;
  try {
    booking = parseBooking(await request.json());
  } catch (error) {
    const message = error instanceof Error ? error.message : "Please check the booking form.";
    const status = message === BOOKING_SLOT_UNAVAILABLE ? 409 : 400;
    return NextResponse.json({ error: message }, { status });
  }

  try {
    const id = await saveBooking(booking);
    return NextResponse.json({ ok: true, id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === BOOKING_SLOT_UNAVAILABLE) {
      return NextResponse.json({ error: message }, { status: 409 });
    }
    return NextResponse.json({ error: "Could not save this booking." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = authorizeStaff(request);
  if (!auth.ok) return auth.response;

  let status = "";
  let date = "";
  try {
    const body = (await request.json()) as { status?: unknown; date?: unknown };
    status = typeof body.status === "string" ? body.status : "";
    date = typeof body.date === "string" ? body.date.trim() : "";
  } catch {
    return NextResponse.json({ error: "Choose done or cancelled bookings to clear." }, { status: 400 });
  }

  if (status !== "done" && status !== "cancelled") {
    return NextResponse.json({ error: "Choose done or cancelled bookings to clear." }, { status: 400 });
  }
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Please choose a date." }, { status: 400 });
  }

  try {
    const deleted = await clearClosedBookings(status, date);
    return NextResponse.json({ ok: true, deleted });
  } catch {
    return NextResponse.json({ error: "Could not clear these bookings." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = authorizeStaff(request);
  if (!auth.ok) return auth.response;

  let id = "";
  let action = "";
  try {
    const body = (await request.json()) as { id?: unknown; action?: unknown };
    id = typeof body.id === "string" ? body.id : "";
    action = typeof body.action === "string" ? body.action : "";
  } catch {
    return NextResponse.json({ error: "Booking not found." }, { status: 400 });
  }

  if (!isBookingId(id)) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }
  if (action !== "cancel" && action !== "done") {
    return NextResponse.json({ error: "Choose cancel or done." }, { status: 400 });
  }

  try {
    const booking = action === "done" ? await markBookingDone(id) : await cancelBooking(id);
    if (!booking) {
      return NextResponse.json({ error: "This booking is closed." }, { status: 409 });
    }
    return NextResponse.json({ booking });
  } catch {
    return NextResponse.json(
      { error: action === "done" ? "Could not mark this booking done." : "Could not cancel this booking." },
      { status: 500 },
    );
  }
}
