import React, { useState } from 'react';

const MOCK_ADDRESSES = [
  '123 Main St, New York, NY 10001',
  '456 Oak Ave, Los Angeles, CA 90012',
  '789 Pine Rd, Chicago, IL 60601',
  '321 Elm St, Houston, TX 77002',
  '654 Maple Dr, Phoenix, AZ 85001',
  '987 Cedar Ln, Philadelphia, PA 19103',
  '147 Birch Blvd, San Antonio, TX 78201',
  '258 Walnut Way, San Diego, CA 92101',
  '369 Spruce St, Dallas, TX 75201',
  '741 Ash Ave, San Jose, CA 95110',
  '852 Willow Ct, Austin, TX 78701',
  '963 Poplar Pl, Jacksonville, FL 32099',
  '159 Magnolia Rd, Columbus, OH 43004',
  '357 Sycamore St, Charlotte, NC 28201',
  '753 Hickory Dr, Indianapolis, IN 46201',
];

// Approximate city positions for viewBox="0 0 400 250"
const COVERAGE_CITIES = [
  { x: 46,  y: 41,  r: 14 }, // Seattle
  { x: 43,  y: 58,  r: 10 }, // Portland
  { x: 45,  y: 119, r: 16 }, // San Francisco
  { x: 69,  y: 148, r: 18 }, // Los Angeles
  { x: 105, y: 154, r: 13 }, // Phoenix
  { x: 87,  y: 131, r: 10 }, // Las Vegas
  { x: 146, y: 104, r: 13 }, // Denver
  { x: 192, y: 158, r: 14 }, // Dallas
  { x: 200, y: 182, r: 13 }, // Houston
  { x: 213, y: 62,  r: 12 }, // Minneapolis
  { x: 245, y: 86,  r: 18 }, // Chicago
  { x: 255, y: 103, r: 11 }, // Indianapolis
  { x: 271, y: 83,  r: 13 }, // Detroit
  { x: 264, y: 151, r: 13 }, // Atlanta
  { x: 288, y: 214, r: 10 }, // Miami
  { x: 324, y: 96,  r: 20 }, // New York
  { x: 340, y: 82,  r: 12 }, // Boston
  { x: 306, y: 110, r: 13 }, // Washington DC
  { x: 284, y: 139, r: 11 }, // Charlotte
  { x: 250, y: 131, r: 11 }, // Nashville
];

// Simplified continental US outline path for the viewBox above
const US_PATH = [
  'M 32,32',
  'L 28,45 L 35,58 L 45,90 L 42,108 L 60,138 L 72,158',
  'L 105,158 L 145,158 L 165,175 L 195,215',
  'L 220,205 L 248,205 L 275,195',
  'L 282,205 L 286,222 L 298,212 L 300,195',
  'L 305,182 L 308,170 L 318,148 L 314,138 L 316,128 L 322,120 L 342,112 L 362,88',
  'L 345,80 L 310,78 L 290,72 L 270,68 L 252,62 L 215,55 L 168,38 L 125,35 L 90,35 L 65,32 Z',
].join(' ');

const NEXT_STEPS = [
  { icon: '📦', title: 'Order online', desc: 'Choose your plan and schedule delivery of the gateway device.' },
  { icon: '🔧', title: 'Self-setup in minutes', desc: 'Plug in the T-Mobile Home Internet gateway — no technician needed.' },
  { icon: '💳', title: 'Bundle & save', desc: 'Add to your Go5G Plus plan and save up to $30/mo automatically.' },
];

export default function HomeInternetPage({ onBack }) {
  const [address, setAddress]       = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [focused, setFocused]       = useState(false);
  const [showPopup, setShowPopup]   = useState(false);

  const handleInput = (val) => {
    setAddress(val);
    if (val.length >= 1) {
      setSuggestions(
        MOCK_ADDRESSES.filter(a => a.toLowerCase().includes(val.toLowerCase())).slice(0, 5)
      );
    } else {
      setSuggestions([]);
    }
  };

  const handleSelect = (addr) => {
    setAddress(addr);
    setSuggestions([]);
  };

  const isReady = address.trim().length > 0;

  return (
    <div style={{ minHeight: '100dvh', background: 'var(--bg)' }}>

      {/* Header */}
      <div style={{
        background: 'white', borderBottom: '1px solid var(--border)',
        padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12,
        position: 'sticky', top: 0, zIndex: 50,
      }}>
        <button onClick={onBack} style={{
          background: 'var(--bg)', border: '1px solid var(--border)',
          borderRadius: 999, width: 34, height: 34, fontSize: 16,
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>←</button>
        <div>
          <div style={{ fontSize: 16, fontWeight: 700, letterSpacing: '-.3px' }}>5G Home Internet</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Check coverage at your address</div>
        </div>
      </div>

      <div style={{ padding: '16px 16px 40px' }}>

        {/* Coverage Map */}
        <div style={{
          borderRadius: 16, overflow: 'hidden', marginBottom: 20,
          border: '1px solid #1e293b', background: '#0f172a',
        }}>
          <div style={{
            fontSize: 10, fontWeight: 700, letterSpacing: '.8px', textTransform: 'uppercase',
            color: '#475569', padding: '12px 14px 4px', fontFamily: 'var(--font-mono)',
          }}>
            5G Coverage Map — Continental US
          </div>

          <svg viewBox="0 0 400 250" style={{ width: '100%', display: 'block' }}>
            <defs>
              <radialGradient id="coverageGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#E20074" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#E20074" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* US land mass */}
            <path d={US_PATH} fill="#1e293b" stroke="#334155" strokeWidth="1.5" />

            {/* Coverage blobs per city */}
            {COVERAGE_CITIES.map((c, i) => (
              <g key={i}>
                <circle cx={c.x} cy={c.y} r={c.r * 2.8} fill="#E20074" fillOpacity="0.07" />
                <circle cx={c.x} cy={c.y} r={c.r * 1.6} fill="#E20074" fillOpacity="0.14" />
                <circle cx={c.x} cy={c.y} r={c.r * 0.55} fill="#E20074" fillOpacity="0.9" />
              </g>
            ))}
          </svg>

          {/* Legend */}
          <div style={{ padding: '8px 14px 14px', display: 'flex', gap: 16, alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#E20074' }} />
              <span style={{ fontSize: 10, color: '#64748b', fontFamily: 'var(--font-mono)' }}>5G Home Internet available</span>
            </div>
            <span style={{ fontSize: 10, color: '#334155', fontFamily: 'var(--font-mono)' }}>900+ cities</span>
          </div>
        </div>

        {/* Address check card */}
        <div style={{
          background: 'white', borderRadius: 16, border: '1px solid var(--border)', padding: '18px 16px',
        }}>
          <div style={{ fontSize: 16, fontWeight: 700, letterSpacing: '-.3px', marginBottom: 4 }}>
            Check your address
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16, lineHeight: 1.5 }}>
            Enter your home address to see if 5G Home Internet is available where you live.
          </div>

          {/* Input */}
          <div style={{ position: 'relative', marginBottom: 14 }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              border: `1.5px solid ${focused ? '#E20074' : 'var(--border)'}`,
              borderRadius: 10, background: 'var(--bg)', padding: '10px 14px',
              transition: 'border-color .15s',
            }}>
              <span style={{ fontSize: 15, flexShrink: 0 }}>📍</span>
              <input
                value={address}
                onChange={e => handleInput(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setTimeout(() => setFocused(false), 150)}
                placeholder="Start typing your address..."
                style={{
                  flex: 1, border: 'none', outline: 'none', background: 'transparent',
                  fontSize: 14, color: 'var(--text-primary)', fontFamily: 'var(--font)',
                }}
              />
              {address && (
                <button
                  onClick={() => { setAddress(''); setSuggestions([]); }}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: 'var(--text-tertiary)', fontSize: 14, padding: 0, lineHeight: 1,
                  }}
                >✕</button>
              )}
            </div>

            {/* Suggestions dropdown */}
            {suggestions.length > 0 && (
              <div style={{
                position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 4,
                background: 'white', borderRadius: 10, border: '1px solid var(--border)',
                boxShadow: '0 8px 24px rgba(0,0,0,.10)', zIndex: 10, overflow: 'hidden',
              }}>
                {suggestions.map((s, i) => (
                  <button
                    key={i}
                    onMouseDown={() => handleSelect(s)}
                    style={{
                      width: '100%', background: 'none', border: 'none',
                      borderBottom: i < suggestions.length - 1 ? '1px solid var(--border)' : 'none',
                      padding: '11px 14px', textAlign: 'left', cursor: 'pointer',
                      fontSize: 13, color: 'var(--text-primary)', fontFamily: 'var(--font)',
                      display: 'flex', alignItems: 'center', gap: 8,
                    }}
                  >
                    <span style={{ color: '#9ca3af', fontSize: 12, flexShrink: 0 }}>📍</span>
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* CTA */}
          <button
            disabled={!isReady}
            onClick={() => isReady && setShowPopup(true)}
            style={{
              width: '100%',
              background: isReady ? '#E20074' : '#e5e7eb',
              color: isReady ? 'white' : '#9ca3af',
              border: 'none', borderRadius: 999, padding: '13px 0',
              fontSize: 14, fontWeight: 700, cursor: isReady ? 'pointer' : 'not-allowed',
              transition: 'background .2s, color .2s', fontFamily: 'var(--font)',
            }}
          >
            Check Availability
          </button>
        </div>
      </div>

      {/* Availability popup */}
      {showPopup && (
        <div
          onClick={e => { if (e.target === e.currentTarget) setShowPopup(false); }}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)',
            zIndex: 200, display: 'flex', alignItems: 'flex-end',
            animation: 'fadeOverlay .2s ease',
          }}
        >
          <div style={{
            background: 'white', borderRadius: '20px 20px 0 0',
            padding: '8px 20px 36px', width: '100%',
            animation: 'sheetUp .25s cubic-bezier(.32,1,.6,1)',
          }}>
            <div style={{ width: 40, height: 4, background: '#e5e7eb', borderRadius: 999, margin: '12px auto 20px' }} />

            <div style={{ textAlign: 'center', marginBottom: 22 }}>
              <div style={{ fontSize: 42, marginBottom: 10 }}>🎉</div>
              <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: '-.4px', color: '#111827', marginBottom: 8 }}>
                Home Internet is Available!
              </div>
              <div style={{
                fontSize: 12, color: '#6b7280', background: '#f9fafb',
                borderRadius: 8, padding: '8px 12px', fontFamily: 'var(--font-mono)',
                lineHeight: 1.4,
              }}>
                {address}
              </div>
            </div>

            <div style={{ marginBottom: 22 }}>
              <div style={{
                fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.5px',
                color: 'var(--text-tertiary)', marginBottom: 14,
              }}>
                Next steps
              </div>
              {NEXT_STEPS.map(({ icon, title, desc }) => (
                <div key={title} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 14 }}>
                  <div style={{
                    width: 38, height: 38, borderRadius: 10, background: '#fce7f3',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 18, flexShrink: 0,
                  }}>{icon}</div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#111827', marginBottom: 2 }}>{title}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{desc}</div>
                  </div>
                </div>
              ))}
            </div>

            <button style={{
              width: '100%', background: '#E20074', color: 'white', border: 'none',
              borderRadius: 999, padding: '14px 0', fontSize: 15, fontWeight: 700,
              cursor: 'pointer', fontFamily: 'var(--font)',
            }}>
              Get Started →
            </button>
            <button
              onClick={() => setShowPopup(false)}
              style={{
                width: '100%', background: 'none', border: 'none',
                color: 'var(--text-secondary)', marginTop: 12,
                fontSize: 14, cursor: 'pointer', fontFamily: 'var(--font)', padding: '8px 0',
              }}
            >
              Maybe later
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
