"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { HEXAGON_LOTTIE_SRC } from "@/shared/config/assets";
import { ROUTES } from "@/shared/config/routes";
import { gsap, useGSAP } from "@/shared/lib/gsap";
import { AppHeader } from "@/shared/ui/app-header/AppHeader";
import { ButtonLink } from "@/shared/ui/button/Button";
import { LottiePlayer } from "@/shared/ui/lottie-player/LottiePlayer";
import { Screen } from "@/shared/ui/screen/Screen";
import { useRestartFlow } from "../hooks/use-restart-flow";
import { useStoredRespondent } from "../hooks/use-stored-respondent";
import styles from "./result.module.css";

/**
 * Result page (Figma "Step 5"). The Lottie hexagon plays once as the
 * submission animation, then GSAP shrinks it into the hexagon icon of the
 * design and reveals the message and the answer summary.
 */
/** The Lottie canvas is slightly larger than the hexagon it draws. */
const INTRO_TO_ICON_RATIO = 1.12;

export function ResultScreen() {
  const router = useRouter();
  const restartFlow = useRestartFlow();
  const state = useStoredRespondent();
  const scopeRef = useRef<HTMLDivElement>(null);
  const [introDone, setIntroDone] = useState(false);

  // Nobody to greet: the form was skipped or the session expired.
  useEffect(() => {
    if (state.status === "empty") router.replace(ROUTES.form);
  }, [state.status, router]);

  useGSAP(
    () => {
      if (!introDone) return;
      const scope = scopeRef.current;
      const intro = scope?.querySelector<HTMLElement>("[data-intro]");
      const icon = scope?.querySelector<HTMLElement>("[data-result-icon]");
      if (!intro || !icon) return;

      // Move the big hexagon onto the small icon slot, then swap them.
      const from = intro.getBoundingClientRect();
      const to = icon.getBoundingClientRect();
      const scale = (to.width * INTRO_TO_ICON_RATIO) / from.width;

      gsap
        .timeline({ defaults: { ease: "power3.inOut" } })
        .to(intro, {
          x: to.left + to.width / 2 - (from.left + from.width / 2),
          y: to.top + to.height / 2 - (from.top + from.height / 2),
          scale,
          duration: 0.8,
        })
        .set(intro, { autoAlpha: 0 })
        .fromTo(
          "[data-result-reveal]",
          { autoAlpha: 0, y: 16 },
          { autoAlpha: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.1 },
          "-=0.05",
        );
    },
    { scope: scopeRef, dependencies: [introDone] },
  );

  const respondent = state.status === "ready" ? state.respondent : null;

  return (
    <Screen
      ref={scopeRef}
      header={
        <AppHeader
          onBack={() => router.push(ROUTES.form)}
          backLabel="Back to the questions"
          onRestart={restartFlow}
        />
      }
      footer={
        respondent ? (
          <div className={styles.footerReveal} data-result-reveal>
            <ButtonLink href={ROUTES.home} variant="light">
              Continue
            </ButtonLink>
          </div>
        ) : null
      }
    >
      {respondent ? (
        <>
          <div className={styles.intro} data-intro>
            <LottiePlayer src={HEXAGON_LOTTIE_SRC} loop={false} onComplete={() => setIntroDone(true)} />
          </div>

          <section className={styles.content} aria-labelledby="result-title">
            <Image
              data-result-reveal
              data-result-icon
              className={styles.icon}
              src="/images/icons/boxy-ai.svg"
              alt=""
              width={32}
              height={32}
            />
            <div className={styles.message}>
              <h1 id="result-title" data-result-reveal className={styles.messageLine}>
                Thanks, {respondent.firstName}! Now, it’s time to get a reality check.
              </h1>
              <p data-result-reveal className={styles.messageLine}>
                This will take 2-3 minutes.
              </p>
            </div>

            <dl className={styles.summary} data-result-reveal aria-label="Your answers">
              <div className={styles.summaryRow}>
                <dt>First name</dt>
                <dd>{respondent.firstName}</dd>
              </div>
              <div className={styles.summaryRow}>
                <dt>Email address</dt>
                <dd>{respondent.email}</dd>
              </div>
            </dl>
          </section>
        </>
      ) : null}
    </Screen>
  );
}
