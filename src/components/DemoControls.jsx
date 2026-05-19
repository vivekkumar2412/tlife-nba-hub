import React, { useState } from 'react';

// ── Demo Controls ──────────────────────────────────────────────────────────────
// Simulates edge-case states for interview/demo purposes.
// In production these would be driven by real API responses or feature flags.

const CONTROLS = [
  { key: 'loggedOut',       label: 'Logged out state'       },
  { key: 'offerExpired',    label: 'Offer expired state'    },
  { key: 'dataUnavailable', label: 'Data unavailable state' },
  { key: 'lowPersonal',     label: 'Low personalization'    },
];

export default function DemoControls({ state, onChange }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {open && (
        <div className="demo-controls-panel">
          <div className="demo-controls-title">⚙ Demo controls</div>
          {CONTROLS.map(c => (
            <div className="demo-control-item" key={c.key}>
              <span className="demo-control-label">{c.label}</span>
              <label className="demo-control-toggle">
                <input
                  type="checkbox"
                  checked={!!state[c.key]}
                  onChange={() => onChange(c.key, !state[c.key])}
                />
                <span className="demo-control-track" />
              </label>
            </div>
          ))}
        </div>
      )}
      <button className="demo-controls-toggle" style={{ bottom: 68 }} onClick={() => setOpen(o => !o)}>
        {open ? '✕ Close' : '⚙ Demo'}
      </button>
    </>
  );
}
