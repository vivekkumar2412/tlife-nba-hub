# Metrics Framework — T-Life NBA Hub

Defines what success looks like, how to measure it, and what to watch for regressions.

---

## North star metric

**NBA card click-through rate (CTR)** — the percentage of customers who tap at least one
card per session. This is the primary indicator that the ranking model is surfacing relevant
actions. Everything else is a downstream consequence of CTR improving.

> Target: ≥2× the CTR of the existing generic home screen carousel (measured via A/B test).

---

## Funnel

```
Impression → Card open → CTA tap → Flow entry → Conversion
```

Each arrow is a drop-off point with its own metric.

---

## Metric definitions

### Engagement metrics

| Metric | Definition | Why it matters |
|---|---|---|
| **Card impression rate** | % of home screen sessions where ≥1 NBA card is shown | Baseline — how often does the system have enough signal to personalise? |
| **Card CTR** | Taps on any card ÷ card impressions | Primary signal of relevance |
| **CTR by card type** | Same as above, broken down per card | Tells you which card types earn trust vs which are ignored |
| **Thumbs-up rate** | Positive feedback ÷ card impressions | Explicit relevance signal |
| **Thumbs-down rate** | Negative feedback ÷ card impressions | Explicit irrelevance signal |
| **Dislike reason distribution** | % breakdown of thumbs-down reasons per card type | Feeds model retraining — tells you *why* a card is not relevant |

---

### Conversion metrics

| Metric | Definition | Benchmark |
|---|---|---|
| **Upgrade funnel entry rate** | Customers who reach the upgrade page ÷ customers shown the upgrade card | Target: ≥25% |
| **Upgrade start rate** | Customers who tap "Continue with [device]" ÷ upgrade page views | Target: ≥15% |
| **Home internet check rate** | Customers who submit an address ÷ customers shown the home internet card | Target: ≥30% |
| **Home internet availability rate** | "Available" results ÷ addresses submitted | Diagnostic — not a success metric, but low rates indicate bad card targeting |
| **Benefit claim rate** | Claims ÷ benefit card impressions | Target: ≥40% (high-intent, low-friction action) |
| **Notification opt-in rate** | Customers who enable ≥1 new alert ÷ notification card impressions | Target: ≥20% |
| **Bill detail view rate** | Bill modal opens ÷ bill-change card impressions | Proxy for care call deflection |

---

### Model quality metrics

| Metric | Definition | Why it matters |
|---|---|---|
| **Propensity score distribution** | Histogram of scores across all surfaced cards | A score distribution skewed above 0.8 = model overconfident; below 0.7 = model uncertain |
| **Card suppression rate** | Cards below 0.65 threshold ÷ total cards generated | High suppression = model has low confidence = more generic fallbacks shown |
| **Generic fallback rate** | Sessions showing generic cards ÷ total sessions | Target: <15% — most customers should have enough signal for personalisation |
| **Rank vs CTR correlation** | Do rank-1 cards have higher CTR than rank-2 and rank-3? | If not, the ranking model is not working — all cards are equally likely to be tapped |

---

### Retention and business metrics

| Metric | Definition |
|---|---|
| **Session depth** | Pages viewed per session (NBA sessions vs control sessions) |
| **Return visit rate** | % of customers who open the app again within 7 days (NBA vs control) |
| **Care call volume** | Inbound calls from customers who viewed the bill-change card vs those who did not |
| **Revenue per session** | Upgrade revenue + internet attach revenue attributed to NBA card entry |

---

## A/B test design

**Hypothesis:** Personalised NBA cards produce higher CTR and downstream conversion than
the existing generic home screen carousel.

| Parameter | Value |
|---|---|
| **Test duration** | 30 days minimum (captures full billing cycle) |
| **Allocation** | 50% treatment (NBA hub), 50% control (existing home screen) |
| **Randomisation unit** | Customer ID (not session — avoids exposure bias) |
| **Primary metric** | Card CTR |
| **Secondary metrics** | Upgrade funnel entry rate, home internet check rate, benefit claim rate |
| **Guardrail metrics** | Care call volume (must not increase), app crash rate (must not increase) |
| **Minimum detectable effect** | 10% relative lift in CTR |
| **Required sample size** | Calculate based on current home screen DAU and baseline CTR |

---

## Instrumentation requirements

Every metric above requires a specific event. These are currently stubbed in the prototype.

| Event | Trigger | Required fields |
|---|---|---|
| `card_impression` | Card enters viewport | `cardId`, `cardType`, `rank`, `score`, `sessionId` |
| `card_open` | Card or CTA tapped | `cardId`, `cardType`, `rank`, `score`, `sessionId` |
| `card_cta_click` | CTA button tapped | `cardId`, `cardType`, `ctaLabel`, `sessionId` |
| `flow_entry` | User arrives on Upgrade or Home Internet page via card | `cardId`, `sourcePage`, `sessionId` |
| `feedback_positive` | Thumbs-up tapped | `cardId`, `cardType`, `sessionId` |
| `feedback_negative` | Thumbs-down tapped | `cardId`, `cardType`, `sessionId` |
| `feedback_reason` | Dislike reason selected | `cardId`, `reason`, `sessionId` |
| `address_submitted` | Address check form submitted | `sessionId` (no raw address — privacy) |
| `availability_result` | Coverage API response received | `available`, `confidence`, `sessionId` |

**Privacy rule:** No PII in event payloads. Use hashed customer IDs. Do not log raw addresses.

---

## What to watch in the first 30 days

1. **If CTR is flat vs control:** The ranking model is not differentiating. Check rank vs CTR correlation — if all ranks have similar CTR, scoring is broken.
2. **If thumbs-down rate is high on one card type:** Check dislike reason distribution. If "I already did this" is the top reason, the frequency cap or eligibility logic is wrong.
3. **If generic fallback rate is >25%:** The NBA model does not have enough customer signal. Check data pipeline completeness — is device age, bill history, and address eligibility flowing into the model?
4. **If upgrade funnel entry is high but upgrade start is low:** The device options page is not compelling. Check which device ranks 1st and whether pricing resonates.
