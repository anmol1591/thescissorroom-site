"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BOOKING_SLOT_UNAVAILABLE, bookingTimeSlots } from "@/lib/booking-slots";

const weekdays = ["S", "M", "T", "W", "T", "F", "S"];

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function toKey(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function parseKey(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatDate(value: string) {
  return parseKey(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value: string) {
  const [hourText, minute] = value.split(":");
  const hour = Number(hourText);
  const suffix = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 || 12;
  return `${hour12}:${minute} ${suffix}`;
}

const timeSlots = bookingTimeSlots;

export function DateField({
  value,
  min,
  onChange,
  invalid = false,
}: {
  value: string;
  min: string;
  onChange: (value: string) => void;
  invalid?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(() => parseKey(value || min));
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("mousedown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const cells = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const start = first.getDay();
    const days = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
    return [
      ...Array.from({ length: start }, () => null),
      ...Array.from({ length: days }, (_, index) => index + 1),
    ];
  }, [cursor]);

  return (
    <div className="picker" ref={rootRef}>
      <input
        className="picker-value"
        type="text"
        name="date"
        value={value}
        readOnly
        tabIndex={-1}
        aria-label="Date"
        aria-required="true"
        aria-invalid={invalid || undefined}
      />
      <button
        type="button"
        className={`picker-trigger${invalid ? " is-invalid" : ""}`}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        data-testid="date-trigger"
      >
        <span>{value ? formatDate(value) : "Choose a date"}</span>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <rect x="3.5" y="5" width="17" height="15" rx="2" />
          <path d="M8 3.5v3M16 3.5v3M3.5 10h17" />
        </svg>
      </button>
      {open && (
        <div className="picker-pop" role="dialog" aria-label="Choose a date">
          <div className="picker-head">
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
            >
              ‹
            </button>
            <strong>
              {cursor.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
            </strong>
            <button
              type="button"
              aria-label="Next month"
              onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
            >
              ›
            </button>
          </div>
          <div className="picker-week">
            {weekdays.map((day, index) => (
              <span key={`${day}-${index}`}>{day}</span>
            ))}
          </div>
          <div className="picker-grid">
            {cells.map((day, index) => {
              if (!day) return <span key={`empty-${index}`} />;
              const key = toKey(new Date(cursor.getFullYear(), cursor.getMonth(), day));
              const disabled = key < min;
              return (
                <button
                  key={key}
                  type="button"
                  disabled={disabled}
                  className={key === value ? "is-selected" : ""}
                  onClick={() => {
                    onChange(key);
                    setOpen(false);
                  }}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function TimeField({
  value,
  onChange,
  invalid = false,
  fullSlots = [],
}: {
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  fullSlots?: string[];
}) {
  const [open, setOpen] = useState(false);
  const [tip, setTip] = useState<{ left: number; top: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("mousedown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    if (!open) setTip(null);
  }, [open]);

  function showUnavailableTip(target: HTMLElement) {
    const rect = target.getBoundingClientRect();
    setTip({ left: rect.left + rect.width / 2, top: rect.top });
  }

  return (
    <div className="picker" ref={rootRef}>
      <input
        className="picker-value"
        type="text"
        name="time"
        value={value}
        readOnly
        tabIndex={-1}
        aria-label="Time"
        aria-required="true"
        aria-invalid={invalid || undefined}
      />
      <button
        type="button"
        className={`picker-trigger${invalid ? " is-invalid" : ""}`}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        data-testid="time-trigger"
      >
        <span>{value ? formatTime(value) : "Choose a time"}</span>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v4.2l2.6 1.6" />
        </svg>
      </button>
      {open && (
        <div className="picker-pop picker-times" role="listbox" aria-label="Choose a time">
          {timeSlots.map((slot) => {
            const unavailable = fullSlots.includes(slot);
            return (
              <span
                key={slot}
                className={`time-slot${unavailable ? " is-full" : ""}`}
                title={unavailable ? BOOKING_SLOT_UNAVAILABLE : undefined}
                onMouseEnter={(event) => {
                  if (unavailable) showUnavailableTip(event.currentTarget);
                }}
                onMouseLeave={() => setTip(null)}
              >
                <button
                  type="button"
                  role="option"
                  aria-selected={slot === value}
                  aria-disabled={unavailable || undefined}
                  disabled={unavailable}
                  className={slot === value ? "is-selected" : ""}
                  onClick={() => {
                    if (unavailable) return;
                    onChange(slot);
                    setOpen(false);
                  }}
                >
                  {formatTime(slot)}
                </button>
              </span>
            );
          })}
        </div>
      )}
      {tip &&
        createPortal(
          <span
            className="time-slot-tip is-visible"
            role="tooltip"
            style={{ left: tip.left, top: tip.top }}
          >
            {BOOKING_SLOT_UNAVAILABLE}
          </span>,
          document.body,
        )}
    </div>
  );
}

export function ServiceField({
  groups,
  value,
  onChange,
  invalid = false,
}: {
  groups: { label: string; options: string[] }[];
  value: string[];
  onChange: (value: string[]) => void;
  invalid?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("mousedown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function toggle(option: string) {
    onChange(value.includes(option) ? value.filter((item) => item !== option) : [...value, option]);
  }

  const label =
    value.length === 0 ? "Choose services" : value.length === 1 ? value[0] : value.join(", ");

  return (
    <div className="picker" ref={rootRef}>
      {value.map((service) => (
        <input key={service} type="hidden" name="service" value={service} />
      ))}
      <input
        className="picker-value"
        type="text"
        value={value.join(", ")}
        readOnly
        tabIndex={-1}
        aria-label="Services"
        aria-required="true"
        aria-invalid={invalid || undefined}
      />
      <button
        type="button"
        className={`picker-trigger${invalid ? " is-invalid" : ""}`}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((current) => !current)}
        data-testid="service-trigger"
      >
        <span className="service-trigger-label">{label}</span>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M7 10l5 5 5-5" />
        </svg>
      </button>
      {open && (
        <div className="picker-pop service-pop" role="listbox" aria-multiselectable="true" aria-label="Choose services">
          {groups.map((group) => (
            <div key={group.label} className="service-group" role="group" aria-label={group.label}>
              <p className="service-group-label">{group.label}</p>
              {group.options.map((option) => {
                const selected = value.includes(option);
                return (
                  <button
                    key={option}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    className={selected ? "is-selected" : ""}
                    onClick={() => toggle(option)}
                  >
                    <span className={`service-check${selected ? " is-on" : ""}`} aria-hidden="true" />
                    {option}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
