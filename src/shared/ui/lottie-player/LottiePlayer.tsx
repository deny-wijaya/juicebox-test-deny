"use client";

import type { AnimationItem } from "lottie-web";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@/shared/lib/cx";
import { gsap, REDUCED_MOTION_QUERY, useGSAP } from "@/shared/lib/gsap";
import styles from "./lottie-player.module.css";

type LottiePlayerProps = {
  /** Path to the Lottie JSON inside /public. */
  src: string;
  loop?: boolean;
  /** Playback speed multiplier for the GSAP tween. */
  speed?: number;
  /** Shown until the animation is ready, and kept for reduced motion users. */
  poster?: ReactNode;
  /** Frame shown when the user prefers reduced motion (0 to 1 of the timeline). */
  stillProgress?: number;
  onComplete?: () => void;
  className?: string;
};

/**
 * Renders a Lottie file with lottie-web (SVG renderer) but lets GSAP own the
 * timing: GSAP tweens the frame number and Lottie only draws that frame.
 * This keeps every animation in the app on one clock, so pausing, speeding up
 * or sequencing the orb uses the same API as the rest of the motion.
 */
export function LottiePlayer({
  src,
  loop = true,
  speed = 1,
  poster,
  stillProgress = 0.5,
  onComplete,
  className,
}: LottiePlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  // Keep the latest callback without restarting the animation when the parent re-renders.
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  });

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return;

      let animation: AnimationItem | undefined;
      let tween: gsap.core.Tween | undefined;
      let cancelled = false;
      const reduceMotion = window.matchMedia(REDUCED_MOTION_QUERY).matches;

      // lottie-web touches `document` on import, so load it only in the browser.
      import("lottie-web/build/player/lottie_light").then(({ default: lottie }) => {
        if (cancelled) return;

        animation = lottie.loadAnimation({
          container,
          renderer: "svg",
          loop: false,
          autoplay: false,
          path: src,
          rendererSettings: { preserveAspectRatio: "xMidYMid meet", progressiveLoad: true },
        });

        animation.addEventListener("DOMLoaded", () => {
          if (cancelled || !animation) return;
          const lastFrame = animation.totalFrames - 1;
          setReady(true);

          if (reduceMotion) {
            animation.goToAndStop(Math.round(lastFrame * stillProgress), true);
            onCompleteRef.current?.();
            return;
          }

          const playhead = { frame: 0 };
          tween = gsap.to(playhead, {
            frame: lastFrame,
            duration: animation.totalFrames / animation.frameRate / speed,
            ease: "none",
            repeat: loop ? -1 : 0,
            onUpdate: () => animation?.goToAndStop(playhead.frame, true),
            onComplete: () => onCompleteRef.current?.(),
          });
        });
      });

      return () => {
        cancelled = true;
        tween?.kill();
        animation?.destroy();
      };
    },
    { dependencies: [src, loop, speed], scope: containerRef },
  );

  return (
    <div className={cx(styles.player, className)} aria-hidden>
      {poster ? <div className={cx(styles.poster, ready && styles.posterHidden)}>{poster}</div> : null}
      <div ref={containerRef} className={cx(styles.canvas, ready && styles.canvasReady)} />
    </div>
  );
}
