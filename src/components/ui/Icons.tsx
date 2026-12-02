import type { SVGProps } from "react";
import type { ServiceIconName } from "@/data/services";
import type { SocialId } from "@/data/site";

type P = SVGProps<SVGSVGElement>;
const base = (p: P) => ({ viewBox: "0 0 24 24", "aria-hidden": true, focusable: false, ...p }) as P;

export const GitHubIcon = (p: P) => (
  <svg {...base(p)} fill="currentColor">
    <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.56-.29-5.25-1.28-5.25-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.7 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
  </svg>
);

export const LinkedInIcon = (p: P) => (
  <svg {...base(p)} fill="currentColor">
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
  </svg>
);

export const XIcon = (p: P) => (
  <svg {...base(p)} fill="currentColor">
    <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z" />
  </svg>
);

export const InstagramIcon = (p: P) => (
  <svg {...base(p)} fill="none" stroke="currentColor" strokeWidth={1.8}>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4.2" />
    <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
  </svg>
);

export const MailIcon = (p: P) => (
  <svg {...base(p)} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m4 7 8 6 8-6" />
  </svg>
);

export const WhatsAppIcon = (p: P) => (
  <svg {...base(p)} fill="currentColor">
    <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.47-2.4-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35ZM12.04 21.5h-.01a9.43 9.43 0 0 1-4.8-1.32l-.35-.2-3.57.93.96-3.48-.23-.36a9.4 9.4 0 0 1-1.44-5.02c0-5.2 4.24-9.43 9.45-9.43a9.4 9.4 0 0 1 9.43 9.44c0 5.2-4.24 9.44-9.44 9.44Zm8.03-17.47A11.3 11.3 0 0 0 12.04.7C5.78.7.69 5.78.69 12.04c0 2 .52 3.95 1.52 5.67L.6 23.3l5.72-1.5a11.32 11.32 0 0 0 5.72 1.46h.01c6.25 0 11.34-5.09 11.35-11.35 0-3.03-1.18-5.88-3.33-8.02Z" />
  </svg>
);

export const ArrowIcon = (p: P) => (
  <svg {...base(p)} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);

export const ArrowUpIcon = (p: P) => (
  <svg {...base(p)} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 19V5M5 12l7-7 7 7" />
  </svg>
);

export const CopyIcon = (p: P) => (
  <svg {...base(p)} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <rect x="8" y="8" width="13" height="13" rx="2.5" />
    <path d="M16 8V5.5A2.5 2.5 0 0 0 13.5 3h-8A2.5 2.5 0 0 0 3 5.5v8A2.5 2.5 0 0 0 5.5 16H8" />
  </svg>
);

export const CheckIcon = (p: P) => (
  <svg {...base(p)} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="m5 12.5 4.5 4.5L19 7" />
  </svg>
);

export const DownloadIcon = (p: P) => (
  <svg {...base(p)} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
  </svg>
);

export const MapPinIcon = (p: P) => (
  <svg {...base(p)} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);

export function SocialIcon({ id, ...p }: P & { id: SocialId }) {
  switch (id) {
    case "github":
      return <GitHubIcon {...p} />;
    case "linkedin":
      return <LinkedInIcon {...p} />;
    case "x":
      return <XIcon {...p} />;
    case "instagram":
      return <InstagramIcon {...p} />;
    case "email":
      return <MailIcon {...p} />;
    case "whatsapp":
      return <WhatsAppIcon {...p} />;
  }
}

/* ───────── Service line icons (1.5px strokes, 32px grid) ───────── */

const PATHS: Record<ServiceIconName, string[]> = {
  webapp: ["M4 7.5h24v17H4z", "M4 11.5h24", "M7 9.5h.01M9.5 9.5h.01", "M12.5 16.5l3 3 5-6", "M9 21h6"],
  chat: ["M5 7h17a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-9l-5 4v-4H5a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3z", "M9.5 14h.01M13.5 14h.01M17.5 14h.01", "M27 11.5c1.6.6 3 2 3 4.5v7l-3-2"],
  agent: ["M16 4v4", "M9 8h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3z", "M12 14.5v1.5M20 14.5v1.5", "M13 19.5c1.8 1.2 4.2 1.2 6 0", "M3 14v4M29 14v4", "M11 23v5M21 23v5"],
  code: ["M11 9l-7 7 7 7", "M21 9l7 7-7 7", "M18.5 6l-5 20"],
  mobile: ["M10 3h12a2 2 0 0 1 2 2v22a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z", "M14 25.5h4", "M12 9h8M12 13h5"],
  business: ["M4 13l3-7h18l3 7", "M4 13a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0", "M6 16v11h20V16", "M13 27v-6h6v6"],
  cloud: ["M9 23a6 6 0 0 1-.8-11.95A8 8 0 0 1 23.6 10 6.5 6.5 0 0 1 24 23z", "M16 14v7", "M13 18l3 3 3-3"],
  consult: ["M16 4a8 8 0 0 0-4.5 14.6V22h9v-3.4A8 8 0 0 0 16 4z", "M12.5 26h7", "M14 29h4", "M16 9.5l1.2 2.6 2.8.3-2.1 1.9.6 2.8-2.5-1.4-2.5 1.4.6-2.8-2.1-1.9 2.8-.3z"],
};

export function ServiceIcon({ name, ...p }: P & { name: ServiceIconName }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden focusable={false} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" {...p}>
      {PATHS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

export const SparkIcon = (p: P) => (
  <svg {...base(p)} fill="currentColor">
    <path d="M12 1.5c.6 5.6 3.3 8.4 9 9-5.7.6-8.4 3.4-9 9-.6-5.6-3.3-8.4-9-9 5.7-.6 8.4-3.4 9-9Z" />
  </svg>
);

export const CapIcon = (p: P) => (
  <svg {...base(p)} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 9l10-4.5L22 9l-10 4.5z" />
    <path d="M6 11v5c2 1.8 4 2.5 6 2.5s4-.7 6-2.5v-5" />
    <path d="M22 9v5" />
  </svg>
);

export const AwardIcon = (p: P) => (
  <svg {...base(p)} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="9" r="6" />
    <path d="M9 14.2 7.5 22l4.5-2.5 4.5 2.5-1.5-7.8" />
    <path d="m9.6 9 1.7 1.7 3.2-3.4" />
  </svg>
);
