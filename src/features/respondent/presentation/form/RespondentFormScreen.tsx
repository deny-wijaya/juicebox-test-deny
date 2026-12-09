"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { HEXAGON_LOTTIE_SRC } from "@/shared/config/assets";
import { ROUTES } from "@/shared/config/routes";
import { FULL_MOTION_QUERY, gsap, useGSAP } from "@/shared/lib/gsap";
import { AppHeader } from "@/shared/ui/app-header/AppHeader";
import { Screen } from "@/shared/ui/screen/Screen";
import { LottiePlayer } from "@/shared/ui/lottie-player/LottiePlayer";
import { InputSubmitButton } from "@/shared/ui/text-input/InputSubmitButton";
import { TextInput } from "@/shared/ui/text-input/TextInput";
import { submitRespondent } from "../../application/respondent-use-cases";
import { getRespondentRepository } from "../../composition";
import { validateField, type Respondent } from "../../domain/respondent";
import { useRestartFlow } from "../hooks/use-restart-flow";
import { FORM_STEPS } from "./form-steps";
import styles from "./respondent-form.module.css";

const EMPTY_VALUES: Respondent = { firstName: "", email: "" };

/** Multistep form: one question per step, chat style, with the input pinned to the bottom. */
export function RespondentFormScreen() {
  const router = useRouter();
  const restartFlow = useRestartFlow();
  const scopeRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [stepIndex, setStepIndex] = useState(0);
  const [values, setValues] = useState<Respondent>(EMPTY_VALUES);
  const [error, setError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  const step = FORM_STEPS[stepIndex];
  const value = values[step.field];
  const isLastStep = stepIndex === FORM_STEPS.length - 1;
  const inputId = `respondent-${step.field}`;

  // Move focus to the field of the current step so the keyboard stays open between steps.
  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, [stepIndex]);

  // The question slides in each time the step changes.
  useGSAP(
    () => {
      gsap.matchMedia().add(FULL_MOTION_QUERY, () => {
        gsap.from("[data-step-reveal]", {
          autoAlpha: 0,
          y: 14,
          duration: 0.6,
          ease: "power3.out",
          stagger: 0.08,
          clearProps: "all",
        });
      });
    },
    { scope: scopeRef, dependencies: [stepIndex], revertOnUpdate: true },
  );

  const messageFor = (field: keyof Respondent, rawValue: string) => {
    const code = validateField(field, rawValue);
    const owner = FORM_STEPS.find((item) => item.field === field);
    return code && owner ? owner.errorMessages[code] : undefined;
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value;
    setValues((current) => ({ ...current, [step.field]: nextValue }));
    // After a failed attempt, re-check while typing so the message disappears as soon as it is fixed.
    if (error) setError(messageFor(step.field, nextValue));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const message = messageFor(step.field, value);
    if (message) {
      setError(message);
      inputRef.current?.focus();
      return;
    }

    setError(undefined);
    if (!isLastStep) {
      setStepIndex((index) => index + 1);
      return;
    }

    setSubmitting(true);
    const result = await submitRespondent(getRespondentRepository(), values);

    if (result.ok) {
      router.push(ROUTES.result);
      return;
    }

    setSubmitting(false);
    const { error: submitError } = result;
    if (submitError.kind === "validation") {
      // Send the user back to the first step that still has a problem.
      const invalidIndex = FORM_STEPS.findIndex((item) => submitError.errors[item.field]);
      const invalidStep = FORM_STEPS[invalidIndex];
      setStepIndex(invalidIndex);
      setError(messageFor(invalidStep.field, values[invalidStep.field]));
    } else {
      setError("We couldn’t save your answers. Please try again.");
    }
  };

  const handleBack = () => {
    if (stepIndex === 0) {
      router.push(ROUTES.walkthrough);
      return;
    }
    setError(undefined);
    setStepIndex((index) => index - 1);
  };

  return (
    <Screen
      ref={scopeRef}
      header={
        <AppHeader
          onBack={handleBack}
          backLabel={stepIndex === 0 ? "Back to the introduction" : "Back to the previous question"}
          onRestart={restartFlow}
        />
      }
    >
      <form className={styles.form} noValidate onSubmit={handleSubmit} aria-busy={submitting}>
        <h1 className="visually-hidden">
          About you, question {stepIndex + 1} of {FORM_STEPS.length}
        </h1>

        <div className={styles.prompt}>
          <div className={styles.promptIcon} data-step-reveal>
            <LottiePlayer
              src={HEXAGON_LOTTIE_SRC}
              className={styles.promptLottie}
              poster={
                <Image
                  className={styles.promptPoster}
                  src="/images/orb/orb-small.png"
                  alt=""
                  width={29}
                  height={31}
                  priority
                />
              }
            />
          </div>
          <label data-step-reveal key={step.field} htmlFor={inputId} className={styles.promptText}>
            {step.prompt}
          </label>
        </div>

        <div className={styles.inputArea}>
          <TextInput
            key={step.field}
            ref={inputRef}
            id={inputId}
            name={step.field}
            value={value}
            onChange={handleChange}
            placeholder={step.placeholder}
            error={error}
            required
            aria-required
            {...step.inputProps}
            endAdornment={
              <InputSubmitButton
                label={step.submitLabel}
                inactive={value.trim().length === 0 || submitting}
              />
            }
          />
        </div>
      </form>
    </Screen>
  );
}
