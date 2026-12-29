import { randomBytes } from "node:crypto";
import { sql } from "@/lib/db";

export type Subscriber = {
  id: string;
  email: string;
  unsubscribe_token: string;
  status: "subscribed" | "unsubscribed";
  subscribed_at: string;
  unsubscribed_at: string | null;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

export function isValidEmail(value: string) {
  return emailPattern.test(value) && value.length <= 254;
}

export function unsubscribePath(token: string) {
  return `/unsubscribe/${token}`;
}

function newToken() {
  return randomBytes(32).toString("hex");
}

export async function saveSubscriber(emailInput: string) {
  const email = normalizeEmail(emailInput);
  if (!isValidEmail(email)) {
    throw new Error("Enter a valid email address.");
  }

  const existing = await sql<Subscriber>(
    "select id, email, unsubscribe_token, status, subscribed_at, unsubscribed_at from subscribers where email = $1",
    [email],
  );
  const current = existing[0];
  if (!current) {
    const token = newToken();
    const created = await sql<Subscriber>(
      `insert into subscribers (email, unsubscribe_token, status)
       values ($1, $2, 'subscribed')
       returning id, email, unsubscribe_token, status, subscribed_at, unsubscribed_at`,
      [email, token],
    );
    return { subscriber: created[0], alreadySubscribed: false };
  }

  if (current.status === "subscribed") {
    return { subscriber: current, alreadySubscribed: true };
  }

  const token = newToken();
  const restored = await sql<Subscriber>(
    `update subscribers
     set status = 'subscribed',
         unsubscribe_token = $2,
         subscribed_at = now(),
         unsubscribed_at = null
     where email = $1
     returning id, email, unsubscribe_token, status, subscribed_at, unsubscribed_at`,
    [email, token],
  );
  return { subscriber: restored[0], alreadySubscribed: false };
}

export async function findSubscriberByToken(token: string) {
  if (!/^[a-f0-9]{64}$/.test(token)) return null;
  try {
    const rows = await sql<Subscriber>(
      "select id, email, unsubscribe_token, status, subscribed_at, unsubscribed_at from subscribers where unsubscribe_token = $1",
      [token],
    );
    return rows[0] ?? null;
  } catch (error) {
    if (isBuildMissingTable(error)) return null;
    throw error;
  }
}

export async function unsubscribeByToken(token: string) {
  if (!/^[a-f0-9]{64}$/.test(token)) return null;
  try {
    const rows = await sql<Subscriber>(
      `update subscribers
       set status = 'unsubscribed',
           unsubscribed_at = coalesce(unsubscribed_at, now())
       where unsubscribe_token = $1
       returning id, email, unsubscribe_token, status, subscribed_at, unsubscribed_at`,
      [token],
    );
    return rows[0] ?? null;
  } catch (error) {
    if (isBuildMissingTable(error)) return null;
    throw error;
  }
}

function isBuildMissingTable(error: unknown) {
  const building =
    process.env.npm_lifecycle_event === "build" || process.env.NEXT_PHASE === "phase-production-build";
  return building && Boolean(error && typeof error === "object" && "code" in error && error.code === "42P01");
}

export async function listActiveSubscribers() {
  try {
    return await sql<Pick<Subscriber, "email" | "unsubscribe_token">>(
      "select email, unsubscribe_token from subscribers where status = 'subscribed' order by subscribed_at asc",
    );
  } catch (error) {
    if (isBuildMissingTable(error)) return [];
    throw error;
  }
}

export async function countActiveSubscribers() {
  try {
    const rows = await sql<{ count: string | number }>(
      "select count(*)::int as count from subscribers where status = 'subscribed'",
    );
    return Number(rows[0]?.count ?? 0);
  } catch (error) {
    if (isBuildMissingTable(error)) return 0;
    throw error;
  }
}
