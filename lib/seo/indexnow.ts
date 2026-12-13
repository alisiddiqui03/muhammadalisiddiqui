import { siteUrl } from "@/lib/site";
import { CASE_STUDIES, SOLUTIONS } from "@/lib/seo/catalog";
import { NOTES } from "@/lib/seo/notes";

/*
 * IndexNow: tells Bing (and the engines that share its index, including
 * ChatGPT Search) which URLs changed, instead of waiting for a crawl.
 *
 * The key is public by design: search engines fetch it from /indexnow-key.txt
 * to prove the site owns it. Set INDEXNOW_KEY in production; the default key
 * below also has a matching file in public/ (3b92a7398404bf37bfb05da0f8199e02.txt).
 */
export const DEFAULT_INDEXNOW_KEY = "3b92a7398404bf37bfb05da0f8199e02";

export const indexNowKey = () => process.env.INDEXNOW_KEY?.trim() || DEFAULT_INDEXNOW_KEY;

/** Every canonical, indexable URL on the site. */
export function canonicalUrls(): string[] {
  return [
    "/",
    "/solutions",
    ...SOLUTIONS.map((s) => `/solutions/${s.slug}`),
    "/work",
    ...CASE_STUDIES.map((c) => `/work/${c.slug}`),
    "/notes",
    ...NOTES.map((n) => `/notes/${n.slug}`),
  ].map((p) => `${siteUrl}${p}`);
}
