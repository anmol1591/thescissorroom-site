import { NewsletterSend } from "@/components/NewsletterSend";
import { StaffHeader } from "@/components/StaffHeader";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Send newsletter",
  robots: { index: false, follow: false },
};

export default function NewsletterPage() {
  return (
    <>
      <StaffHeader />
      <NewsletterSend />
    </>
  );
}
