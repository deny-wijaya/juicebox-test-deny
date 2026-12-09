"use client";

import { useRouter } from "next/navigation";
import { ROUTES } from "@/shared/config/routes";
import { resetRespondent } from "../../application/respondent-use-cases";
import { getRespondentRepository } from "../../composition";

/** Clears stored answers and sends the user back to the homepage (header refresh button). */
export function useRestartFlow() {
  const router = useRouter();

  return async () => {
    await resetRespondent(getRespondentRepository());
    router.push(ROUTES.home);
  };
}
