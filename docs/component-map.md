# Component Map — T-Life NBA Hub

A reference guide to every component in the prototype: what it does, what state it owns,
what props it receives, where its data comes from, and whether it is prototype-only or
production-ready in its current form.

---

## 1. High-Level Overview

| Component | File | Type | Role | Prototype-only? |
|---|---|---|---|---|
| `App` | `src/App.jsx` | Root / Router | Owns all shared state; controls page routing and modal visibility | No |
| `AccountCard` | `src/components/AccountCard.jsx` | Display card | Renders the "Account Snapshot" — plan, bill, device, stat grid | No |
| `RecommendationCard` | `src/components/RecommendationCard.jsx` | Interactive card | One NBA action card — title, CTA, thumbs feedback, reason picker | No |
| `DetailModal` | `src/components/DetailModal.jsx` | Modal dispatcher | Bottom-sheet that renders one of 5 detail variants based on card type | No |
| `BillDetail` | inside `DetailModal.jsx` | Modal variant | Itemized bill breakdown with toggle and section-level change highlights | No |
| `UpgradeDetail` | inside `DetailModal.jsx` | Modal variant | Upgrade eligibility summary — rows + "See upgrade options" CTA | No |
| `HomeInternetDetail` | inside `DetailModal.jsx` | Modal variant | Home internet eligibility rows + "Check Availability" CTA | No |
| `BenefitDetail` | inside `DetailModal.jsx` | Modal variant | Weekly benefit claim — handles expired-offer edge case | No |
| `NotificationDetail` | inside `DetailModal.jsx` | Modal variant | Notification preference toggles | No |
| `HighlightValue` | inside `DetailModal.jsx` | Utility | Applies success/warning colour to a value string | No |
| `UpgradePage` | `src/components/UpgradePage.jsx` | Full page | 3-device upgrade flow — cards, comparison table, sticky CTA | No |
| `DeviceCard` | inside `UpgradePage.jsx` | Interactive card | Single device option — pricing, badge, swatches, highlights, select button | No |
| `CompareTable` | inside `UpgradePage.jsx` | Display table | Side-by-side 8-row spec and pricing comparison across all 3 devices | No |
| `HomeInternetPage` | `src/components/HomeInternetPage.jsx` | Full page | Coverage map + address autocomplete + availability popup | No |
| `DemoControls` | `src/components/DemoControls.jsx` | Dev utility | Floating panel with 4 edge-case toggle switches | **Yes** |
| `PMNotes` | `src/components/PMNotes.jsx` | Dev utility | Floating documentation panel for prototype reviewers | **Yes** |

---

## 2. Detailed Component Reference

### `App` — `src/App.jsx`

The root component and the only place shared state lives. Acts as the page router and
the bridge between sibling components that need to communicate.

| Attribute | Detail |
|---|---|
| **Role** | Root orchestrator — owns routing, modal state, and demo state |
| **State owned** | `currentPage` (`'home'` \| `'upgrade'` \| `'home-internet'`), `selectedCard` (null \| rec object), `demoState` (`loggedOut`, `offerExpired`, `dataUnavailable`, `lowPersonal`) |
| **Props received** | None — it is the root |
| **Data source** | Imports `mockRecommendations`, `genericRecommendations`, `mockAccount` from `mockData.js` |
| **Key logic** | `handleCardOpen(rec)` — opens the detail modal for any tapped card; `onNavigate` callback in `DetailModal` — inspects `selectedCard.id` to route to `'upgrade'` or `'home-internet'`; `recommendations` — swaps to `genericRecommendations` when `demoState.lowPersonal` is true |
| **Children rendered** | `AccountCard`, `RecommendationCard` (×N), `DetailModal`, `UpgradePage`, `HomeInternetPage`, `DemoControls`, `PMNotes` |
| **Prototype-only?** | No — pattern is correct; swap `useState` router for React Router and mock data imports for API calls |

---

### `AccountCard` — `src/components/AccountCard.jsx`

| Attribute | Detail |
|---|---|
| **Role** | Displays the "Account Snapshot" at the top of the home screen |
| **State owned** | None |
| **Props received** | None — reads `mockAccount` directly via import |
| **Data source** | `mockAccount` from `src/data/mockData.js` |
| **Fields displayed** | Plan name (badge), bill amount, bill due date, device name, device status, member since, active lines, current services, benefits claimed |
| **Prototype-only?** | No — replace the direct `mockAccount` import with a prop or context value fed from the Account API |

---

### `RecommendationCard` — `src/components/RecommendationCard.jsx`

| Attribute | Detail |
|---|---|
| **Role** | Renders one ranked NBA action card with feedback controls |
| **State owned** | `thumbState` (`null` \| `'up'` \| `'down'`), `showReasons` (bool), `selectedReason` (string \| null) |
| **Props received** | `rec` (card object), `onOpen` (callback), `isDataUnavailable` (bool), `isExpired` (bool), `animationDelay` (number) |
| **Data source** | All display values come via the `rec` prop — sourced from `mockRecommendations` in `App.jsx` |
| **Edge cases handled** | `isDataUnavailable` — replaces card with a ⚠️ error state; `isExpired` — shows "⏰ Expired" badge on the weekly benefit card |
| **Event tracking** | Three `track()` calls are stubbed as comments — positive feedback, negative feedback, reason selection |
| **Prototype-only?** | No — the UX pattern is production-ready; uncomment and implement the `track()` calls |

---

### `DetailModal` — `src/components/DetailModal.jsx`

The modal shell and dispatcher. Renders a bottom-sheet overlay and selects the correct
content variant based on `detail.type` on the card object.

| Attribute | Detail |
|---|---|
| **Role** | Bottom-sheet modal container — dispatches to one of 5 content variants |
| **State owned** | None — all state is in the variant sub-components |
| **Props received** | `card` (rec object), `onClose` (callback), `isExpired` (bool), `onNavigate` (callback) |
| **Dispatch logic** | `switch(detail.type)` → `'bill'`, `'upgrade'`, `'home-internet'`, `'benefit'`, `'notifications'` |
| **Prototype-only?** | No — `cardType` from the NBA API replaces the hardcoded `detail.type`; `onNavigate` wires to real deep-links |

#### Sub-components inside `DetailModal.jsx`

| Sub-component | `detail.type` | State owned | Key behaviour |
|---|---|---|---|
| `BillDetail` | `'bill'` | `showItemized` (bool) | Renders summary banner, "what changed" callout, and optional itemized section toggled by a button; reads from `BILL_SECTIONS` constant |
| `UpgradeDetail` | `'upgrade'` | None | Renders eligibility rows; "See upgrade options" button calls `onNavigate` → routes to `UpgradePage` |
| `HomeInternetDetail` | `'home-internet'` | None | Renders eligibility rows; "Check Availability" button calls `onNavigate` → routes to `HomeInternetPage` |
| `BenefitDetail` | `'benefit'` | None | Renders offer rows; shows expired banner and disables CTA when `isExpired` is true |
| `NotificationDetail` | `'notifications'` | `toggles` (object keyed by toggle ID) | Renders interactive toggle switches; state is local only — no persistence or API call on save |
| `HighlightValue` | (utility) | None | Returns a `<span>` coloured green (`success`) or amber (`warning`) based on the `highlight` prop |

---

### `UpgradePage` — `src/components/UpgradePage.jsx`

| Attribute | Detail |
|---|---|
| **Role** | Full-page device upgrade flow — device selection, comparison, and confirmation |
| **State owned** | `selected` (device ID string \| null) |
| **Props received** | `onBack` (callback → sets `currentPage` to `'home'` in `App`) |
| **Data source** | `UPGRADE_OPTIONS` (3 device objects) and `COMPARE_ROWS` (8 spec rows) — both hardcoded within the file |
| **Children rendered** | `DeviceCard` (×3), `CompareTable` (×1), sticky bottom CTA (conditional on `selected`) |
| **Prototype-only?** | No — replace `UPGRADE_OPTIONS` with the response from `GET /v1/customers/{id}/upgrade-options` |

#### `DeviceCard` (internal to `UpgradePage.jsx`)

| Attribute | Detail |
|---|---|
| **Role** | Renders one selectable device option with pricing, badge, colour swatches, and highlights |
| **State owned** | None — selection state lives in `UpgradePage` |
| **Props received** | `device` (object), `rank` (number), `onSelect` (callback), `selected` (string \| null) |
| **Key behaviour** | Border and CTA button colour change when `selected === device.id`; rank 0 = magenta theme, rank 1 = green theme, rank 2 = dark theme |

#### `CompareTable` (internal to `UpgradePage.jsx`)

| Attribute | Detail |
|---|---|
| **Role** | Renders an 8-row side-by-side spec and pricing comparison for all 3 devices |
| **State owned** | None |
| **Props received** | None — reads `UPGRADE_OPTIONS` and `COMPARE_ROWS` directly from file scope |
| **Key behaviour** | `highlight: true` rows (Net cost, Monthly) render in colour-coded bold per device rank |

---

### `HomeInternetPage` — `src/components/HomeInternetPage.jsx`

| Attribute | Detail |
|---|---|
| **Role** | Full-page home internet flow — SVG coverage map, address autocomplete, availability popup |
| **State owned** | `address` (string), `suggestions` (string[]), `focused` (bool), `showPopup` (bool) |
| **Props received** | `onBack` (callback → sets `currentPage` to `'home'` in `App`) |
| **Data source** | `MOCK_ADDRESSES` (15 strings), `COVERAGE_CITIES` (20 SVG dot coords), `NEXT_STEPS` (3 objects) — all hardcoded in file |
| **Autocomplete logic** | `handleInput` — case-insensitive `includes()` filter on `MOCK_ADDRESSES`, capped at 5 results, triggers after first character |
| **CTA gating** | "Check Availability" button disabled and grey when `address.trim().length === 0`; magenta and active otherwise |
| **Popup** | Bottom-sheet confirming availability at the entered address with 3 next-step items; dismissable via overlay click or "Maybe later" |
| **Prototype-only?** | Partially — the page structure and UX are correct; replace `MOCK_ADDRESSES` with a debounced address suggestion API, replace SVG dots with a real mapping library (Mapbox / Google Maps) and T-Mobile's coverage tile API |

---

### `DemoControls` — `src/components/DemoControls.jsx`

| Attribute | Detail |
|---|---|
| **Role** | Floating dev panel that simulates 4 edge-case states for demo and review purposes |
| **State owned** | `open` (bool — panel visibility) |
| **Props received** | `state` (demoState object from `App`), `onChange` (callback → `toggleDemo` in `App`) |
| **Position** | `position: fixed`, `bottom: 68px`, `right: 16px` |
| **Toggles** | `loggedOut`, `offerExpired`, `dataUnavailable`, `lowPersonal` |
| **Prototype-only?** | **Yes** — remove entirely from production builds; gate with `import.meta.env.DEV` at minimum |

---

### `PMNotes` — `src/components/PMNotes.jsx`

| Attribute | Detail |
|---|---|
| **Role** | Floating documentation panel for prototype reviewers — not customer-facing |
| **State owned** | `open` (bool — panel visibility) |
| **Props received** | None |
| **Position** | Button at `position: fixed`, `bottom: 24px`, `right: 16px`; panel at `bottom: 70px` |
| **Sections** | What this demonstrates, What is mocked, Production APIs needed, Metrics to track, Rollout guardrails |
| **Prototype-only?** | **Yes** — remove entirely from production builds |

---

## 3. Component Hierarchy

```
App
├── UpgradePage                   (rendered when currentPage === 'upgrade')
│   ├── DeviceCard × 3
│   └── CompareTable
├── HomeInternetPage              (rendered when currentPage === 'home-internet')
└── [home screen]                 (rendered when currentPage === 'home')
    ├── StatusBar                 (inline JSX in App — not a separate component)
    ├── AccountCard
    ├── RecommendationCard × N
    ├── DetailModal               (rendered when selectedCard !== null)
    │   ├── BillDetail            (detail.type === 'bill')
    │   │   └── HighlightValue
    │   ├── UpgradeDetail         (detail.type === 'upgrade')
    │   │   └── HighlightValue
    │   ├── HomeInternetDetail    (detail.type === 'home-internet')
    │   │   └── HighlightValue
    │   ├── BenefitDetail         (detail.type === 'benefit')
    │   │   └── HighlightValue
    │   └── NotificationDetail    (detail.type === 'notifications')
    ├── DemoControls              ← prototype-only
    └── PMNotes                   ← prototype-only
```

---

## 4. State and Data Flow

```
mockData.js
    │
    ├─► App (currentPage, selectedCard, demoState)
    │       │
    │       ├─► AccountCard          ← reads mockAccount directly
    │       │
    │       ├─► RecommendationCard   ← rec prop, onOpen callback
    │       │       └── thumbState, showReasons, selectedReason (local)
    │       │
    │       ├─► DetailModal          ← card prop, onClose, onNavigate, isExpired
    │       │       └── variant sub-components (local state only)
    │       │
    │       ├─► UpgradePage          ← onBack prop
    │       │       └── selected (local)
    │       │
    │       ├─► HomeInternetPage     ← onBack prop
    │       │       └── address, suggestions, focused, showPopup (local)
    │       │
    │       ├─► DemoControls         ← state, onChange props
    │       │
    │       └─► PMNotes              ← no props
    │
    └─► UpgradePage (UPGRADE_OPTIONS — local to file)
    └─► DetailModal (BILL_SECTIONS — local to file)
    └─► HomeInternetPage (MOCK_ADDRESSES, COVERAGE_CITIES — local to file)
```

---

## 5. Prototype-Only vs Production-Ready Classification

| Component | Classification | What changes in production |
|---|---|---|
| `App` | Production-ready pattern | Replace `useState` router with React Router; replace mock data imports with API hooks |
| `AccountCard` | Production-ready pattern | Receive account data via prop or context from Account API instead of direct import |
| `RecommendationCard` | Production-ready pattern | Implement the 3 stubbed `track()` calls; add `card_impression` event on mount |
| `DetailModal` | Production-ready pattern | `cardType` from NBA API replaces `detail.type`; CTA callbacks deep-link to native screens |
| `BillDetail` | Production-ready pattern | Replace `BILL_SECTIONS` constant with Billing line-items API response |
| `UpgradeDetail` | Production-ready pattern | Replace hardcoded rows with upgrade eligibility API payload |
| `HomeInternetDetail` | Production-ready pattern | Replace hardcoded rows with coverage eligibility API payload |
| `BenefitDetail` | Production-ready pattern | Replace hardcoded rows with Offers API response; `expiresAt` drives expired state |
| `NotificationDetail` | Needs work | Wire the "Save preferences" button to `PATCH /v1/customers/{id}/notification-preferences` |
| `UpgradePage` | Production-ready pattern | Replace `UPGRADE_OPTIONS` with `GET /v1/customers/{id}/upgrade-options` response |
| `DeviceCard` | Production-ready pattern | No structural changes needed; device data shape maps 1:1 to catalog API |
| `CompareTable` | Production-ready pattern | No structural changes needed; reads from the same `UPGRADE_OPTIONS` data |
| `HomeInternetPage` | Partially prototype | Replace `MOCK_ADDRESSES` with address suggestion API; replace SVG map with Mapbox + coverage tiles |
| `DemoControls` | **Prototype-only** | Remove entirely; edge cases driven by real API states and feature flags |
| `PMNotes` | **Prototype-only** | Remove entirely |
