import React, { useState } from 'react';

// ── Mock Upgrade Data ──────────────────────────────────────────────────────────
// In production: GET /v1/customers/{id}/upgrade-options
// Returns eligible devices ranked by: margin, attach rate, customer segment fit
const UPGRADE_OPTIONS = [
  {
    id: 'iphone-16-pro',
    badge: 'Recommended',
    badgeColor: '#E20074',
    badgeBg: '#fce7f3',
    emoji: '📱',
    name: 'iPhone 16 Pro',
    storage: '256GB',
    color: 'Desert Titanium',
    retailPrice: '$999.99',
    monthlyPrice: '$27.78/mo',
    months: 36,
    tradeInCredit: '$320.00',
    promoCredit: '$500.00',
    netCost: '$179.99',
    netMonthly: '$4.99/mo',
    highlights: ['A18 Pro chip', 'ProMotion 120Hz', '5× optical zoom', 'Action Button'],
    colors: ['#c4a882', '#2d2d2d', '#f5f5f0', '#4a4a4a'],
    camera: '48MP + 12MP + 12MP',
    battery: 'Up to 27 hrs',
    display: '6.3" Super Retina XDR',
    storage_options: ['128GB', '256GB', '512GB', '1TB'],
  },
  {
    id: 'samsung-s25-ultra',
    badge: 'Best Value',
    badgeColor: '#059669',
    badgeBg: '#ecfdf5',
    emoji: '🤖',
    name: 'Samsung Galaxy S25 Ultra',
    storage: '256GB',
    color: 'Titanium Black',
    retailPrice: '$1,299.99',
    monthlyPrice: '$36.11/mo',
    months: 36,
    tradeInCredit: '$320.00',
    promoCredit: '$800.00',
    netCost: '$179.99',
    netMonthly: '$4.99/mo',
    highlights: ['Snapdragon 8 Elite', 'Built-in S Pen', '200MP camera', 'Galaxy AI'],
    colors: ['#1a1a1a', '#e8e0d0', '#6b5b95', '#2e8b57'],
    camera: '200MP + 50MP + 10MP + 12MP',
    battery: 'Up to 27 hrs',
    display: '6.9" Dynamic AMOLED 2X',
    storage_options: ['256GB', '512GB', '1TB'],
  },
  {
    id: 'pixel-9-pro',
    badge: null,
    badgeColor: null,
    badgeBg: null,
    emoji: '🔵',
    name: 'Google Pixel 9 Pro',
    storage: '256GB',
    color: 'Obsidian',
    retailPrice: '$999.00',
    monthlyPrice: '$27.75/mo',
    months: 36,
    tradeInCredit: '$320.00',
    promoCredit: '$350.00',
    netCost: '$329.00',
    netMonthly: '$9.14/mo',
    highlights: ['Tensor G4 chip', 'Google AI features', '50MP camera', '7 yrs updates'],
    colors: ['#1a1a1a', '#f0ebe3', '#b8c4cc', '#8fbc8f'],
    camera: '50MP + 48MP + 48MP',
    battery: 'Up to 24 hrs',
    display: '6.3" LTPO OLED',
    storage_options: ['128GB', '256GB', '512GB'],
  },
];

// Comparison table row definitions
const COMPARE_ROWS = [
  { label: 'Display',        key: 'display'   },
  { label: 'Camera',         key: 'camera'    },
  { label: 'Battery',        key: 'battery'   },
  { label: 'Retail price',   key: 'retailPrice' },
  { label: 'Trade-in credit',key: 'tradeInCredit' },
  { label: 'Promo credit',   key: 'promoCredit' },
  { label: 'Net cost',       key: 'netCost',  highlight: true },
  { label: 'Monthly (36mo)', key: 'netMonthly', highlight: true },
];

// ── Device Card ────────────────────────────────────────────────────────────────
function DeviceCard({ device, rank, onSelect, selected }) {
  const isRecommended = rank === 0;
  const isBestValue   = rank === 1;

  return (
    <div
      onClick={() => onSelect(device.id)}
      style={{
        background: 'white',
        borderRadius: 16,
        border: `2px solid ${selected === device.id ? '#E20074' : isRecommended ? '#E20074' : isBestValue ? '#059669' : '#e5e7eb'}`,
        marginBottom: 14,
        overflow: 'hidden',
        cursor: 'pointer',
        boxShadow: selected === device.id ? '0 4px 20px rgba(226,0,116,.15)' : '0 2px 8px rgba(0,0,0,.06)',
        transition: 'all .2s ease',
        position: 'relative',
      }}
    >
      {/* Badge */}
      {device.badge && (
        <div style={{
          position: 'absolute', top: 14, right: 14,
          background: device.badgeBg, color: device.badgeColor,
          fontSize: 11, fontWeight: 700, padding: '4px 10px',
          borderRadius: 999, letterSpacing: '.3px',
          border: `1px solid ${device.badgeColor}33`,
        }}>
          {rank === 0 ? '⭐ ' : '✅ '}{device.badge}
        </div>
      )}

      {/* Top section */}
      <div style={{
        background: isRecommended ? '#fff5f9' : isBestValue ? '#f0fdf4' : '#f9fafb',
        padding: '20px 18px 16px',
        borderBottom: '1px solid #e5e7eb',
      }}>
        <div style={{ fontSize: 36, marginBottom: 8 }}>{device.emoji}</div>
        <div style={{ fontSize: 17, fontWeight: 800, letterSpacing: '-.4px', marginBottom: 2 }}>{device.name}</div>
        <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 12 }}>{device.storage} · {device.color}</div>

        {/* Color swatches */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
          {device.colors.map((c, i) => (
            <div key={i} style={{
              width: 18, height: 18, borderRadius: '50%',
              background: c, border: '2px solid white',
              boxShadow: '0 0 0 1px #d1d5db',
            }} />
          ))}
        </div>

        {/* Highlights */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {device.highlights.map(h => (
            <span key={h} style={{
              fontSize: 11, fontWeight: 500, padding: '3px 9px',
              background: 'white', borderRadius: 999,
              border: '1px solid #e5e7eb', color: '#374151',
            }}>{h}</span>
          ))}
        </div>
      </div>

      {/* Pricing section */}
      <div style={{ padding: '14px 18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontSize: 11, color: '#9ca3af', marginBottom: 2 }}>After trade-in & credits</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#E20074', letterSpacing: '-1px' }}>
              {device.netMonthly}
            </div>
            <div style={{ fontSize: 11, color: '#6b7280' }}>for {device.months} months · then $0</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 11, color: '#9ca3af', marginBottom: 2 }}>Net device cost</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#111827' }}>{device.netCost}</div>
            <div style={{ fontSize: 11, color: '#9ca3af', textDecoration: 'line-through' }}>{device.retailPrice}</div>
          </div>
        </div>

        {/* Credit breakdown */}
        <div style={{
          background: '#f9fafb', borderRadius: 8, padding: '10px 12px', marginTop: 12,
          display: 'flex', gap: 12,
        }}>
          <div style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ fontSize: 10, color: '#9ca3af', marginBottom: 2 }}>Trade-in</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#059669' }}>{device.tradeInCredit}</div>
          </div>
          <div style={{ width: 1, background: '#e5e7eb' }} />
          <div style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ fontSize: 10, color: '#9ca3af', marginBottom: 2 }}>Promo credit</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#059669' }}>{device.promoCredit}</div>
          </div>
          <div style={{ width: 1, background: '#e5e7eb' }} />
          <div style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ fontSize: 10, color: '#9ca3af', marginBottom: 2 }}>Retail</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#6b7280' }}>{device.retailPrice}</div>
          </div>
        </div>

        {/* CTA */}
        <button style={{
          width: '100%', marginTop: 12,
          background: selected === device.id ? '#E20074' : isRecommended ? '#E20074' : isBestValue ? '#059669' : '#111827',
          color: 'white', border: 'none', borderRadius: 999,
          padding: '12px 0', fontSize: 13, fontWeight: 700,
          cursor: 'pointer', transition: 'opacity .15s',
          fontFamily: 'var(--font)',
        }}>
          {selected === device.id ? '✓ Selected — Continue' : 'Select this device'}
        </button>
      </div>
    </div>
  );
}

// ── Comparison Table ───────────────────────────────────────────────────────────
function CompareTable() {
  return (
    <div style={{ marginTop: 8, marginBottom: 32 }}>
      <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 14, letterSpacing: '-.3px' }}>
        Side-by-side comparison
      </div>
      <div style={{ overflowX: 'auto', borderRadius: 12, border: '1px solid #e5e7eb' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 360 }}>
          <thead>
            <tr style={{ background: '#1e1e2e' }}>
              <th style={{ padding: '10px 12px', fontSize: 11, color: '#6b7280', textAlign: 'left', fontWeight: 600, width: '30%' }}>Spec</th>
              {UPGRADE_OPTIONS.map((d, i) => (
                <th key={d.id} style={{
                  padding: '10px 8px', fontSize: 11, fontWeight: 700, textAlign: 'center',
                  color: i === 0 ? '#E20074' : i === 1 ? '#34d399' : '#9ca3af',
                }}>
                  {d.name.split(' ').slice(-2).join(' ')}
                  {d.badge && <div style={{ fontSize: 9, fontWeight: 600, opacity: .8 }}>{d.badge}</div>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COMPARE_ROWS.map((row, ri) => (
              <tr key={row.key} style={{ background: ri % 2 === 0 ? 'white' : '#f9fafb' }}>
                <td style={{ padding: '10px 12px', fontSize: 12, color: '#6b7280', fontWeight: 500, borderBottom: '1px solid #f3f4f6' }}>
                  {row.label}
                </td>
                {UPGRADE_OPTIONS.map((d, di) => (
                  <td key={d.id} style={{
                    padding: '10px 8px', fontSize: 12, textAlign: 'center',
                    borderBottom: '1px solid #f3f4f6',
                    fontWeight: row.highlight ? 700 : 400,
                    color: row.highlight ? (di === 0 ? '#E20074' : di === 1 ? '#059669' : '#111827') : '#374151',
                  }}>
                    {d[row.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 8, fontStyle: 'italic' }}>
        * Pricing reflects Go5G Plus plan discounts. Trade-in value for iPhone 14 Pro in good condition.
      </div>
    </div>
  );
}

// ── Upgrade Page ───────────────────────────────────────────────────────────────
export default function UpgradePage({ onBack }) {
  const [selected, setSelected] = useState(null);

  return (
    <div style={{ minHeight: '100dvh', background: 'var(--bg)' }}>
      {/* Header */}
      <div style={{
        background: 'white', borderBottom: '1px solid var(--border)',
        padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12,
        position: 'sticky', top: 0, zIndex: 50,
      }}>
        <button
          onClick={onBack}
          style={{
            background: 'var(--bg)', border: '1px solid var(--border)',
            borderRadius: 999, width: 34, height: 34, fontSize: 16,
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          ←
        </button>
        <div>
          <div style={{ fontSize: 16, fontWeight: 700, letterSpacing: '-.3px' }}>Upgrade Options</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Trade-in: iPhone 14 Pro · Est. $320</div>
        </div>
      </div>

      <div style={{ padding: '16px 16px 0' }}>

        {/* Eligibility banner */}
        <div style={{
          background: '#fce7f3', border: '1px solid #f9a8d4',
          borderRadius: 12, padding: '12px 14px', marginBottom: 20,
          display: 'flex', alignItems: 'center', gap: 10,
        }}>
          <span style={{ fontSize: 22 }}>🎉</span>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#E20074' }}>You're eligible to upgrade!</div>
            <div style={{ fontSize: 12, color: '#6b7280' }}>28 months since last upgrade · Go5G Plus credits applied</div>
          </div>
        </div>

        {/* Section label */}
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 12, letterSpacing: '.3px', textTransform: 'uppercase' }}>
          Choose your new device
        </div>

        {/* Device cards */}
        {UPGRADE_OPTIONS.map((device, i) => (
          <DeviceCard
            key={device.id}
            device={device}
            rank={i}
            selected={selected}
            onSelect={setSelected}
          />
        ))}

        {/* Comparison table */}
        <CompareTable />

        {/* Sticky bottom CTA */}
        {selected && (
          <div style={{
            position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)',
            width: '100%', maxWidth: 'var(--max-w)',
            background: 'white', borderTop: '1px solid var(--border)',
            padding: '14px 16px', zIndex: 100,
          }}>
            <button style={{
              width: '100%', background: '#E20074', color: 'white',
              border: 'none', borderRadius: 999, padding: '14px 0',
              fontSize: 15, fontWeight: 700, cursor: 'pointer',
              fontFamily: 'var(--font)',
            }}>
              Continue with {UPGRADE_OPTIONS.find(d => d.id === selected)?.name} →
            </button>
          </div>
        )}

        <div style={{ height: selected ? 90 : 32 }} />
      </div>
    </div>
  );
}
