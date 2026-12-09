"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useRestartFlow } from "@/features/respondent/presentation/hooks/use-restart-flow";
import { HEXAGON_LOTTIE_SRC } from "@/shared/config/assets";
import { ROUTES } from "@/shared/config/routes";
import { gsap, REDUCED_MOTION_QUERY, useGSAP } from "@/shared/lib/gsap";
import { AppHeader } from "@/shared/ui/app-header/AppHeader";
import { ButtonLink } from "@/shared/ui/button/Button";
import { LottiePlayer } from "@/shared/ui/lottie-player/LottiePlayer";
import { Screen } from "@/shared/ui/screen/Screen";
import type { HomeContent } from "../../domain/onboarding-content";
import { OpinionCloud } from "./OpinionCloud";
import styles from "./home.module.css";

/** If the Lottie file is slow or fails, the page still reveals itself after this long. */
const INTRO_FALLBACK_MS = 3000;

type HomeScreenProps = {
  content: HomeContent;
};

/**
 * Homepage (Figma "Step 1").
 * Intro: the Juicebox hexagon plays as a Lottie, then GSAP grows it into the
 * gradient orb and reveals the opinions, headline and call to action.
 */
export function HomeScreen({ content }: HomeScreenProps) {
  const scopeRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline>(null);
  const restartFlow = useRestartFlow();
  // Bumping this key replays the intro when the user presses "Start over" on the homepage.
  const [playCount, setPlayCount] = useState(0);

  useGSAP(
    () => {
      const reduceMotion = window.matchMedia(REDUCED_MOTION_QUERY).matches;

      if (reduceMotion) {
        gsap.set("[data-intro-lottie]", { autoAlpha: 0 });
        gsap.set("[data-orb], [data-opinion], [data-headline], [data-cta]", { autoAlpha: 1 });
        return;
      }

      // Built paused: it starts when the Lottie intro finishes.
      const reveal = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
      reveal
        .to("[data-intro-lottie]", { scale: 2.4, autoAlpha: 0, duration: 0.7, ease: "power2.in" })
        .fromTo(
          "[data-orb]",
          { autoAlpha: 0, scale: 0.35, rotate: -30 },
          { autoAlpha: 1, scale: 1, rotate: 0, duration: 1.1 },
          "-=0.35",
        )
        .fromTo(
          "[data-opinion]",
          { autoAlpha: 0, y: 12, filter: "blur(6px)" },
          { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.8, stagger: 0.12, clearProps: "filter" },
          "-=0.6",
        )
        .fromTo("[data-headline]", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.8 }, "-=0.6")
        .fromTo("[data-cta]", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.6 }, "-=0.5")
        .add(startIdleMotion);
      timelineRef.current = reveal;

      const fallback = gsap.delayedCall(INTRO_FALLBACK_MS / 1000, () => reveal.play());

      // On short screens the page scrolls (smoothed by Lenis); the orb then drifts slower than the text.
      gsap.to("[data-orb-parallax]", {
        yPercent: 15,
        ease: "none",
        scrollTrigger: { trigger: "[data-hero]", start: "top top", end: "bottom top", scrub: true },
      });

      return () => fallback.kill();
    },
    { scope: scopeRef, dependencies: [playCount], revertOnUpdate: true },
  );

  const handleRestart = async () => {
    await restartFlow();
    setPlayCount((count) => count + 1);
  };

  return (
    <Screen
      ref={scopeRef}
      header={<AppHeader onRestart={handleRestart} />}
      footer={
        <div className={styles.cta} data-cta data-js-hidden>
          <ButtonLink href={ROUTES.walkthrough} variant="primary">
            {content.ctaLabel}
          </ButtonLink>
        </div>
      }
    >
      <div className={styles.hero} data-hero>
        <div className={styles.orb} data-orb-parallax>
          <div className={styles.orbVisual} data-orb data-js-hidden>
            <Image
              className={styles.orbImage}
              src="/images/orb/orb-large.png"
              alt=""
              width={274}
              height={290}
              priority
            />
          </div>
          <div className={styles.introLottie} data-intro-lottie>
            <LottiePlayer
              key={playCount}
              src={HEXAGON_LOTTIE_SRC}
              loop={false}
              onComplete={() => timelineRef.current?.play()}
            />
          </div>
        </div>
        <OpinionCloud opinions={content.opinions} />
      </div>

      <h1 className={styles.headline} data-headline data-js-hidden>
        {content.headline.before}
        <span className={styles.highlight}>{content.headline.highlight}</span>
        {content.headline.after}
      </h1>
    </Screen>
  );
}

/** Slow "breathing" of the orb and drifting opinions once the intro is done. */
function startIdleMotion() {
  gsap.to("[data-orb]", {
    scale: 1.03,
    rotate: 2,
    duration: 3.2,
    ease: "sine.inOut",
    repeat: -1,
    yoyo: true,
  });

  gsap.utils.toArray<HTMLElement>("[data-opinion]").forEach((element, index) => {
    gsap.to(element, {
      y: index % 2 === 0 ? -6 : 6,
      duration: 2.6 + index * 0.35,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true,
    });
  });
}
