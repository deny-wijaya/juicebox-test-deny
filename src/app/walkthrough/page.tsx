import type { Metadata } from "next";
import { getWalkthroughSlides } from "@/features/onboarding/application/get-onboarding-content";
import { onboardingContentRepository } from "@/features/onboarding/composition";
import { WalkthroughScreen } from "@/features/onboarding/presentation/walkthrough/WalkthroughScreen";

export const metadata: Metadata = {
  title: "How it works",
};

export default async function WalkthroughPage() {
  const slides = await getWalkthroughSlides(onboardingContentRepository);
  return <WalkthroughScreen slides={slides} />;
}
