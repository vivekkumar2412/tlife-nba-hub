// ── MOCK DATA ─────────────────────────────────────────────────────────────────
// In production, this data would be assembled by a Personalization API that
// aggregates signals from:
//   - Account/Billing API (bill amount, due date, plan)
//   - Device/Upgrade API (device age, trade-in eligibility)
//   - Address eligibility API (home internet)
//   - Offer/Promotions engine (weekly benefits)
//   - Notification preferences service
//   - Ranking model (ML-based next-best-action scoring)

export const mockAccount = {
  name: "Vivek",
  planName: "Go5G Plus",
  billAmount: "$94.12",
  previousBillAmount: "$82.00",
  billDueDate: "May 22, 2026",
  deviceName: "iPhone 14 Pro",
  deviceStatus: "Active",
  memberSince: "March 2019",
  lines: 2,
  currentServices: "2 Lines · Go5G Plus · Apple One",
  benefitsClaimed: "$143.00",
};

// ── RECOMMENDATION CARDS ──────────────────────────────────────────────────────
// Ranking logic (mocked): In production, each card has a propensity score from
// the NBA model. Scores are computed using customer signals:
//   - Bill change magnitude → bill explanation score
//   - Device age in months → upgrade score
//   - Address eligibility flag → home internet score
//   - Offer redemption rate + day of week → benefit score
//   - Notification opt-in status → pref score
// Cards are sorted descending by score; top N (5) are surfaced.

export const mockRecommendations = [
  {
    id: "bill-change",
    icon: "📋",
    iconBg: "#fce7f3",
    accentColor: "#E20074",
    ctaColor: "#E20074",
    ctaTextColor: "#ffffff",
    title: "Your bill changed this month",
    description: "Your bill is $12 more than last month. Tap to see what changed.",
    cta: "See what changed",
    why: "Your current bill is higher than your previous bill.",
    dislikeReasons: [
      "I already know why my bill changed",
      "I don't want to see billing info here",
      "This feels irrelevant to me",
    ],
    detail: {
      type: "bill",
      rows: [
        { label: "Previous bill", value: "$82.00" },
        { label: "Current bill",  value: "$94.12", highlight: "warning" },
        { label: "Reason",        value: "One-time international day pass (3 days)" },
        { label: "Plan charges",  value: "$82.00" },
        { label: "Add-ons",       value: "$12.12" },
        { label: "Due date",      value: "May 22, 2026" },
      ],
      cta: "View full bill breakdown",
    },
  },
  {
    id: "device-upgrade",
    icon: "📱",
    iconBg: "#fce7f3",
    accentColor: "#E20074",
    ctaColor: "#E20074",
    ctaTextColor: "#ffffff",
    title: "You're eligible for a device upgrade",
    description: "It's been 28 months since your last upgrade. See your options.",
    cta: "Explore upgrades",
    why: "Based on your device age and account standing.",
    dislikeReasons: [
      "I'm happy with my current device",
      "I'm not interested in upgrading right now",
      "I've already started an upgrade elsewhere",
    ],
    detail: {
      type: "upgrade",
      rows: [
        { label: "Current device",      value: "iPhone 14 Pro" },
        { label: "Months since upgrade", value: "28 months" },
        { label: "Estimated trade-in",  value: "Up to $320", highlight: "success" },
        { label: "New device credit",   value: "Up to $800 off" },
        { label: "Upgrade eligibility", value: "✅ Eligible now" },
      ],
      cta: "See upgrade options",
    },
  },
  {
    id: "home-internet",
    icon: "🏠",
    iconBg: "#fce7f3",
    accentColor: "#E20074",
    ctaColor: "#E20074",
    ctaTextColor: "#ffffff",
    title: "Home Internet may be available at your address",
    description: "Get fast 5G home internet and save up to $30/mo bundling with your plan.",
    cta: "Check availability",
    why: "Your address appears eligible based on our 5G coverage map.",
    dislikeReasons: [
      "I already have home internet",
      "I'm not interested in this offer",
      "My address is not eligible (incorrect data)",
    ],
    detail: {
      type: "home-internet",
      rows: [
        { label: "Eligibility status", value: "✅ Likely available" },
        { label: "Estimated price",    value: "$50/mo (w/ autopay)" },
        { label: "Bundle savings",     value: "Up to $30/mo", highlight: "success" },
        { label: "Setup fee",          value: "$0 — free setup" },
        { label: "Contract required",  value: "No contract" },
      ],
      cta: "Check availability",
    },
  },
  {
    id: "weekly-benefit",
    icon: "🎁",
    iconBg: "#fce7f3",
    accentColor: "#E20074",
    ctaColor: "#E20074",
    ctaTextColor: "#ffffff",
    title: "This week's member benefit is ready",
    description: "Claim your free Dunkin' coffee — offer expires Sunday.",
    cta: "Claim benefit",
    why: "You're a Go5G Plus member. This week's benefit is a free Dunkin' coffee.",
    dislikeReasons: [
      "I don't use Dunkin'",
      "I already claimed this",
      "I don't want to see weekly offers",
    ],
    detail: {
      type: "benefit",
      rows: [
        { label: "This week's offer", value: "Free medium Dunkin' coffee" },
        { label: "Offer value",       value: "$5.49", highlight: "success" },
        { label: "Expires",           value: "Sunday, May 18, 2026" },
        { label: "How to redeem",     value: "Show barcode at Dunkin' checkout" },
        { label: "Claimed status",    value: "Not yet claimed" },
      ],
      cta: "Claim benefit",
    },
  },
  {
    id: "notification-prefs",
    icon: "🔔",
    iconBg: "#fce7f3",
    accentColor: "#E20074",
    ctaColor: "#E20074",
    ctaTextColor: "#ffffff",
    title: "Customize your alerts",
    description: "You have alerts turned off for billing. You may miss important notices.",
    cta: "Manage alerts",
    why: "Billing alerts are currently disabled on your account.",
    dislikeReasons: [
      "I intentionally turned off billing alerts",
      "I manage notifications elsewhere",
      "This isn't helpful to me",
    ],
    detail: {
      type: "notifications",
      toggles: [
        { id: "billing",  label: "Billing alerts",  desc: "Bill due, payment confirmed",  defaultOn: false },
        { id: "upgrade",  label: "Upgrade alerts",  desc: "Device eligibility updates",   defaultOn: true  },
        { id: "service",  label: "Service alerts",  desc: "Outages, maintenance windows", defaultOn: true  },
        { id: "benefits", label: "Benefits alerts", desc: "New weekly offers",             defaultOn: true  },
        { id: "promo",    label: "Promotional",     desc: "Offers and discounts",          defaultOn: false },
      ],
      cta: "Save preferences",
    },
  },
];

// Low-personalization fallback cards shown when the NBA model has insufficient data
export const genericRecommendations = [
  {
    id: "explore-plans",
    icon: "📶",
    iconBg: "#fce7f3",
    accentColor: "#E20074",
    ctaColor: "#E20074",
    ctaTextColor: "#ffffff",
    title: "Explore our latest plans",
    description: "See which plan fits your lifestyle and budget.",
    cta: "Compare plans",
    why: "Recommended for all customers.",
    dislikeReasons: ["I'm happy with my current plan", "Not interested"],
    detail: null,
  },
  {
    id: "autopay",
    icon: "💳",
    iconBg: "#fce7f3",
    accentColor: "#E20074",
    ctaColor: "#E20074",
    ctaTextColor: "#ffffff",
    title: "Set up AutoPay and save",
    description: "Save $10/mo per line when you enable AutoPay.",
    cta: "Enable AutoPay",
    why: "A popular way to lower your monthly bill.",
    dislikeReasons: ["I already have AutoPay", "Not interested"],
    detail: null,
  },
  {
    id: "referral",
    icon: "🤝",
    iconBg: "#fce7f3",
    accentColor: "#E20074",
    ctaColor: "#E20074",
    ctaTextColor: "#ffffff",
    title: "Refer a friend, earn rewards",
    description: "You and a friend both get bill credits when they switch.",
    cta: "Get referral link",
    why: "Our referral program is open to all members.",
    dislikeReasons: ["Not interested", "I don't have anyone to refer"],
    detail: null,
  },
];
