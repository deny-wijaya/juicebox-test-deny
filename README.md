# Juicebox – Frontend Developer Assessment

A mobile-first Next.js app built from the Juicebox Figma file: a homepage with a Lottie intro, a Swiper walkthrough, a two-step form and a result page.

## Run it locally

Requirements: Node.js 22 or later (developed on Node 26) and npm.

```bash
npm install
npm run dev        # http://localhost:3000
```

Other scripts:

| Command             | What it does                                     |
| ------------------- | ------------------------------------------------ |
| `npm run build`     | Production build (every route is prerendered)    |
| `npm start`         | Serves the production build                      |
| `npm test`          | Unit tests for the domain and use cases (Vitest) |
| `npm run lint`      | ESLint (Next.js config)                          |
| `npm run typecheck` | TypeScript, no emit                              |
| `npm run format`    | Prettier                                         |

## The flow

| Route          | Figma frame | What happens                                                                                                                                         |
| -------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`            | Step 1      | The Lottie hexagon plays, then GSAP grows it into the gradient orb and reveals the opinions, the headline and "Get a reality check".                 |
| `/walkthrough` | Step 2.1 ×3 | Swiper with three slides. The words of the active slide light up one by one. "Continue" moves to the next slide; the last slide shows "Get started". |
| `/form`        | Step 3, 4   | One question per step: first name, then email. Validation runs on submit and again while typing after a failed attempt.                              |
| `/result`      | Step 5      | The Lottie hexagon plays as the submission animation, lands in the icon slot, then the message and a summary of the answers appear.                  |

The header's back button goes one step back (slide, question or page). The refresh button clears the stored answers and returns to the homepage.

## Libraries and why they are here

- **Next.js 16 (App Router) + React 19 + TypeScript.** Pages are Server Components that load content and pass it to client screens. Cache Components is on, so all four routes are prerendered as static HTML.
- **GSAP + `@gsap/react`.** Every animation: the homepage intro timeline, the floating opinions, the walkthrough word reveal, form step transitions and the result hand-over. `useGSAP` cleans tweens up on unmount, and `gsap.matchMedia` turns motion off for `prefers-reduced-motion`.
- **lottie-web** (light SVG build). Draws the provided `JB2G_Lottie.json`. GSAP drives the frame number, so the Lottie runs on the same clock as the rest of the motion and can be sequenced in a timeline.
- **Lenis.** Smooth scrolling for the whole app, driven by the GSAP ticker so ScrollTrigger (the orb parallax on short screens) stays in sync.
- **Swiper.** The walkthrough slider, with the A11y and Keyboard modules.
- **Vitest.** Unit tests for validation rules and use cases.

## Architecture

The structure follows a feature-based Clean Architecture. Next.js lives at the edge (`src/app`); the rules live in feature modules whose dependencies point inward.

```
src/
  app/                      Routes only: layout, metadata, page composition
  features/
    onboarding/             Homepage and walkthrough copy
      domain/               Types (Opinion, WalkthroughSlide, HomeContent)
      ports/                OnboardingContentRepository (contract)
      application/          getHomeContent, getWalkthroughSlides
      infrastructure/       StaticOnboardingContentRepository (today's adapter)
      presentation/         HomeScreen, OpinionCloud, WalkthroughScreen, RevealText
      composition.ts        Picks the adapter (server only)
    respondent/             The person filling in the form
      domain/               Respondent + validation rules (pure, tested)
      ports/                RespondentRepository (async contract)
      application/          submitRespondent, getRespondent, resetRespondent (tested)
      infrastructure/       sessionStorage and in-memory adapters
      presentation/         RespondentFormScreen, ResultScreen, hooks
      composition.ts        Picks the adapter (browser)
  shared/
    ui/                     Button, IconButton, Logo, AppHeader, Screen, TextInput,
                            InputSubmitButton, PaginationDots, LottiePlayer
    styles/tokens.css       Design tokens as CSS variables
    lib/, hooks/, providers/, config/, kernel/, assets/fonts/
```

Rules that hold everywhere:

- `domain` imports nothing from React, Next.js or the browser.
- `application` only knows the domain and its own ports.
- Screens call use cases; they never touch `sessionStorage` directly.
- Swapping a data source only touches `composition.ts`.

### Adding a real API later

1. Write an adapter, for example `HttpRespondentRepository implements RespondentRepository`, that calls the endpoint with `fetch`.
2. Return it from `features/respondent/composition.ts`.

The form, the result page and the tests stay as they are, because the port is already async. The onboarding copy works the same way: write a CMS or HTTP adapter for `OnboardingContentRepository` and return it from `features/onboarding/composition.ts`. Pages already `await` the use cases on the server.

## Styling

- All colours, type sizes, spacing, radii and motion values are CSS variables in `src/shared/styles/tokens.css`, named after the Figma variables.
- Components use CSS Modules that read those variables. There is no CSS framework.
- Fonts come from the provided zip and load through `next/font/local`: Bagoss (display) and Söhne Buch (body).
- Mobile matches the 390px Figma frames. From 768px the content stays in a centred 480px column, with a larger orb and type.

## Accessibility

- Real `<button>` and `<a>` elements, visible focus styles and an accessible name on every icon button.
- Each form question is the `<label>` of its input. Errors use `aria-invalid`, `aria-describedby` and `role="alert"`, and focus moves to the field.
- The submit arrow looks inactive while the field is empty but stays focusable, so pressing it explains what is missing.
- Correct `autocomplete`, `inputMode` and `enterKeyHint` for mobile keyboards. The viewport uses `interactive-widget=resizes-content`, so the input stays above the on-screen keyboard.
- Swiper's A11y module, keyboard support, and labelled pagination dots.
- `prefers-reduced-motion` turns animations off and shows the final state right away.
- axe-core (WCAG 2.1 AA rules) reports no violations on any page.

## Notes on design decisions

- **Where the Lottie appears.** The provided Lottie is the flat purple Juicebox hexagon, not the gradient orb from the frames. It is used where the design shows that hexagon (the form icon and the result icon) and as the homepage intro that turns into the orb. The final state of every screen matches the Figma frames.
- **Result summary.** The brief asks for a summary of the user's input, which is not in the Step 5 frame. It is shown as a small card under the message, styled with the same tokens.
- **Results "Continue".** The design has no next screen, so it returns to the homepage. The answers stay stored until "Start over" is pressed.
- **Browser chrome in Figma.** The status bar, Safari URL bar and keyboard in the frames are device mockups and are not part of the app.
