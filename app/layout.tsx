import type { Metadata, Viewport } from "next";
import {
  Inter_Tight,
  Instrument_Serif,
  JetBrains_Mono,
  Caveat,
} from "next/font/google";
import { siteConfig, siteUrl, shareImage } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";
import { siteGraph } from "@/lib/seo/schema";
import { Analytics } from "@/components/analytics/Analytics";
import "./globals.css";

const interTight = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-inter-tight",
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

const instrument = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
  weight: "400",
  style: ["normal", "italic"],
});

/** The margin-note face. Used ONLY for small handwritten asides — never UI. */
const hand = Caveat({
  subsets: ["latin"],
  variable: "--font-hand",
  display: "swap",
  weight: ["500", "600"],
});

const monoLabel = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono-label",
  display: "swap",
  weight: ["400", "500"],
});

/* The browser tab and share title. The person's full name stays in the
   description, structured data and on the page itself. */
/* "Full Stack" without a hyphen: the site's no dash rule covers the tab too. */
const title = "Ali Siddiqui · Full Stack & AI Product Developer";
const description =
  "M Ali Siddiqui builds AI powered products: hybrid iOS and Android apps, custom web apps, CRMs and SaaS, from idea to a live launch.";

export const metadata: Metadata = {
  /* Canonical origin for share images, canonical URLs and JSON-LD:
     NEXT_PUBLIC_SITE_URL, else https://alisiddiqui.vercel.app (lib/site.ts). */
  metadataBase: new URL(siteUrl),
  title: {
    default: title,
    template: `%s | ${title}`,
  },
  description,
  alternates: { canonical: "/" },
  /* His previous site's keywords, plus the stacks his projects are built on. */
  keywords: [
    "AI app developer",
    "AI integration",
    "Full stack developer",
    "Hybrid app development",
    "iOS and Android apps",
    "Custom web app development",
    "CRM development",
    "SaaS development",
    "Fintech app developer",
    "Trading app development",
    "Flutter developer",
    "Mobile app developer",
    "MVP development",
    "Portfolio",
  ],
  authors: [{ name: siteConfig.name }],
  creator: siteConfig.name,
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: title,
    title,
    description,
    locale: "en_US",
    /* Declared at the file's real size (the previous entry claimed
       888×1184 for a 1000×1000 image). */
    images: [
      {
        url: shareImage.src,
        width: shareImage.width,
        height: shareImage.height,
        alt: `${title} | ${siteConfig.name}, ${siteConfig.tagline}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [shareImage.src],
  },
  /* Icons come from the file conventions: app/icon.svg (tabs) and
     app/apple-icon.tsx (iOS), which Next links automatically. */
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2eee3" },
    { media: "(prefers-color-scheme: dark)", color: "#f2eee3" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const themeScript = `try{if(localStorage.getItem("theme")==="dark"){document.documentElement.dataset.theme="dark";document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.setAttribute("content","#0e0e10")})}}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${interTight.variable} ${instrument.variable} ${monoLabel.variable} ${hand.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Applies a saved dark choice before first paint. Light is the default. */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="grain">
        <a className="skip-link t-label" href="#main">
          Skip to content
        </a>
        {children}
        {/* Site wide knowledge graph: Person, ProfessionalService and the
            OfferCatalog of solution pillars (lib/seo/schema.ts). */}
        <JsonLd data={siteGraph()} />
        <Analytics />
      </body>
    </html>
  );
}
