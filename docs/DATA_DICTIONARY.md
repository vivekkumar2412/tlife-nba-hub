# Data Dictionary — T-Life NBA Hub

Defines the key data entities used in this prototype, the fields each exposes to the UI,
and the production source for each. All values are currently mocked.

---

## Customer

The authenticated subscriber. All personalisation is scoped to this entity.

| Field | Example | Production source |
|---|---|---|
| `customerId` | `c_abc123` | Identity / Auth service |
| `name` | `Vivek` | Identity service |
| `planName` | `Go5G Plus` | Account API |
| `planCode` | `GO5G_PLUS` | Account API |
| `billAmount` | `$94.12` | Billing API — current cycle total |
| `previousBillAmount` | `$82.00` | Billing API — prior cycle total |
| `billDueDate` | `May 22, 2026` | Billing API |
| `deviceName` | `iPhone 14 Pro` | Device / Line API |
| `deviceStatus` | `Active` | Device / Line API |
| `memberSince` | `March 2019` | Account API |
| `lines` | `2` | Account API |
| `currentServices` | `2 Lines · Go5G Plus · Apple One` | Account API + Add-ons API |
| `benefitsClaimed` | `$143.00` | Benefits / Rewards API — YTD |

---

## Recommendation Card

Each card is one NBA output. The ranking model produces a list of these sorted by score.

| Field | Example | Production source |
|---|---|---|
| `cardId` | `device-upgrade` | NBA model |
| `cardType` | `DEVICE_UPGRADE` | NBA model — drives modal variant |
| `score` | `0.87` | NBA model — propensity score |
| `title` | `You're eligible for a device upgrade` | Copy service |
| `description` | `It's been 28 months since your last upgrade` | Copy service + account signal |
| `cta` | `Explore upgrades` | Copy service |
| `why` | `Based on your device age and account standing` | NBA model — explainability |
| `dislikeReasons` | `["I'm happy with my current device", …]` | Static config per card type |

**Ranking rule:** Cards with `score < 0.65` are suppressed. Cards are displayed in descending score order.

---

## Bill

The billing entity drives the bill-change card and its detail modal.

| Field | Example | Production source |
|---|---|---|
| `billId` | `b_may2026` | Billing API |
| `currentTotal` | `$94.12` | Billing API |
| `previousTotal` | `$82.00` | Billing API |
| `delta` | `+$12.12` | Computed |
| `dueDate` | `May 22, 2026` | Billing API |
| `lineItems` | Array of sections with prev/curr amounts | Billing line-items API |
| `changed` | `true` on sections/items where amount differs | Computed from line-items |

---

## Upgrade Option

One eligible device returned by the upgrade-options API. Up to 3 are shown, ranked by margin and attach rate.

| Field | Example | Production source |
|---|---|---|
| `deviceId` | `iphone-16-pro` | Device catalog API |
| `name` | `iPhone 16 Pro` | Device catalog API |
| `retailPrice` | `$999.99` | Pricing API |
| `tradeInCredit` | `$320.00` | Trade-in valuation API |
| `promoCredit` | `$500.00` | Promotions / Offers API |
| `netCost` | `$179.99` | Computed: retail − trade-in − promo |
| `netMonthly` | `$4.99/mo` | Computed over `installmentMonths` |
| `installmentMonths` | `36` | Plan config |
| `rankLabel` | `Recommended` | Rank 1 = Recommended, Rank 2 = Best Value |
| `highlights` | `["A18 Pro chip", …]` | Device catalog API |
| `specs` | `{camera, battery, display}` | Device catalog API |

---

## Coverage Check

Returned when a customer submits an address on the Home Internet page.

| Field | Example | Production source |
|---|---|---|
| `available` | `true` | Coverage API |
| `confidence` | `HIGH` | Coverage API |
| `estimatedSpeed` | `72–245 Mbps` | Coverage API |
| `monthlyPrice` | `$50.00` | Pricing API |
| `bundleDiscount` | `$30.00` | Promotions API |
| `setupFee` | `$0.00` | Pricing API |
| `contractRequired` | `false` | Plan config |

---

## Weekly Offer

The active benefit for the customer's plan tier.

| Field | Example | Production source |
|---|---|---|
| `offerId` | `offer_dunkin_wk20_2026` | Offers API |
| `title` | `Free medium Dunkin' coffee` | Offers API |
| `value` | `$5.49` | Offers API |
| `expiresAt` | `2026-05-18T23:59:59Z` | Offers API |
| `claimedAt` | `null` | Offers / Redemption API |
| `redemptionType` | `BARCODE` | Offers API |

**Edge case:** `expiresAt < now` → card shows expired badge, CTA is disabled.

---

## Notification Preferences

Per-category alert settings for the customer.

| Category | Default in prototype | Production source |
|---|---|---|
| `billing` | Off | Notification prefs API |
| `upgrade` | On | Notification prefs API |
| `service` | On | Notification prefs API |
| `benefits` | On | Notification prefs API |
| `promo` | Off | Notification prefs API |

The bill-change card is triggered when `billing` preference is Off — the system surfaces
the card as a fallback because the customer has opted out of proactive billing alerts.
