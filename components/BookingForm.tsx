"use client";

import { FormEvent, useMemo, useRef, useState } from "react";
import { presentationServices } from "@/lib/presentation";
import { salon, services } from "@/lib/salon";
import { DateField, ServiceField, TimeField } from "./BookingPickers";
import { CalendarIcon, ChatIcon } from "./Icons";
import { Reveal } from "./Reveal";

type Status = "idle" | "error" | "sent";

export function BookingForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [bookingText, setBookingText] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const serviceGroups = useMemo(
    () => [
      { label: "Salon services", options: services.map((service) => service.name) },
      { label: "Newly added", options: presentationServices.map((service) => service.name) },
    ],
    [],
  );
  const today = useMemo(() => {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${now.getFullYear()}-${month}-${day}`;
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const email = String(data.get("email") || "").trim();
    const chosenServices = data.getAll("service").map((item) => String(item).trim()).filter(Boolean);
    const service = chosenServices.join(", ");
    const dateValue = String(data.get("date") || date).trim();
    const timeValue = String(data.get("time") || time).trim();
    const notes = String(data.get("notes") || "").trim();
    const phoneDigits = phone.replace(/\D/g, "");

    if (!name || !phone || !email || !service || !dateValue || !timeValue) {
      setStatus("error");
      setMessage("Please add your name, phone, email, at least one service, date, and time.");
      queueMicrotask(() => statusRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }));
      return;
    }

    if (phoneDigits.length < 10) {
      setStatus("error");
      setMessage("Please enter a phone number with at least 10 digits.");
      queueMicrotask(() => statusRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }));
      return;
    }

    if (dateValue < today) {
      setStatus("error");
      setMessage("Please choose today or a later date.");
      queueMicrotask(() => statusRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }));
      return;
    }

    const text = [
      `Hello ${salon.name}, I would like to book a visit.`,
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Email: ${email}`,
      `${chosenServices.length === 1 ? "Service" : "Services"}: ${service}`,
      `Date: ${dateValue}`,
      `Time: ${timeValue}`,
      notes ? `Notes: ${notes}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    setSending(true);
    try {
      const response = await fetch("/api/booking", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          services: chosenServices,
          date: dateValue,
          time: timeValue,
          notes,
        }),
      });
      const body = (await response.json()) as {
        ok?: boolean;
        emailed?: boolean;
        error?: string;
        message?: string;
        confirmation?: string;
      };
      if (!response.ok && !body.ok) {
        setStatus("error");
        setMessage(body.error || "Could not send this booking.");
        queueMicrotask(() => statusRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }));
        return;
      }

      setBookingText(text);
      setStatus("sent");
      setMessage(
        body.emailed
          ? body.confirmation || "Your appointment is confirmed!"
          : `${body.confirmation ? `${body.confirmation}\n\n` : ""}${body.message || "Booking saved. Email is not connected yet. Send it on WhatsApp so the salon receives it."}`,
      );
    } catch {
      setBookingText(text);
      setStatus("error");
      setMessage("Could not send this booking. You can still send it on WhatsApp.");
    } finally {
      setSending(false);
      queueMicrotask(() => statusRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }));
    }
  }

  return (
    <section id="book" className="section" style={{ background: "var(--bg-soft)" }}>
      <div className="shell grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <Reveal>
          <p className="kicker">Book</p>
          <h2 className="display mt-3 text-5xl md:text-6xl">Hold a chair.</h2>
          <p className="mt-4 text-[var(--muted)]">
            Send a booking request and we will email a confirmation to you. Open daily, 9 AM–10 PM.
          </p>
        </Reveal>
        <Reveal delay={80}>
          <form className="card grid gap-4 p-6" onSubmit={onSubmit} data-testid="booking-form" noValidate>
            <label className="grid gap-2 text-sm">
              Name
              <input name="name" autoComplete="name" required />
            </label>
            <label className="grid gap-2 text-sm">
              Phone
              <input name="phone" autoComplete="tel" inputMode="tel" required />
            </label>
            <label className="grid gap-2 text-sm">
              Email
              <input name="email" type="email" autoComplete="email" required />
            </label>
            <div className="grid gap-2 text-sm">
              Services
              <ServiceField groups={serviceGroups} value={selectedServices} onChange={setSelectedServices} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2 text-sm">
                Date
                <DateField value={date} min={today} onChange={setDate} />
              </label>
              <label className="grid gap-2 text-sm">
                Time
                <TimeField value={time} onChange={setTime} />
              </label>
            </div>
            <label className="grid gap-2 text-sm">
              Notes
              <textarea name="notes" rows={3} placeholder="Preferred stylist, occasion, or questions" />
            </label>
            <button className="btn btn-primary" type="submit" disabled={sending}>
              <CalendarIcon />
              {sending ? "Sending booking" : "Send booking"}
            </button>
            {status !== "idle" && (
              <p
                ref={statusRef}
                role="status"
                className={`booking-status whitespace-pre-line ${status === "error" ? "text-red-400" : "text-[var(--accent)]"}`}
              >
                {message}
              </p>
            )}
            {bookingText && status !== "idle" && (
              <a
                className="btn btn-ghost"
                href={`${salon.whatsapp}?text=${encodeURIComponent(bookingText)}`}
                target="_blank"
                rel="noreferrer"
              >
                <ChatIcon />
                Send on WhatsApp
              </a>
            )}
          </form>
        </Reveal>
      </div>
    </section>
  );
}
