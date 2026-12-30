"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { CloseIcon } from "./Icons";

export function BookingConfirmDialog({
  message,
  onConfirm,
  onClose,
}: {
  message: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onCloseRef.current();
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return createPortal(
    <div
      className="thankyou-dialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-confirm-message"
      data-testid="booking-confirm-dialog"
    >
      <button type="button" className="thankyou-backdrop" aria-label="Close" onClick={() => onCloseRef.current()} />
      <div className="thankyou-card booking-confirm-card">
        <button
          ref={closeRef}
          type="button"
          className="thankyou-close"
          aria-label="Close"
          data-testid="booking-confirm-close"
          onClick={() => onCloseRef.current()}
        >
          <CloseIcon />
        </button>
        <div className="thankyou-body">
          <div className="thankyou-logo">
            <Image className="thankyou-logo-light" src="/logo-light.png" alt="The Scissor Room" width={340} height={244} />
            <Image className="thankyou-logo-dark" src="/logo-dark.png" alt="" width={340} height={244} />
          </div>
          <p id="booking-confirm-message" className="thankyou-message">
            {message}
          </p>
          <button
            className="btn btn-primary booking-confirm-action"
            type="button"
            data-testid="booking-confirm-submit"
            onClick={onConfirm}
          >
            Confirm
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
