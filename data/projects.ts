/* ==========================================================================
   PROJECTS — the single source of truth.

   Projects transcribed from the audited `projects.json` (see
   `portfolio-migration-data/` at the workspace root). Every surface — hero
   orbit, pinned shots, archive, process scenes, skills panel and the
   fullscreen viewer — reads from here via `data/portfolio.ts`.

   Screenshots live in /public/portfolio, built from his original captures:
     <slug>-desktop.webp  16:10 card image (cropped, never upscaled)
     <slug>-full.webp     both original screenshots stacked, uncropped — the
                          tall image the viewer scrolls
     <slug>-mobile.webp   only where real phone screens exist

   Missing data stays missing. No project has a year in the audit, so none is
   shown; projects without screenshots render the viewer's "preview
   unavailable" panel; projects without any link hide the link.
   ========================================================================== */

export type ProjectLinks = {
  live?: string;
  playStore?: string;
  appStore?: string;
};

export type Project = {
  slug: string;
  /** Short name, for rows, plates and the viewer title. */
  name: string;
  /** The rest of the original title, where it had one ("ShoesZilla – …"). */
  subtitle?: string;
  category: string;
  /** One-line summary (the audit's short description). */
  summary: string;
  description: string;
  features: string[];
  tech: string[];
  links: ProjectLinks;
  /** Source repositories (lib/proof.ts). Only public ones ever render. */
  repos?: readonly Repo[];
  /** Client owned build: show the NDA status pill beside its links. */
  nda?: boolean;
  /** Absent when the audit found no screenshots. */
  desktopImage?: string;
  fullImage?: string;
  mobileImage?: string;
  /**
   * Brightness of the desktop capture (measured mean luma < 128 → "dark").
   * Picks the VIEW cursor's contrast; independent of the page around it.
   */
  cursorTheme: "light" | "dark";
  featured: boolean;
};

import { REPOS, openRepos, proofStatus, storeLinks, type ProofLink, type Repo } from "@/lib/proof";

const shots = (slug: string, opts: { mobile?: boolean } = {}) => ({
  desktopImage: `/portfolio/${slug}-desktop.webp`,
  fullImage: `/portfolio/${slug}-full.webp`,
  ...(opts.mobile ? { mobileImage: `/portfolio/${slug}-mobile.webp` } : {}),
});

export const projects: Project[] = [
  {
    /* Added 2026-12-09: his flagship live product. Description from his own
       words (crypto and stock trading, signals from market news) and what the
       store screenshots show. Tech not stated yet, so none is listed. */
    slug: "quantiva-hq",
    name: "Quantiva HQ",
    subtitle: "AI Crypto & Stock Trading Signals",
    category: "Fintech App",
    summary:
      "A live crypto and stock trading app that turns market news into trading signals, with AI strategies, portfolio tracking and live charts.",
    description:
      "Quantiva HQ is a crypto and stock trading app, live on Google Play and the App Store. It reads market news to generate trading signals and AI strategies, then gives traders everything to act on them: one portfolio across crypto and stocks, live charts with technical indicators, and an action center that logs every executed signal.",
    features: [
      "Trading signals generated from market news",
      "AI strategies and an AI Insights feed",
      "Crypto and stocks side by side in one dashboard",
      "Portfolio value, holdings, P/L and active strategies at a glance",
      "Action Center for executed signals and take profit hits",
      "Live charts from 8H to 6M with MA, EMA, BOLL, SAR, VOL and MACD",
      "Price alerts and favourites",
      "USD deposits and withdrawals",
    ],
    tech: [],
    links: {
      playStore: "https://play.google.com/store/apps/details?id=com.quantivahq",
      appStore: "https://apps.apple.com/us/app/quantiva-hq/id6762023500",
    },
    nda: true,
    /* Four store screenshots side by side; the mobile view scrolls them. */
    ...shots("quantiva-hq", { mobile: true }),
    cursorTheme: "dark",
    featured: true,
  },
  {
    /* Added 2026-12-08 from the live site and the owner's screenshots. Copy
       is the site's own; tech was read from its public build (React modules,
       Vite-style hashed assets). */
    slug: "trenndi",
    name: "Trenndi",
    subtitle: "Home & Kitchen Store",
    category: "Ecommerce",
    summary:
      "A one stop online store for trending home living, beauty, kitchen gadgets, and packaging essentials.",
    description:
      "Trenndi sells innovative kitchen gadgets and home accessories designed to make everyday tasks easier: \"Smart Tools, Simple Living.\" The storefront pairs a bold kitchen hero with category browsing, shop by room product tabs and a fast path to the cart.",
    features: [
      "Category menu: Home Living, Beauty Products, Electric Home Appliances, Kitchen Accessories & Gadgets",
      "Shop by room product tabs on the home page",
      "Product cards with ratings, prices and add to cart",
      "Product search and cart",
      "WrapRite packaging range",
      "Delivery, returns and support promos in a scrolling banner",
    ],
    tech: ["React", "Vite"],
    links: { live: "https://www.trenndi.com/" },
    ...shots("trenndi"),
    cursorTheme: "dark",
    featured: true,
  },
  {
    /* Added 2026-12-08 from the live site and the owner's screenshots. Copy
       is the site's own; tech is what the site's generator tags report. */
    slug: "df-detailing",
    name: "DF Detailing",
    subtitle: "Premium Auto Detailing & Paint Correction",
    category: "Web Design",
    summary:
      "Website for a premium auto detailing and paint correction studio in Roeselare, Belgium. Certified Angelwax installer.",
    description:
      "A bilingual (English / Dutch) website for DF Detailing, built to turn visitors into bookings: a cinematic hero with \"View our work\" and \"Book your detail\" calls to action, a gallery of the detailing process, and real Google reviews in a testimonials carousel.",
    features: [
      "English / Dutch language switcher",
      "Services, Gallery, Packages and Contacts sections",
      "\"Book now\" calls to action throughout",
      "\"See the process\" photo gallery",
      "Client testimonials carousel from Google reviews",
      "Click to call and cookie consent",
    ],
    tech: ["WordPress", "Elementor", "PHP", "wpLingua"],
    links: { live: "https://dfdetailing.be/" },
    nda: true,
    ...shots("df-detailing"),
    cursorTheme: "dark",
    featured: true,
  },
  {
    slug: "md-scents",
    name: "MD Scents",
    category: "Mobile App",
    summary: "Luxury perfume app with premium shopping experience.",
    description:
      "MD Scents is a perfume focused mobile app experience designed for discovery, brand browsing, and mobile first luxury shopping.",
    features: ["Perfume category browsing", "Brand and size discovery", "Premium shopping flow", "Mobile first experience"],
    tech: ["Flutter"],
    links: { playStore: "https://play.google.com/store/apps/details?id=com.mdscents.app" },
    repos: REPOS.mdScents,
    /* Five real phone captures (home, featured picks, offers, profile, VIP
       club) laid side by side; the mobile view scrolls through all five. */
    ...shots("md-scents", { mobile: true }),
    cursorTheme: "dark",
    featured: true,
  },
  {
    slug: "vendrville",
    name: "VendrVille",
    category: "Mobile App",
    summary: "Discover local vendors, events, and nearby mobile businesses.",
    description:
      "VendrVille helps users find nearby vendors, local businesses, events, and real time vendor activity in one place, with the ability to connect directly and stay updated on local community happenings.",
    features: ["Interactive local discovery", "Event and vendor activity", "Favorites and saved businesses", "Direct local connection"],
    tech: ["Maps"],
    links: {
      playStore: "https://play.google.com/store/apps/details?id=com.vendrville.app",
      appStore: "https://apps.apple.com/us/app/vendrville/id6762909626",
    },
    repos: REPOS.vendrville,
    /* Two real phone captures (map discovery, favourites) side by side. */
    ...shots("vendrville", { mobile: true }),
    cursorTheme: "dark",
    featured: false,
  },
  {
    slug: "teztar",
    name: "TezTar Delivery App",
    category: "Mobile App",
    summary:
      "A real time delivery platform with customer, rider, and shop roles, live tracking, and smooth order management.",
    description:
      "Developed a complete delivery app ecosystem for customers, riders, and shop owners. Features real time order placement, location tracking, delivery assignment, and in app status updates. Designed for reliability, smooth UX, and scalable onboarding.",
    features: [
      "Multi role system: Customer, Rider, Shop Owner",
      "Real time order tracking with live maps",
      "Rider assignment & delivery status updates",
      "Shop dashboard for product & order management",
      "Push notifications for order updates",
      "Location based shop discovery",
    ],
    tech: ["React Native", "Firebase", "Node.js", "Google Maps API", "Push Notifications"],
    links: {},
    repos: REPOS.teztar,
    ...shots("teztar"),
    cursorTheme: "light",
    featured: true,
  },
  {
    slug: "shoeszilla",
    name: "ShoesZilla",
    subtitle: "Footwear Ecommerce Store",
    category: "Ecommerce",
    summary:
      "A fully functional ecommerce shoe store with product catalog, filtering, secure checkout, and responsive design.",
    description:
      "ShoesZilla is a modern ecommerce store with product browsing, size/category filters, cart & wishlist, secure checkout, and customer order management dashboard. Designed for fast, conversion focused online shopping.",
    features: [
      "Product catalog with filtering",
      "Secure checkout with multiple payment options",
      "Inventory & order management",
      "Mobile responsive layout",
      "Cart, wishlist, and customer accounts",
    ],
    tech: ["WordPress", "WooCommerce", "PHP", "MySQL", "CSS"],
    links: { live: "https://shoeszilla.pk/" },
    nda: true,
    ...shots("shoeszilla"),
    cursorTheme: "light",
    featured: true,
  },
  {
    slug: "marhaba",
    name: "Marhaba Perfume Store",
    category: "Ecommerce",
    summary:
      "A premium perfume ecommerce website with smooth shopping experience, categories, and secure checkout.",
    description:
      "Marhaba Perfume Store is a WordPress ecommerce site featuring categorized perfume listings, filtering, secure checkout, and responsive mobile design. Created to offer a premium and conversion focused shopping experience.",
    features: [
      "Category based browsing for Men/Women/Unisex",
      "Mobile responsive product pages",
      "Secure checkout & order management",
      "Wishlist, cart, and account dashboard",
    ],
    tech: ["WordPress", "WooCommerce", "PHP", "MySQL", "CSS"],
    links: { live: "http://newmarhaba.com/" },
    nda: true,
    ...shots("marhaba"),
    cursorTheme: "dark",
    featured: true,
  },
  {
    slug: "the-hijaab",
    name: "The Hijaab",
    subtitle: "Online Hijab & Modest Fashion Store",
    category: "Ecommerce",
    summary:
      "A modern WordPress ecommerce store for hijabs & modest fashion, with product categories, filtering, and secure checkout.",
    description:
      "The Hijaab store offers a clean, elegant, and mobile friendly shopping experience for hijabs, abayas, scarves, and accessories. Includes secure checkout, product filtering, order tracking, and responsive layout.",
    features: [
      "WordPress + WooCommerce setup",
      "Product categories & filtering",
      "Secure checkout & order management",
      "Mobile responsive design",
      "Optimized navigation for user experience",
    ],
    tech: ["WordPress", "WooCommerce", "PHP", "MySQL", "CSS"],
    links: { live: "https://thehijaab.com/" },
    nda: true,
    ...shots("the-hijaab"),
    cursorTheme: "light",
    featured: true,
  },
  {
    slug: "smoothies",
    name: "Smoothies & Shakes",
    subtitle: "Website (Figma UI)",
    category: "UI/UX Design",
    summary:
      "Vibrant web UI design for a Smoothies & Shakes brand, featuring product highlights, smooth interactions, and responsive layout.",
    description:
      "This is a web UI design prototype built in Figma. Features tight, visually appealing layout, clear product presentation, interactive sections, and smooth scrolling. Designed for an engaging digital experience.",
    features: [
      "Full web UI/UX design in Figma",
      "Responsive desktop & mobile layout",
      "Vibrant visuals & product displays",
      "Smooth interactions & scrolling effects",
      "Prototype ready for development",
    ],
    tech: ["Figma", "UI/UX Design", "Prototyping", "Responsive Design"],
    links: {},
    ...shots("smoothies"),
    cursorTheme: "dark",
    featured: false,
  },
  {
    slug: "beauty-parlour",
    name: "Ecommerce Beauty Parlour App",
    category: "Mobile App",
    summary: "A mobile app for beauty parlour bookings and payments.",
    description:
      "Developed a Flutter mobile app for beauty parlours. Features booking system, payment integration (PayPal & Stripe), service selection, and Firebase backend for real time updates. Optimized for smooth customer experience and reliable appointment handling.",
    features: [
      "Service selection & booking",
      "Secure payments via PayPal & Stripe",
      "Firebase backend for real time updates",
      "User friendly interface",
      "Appointment management",
    ],
    tech: ["Flutter", "Firebase", "Stripe", "PayPal", "Dart"],
    links: {},
    ...shots("beauty-parlour"),
    cursorTheme: "light",
    featured: false,
  },
  {
    slug: "sports-fantasy",
    name: "Sports Fantasy App",
    category: "Mobile App",
    summary: "A fantasy sports app with tournaments, player selection, and wallet management.",
    description:
      "Flutter based fantasy sports app where users can select tournaments, manage player lineups, track stats, and use in app wallet for transactions. Designed for smooth interaction and real time score updates.",
    features: [
      "Tournament selection & player lineup",
      "Player detail screen",
      "Wallet & transaction management",
      "Real time scoring & updates",
      "Intuitive mobile interface",
    ],
    tech: ["Flutter", "Firebase", "REST API", "Dart", "State Management"],
    links: {},
    ...shots("sports-fantasy"),
    cursorTheme: "light",
    featured: false,
  },
  {
    /* Merged 2026-12-12: the owner confirmed "Traveling App" and Trippy are
       the same project, so this is its one canonical entry. Screenshots keep
       their original traveling-* filenames. */
    slug: "trippy",
    name: "Trippy",
    subtitle: "Travel & Booking App",
    category: "Mobile App",
    summary: "Mobile app for booking travel experiences with location tracking and payments.",
    description:
      "Built in Flutter, this app allows users to browse travel packages, book trips, make payments, and track locations. Includes multiple payment methods and smooth booking flow.",
    features: [
      "Browse & book travel packages",
      "Payment gateway integration",
      "Location tracking for destinations",
      "Booking management & confirmations",
      "Mobile friendly UI",
    ],
    tech: ["Flutter", "Firebase", "Google Maps", "Payment Gateway", "Dart"],
    links: {},
    repos: REPOS.trippy,
    ...shots("traveling", { mobile: true }),
    cursorTheme: "light",
    featured: false,
  },
  {
    slug: "car-detailing",
    name: "Car Detailing Website",
    category: "Web Design",
    summary: "A modern website for car detailing services.",
    description:
      "Designed in Figma and developed on WordPress. Features service showcase, appointment booking, image galleries, and smooth responsive design. Optimized for desktop and mobile users.",
    features: [
      "Service showcase & booking",
      "Image galleries",
      "Responsive layout",
      "WordPress CMS integration",
      "Clean modern UI",
    ],
    tech: ["WordPress", "Figma", "CSS", "PHP", "Responsive Design"],
    links: {},
    ...shots("car-detailing"),
    cursorTheme: "dark",
    featured: false,
  },
  {
    slug: "car-parts",
    name: "Car Parts & Accessories Website",
    category: "Ecommerce",
    summary: "An ecommerce website for car parts, accessories, and automotive beauty products.",
    description:
      "Built on WordPress, this site showcases a catalog of car parts, accessories, and related beauty products. Features product filtering, shopping cart, checkout, and responsive design for seamless shopping.",
    features: [
      "Product catalog & filtering",
      "Shopping cart & checkout",
      "WordPress CMS backend",
      "Responsive and mobile friendly",
      "Product showcase for automotive accessories",
    ],
    tech: ["WordPress", "WooCommerce", "PHP", "MySQL", "CSS"],
    links: {},
    nda: true,
    ...shots("car-parts"),
    cursorTheme: "dark",
    featured: false,
  },
];

/* ==========================================================================
   SHOWCASE VIEW MODEL

   The flat shape the orbit, archive and fullscreen viewer consume, so those
   components never have to know about editorial fields they don't render.
   ========================================================================== */

export type PortfolioProject = {
  slug: string;
  name: string;
  /** Primary outbound link, or "" when the project has none. */
  url: string;
  /** Button text for `url` — "Visit Live Site", "Get it on Google Play", … */
  linkLabel?: string;
  /** Every other link the project has (e.g. App Store beside Play Store). */
  secondaryLinks?: { url: string; label: string }[];
  /** Every openable link (site, stores, public repos) with short labels. */
  proof: ProofLink[];
  /** Honest status pill ("Client NDA · Walkthrough on Call"), when one applies. */
  status?: string;
  /** Short lowercase kind of the primary link, for the guide's pitch. */
  linkKind?: string;
  /** How `url` is printed. GitHub links show the profile, so a repository
      path (which may contain dashes) never appears as page text. */
  displayUrl?: string;
  desktopImage: string;
  mobileImage?: string;
  /** Tall full-page capture, scrollable inside the fullscreen viewer. */
  fullImage?: string;
  featured: boolean;
  category?: string;
  summary?: string;
  tech?: string[];
  /** Screenshot brightness — picks the VIEW cursor's contrast. */
  cursorTheme?: "light" | "dark";
  /** Shown beside the name when known. The audit records no years. */
  year?: string;
  /** False when there is no desktop capture — renders the graceful fallback. */
  hasShot?: boolean;
  hasMobileShot?: boolean;
};

/** Every openable link a project has: site and stores first, then public code. */
export function projectProof(p: Pick<Project, "links" | "repos">): ProofLink[] {
  return [...storeLinks(p.links), ...openRepos(p.repos)];
}

/** The printed form of a link: "shoeszilla.pk", "github.com/alisiddiqui03". */
function displayUrl(link: ProofLink): string {
  const bare = link.url.replace(/^https?:\/\//, "").replace(/\/$/, "");
  return link.kind === "github" ? bare.split("/").slice(0, 2).join("/") : bare;
}

/** Lowercase kind for the guide's pitch: "live", "play store", "github". */
const KIND_WORD: Record<ProofLink["kind"], string> = {
  live: "live",
  play: "play store",
  ios: "app store",
  github: "github",
};

/** Adapt an editorial `Project` into the flat shape the showcase surfaces use. */
export function toPortfolioProject(p: Project): PortfolioProject {
  const proof = projectProof(p);
  const [link, ...rest] = proof;
  return {
    slug: p.slug,
    name: p.name,
    url: link?.url ?? "",
    linkLabel: link?.label,
    secondaryLinks: rest.map(({ url, label }) => ({ url, label })),
    linkKind:
      p.links.playStore && p.links.appStore ? "play store / app store" : link ? KIND_WORD[link.kind] : undefined,
    proof,
    status: proofStatus(p),
    displayUrl: link ? displayUrl(link) : undefined,
    category: p.category,
    summary: p.summary,
    tech: p.tech,
    desktopImage: p.desktopImage ?? "",
    mobileImage: p.mobileImage,
    fullImage: p.fullImage ?? p.desktopImage,
    featured: p.featured,
    cursorTheme: p.cursorTheme,
    hasShot: Boolean(p.desktopImage),
    hasMobileShot: Boolean(p.mobileImage),
  };
}

/**
 * Responsive showcase ("Looks good here. And here. And here.").
 *
 * That section shows ONE project at three real widths. None of the audited
 * projects has desktop + tablet + phone captures of the same build, and
 * pairing unrelated screenshots would misrepresent the work — so the slot is
 * empty and the section does not render. Fill it in to bring it back:
 *
 *   { name, url, desktopImage, tabletImage, mobileImage }
 *
 * captured at 1440×900, 834×1112 and 390×844.
 */
export type ResponsiveShowcaseEntry = {
  name: string;
  url: string;
  desktopImage: string;
  tabletImage: string;
  mobileImage: string;
};

export const responsiveShowcase: ResponsiveShowcaseEntry | null = null;
