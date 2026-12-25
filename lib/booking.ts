import { presentationServices } from "@/lib/presentation";
import { salon, services } from "@/lib/salon";
import { isValidEmail, normalizeEmail } from "@/lib/subscribers";
import { sql } from "@/lib/db";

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

const serviceNames = new Set([
  ...services.map((service) => service.name),
  ...presentationServices.map((service) => service.name),
]);
const timeSlots = new Set(
  Array.from({ length: 24 }, (_, index) => {
    const minutes = 9 * 60 + index * 30;
    const hour = String(Math.floor(minutes / 60)).padStart(2, "0");
    const minute = String(minutes % 60).padStart(2, "0");
    return `${hour}:${minute}`;
  }),
);

function todayInIndia() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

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
  if (!timeSlots.has(time)) throw new Error("Please choose a time from 9:00 AM to 8:30 PM.");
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
    `  ${salon.mapsUrl}`,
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

  return { subject, text };
}

export async function saveBooking(booking: BookingInput) {
  const rows = await sql<{ id: string }>(
    `insert into bookings (name, phone, email, services, visit_date, visit_time, notes)
     values ($1, $2, $3, $4, $5, $6, $7)
     returning id`,
    [booking.name, booking.phone, booking.email, booking.services.join(", "), booking.date, booking.time, booking.notes],
  );
  return rows[0].id;
}

export async function markBookingEmailed(id: string) {
  await sql("update bookings set emailed = true where id = $1", [id]);
}
