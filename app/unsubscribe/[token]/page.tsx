import Link from "next/link";
import { HomeIcon } from "@/components/Icons";
import { unsubscribeByToken } from "@/lib/subscribers";

export const dynamic = "force-dynamic";

export default async function UnsubscribePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const subscriber = await unsubscribeByToken(token);

  return (
    <main className="section">
      <div className="shell max-w-xl">
        <p className="kicker">Newsletter</p>
        <h1 className="display mt-3 text-5xl">
          {subscriber ? "You are unsubscribed." : "This link is not valid."}
        </h1>
        <p className="mt-4 text-[var(--muted)]">
          {subscriber
            ? "The Scissor Room will not send this address the weekly newsletter."
            : "Ask the salon for a new unsubscribe link, or use the link from the latest newsletter."}
        </p>
        <Link className="btn btn-primary mt-8 inline-flex" href="/">
          <HomeIcon />
          Back to the salon
        </Link>
      </div>
    </main>
  );
}
