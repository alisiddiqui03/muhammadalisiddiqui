"use client";

import { AnimatePresence, motion } from "motion/react";
import { GUIDE_NAME, useAiGuide } from "@/context/AiGuideContext";
import { BrandMark } from "@/components/ui/BrandMark";

const AI = { cyan: "#06B6D4", blue: "#3B82F6", violet: "#8B5CF6", magenta: "#EC4899" };

/** Floating "Ask Alix" button for pages without the scroll guide. */
export function AlixLauncher() {
  const { chatOpen, openChat } = useAiGuide();
  return (
    <AnimatePresence>
      {!chatOpen ? (
        <motion.button
          key="alix-launcher"
          type="button"
          onClick={() => openChat({ tab: "chat" })}
          aria-label={`Ask ${GUIDE_NAME}, Ali's AI assistant`}
          className="fixed bottom-3 right-3 z-[120] flex h-12 items-center gap-2.5 rounded-full bg-ink pl-1.5 pr-4 text-[0.82rem] font-medium text-paper shadow-[0_14px_30px_-12px_var(--shade)] sm:bottom-5 sm:right-5"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="relative flex h-9 w-9 items-center justify-center">
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full opacity-80 blur-[5px]"
              style={{ background: `conic-gradient(${AI.cyan}, ${AI.blue}, ${AI.violet}, ${AI.magenta}, ${AI.cyan})` }}
            />
            <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-[#0b0d10]">
              <BrandMark className="h-7 w-7" />
            </span>
          </span>
          Ask {GUIDE_NAME}
        </motion.button>
      ) : null}
    </AnimatePresence>
  );
}
