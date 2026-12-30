export const BOOKING_SLOT_LIMIT = 6;
export const BOOKING_SLOT_UNAVAILABLE = "This time slot is not available.";

function pad(value: number) {
  return String(value).padStart(2, "0");
}

const bookingSlotStart = 9 * 60 + 30;
const bookingSlotEnd = 21 * 60 + 30;

export const bookingTimeSlots = Array.from(
  { length: (bookingSlotEnd - bookingSlotStart) / 30 + 1 },
  (_, index) => {
    const minutes = bookingSlotStart + index * 30;
    return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
  },
);

export const bookingTimeSlotSet = new Set(bookingTimeSlots);

export function indiaNowParts(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "00";
  return {
    date: `${value("year")}-${value("month")}-${value("day")}`,
    minutes: Number(value("hour")) * 60 + Number(value("minute")),
  };
}

export function todayInIndia(now = new Date()) {
  return indiaNowParts(now).date;
}

export function slotMinutes(time: string) {
  const [hourText, minuteText] = time.split(":");
  return Number(hourText) * 60 + Number(minuteText);
}

export function isPastBookingSlot(date: string, time: string, now = new Date()) {
  const current = indiaNowParts(now);
  return date === current.date && slotMinutes(time) < current.minutes;
}

export function pastBookingSlotsForDate(date: string, now = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return [];
  return bookingTimeSlots.filter((slot) => isPastBookingSlot(date, slot, now));
}
