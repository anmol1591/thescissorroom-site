"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { salon } from "@/lib/salon";
import { SiteLogo } from "./SiteLogo";
import { ThemeToggle } from "./ThemeToggle";

const salonLinks = [
  { hash: "#top", label: "Home" },
  { hash: "#services", label: "Services" },
  { hash: "#aesthetics", label: "Aesthetics" },
  { hash: "#offers", label: "Offers" },
  { hash: "#clients", label: "Clients" },
];

const visitLinks = [
  { hash: "#book", label: "Book" },
  { hash: "#visit", label: "Visit" },
];

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function scrollToHash(hash: string) {
  const id = hash.replace(/^#/, "");
  const target = document.getElementById(id);
  if (!target) return;
  target.scrollIntoView({
    behavior: prefersReducedMotion() ? "auto" : "smooth",
    block: "start",
  });
  if (location.hash !== hash) history.pushState(null, "", hash);
}

function restoreScroll(scrollY: number) {
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  window.scrollTo(0, scrollY);
  root.style.scrollBehavior = previous;
}

function sectionHref(onHome: boolean, hash: string) {
  if (onHome) return hash;
  return hash === "#top" ? "/" : `/${hash}`;
}

export function SiteHeader() {
  const pathname = usePathname() || "/";
  const onHome = pathname === "/";
  const groups = [
    {
      title: "Salon",
      links: salonLinks.map((link) => ({
        href: sectionHref(onHome, link.hash),
        label: link.label,
      })),
    },
    {
      title: "Visit and learn",
      links: [
        ...visitLinks.map((link) => ({
          href: sectionHref(onHome, link.hash),
          label: link.label,
        })),
        { href: "/membership", label: "Membership" },
        { href: "/academy", label: "Academy" },
        { href: "/certification", label: "Certification" },
      ],
    },
  ];
  const links = groups.flatMap((group) => group.links);
  const [open, setOpen] = useState(false);
  const [overHero, setOverHero] = useState(onHome);
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const lockedScrollY = useRef(0);
  const pendingHash = useRef<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const header = document.querySelector(".site-header");
    if (!header) return;

    const syncHeaderHeight = () => {
      document.documentElement.style.setProperty(
        "--header-height",
        `${Math.ceil(header.getBoundingClientRect().height)}px`,
      );
    };

    syncHeaderHeight();
    const observer = new ResizeObserver(syncHeaderHeight);
    observer.observe(header);
    window.addEventListener("resize", syncHeaderHeight);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", syncHeaderHeight);
    };
  }, []);

  useEffect(() => {
    function onScroll() {
      if (document.documentElement.classList.contains("menu-locked")) return;
      setOverHero(onHome && window.scrollY < window.innerHeight * 0.72);
      setScrolled(!onHome || window.scrollY > window.innerHeight - 72);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [onHome]);

  useEffect(() => {
    if (!open) return;
    lockedScrollY.current = window.scrollY;
    const previousOverflow = document.body.style.overflow;
    const previousPosition = document.body.style.position;
    const previousTop = document.body.style.top;
    const previousWidth = document.body.style.width;
    document.documentElement.classList.add("menu-locked");
    document.body.classList.add("menu-open");
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${lockedScrollY.current}px`;
    document.body.style.width = "100%";

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    function blockScroll(event: Event) {
      event.preventDefault();
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", blockScroll, { passive: false });
    window.addEventListener("touchmove", blockScroll, { passive: false });
    return () => {
      const target = pendingHash.current;
      pendingHash.current = null;
      document.documentElement.classList.remove("menu-locked");
      document.body.classList.remove("menu-open");
      window.removeEventListener("wheel", blockScroll);
      window.removeEventListener("touchmove", blockScroll);
      document.body.style.overflow = previousOverflow;
      document.body.style.position = previousPosition;
      document.body.style.top = previousTop;
      document.body.style.width = previousWidth;
      restoreScroll(lockedScrollY.current);
      window.removeEventListener("keydown", onKey);
      if (target) {
        requestAnimationFrame(() => scrollToHash(target));
      }
    };
  }, [open]);

  function goToSection(event: MouseEvent<HTMLAnchorElement>, href: string) {
    if (!href.startsWith("#")) {
      if (open) setOpen(false);
      return;
    }
    event.preventDefault();
    if (open) {
      pendingHash.current = href;
      setOpen(false);
      return;
    }
    scrollToHash(href);
  }

  return (
    <header className={`site-header${overHero ? " over-hero" : ""}${scrolled ? " is-scrolled" : ""}${open ? " menu-open" : ""}`}>
      <div className="shell flex items-center justify-between gap-3 py-3">
        <Link
          href={onHome ? "#top" : "/"}
          className="site-logo-link"
          aria-label="The Scissor Room"
          onClick={onHome ? (event) => goToSection(event, "#top") : undefined}
        >
          <SiteLogo />
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button
            type="button"
            className={`menu-toggle${open ? " is-open" : ""}`}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
            data-testid="menu-toggle"
          >
            <span />
            <span />
          </button>
        </div>
      </div>

      {mounted &&
        createPortal(
          <div
            id="site-menu"
            className={`menu-layer${open ? " is-open" : ""}${overHero ? " over-hero" : ""}`}
            data-testid="site-menu"
            aria-hidden={!open}
            inert={!open}
          >
            <button
              type="button"
              className="menu-dismiss"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
            />
            <nav className="menu-panel" aria-label="Primary">
              <div className="menu-groups">
                {groups.map((group) => (
                  <div key={group.title} className="menu-group">
                    <p className="menu-group-title">{group.title}</p>
                    {group.links.map((link) => {
                      const index = links.findIndex((item) => item.href === link.href && item.label === link.label);
                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          style={{
                            transitionDelay: open
                              ? `${70 + index * 45}ms`
                              : `${(links.length - index) * 28}ms`,
                          }}
                          onClick={(event) => goToSection(event, link.href)}
                        >
                          {link.label}
                        </Link>
                      );
                    })}
                  </div>
                ))}
              </div>
              <a
                className="menu-call"
                href={`tel:${salon.phoneTel}`}
                style={{ transitionDelay: open ? `${70 + links.length * 45}ms` : "0ms" }}
                onClick={() => setOpen(false)}
              >
                Call {salon.phoneDisplay}
              </a>
            </nav>
          </div>,
          document.body,
        )}
    </header>
  );
}
