/** One industry opinion floating around the orb on the homepage. */
export type Opinion = {
  id: string;
  text: string;
};

/** One walkthrough slide. The copy lights up word by word when the slide is active. */
export type WalkthroughSlide = {
  id: string;
  text: string;
};

export type HomeContent = {
  /** Headline split so the highlighted word can use the brand gradient. */
  headline: { before: string; highlight: string; after: string };
  opinions: Opinion[];
  ctaLabel: string;
};
