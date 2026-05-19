# Prototype Improvement Plan
**Goal:** Sharpen the prototype for an SVP-level product interview.
**Constraints:** No new external dependencies. No overbuilding. Every change must earn its place.

---

## Guiding principles

Before listing changes, three filters every proposed change must pass:

1. **Does it make the demo easier to narrate?** If a feature requires more explanation than it saves, cut it.
2. **Does it show PM/engineering judgment?** Structural improvements signal that you think about the people who maintain code after you.
3. **Could it be built in a day?** This is a prototype. The point is to show direction, not production code.

---

## Track A — Structure (Maintainability)

These changes make the codebase easier to navigate during a live code walkthrough and easier to explain when asked "how is this organised?"

### A1 · Consolidate all mock data into `src/data/mockData.js`

**Current problem:** Mock data is scattered across four files.

| Data | Current location | Lines |
|---|---|---|
| `BILL_SECTIONS`, `PREV_TOTAL`, `CURR_TOTAL`, `DELTA_TOTAL` | `DetailModal.jsx` | 18–67 |
| `UPGRADE_OPTIONS`, `COMPARE_ROWS` | `UpgradePage.jsx` | 6–88 |
| `MOCK_ADDRESSES`, `COVERAGE_CITIES`, `NEXT_STEPS` | `HomeInternetPage.jsx` | 3–60 |
| `mockAccount`, `mockRecommendations`, `genericRecommendations` | `mockData.js` | all |

**Why it matters in an interview:** When an SVP asks "where does the data come from?", you should be able to say "one file" and point to it. Right now the honest answer is "four places", which undercuts the clarity of the architecture story.

**Change:** Move all constants into `mockData.js` as named exports. Import them in the components that need them. Component files become pure rendering logic with no embedded data.

**Effort:** Low. Pure cut-and-paste with import updates. No logic changes.

---

### A2 · Split `DetailModal.jsx` into one file per variant

**Current problem:** `DetailModal.jsx` is 377 lines containing six distinct functions — the shell plus five content variants (`BillDetail`, `UpgradeDetail`, `HomeInternetDetail`, `BenefitDetail`, `NotificationDetail`) plus a utility (`HighlightValue`). Finding any one variant mid-interview requires scrolling.

**Change:** Extract each variant into its own file under `src/components/modals/`:

```
src/components/modals/
├── BillDetail.jsx
├── UpgradeDetail.jsx
├── HomeInternetDetail.jsx
├── BenefitDetail.jsx
├── NotificationDetail.jsx
└── HighlightValue.jsx
```

`DetailModal.jsx` becomes a ~50-line dispatcher: imports the five variants, renders the overlay shell, and runs the `switch(detail.type)`. That is the only thing it does.

**Why it matters:** During a code walkthrough, you can say "each card type has its own detail component — they're all in this folder." Clean separation signals production thinking without requiring any production infrastructure.

**Effort:** Low-medium. File creation and import wiring. No logic changes.

---

### A3 · Extract `DeviceCard` and `CompareTable` from `UpgradePage.jsx`

**Current problem:** `UpgradePage.jsx` is 347 lines containing three components: `UpgradePage` (the page), `DeviceCard` (a self-contained interactive card), and `CompareTable` (a self-contained table). All three are defined in one file.

**Change:** Extract into:

```
src/components/DeviceCard.jsx
src/components/CompareTable.jsx
```

`UpgradePage.jsx` imports and composes them. Each file does one thing.

**Effort:** Low. Same as A2 — no logic changes, just file boundaries.

---

## Track B — Demo Legibility (Easier to explain)

These changes make invisible concepts visible during a live demo without adding new pages or flows.

### B1 · Add propensity scores to recommendation cards

**Current problem:** The NBA ranking model is the core concept of the entire prototype, but it is completely invisible. Cards appear in a fixed order with no explanation of why that order exists. An SVP asking "how does the ranking work?" requires a verbal answer — there is nothing on screen to point at.

**Change:** Add a `score` field to each card in `mockRecommendations`:

| Card | Score |
|---|---|
| bill-change | 0.91 |
| device-upgrade | 0.87 |
| home-internet | 0.79 |
| weekly-benefit | 0.74 |
| notification-prefs | 0.68 |

Render a small score badge on each `RecommendationCard` — something like `91` in a subtle chip. Add a one-line label: "NBA score" or "Match score".

**Why it matters:** Now you can say: "See this score? In production, the ML model computes this from signals — device age, bill delta, address eligibility. Cards above 0.65 surface; below that threshold they're suppressed. The order you see is the model output." That is a 10-second explanation of a complex system. Without the badge, you're narrating an abstraction.

**Effort:** Very low. One field added per card in `mockData.js`, one small UI element added to `RecommendationCard.jsx`.

---

### B2 · Add a journey breadcrumb to sub-pages

**Current problem:** When you navigate to the Upgrade page or the Home Internet page, there is no visual indication of how you got there. An SVP watching the demo has to remember the path: home screen → card → detail modal → this page. The navigation model is invisible.

**Change:** Add a slim breadcrumb line under the header on both sub-pages:

- Upgrade page: `Home  ›  Eligible for upgrade  ›  Device options`
- Home Internet page: `Home  ›  Home Internet available  ›  Check coverage`

**Why it matters:** The breadcrumb makes the multi-step funnel legible at a glance. It also naturally prompts the interview conversation about funnel conversion metrics — each `›` separator is a drop-off point you'd track.

**Effort:** Very low. A single styled `<div>` added to two component headers. No logic.

---

### B3 · Improve DemoControls labels with a "what this shows" sub-label

**Current problem:** The four demo toggles are labelled "Logged out state", "Offer expired state", etc. These are engineer-facing labels. When you flip a toggle during an SVP interview, the audience does not immediately know what they are about to see or why it matters.

**Change:** Add a short sub-label under each toggle:

| Toggle | Current label | Add sub-label |
|---|---|---|
| `loggedOut` | Logged out state | Shows sign-in screen — no account data rendered |
| `offerExpired` | Offer expired state | Weekly benefit CTA disabled, expired banner shown |
| `dataUnavailable` | Data unavailable state | Last 2 cards replaced with API error state |
| `lowPersonal` | Low personalization | Generic fallback cards replace ranked NBA cards |

**Why it matters:** Before you flip the toggle, the SVP already knows what is about to change and why it is a real production scenario. It turns the demo controls from a dev tool into a storytelling tool.

**Effort:** Very low. Four strings added to the `CONTROLS` array in `DemoControls.jsx`, one sub-label element added to the render.

---

## Track C — Documentation (PM / Engineering feasibility thinking)

These changes add artifacts that show you think beyond the prototype to what production would require — and crucially, what you deliberately chose not to build.

### C1 · Add `docs/build-decisions.md`

**What it is:** A short document that records the 6–8 key decisions made during the build, the alternatives that were considered, and the reason each was rejected.

**Example entries:**
- Why `useState` routing instead of React Router
- Why mock data lives in component files (pre-consolidation) vs a central store
- Why the coverage map is an SVG instead of Mapbox
- Why there are no loading states or skeletons
- Why the NotificationDetail save button does not call an API
- What features were scoped out entirely and why

**Why it matters for an SVP interview:** This document is the PM equivalent of an engineering ADR (Architecture Decision Record). It signals that you made deliberate tradeoffs rather than just building the first thing that came to mind. It also preempts the most common SVP question: "What would you do differently?"

**Effort:** Writing only. No code changes.

---

### C2 · Add a "Demo steps" section to `PMNotes`

**Current problem:** `PMNotes` has five sections (What this demonstrates, What is mocked, APIs needed, Metrics, Guardrails) but no section on how to actually run the demo. The demo script lives in a separate `.md` file that cannot be opened during a live screen-share without switching windows.

**Change:** Add a sixth section to `PMNotes` — "Demo steps" — with the exact tap sequence for the 3-minute walkthrough:

```
1. Open app → show greeting + account snapshot
2. Tap "Your bill changed" → explain detail modal pattern
3. Close → tap "Device upgrade" → modal → "See upgrade options"
4. Walk upgrade page → select a device → show sticky CTA
5. Back → tap "Home Internet" → modal → "Check Availability"
6. Walk coverage map → type address → show popup
7. Back → open Demo Controls → toggle "Low personalization"
8. Show generic fallback cards
9. Toggle "Data unavailable" → show error state on last 2 cards
```

**Why it matters:** During a live interview, you can open PMNotes as an on-screen cheat sheet without switching applications. The steps are visible while the prototype is visible.

**Effort:** Very low. Adding a static array to `PMNotes.jsx`.

---

## What we are deliberately NOT doing

This section is as important as the plan itself. Knowing what to cut is a PM skill.

| Idea | Why we're skipping it |
|---|---|
| React Router | Adds a dependency and complexity that doesn't change what the SVP sees. The `useState` router is sufficient and explains itself. |
| TypeScript migration | High effort, zero demo impact. The prototype's value is in the UX, not the type system. |
| Loading skeletons / spinners | There are no API calls, so there is nothing to load. Adding fake skeletons would be theatre, not signal. |
| Additional pages or flows | Three screens cover the full NBA journey. A fourth page adds to demo time without adding to the concept. |
| Unit or integration tests | A prototype does not need tests. Adding them would look like padding. |
| Real API calls | Would require a backend, CORS config, auth tokens, and error handling. None of that is the point of this prototype. |
| Mapbox or any mapping library | The SVG map is sufficient for the interview. A real map library would violate the no-new-dependencies constraint and take a day to configure. |
| Animation library | The existing CSS keyframes (`slideUp`, `sheetUp`, `fadeOverlay`) cover everything. More animation is not more clarity. |
| Dark mode | No SVP has ever awarded points for dark mode in a prototype review. |

---

## Implementation order

If you work through all of this, do it in this sequence to avoid rework:

| Step | Track | Change | Why this order |
|---|---|---|---|
| 1 | A1 | Consolidate mock data into `mockData.js` | Do this first — Tracks B1 and C changes depend on `mockData.js` being the single source |
| 2 | B1 | Add propensity scores to cards | Requires A1 to be done so scores live in the right file |
| 3 | A2 | Split `DetailModal.jsx` | Independent of everything else — safe to do anytime |
| 4 | A3 | Split `UpgradePage.jsx` | Independent — safe to do anytime |
| 5 | B2 | Add breadcrumbs to sub-pages | Quick win, do before the demo |
| 6 | B3 | Improve DemoControls sub-labels | Quick win, do before the demo |
| 7 | C2 | Add "Demo steps" to PMNotes | Do last — incorporates the final demo flow after all UX changes are in |
| 8 | C1 | Write `build-decisions.md` | Writing task, do in parallel with any code step or at the end |

---

## Summary

| Track | Changes | Effort | Interview impact |
|---|---|---|---|
| A — Structure | Consolidate data (A1), split DetailModal (A2), split UpgradePage (A3) | Low | High — clean code tells its own story during a walkthrough |
| B — Demo legibility | Propensity scores (B1), breadcrumbs (B2), DemoControls sub-labels (B3) | Very low | Very high — makes invisible concepts visible |
| C — Documentation | Build decisions doc (C1), demo steps in PMNotes (C2) | Very low | High — shows PM/engineering thinking that no other candidate will have |

Total new external dependencies introduced: **zero.**
Total new pages or flows added: **zero.**
