# Engineering Discussion Guide — T-Life NBA Hub

A reference for PM–engineering conversations about this prototype.
Covers the questions engineering will ask, the decisions that need joint alignment,
and where PM judgment ends and engineering expertise begins.

---

## Before the first sprint: questions to answer together

These are not PM decisions or engineering decisions — they require both perspectives.

### 1. Does an NBA platform exist, or are we building it?

**Why it matters:** The entire prototype assumes a single `GET /recommendations` endpoint
that returns pre-ranked cards with propensity scores. If that platform exists, integration
is a frontend problem. If it does not, the engineering scope is 10× larger and the
timeline is measured in quarters, not weeks.

**PM's role:** Define what the ranking model needs to know per card type (the signal list).
**Engineering's role:** Assess whether the signal data is accessible, what the ML
infrastructure looks like, and what p50/p95 latency is achievable.

---

### 2. BFF or direct API calls?

**Why it matters:** The home screen potentially needs 4–5 parallel API calls on load
(account, recommendations, current offer, notification prefs, coverage eligibility).
If each is a separate client-to-API call, the auth, retry, and error-handling logic
lives in the client. A Backend for Frontend (BFF) layer aggregates them server-side
and returns one payload.

**PM's role:** Define the latency requirement (home screen must feel instant — <500ms).
**Engineering's role:** Determine whether a BFF is warranted and who owns it.

**Prototype assumption:** The NBA recommendations API aggregates upstream signals
server-side. The client makes one call. If this is wrong, the client architecture changes.

---

### 3. Where does the ranking threshold live?

**Why it matters:** The prototype suppresses cards with `score < 0.65` and falls back
to generic cards. That threshold is a product decision with engineering implications.

**PM's role:** Set the threshold based on what CTR data shows (post-launch, iterate).
**Engineering's role:** Ensure the threshold is a configurable parameter (feature flag
or model config), not a hardcoded constant in the client.

**What to agree on:** The threshold must be server-side and adjustable without a client
deploy. PM owns the value; engineering owns the mechanism.

---

### 4. Real-time or pre-computed recommendations?

**Two architectures:**

| Approach | Latency | Freshness | Engineering cost |
|---|---|---|---|
| **Real-time** — compute scores on each request | 300–800ms | Always fresh | High — model must be fast |
| **Pre-computed** — batch scoring nightly, cache results | <50ms | Stale by up to 24h | Lower — serving from cache |
| **Hybrid** — pre-compute most signals, real-time for time-sensitive ones (e.g., bill delta) | ~150ms | Fresh for key signals | Medium |

**PM's view:** The bill-change and weekly-benefit cards are time-sensitive. A 24-hour
stale recommendation that says "your bill changed" when the bill was already viewed
is worse than no recommendation. Hybrid is probably the right answer.

**What to align on before sprint 1:** Which cards can tolerate stale scores and which
cannot. This drives the architecture decision.

---

### 5. How does feedback re-rank within a session?

**Two options:**

- **Option A:** Thumbs-down hides the card immediately in the current session. No re-fetch.
  The ranked list shortens by one. Simple, fast.
- **Option B:** Thumbs-down triggers a re-fetch of the ranked list, which may surface
  a new card at a higher rank. More correct, but adds latency and complexity.

**PM's preference:** Option A for session behaviour. The feedback signal goes to the
model asynchronously and affects future sessions. Real-time re-ranking within a session
is not worth the complexity.

**What to agree on:** How long does a dismissed card stay hidden? One session? 7 days?
This is a product decision that engineering needs to implement server-side.

---

## Questions engineering will ask — and how to answer them

### "Why React and not native?"

This is a prototype built in one day to validate the UX concept. The production decision
between React Native, a native WebView wrapper, or fully native Swift/Kotlin is separate
from the UX design. The prototype proves the interaction model; the platform team decides
the delivery mechanism.

---

### "How do we handle the case where the NBA API is down?"

The prototype shows a `dataUnavailable` edge case (last 2 cards show an error state).
The production strategy is: if the NBA API returns a 503 or times out, serve a
cached static payload of generic fallback cards from a CDN. The customer sees something
relevant rather than a broken screen. This is a graceful degradation contract the client
and API team need to agree on.

---

### "Who owns the propensity model?"

Not the app team. The NBA model is a platform capability — it takes in customer signals
and outputs ranked card lists. The app team is a consumer of that API. PM's job is to
define the signal inputs (what the model needs to know) and the output contract (what
the ranked list looks like). The data science or ML platform team owns model training,
evaluation, and deployment.

---

### "What happens when a customer has no eligible cards?"

Two scenarios:
1. **Score too low:** All cards are below the 0.65 threshold → show generic fallback cards.
   Generic cards are always available (explore plans, autopay savings, referral).
2. **No cards generated:** The NBA API returns an empty list → show generic fallback cards.

The client must handle both cases. The PM needs to define the minimum number of cards
always shown (suggest 3) and which generic cards are the fallback set.

---

### "How do we prevent the same card from showing every session?"

Frequency capping. The NBA API should enforce: a card is not returned if it has been
shown ≥3 times to the same customer without an interaction (open or dismiss).
The client does not manage this — it trusts the API to return only surfaceable cards.
PM owns the cap value (3 is a starting point); engineering implements it server-side.

---

### "What's the data retention policy for feedback signals?"

Feedback events (thumbs up/down, dislike reasons) are training signals for the model.
Suggested retention: 13 months (covers one full annual billing cycle for seasonality),
then purge. This needs sign-off from Legal and the data governance team. PM raises the
question; Legal and Data Engineering own the answer.

---

## What PM owns vs what engineering owns

| Decision | Owner | Notes |
|---|---|---|
| Which cards to surface and in what order (business logic) | PM | Engineering implements the ranking mechanism |
| Propensity score threshold (0.65) | PM — data-driven post-launch | Engineering makes it configurable |
| Card copy, CTA labels, "why am I seeing this?" text | PM + Legal | Legal reviews explainability copy before launch |
| Frequency cap value | PM | Engineering implements server-side |
| Feedback signal data retention period | PM + Legal + Data Engineering | Compliance requirement |
| API architecture (BFF vs direct) | Engineering | PM defines the latency requirement |
| Model training infrastructure | ML / Data Science platform | PM defines signal inputs and output contract |
| Auth token scope and refresh strategy | Identity / Engineering | PM ensures the experience handles expiry gracefully |
| A/B test randomisation and holdout | Engineering + Data Science | PM defines primary metric and success threshold |
| Feature flag rollout percentage | PM | Engineering implements the flag mechanism |

---

## Red flags to watch for in engineering conversations

| If an engineer says… | It may mean… | How to respond |
|---|---|---|
| "We'll just call each API from the client" | No BFF planned, potentially 5+ waterfall requests | Ask about p95 latency impact. Push for parallel calls at minimum. |
| "The NBA API will be ready in Q4" | 6+ month dependency | Explore a lightweight rules-based ranker as a Phase 1 interim. |
| "We'll hardcode the threshold in the app" | Threshold requires an app release to change | Push for server-side config. Thresholds will need tuning post-launch. |
| "Feedback signals are nice to have" | Model retraining not prioritised | Explain the closed-loop business case — feedback is how the model improves CTR over time. |
| "We'll handle graceful degradation later" | Blank screen is acceptable to the team | Not acceptable post-launch. Define the fallback contract before sprint 1. |
