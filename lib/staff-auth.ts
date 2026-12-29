import { NextResponse } from "next/server";
import { inboxKeyAllowed, staffRequestKey } from "@/lib/chat";
import { clientIp, rateLimitResponse, takeRateLimit } from "@/lib/rate-limit";

const STAFF_WINDOW_MS = 15 * 60 * 1000;
const STAFF_FAIL_LIMIT = 10;
const STAFF_REQUEST_LIMIT = 120;

export function authorizeStaff(request: Request) {
  const ip = clientIp(request);
  const traffic = takeRateLimit(`staff:${ip}`, STAFF_REQUEST_LIMIT, STAFF_WINDOW_MS);
  if (!traffic.ok) return { ok: false as const, response: rateLimitResponse(traffic.retryAfter) };

  const provided = staffRequestKey(request);
  if (inboxKeyAllowed(provided)) return { ok: true as const };

  const failed = takeRateLimit(`staff-fail:${ip}`, STAFF_FAIL_LIMIT, STAFF_WINDOW_MS);
  if (!failed.ok) return { ok: false as const, response: rateLimitResponse(failed.retryAfter) };
  return {
    ok: false as const,
    response: NextResponse.json({ error: "Inbox key required." }, { status: 401 }),
  };
}
