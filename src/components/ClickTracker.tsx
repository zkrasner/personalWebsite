"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics";

/**
 * Sends a GA4 event for clicks on any element with `data-track="event_name"`, so server
 * components can be tracked with an attribute instead of a click handler.
 */
export default function ClickTracker() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>(
        "[data-track]",
      );
      if (el?.dataset.track) track(el.dataset.track);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
