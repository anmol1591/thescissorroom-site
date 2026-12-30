import { ChatInbox } from "@/components/ChatInbox";
import { StaffHeader } from "@/components/StaffHeader";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Chat inbox",
  robots: { index: false, follow: false },
};

export default function ChatInboxPage() {
  return (
    <>
      <StaffHeader />
      <ChatInbox />
    </>
  );
}
