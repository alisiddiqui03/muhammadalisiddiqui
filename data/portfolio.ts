import { projects, toPortfolioProject, type PortfolioProject } from "./projects";

/* ==========================================================================
   THE PORTFOLIO — one dataset, every surface.

   Derived from `data/projects.ts`, the single source of truth. The hero
   orbit, the archive, the pinned hero shots, the process scenes and the
   fullscreen viewer all read from the exports below; adding a project to
   `projects` puts it on the whole page.
   ========================================================================== */

/** Every project, in source order — the archive lists all of them. */
export const portfolioProjects: PortfolioProject[] = projects.map(toPortfolioProject);

/** Only projects with a real capture. Image-led surfaces draw from these. */
export const shotProjects: PortfolioProject[] = portfolioProjects.filter((p) => p.hasShot);

const bySlug = (slug: string) => portfolioProjects.find((p) => p.slug === slug);

/**
 * Pull specific projects by slug. Unknown slugs and projects without a
 * screenshot are dropped, so a typo can never put an empty frame on the page.
 */
export function pick(...slugs: string[]): PortfolioProject[] {
  return slugs
    .map(bySlug)
    .filter((p): p is PortfolioProject => Boolean(p?.hasShot));
}

/** The two shots pinned to the hero wall like photographs. */
export const heroPinned = pick("quantiva-hq", "trenndi");

/**
 * One site per process step — Talk, Think, Design, Build, Ship — picked for
 * what the step is about: a client storefront, a design-led build, the Figma
 * work, an engineering heavy app, and his flagship live product.
 */
export const processShowcase = pick("marhaba", "car-detailing", "smoothies", "teztar", "quantiva-hq");

/**
 * Running order for the hero orbit. Strongest captures lead; every other
 * project with a screenshot queues behind in source order. Projects without
 * a capture stay out of the ring (an empty plate would read as broken) but
 * remain in the archive and viewer.
 */
const LEAD = ["quantiva-hq", "trenndi", "df-detailing", "md-scents", "vendrville", "shoeszilla", "teztar", "the-hijaab", "marhaba", "smoothies", "car-parts"];

export const orbitProjects: PortfolioProject[] = [
  ...pick(...LEAD),
  ...shotProjects.filter((p) => !LEAD.includes(p.slug)),
];
