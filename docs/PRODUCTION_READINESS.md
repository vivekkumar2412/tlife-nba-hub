# Production Readiness — T-Life NBA Hub

What stands between this prototype and a production launch.
Rated P0 (launch blocker) · P1 (pre-launch) · P2 (post-launch).

---

## P0 — Launch blockers

Nothing ships without these.

| Gap | What's missing | What's needed |
|---|---|---|
| **Authentication** | All screens render unconditionally. No session token. Logged-out state is a dev toggle. | OAuth 2.0 integration with T-Mobile Identity Platform. Session expiry and silent refresh. Real logged-out routing. |
| **API integration** | Zero API calls exist. Every value is hardcoded. | All 9 endpoints in `API_ASSUMPTIONS.md` wired up. Parallel requests on home screen load. |
| **Loading states** | No spinners, skeletons, or placeholders. Slow connections show blank screens. | Skeleton cards while recommendations load. Per-card error state for failed API calls. |
| **Error handling** | A failed API call renders nothing. | Global error boundary. Graceful degradation to generic cards when NBA API is down. Retry logic with exponential back-off on transient failures (503, timeout). |
| **NBA ranking from API** | Card order is hardcoded array position. | Consume ranked list from `GET /v1/customers/{id}/recommendations`. Honour propensity scores and suppression threshold. |
| **Analytics events** | All `track()` calls are comment stubs. No events fire. | Implement `card_impression`, `card_open`, `card_cta_click`, `flow_entry`, `feedback_*` events. Required before A/B test can be measured. |

---

## P1 — Pre-launch (must be done before general availability)

| Area | Gap | Notes |
|---|---|---|
| **Routing** | `useState` page router. No URLs, no browser back button, no deep links. | Migrate to React Router. Push notification deep links require real URLs. |
| **Accessibility** | No ARIA roles, no focus management, colour contrast not audited, no keyboard nav. | WCAG 2.1 AA minimum. Modal focus trapping. `prefers-reduced-motion` support. |
| **Security** | No Content Security Policy. Address input not sanitised before API call. | Define strict CSP. Encode all user input before use in query params. |
| **Privacy** | No consent management. Feedback payloads not audited for PII. | CCPA compliance. Hashed IDs in all analytics events. Legal review of "why am I seeing this?" copy. |
| **Feature flag** | No flag wrapping the NBA hub. All-or-nothing deploy. | Wrap in a flag (LaunchDarkly or internal). Enables gradual rollout and instant kill-switch. |
| **A/B test scaffold** | No variant assignment, no holdout group, no experiment config. | Implement experiment assignment before any traffic is exposed. |
| **Monitoring** | No dashboards, no alerts, no SLOs defined. | Grafana/Datadog dashboard for NBA API latency, error rate, and card CTR. SLO: p99 < 500ms, error rate < 0.1%. |
| **Demo controls removed** | `DemoControls.jsx` and `PMNotes.jsx` ship to all users. | Guard with `import.meta.env.DEV`. Strip from production bundle. |
| **Performance** | No code splitting. One bundle for all routes. SVG map re-renders on every keystroke. | Route-level code splitting. Memoize `HomeInternetPage` map. |
| **NotificationDetail save** | "Save preferences" button is a no-op. | Wire to `PATCH /v1/customers/{id}/notification-preferences`. Show success/error confirmation. |

---

## P2 — Post-launch (ship within 60 days)

| Area | Gap |
|---|---|
| **Localisation** | All strings hardcoded in English. Dates and currency are US-formatted literals. |
| **Dark mode** | No `prefers-color-scheme: dark` support. |
| **Safe-area handling** | Fixed buttons do not account for iOS Dynamic Island or Android gesture nav bar. |
| **Offline support** | App fails completely offline. Last-known account state could be cached via service worker. |
| **CTA deep links** | "Get Started", "Pay bill now", and "Continue with [device]" buttons are no-ops. They need to route into the real transactional flows. |
| **Frequency capping** | Same card can appear every session. Server-side cap (max 3 impressions without interaction) needed. |
| **Benefit claim flow** | The "Claim benefit" CTA shows a barcode in production but there is no barcode component in the prototype. |

---

## Dependency map

Before engineering starts, these platform teams need to be engaged:

| Platform | What's needed from them | Prototype assumption that needs validation |
|---|---|---|
| Identity / Auth | OAuth token, scope definitions | Single token works across all APIs |
| NBA / ML | Recommendations endpoint, feedback ingestion | Endpoint exists or will be built; latency <300ms |
| Billing | Current + prior cycle totals, line-items | Line-item API has `changed` flag at item level |
| Device / Catalog | Upgrade eligibility, ranked device options | Trade-in valuation is real-time or pre-computed |
| Network / Coverage | Coverage check by address, address suggestions | Binary available/unavailable result; suggestions API licensed |
| Promotions | Current offer by plan, promo credit by device | Promo credit available at device-lookup time |
| Analytics | Event schema, ingestion endpoint | PII-safe event pipeline exists |

---

## Estimated engineering effort (indicative)

| Work stream | Rough estimate |
|---|---|
| API integration (all 9 endpoints) | 3–4 weeks (2 engineers) |
| Auth + session management | 1–2 weeks |
| Analytics instrumentation | 1 week |
| React Router migration | 3–5 days |
| Accessibility audit + fixes | 1–2 weeks |
| A/B test scaffold + feature flag | 3–5 days |
| Error handling + loading states | 1 week |
| **Total (parallel streams)** | **~6–8 weeks to P1 launch** |

These estimates assume the NBA recommendations API is being built concurrently by a
separate team and is available for integration in week 3.
