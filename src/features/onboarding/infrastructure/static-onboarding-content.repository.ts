import type { HomeContent, WalkthroughSlide } from "../domain/onboarding-content";
import type { OnboardingContentRepository } from "../ports/onboarding-content-repository";

/** Copy taken from the Figma frames "Step 1" and "Step 2.1". */
const HOME_CONTENT: HomeContent = {
  headline: {
    before: "Compare your thoughts on ",
    highlight: "technology",
    after: " with current industry opinions.",
  },
  opinions: [
    { id: "growth", text: "WA businesses feel confident about future growth" },
    { id: "creativity", text: "AI cant replace creativity" },
    { id: "sales", text: "Sales measure true success" },
    { id: "connection", text: "Human connection drives WA business" },
    { id: "investment", text: "The primary barrier to digital transformation is financial investment" },
  ],
  ctaLabel: "Get a reality check",
};

const WALKTHROUGH_SLIDES: WalkthroughSlide[] = [
  {
    id: "listened",
    text: "Professionals around the world shared how they feel about technology and I’ve listened. Now it’s your turn.",
    emphasis: "your turn.",
  },
  {
    id: "questions",
    text: "I’ll ask you a handful of meaningful questions and compare your responses with people in your industry.",
  },
  {
    id: "insights",
    text: "You’ll get insights into current industry sentiments and a reality check about technology in a few minutes. Deal? Great!",
  },
];

export class StaticOnboardingContentRepository implements OnboardingContentRepository {
  async getHomeContent(): Promise<HomeContent> {
    return HOME_CONTENT;
  }

  async getWalkthroughSlides(): Promise<WalkthroughSlide[]> {
    return WALKTHROUGH_SLIDES;
  }
}
