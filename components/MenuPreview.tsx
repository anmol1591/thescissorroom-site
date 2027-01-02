"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { salon } from "@/lib/salon";
import { SiteLogo } from "./SiteLogo";
import { ThemeToggle } from "./ThemeToggle";

const groups = [
  {
    title: "Salon",
    links: [
      { href: "/", label: "Home" },
      { href: "/#services", label: "Services" },
      { href: "/#aesthetics", label: "Aesthetics" },
      { href: "/#offers", label: "Offers" },
      { href: "/#clients", label: "Clients" },
    ],
  },
  {
    title: "Visit and learn",
    links: [
      { href: "/#book", label: "Book" },
      { href: "/#visit", label: "Visit" },
      { href: "/membership", label: "Membership" },
      { href: "/academy", label: "Academy" },
      { href: "/certification", label: "Certification" },
    ],
  },
];

export function MenuPreview() {
  const [open, setOpen] = useState(true);

  useEffect(() => {
    const header = document.querySelector(".menu-preview-page .site-header");
    if (!header) return;
    const sync = () => {
      document.documentElement.style.setProperty(
        "--header-height",
        `${Math.ceil(header.getBoundingClientRect().height)}px`,
      );
    };
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, []);

  return (
    <div className="menu-preview-page">
      <header className="site-header is-scrolled">
        <div className="shell flex items-center justify-between gap-3 py-3">
          <Link href="/" className="site-logo-link" aria-label="The Scissor Room">
            <SiteLogo />
          </Link>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button
              type="button"
              className={`menu-toggle${open ? " is-open" : ""}`}
              aria-expanded={open}
              aria-controls="menu-preview-panel"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((value) => !value)}
              data-testid="menu-preview-toggle"
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <main className="menu-preview-stage">
        <div className="shell">
          <p className="kicker">Menu preview</p>
          <h1 className="display mt-3 text-4xl md:text-5xl">Grouped toggle</h1>
          <p className="mt-3 max-w-xl text-[var(--muted)]">
            This toggle opens two groups so ten destinations stay readable. The live site menu
            uses the same grouped layout.
          </p>
        </div>
      </main>

      {open && (
        <div className="menu-preview-layer" id="menu-preview-panel" data-testid="menu-preview-panel">
          <button
            type="button"
            className="menu-preview-dismiss"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          />
          <nav className="menu-preview-panel" aria-label="Proposed menu">
            {groups.map((group) => (
              <div key={group.title} className="menu-preview-group">
                <p>{group.title}</p>
                {group.links.map((link) => (
                  <Link key={link.href} href={link.href}>
                    {link.label}
                  </Link>
                ))}
              </div>
            ))}
            <a className="menu-preview-call" href={`tel:${salon.phoneTel}`}>
              Call {salon.phoneDisplay}
            </a>
          </nav>
        </div>
      )}
    </div>
  );
}
