import { ChatInbox } from "@/components/ChatInbox";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Chat inbox",
  robots: { index: false, follow: false },
};

export default async function ChatInboxPage({
  searchParams,
}: {
  searchParams: Promise<{ key?: string }>;
}) {
  const { key } = await searchParams;
  return <ChatInbox initialKey={typeof key === "string" ? key : ""} />;
}
