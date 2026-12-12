"use client";

import { useId } from "react";
import { emblemSvg } from "@/lib/brand/emblem";
import { cx } from "@/lib/utils";

/**
 * The Neural Triad emblem, inline. Each copy gets its own gradient ids so
 * several marks on one page never clash.
 */
export function BrandMark({ className, glow = true, title }: { className?: string; glow?: boolean; title?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <span
      className={cx("inline-block shrink-0 [&>svg]:block [&>svg]:h-full [&>svg]:w-full", className)}
      {...(title ? {} : { "aria-hidden": true })}
      dangerouslySetInnerHTML={{ __html: emblemSvg({ idPrefix: `bm${id}`, glow, title }) }}
    />
  );
}
