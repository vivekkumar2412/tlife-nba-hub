# Mock Data Dictionary

All mock data in this prototype is static JSON defined inline in component or data files.
In production each entry maps to a live API response — the source is noted per field.

---

## 1. Account (`src/data/mockData.js` → `mockAccount`)

| Field | Mock Value | Type | Production Source |
|---|---|---|---|
| `name` | `"Vivek"` | string | Auth/identity service |
| `planName` | `"Go5G Plus"` | string | Account API |
| `billAmount` | `"$94.12"` | string | Billing API — current cycle total |
| `previousBillAmount` | `"$82.00"` | string | Billing API — previous cycle total |
| `billDueDate` | `"May 22, 2026"` | string | Billing API |
| `deviceName` | `"iPhone 14 Pro"` | string | Device/Line API |
| `deviceStatus` | `"Active"` | string | Device/Line API |
| `memberSince` | `"March 2019"` | string | Account API — account creation date |
| `lines` | `2` | number | Account API — active line count |
| `currentServices` | `"2 Lines · Go5G Plus · Apple One"` | string | Composed from Account + Add-ons APIs |
| `benefitsClaimed` | `"$143.00"` | string | Benefits/Rewards API — YTD value redeemed |

---

## 2. Recommendation Cards (`src/data/mockData.js` → `mockRecommendations`)

Each card represents one next-best-action returned by the NBA ranking model.

### Common card fields

| Field | Type | Description | Production Source |
|---|---|---|---|
| `id` | string | Unique card identifier | NBA model response |
| `icon` / `iconBg` | string | Display emoji + background color | Static config per card type |
| `accentColor` / `ctaColor` / `ctaTextColor` | string | Brand color tokens | Static config |
| `title` | string | Card headline | Copy service / NBA model |
| `description` | string | Card body text | Copy service / NBA model |
| `cta` | string | Button label | Copy service |
| `why` | string | "Why am I seeing this?" explainability copy | NBA model — signal description |
| `dislikeReasons` | string[] | Thumbs-down reason options | Static config per card type |
| `detail` | object | Payload for the detail modal | See per-card detail schemas below |

### Card: `bill-change`

| Field | Mock Value | Production Source |
|---|---|---|
| Trigger condition | Current bill > previous bill | Billing API delta signal |
| `detail.rows` | 6 line items (prev bill, current, reason, charges, add-ons, due date) | Billing API |
| `detail.cta` | `"View full bill breakdown"` | Static |

### Card: `device-upgrade`

| Field | Mock Value | Production Source |
|---|---|---|
| Trigger condition | 28 months since last upgrade | Device API — `lastUpgradeDate` |
| `detail.rows[months since upgrade]` | `"28 months"` | Device API |
| `detail.rows[estimated trade-in]` | `"Up to $320"` | Trade-in valuation API |
| `detail.rows[new device credit]` | `"Up to $800 off"` | Promotions/Offers API |
| `detail.rows[eligibility]` | `"✅ Eligible now"` | Upgrade eligibility API |

### Card: `home-internet`

| Field | Mock Value | Production Source |
|---|---|---|
| Trigger condition | Address in 5G coverage footprint | Address eligibility API |
| `detail.rows[eligibility status]` | `"✅ Likely available"` | Coverage API |
| `detail.rows[estimated price]` | `"$50/mo (w/ autopay)"` | Pricing API |
| `detail.rows[bundle savings]` | `"Up to $30/mo"` | Promotions API |

### Card: `weekly-benefit`

| Field | Mock Value | Production Source |
|---|---|---|
| Trigger condition | Go5G Plus member with unclaimed weekly benefit | Benefits/Offers API |
| `detail.rows[offer]` | `"Free medium Dunkin' coffee"` | Offers API — current week |
| `detail.rows[value]` | `"$5.49"` | Offers API |
| `detail.rows[expiry]` | `"Sunday, May 18, 2026"` | Offers API — `expiresAt` |
| `detail.rows[claimed status]` | `"Not yet claimed"` | Benefits redemption API |

### Card: `notification-prefs`

| Field | Mock Value | Production Source |
|---|---|---|
| Trigger condition | One or more alert categories disabled | Notification preferences API |
| `detail.toggles` | 5 toggles (billing, upgrade, service, benefits, promo) | Notification preferences API |
| `defaultOn` per toggle | Hardcoded per type | Notification preferences API — customer's saved state |

---

## 3. Generic (Low-Personalization) Cards (`src/data/mockData.js` → `genericRecommendations`)

Shown when the NBA model has insufficient signal (propensity score below threshold).

| Card ID | Title | Trigger | Production Source |
|---|---|---|---|
| `explore-plans` | "Explore our latest plans" | Default fallback | Static |
| `autopay` | "Set up AutoPay and save" | No AutoPay on account | Account API — `autopayEnabled: false` |
| `referral` | "Refer a friend, earn rewards" | Default fallback | Static |

---

## 4. Upgrade Options (`src/components/UpgradePage.jsx` → `UPGRADE_OPTIONS`)

Three devices returned as eligible upgrade options, ranked by: margin → attach rate → segment fit.

| Field | Type | Production Source |
|---|---|---|
| `id` | string | Device catalog ID |
| `badge` / `badgeColor` / `badgeBg` | string | Ranking model — top-ranked = "Recommended", 2nd = "Best Value" |
| `name` / `storage` / `color` | string | Device catalog API |
| `retailPrice` | string | Pricing API |
| `monthlyPrice` | string | Pricing API — installment plan calc |
| `months` | number | Installment plan config (36 mo) |
| `tradeInCredit` | string | Trade-in valuation API — device condition estimate |
| `promoCredit` | string | Promotions API — active device promo |
| `netCost` / `netMonthly` | string | Computed: retail − trade-in − promo |
| `highlights` | string[] | Device catalog API — marketing highlights |
| `colors` | hex[] | Device catalog API — available colorways |
| `camera` / `battery` / `display` | string | Device catalog API — spec sheet |
| `storage_options` | string[] | Device catalog API |

### Mocked devices

| Device | Retail | Trade-in | Promo | Net |
|---|---|---|---|---|
| iPhone 16 Pro 256GB | $999.99 | $320.00 | $500.00 | $179.99 |
| Samsung Galaxy S25 Ultra 256GB | $1,299.99 | $320.00 | $800.00 | $179.99 |
| Google Pixel 9 Pro 256GB | $999.00 | $320.00 | $350.00 | $329.00 |

---

## 5. Bill Line Items (`src/components/DetailModal.jsx` → `BILL_SECTIONS`)

Used in the Bill detail modal. Represents itemized charges for the current billing cycle.

| Section | Items | Changed | Production Source |
|---|---|---|---|
| Plan Charges | Go5G Plus L1 ($40), L2 ($25), Apple One ($17) | No | Billing line-items API |
| Add-ons & One-time | International Day Pass 3× ($15) | Yes (+$15) | Billing line-items API |
| Taxes & Fees | USF ($2.10), state tax ($1.90) | No | Billing line-items API |
| Credits & Discounts | AutoPay discount (−$6.88, was −$10) | Yes (+$3.12) | Billing line-items API |

| Constant | Value | Source |
|---|---|---|
| `PREV_TOTAL` | `$76.00` | Previous cycle total from Billing API |
| `CURR_TOTAL` | `$94.12` | Current cycle total from Billing API |
| `DELTA_TOTAL` | `+$18.12` | Computed delta |

---

## 6. Home Internet — Address Autocomplete (`src/components/HomeInternetPage.jsx` → `MOCK_ADDRESSES`)

15 hardcoded US addresses used to simulate typeahead suggestions.

| Mock Address | Real Source |
|---|---|
| 15 static strings | Google Places API / HERE Geocoding API / internal address validation service |

Matching logic: case-insensitive `includes()` on all 15 strings, capped at 5 results.
Production: debounced API call after 1 character, returning ranked address candidates.

---

## 7. Coverage Map (`src/components/HomeInternetPage.jsx` → `COVERAGE_CITIES`)

20 hardcoded `{x, y, r}` SVG dot positions representing approximate city locations.

| Represented Cities | Real Source |
|---|---|
| Seattle, Portland, SF, LA, Phoenix, Las Vegas, Denver, Dallas, Houston, Minneapolis, Chicago, Indianapolis, Detroit, Atlanta, Miami, New York, Boston, Washington DC, Charlotte, Nashville | T-Mobile coverage API — polygon or tile-based coverage layer |

Production: replace SVG with a real mapping library (Mapbox GL or Google Maps) using T-Mobile's coverage tile endpoint.

---

## 8. Demo Controls (`src/components/DemoControls.jsx` → `CONTROLS`)

Four toggles for simulating edge-case states during demos. Not present in production.

| Key | Label | What it simulates |
|---|---|---|
| `loggedOut` | Logged out state | Unauthenticated user — shows sign-in screen |
| `offerExpired` | Offer expired state | Weekly benefit `expiresAt` in the past |
| `dataUnavailable` | Data unavailable state | API failure on last 2 recommendation cards |
| `lowPersonal` | Low personalization | NBA model score below threshold → generic cards |

---

## 9. Notification Preference Defaults (`src/components/DetailModal.jsx` → `detail.toggles`)

| Toggle ID | Label | Mock Default | Production Source |
|---|---|---|---|
| `billing` | Billing alerts | Off | Notification prefs API — `billing.enabled` |
| `upgrade` | Upgrade alerts | On | Notification prefs API — `upgrade.enabled` |
| `service` | Service alerts | On | Notification prefs API — `service.enabled` |
| `benefits` | Benefits alerts | On | Notification prefs API — `benefits.enabled` |
| `promo` | Promotional | Off | Notification prefs API — `promo.enabled` |
