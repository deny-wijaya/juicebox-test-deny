import type { HomeContent, WalkthroughSlide } from "../domain/onboarding-content";
import type { OnboardingContentRepository } from "../ports/onboarding-content-repository";

export function getHomeContent(repository: OnboardingContentRepository): Promise<HomeContent> {
  return repository.getHomeContent();
}

export async function getWalkthroughSlides(
  repository: OnboardingContentRepository,
): Promise<WalkthroughSlide[]> {
  const slides = await repository.getWalkthroughSlides();
  // The walkthrough needs at least one slide to render a "Get started" action.
  if (slides.length === 0) {
    throw new Error("Walkthrough content is empty.");
  }
  return slides;
}
