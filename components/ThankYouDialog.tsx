"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { salon } from "@/lib/salon";
import { CloseIcon, MapIcon } from "./Icons";

export function ThankYouDialog({
  message,
  onClose,
  showLocation = false,
}: {
  message: string;
  onClose: () => void;
  showLocation?: boolean;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const timer = window.setTimeout(() => onCloseRef.current(), 5000);
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onCloseRef.current();
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return createPortal(
    <div className="thankyou-dialog" role="dialog" aria-modal="true" aria-labelledby="thankyou-message" data-testid="thankyou-dialog">
      <button type="button" className="thankyou-backdrop" aria-label="Close" onClick={() => onCloseRef.current()} />
      <div className="thankyou-card">
        <button
          ref={closeRef}
          type="button"
          className="thankyou-close"
          aria-label="Close"
          data-testid="thankyou-close"
          onClick={() => onCloseRef.current()}
        >
          <CloseIcon />
        </button>
        <div className="thankyou-body">
          <div className="thankyou-logo">
            <Image className="thankyou-logo-light" src="/logo-light.png" alt="The Scissor Room" width={340} height={244} />
            <Image className="thankyou-logo-dark" src="/logo-dark.png" alt="" width={340} height={244} />
          </div>
          <p id="thankyou-message" className="thankyou-message">
            {message}
          </p>
        </div>
        {showLocation && (
          <div className="thankyou-footer">
            <a
              className="btn btn-primary thankyou-location"
              href={salon.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="thankyou-open-location"
            >
              <MapIcon />
              Open location
            </a>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
