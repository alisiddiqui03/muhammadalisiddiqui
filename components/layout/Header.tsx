"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { siteConfig } from "@/lib/site";
import { cx } from "@/lib/utils";
import { BrandMark } from "@/components/ui/BrandMark";
import { ArrowUpRight } from "@/components/ui/Arrow";
import { useModals } from "@/components/forms/ModalProvider";
import { MobileMenu } from "./MobileMenu";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

/** `base` is "/" on subpages so in page anchors (#work) point back home. */
export function Header({ base = "" }: { base?: string }) {
  const [compact, setCompact] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { scrollY } = useScroll();
  const { openEnquiry } = useModals();

  useMotionValueEvent(scrollY, "change", (v) => {
    setCompact(v > 60);
  });

  // Close the menu if the viewport grows past the breakpoint.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mq.matches && setMenuOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <>
      <motion.header
        className={cx(
          "fixed inset-x-0 top-0 z-[130] transition-[background-color,border-color,backdrop-filter] duration-500",
          compact && !menuOpen
            ? "border-b border-ink/10 bg-paper/85 backdrop-blur-md"
            : "border-b border-transparent bg-transparent",
        )}
        animate={{ paddingBlock: compact ? 12 : 22 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="shell-wide flex items-center justify-between gap-3 sm:gap-6">
          {/* Wordmark */}
          <a
            href={base ? "/" : "#top"}
            aria-label={`${siteConfig.shortName}, back to top`}
            className={cx(
              "group relative z-10 -my-2.5 flex min-w-0 items-center gap-[0.35em] py-2.5 text-[0.82rem] font-medium tracking-[0.16em] transition-colors duration-300",
              menuOpen ? "text-[#f4f1ea]" : "text-ink",
            )}
          >
            <BrandMark className="mr-1.5 h-7 w-7 transition-transform duration-500 group-hover:rotate-[8deg] min-[360px]:h-8 min-[360px]:w-8" />
            <span className="whitespace-nowrap text-[0.92rem] tracking-[0.1em] min-[360px]:text-[1rem] min-[360px]:tracking-[0.12em]">{siteConfig.brand}</span>
            <span
              aria-hidden="true"
              className="ml-2.5 hidden text-[0.58rem] normal-case tracking-[0.16em] opacity-45 md:inline"
              style={{ fontFamily: "var(--font-hand)", letterSpacing: "0.02em", fontSize: "0.82rem" }}
            >
              {siteConfig.discipline}
            </span>
          </a>

          {/* Desktop nav */}
          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-9">
              {siteConfig.nav.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href.startsWith("/") ? item.href : `${base}${item.href}`}
                    className="group relative inline-block py-1 text-[0.92rem] tracking-[-0.01em] text-ink/70 transition-all duration-300 hover:translate-x-[2px] hover:text-ink"
                  >
                    {item.label}
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-0.5 left-0 h-px w-full origin-right scale-x-0 bg-ink transition-transform duration-[420ms] ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:origin-left group-hover:scale-x-100"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Right side */}
          <div className="flex shrink-0 items-center gap-2.5 sm:gap-4">
            <ThemeToggle className="relative z-10" />
            <div className="hidden lg:block">
              <button
                type="button"
                onClick={openEnquiry}
                className="group/cta relative inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-[0.9rem] font-medium tracking-[-0.01em] text-paper transition-colors duration-300 hover:bg-coral hover:text-ink"
              >
                Let&rsquo;s talk
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className={cx(
                "t-label relative z-10 -my-1.5 flex min-h-11 items-center gap-2.5 py-2 pl-1 transition-colors duration-300 lg:hidden",
                menuOpen ? "text-[#f4f1ea]" : "text-ink",
              )}
            >
              {menuOpen ? "Close" : "Menu"}
              <span aria-hidden="true" className="relative block h-3 w-4">
                <span
                  className={cx(
                    "absolute left-0 h-px w-full bg-current transition-all duration-[420ms] ease-[cubic-bezier(0.76,0,0.24,1)]",
                    menuOpen ? "top-1/2 rotate-45" : "top-0.5",
                  )}
                />
                <span
                  className={cx(
                    "absolute left-0 h-px w-full bg-current transition-all duration-[420ms] ease-[cubic-bezier(0.76,0,0.24,1)]",
                    menuOpen ? "top-1/2 -rotate-45" : "bottom-0.5",
                  )}
                />
              </span>
            </button>
          </div>
        </div>
      </motion.header>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} base={base} />
    </>
  );
}
