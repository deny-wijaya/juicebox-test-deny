"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { Suspense, useRef, useState } from "react";
import { A11y, Keyboard } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperInstance } from "swiper/types";
import { useRestartFlow } from "@/features/respondent/presentation/hooks/use-restart-flow";
import { ROUTES } from "@/shared/config/routes";
import { FULL_MOTION_QUERY, gsap, REDUCED_MOTION_QUERY, useGSAP } from "@/shared/lib/gsap";
import { AppHeader } from "@/shared/ui/app-header/AppHeader";
import { Button, ButtonLink } from "@/shared/ui/button/Button";
import { PaginationDots } from "@/shared/ui/pagination-dots/PaginationDots";
import { Screen } from "@/shared/ui/screen/Screen";
import type { WalkthroughSlide } from "../../domain/onboarding-content";
import { RevealText } from "./RevealText";
import "swiper/css";
import "swiper/css/a11y";
import styles from "./walkthrough.module.css";

const SLIDER_ID = "walkthrough-slides";
const DIMMED_OPACITY = 0.5;

/** Walkthrough tutorial (Figma "Step 2.1" frames) built with Swiper. */
export function WalkthroughScreen({ slides }: { slides: WalkthroughSlide[] }) {
  const router = useRouter();
  const restartFlow = useRestartFlow();
  const scopeRef = useRef<HTMLDivElement>(null);
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const isLastSlide = activeIndex === slides.length - 1;

  // Light up the words of the active slide one after another; other slides go back to dimmed.
  useGSAP(
    () => {
      const reduceMotion = window.matchMedia(REDUCED_MOTION_QUERY).matches;
      const activeWords = `[data-slide-index="${activeIndex}"] [data-word]`;

      if (reduceMotion) {
        gsap.set("[data-word]", { opacity: 1 });
        return;
      }

      gsap.set("[data-word]", { opacity: DIMMED_OPACITY });
      gsap.to(activeWords, {
        opacity: 1,
        duration: 0.35,
        ease: "power1.out",
        stagger: 0.07,
        delay: 0.25,
      });
    },
    // `swiper` is included because the slides mount in the browser after the static shell.
    { scope: scopeRef, dependencies: [activeIndex, swiper], revertOnUpdate: true },
  );

  // First paint: the orb grows in, the dots and button follow, then the orb keeps breathing.
  useGSAP(
    () => {
      gsap.matchMedia().add(FULL_MOTION_QUERY, () => {
        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .from("[data-orb]", { autoAlpha: 0, scale: 0.8, duration: 1 })
          .from("[data-walkthrough-reveal]", { autoAlpha: 0, y: 16, duration: 0.6, stagger: 0.1 }, "-=0.6")
          .to("[data-orb]", {
            scale: 1.04,
            rotate: 3,
            duration: 3,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          });
      });
    },
    { scope: scopeRef },
  );

  const handleBack = () => {
    if (swiper && activeIndex > 0) {
      swiper.slidePrev();
      return;
    }
    router.push(ROUTES.home);
  };

  return (
    <Screen
      ref={scopeRef}
      glow="orb"
      header={
        <AppHeader
          onBack={handleBack}
          backLabel={activeIndex > 0 ? "Previous slide" : "Back to the homepage"}
          onRestart={restartFlow}
        />
      }
      footer={
        <div className={styles.actions} data-walkthrough-reveal>
          {isLastSlide ? (
            <ButtonLink href={ROUTES.form} variant="light">
              Get started
            </ButtonLink>
          ) : (
            <Button variant="outline" onClick={() => swiper?.slideNext()} aria-controls={SLIDER_ID}>
              Continue
            </Button>
          )}
        </div>
      }
    >
      <h1 className="visually-hidden">How the reality check works</h1>

      <div className={styles.stage}>
        <div className={styles.orb} data-orb>
          <Image
            className={styles.orbImage}
            src="/images/orb/orb-medium.png"
            alt=""
            width={146}
            height={155}
            priority
          />
        </div>

        {/* Swiper reads the clock while rendering, so it renders in the browser.
            The static shell shows the first slide meanwhile, with the same layout. */}
        <Suspense
          fallback={
            <div className={styles.slide}>
              <RevealText text={slides[0].text} emphasis={slides[0].emphasis} />
            </div>
          }
        >
          <Swiper
            id={SLIDER_ID}
            className={styles.slider}
            modules={[A11y, Keyboard]}
            slidesPerView={1}
            speed={500}
            keyboard={{ enabled: true }}
            a11y={{
              containerMessage: "Introduction",
              slideLabelMessage: "Slide {{index}} of {{slidesLength}}",
              prevSlideMessage: "Previous slide",
              nextSlideMessage: "Next slide",
            }}
            onSwiper={setSwiper}
            onSlideChange={(instance) => setActiveIndex(instance.activeIndex)}
          >
            {slides.map((slide, index) => (
              <SwiperSlide key={slide.id} className={styles.slide} data-slide-index={index}>
                <RevealText text={slide.text} emphasis={slide.emphasis} />
              </SwiperSlide>
            ))}
          </Swiper>
        </Suspense>
      </div>

      <div data-walkthrough-reveal>
        <PaginationDots
          count={slides.length}
          activeIndex={activeIndex}
          onSelect={(index) => swiper?.slideTo(index)}
          controls={SLIDER_ID}
        />
      </div>
    </Screen>
  );
}
