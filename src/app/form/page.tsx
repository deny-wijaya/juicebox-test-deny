import type { Metadata } from "next";
import { RespondentFormScreen } from "@/features/respondent/presentation/form/RespondentFormScreen";

export const metadata: Metadata = {
  title: "About you",
};

export default function FormPage() {
  return <RespondentFormScreen />;
}
