export const ROUTES = {
  home: "/",
  walkthrough: "/walkthrough",
  form: "/form",
  result: "/result",
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];
