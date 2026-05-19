import React, { useState } from 'react';

// ── PM Notes ───────────────────────────────────────────────────────────────────
// Rendered as a floating fixed panel above the Demo controls button.
// Intended for the interview reviewer, not an end customer.

const NOTES = {
  demonstrates: [
    "Personalized homepage with context-aware greeting",
    "Next-best-action card ranking (mocked propensity scores)",
    "Customer feedback loop (thumbs up/down with reason capture)",
    "Detail views with relevant account data per action",
    "Edge-case state handling (logged out, expired, data error, low personalization)",
    "Notification preference management with toggles",
  ],
  mocked: [
    "All account data (plan, bill, device) — static JSON",
    "Recommendation propensity scores — hardcoded sort order",
    "Address eligibility for home internet — assumed eligible",
    "Trade-in value estimate — placeholder figure",
    "Weekly benefit offer — hardcoded to Dunkin' coffee",
  ],
  apis: [
    "GET /v1/customers/{id}/account — plan, bill, device, member since",
    "GET /v1/customers/{id}/recommendations — ranked NBA list with scores",
    "GET /v1/customers/{id}/upgrade-eligibility — device age, trade-in",
    "GET /v1/addresses/{id}/internet-eligibility — coverage check",
    "GET /v1/offers/current — weekly benefit from promotions engine",
    "GET/PATCH /v1/customers/{id}/notification-preferences",
    "POST /v1/customers/{id}/nba-feedback — feedback signal ingestion",
  ],
  metrics: [
    "NBA card CTR (click-through rate per card type)",
    "Thumbs-up / thumbs-down ratio per card",
    "Dislike reason distribution (feeds model retraining)",
    "Detail view → CTA conversion rate",
    "Benefit claim rate (% who claim after seeing card)",
    "Upgrade funnel entry rate",
    "Notification opt-in rate change after seeing card",
    "Session depth vs. control (personalized vs. generic homepage)",
  ],
  guardrails: [
    "A/B test vs. control (generic homepage) for 30 days before full rollout",
    "Model confidence threshold: surface personalized cards only above 0.65 score",
    "Frequency cap: don't show same card more than 3x without dismissal",
    "Opt-out mechanism: customers can hide any card category permanently",
    "Privacy: no PII in event tracking payloads; use hashed customer IDs",
    "Explainability: 'Why am I seeing this?' copy reviewed by legal & policy",
    "Graceful degradation: always fall back to generic cards on API failure",
  ],
};

const SECTIONS = [
  { key: 'demonstrates', title: 'What this demonstrates' },
  { key: 'mocked',       title: 'What is mocked' },
  { key: 'apis',         title: 'Production APIs needed' },
  { key: 'metrics',      title: 'Metrics to track' },
  { key: 'guardrails',   title: 'Rollout guardrails' },
];

export default function PMNotes() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {open && (
        <div style={{
          position: 'fixed',
          bottom: 70,
          right: 16,
          background: '#1e1e2e',
          color: 'white',
          borderRadius: 14,
          padding: 16,
          width: 280,
          maxHeight: '60vh',
          overflowY: 'auto',
          zIndex: 150,
          boxShadow: '0 10px 30px rgba(0,0,0,.25)',
          animation: 'fadeIn .18s ease',
        }}>
          <div style={{
            fontSize: 10, fontWeight: 700, letterSpacing: 1,
            textTransform: 'uppercase', color: '#6b7280',
            fontFamily: 'var(--font-mono)', marginBottom: 12,
          }}>
            📝 PM Notes
          </div>

          {SECTIONS.map(s => (
            <div key={s.key} style={{ marginBottom: 14 }}>
              <div style={{
                fontSize: 10, fontWeight: 700, color: '#7c3aed',
                textTransform: 'uppercase', letterSpacing: '.6px',
                fontFamily: 'var(--font-mono)', marginBottom: 6,
              }}>
                {s.title}
              </div>
              <ul style={{ paddingLeft: 14 }}>
                {NOTES[s.key].map((item, i) => (
                  <li key={i} style={{
                    fontSize: 11, color: '#9ca3af',
                    lineHeight: 1.7, fontFamily: 'var(--font-mono)',
                  }}>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {/* Floating toggle button — same style as Demo controls, positioned above it */}
      <button
        className="demo-controls-toggle"
        style={{ bottom: 24 }}
        onClick={() => setOpen(o => !o)}
      >
        {open ? '✕ Notes' : '📝 Notes'}
      </button>
    </>
  );
}
