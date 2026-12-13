import { siteConfig } from "@/lib/site";

/* ==========================================================================
   PROOF WALL data: one source for the homepage Proof Wall, llms.txt and
   llms-full.txt.

   Honesty rules:
   - Quotes are copied from the original messages (Instagram DMs, screenshots
     supplied by Ali on 2026-12-13). The only edits: an ellipsis where a
     sentence is left out, and a comma where the original used a dash (house
     no dash rule). Emoji are dropped.
   - The Instagram reactions are replies to spec designs Ali sent to those
     brands. They are reactions, not client engagements, and are labelled so.
   - The DF Detailing review is a real client's video review of the live
     site; the quote is the summary Ali supplied of what is said in it.
   - Shipped app roles and integrations are owner stated (2026-12-13).
   ========================================================================== */

export const DF_REVIEW = {
  project: "DF Detailing",
  quote:
    "Muhammad Ali did a very good job. I love the website. Very professional, two languages, all photos and videos, fast response day and night. Totally recommend it.",
  attribution: "Founder · DF Detailing",
  video: "/videos/df-detailing-review.mp4",
  poster: "/videos/df-detailing-review-poster.webp",
  live: "https://dfdetailing.be/",
} as const;

export type Reaction = {
  handle: string;
  /** Instagram profile, or null when the chat does not show the handle. */
  profile: string | null;
  context: string;
  /** The reply as written (alt text and llms.txt); the card shows the real screenshot. */
  quote: string;
  /** Crop of Ali's original screenshot: chat header, then the design preview
      and the reply. A dashed line marks where the middle was skipped. */
  image: string;
};

const IG = "https://instagram.com/";

export const IG_REACTIONS: Reaction[] = [
  {
    handle: "@elitevelor",
    profile: `${IG}elitevelor`,
    context: "Verified Brand · Automotive",
    quote: "Hello! Looks great, what would something like this cost",
    image: "/images/proof/dm-elitevelor.jpg",
  },
  {
    handle: "@wash_vegas",
    profile: `${IG}wash_vegas`,
    context: "Las Vegas · Mobile Detailing",
    quote:
      "It really is awesome work you did though. I get about 5 messages a day with website proposals and yours is one of the better ones I\u2019ve seen!!!",
    image: "/images/proof/dm-wash-vegas.jpg",
  },
  {
    handle: "@stitchndriveie",
    profile: `${IG}stitchndriveie`,
    context: "Dublin · Custom Atelier",
    quote:
      "That\u2019s cool, really is and I\u2019m always looking to expand. \u2026 What price am I looking at though?",
    image: "/images/proof/dm-stitchndrive.jpg",
  },
  {
    handle: "@alex.car.detail",
    profile: `${IG}alex.car.detail`,
    context: "Automotive Detailing",
    quote: "Hi. It turned out really well, nice design and functionality.",
    image: "/images/proof/dm-alex-detail.jpg",
  },
  {
    handle: "@ac_lalic",
    profile: `${IG}ac_lalic`,
    context: "Interior Detailing",
    quote: "Nice bro , i like it",
    image: "/images/proof/dm-ac-lalic.jpg",
  },
  {
    handle: "@chipmaster.de",
    profile: `${IG}chipmaster.de`,
    context: "Germany · Performance Tuning",
    quote: "Bombastic",
    image: "/images/proof/dm-chipmaster.jpg",
  },
  {
    handle: "@mma.detailing.au",
    profile: `${IG}mma.detailing.au`,
    context: "Melbourne · Automotive Detailing",
    quote: "Looks good man.",
    image: "/images/proof/dm-mma-detailing.jpg",
  },
  {
    /* The chat header only shows a truncated display name ("AUTO
       DETAILIN…"); the handle was confirmed by Ali on 2026-12-13. */
    handle: "@alterados_detailing",
    profile: "https://www.instagram.com/alterados_detailing",
    context: "LA, IE & OC · Mobile Detailing",
    quote: "Wow that looks great",
    image: "/images/proof/dm-deep-detailing.jpg",
  },
];

/** Ali's Instagram (confirmed by Ali, 2026-12-13): the same profile as the
    footer and JSON-LD, read from siteConfig so it never drifts. */
export const OUTREACH_PROFILE = {
  handle: "@alisiddiqui.dev",
  url: siteConfig.social.instagram ?? "https://www.instagram.com/alisiddiqui.dev/",
} as const;

export type ShippedProof = { name: string; role: string; detail: string; href: string; status: string; live: boolean };

export const SHIPPED_PROOF: ShippedProof[] = [
  {
    name: "Quantiva HQ",
    role: "Lead Flutter Engineer · BytesPlatform",
    detail: "Real time Binance.US and Alpaca trading streams, KYC and AI signals, live on the App Store and Google Play.",
    href: "/work/quantiva-hq",
    status: "Live on both stores",
    live: true,
  },
  {
    name: "AtCare Telehealth",
    role: "Flutter Developer · Atria Technologies",
    detail: "HIPAA aware patient and provider apps with Agora live video and SignalR chat.",
    href: "/work/atcare-telemedicine",
    status: "Client NDA · Walkthrough on Call",
    live: false,
  },
  {
    name: "TezTar & Trippy",
    role: "Full Stack Product Architecture",
    detail: "A multi role GPS delivery ecosystem and a cross platform travel booking app.",
    href: "/work/teztar-delivery",
    status: "Private repos · Walkthrough on Call",
    live: false,
  },
];
