import React, { useState } from 'react';

// ── Detail Modal ───────────────────────────────────────────────────────────────
// Renders a bottom-sheet modal with content that varies by card type.
// In production: each CTA here would fire an analytics event and deep-link to
// the appropriate native screen (billing, upgrade flow, home internet funnel, etc.)

function HighlightValue({ value, highlight }) {
  if (highlight === 'success') return <span style={{ color: 'var(--success)', fontWeight: 700 }}>{value}</span>;
  if (highlight === 'warning') return <span style={{ color: 'var(--warning)', fontWeight: 700 }}>{value}</span>;
  return <span>{value}</span>;
}

// ── Itemized Bill Data ─────────────────────────────────────────────────────────
// Mocked bill line items with prev/current amounts.
// changed: true flags lines where the amount differs month-over-month.
// In production this comes from GET /v1/customers/{id}/bills/{billId}/lineItems
const BILL_SECTIONS = [
  {
    section: "Plan Charges",
    items: [
      { label: "Go5G Plus — Line 1",         prev: "$40.00", curr: "$40.00", changed: false },
      { label: "Go5G Plus — Line 2",         prev: "$25.00", curr: "$25.00", changed: false },
      { label: "Apple One bundle",            prev: "$17.00", curr: "$17.00", changed: false },
    ],
    prevTotal: "$82.00",
    currTotal: "$82.00",
    changed: false,
  },
  {
    section: "Add-ons & One-time Charges",
    items: [
      { label: "International Day Pass (3×)", prev: "$0.00",  curr: "$15.00", changed: true,  delta: "+$15.00" },
      { label: "HD streaming add-on",         prev: "$0.00",  curr: "$0.00",  changed: false },
    ],
    prevTotal: "$0.00",
    currTotal: "$15.00",
    changed: true,
    delta: "+$15.00",
  },
  {
    section: "Taxes & Fees",
    items: [
      { label: "Federal USF charge",          prev: "$2.10",  curr: "$2.10",  changed: false },
      { label: "State telecom tax",           prev: "$1.90",  curr: "$1.90",  changed: false },
      { label: "Municipal surcharge",         prev: "$0.00",  curr: "$0.00",  changed: false },
    ],
    prevTotal: "$4.00",
    currTotal: "$4.00",
    changed: false,
  },
  {
    section: "Credits & Discounts",
    items: [
      { label: "AutoPay discount",            prev: "-$10.00", curr: "-$6.88", changed: true, delta: "+$3.12" },
    ],
    prevTotal: "-$10.00",
    currTotal: "-$6.88",
    changed: true,
    delta: "+$3.12",
    note: "AutoPay discount is proportional to your total charges.",
  },
];

const PREV_TOTAL = "$76.00";
const CURR_TOTAL = "$94.12";
const DELTA_TOTAL = "+$18.12";

function BillDetail({ detail, onClose }) {
  const [showItemized, setShowItemized] = useState(false);

  return (
    <>
      <div className="modal-header">
        <div className="modal-title">Full Bill Breakdown</div>
        <div className="modal-subtitle">May 2026 · Due May 22, 2026</div>
      </div>
      <div className="modal-body">

        {/* ── Summary banner ───────────────────────────────────────────────── */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          background: '#fff7ed', border: '1px solid #fed7aa',
          borderRadius: 12, padding: '14px 16px', marginBottom: 20,
        }}>
          <div>
            <div style={{ fontSize: 11, color: '#92400e', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.4px', marginBottom: 4 }}>Previous bill</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: '#374151' }}>{PREV_TOTAL}</div>
          </div>
          <div style={{ fontSize: 22, color: '#d97706', fontWeight: 700 }}>→</div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 11, color: '#92400e', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.4px', marginBottom: 4 }}>This month</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: '#E20074' }}>{CURR_TOTAL}</div>
          </div>
          <div style={{
            background: '#fef3c7', border: '1px solid #fcd34d',
            borderRadius: 999, padding: '4px 10px',
            fontSize: 12, fontWeight: 700, color: '#92400e',
          }}>
            {DELTA_TOTAL}
          </div>
        </div>

        {/* ── What changed callout ──────────────────────────────────────────── */}
        <div style={{
          background: '#fce7f3', border: '1px solid #f9a8d4',
          borderRadius: 10, padding: '12px 14px', marginBottom: 20,
        }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#E20074', marginBottom: 6 }}>
            🔍 What changed this month
          </div>
          <div style={{ fontSize: 13, color: '#374151', lineHeight: 1.6 }}>
            • <strong>International Day Pass</strong> used 3 times · <span style={{ color: '#E20074', fontWeight: 700 }}>+$15.00</span><br />
            • <strong>AutoPay discount</strong> slightly reduced due to higher total · <span style={{ color: '#E20074', fontWeight: 700 }}>+$3.12</span>
          </div>
        </div>

        {/* ── Section toggle ────────────────────────────────────────────────── */}
        <button
          onClick={() => setShowItemized(s => !s)}
          style={{
            width: '100%', background: 'none', border: '1px solid var(--border)',
            borderRadius: 8, padding: '10px 14px', fontSize: 13, fontWeight: 600,
            color: 'var(--text-primary)', cursor: 'pointer', marginBottom: 16,
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          }}
        >
          <span>View itemized charges</span>
          <span style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{showItemized ? '▲ Hide' : '▼ Show'}</span>
        </button>

        {/* ── Itemized Bill ─────────────────────────────────────────────────── */}
        {showItemized && BILL_SECTIONS.map(sec => (
          <div key={sec.section} style={{ marginBottom: 18 }}>
            {/* Section header */}
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              background: sec.changed ? '#fce7f3' : 'var(--bg)',
              border: `1px solid ${sec.changed ? '#f9a8d4' : 'var(--border)'}`,
              borderRadius: '8px 8px 0 0',
              padding: '8px 12px',
            }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: sec.changed ? '#E20074' : 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '.4px' }}>
                {sec.section}
                {sec.changed && <span style={{ marginLeft: 6, fontSize: 10, background: '#E20074', color: 'white', borderRadius: 999, padding: '1px 7px' }}>CHANGED</span>}
              </span>
              <div style={{ display: 'flex', gap: 16, fontSize: 11, color: 'var(--text-tertiary)' }}>
                <span>Apr</span>
                <span style={{ fontWeight: 700, color: sec.changed ? '#E20074' : 'var(--text-primary)' }}>May</span>
              </div>
            </div>

            {/* Line items */}
            {sec.items.map(item => (
              <div key={item.label} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '10px 12px',
                background: item.changed ? '#fff5f9' : 'var(--surface)',
                borderLeft: `1px solid ${item.changed ? '#f9a8d4' : 'var(--border)'}`,
                borderRight: `1px solid ${item.changed ? '#f9a8d4' : 'var(--border)'}`,
                borderBottom: '1px solid var(--border)',
              }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, color: 'var(--text-primary)' }}>{item.label}</div>
                  {item.changed && (
                    <div style={{ fontSize: 11, color: '#E20074', marginTop: 2 }}>
                      ↑ Increased from {item.prev}
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: 'var(--text-tertiary)', textDecoration: item.changed ? 'line-through' : 'none', minWidth: 44, textAlign: 'right' }}>
                    {item.prev}
                  </span>
                  <span style={{ fontSize: 13, fontWeight: item.changed ? 700 : 500, color: item.changed ? '#E20074' : 'var(--text-primary)', minWidth: 44, textAlign: 'right' }}>
                    {item.curr}
                  </span>
                </div>
              </div>
            ))}

            {/* Section total */}
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '8px 12px',
              background: sec.changed ? '#fce7f3' : 'var(--surface-2)',
              border: `1px solid ${sec.changed ? '#f9a8d4' : 'var(--border)'}`,
              borderTop: 'none',
              borderRadius: '0 0 8px 8px',
            }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)' }}>Section total</span>
              <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: 'var(--text-tertiary)', textDecoration: sec.changed ? 'line-through' : 'none', minWidth: 44, textAlign: 'right' }}>
                  {sec.prevTotal}
                </span>
                <span style={{ fontSize: 13, fontWeight: 700, color: sec.changed ? '#E20074' : 'var(--text-primary)', minWidth: 44, textAlign: 'right' }}>
                  {sec.currTotal}
                  {sec.delta && <span style={{ fontSize: 10, marginLeft: 4, color: '#E20074' }}>({sec.delta})</span>}
                </span>
              </div>
            </div>
            {sec.note && (
              <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 4, paddingLeft: 4, fontStyle: 'italic' }}>
                * {sec.note}
              </div>
            )}
          </div>
        ))}

        {/* ── Grand total ───────────────────────────────────────────────────── */}
        {showItemized && (
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            background: '#1e1e2e', borderRadius: 10, padding: '14px 16px', marginBottom: 20,
          }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: 'white' }}>Total due May 22</span>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#E20074' }}>{CURR_TOTAL}</div>
              <div style={{ fontSize: 11, color: '#6b7280' }}>{DELTA_TOTAL} vs last month</div>
            </div>
          </div>
        )}

        <button className="btn btn-primary" style={{ background: '#E20074' }} onClick={onClose}>
          Pay bill now
        </button>
      </div>
    </>
  );
}

function UpgradeDetail({ detail, onNavigate }) {
  return (
    <>
      <div className="modal-header">
        <div className="modal-title">Device Upgrade</div>
        <div className="modal-subtitle">Your upgrade options and trade-in estimate</div>
      </div>
      <div className="modal-body">
        {detail.rows.map(r => (
          <div className="detail-row" key={r.label}>
            <span className="detail-row-label">{r.label}</span>
            <span className="detail-row-value"><HighlightValue value={r.value} highlight={r.highlight} /></span>
          </div>
        ))}
        <div style={{ marginTop: 22 }}>
          <button className="btn btn-primary" onClick={onNavigate}>{detail.cta}</button>
        </div>
      </div>
    </>
  );
}

function HomeInternetDetail({ detail, onNavigate }) {
  return (
    <>
      <div className="modal-header">
        <div className="modal-title">Home Internet</div>
        <div className="modal-subtitle">5G home internet at your address</div>
      </div>
      <div className="modal-body">
        {detail.rows.map(r => (
          <div className="detail-row" key={r.label}>
            <span className="detail-row-label">{r.label}</span>
            <span className="detail-row-value"><HighlightValue value={r.value} highlight={r.highlight} /></span>
          </div>
        ))}
        <div style={{ marginTop: 22 }}>
          <button className="btn btn-primary" onClick={onNavigate}>{detail.cta}</button>
        </div>
      </div>
    </>
  );
}

function BenefitDetail({ detail, isExpired, onClose }) {
  return (
    <>
      <div className="modal-header">
        <div className="modal-title">Weekly Member Benefit</div>
        <div className="modal-subtitle">Your perk this week</div>
      </div>
      <div className="modal-body">
        {/* Edge case: offer expired state */}
        {isExpired && (
          <div style={{
            background: 'var(--danger-light)', border: '1px solid #fecaca',
            borderRadius: 10, padding: '12px 14px', marginBottom: 16
          }}>
            <div style={{ fontWeight: 700, color: 'var(--danger)', fontSize: 14, marginBottom: 4 }}>
              ⏰ This offer has expired
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              Don't worry — a new benefit will be available next Tuesday. Check back then!
            </div>
          </div>
        )}
        {detail.rows.map(r => (
          <div className="detail-row" key={r.label}>
            <span className="detail-row-label">{r.label}</span>
            <span className="detail-row-value"><HighlightValue value={r.value} highlight={r.highlight} /></span>
          </div>
        ))}
        <div style={{ marginTop: 22 }}>
          <button className="btn btn-primary" disabled={isExpired} onClick={onClose}
            style={{ opacity: isExpired ? .5 : 1 }}>
            {isExpired ? 'Offer expired' : detail.cta}
          </button>
        </div>
      </div>
    </>
  );
}

function NotificationDetail({ detail, onClose }) {
  const [toggles, setToggles] = useState(
    Object.fromEntries(detail.toggles.map(t => [t.id, t.defaultOn]))
  );

  const flip = id => setToggles(prev => ({ ...prev, [id]: !prev[id] }));

  return (
    <>
      <div className="modal-header">
        <div className="modal-title">Notification Preferences</div>
        <div className="modal-subtitle">Control which alerts you receive</div>
      </div>
      <div className="modal-body">
        {detail.toggles.map(t => (
          <div className="toggle-row" key={t.id}>
            <div>
              <div className="toggle-row-label">{t.label}</div>
              <div className="toggle-row-desc">{t.desc}</div>
            </div>
            <label className="toggle-switch">
              <input type="checkbox" checked={toggles[t.id]} onChange={() => flip(t.id)} />
              <span className="toggle-track" />
            </label>
          </div>
        ))}
        <div style={{ marginTop: 22 }}>
          {/* In production: PATCH /v1/customers/{id}/notification-preferences */}
          <button className="btn btn-primary" onClick={onClose}>{detail.cta}</button>
        </div>
      </div>
    </>
  );
}

export default function DetailModal({ card, onClose, isExpired, onNavigate }) {
  if (!card || !card.detail) return null;
  const { detail } = card;

  const handleOverlayClick = e => { if (e.target === e.currentTarget) onClose(); };

  const renderContent = () => {
    switch (detail.type) {
      case 'bill':          return <BillDetail detail={detail} onClose={onClose} />;
      case 'upgrade':       return <UpgradeDetail detail={detail} onNavigate={onNavigate} />;
      case 'home-internet': return <HomeInternetDetail detail={detail} onNavigate={onNavigate} />;
      case 'benefit':       return <BenefitDetail detail={detail} isExpired={isExpired} onClose={onClose} />;
      case 'notifications': return <NotificationDetail detail={detail} onClose={onClose} />;
      default:              return null;
    }
  };

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-sheet" style={{ position: 'relative' }}>
        <div className="modal-handle" />
        <button className="modal-close" onClick={onClose}>✕</button>
        {renderContent()}
      </div>
    </div>
  );
}
