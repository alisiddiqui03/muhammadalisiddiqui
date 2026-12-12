import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import { CASE_STUDIES, SOLUTIONS } from "@/lib/seo/catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${siteUrl}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/solutions`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    ...SOLUTIONS.map((s) => ({ url: `${siteUrl}/solutions/${s.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.9 })),
    { url: `${siteUrl}/work`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    ...CASE_STUDIES.map((c) => ({ url: `${siteUrl}/work/${c.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.8 })),
    { url: `${siteUrl}/llms.txt`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
  ];
}
