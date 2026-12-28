import Image from "next/image";
import { presentationCover, presentationPdf } from "@/lib/presentation";
import { DownloadIcon } from "./Icons";
import { PresentationSlider } from "./PresentationSlider";
import { Reveal } from "./Reveal";

export function Presentation() {
  return (
    <section id="aesthetics" className="section" style={{ background: "var(--bg-soft)" }}>
      <div className="shell">
        <Reveal>
          <div className="presentation-hero">
            <div className="presentation-hero-media">
              <Image
                src={presentationCover}
                alt="A treatment at The Scissor Room"
                fill
                sizes="(max-width: 859px) 92vw, 36vw"
              />
            </div>
            <div>
              <p className="kicker">Newly added</p>
              <h2 className="display mt-3 text-5xl md:text-6xl">Aesthetics & PMU Services</h2>
              <p className="mt-4 max-w-2xl text-[var(--muted)]">
                Newly added aesthetics and permanent makeup services at The Scissor Room. Choose any of them in the booking form.
              </p>
              <a
                className="btn btn-primary presentation-download mt-6"
                href={presentationPdf}
                download="The-Scissor-Room-Aesthetics-PMU-Services.pdf"
                data-testid="download-presentation"
              >
                <DownloadIcon />
                Download presentation
              </a>
            </div>
          </div>
        </Reveal>
        <Reveal>
          <PresentationSlider />
        </Reveal>
      </div>
    </section>
  );
}
