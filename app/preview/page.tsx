import Link from "next/link";
import { StaffHeader } from "@/components/StaffHeader";

export const metadata = {
  title: "Local preview",
  robots: { index: false, follow: false },
};

export default function PreviewPage() {
  return (
    <>
      <StaffHeader />
      <main className="preview-page">
        <div className="preview-page-bar">
          <strong>The Scissor Room · local preview</strong>
          <Link href="/">Open full site</Link>
        </div>
        <div className="preview-page-grid">
          <section>
            <p>Desktop</p>
            <iframe title="Desktop preview" src="/" />
          </section>
          <section>
            <p>Mobile</p>
            <iframe className="preview-page-mobile" title="Mobile preview" src="/" />
          </section>
        </div>
      </main>
    </>
  );
}
