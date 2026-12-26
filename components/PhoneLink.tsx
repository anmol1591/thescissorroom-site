import { salon } from "@/lib/salon";
import { PhoneIcon } from "./Icons";

export function PhoneLink({ className }: { className?: string }) {
  return (
    <a className={`phone-link${className ? ` ${className}` : ""}`} href={`tel:${salon.phoneTel}`}>
      <PhoneIcon />
      <span>{salon.phoneDisplay}</span>
    </a>
  );
}
