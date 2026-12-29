import { NextResponse } from "next/server";
import { cancelBooking, isBookingId, listBookings, markBookingDone } from "@/lib/booking";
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
