export type Focus = {
  title: string;
  /** Small mono line under the title. */
  label: string;
  description: string;
  stack: string[];
  /** Revealed on hover (desktop) and shown inline on small screens. */
  image: string;
};

/**
 * The three areas the work centres on. No dates by request: the section
 * reads as what he does, not a timeline.
 */
export const experience: Focus[] = [
  {
    title: "Mobile App Development",
    label: "Hybrid apps / iOS & Android",
    description:
      "Designing and building mobile apps for brands, startups, and business needs with a strong focus on product quality, conversion, and usability, from first screen to a live store listing.",
    stack: ["Flutter", "React Native", "Firebase", "REST APIs", "App Store & Play Store"],
    image: "/services/mobile-apps.webp",
  },
  {
    title: "AI & Automation",
    label: "AI powered products / Robotics",
    description:
      "AI features that do real work inside the product: market signals, smart insights and automated workflows, like the news based trading signals in Quantiva HQ.",
    stack: ["AI APIs", "Smart Signals", "Automation", "Node.js", "Python"],
    image: "/services/ai.webp",
  },
  {
    title: "CRM & Dashboards",
    label: "Custom web apps / SaaS",
    description:
      "Custom CRMs, admin panels and SaaS dashboards with backend integrations, built around how a business actually runs: clients, sales, tickets and reports in one place.",
    stack: ["Next.js", "Node.js", "PostgreSQL", "MongoDB", "API Integration"],
    image: "/services/crm.webp",
  },
];

/** The section intro, verbatim from his previous site. */
export const experienceIntro =
  "Building product experiences across mobile, web, and design with a strong focus on clarity, usability, and premium execution.";
