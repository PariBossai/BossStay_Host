import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

function BaseIcon({ children, ...props }: IconProps) {
  return (
    <svg
      className="ico"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export function DashboardIcon() {
  return (
    <BaseIcon>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </BaseIcon>
  );
}

export function HomeIcon() {
  return (
    <BaseIcon>
      <path d="M3 11l9-7 9 7v9H3z" />
      <path d="M9 20v-6h6v6" />
    </BaseIcon>
  );
}

export function CalendarIcon() {
  return (
    <BaseIcon>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </BaseIcon>
  );
}

export function ListIcon() {
  return (
    <BaseIcon>
      <path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01" />
    </BaseIcon>
  );
}

export function RupeeIcon() {
  return (
    <BaseIcon>
      <path d="M7 5h10M7 9h10M7 5c6 0 6 8 0 8l7 6" />
    </BaseIcon>
  );
}

export function StarIcon() {
  return (
    <BaseIcon>
      <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
    </BaseIcon>
  );
}

export function MessageIcon() {
  return (
    <BaseIcon>
      <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
    </BaseIcon>
  );
}

export function ChevronLeftIcon() {
  return (
    <BaseIcon>
      <path d="M15 6l-6 6 6 6" />
    </BaseIcon>
  );
}

export function ChevronRightIcon() {
  return (
    <BaseIcon>
      <path d="M9 6l6 6-6 6" />
    </BaseIcon>
  );
}

export function DownloadIcon() {
  return (
    <BaseIcon>
      <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
    </BaseIcon>
  );
}

export function BankIcon() {
  return (
    <BaseIcon>
      <path d="M3 10l9-6 9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18" />
    </BaseIcon>
  );
}

export function CheckIcon() {
  return (
    <BaseIcon strokeWidth={2.6}>
      <path d="M5 12l5 5 9-10" />
    </BaseIcon>
  );
}

export function PropertiesIcon() {
  return (
    <BaseIcon>
      <rect x="4" y="3" width="10" height="18" rx="1.5" />
      <path d="M14 9h5a1 1 0 0 1 1 1v11h-6" />
      <path d="M8 7h2M8 11h2M8 15h2" />
    </BaseIcon>
  );
}

export function PencilIcon() {
  return (
    <BaseIcon>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
    </BaseIcon>
  );
}

export function EyeIcon() {
  return (
    <BaseIcon>
      <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" />
      <circle cx="12" cy="12" r="2.8" />
    </BaseIcon>
  );
}

export function TrashIcon() {
  return (
    <BaseIcon>
      <path d="M3 6h18" />
      <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
    </BaseIcon>
  );
}

export function PauseIcon() {
  return (
    <BaseIcon>
      <circle cx="12" cy="12" r="9" />
      <path d="M10 9v6M14 9v6" />
    </BaseIcon>
  );
}

export function PlayIcon() {
  return (
    <BaseIcon>
      <circle cx="12" cy="12" r="9" />
      <path d="M10 8.5l6 3.5-6 3.5z" />
    </BaseIcon>
  );
}

export function SettingsIcon() {
  return (
    <BaseIcon>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </BaseIcon>
  );
}

export function SwitchIcon() {
  return (
    <BaseIcon strokeWidth={1.8}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3.6 9h16.8M3.6 15h16.8" />
      <path d="M12 3a13.5 13.5 0 0 1 0 18M12 3a13.5 13.5 0 0 0 0 18" />
    </BaseIcon>
  );
}
