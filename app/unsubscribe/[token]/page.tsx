import Link from "next/link";
import { redirect } from "next/navigation";
import { HomeIcon } from "@/components/Icons";
import { StaffHeader } from "@/components/StaffHeader";
import { findSubscriberByToken, unsubscribeByToken } from "@/lib/subscribers";

export const dynamic = "force-dynamic";

async function confirmUnsubscribe(formData: FormData) {
  "use server";
  const token = String(formData.get("token") ?? "");
  await unsubscribeByToken(token);
  redirect(`/unsubscribe/${encodeURIComponent(token)}`);
}

export default async function UnsubscribePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const subscriber = await findSubscriberByToken(token);
  const unsubscribed = subscriber?.status === "unsubscribed";

  return (
    <>
      <StaffHeader />
      <main className="section">
        <div className="shell max-w-xl">
          <p className="kicker">Newsletter</p>
          <h1 className="display mt-3 text-5xl">
            {!subscriber
              ? "This link is not valid."
              : unsubscribed
                ? "You are unsubscribed."
                : "Unsubscribe from the newsletter?"}
          </h1>
          <p className="mt-4 text-[var(--muted)]">
            {!subscriber
              ? "Ask the salon for a new unsubscribe link, or use the link from the latest newsletter."
              : unsubscribed
                ? "The Scissor Room will not send this address the weekly newsletter."
                : "Confirm to stop the weekly newsletter for this address. Opening this page does not unsubscribe you."}
          </p>
          {subscriber && !unsubscribed && (
            <form action={confirmUnsubscribe} className="mt-8">
              <input type="hidden" name="token" value={token} />
              <button className="btn btn-primary" type="submit">
                Confirm unsubscribe
              </button>
            </form>
          )}
          <Link className="btn btn-primary mt-8 inline-flex" href="/">
            <HomeIcon />
            Back to the salon
          </Link>
        </div>
      </main>
    </>
  );
}
