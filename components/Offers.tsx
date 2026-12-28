import { salon } from "@/lib/salon";
import { CalendarIcon, ChatIcon } from "./Icons";
import { Reveal } from "./Reveal";

export function Offers() {
  return (
    <section id="offers" className="section" style={{ background: "var(--bg-soft)" }}>
      <div className="shell">
        <Reveal>
          <p className="kicker">Offers</p>
          <h2 className="display mt-3 text-5xl md:text-6xl">Seasonal notes from the salon.</h2>
          <p className="mt-4 max-w-2xl text-[var(--muted)]">
            Current offer prices are not published on the listing. Ask the salon for today’s
            specials.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <Reveal>
            <article className="card h-full p-6">
              <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent-2)]">Ask the salon</p>
              <h3 className="display mt-3 text-3xl">Today’s offer</h3>
              <p className="mt-3 text-[var(--muted)]">
                Current offer prices are still to be confirmed. Call or WhatsApp for the latest
                package.
              </p>
              <a className="btn btn-primary mt-6" href={salon.whatsapp} target="_blank" rel="noreferrer">
                <ChatIcon />
                Ask on WhatsApp
              </a>
            </article>
          </Reveal>
          <Reveal delay={80}>
            <article className="card h-full p-6">
              <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent)]">Festival care</p>
              <h3 className="display mt-3 text-3xl">Festival specials</h3>
              <p className="mt-3 text-[var(--muted)]">
                The salon shares festival offers through the year. Ask for the package that is
                running now.
              </p>
            </article>
          </Reveal>
          <Reveal delay={140}>
            <article className="card h-full p-6">
              <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent)]">Booking</p>
              <h3 className="display mt-3 text-3xl">Appointments</h3>
              <p className="mt-3 text-[var(--muted)]">
                Reserve your chair in seconds. Choose your service and preferred time, or reach us on WhatsApp at{" "}
                <a href={`tel:${salon.phoneTel}`}>{salon.phoneDisplay}</a>.
              </p>
              <a className="btn btn-primary mt-6" href="#book" data-testid="book-appointment">
                <CalendarIcon />
                Book an Appointment
              </a>
            </article>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
