"use client";

import { FormEvent, useState } from "react";
import { MailIcon } from "./Icons";
import { Reveal } from "./Reveal";
import { ThankYouDialog } from "./ThankYouDialog";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "sent">("idle");
  const [message, setMessage] = useState("");
  const [thanks, setThanks] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    try {
      const response = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const body = (await response.json()) as { error?: string };
      if (!response.ok) {
        setStatus("error");
        setMessage(body.error || "Could not save this email.");
        return;
      }
      setStatus("sent");
      setThanks("You are subscribed.");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Could not save this email.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section id="newsletter" className="section" style={{ background: "var(--bg-soft)" }}>
      <div className="shell">
        <Reveal>
          <div className="card grid gap-6 p-6 md:grid-cols-[1.1fr_0.9fr] md:items-center md:p-8">
            <div>
              <p className="kicker">Newsletter</p>
              <h2 className="display mt-3 text-4xl md:text-5xl">Subscribe to our newsletter for more offers.</h2>
            </div>
            <form className="grid gap-3" onSubmit={onSubmit} data-testid="newsletter-form">
              <label className="grid gap-2 text-sm">
                Email
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@email.com"
                />
              </label>
              <button className="btn btn-primary" type="submit" disabled={pending}>
                <MailIcon />
                Subscribe
              </button>
              {status === "error" && (
                <p role="status" className="text-red-400">
                  {message}
                </p>
              )}
              {thanks && <ThankYouDialog message={thanks} onClose={() => setThanks("")} />}
            </form>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
