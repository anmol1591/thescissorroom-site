"use client";

import Link from "next/link";
import { useEffect } from "react";
import { SiteLogo } from "./SiteLogo";
import { ThemeToggle } from "./ThemeToggle";

export function StaffHeader() {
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

  return (
    <header className="site-header is-scrolled staff-header">
      <div className="shell flex items-center justify-between gap-3 py-3">
        <Link href="/" className="site-logo-link" aria-label="The Scissor Room">
          <SiteLogo />
        </Link>
        <ThemeToggle />
      </div>
    </header>
  );
}
