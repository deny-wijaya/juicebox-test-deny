"use client";

import { useEffect, useState } from "react";
import { getRespondent } from "../../application/respondent-use-cases";
import { getRespondentRepository } from "../../composition";
import type { Respondent } from "../../domain/respondent";

type StoredRespondentState =
  { status: "loading" } | { status: "empty" } | { status: "ready"; respondent: Respondent };

/** Loads the saved respondent after hydration, because storage only exists in the browser. */
export function useStoredRespondent(): StoredRespondentState {
  const [state, setState] = useState<StoredRespondentState>({ status: "loading" });

  useEffect(() => {
    let active = true;
    getRespondent(getRespondentRepository()).then((respondent) => {
      if (!active) return;
      setState(respondent ? { status: "ready", respondent } : { status: "empty" });
    });
    return () => {
      active = false;
    };
  }, []);

  return state;
}
