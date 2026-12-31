import type { ReactNode } from "react";

type IconProps = {
  className?: string;
};

function Svg({ children, className }: IconProps & { children: ReactNode }) {
  return (
    <svg
      className={className}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function CalendarIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M8 3.5v3M16 3.5v3M3.5 10h17" />
    </Svg>
  );
}

export function ChatIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M5 18.5 3.5 21l3.2-1.2A8.5 8.5 0 1 0 5 18.5Z" />
    </Svg>
  );
}

export function SoundOffIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4.5 9.5h3.2L12 6.2v11.6L7.7 14.5H4.5z" />
      <path d="m16 9.2 4.2 5.6M20.2 9.2 16 14.8" />
    </Svg>
  );
}

export function SoundOnIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4.5 9.5h3.2L12 6.2v11.6L7.7 14.5H4.5z" />
      <path d="M15.4 9.2a3.4 3.4 0 0 1 0 5.6" />
      <path d="M17.6 7.2a6.2 6.2 0 0 1 0 9.6" />
    </Svg>
  );
}

export function PlayIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M10 8.8v6.4L15.2 12 10 8.8Z" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function ReviewPlayIcon({ className }: IconProps) {
  return (
    <svg className={className} width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8.1 5.35c-.72-.43-1.6.1-1.6.93v11.44c0 .83.88 1.36 1.6.93l9.35-5.72c.7-.43.7-1.43 0-1.86L8.1 5.35Z" />
    </svg>
  );
}

export function ReviewPauseIcon({ className }: IconProps) {
  return (
    <svg className={className} width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="6.1" y="5" width="4.1" height="14" rx="1.7" />
      <rect x="13.8" y="5" width="4.1" height="14" rx="1.7" />
    </svg>
  );
}

export function MapIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 21s6.5-5.2 6.5-10.2A6.5 6.5 0 0 0 5.5 10.8C5.5 15.8 12 21 12 21Z" />
      <circle cx="12" cy="10.5" r="2.2" />
    </Svg>
  );
}

export function MailIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="m4.5 7.5 7.5 6 7.5-6" />
    </Svg>
  );
}

export function SendIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 12 20 4l-6.5 16-2.2-6.3L4 12Z" />
    </Svg>
  );
}

export function TrashIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M5 7.5h14" />
      <path d="M9.5 7.5V5.8A1.3 1.3 0 0 1 10.8 4.5h2.4A1.3 1.3 0 0 1 14.5 5.8v1.7" />
      <path d="M8 7.5 8.7 19h6.6L16 7.5" />
    </Svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Svg>
  );
}

export function ImagesIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3.5" y="6.5" width="13" height="13" rx="2" />
      <path d="M8 6.5V5.8A2 2 0 0 1 10 3.8h8.2A2 2 0 0 1 20.2 5.8V14a2 2 0 0 1-2 2H16.5" />
    </Svg>
  );
}

export function ArrowLeftIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M15 5.5 8.5 12 15 18.5" />
    </Svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M9 5.5 15.5 12 9 18.5" />
    </Svg>
  );
}

export function CatalogIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4.5 6.2h6A2.3 2.3 0 0 1 12.8 8.5V19H6.8A2.3 2.3 0 0 0 4.5 16.7V6.2Z" />
      <path d="M19.5 6.2h-6A2.3 2.3 0 0 0 11.2 8.5V19h6a2.3 2.3 0 0 0 2.3-2.3V6.2Z" />
    </Svg>
  );
}

export function DownloadIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 4.5v10" />
      <path d="m8 11 4 4 4-4" />
      <path d="M5 19.5h14" />
    </Svg>
  );
}

export function HomeIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4.5 11.5 12 4.5l7.5 7" />
      <path d="M7 10.5V19h10v-8.5" />
    </Svg>
  );
}

export function PhoneIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M7.2 3.8h2.3c.5 0 .9.3 1 .8l.7 3.1c.1.4 0 .8-.3 1.1L9.6 10c.8 1.7 2.2 3.1 3.9 3.9l1.2-1.3c.3-.3.7-.4 1.1-.3l3.1.7c.5.1.8.5.8 1v2.3c0 .6-.5 1.1-1.1 1.1C10.8 17.4 6.6 13.2 6.1 4.9c0-.6.5-1.1 1.1-1.1Z" />
    </Svg>
  );
}
