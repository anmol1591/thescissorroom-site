import { NewsletterSend } from "@/components/NewsletterSend";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Send newsletter",
  robots: { index: false, follow: false },
};

export default function NewsletterPage() {
  return <NewsletterSend />;
}
