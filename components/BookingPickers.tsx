"use client";

import { CSSProperties, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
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

function usePortalBox(open: boolean, rootRef: { current: HTMLElement | null }, preferAbove: boolean) {
  const popRef = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<CSSProperties>({});

  useLayoutEffect(() => {
    if (!open || !rootRef.current) return;
    function update() {
      const rect = rootRef.current?.getBoundingClientRect();
      if (!rect) return;
      const width = Math.min(Math.max(rect.width, 18 * 16), window.innerWidth - 16);
      const left = Math.min(Math.max(8, rect.left), window.innerWidth - width - 8);
      const headerBottom = document.querySelector(".site-header")?.getBoundingClientRect().bottom ?? 0;
      const gap = 8;
      const spaceBelow = window.innerHeight - rect.bottom - gap - 8;
      const spaceAbove = rect.top - Math.max(headerBottom, 8) - gap;
      const menuHeight = popRef.current?.offsetHeight || 280;
      const openAbove = preferAbove || (spaceBelow < Math.min(menuHeight, 280) && spaceAbove > spaceBelow);
      const available = Math.max(120, openAbove ? spaceAbove : spaceBelow);
      const maxHeight = Math.min(352, available);
      setStyle({
        position: "fixed",
        left,
        width,
        zIndex: 70,
        maxHeight,
        top: openAbove ? undefined : rect.bottom + gap,
        bottom: openAbove ? window.innerHeight - rect.top + gap : undefined,
      });
    }
    update();
    const frame = window.requestAnimationFrame(update);
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [open, preferAbove, rootRef]);

  return { popRef, style };
}

export function DateField({
  value,
  min = "",
  onChange,
  invalid = false,
  portal = false,
  preferAbove = false,
  testId = "date-trigger",
}: {
  value: string;
  min?: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  portal?: boolean;
  preferAbove?: boolean;
  testId?: string;
}) {
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(() => parseKey(value || min || toKey(new Date())));
  const rootRef = useRef<HTMLDivElement>(null);
  const { popRef, style } = usePortalBox(open && portal, rootRef, preferAbove);

  useEffect(() => {
    if (!open) return;
    function onPointer(event: MouseEvent) {
      const target = event.target as Node;
      if (!rootRef.current?.contains(target) && !popRef.current?.contains(target)) setOpen(false);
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
  }, [open, popRef]);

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
        data-testid={testId}
      >
        <span>{value ? formatDate(value) : "Choose a date"}</span>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <rect x="3.5" y="5" width="17" height="15" rx="2" />
          <path d="M8 3.5v3M16 3.5v3M3.5 10h17" />
        </svg>
      </button>
      {open && (() => {
        const calendar = (
          <div
            ref={popRef}
            className={`picker-pop${portal ? " picker-pop-portal" : ""}`}
            role="dialog"
            aria-label="Choose a date"
            style={portal ? style : undefined}
          >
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
                const disabled = Boolean(min) && key < min;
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
        );
        return portal ? createPortal(calendar, document.body) : calendar;
      })()}
    </div>
  );
}

export function TimeField({
  value,
  onChange,
  invalid = false,
  fullSlots = [],
  portal = false,
  preferAbove = false,
  testId = "time-trigger",
}: {
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  fullSlots?: string[];
  portal?: boolean;
  preferAbove?: boolean;
  testId?: string;
}) {
  const [open, setOpen] = useState(false);
  const [tip, setTip] = useState<{ left: number; top: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const { popRef, style } = usePortalBox(open && portal, rootRef, preferAbove);

  useEffect(() => {
    if (!open) return;
    function onPointer(event: MouseEvent) {
      const target = event.target as Node;
      if (!rootRef.current?.contains(target) && !popRef.current?.contains(target)) setOpen(false);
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
  }, [open, popRef]);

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
        data-testid={testId}
      >
        <span>{value ? formatTime(value) : "Choose a time"}</span>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v4.2l2.6 1.6" />
        </svg>
      </button>
      {open && (() => {
        const menu = (
          <div
            ref={popRef}
            className={`picker-pop picker-times${portal ? " picker-pop-portal" : ""}`}
            role="listbox"
            aria-label="Choose a time"
            style={portal ? style : undefined}
          >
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
        );
        return portal ? createPortal(menu, document.body) : menu;
      })()}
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
  readOnly = false,
  portal = false,
  preferAbove = false,
  testId = "service-trigger",
}: {
  groups: { label: string; options: string[] }[];
  value: string[];
  onChange?: (value: string[]) => void;
  invalid?: boolean;
  readOnly?: boolean;
  portal?: boolean;
  preferAbove?: boolean;
  testId?: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const { popRef, style } = usePortalBox(open && portal, rootRef, preferAbove);

  useEffect(() => {
    if (!open) return;
    function onPointer(event: MouseEvent) {
      const target = event.target as Node;
      if (!rootRef.current?.contains(target) && !popRef.current?.contains(target)) setOpen(false);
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
  }, [open, popRef]);

  function toggle(option: string) {
    if (readOnly || !onChange) return;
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
        data-testid={testId}
      >
        <span className="service-trigger-label">{label}</span>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M7 10l5 5 5-5" />
        </svg>
      </button>
      {open && (() => {
        const menu = (
          <div
            ref={popRef}
            className={`picker-pop service-pop${portal ? " picker-pop-portal" : ""}`}
            role="listbox"
            aria-multiselectable="true"
            aria-label="Choose services"
            style={portal ? style : undefined}
          >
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
        );
        return portal ? createPortal(menu, document.body) : menu;
      })()}
    </div>
  );
}
