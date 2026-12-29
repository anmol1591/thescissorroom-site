"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";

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

  const loadBookings = useCallback(async (nextKey: string) => {
    try {
      const response = await fetch("/api/booking/staff", { headers: staffHeaders(nextKey) });
      const body = await readJson<{ bookings?: Booking[]; error?: string }>(response);
      if (!response.ok) {
        setBookings([]);
        setOpened(false);
        setError(body.error || `Could not open bookings. (${response.status})`);
        return;
      }
      setError("");
      setOpened(true);
      setBookings(body.bookings ?? []);
    } catch {
      setBookings([]);
      setOpened(false);
      setError("Could not open bookings.");
    }
  }, []);

  useEffect(() => {
    void loadBookings("");
  }, [loadBookings]);

  async function onOpen(event: FormEvent) {
    event.preventDefault();
    await loadBookings(key);
  }

  async function updateBooking(id: string, action: "cancel" | "done") {
    const confirmed = window.confirm(action === "done" ? "Mark this booking done?" : "Cancel this booking?");
    if (!confirmed) return;
    try {
      const response = await fetch("/api/booking/staff", {
        method: "PATCH",
        headers: { "content-type": "application/json", ...(staffHeaders(key) ?? {}) },
        body: JSON.stringify({ id, action }),
      });
      const body = await readJson<{ error?: string }>(response);
      if (!response.ok) {
        setError(body.error || `Could not update this booking. (${response.status})`);
        return;
      }
      setError("");
      await loadBookings(key);
    } catch {
      setError("Could not update this booking.");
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
        <form className="mt-6 grid max-w-md gap-3" onSubmit={(event) => void onOpen(event)}>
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
            {bookings.length === 0 ? (
              <p className="text-[var(--muted)]">No bookings yet.</p>
            ) : (
              <div className="booking-dashboard-table card overflow-x-auto">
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
                    {bookings.map((booking) => (
                      <tr key={booking.id}>
                        <td>{booking.name}</td>
                        <td>{booking.email}</td>
                        <td>{booking.phone}</td>
                        <td>{formatDate(booking.visit_date)}</td>
                        <td>{formatTime(booking.visit_time)}</td>
                        <td>{booking.services}</td>
                        <td>{booking.notes || "—"}</td>
                        <td>{statusLabel(booking.status)}</td>
                        <td>
                          {booking.status === "confirmed" ? (
                            <div className="booking-dashboard-actions">
                              <button className="btn btn-primary" type="button" onClick={() => void updateBooking(booking.id, "done")}>
                                Done
                              </button>
                              <button className="btn btn-ghost" type="button" onClick={() => void updateBooking(booking.id, "cancel")}>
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
            )}
          </div>
        )}
      </div>
    </main>
  );
}
