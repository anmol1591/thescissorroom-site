import { presentationServices } from "@/lib/presentation";
import { salon, services } from "@/lib/salon";
import { isValidEmail, normalizeEmail } from "@/lib/subscribers";
import {
  BOOKING_SLOT_LIMIT,
  BOOKING_SLOT_UNAVAILABLE,
  bookingTimeSlotSet,
  isPastBookingSlot,
  todayInIndia,
} from "@/lib/booking-slots";
import { sql, withTransaction } from "@/lib/db";

export const bookingNotifyEmails = ["thescissorroom@gmail.com", "swamiritika14@gmail.com"] as const;
export const bookingFromEmail = "The Scissor Room <thescissorroom@gmail.com>";
export const bookingNoReplyNote = "This is a no-reply email. Please do not reply to this message.";

export type BookingInput = {
  name: string;
  phone: string;
  email: string;
  services: string[];
  date: string;
  time: string;
  notes: string;
};

export type BookingStatus = "confirmed" | "cancelled" | "done";

export type BookingRecord = {
  id: string;
  name: string;
  phone: string;
  email: string;
  services: string;
  visit_date: string;
  visit_time: string;
  notes: string;
  status: BookingStatus;
  created_at: string;
};

const bookingIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isBookingId(value: string) {
  return bookingIdPattern.test(value);
}

const serviceNames = new Set([
  ...services.map((service) => service.name),
  ...presentationServices.map((service) => service.name),
]);
const timeSlots = bookingTimeSlotSet;

export function parseBooking(body: unknown): BookingInput {
  const data = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const name = typeof data.name === "string" ? data.name.trim() : "";
  const phone = typeof data.phone === "string" ? data.phone.trim() : "";
  const email = typeof data.email === "string" ? normalizeEmail(data.email) : "";
  const chosen = Array.isArray(data.services)
    ? data.services.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean)
    : [];
  const date = typeof data.date === "string" ? data.date.trim() : "";
  const time = typeof data.time === "string" ? data.time.trim() : "";
  const notes = typeof data.notes === "string" ? data.notes.trim() : "";
  const phoneDigits = phone.replace(/\D/g, "");

  if (!name || name.length > 120) throw new Error("Please add your name.");
  if (phoneDigits.length < 10 || phone.length > 30) throw new Error("Please enter a phone number with at least 10 digits.");
  if (!isValidEmail(email)) throw new Error("Please enter a valid email address.");
  if (!chosen.length || chosen.some((service) => !serviceNames.has(service))) {
    throw new Error("Please choose at least one listed service.");
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < todayInIndia()) {
    throw new Error("Please choose today or a later date.");
  }
  if (!timeSlots.has(time)) throw new Error("Please choose a time from 10:30 AM to 7:30 PM.");
  if (isPastBookingSlot(date, time)) throw new Error(BOOKING_SLOT_UNAVAILABLE);
  if (notes.length > 1000) throw new Error("Please keep notes under 1000 characters.");

  return { name, phone, email, services: chosen, date, time, notes };
}

export function bookingSummary(booking: BookingInput) {
  return [
    `Name: ${booking.name}`,
    `Phone: ${booking.phone}`,
    `Email: ${booking.email}`,
    `${booking.services.length === 1 ? "Service" : "Services"}: ${booking.services.join(", ")}`,
    `Date: ${booking.date}`,
    `Time: ${booking.time}`,
    booking.notes ? `Notes: ${booking.notes}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

function formatBookingDay(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

function formatBookingTime(time: string) {
  const [hourText, minute] = time.split(":");
  const hour = Number(hourText);
  const suffix = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 || 12;
  return `${hour12}:${minute} ${suffix}`;
}

export function customerConfirmation(booking: BookingInput) {
  const day = formatBookingDay(booking.date);
  const time = formatBookingTime(booking.time);
  const subject = `Confirmed: Your appointment at ${salon.name} on ${day}`;
  const text = [
    `Hi ${booking.name},`,
    "",
    "Your appointment is confirmed! Here are your details:",
    "",
    `- Service: ${booking.services.join(", ")}`,
    `- Date & Time: ${day} at ${time}`,
    `- Location: ${salon.address}`,
    "",
    "Good to know: Please arrive 5–10 minutes early to relax before we start. If you need to reschedule or cancel, please let us know at least 24 hours in advance.",
    "",
    "We look forward to seeing you!",
    "",
    "Warm regards,",
    "",
    `${salon.name} Team`,
    "",
    salon.phoneDisplay,
  ].join("\n");

  const emailText = text.replace(`- Location: ${salon.address}`, `- Location: ${salon.address}\n  ${salon.mapsUrl}`);

  return { subject, text, emailText };
}

export async function listFullBookingSlots(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return [];
  const rows = await sql<{ visit_time: string }>(
    `select visit_time
     from bookings
     where visit_date = $1 and status in ('confirmed', 'done')
     group by visit_time
     having count(*) >= $2`,
    [date, BOOKING_SLOT_LIMIT],
  );
  return rows.map((row) => row.visit_time);
}

export async function saveBooking(booking: BookingInput) {
  if (isPastBookingSlot(booking.date, booking.time)) {
    throw new Error(BOOKING_SLOT_UNAVAILABLE);
  }
  return withTransaction(async (query) => {
    await query("select pg_advisory_xact_lock(hashtext($1))", [`${booking.date}|${booking.time}`]);
    const counts = await query<{ count: number }>(
      "select count(*)::int as count from bookings where visit_date = $1 and visit_time = $2 and status in ('confirmed', 'done')",
      [booking.date, booking.time],
    );
    if ((counts[0]?.count ?? 0) >= BOOKING_SLOT_LIMIT) {
      throw new Error(BOOKING_SLOT_UNAVAILABLE);
    }
    const rows = await query<{ id: string }>(
      `insert into bookings (name, phone, email, services, visit_date, visit_time, notes, status)
       values ($1, $2, $3, $4, $5, $6, $7, 'confirmed')
       returning id`,
      [booking.name, booking.phone, booking.email, booking.services.join(", "), booking.date, booking.time, booking.notes],
    );
    return rows[0].id;
  });
}

export async function listBookings() {
  return sql<BookingRecord>(
    `select id, name, phone, email, services, visit_date, visit_time, notes, status, created_at
     from bookings
     order by visit_date desc, visit_time desc, created_at desc`,
  );
}

export async function cancelBooking(id: string) {
  if (!isBookingId(id)) return null;
  const rows = await sql<BookingRecord>(
    `update bookings
     set status = 'cancelled'
     where id = $1 and status = 'confirmed'
     returning id, name, phone, email, services, visit_date, visit_time, notes, status, created_at`,
    [id],
  );
  return rows[0] ?? null;
}

export async function markBookingDone(id: string) {
  if (!isBookingId(id)) return null;
  const rows = await sql<BookingRecord>(
    `update bookings
     set status = 'done'
     where id = $1 and status = 'confirmed'
     returning id, name, phone, email, services, visit_date, visit_time, notes, status, created_at`,
    [id],
  );
  return rows[0] ?? null;
}

export async function markBookingEmailed(id: string) {
  await sql("update bookings set emailed = true where id = $1", [id]);
}

export async function clearClosedBookings(status: "done" | "cancelled", date = "") {
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) return 0;
  const rows = date
    ? await sql<{ id: string }>(
        `delete from bookings
         where status = $1 and visit_date = $2
         returning id`,
        [status, date],
      )
    : await sql<{ id: string }>(
        `delete from bookings
         where status = $1
         returning id`,
        [status],
      );
  return rows.length;
}
