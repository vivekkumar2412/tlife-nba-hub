# API Assumptions — T-Life NBA Hub

This document records the assumptions made about backend APIs during prototype development.
Each assumption is a risk until validated with the owning engineering team.

---

## Assumed API inventory

| API | Endpoint pattern | Assumed owner | Exists today? |
|---|---|---|---|
| Account | `GET /v1/customers/{id}/account` | Account platform | Likely yes |
| Billing summary | `GET /v1/customers/{id}/bills/current` | Billing platform | Likely yes |
| Billing line-items | `GET /v1/customers/{id}/bills/{id}/line-items` | Billing platform | Likely yes |
| Upgrade eligibility | `GET /v1/customers/{id}/upgrade-eligibility` | Device platform | Likely yes |
| Upgrade options | `GET /v1/customers/{id}/upgrade-options` | Device platform | Likely yes |
| NBA recommendations | `GET /v1/customers/{id}/recommendations` | NBA / ML platform | **To be built** |
| NBA feedback | `POST /v1/customers/{id}/nba-feedback` | NBA / ML platform | **To be built** |
| Coverage check | `GET /v1/coverage/home-internet?address=` | Network platform | Likely yes |
| Address suggestions | `GET /v1/coverage/home-internet/address-suggestions?q=` | Network / Maps | Uncertain |
| Current offer | `GET /v1/offers/current` | Promotions platform | Likely yes |
| Notification prefs | `GET/PATCH /v1/customers/{id}/notification-preferences` | Account platform | Likely yes |

---

## Key assumptions and risks

### 1. NBA recommendations API does not exist yet

**Assumption:** A single endpoint returns a pre-ranked list of cards with propensity scores,
ready for the client to render in order.

**Risk:** In reality, the client may need to call multiple upstream APIs (billing, device,
coverage, offers) and rank them client-side or via a BFF (Backend for Frontend). This
significantly changes the architecture and latency profile.

**What to validate:** Does an NBA platform team exist? Is there a ranking service, or would
ranking logic live in the client or a new BFF layer?

---

### 2. Trade-in valuation is real-time

**Assumption:** `tradeInCredit` is returned live from a valuation API based on device model
and condition, not a cached or hardcoded figure.

**Risk:** Trade-in APIs (Assurant, etc.) can be slow (500ms–2s) or have rate limits.
If the upgrade card waits for a trade-in quote before rendering, it will feel slow.

**What to validate:** Is trade-in value pre-computed and stored on the account, or fetched
live? Can the card render with an estimated range while the exact value loads?

---

### 3. Coverage check returns a binary result

**Assumption:** `GET /v1/coverage/home-internet?address=` returns `available: true/false`
with high confidence for any given address.

**Risk:** Coverage eligibility at the address level can be probabilistic, especially for
MDUs (multi-dwelling units). The API may return `confidence: MEDIUM` for a significant
portion of addresses, requiring the UI to handle an uncertain state ("May be available —
check with us").

**What to validate:** What is the distribution of `confidence` values in production?
How should the UI handle `MEDIUM` and `LOW` confidence results?

---

### 4. All APIs share a single auth token

**Assumption:** One OAuth 2.0 bearer token from the identity service grants access to
all APIs listed above.

**Risk:** Some platforms (especially billing and device) may require separate scopes,
separate tokens, or have different token lifetimes. A failed token refresh on one API
should not break the entire home screen.

**What to validate:** Is there a unified API gateway with a single token scope, or does
each platform manage its own auth?

---

### 5. Recommendation API response is fast enough to avoid a loading state

**Assumption:** `GET /v1/customers/{id}/recommendations` responds in <300ms so the
home screen renders without a visible skeleton or loading spinner.

**Risk:** If the NBA model aggregates signals from 4–5 upstream APIs before responding,
p95 latency could be 1–2 seconds. At that point a skeleton loading state becomes
necessary and the home screen design changes.

**What to validate:** What is the expected p50 and p95 latency of the recommendations
endpoint? Is the response pre-computed (fast) or computed on request (slow)?

---

### 6. Feedback signals are write-only from the client

**Assumption:** The client POSTs thumbs-up/down signals to the feedback endpoint and
receives a 204. The client does not need to read back an updated ranked list after
a feedback event.

**Risk:** If negative feedback should immediately suppress a card or re-rank the list,
the client needs to either re-fetch or apply client-side filtering after each feedback event.

**What to validate:** Is feedback applied to the ranking in real-time (same session) or
is it a batch signal for future sessions?

---

### 7. Address suggestion API exists or can be proxied

**Assumption:** An address autocomplete API is available — either an internal service
or a proxied Google Places / HERE API — that accepts a partial string and returns
ranked address suggestions.

**Risk:** If no such API exists, autocomplete must be dropped or mocked permanently,
which degrades the home internet check UX significantly.

**What to validate:** Does T-Mobile already licence a geocoding or address validation
API? If so, can it be exposed to the client via the existing API gateway?

---

## Latency budget (assumed)

For the home screen to feel instant, the total time from authentication to rendered
cards should be under 1 second.

| API call | Assumed latency | Notes |
|---|---|---|
| Auth token refresh | ~100ms | Cached after first load |
| Account API | ~100ms | Likely cached on CDN |
| NBA recommendations | ~300ms | Largest variable — see assumption 5 |
| Offers API | ~100ms | Can be parallelised |
| **Total (parallel)** | **~400ms** | Account + NBA in parallel with offers |

If NBA recommendations cannot respond in <300ms, the architecture needs either
pre-computation (nightly batch scoring) or a skeleton loading state.
