# Production Readiness Checklist

Gaps between the current prototype and a production-grade release of the T-Life NBA Hub.
Each item is rated by priority: **P0** (launch blocker) · **P1** (pre-launch) · **P2** (post-launch).

---

## 1. Authentication & Session Management — P0

| Gap | Detail |
|---|---|
| No auth layer | The prototype renders all data unconditionally. Production must gate every screen behind a valid session token. |
| No token refresh | Access tokens expire; the app needs silent refresh logic and a fallback to the sign-in screen. |
| Logged-out state is a demo toggle | The logged-out UI exists but is only reachable via a dev control. It must be driven by the real auth state. |
| No deep-link auth | Tapping a push notification that links to a specific card must re-authenticate if the session has expired. |

---

## 2. API Integration — P0

| Gap | Detail |
|---|---|
| All data is hardcoded | Every value on screen comes from static JSON files. Replace with the 9 API contracts defined in `api-contracts.md`. |
| No loading states | No spinners, skeletons, or placeholders while data fetches. Users will see blank screens on slow connections. |
| No error handling | A failed API call currently renders nothing or crashes. Need per-card error states (see `dataUnavailable` demo toggle for the pattern) and a global error boundary. |
| No retry logic | Transient failures (503, timeout) need exponential back-off retries before falling through to the error state. |
| No request deduplication | Multiple cards may trigger the same underlying API call; requests should be deduplicated and cached at the client. |
| Address autocomplete hits local array | Replace with a debounced call to `/v1/coverage/home-internet/address-suggestions` — see `api-contracts.md`. |

---

## 3. Personalization & Ranking — P0

| Gap | Detail |
|---|---|
| Recommendation order is hardcoded | Cards are displayed in the order they appear in `mockRecommendations`. Production must consume the ranked list from the NBA API (`propensityScore` descending). |
| No propensity threshold enforcement | Cards with scores below 0.65 should be suppressed or replaced with generic fallbacks; this logic lives in the API but the client must handle the case where fewer than N cards are returned. |
| Frequency capping is absent | The same card can appear every session. The API must enforce frequency caps (max 3 impressions without interaction); the client should not cache stale card lists beyond one session. |
| Generic fallbacks not automatically triggered | The low-personalization switch is manual. Production: if the NBA API returns `cardType: GENERIC` or fewer than 2 personalized cards, automatically show generic fallbacks. |

---

## 4. Analytics & Event Tracking — P0

| Gap | Detail |
|---|---|
| No events fired | Feedback `track()` calls are commented out throughout `RecommendationCard.jsx`. Implement against the NBA Feedback API and the analytics platform (e.g., Segment, Adobe Analytics). |
| Missing impression tracking | No event fires when a card enters the viewport. Need `card_impression` events for CTR denominator. |
| Missing conversion tracking | No event fires when a user taps a CTA and reaches a downstream flow (upgrade funnel, home internet check). Need `card_cta_click` and `flow_entry` events. |
| No session attribution | Events must carry `sessionId` and `surfaceVersion` so A/B test variants can be compared accurately. |
| Demo controls fire events | Ensure `DemoControls` toggle interactions do not pollute the analytics stream in production. Strip the component entirely from production builds. |

---

## 5. Routing & Navigation — P1

| Gap | Detail |
|---|---|
| No URL-based routing | Navigation is managed via `useState('home')`. Users cannot deep-link to the upgrade page, share a URL, or use the browser back button. Replace with React Router or Next.js routing. |
| No back-stack history | The back button on sub-pages always returns to home. If a user arrives at the upgrade page from a push notification, back should return to the correct origin. |
| No page transition animations | Navigation between pages is instant. Add slide/fade transitions consistent with the native app shell. |

---

## 6. Accessibility (a11y) — P1

| Gap | Detail |
|---|---|
| No ARIA roles or labels | Interactive elements (custom buttons, modals, toggles, cards) lack `role`, `aria-label`, and `aria-expanded` attributes. |
| No focus management | When a modal opens, focus is not moved into it. When it closes, focus is not restored to the triggering element. |
| Color contrast not audited | The magenta (`#E20074`) on white backgrounds meets WCAG AA for large text but must be verified for small text and icon-only controls. |
| No keyboard navigation | The app is not fully operable by keyboard. Modal close, card selection, and dropdown suggestions need keyboard event handlers. |
| No `prefers-reduced-motion` support | Animations play unconditionally. Wrap all `animation` and `transition` properties in a `@media (prefers-reduced-motion: reduce)` override. |
| Toggle switches are not screen-reader friendly | The custom toggle in `DetailModal.jsx` and `DemoControls.jsx` needs `role="switch"` and `aria-checked`. |

---

## 7. Performance — P1

| Gap | Detail |
|---|---|
| No code splitting | The entire app ships as one bundle. Split by route so the upgrade page and home internet page are loaded on demand. |
| No image optimization | Device images (`catalogImageUrl`) will be full-resolution from the CDN. Use `srcset` and WebP with a CDN image transform pipeline. |
| Coverage map SVG is not memoized | The SVG re-renders on every keystroke in the address input. Wrap in `React.memo`. |
| No list virtualization | If the NBA API returns more than ~10 cards, the recommendation list should use a virtual scroll. |
| No service worker / offline support | The app fails completely offline. A service worker caching the last-known account state would allow read-only offline viewing. |

---

## 8. Security — P1

| Gap | Detail |
|---|---|
| No Content Security Policy | The app has no CSP headers. Define a strict policy that whitelists only T-Mobile CDN domains. |
| PII in localStorage risk | If any caching layer (added later) writes account data to `localStorage`, it must be encrypted or stored in a secure HttpOnly cookie instead. |
| Address input not sanitized | The address input feeds into a URL query param (`?q=`). Sanitize and encode the value before sending to prevent injection. |
| No rate limiting on feedback endpoint | The thumbs-up/down UI allows rapid repeated clicks. Debounce the client-side call and enforce server-side rate limits. |

---

## 9. Testing — P1

| Gap | Detail |
|---|---|
| No unit tests | No test files exist. Add unit tests for: ranking logic, bill delta calculation, address filtering, propensity threshold gating. |
| No integration tests | No API contract tests. Add MSW (Mock Service Worker) tests that verify each page renders correctly against the API shapes in `api-contracts.md`. |
| No E2E tests | Add Playwright or Cypress tests covering: home → upgrade flow, home → home internet flow, feedback submission, notification toggle save. |
| Edge cases only tested via demo controls | The `loggedOut`, `offerExpired`, `dataUnavailable`, and `lowPersonal` states should have automated test coverage, not just manual toggles. |

---

## 10. Privacy & Compliance — P1

| Gap | Detail |
|---|---|
| No consent management | The app does not present or respect marketing consent preferences. Required for CCPA (California) and any state with similar law. |
| Feedback payloads not audited for PII | Ensure `POST /v1/customers/{id}/nba-feedback` payloads use hashed IDs and contain no raw PII (name, address, device serial). |
| "Why am I seeing this?" copy not legal-reviewed | The `why` field on each card is customer-facing explainability copy. Legal and Policy must review before launch per FTC guidelines on algorithmic recommendations. |
| Data retention policy undefined | Feedback signals and impression logs need a defined retention window (suggest 13 months for model training, then purge). |

---

## 11. Operational Readiness — P1

| Gap | Detail |
|---|---|
| No feature flags | The NBA hub goes live all-or-nothing. Wrap the feature in a flag (LaunchDarkly, Statsig, or internal) to enable gradual rollout and instant kill-switch. |
| No A/B test instrumentation | The PM Notes reference an A/B test vs. a control (generic homepage). The experiment scaffolding (variant assignment, holdout group) is not implemented. |
| No monitoring or alerting | No dashboards track API error rates, card CTR, or upgrade funnel drop-off. Set up Grafana/Datadog dashboards before launch. Define SLO: p99 recommendation API latency < 500ms, error rate < 0.1%. |
| Demo controls ship to production | `DemoControls.jsx` and `PMNotes.jsx` must be excluded from production builds via an environment variable guard (`import.meta.env.DEV`). |
| No graceful degradation contract | If the NBA API is down, the app currently shows nothing. Define the fallback: show generic cards from a static CDN-cached payload. |

---

## 12. Localization & Internationalization — P2

| Gap | Detail |
|---|---|
| All strings are hardcoded English | No i18n framework. If the app launches in markets with non-English speakers, integrate `react-i18next` and externalize all copy. |
| Currency formatting is hardcoded | Dollar signs and decimal formats are string literals. Use `Intl.NumberFormat` for locale-aware currency display. |
| Dates are US-formatted | Due dates and expiry dates are hardcoded strings. Use `Intl.DateTimeFormat` so dates display correctly per locale. |

---

## 13. Device & Platform Coverage — P2

| Gap | Detail |
|---|---|
| Only tested in a desktop browser | The prototype is designed for mobile viewport but not tested on real iOS/Android devices or via a WebView wrapper. |
| No safe-area handling | The sticky header and fixed buttons do not account for iOS notch / Dynamic Island or Android gesture navigation bars. Add `env(safe-area-inset-*)` padding. |
| Coverage map not responsive below 320px | The SVG coverage map may overflow on very small screens. Add a min-width guard or scale the viewBox. |
| No dark mode | The app does not respond to `prefers-color-scheme: dark`. Either add a dark theme or explicitly force light mode. |

---

## Summary — Launch Blockers (P0)

1. Auth & session management
2. All API integrations (replace mock data)
3. Loading and error states for every data-dependent screen
4. NBA ranking consumed from API (not hardcoded)
5. Analytics events firing for impressions, CTA clicks, and feedback

Everything else is pre-launch (P1) or can ship shortly after (P2).
