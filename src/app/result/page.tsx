import type { Metadata } from "next";
import { ResultScreen } from "@/features/respondent/presentation/result/ResultScreen";

export const metadata: Metadata = {
  title: "Your reality check",
  robots: { index: false },
};

export default function ResultPage() {
  return <ResultScreen />;
}
