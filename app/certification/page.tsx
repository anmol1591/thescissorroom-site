import Link from "next/link";
import { ChatMount } from "@/components/ChatMount";
import { PublicFooter } from "@/components/PublicFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { salon } from "@/lib/salon";

export const metadata = {
  title: "Certification | The Scissor Room",
  description:
    "Certification preview for The Scissor Room in Zirakpur. No certificate, issuer, or standard has been published.",
};

const documents = ["Document 1", "Document 2", "Document 3", "Document 4"];
const marks = ["Mark 1", "Mark 2", "Mark 3"];

export default function CertificationPage() {
  return (
    <>
      <SiteHeader />
      <main className="certification-page">
        <section className="academy-hero">
          <div className="shell">
            <p className="kicker">Certification</p>
            <h1 className="display mt-3 text-5xl md:text-7xl">Salon certificates.</h1>
            <p className="mt-4 max-w-2xl text-[var(--muted)]">
              This page is a preview. The Scissor Room has not published a certificate, issuer,
              standard, or registration number. Every certificate line below is a placeholder.
            </p>
            <p className="membership-flag">Placeholder preview. Not a published certificate.</p>
          </div>
        </section>

        <section className="section" id="documents">
          <div className="shell">
            <p className="kicker">Documents</p>
            <h2 className="display mt-3 text-4xl md:text-5xl">Certificate images</h2>
            <p className="mt-4 max-w-2xl text-[var(--muted)]">
              No certificate or registration images were provided for this salon, so these frames
              stay empty placeholders.
            </p>
            <div className="cert-docs">
              {documents.map((document) => (
                <article key={document} className="cert-doc">
                  <p className="membership-placeholder">Placeholder</p>
                  <p>{document} to be confirmed</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="certificate" style={{ background: "var(--bg-soft)" }}>
          <div className="shell cert-layout">
            <div>
              <p className="kicker">Details</p>
              <h2 className="display mt-3 text-4xl md:text-5xl">What a certificate would say.</h2>
              <p className="mt-4 text-[var(--muted)]">
                Placeholder: the salon has not announced a quality certificate. This text does
                not claim a standard, an issuer, or a regional first.
              </p>
              <ul className="membership-terms">
                <li>Placeholder: certificate name to be confirmed.</li>
                <li>Placeholder: issuing body to be confirmed.</li>
                <li>Placeholder: scope of services to be confirmed.</li>
                <li>Placeholder: certificate number and dates to be confirmed.</li>
              </ul>
              <div className="cert-marks">
                {marks.map((mark) => (
                  <div key={mark} className="cert-mark">
                    <span>Placeholder</span>
                    <strong>{mark}</strong>
                  </div>
                ))}
              </div>
            </div>
            <article className="cert-sheet" aria-label="Placeholder certificate">
              <p className="membership-card-kicker">Certificate</p>
              <h3 className="display">The Scissor Room</h3>
              <p>Zirakpur</p>
              <p>Standard to be confirmed</p>
              <p>Issuer to be confirmed</p>
              <p>Number to be confirmed</p>
              <p className="membership-placeholder">Placeholder</p>
            </article>
          </div>
        </section>

        <section className="section">
          <div className="shell academy-contact">
            <div>
              <p className="kicker">Ask</p>
              <h2 className="display mt-3 text-4xl md:text-5xl">Confirm with the salon.</h2>
              <p className="mt-4 max-w-xl text-[var(--muted)]">
                Placeholder: partner brands and certificate copies can be added after the salon
                confirms them. None are listed on the current site.
              </p>
            </div>
            <div className="membership-join-actions">
              <a className="btn btn-primary" href={salon.whatsapp} target="_blank" rel="noreferrer">
                Ask on WhatsApp
              </a>
              <a className="btn btn-ghost" href={`tel:${salon.phoneTel}`}>
                Call {salon.phoneDisplay}
              </a>
              <Link className="btn btn-ghost" href="/academy">
                Academy
              </Link>
            </div>
          </div>
        </section>
      </main>
      <PublicFooter />
      <ChatMount />
    </>
  );
}
