# API Contracts

Specifications for the backend APIs required to replace all mock data in this prototype.
Request/response shapes are indicative — finalize with the owning backend team.

---

## 1. Account API

### `GET /v1/customers/{customerId}/account`

Returns core account identity, plan, and device information.

**Response**
```json
{
  "customerId": "c_abc123",
  "name": "Vivek",
  "planName": "Go5G Plus",
  "planCode": "GO5G_PLUS",
  "lines": 2,
  "memberSince": "2019-03-14",
  "deviceName": "iPhone 14 Pro",
  "deviceId": "d_xyz789",
  "deviceStatus": "ACTIVE",
  "services": ["GO5G_PLUS", "APPLE_ONE"],
  "autopayEnabled": true
}
```

---

## 2. Billing API

### `GET /v1/customers/{customerId}/bills/current`

Returns current and previous cycle totals.

**Response**
```json
{
  "billId": "b_may2026",
  "cycleStart": "2026-04-22",
  "cycleEnd": "2026-05-21",
  "dueDate": "2026-05-22",
  "currentTotal": 94.12,
  "previousTotal": 82.00,
  "delta": 12.12,
  "currency": "USD"
}
```

### `GET /v1/customers/{customerId}/bills/{billId}/line-items`

Returns itemized charges for a billing cycle.

**Response**
```json
{
  "billId": "b_may2026",
  "sections": [
    {
      "sectionId": "plan_charges",
      "label": "Plan Charges",
      "prevTotal": 82.00,
      "currTotal": 82.00,
      "changed": false,
      "items": [
        {
          "label": "Go5G Plus — Line 1",
          "prevAmount": 40.00,
          "currAmount": 40.00,
          "changed": false
        }
      ]
    }
  ]
}
```

**Notes**
- `changed: true` at the section or item level drives the UI highlight treatment.
- The bill-change NBA card should only be surfaced when `abs(delta) > threshold` (suggest $5).

---

## 3. Device & Upgrade API

### `GET /v1/customers/{customerId}/upgrade-eligibility`

Returns upgrade eligibility and trade-in estimate for the customer's current device.

**Response**
```json
{
  "eligible": true,
  "deviceId": "d_xyz789",
  "deviceName": "iPhone 14 Pro",
  "lastUpgradeDate": "2024-01-10",
  "monthsSinceUpgrade": 28,
  "tradeInEstimateLow": 280.00,
  "tradeInEstimateHigh": 320.00,
  "tradeInCondition": "GOOD",
  "eligibilityReason": "STANDARD_UPGRADE_WINDOW"
}
```

### `GET /v1/customers/{customerId}/upgrade-options`

Returns eligible devices ranked by margin, attach rate, and segment fit.

**Query params:** `planCode`, `lineId`

**Response**
```json
{
  "tradeInCredit": 320.00,
  "options": [
    {
      "rank": 1,
      "rankLabel": "Recommended",
      "deviceId": "iphone-16-pro",
      "name": "iPhone 16 Pro",
      "storage": "256GB",
      "color": "Desert Titanium",
      "retailPrice": 999.99,
      "monthlyPrice": 27.78,
      "installmentMonths": 36,
      "promoCredit": 500.00,
      "netCost": 179.99,
      "netMonthly": 4.99,
      "highlights": ["A18 Pro chip", "ProMotion 120Hz", "5× optical zoom", "Action Button"],
      "availableColors": ["#c4a882", "#2d2d2d", "#f5f5f0", "#4a4a4a"],
      "availableStorage": ["128GB", "256GB", "512GB", "1TB"],
      "specs": {
        "camera": "48MP + 12MP + 12MP",
        "battery": "Up to 27 hrs",
        "display": "6.3\" Super Retina XDR"
      },
      "catalogImageUrl": "https://cdn.t-mobile.com/devices/iphone-16-pro.png"
    }
  ]
}
```

---

## 4. NBA Recommendations API

### `GET /v1/customers/{customerId}/recommendations`

Returns the ranked list of next-best-action cards for the customer's home screen.

**Query params:** `limit` (default 5), `surface` (`home_screen`)

**Response**
```json
{
  "customerId": "c_abc123",
  "surface": "home_screen",
  "generatedAt": "2026-05-15T11:30:00Z",
  "cards": [
    {
      "cardId": "bill-change",
      "cardType": "BILL_CHANGE",
      "propensityScore": 0.91,
      "rank": 1,
      "title": "Your bill changed this month",
      "description": "Your bill is $12 more than last month. Tap to see what changed.",
      "cta": "See what changed",
      "whyExplanation": "Your current bill is higher than your previous bill.",
      "payload": {
        "delta": 12.12,
        "billId": "b_may2026"
      }
    }
  ]
}
```

**Notes**
- Cards with `propensityScore < 0.65` should be excluded or replaced with generic fallbacks.
- The `cardType` enum drives which detail modal variant is rendered.
- Frequency-cap enforcement (max 3 unseen impressions per card type) should happen server-side.

---

## 5. NBA Feedback API

### `POST /v1/customers/{customerId}/nba-feedback`

Ingests thumbs-up / thumbs-down signals to retrain the ranking model.

**Request**
```json
{
  "cardId": "bill-change",
  "cardType": "BILL_CHANGE",
  "signal": "NEGATIVE",
  "reason": "I already know why my bill changed",
  "surface": "home_screen",
  "sessionId": "sess_abc",
  "timestamp": "2026-05-15T11:32:00Z"
}
```

**Response:** `204 No Content`

**Notes**
- `signal`: `POSITIVE` | `NEGATIVE`
- `reason` is only present when `signal = NEGATIVE`.
- Do not include PII in event payloads — use hashed customer IDs throughout.

---

## 6. Notification Preferences API

### `GET /v1/customers/{customerId}/notification-preferences`

**Response**
```json
{
  "customerId": "c_abc123",
  "preferences": {
    "billing":  { "enabled": false, "channels": ["push", "email"] },
    "upgrade":  { "enabled": true,  "channels": ["push"] },
    "service":  { "enabled": true,  "channels": ["push", "sms"] },
    "benefits": { "enabled": true,  "channels": ["push"] },
    "promo":    { "enabled": false,  "channels": [] }
  },
  "lastUpdated": "2026-03-01T08:00:00Z"
}
```

### `PATCH /v1/customers/{customerId}/notification-preferences`

**Request**
```json
{
  "preferences": {
    "billing": { "enabled": true }
  }
}
```

**Response:** Updated preferences object (same shape as GET response).

---

## 7. Home Internet Coverage API

### `GET /v1/coverage/home-internet`

Checks whether 5G Home Internet is available at a given address.

**Query params:** `address` (URL-encoded string) or `lat` + `lng`

**Response**
```json
{
  "address": "123 Main St, New York, NY 10001",
  "normalizedAddress": "123 Main Street, New York, NY 10001, USA",
  "lat": 40.7128,
  "lng": -74.0060,
  "available": true,
  "confidence": "HIGH",
  "estimatedSpeed": "72-245 Mbps",
  "monthlyPrice": 50.00,
  "autopayPrice": 50.00,
  "bundleDiscount": 30.00,
  "setupFee": 0.00,
  "contractRequired": false,
  "availabilityDate": null
}
```

### `GET /v1/coverage/home-internet/address-suggestions`

Typeahead autocomplete for address input.

**Query params:** `q` (partial address string), `limit` (default 5)

**Response**
```json
{
  "suggestions": [
    {
      "displayAddress": "123 Main St, New York, NY 10001",
      "placeId": "place_abc123",
      "lat": 40.7128,
      "lng": -74.0060
    }
  ]
}
```

**Notes**
- Should be called with a debounce of ~250ms after the first character.
- Back this with Google Places API, HERE, or an internal address normalization service.

---

## 8. Weekly Benefits / Offers API

### `GET /v1/offers/current`

Returns the active weekly benefit for the authenticated customer's plan.

**Response**
```json
{
  "offerId": "offer_dunkin_wk20_2026",
  "title": "Free medium Dunkin' coffee",
  "value": 5.49,
  "expiresAt": "2026-05-18T23:59:59Z",
  "claimedAt": null,
  "redemptionType": "BARCODE",
  "barcodeUrl": "https://cdn.t-mobile.com/offers/barcode_wk20.png",
  "partnerName": "Dunkin'",
  "partnerLogoUrl": "https://cdn.t-mobile.com/partners/dunkin-logo.png"
}
```

### `POST /v1/offers/{offerId}/claim`

Marks the benefit as claimed and returns the redemption barcode.

**Response:** Updated offer object with `claimedAt` populated.

---

## 9. Address Eligibility API (internal — used by NBA ranking)

### `GET /v1/customers/{customerId}/address-eligibility`

Used server-side by the NBA model to determine whether to surface the home-internet card.

**Response**
```json
{
  "customerId": "c_abc123",
  "addressOnFile": "456 Oak Ave, Los Angeles, CA 90012",
  "homeInternetEligible": true,
  "eligibilityConfidence": "HIGH"
}
```

---

## Authentication

All endpoints require a valid OAuth 2.0 bearer token obtained via the T-Mobile Identity Platform.

```
Authorization: Bearer <access_token>
```

- Tokens are scoped per customer (`customer:{customerId}:read`, `customer:{customerId}:write`).
- The NBA feedback endpoint additionally requires the `nba:write` scope.
- Access tokens expire after 15 minutes; refresh tokens after 90 days.

---

## Error Schema (all endpoints)

```json
{
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "Customer not found",
    "traceId": "trace_abc123",
    "retryable": false
  }
}
```

| HTTP Status | Code | When |
|---|---|---|
| 400 | `INVALID_REQUEST` | Malformed query params or body |
| 401 | `UNAUTHORIZED` | Missing or expired token |
| 403 | `FORBIDDEN` | Token lacks required scope |
| 404 | `RESOURCE_NOT_FOUND` | Customer/resource does not exist |
| 429 | `RATE_LIMITED` | Too many requests |
| 503 | `SERVICE_UNAVAILABLE` | Upstream dependency down — trigger graceful degradation |
