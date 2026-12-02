import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { seo, person, hero, socials, contact } from "@/data/site";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: seo.title,
  description: seo.description,
  applicationName: person.name,
  authors: [{ name: person.name }],
  keywords: ["AI Engineer", "Full-Stack Developer", "LLM Agents", "RAG", "Multi-Agent Systems", "LangChain", "Next.js", "Karachi"],
  openGraph: {
    type: "website",
    title: seo.title,
    description: seo.description,
    siteName: person.name,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: seo.title,
    description: seo.description,
    creator: "@Sumayya_FH",
  },
};

export const viewport: Viewport = {
  themeColor: "#08080A",
  colorScheme: "dark",
};

/**
 * Runs before first paint:
 *  - `js-anim` enables animation start-states (skipped for reduced motion)
 *  - `data-preloaded` skips the preloader on repeat visits within the session
 *  - safety net: if the app never hydrates, start-states are removed so content stays visible
 */
const bootScript = `(function(){try{var d=document.documentElement;var r=window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(!r){d.classList.add('js-anim')}if(r||sessionStorage.getItem('sf-preloaded')){d.setAttribute('data-preloaded','')}setTimeout(function(){if(!window.__sfReady){d.classList.remove('js-anim');d.setAttribute('data-preloaded','')}},7000)}catch(e){}})();`;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: person.name,
  jobTitle: hero.role,
  description: seo.description,
  url: siteUrl,
  email: `mailto:${contact.email}`,
  image: `${siteUrl}/profile.png`,
  address: { "@type": "PostalAddress", addressLocality: "Karachi", addressCountry: "PK" },
  knowsAbout: ["LLM Agents", "Retrieval-Augmented Generation", "Multi-Agent Systems", "LangChain", "LangGraph", "Next.js", "FastAPI"],
  sameAs: socials.map((s) => s.href),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geist.variable} ${geistMono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only-focusable fixed left-4 top-4 z-[200] rounded-full bg-fg px-5 py-3 text-sm font-medium text-bg"
        >
          Skip to content
        </a>
        <div className="backdrop" aria-hidden />
        {children}
        <div className="grain" aria-hidden />
      </body>
    </html>
  );
}
