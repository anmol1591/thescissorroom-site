"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { newsletterHtml, newsletterImageAllowed } from "@/lib/newsletter-email";
import { MailIcon } from "./Icons";

export function NewsletterSend() {
  const [inboxKey, setInboxKey] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [subject, setSubject] = useState("");
  const [headline, setHeadline] = useState("");
  const [message, setMessage] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [origin, setOrigin] = useState("");
  const [mailReady, setMailReady] = useState<boolean | null>(null);
  const [subscriberCount, setSubscriberCount] = useState<number | null>(null);
  const [status, setStatus] = useState<"idle" | "error" | "sent">("idle");
  const [result, setResult] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  async function loadStatus(nextKey: string) {
    const response = await fetch("/api/newsletter/send", {
      headers: nextKey ? { "x-chat-key": nextKey } : undefined,
    });
    const body = (await response.json()) as {
      mailConfigured?: boolean;
      subscriberCount?: number;
      error?: string;
    };
    if (!response.ok) {
      throw new Error(body.error || "Could not open the newsletter page.");
    }
    setMailReady(Boolean(body.mailConfigured));
    setSubscriberCount(body.subscriberCount ?? 0);
    setUnlocked(true);
    setStatus("idle");
    setResult("");
  }

  useEffect(() => {
    let cancelled = false;
    async function openLocalPreview() {
      try {
        const response = await fetch("/api/newsletter/send");
        const body = (await response.json()) as {
          mailConfigured?: boolean;
          subscriberCount?: number;
          error?: string;
        };
        if (cancelled) return;
        if (!response.ok) return;
        setMailReady(Boolean(body.mailConfigured));
        setSubscriberCount(body.subscriberCount ?? 0);
        setUnlocked(true);
      } catch {
        // The key form stays visible until the salon enters a key.
      }
    }
    void openLocalPreview();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!unlocked) return;
    let cancelled = false;
    async function loadStatus() {
      try {
        const response = await fetch("/api/newsletter/send", {
          headers: inboxKey ? { "x-chat-key": inboxKey } : undefined,
        });
        const body = (await response.json()) as {
          mailConfigured?: boolean;
          subscriberCount?: number;
          error?: string;
        };
        if (cancelled) return;
        if (!response.ok) {
          setStatus("error");
          setResult(body.error || "Could not open the newsletter page.");
          return;
        }
        setMailReady(Boolean(body.mailConfigured));
        setSubscriberCount(body.subscriberCount ?? 0);
      } catch {
        if (!cancelled) {
          setStatus("error");
          setResult("Could not open the newsletter page.");
        }
      }
    }
    void loadStatus();
    return () => {
      cancelled = true;
    };
  }, [unlocked, inboxKey]);

  useEffect(() => {
    if (!imageFile) {
      setImagePreview("");
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const previewHtml = useMemo(() => {
    if (!origin) return "";
    return newsletterHtml({
      origin,
      headline: headline.trim() || "Your headline",
      message: message.trim() || "Your message will appear here.",
      imageSrc: imagePreview || undefined,
      unsubscribeLink: `${origin}/unsubscribe/preview`,
    });
  }, [origin, headline, message, imagePreview]);

  function onImageChange(file: File | null) {
    if (!file) {
      setImageFile(null);
      return;
    }
    if (!newsletterImageAllowed(file.type, file.size)) {
      setStatus("error");
      setResult("Use a JPG, PNG, WEBP, or GIF image under 2 MB.");
      setImageFile(null);
      return;
    }
    setStatus("idle");
    setResult("");
    setImageFile(file);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setStatus("idle");
    setResult("");
    try {
      const payload = new FormData();
      payload.set("subject", subject);
      payload.set("headline", headline);
      payload.set("message", message);
      if (imageFile) payload.set("image", imageFile);
      const response = await fetch("/api/newsletter/send", {
        method: "POST",
        headers: inboxKey ? { "x-chat-key": inboxKey } : undefined,
        body: payload,
      });
      const body = (await response.json()) as {
        error?: string;
        sent?: number;
        failed?: number;
        mailConfigured?: boolean;
      };
      if (!response.ok) {
        setStatus("error");
        setResult(body.error || "Could not send this newsletter.");
        if (body.mailConfigured === false) setMailReady(false);
        return;
      }
      const sent = body.sent ?? 0;
      const failed = body.failed ?? 0;
      setStatus(failed > 0 ? "error" : "sent");
      setResult(
        failed > 0
          ? `Sent ${sent} newsletter${sent === 1 ? "" : "s"}. ${failed} failed.`
          : `Sent ${sent} newsletter${sent === 1 ? "" : "s"}.`,
      );
      if (failed === 0) {
        setSubject("");
        setHeadline("");
        setMessage("");
        setImageFile(null);
      }
    } catch {
      setStatus("error");
      setResult("Could not send this newsletter.");
    } finally {
      setPending(false);
    }
  }

  if (!unlocked) {
    return (
      <main className="section">
        <div className="shell max-w-xl">
          <p className="kicker">Newsletter</p>
          <h1 className="display mt-3 text-5xl">Inbox key required.</h1>
          <p className="mt-4 text-[var(--muted)]">
            Enter the salon inbox key, the same key used for the chat inbox.
          </p>
          <form
            className="mt-6 grid gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              void loadStatus(inboxKey).catch((error: unknown) => {
                setStatus("error");
                setResult(error instanceof Error ? error.message : "Inbox key required.");
              });
            }}
          >
            <label className="grid gap-2 text-sm">
              Inbox key
              <input
                value={inboxKey}
                onChange={(event) => setInboxKey(event.target.value)}
                placeholder="Salon inbox key"
                autoComplete="off"
              />
            </label>
            <button className="btn btn-primary" type="submit">
              Open newsletter
            </button>
          </form>
          {status === "error" && <p className="mt-4 text-red-400">{result}</p>}
        </div>
      </main>
    );
  }

  return (
    <main className="section">
      <div className="shell newsletter-compose">
        <div>
          <p className="kicker">Newsletter</p>
          <h1 className="display mt-3 text-5xl">Compose a salon newsletter.</h1>
          <p className="mt-4 text-[var(--muted)]">
            Preview the email, then send it to every address that is currently subscribed. Each message includes that
            person&apos;s unsubscribe link.
          </p>
          {subscriberCount !== null && (
            <p className="mt-4 text-sm text-[var(--muted)]">
              {subscriberCount} active subscriber{subscriberCount === 1 ? "" : "s"}.
            </p>
          )}
          {mailReady === false && (
            <p className="mt-4 text-red-400" role="status">
              Mail is not configured. Set SMTP_USER and SMTP_PASS before sending.
            </p>
          )}
          <form className="card mt-8 grid gap-4 p-6" onSubmit={onSubmit}>
            <label className="grid gap-2 text-sm">
              Subject
              <input
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                required
                maxLength={180}
                placeholder="This week at the salon"
              />
            </label>
            <label className="grid gap-2 text-sm">
              Headline
              <input
                value={headline}
                onChange={(event) => setHeadline(event.target.value)}
                required
                maxLength={180}
                placeholder="A little extra care this week"
              />
            </label>
            <label className="grid gap-2 text-sm">
              Message
              <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                required
                maxLength={8000}
                rows={8}
                placeholder="Write the newsletter"
              />
            </label>
            <label className="grid gap-2 text-sm">
              Image (optional)
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(event) => onImageChange(event.target.files?.[0] ?? null)}
              />
            </label>
            {imageFile && (
              <button className="btn btn-ghost" type="button" onClick={() => setImageFile(null)}>
                Remove image
              </button>
            )}
            <button className="btn btn-primary" type="submit" disabled={pending || mailReady === false}>
              <MailIcon />
              Send to subscribers
            </button>
            {status !== "idle" && (
              <p role="status" className={status === "error" ? "text-red-400" : "text-[var(--accent)]"}>
                {result}
              </p>
            )}
          </form>
        </div>
        <div>
          <p className="kicker">Preview</p>
          <h2 className="display mt-3 text-4xl">How the email will look.</h2>
          <div className="newsletter-preview card mt-6 overflow-hidden">
            {previewHtml ? (
              <iframe title="Newsletter preview" className="newsletter-preview-frame" srcDoc={previewHtml} />
            ) : (
              <p className="p-6 text-[var(--muted)]">The preview will appear here.</p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
