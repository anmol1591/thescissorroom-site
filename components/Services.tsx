import { catalogCover, catalogDownloadName, catalogPdf } from "@/lib/salon";
import { CatalogSlider } from "./CatalogSlider";
import { DownloadIcon } from "./Icons";
import { Reveal } from "./Reveal";

export function Services() {
  return (
    <section id="services" className="section">
      <div className="shell">
        <Reveal>
          <p className="kicker">Services</p>
          <h2 className="display mt-3 text-5xl md:text-6xl">Care, cut, and finish.</h2>
          <p className="mt-4 max-w-2xl text-[var(--muted)]">
            Skin, hair, makeup, lashes, and extensions from the salon catalog. Open the catalog
            for the full menu. Prices are confirmed by the salon.
          </p>
        </Reveal>
        <Reveal>
          <div className="catalog-hero mt-8">
            <img src={catalogCover} alt="The Scissor Room salon services catalog cover" />
            <div>
              <p className="kicker">Salon catalog</p>
              <h3 className="display mt-3 text-4xl">Salon Services Catalog</h3>
              <p className="mt-3 max-w-xl text-[var(--muted)]">
                Browse the printed menu for beauty, hair, body, nails, lashes, and makeup.
              </p>
              <div className="catalog-actions mt-6">
                <a
                  className="btn btn-primary"
                  href={catalogPdf}
                  target="_blank"
                  rel="noreferrer"
                  data-testid="open-catalog"
                >
                  Open catalog
                </a>
                <a
                  className="btn btn-ghost"
                  href={catalogPdf}
                  download={catalogDownloadName}
                  data-testid="download-catalog"
                >
                  <DownloadIcon />
                  Download catalog
                </a>
              </div>
            </div>
          </div>
        </Reveal>
        <Reveal>
          <CatalogSlider />
        </Reveal>
      </div>
    </section>
  );
}
