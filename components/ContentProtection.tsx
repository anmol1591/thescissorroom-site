"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const staffPaths = ["/bookings", "/chat-inbox", "/newsletter"];

function isStaffPath(pathname: string) {
  return staffPaths.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

function isBlockedShortcut(event: KeyboardEvent) {
  const key = event.key;
  const modifier = event.ctrlKey || event.metaKey;
  if (key === "F12" || key === "PrintScreen") return true;
  if (modifier && event.shiftKey && ["I", "J", "C", "i", "j", "c"].includes(key)) return true;
  if (modifier && ["u", "U", "s", "S", "p", "P"].includes(key)) return true;
  if (event.metaKey && event.shiftKey && ["3", "4", "5"].includes(key)) return true;
  return false;
}

export function ContentProtection() {
  const pathname = usePathname() || "/";
  const staff = isStaffPath(pathname);
  const [covered, setCovered] = useState(false);

  useEffect(() => {
    if (staff) {
      document.documentElement.removeAttribute("data-content-protect");
      setCovered(false);
      return;
    }

    document.documentElement.setAttribute("data-content-protect", "on");

    function onContextMenu(event: MouseEvent) {
      event.preventDefault();
    }

    function onKeyDown(event: KeyboardEvent) {
      if (!isBlockedShortcut(event)) return;
      event.preventDefault();
      event.stopPropagation();
    }

    function onKeyUp(event: KeyboardEvent) {
      if (event.key !== "PrintScreen") return;
      event.preventDefault();
    }

    function cover() {
      window.setTimeout(() => {
        if (document.activeElement?.tagName === "IFRAME") return;
        setCovered(true);
      }, 0);
    }

    function reveal() {
      if (!document.hidden) setCovered(false);
    }

    function onVisibility() {
      setCovered(document.hidden);
    }

    document.addEventListener("contextmenu", onContextMenu);
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("keyup", onKeyUp, true);
    window.addEventListener("blur", cover);
    window.addEventListener("focus", reveal);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("contextmenu", onContextMenu);
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("keyup", onKeyUp, true);
      window.removeEventListener("blur", cover);
      window.removeEventListener("focus", reveal);
      document.removeEventListener("visibilitychange", onVisibility);
      document.documentElement.removeAttribute("data-content-protect");
    };
  }, [staff]);

  if (staff || !covered) return null;

  return (
    <div className="content-protection-cover" aria-hidden="true">
      <p>The Scissor Room</p>
    </div>
  );
}
