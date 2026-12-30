"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { pastBookingSlotsForDate, todayInIndia } from "@/lib/booking-slots";
import { presentationServices } from "@/lib/presentation";
import { salon, serviceCategories } from "@/lib/salon";
import { DateField, ServiceField, TimeField } from "./BookingPickers";
import { CalendarIcon, ChatIcon } from "./Icons";
import { Reveal } from "./Reveal";
import { ThankYouDialog } from "./ThankYouDialog";

type Status = "idle" | "error" | "sent";
type RequiredField = "name" | "phone" | "email" | "service" | "date" | "time";

const requiredFields: RequiredField[] = ["name", "phone", "email", "service", "date", "time"];

function RequiredMark() {
  return (
    <span className="required-mark" aria-hidden="true">
      {" "}
      *
    </span>
  );
}

export function BookingForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [thanks, setThanks] = useState("");
  const [bookingText, setBookingText] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [invalid, setInvalid] = useState<Partial<Record<RequiredField, boolean>>>({});
  const [sending, setSending] = useState(false);
  const [fullSlots, setFullSlots] = useState<string[]>([]);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const serviceGroups = useMemo(
    () => [
      ...serviceCategories.map((category) => ({
        label: category.name,
        options: category.items.map((item) => item.bookingName),
      })),
      { label: "Newly added", options: presentationServices.map((service) => service.name) },
    ],
    [],
  );
  useEffect(() => {
    if (!date) {
      setFullSlots([]);
      return;
    }
    let cancelled = false;
    async function loadSlots() {
      try {
        const response = await fetch(`/api/booking?date=${encodeURIComponent(date)}`);
        const body = (await response.json()) as { fullSlots?: string[]; pastSlots?: string[] };
        const nextSlots = [
          ...(Array.isArray(body.fullSlots) ? body.fullSlots : []),
          ...(Array.isArray(body.pastSlots) ? body.pastSlots : []),
          ...pastBookingSlotsForDate(date),
        ];
        if (!cancelled) setFullSlots([...new Set(nextSlots)]);
      } catch {
        if (!cancelled) setFullSlots(pastBookingSlotsForDate(date));
      }
    }
    void loadSlots();
    const timer = window.setInterval(() => {
      void loadSlots();
    }, 30000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [date]);

  const today = useMemo(() => todayInIndia(), []);

  useEffect(() => {
    if (date && time && fullSlots.includes(time)) setTime("");
  }, [date, time, fullSlots]);

  function fieldClass(field: RequiredField) {
    return `booking-field grid gap-2 text-sm${invalid[field] ? " is-invalid" : ""}`;
  }

  function clearInvalid(field: RequiredField) {
    setInvalid((current) => (current[field] ? { ...current, [field]: false } : current));
  }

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
    const missing: Partial<Record<RequiredField, boolean>> = {
      name: !name,
      phone: !phone,
      email: !email,
      service: !service,
      date: !dateValue,
      time: !timeValue,
    };

    if (requiredFields.some((field) => missing[field])) {
      setInvalid(missing);
      setStatus("idle");
      setMessage("");
      queueMicrotask(() =>
        formRef.current?.querySelector(".booking-field.is-invalid")?.scrollIntoView({ behavior: "smooth", block: "center" }),
      );
      return;
    }

    setInvalid({});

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
      setThanks(
        body.emailed
          ? body.confirmation || "Your appointment is confirmed!"
          : `${body.confirmation ? `${body.confirmation}\n\n` : ""}${body.message || "Booking saved. Email is not connected yet. Send it on WhatsApp so the salon receives it."}`,
      );
      formRef.current?.reset();
      setDate("");
      setTime("");
      setSelectedServices([]);
      setInvalid({});
      setFullSlots([]);
      setMessage("");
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
      <div className="shell booking-layout grid gap-8">
        <Reveal>
          <p className="kicker">Book</p>
          <h2 className="display mt-3 text-5xl md:text-6xl">Hold a chair.</h2>
          <p className="booking-intro mt-4 text-[var(--muted)]">
            Send a booking request and we will email a confirmation to you. Open daily, 9 AM–10 PM.
          </p>
        </Reveal>
        <Reveal delay={80}>
          <form ref={formRef} className="card booking-form grid gap-4 p-6" onSubmit={onSubmit} data-testid="booking-form" noValidate>
            <label className={fieldClass("name")}>
              <span>
                Name
                <RequiredMark />
              </span>
              <input
                name="name"
                autoComplete="name"
                required
                aria-required="true"
                aria-invalid={invalid.name || undefined}
                onInput={(event) => {
                  if (event.currentTarget.value.trim()) clearInvalid("name");
                }}
              />
            </label>
            <label className={fieldClass("phone")}>
              <span>
                Phone
                <RequiredMark />
              </span>
              <input
                name="phone"
                autoComplete="tel"
                inputMode="tel"
                required
                aria-required="true"
                aria-invalid={invalid.phone || undefined}
                onInput={(event) => {
                  if (event.currentTarget.value.trim()) clearInvalid("phone");
                }}
              />
            </label>
            <label className={fieldClass("email")}>
              <span>
                Email
                <RequiredMark />
              </span>
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                aria-required="true"
                aria-invalid={invalid.email || undefined}
                onInput={(event) => {
                  if (event.currentTarget.value.trim()) clearInvalid("email");
                }}
              />
            </label>
            <div className={fieldClass("service")}>
              <span>
                Services
                <RequiredMark />
              </span>
              <ServiceField
                groups={serviceGroups}
                value={selectedServices}
                invalid={Boolean(invalid.service)}
                onChange={(next) => {
                  setSelectedServices(next);
                  if (next.length) clearInvalid("service");
                }}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={fieldClass("date")}>
                <span>
                  Date
                  <RequiredMark />
                </span>
                <DateField
                  value={date}
                  min={today}
                  invalid={Boolean(invalid.date)}
                  onChange={(next) => {
                    setDate(next);
                    setTime("");
                    if (next) clearInvalid("date");
                  }}
                />
              </label>
              <label className={fieldClass("time")}>
                <span>
                  Time
                  <RequiredMark />
                </span>
                <TimeField
                  value={time}
                  invalid={Boolean(invalid.time)}
                  fullSlots={fullSlots}
                  onChange={(next) => {
                    setTime(next);
                    if (next) clearInvalid("time");
                  }}
                />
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
            {status === "error" && (
              <p ref={statusRef} role="status" className="booking-status whitespace-pre-line text-red-400">
                {message}
              </p>
            )}
            {thanks && <ThankYouDialog message={thanks} showLocation onClose={() => setThanks("")} />}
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
