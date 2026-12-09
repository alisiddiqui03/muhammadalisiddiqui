"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Live media query match. The server (and the first client render, for a
 * clean hydration) assumes the query does not match, i.e. the desktop
 * layout; React then re-renders straight away with the real answer.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Phones, plus any device without hover (tablets): the tap-to-preview UI. */
export const TOUCH_PREVIEW_QUERY = "(max-width: 767px), (hover: none)";
