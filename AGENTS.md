# Agent guide: Juicebox frontend assessment

A mobile-first Next.js app built from the Juicebox Figma file: homepage (`/`), walkthrough (`/walkthrough`), two-step form (`/form`) and result page (`/result`). It is frontend only today, but it is structured so a real API can replace the local data sources later. See `README.md` for the full write-up.

## How this project was built

Deny Wijaya built this project with help from [Claude Code](https://claude.com/claude-code), Anthropic's coding agent, running Claude Opus 5.5. Commits that Claude helped write carry a `Co-Authored-By: Claude` trailer, which is why Claude appears as a contributor on GitHub.

Deny set the direction and made the decisions:

- Chose the stack and the feature-based Clean Architecture, based on the earlier Flowca project.
- Set mobile as the primary target, with desktop adapting to it.
- Reviewed every screen against the Figma frames and checked disputed values in Figma by hand. For example, Figma's exported data gave "your turn." on walkthrough slide 1 a size of 33px, but the frame uses 22px, so 22px stayed.
- Approved each push, the history rewrite for the commit email, and the Vercel deployment.

Claude Code did most of the hands-on work:

- Read the brief, the Figma file (through the Figma MCP server), the fonts and the Lottie file.
- Wrote the code: design tokens, shared UI components, the `onboarding` and `respondent` features, animations, tests and docs.
- Checked its own work with type checks, lint, unit tests, production builds, Playwright screenshots at 390px, 375px and 1440px, and axe-core accessibility scans.
- Deployed to Vercel and verified the live site.

Anyone continuing this work, human or agent, should follow the same split. Read the Figma frame before changing UI. Ask before adding elements the frames do not contain. When Figma's exported data and the rendered frame disagree, ask someone to check in Figma instead of picking one.

## Commands

| Command             | Use it to                                      |
| ------------------- | ---------------------------------------------- |
| `npm run dev`       | Run the app at http://localhost:3000           |
| `npm run build`     | Production build; every route must stay static |
| `npm test`          | Unit tests (Vitest) for domain and use cases   |
| `npm run lint`      | ESLint                                         |
| `npm run typecheck` | TypeScript without emitting files              |
| `npm run format`    | Prettier (print width 110)                     |

Run `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` before calling a change done.

## Architecture: Clean Architecture per feature

Code is grouped by feature in `src/features/<feature>/`, and every feature uses the same layers. Dependencies point inward only: `presentation -> application -> domain`, and `infrastructure` implements the interfaces in `ports`.

| Layer             | Holds                                                      | May import                                    |
| ----------------- | ---------------------------------------------------------- | --------------------------------------------- |
| `domain/`         | Types and business rules                                   | Nothing from React, Next.js or the browser    |
| `ports/`          | Interfaces the feature needs (repositories)                | `domain`                                      |
| `application/`    | Use cases that apply rules and call ports                  | `domain`, `ports`, `shared/kernel`            |
| `infrastructure/` | Adapters that implement a port (static data, storage, API) | `domain`, `ports`, framework and browser APIs |
| `presentation/`   | React screens, components and hooks                        | Use cases, `composition.ts`, `shared/ui`      |
| `composition.ts`  | The single place that chooses which adapter is used        | Adapters and ports                            |

Current features:

- `onboarding`: homepage and walkthrough copy. Port `OnboardingContentRepository`, adapter `StaticOnboardingContentRepository`. Its `composition.ts` is server only.
- `respondent`: the form answers. Port `RespondentRepository` (async), adapters for `sessionStorage` and in-memory. Its `composition.ts` runs in the browser.

Other folders:

- `src/app/` holds routing only: layouts, metadata, and pages that call a use case and render a screen. No business rules here.
- `src/shared/` holds code that no single feature owns: `ui/` components, `styles/tokens.css`, `lib/gsap.ts`, hooks, providers, config and fonts.

### Rules

- Screens never call `fetch` or `sessionStorage` directly. They call a use case, and the use case calls a port.
- To change a data source (for example a real API), add an adapter in `infrastructure/` and switch to it in `composition.ts`. Screens, use cases and tests should not need edits.
- Keep ports async so local and remote adapters are interchangeable.
- Use cases return a `Result` (`shared/kernel/result.ts`) for expected failures instead of throwing.
- Add or update unit tests next to the code (`*.test.ts`) when changing `domain` or `application`.

## Styling

- Use the CSS variables in `src/shared/styles/tokens.css` for colour, type, spacing, radius and motion. Do not hard-code values that already have a token.
- Components use CSS Modules (`*.module.css`) next to the component. No Tailwind or CSS-in-JS.
- Mobile follows the 390px Figma frames. From 768px the content sits in a centred 480px column.
- Fonts load with `next/font/local` from `src/shared/assets/fonts/` (Bagoss for display, Söhne Buch for body).

## Animation

- Import GSAP only from `@/shared/lib/gsap` so plugins are registered once. Use `useGSAP` with a `scope` so tweens clean up on unmount.
- Respect `prefers-reduced-motion`: use `gsap.matchMedia` with `FULL_MOTION_QUERY`, or check `REDUCED_MOTION_QUERY` and show the final state.
- Lottie goes through `shared/ui/lottie-player/LottiePlayer` (GSAP drives the frames). The file is `public/lottie/juicebox-hexagon.json`, exposed as `HEXAGON_LOTTIE_SRC`.
- Lenis is mounted once in `SmoothScrollProvider` and driven by the GSAP ticker.

## Next.js notes for this project

- `cacheComponents` is on, so every route is prerendered. A client component that reads the clock or random values while rendering must sit inside `<Suspense>`, as Swiper does in `WalkthroughScreen`.
- Read browser-only data (such as `sessionStorage`) in an effect or event handler, never during render.

## Accessibility

- Use real `<button>` and `<a>` elements, and give icon-only buttons an accessible name.
- Form questions are the `<label>` of their input. Errors use `aria-invalid`, `aria-describedby` and `role="alert"`.
- The app has no axe-core violations (WCAG 2.1 AA). Keep it that way.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
