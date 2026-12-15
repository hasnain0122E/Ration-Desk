import type { ReactNode } from "react";

// One icon style: 24 grid, 1.75 stroke, round ends. Icons are decoration: the words carry the meaning.
const PATHS = {
  home: <path d="M4 11.5 12 4l8 7.5M6 10v9h12v-9M10 19v-5h4v5" />,
  give: (
    <>
      <path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5z" />
      <path d="m8.5 12 2.5 2.5 4.5-5" />
    </>
  ),
  register: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 19c.4-3.2 2.7-5 5.5-5s5.1 1.8 5.5 5M18 8v6M15 11h6" />
    </>
  ),
  stock: (
    <>
      <rect x="3.5" y="4" width="17" height="5" rx="1" />
      <rect x="3.5" y="10" width="17" height="5" rx="1" />
      <rect x="3.5" y="16" width="17" height="4" rx="1" />
    </>
  ),
  report: (
    <>
      <path d="M4 20V4M4 20h16" />
      <path d="M8 16v-4M12 16V8M16 16v-6" />
    </>
  ),
  approval: (
    <>
      <rect x="5" y="4.5" width="14" height="16" rx="2" />
      <path d="M9 4.5V3.5h6v1M9 13l2.2 2.2L15.5 11" />
    </>
  ),
  check: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12.3 2.7 2.7L16 9.5" />
    </>
  ),
  ban: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m6 6 12 12" />
    </>
  ),
  warning: (
    <>
      <path d="M12 4 21 19.5H3z" />
      <path d="M12 10v4.5M12 17.2v.1" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5M12 7.8v.1" />
    </>
  ),
  download: <path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14" />,
  arrow: <path d="m9 6 6 6-6 6" />,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return (
    <svg
      className="icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  );
}

/** The brand mark: a container end with its door lines. */
export function BrandMark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 34 34" aria-hidden="true" focusable="false">
      <rect x="3" y="6" width="28" height="22" rx="3" fill="#d4513a" />
      <path d="M9 10v14M14.5 10v14M20 10v14M25.5 10v14" stroke="#0f2f35" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
}
