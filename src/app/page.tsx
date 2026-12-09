import { getHomeContent } from "@/features/onboarding/application/get-onboarding-content";
import { onboardingContentRepository } from "@/features/onboarding/composition";
import { HomeScreen } from "@/features/onboarding/presentation/home/HomeScreen";

export default async function HomePage() {
  const content = await getHomeContent(onboardingContentRepository);
  return <HomeScreen content={content} />;
}
