import { ChatInbox } from "@/components/ChatInbox";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Chat inbox",
  robots: { index: false, follow: false },
};

export default function ChatInboxPage() {
  return <ChatInbox />;
}
