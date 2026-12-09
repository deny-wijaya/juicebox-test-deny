import "server-only";

import { StaticOnboardingContentRepository } from "./infrastructure/static-onboarding-content.repository";
import type { OnboardingContentRepository } from "./ports/onboarding-content-repository";

/**
 * Composition root for onboarding. Swap the adapter here (for example an
 * HTTP/CMS repository) and every page keeps working unchanged.
 */
export const onboardingContentRepository: OnboardingContentRepository =
  new StaticOnboardingContentRepository();
