import React, { useState } from 'react';
import AccountCard from './components/AccountCard';
import RecommendationCard from './components/RecommendationCard';
import DetailModal from './components/DetailModal';
import DemoControls from './components/DemoControls';
import PMNotes from './components/PMNotes';
import UpgradePage from './components/UpgradePage';
import HomeInternetPage from './components/HomeInternetPage';
import { mockRecommendations, genericRecommendations, mockAccount } from './data/mockData';

// ── Greeting helper ────────────────────────────────────────────────────────────
// Context-aware greeting based on current local time.
// In production: time would come from the device clock; name from account API.
function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatDate() {
  return new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

export default function App() {
  // ── Demo state ─────────────────────────────────────────────────────────────
  const [demoState, setDemoState] = useState({
    loggedOut:       false,
    offerExpired:    false,
    dataUnavailable: false,
    lowPersonal:     false,
  });
  const toggleDemo = (key, val) => setDemoState(prev => ({ ...prev, [key]: val }));

  // ── Selected card for detail modal ─────────────────────────────────────────
  const [selectedCard, setSelectedCard] = useState(null);

  // ── Page navigation ────────────────────────────────────────────────────────
  // Simple in-app routing using local state. No React Router needed for prototype.
  // In production: use React Router or Next.js routing.
  const [currentPage, setCurrentPage] = useState('home'); // 'home' | 'upgrade' | 'home-internet'

  // When a card CTA is clicked, open the detail modal.
  // The upgrade modal's "See upgrade options" CTA handles navigation to UpgradePage.
  const handleCardOpen = (rec) => {
    setSelectedCard(rec);
  };

  // ── Recommendation ranking ─────────────────────────────────────────────────
  // Mock: in production, the NBA API returns pre-ranked cards with propensity
  // scores. Here we use the mockRecommendations array order as a proxy for rank.
  // Low-personalization state swaps to generic cards.
  const recommendations = demoState.lowPersonal ? genericRecommendations : mockRecommendations;

  return (
    <div className="app-shell">

      {/* ── Upgrade Page ───────────────────────────────────────────────────── */}
      {currentPage === 'upgrade' && (
        <UpgradePage onBack={() => setCurrentPage('home')} />
      )}

      {/* ── Home Internet Page ─────────────────────────────────────────────── */}
      {currentPage === 'home-internet' && (
        <HomeInternetPage onBack={() => setCurrentPage('home')} />
      )}

      {/* ── Main App (hidden when on sub-page) ─────────────────────────────── */}
      {currentPage === 'home' && (
        <>
      {/* ── Status Bar ─────────────────────────────────────────────────────── */}
      <div className="status-bar">
        <span className="status-bar-brand">● T-Life NBA demo</span>
        <div className="status-bar-icons">
          <span>📶</span>
          <span>🔋</span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>
            {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>

      {/* ── Logged-out edge case ────────────────────────────────────────────── */}
      {demoState.loggedOut ? (
        <div className="page">
          <div style={{
            background: 'linear-gradient(145deg, var(--brand) 0%, #2d70f7 100%)',
            padding: '32px 20px 48px',
            color: 'white',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🔒</div>
            <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>Welcome back</div>
            <div style={{ fontSize: 14, opacity: .7 }}>Sign in to see your personalized dashboard</div>
          </div>
          <div style={{ padding: '24px 20px', textAlign: 'center' }}>
            <div style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 24 }}>
              Personalized recommendations, account insights, and member benefits require you to be signed in. Your data is safe and private.
            </div>
            <button className="btn btn-primary btn-sm" style={{ width: '100%', padding: '14px 24px', fontSize: 15 }}>
              Sign In
            </button>
            <button className="btn btn-ghost btn-sm" style={{ width: '100%', marginTop: 12, padding: '13px 24px', fontSize: 14 }}>
              Create Account
            </button>
          </div>
        </div>
      ) : (
        <div className="page">
          {/* ── Greeting ─────────────────────────────────────────────────── */}
          <div className="greeting-section">
<div className="greeting-name">{getGreeting()}, {mockAccount.name}</div>
            <div className="greeting-date">{formatDate()}</div>
          </div>

          {/* ── Account Card ──────────────────────────────────────────────── */}
          <AccountCard />

          {/* ── Low-personalization notice ────────────────────────────────── */}
          {demoState.lowPersonal && (
            <div style={{
              margin: '16px 16px 0',
              background: 'var(--warning-light)',
              border: '1px solid #fde68a',
              borderRadius: 'var(--radius-sm)',
              padding: '10px 14px',
              fontSize: 12,
              color: 'var(--warning)',
              fontWeight: 500,
            }}>
              💡 We don't have enough info to personalize your recommendations yet — showing popular actions instead.
            </div>
          )}

          {/* ── Recommendations ───────────────────────────────────────────── */}
          <div className="section-header">
            <div className="section-title">Recommended for you</div>
            <div className="section-count">{recommendations.length} actions</div>
          </div>

          <div className="rec-list">
            {recommendations.map((rec, i) => (
              <RecommendationCard
                key={rec.id}
                rec={rec}
                onOpen={handleCardOpen}
                animationDelay={i * 60}
                // Edge-case: data unavailable affects last 2 cards when toggled
                isDataUnavailable={demoState.dataUnavailable && i >= recommendations.length - 2}
                // Edge-case: offer expired affects the weekly benefit card
                isExpired={demoState.offerExpired && rec.id === 'weekly-benefit'}
              />
            ))}
          </div>

          {/* ── PM Notes ──────────────────────────────────────────────────── */}
          {/* Removed from page flow — now rendered as a floating button below */}

          <div style={{ height: 32 }} />
        </div>
      )}

      {/* ── Detail Modal ──────────────────────────────────────────────────── */}
      {selectedCard && (
        <DetailModal
          card={selectedCard}
          onClose={() => setSelectedCard(null)}
          isExpired={demoState.offerExpired}
          onNavigate={() => {
            const next = selectedCard?.id === 'device-upgrade' ? 'upgrade' : 'home-internet';
            setSelectedCard(null);
            setCurrentPage(next);
          }}
        />
      )}

      {/* ── Demo Controls ─────────────────────────────────────────────────── */}
      <DemoControls state={demoState} onChange={toggleDemo} />

      {/* ── PM Notes (floating) ───────────────────────────────────────────── */}
      <PMNotes />
        </>
      )}
    </div>
  );
}
