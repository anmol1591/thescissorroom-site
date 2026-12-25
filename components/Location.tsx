import { hours, salon } from "@/lib/salon";
import { MapIcon } from "./Icons";
import { Reveal } from "./Reveal";

export function Location() {
  return (
    <section id="visit" className="section">
      <div className="shell grid gap-8 lg:grid-cols-2">
        <Reveal>
          <p className="kicker">Location</p>
          <h2 className="display mt-3 text-5xl md:text-6xl">Find the room.</h2>
          <p className="mt-4 text-lg">{salon.address}</p>
          <p className="mt-2 text-[var(--muted)]">Plus code {salon.plusCode}</p>
          <p className="mt-2 text-[var(--muted)]">{salon.phoneDisplay}</p>
          <a
            className="btn btn-primary mt-6"
            href={salon.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="open-map"
          >
            <MapIcon />
            Open Google Map
          </a>
          <p className="mt-3 text-sm text-[var(--muted)]">The map opens in a separate window.</p>
        </Reveal>
        <Reveal delay={80}>
          <div className="card p-6">
            <h3 className="display text-3xl">Hours</h3>
            <ul className="mt-4 grid gap-2">
              {hours.map((row) => (
                <li key={row.day} className="flex justify-between border-b py-2" style={{ borderColor: "var(--line)" }}>
                  <span>{row.day}</span>
                  <span className="text-[var(--muted)]">{row.time}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-[var(--muted)]">{salon.hoursNote}</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
