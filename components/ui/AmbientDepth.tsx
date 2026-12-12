import { cx } from "@/lib/utils";

/**
 * Quiet depth for the dark bands (Work archive, Contact, Footer): a faint
 * coordinate grid that fades out, two soft cobalt and indigo glows, and
 * thin framing lines with ticks. Pure decoration, no content.
 */
export function AmbientDepth({ glow = "top-right", className }: { glow?: "top-right" | "top-left" | "bottom"; className?: string }) {
  return (
    <div aria-hidden="true" className={cx("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      <div className={cx("ambient-glow absolute inset-0", `ambient-glow--${glow}`)} />
      <div className="ambient-grid absolute inset-0" />
      <div className="ambient-frame absolute inset-x-[var(--gutter)] top-8 hidden sm:block" />
      <div className="ambient-frame ambient-frame--bottom absolute inset-x-[var(--gutter)] bottom-8 hidden sm:block" />
    </div>
  );
}
