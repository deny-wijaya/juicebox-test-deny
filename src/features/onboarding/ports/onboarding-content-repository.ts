import type { HomeContent, WalkthroughSlide } from "../domain/onboarding-content";

/**
 * Where onboarding copy comes from. Today it is static data;
 * later it can be a CMS or API adapter without touching the screens.
 */
export interface OnboardingContentRepository {
  getHomeContent(): Promise<HomeContent>;
  getWalkthroughSlides(): Promise<WalkthroughSlide[]>;
}
