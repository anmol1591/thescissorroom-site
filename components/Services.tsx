import { services } from "@/lib/salon";
import { Reveal } from "./Reveal";

export function Services() {
  return (
    <section id="services" className="section">
      <div className="shell">
        <Reveal>
          <p className="kicker">Services</p>
          <h2 className="display mt-3 text-5xl md:text-6xl">Care, cut, and finish.</h2>
          <p className="mt-4 max-w-2xl text-[var(--muted)]">
            The Google listing does not publish a priced menu. These services are named on the
            listing, in Google reviews, or on the salon’s public YouTube channel. Prices will be
            added when the salon shares them.
          </p>
        </Reveal>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <Reveal key={service.name} delay={index * 40}>
              <article className="card h-full p-6">
                <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent)]">{service.source}</p>
                <h3 className="display mt-3 text-3xl">{service.name}</h3>
                <p className="mt-3 text-[var(--muted)]">{service.detail}</p>
                <p className="mt-5 text-sm font-semibold">Price on request</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
