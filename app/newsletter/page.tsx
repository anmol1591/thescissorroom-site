import { NewsletterSend } from "@/components/NewsletterSend";
import { inboxKeyAllowed } from "@/lib/chat";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Send newsletter",
  robots: { index: false, follow: false },
};

export default async function NewsletterPage({
  searchParams,
}: {
  searchParams: Promise<{ key?: string }>;
}) {
  const { key } = await searchParams;
  const provided = typeof key === "string" ? key : null;

  if (!inboxKeyAllowed(provided)) {
    return (
      <main className="section">
        <div className="shell max-w-xl">
          <p className="kicker">Newsletter</p>
          <h1 className="display mt-3 text-5xl">Inbox key required.</h1>
          <p className="mt-4 text-[var(--muted)]">
            Open this page with the salon inbox key, the same key used for the chat inbox.
          </p>
        </div>
      </main>
    );
  }

  return <NewsletterSend inboxKey={provided ?? ""} />;
}
