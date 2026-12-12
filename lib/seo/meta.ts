import type { Metadata } from "next";
import { shareImage, siteConfig } from "@/lib/site";

/** Page metadata with canonical, OpenGraph and Twitter in one place. */
export function pageMeta({ title, description, path, keywords, type = "website" }: { title: string; description: string; path: string; keywords?: string[]; type?: "website" | "article" }): Metadata {
  const images = [{ url: shareImage.src, width: shareImage.width, height: shareImage.height, alt: title }];
  return {
    title: { absolute: title },
    description,
    keywords,
    alternates: { canonical: path },
    openGraph: { type, url: path, title, description, siteName: siteConfig.name, locale: "en_US", images },
    twitter: { card: "summary_large_image", title, description, images: [shareImage.src] },
  };
}
