import Link from "next/link";
import { ChatMount } from "@/components/ChatMount";
import { PhoneLink } from "@/components/PhoneLink";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteLogo } from "@/components/SiteLogo";
import { salon } from "@/lib/salon";

export const metadata = {
  title: "Membership | The Scissor Room",
  description:
    "Membership card preview for The Scissor Room in Zirakpur. Prices, benefits, and join terms are not published yet.",
};

const tiers = ["Tier 1", "Tier 2", "Tier 3", "Tier 4"];

export default function MembershipPage() {
  return (
    <>
      <SiteHeader />
      <main className="membership-page">
        <section className="membership-hero">
          <div className="shell membership-hero-grid">
            <div>
              <p className="kicker">Membership</p>
              <h1 className="display mt-3 text-5xl md:text-7xl">A card for regular visits.</h1>
              <p className="mt-4 max-w-xl text-[var(--muted)]">
                This page is a preview. The Scissor Room has not published membership prices,
                benefits, or join terms. Every amount and benefit below is a placeholder.
              </p>
              <p className="membership-flag">Placeholder preview. Not an offer.</p>
            </div>
            <article className="membership-card" aria-label="Placeholder membership card">
              <div className="membership-card-top">
                <SiteLogo />
                <span>Placeholder</span>
              </div>
              <p className="membership-card-kicker">Membership card</p>
              <p className="display membership-card-title">The Scissor Room</p>
              <p className="membership-card-meta">Zirakpur · card name to be confirmed</p>
              <div className="membership-card-foot">
                <span>Member name</span>
                <span>Valid until confirmed</span>
              </div>
            </article>
          </div>
        </section>

        <section className="section" id="packages">
          <div className="shell">
            <p className="kicker">Packages</p>
            <h2 className="display mt-3 text-4xl md:text-5xl">Card tiers</h2>
            <p className="mt-4 max-w-2xl text-[var(--muted)]">
              Card names, package values, and charges are not published yet. Each cell is a
              placeholder until the salon confirms the tiers.
            </p>
            <div className="membership-table-wrap">
              <table className="membership-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Package value</th>
                    <th>Charge</th>
                  </tr>
                </thead>
                <tbody>
                  {tiers.map((tier) => (
                    <tr key={tier}>
                      <td data-label="Category">
                        <span className="membership-placeholder">Placeholder</span>
                        {tier} name to be confirmed
                      </td>
                      <td data-label="Package value">
                        <span className="membership-placeholder">Placeholder</span>
                        Value to be confirmed
                      </td>
                      <td data-label="Charge">
                        <span className="membership-placeholder">Placeholder</span>
                        Price to be confirmed
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="section" id="benefits" style={{ background: "var(--bg-soft)" }}>
          <div className="shell">
            <p className="kicker">Benefits</p>
            <h2 className="display mt-3 text-4xl md:text-5xl">What the card includes</h2>
            <p className="mt-4 max-w-2xl text-[var(--muted)]">
              No membership benefits are listed on the current site or in the services catalog.
              These lines stay as placeholders until the salon confirms them.
            </p>
            <div className="membership-benefits">
              {[
                "Included services to be confirmed",
                "Visit allowance to be confirmed",
                "Card validity to be confirmed",
                "What the card does not cover, to be confirmed",
              ].map((item) => (
                <article key={item} className="card p-6">
                  <p className="membership-placeholder">Placeholder</p>
                  <h3 className="display mt-3 text-3xl">{item}</h3>
                </article>
              ))}
            </div>
            <ul className="membership-terms">
              <li>Placeholder: whether a card can be combined with another offer is not confirmed.</li>
              <li>Placeholder: card validity is not confirmed.</li>
              <li>Placeholder: refund terms are not confirmed.</li>
              <li>Placeholder: taxes, if any, are not confirmed.</li>
            </ul>
          </div>
        </section>

        <section className="section" id="join">
          <div className="shell membership-join">
            <div>
              <p className="kicker">How to join</p>
              <h2 className="display mt-3 text-4xl md:text-5xl">Ask the salon for a card.</h2>
              <p className="mt-4 max-w-xl text-[var(--muted)]">
                Placeholder: the salon has not published a join process. Until it does, use the
                existing salon contacts below. No price is taken on this page.
              </p>
            </div>
            <div className="membership-join-actions">
              <a className="btn btn-primary" href={salon.whatsapp} target="_blank" rel="noreferrer">
                Ask on WhatsApp
              </a>
              <a className="btn btn-ghost" href={`tel:${salon.phoneTel}`}>
                Call {salon.phoneDisplay}
              </a>
              <Link className="btn btn-ghost" href="/#visit">
                Visit the salon
              </Link>
              <p className="text-sm text-[var(--muted)]">{salon.address}</p>
            </div>
          </div>
        </section>
      </main>
      <footer className="site-footer border-t py-10" style={{ borderColor: "var(--line)" }}>
        <div className="shell flex flex-col gap-3 text-sm text-[var(--muted)] md:flex-row md:items-center md:justify-between">
          <p>The Scissor Room · Zirakpur</p>
          <p className="footer-links">
            <PhoneLink />
            <span aria-hidden="true">·</span>
            <a href={salon.instagram} target="_blank" rel="noreferrer">
              Instagram
            </a>
            <span aria-hidden="true">·</span>
            <a href={salon.youtube} target="_blank" rel="noreferrer">
              YouTube
            </a>
          </p>
        </div>
      </footer>
      <ChatMount />
    </>
  );
}
