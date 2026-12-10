import type { Metadata, Viewport } from "next";
import {
  Inter_Tight,
  Instrument_Serif,
  JetBrains_Mono,
  Caveat,
} from "next/font/google";
import { siteConfig, me, siteUrl, shareImage, socialLinks } from "@/lib/site";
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
  /* Resolves the share image's absolute URL. Uses the configured domain when
     set, else the Vercel deployment's own URL, else localhost for local
     builds. Canonical and JSON-LD URLs still wait for a real domain. */
  metadataBase: new URL(
    siteUrl ??
      (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : process.env.VERCEL_URL
          ? `https://${process.env.VERCEL_URL}`
          : "http://localhost:3000"),
  ),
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
    ...(siteUrl ? { url: siteUrl } : {}),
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

/**
 * Person, not Organization. This is one developer: claiming an organisation
 * in structured data would misrepresent him to search engines. Only contact
 * data he publishes himself is included; `url`/`image` appear once a real
 * origin is configured.
 */
const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: me.name,
  ...(siteUrl
    ? {
        url: siteUrl,
        image: new URL(shareImage.src, siteUrl).toString(),
      }
    : {}),
  jobTitle: me.role,
  description: siteConfig.description,
  email: `mailto:${siteConfig.email}`,
  telephone: siteConfig.phone.display,
  address: { "@type": "PostalAddress", addressCountry: "IT" },
  sameAs: socialLinks.map((l) => l.href),
  knowsAbout: [
    "Artificial Intelligence",
    "AI Integration",
    "Hybrid App Development",
    "Mobile App Development",
    "Custom Web Applications",
    "CRM Development",
    "SaaS",
    "Fintech",
    "Flutter",
    "Next.js",
    "Node.js",
    "Firebase",
  ],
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
        <Analytics />
      </body>
    </html>
  );
}
