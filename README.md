# Juicebox – Frontend Developer Assessment

A mobile-first Next.js app built from the Juicebox Figma file: a homepage with a Lottie intro, a Swiper walkthrough, a two-step form and a result page.

**Live demo:** https://juicebox-test-deny.vercel.app (best viewed on a phone or in a mobile viewport).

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

The app uses **Clean Architecture**, organised by feature. This is a frontend-only test, but the code is written so a real backend can be added later without rewriting the screens.

The idea is simple. The screens and the business rules never know where the data comes from. They talk to a small interface (a **port**), and a separate class (an **adapter**) does the actual reading and writing. Today the adapters return static copy and use `sessionStorage`. When an API exists, we write a new adapter and switch to it in one file.

### Layers

Each feature folder has the same layers. Dependencies only point inward, from the outer layers to the domain:

```
presentation  ->  application  ->  domain
                       |
                     ports  <-  infrastructure (adapters)
```

| Layer            | What it holds                                                                  | Example                                               |
| ---------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------- |
| `domain`         | Types and business rules. Plain TypeScript, no React, Next.js or browser APIs. | `Respondent`, `validateField`, `createRespondent`     |
| `ports`          | Interfaces that describe what the feature needs from the outside world.        | `RespondentRepository`, `OnboardingContentRepository` |
| `application`    | Use cases. They apply the domain rules and call a port.                        | `submitRespondent`, `getWalkthroughSlides`            |
| `infrastructure` | Adapters that implement a port with a concrete technology.                     | `SessionStorageRespondentRepository`                  |
| `presentation`   | React screens, components and hooks. They only call use cases.                 | `RespondentFormScreen`, `WalkthroughScreen`           |
| `composition.ts` | The one place that decides which adapter is used.                              | `getRespondentRepository()`                           |

`src/app` only holds routing: layouts, metadata and pages that load data through a use case and render a screen. `src/shared` holds reusable UI components, design tokens and helpers that are not tied to one feature.

```
src/
  app/                      Routes: layout, metadata, page composition
  features/
    onboarding/             Homepage and walkthrough copy
      domain/               Opinion, WalkthroughSlide, HomeContent
      ports/                OnboardingContentRepository
      application/          getHomeContent, getWalkthroughSlides
      infrastructure/       StaticOnboardingContentRepository (current adapter)
      presentation/         HomeScreen, OpinionCloud, WalkthroughScreen, RevealText
      composition.ts        Chooses the adapter (server side)
    respondent/             The person filling in the form
      domain/               Respondent and its validation rules (unit tested)
      ports/                RespondentRepository
      application/          submitRespondent, getRespondent, resetRespondent (unit tested)
      infrastructure/       SessionStorage and InMemory adapters
      presentation/         RespondentFormScreen, ResultScreen, hooks
      composition.ts        Chooses the adapter (browser side)
  shared/
    ui/                     Button, IconButton, Logo, AppHeader, Screen, TextInput,
                            InputSubmitButton, PaginationDots, LottiePlayer
    styles/tokens.css       Design tokens as CSS variables
    lib/, hooks/, providers/, config/, kernel/, assets/fonts/
```

### How data flows today

When the user submits the email step on `/form`:

1. `RespondentFormScreen` calls `submitRespondent(repository, values)`.
2. The use case validates the values with the domain rules in `domain/respondent.ts`.
3. If they are valid, it calls `repository.save(...)` on the `RespondentRepository` port.
4. `composition.ts` has supplied `SessionStorageRespondentRepository`, which writes the answers to `sessionStorage`.
5. `/result` reads them back through `getRespondent(repository)`.

The homepage and walkthrough copy follows the same path on the server: the page calls `getHomeContent(...)` or `getWalkthroughSlides(...)`, and `StaticOnboardingContentRepository` returns the copy from the Figma design.

### Switching to a real API

Because every port is already asynchronous (it returns a `Promise`), an API adapter fits in without changing any caller. For example, to save answers to a backend:

**1. Write the adapter** in `features/respondent/infrastructure/`:

```ts
export class HttpRespondentRepository implements RespondentRepository {
  constructor(private readonly baseUrl: string) {}

  async save(respondent: Respondent): Promise<void> {
    const response = await fetch(`${this.baseUrl}/respondents`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(respondent),
    });
    if (!response.ok) throw new Error("Could not save your answers.");
  }

  async load(): Promise<Respondent | null> {
    const response = await fetch(`${this.baseUrl}/respondents/me`);
    return response.ok ? response.json() : null;
  }

  async clear(): Promise<void> {
    await fetch(`${this.baseUrl}/respondents/me`, { method: "DELETE" });
  }
}
```

**2. Switch to it** in `features/respondent/composition.ts`:

```ts
repository ??= new HttpRespondentRepository(process.env.NEXT_PUBLIC_API_URL!);
```

Nothing else changes. The form screen, the result screen, the validation rules, the use cases and their tests all keep working, because they only depend on the `RespondentRepository` interface. A failed request is already handled: `submitRespondent` returns a `storage` error, and the form shows "We couldn’t save your answers. Please try again."

The onboarding copy works the same way. Write a `CmsOnboardingContentRepository` (or an HTTP one) that implements `OnboardingContentRepository`, and return it from `features/onboarding/composition.ts`. The pages already `await` the use cases on the server, so the copy can come from a CMS without touching the screens.

### Rules the codebase follows

- `domain` imports nothing from React, Next.js or the browser, so the rules can be tested on their own.
- `application` only knows the domain and its own ports, never a concrete adapter.
- Screens call use cases. They never call `fetch` or `sessionStorage` directly.
- Changing a data source only touches `infrastructure/` (the new adapter) and `composition.ts` (the switch).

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

## How this project was built

I built this project with help from [Claude Code](https://claude.com/claude-code), Anthropic's coding agent, running Claude Opus 5.5. That is why Claude shows up as a co-author on the commits and as a contributor on GitHub.

I set the direction: the stack, the Clean Architecture (based on my earlier Flowca project), mobile as the primary target, and every design call. I also reviewed each screen against the Figma frames and checked disputed values in Figma by hand. Claude Code did most of the hands-on work. It read the brief and the Figma file, wrote the code, tests and docs, checked the result with builds, screenshots and accessibility scans, and deployed to Vercel.

[`AGENTS.md`](AGENTS.md) covers the split in more detail, along with the rules anyone continuing the work should follow.
