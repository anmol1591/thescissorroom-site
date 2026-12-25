import { NextResponse } from "next/server";
import { saveSubscriber } from "@/lib/subscribers";

export async function POST(request: Request) {
  let email = "";
  try {
    const body = (await request.json()) as { email?: unknown };
    email = typeof body.email === "string" ? body.email : "";
  } catch {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  try {
    await saveSubscriber(email);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save this email.";
    const status = message === "Enter a valid email address." ? 400 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
