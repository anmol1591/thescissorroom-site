"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { bookingTimeSlots, pastBookingSlotsForDate, todayInIndia } from "@/lib/booking-slots";
import { presentationServices } from "@/lib/presentation";
import { serviceCategories } from "@/lib/salon";
import { BookingConfirmDialog } from "./BookingConfirmDialog";
import { DateField, ServiceField } from "./BookingPickers";

const PAGE_SIZE = 10;
const serviceGroups = [
  ...serviceCategories.map((category) => ({
    label: category.name,
    options: category.items.map((item) => item.bookingName),
  })),
  { label: "Newly added", options: presentationServices.map((service) => service.name) },
];

type Booking = {
  id: string;
  name: string;
  phone: string;
  email: string;
  services: string;
  visit_date: string;
  visit_time: string;
  notes: string;
  status: "confirmed" | "cancelled" | "done";
};

type DashboardTab = "current" | "done" | "cancelled";

async function readJson<T>(response: Response) {
  try {
    return (await response.json()) as T;
  } catch {
    return {} as T;
  }
}

function staffHeaders(key: string) {
  return key ? { "x-chat-key": key } : undefined;
}

function formatTime(value: string) {
  const [hourText, minute] = value.split(":");
  const hour = Number(hourText);
  const suffix = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 || 12;
  return `${hour12}:${minute} ${suffix}`;
}

function formatDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function statusLabel(status: Booking["status"]) {
  if (status === "cancelled") return "Cancelled";
  if (status === "done") return "Done";
  return "Confirmed";
}

export function BookingDashboard() {
  const [key, setKey] = useState("");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState("");
  const [opened, setOpened] = useState(false);
  const [tab, setTab] = useState<DashboardTab>("current");
  const [dateFilter, setDateFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pendingAction, setPendingAction] = useState<{ id: string; action: "cancel" | "done" } | null>(null);
  const [pendingClear, setPendingClear] = useState(false);
  const [addDate, setAddDate] = useState("");
  const [addTime, setAddTime] = useState("");
  const [addServices, setAddServices] = useState<string[]>([]);
  const [unavailableSlots, setUnavailableSlots] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState("");
  const openedKeyRef = useRef("");
  const inFlightRef = useRef(false);
  const addFormRef = useRef<HTMLFormElement>(null);
  const today = todayInIndia();

  const loadBookings = useCallback(async (nextKey: string, mode: "open" | "refresh" = "open") => {
    if (mode === "refresh" && inFlightRef.current) return;
    inFlightRef.current = true;
    try {
      const response = await fetch("/api/booking/staff", { headers: staffHeaders(nextKey) });
      const body = await readJson<{ bookings?: Booking[]; error?: string }>(response);
      if (!response.ok) {
        if (mode === "refresh") {
          setError(body.error || `Could not refresh bookings. (${response.status})`);
          return;
        }
        setBookings([]);
        setOpened(false);
        setError(body.error || `Could not open bookings. (${response.status})`);
        return;
      }
      setError("");
      setOpened(true);
      openedKeyRef.current = nextKey;
      setBookings(body.bookings ?? []);
    } catch {
      if (mode === "refresh") {
        setError("Could not refresh bookings.");
        return;
      }
      setBookings([]);
      setOpened(false);
      setError("Could not open bookings.");
    } finally {
      inFlightRef.current = false;
    }
  }, []);

  useEffect(() => {
    void loadBookings("");
  }, [loadBookings]);

  useEffect(() => {
    if (!opened) return;
    const refresh = () => {
      if (!document.hidden) void loadBookings(openedKeyRef.current, "refresh");
    };
    const timer = window.setInterval(refresh, 10000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [opened, loadBookings]);

  const tabBookings = useMemo(() => {
    if (tab === "done") return bookings.filter((booking) => booking.status === "done");
    if (tab === "cancelled") return bookings.filter((booking) => booking.status === "cancelled");
    return bookings.filter((booking) => booking.status === "confirmed");
  }, [bookings, tab]);
  const filteredBookings = useMemo(
    () => (dateFilter ? tabBookings.filter((booking) => booking.visit_date === dateFilter) : tabBookings),
    [tabBookings, dateFilter],
  );
  const pageCount = Math.max(1, Math.ceil(filteredBookings.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageBookings = filteredBookings.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  useEffect(() => {
    if (page !== currentPage) setPage(currentPage);
  }, [page, currentPage]);

  useEffect(() => {
    if (!addDate) {
      setUnavailableSlots([]);
      return;
    }
    let cancelled = false;
    async function loadSlots() {
      try {
        const response = await fetch(`/api/booking?date=${encodeURIComponent(addDate)}`);
        const body = await readJson<{ fullSlots?: string[]; pastSlots?: string[] }>(response);
        const nextSlots = [
          ...(Array.isArray(body.fullSlots) ? body.fullSlots : []),
          ...(Array.isArray(body.pastSlots) ? body.pastSlots : []),
          ...pastBookingSlotsForDate(addDate),
        ];
        if (!cancelled) setUnavailableSlots([...new Set(nextSlots)]);
      } catch {
        if (!cancelled) setUnavailableSlots(pastBookingSlotsForDate(addDate));
      }
    }
    void loadSlots();
    return () => {
      cancelled = true;
    };
  }, [addDate]);

  useEffect(() => {
    if (addTime && unavailableSlots.includes(addTime)) setAddTime("");
  }, [addTime, unavailableSlots]);

  async function onOpen(event: FormEvent) {
    event.preventDefault();
    setPage(1);
    await loadBookings(key);
  }

  function requestUpdate(id: string, action: "cancel" | "done") {
    setPendingAction({ id, action });
  }

  async function onAddWhatsApp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const email = String(data.get("email") || "").trim();
    const date = String(data.get("date") || addDate).trim();
    const time = String(data.get("time") || addTime).trim();
    const notes = String(data.get("notes") || "").trim();
    if (!name || !phone || !email || addServices.length === 0 || !date || !time) {
      setSavedMessage("");
      setError("Please add name, email, mobile, services, date, and time.");
      return;
    }
    setSaving(true);
    try {
      const response = await fetch("/api/booking/staff", {
        method: "POST",
        headers: { "content-type": "application/json", ...(staffHeaders(openedKeyRef.current || key) ?? {}) },
        body: JSON.stringify({ name, phone, email, services: addServices, date, time, notes }),
      });
      const body = await readJson<{ error?: string }>(response);
      if (!response.ok) {
        setSavedMessage("");
        setError(body.error || `Could not save this booking. (${response.status})`);
        return;
      }
      setError("");
      setSavedMessage("WhatsApp booking saved.");
      addFormRef.current?.reset();
      setAddDate("");
      setAddTime("");
      setAddServices([]);
      setUnavailableSlots([]);
      setTab("current");
      if (dateFilter && dateFilter !== date) setDateFilter("");
      setPage(1);
      await loadBookings(openedKeyRef.current || key);
    } catch {
      setSavedMessage("");
      setError("Could not save this booking.");
    } finally {
      setSaving(false);
    }
  }

  async function confirmUpdate() {
    if (!pendingAction) return;
    const { id, action } = pendingAction;
    setPendingAction(null);
    try {
      const response = await fetch("/api/booking/staff", {
        method: "PATCH",
        headers: { "content-type": "application/json", ...(staffHeaders(openedKeyRef.current || key) ?? {}) },
        body: JSON.stringify({ id, action }),
      });
      const body = await readJson<{ error?: string }>(response);
      if (!response.ok) {
        setError(body.error || `Could not update this booking. (${response.status})`);
        return;
      }
      setError("");
      await loadBookings(openedKeyRef.current || key);
    } catch {
      setError("Could not update this booking.");
    }
  }

  async function confirmClear() {
    if (tab !== "done" && tab !== "cancelled") return;
    setPendingClear(false);
    try {
      const response = await fetch("/api/booking/staff", {
        method: "DELETE",
        headers: { "content-type": "application/json", ...(staffHeaders(openedKeyRef.current || key) ?? {}) },
        body: JSON.stringify({ status: tab, date: dateFilter }),
      });
      const body = await readJson<{ error?: string }>(response);
      if (!response.ok) {
        setError(body.error || `Could not clear these bookings. (${response.status})`);
        return;
      }
      setError("");
      setPage(1);
      await loadBookings(openedKeyRef.current || key);
    } catch {
      setError("Could not clear these bookings.");
    }
  }

  return (
    <main className="section">
      <div className="shell">
        <p className="kicker">Bookings</p>
        <h1 className="display mt-3 text-5xl">Salon booking list.</h1>
        <p className="mt-4 text-[var(--muted)]">
          Each booking shows the guest name, email, time, and mobile number. Cancel frees the slot. Done closes the booking after the visit and keeps the slot held.
        </p>
        <form className="booking-dashboard-open card mt-6 grid max-w-md gap-3" onSubmit={(event) => void onOpen(event)}>
          <label className="grid gap-2 text-sm">
            Inbox key
            <input
              value={key}
              onChange={(event) => setKey(event.target.value)}
              placeholder="Salon inbox key"
              autoComplete="off"
            />
          </label>
          <button className="btn btn-primary" type="submit">
            Open bookings
          </button>
        </form>
        {error && <p className="mt-4 text-red-400">{error}</p>}
        {opened && (
          <div className="booking-dashboard mt-8">
            <form
              ref={addFormRef}
              className="booking-dashboard-add card"
              onSubmit={(event) => void onAddWhatsApp(event)}
              data-testid="whatsapp-booking-form"
            >
              <h2>Add WhatsApp booking</h2>
              <div className="booking-dashboard-add-grid">
                <label>
                  Name
                  <input name="name" autoComplete="name" data-testid="whatsapp-name" />
                </label>
                <label>
                  Email
                  <input name="email" type="email" autoComplete="email" data-testid="whatsapp-email" />
                </label>
                <label>
                  Mobile
                  <input name="phone" autoComplete="tel" inputMode="tel" data-testid="whatsapp-phone" />
                </label>
                <label>
                  Date
                  <input
                    name="date"
                    type="date"
                    min={today}
                    value={addDate}
                    onChange={(event) => {
                      setAddDate(event.target.value);
                      setAddTime("");
                    }}
                    data-testid="whatsapp-date"
                  />
                </label>
                <label>
                  Time
                  <select
                    name="time"
                    value={addTime}
                    onChange={(event) => setAddTime(event.target.value)}
                    data-testid="whatsapp-time"
                  >
                    <option value="">Choose a time</option>
                    {bookingTimeSlots.map((slot) => (
                      <option key={slot} value={slot} disabled={unavailableSlots.includes(slot)}>
                        {formatTime(slot)}
                        {unavailableSlots.includes(slot) ? " · unavailable" : ""}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="booking-dashboard-add-wide">
                  <span>Services</span>
                  <ServiceField
                    groups={serviceGroups}
                    value={addServices}
                    testId="whatsapp-services"
                    onChange={setAddServices}
                  />
                </div>
                <label className="booking-dashboard-add-wide">
                  Notes
                  <textarea name="notes" rows={3} data-testid="whatsapp-notes" />
                </label>
              </div>
              <button className="btn btn-primary" type="submit" disabled={saving} data-testid="whatsapp-save">
                {saving ? "Saving…" : "Save WhatsApp booking"}
              </button>
              {savedMessage && <p className="text-[var(--muted)]">{savedMessage}</p>}
            </form>
            <div className="booking-dashboard-tabs" role="tablist" aria-label="Booking lists">
              {(
                [
                  ["current", "Current"],
                  ["done", "Done"],
                  ["cancelled", "Cancelled"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  className={`btn ${tab === value ? "btn-primary" : "btn-ghost"}`}
                  type="button"
                  role="tab"
                  aria-selected={tab === value}
                  data-testid={`booking-tab-${value}`}
                  onClick={() => {
                    setTab(value);
                    setPage(1);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="booking-dashboard-toolbar">
              <label className="grid gap-2 text-sm">
                Date
                <DateField
                  value={dateFilter}
                  portal
                  preferAbove
                  testId="booking-date-filter"
                  onChange={(value) => {
                    setDateFilter(value);
                    setPage(1);
                  }}
                />
              </label>
              <button
                className="btn btn-ghost"
                type="button"
                onClick={() => {
                  setDateFilter("");
                  setPage(1);
                }}
                data-testid="booking-date-clear"
              >
                All dates
              </button>
              {(tab === "done" || tab === "cancelled") && (
                <button
                  className="btn btn-ghost"
                  type="button"
                  data-testid="booking-tab-clear"
                  onClick={() => setPendingClear(true)}
                >
                  Clear
                </button>
              )}
            </div>
            {filteredBookings.length === 0 ? (
              <p className="text-[var(--muted)]">
                {tab === "done"
                  ? "No done bookings."
                  : tab === "cancelled"
                    ? "No cancelled bookings."
                    : "No current bookings."}
              </p>
            ) : (
              <>
                <div className="booking-dashboard-table card">
                  <table>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Mobile number</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Services</th>
                        <th>Notes</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pageBookings.map((booking) => (
                        <tr key={booking.id}>
                          <td title={booking.name}><span className="booking-dashboard-cell">{booking.name}</span></td>
                          <td title={booking.email}><span className="booking-dashboard-cell">{booking.email}</span></td>
                          <td title={booking.phone}><span className="booking-dashboard-cell">{booking.phone}</span></td>
                          <td title={formatDate(booking.visit_date)}><span className="booking-dashboard-cell">{formatDate(booking.visit_date)}</span></td>
                          <td title={formatTime(booking.visit_time)}><span className="booking-dashboard-cell">{formatTime(booking.visit_time)}</span></td>
                          <td title={booking.services}><span className="booking-dashboard-services">{booking.services}</span></td>
                          <td title={booking.notes || "—"}><span className="booking-dashboard-cell">{booking.notes || "—"}</span></td>
                          <td title={statusLabel(booking.status)}><span className="booking-dashboard-cell">{statusLabel(booking.status)}</span></td>
                          <td>
                            {booking.status === "confirmed" ? (
                              <div className="booking-dashboard-actions">
                                <button className="btn btn-primary" type="button" onClick={() => requestUpdate(booking.id, "done")}>
                                  Done
                                </button>
                                <button className="btn btn-ghost" type="button" onClick={() => requestUpdate(booking.id, "cancel")}>
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              "—"
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="booking-dashboard-pagination">
                  <button
                    className="btn btn-ghost"
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => setPage((value) => Math.max(1, value - 1))}
                    data-testid="booking-page-prev"
                  >
                    Previous
                  </button>
                  <p data-testid="booking-page-status">
                    Page {currentPage} of {pageCount}
                    {filteredBookings.length === 0 ? " · No bookings for this date." : ` · ${filteredBookings.length} bookings`}
                  </p>
                  <button
                    className="btn btn-ghost"
                    type="button"
                    disabled={currentPage >= pageCount}
                    onClick={() => setPage((value) => Math.min(pageCount, value + 1))}
                    data-testid="booking-page-next"
                  >
                    Next
                  </button>
                </div>
              </>
            )}
          </div>
        )}
        {pendingAction && (
          <BookingConfirmDialog
            message={pendingAction.action === "done" ? "Mark this booking done?" : "Cancel this booking?"}
            onConfirm={() => void confirmUpdate()}
            onClose={() => setPendingAction(null)}
          />
        )}
        {pendingClear && (
          <BookingConfirmDialog
            message={
              tab === "done"
                ? "Clear the done bookings shown on this tab?"
                : "Clear the cancelled bookings shown on this tab?"
            }
            onConfirm={() => void confirmClear()}
            onClose={() => setPendingClear(false)}
          />
        )}
      </div>
    </main>
  );
}
