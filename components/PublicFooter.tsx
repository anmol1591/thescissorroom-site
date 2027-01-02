import { salon } from "@/lib/salon";
import { PhoneLink } from "./PhoneLink";

export function PublicFooter() {
  return (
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
  );
}
