"use client";

import type { RefObject } from "react";
import { FULL_MOTION_QUERY, gsap, useGSAP } from "@/shared/lib/gsap";

type RevealOptions = {
  /** Re-runs the reveal when one of these values changes. */
  dependencies?: unknown[];
  delay?: number;
};

/**
 * Fades and lifts every `[data-reveal]` element inside the scope, in DOM order.
 * Users who prefer reduced motion see the content immediately.
 */
export function useRevealAnimation(
  scope: RefObject<HTMLElement | null>,
  { dependencies = [], delay = 0 }: RevealOptions = {},
) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL_MOTION_QUERY, () => {
        gsap.from("[data-reveal]", {
          autoAlpha: 0,
          y: 16,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.08,
          delay,
          clearProps: "transform,opacity,visibility",
        });
      });
    },
    { scope, dependencies, revertOnUpdate: true },
  );
}
