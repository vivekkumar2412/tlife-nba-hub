import React, { useState } from 'react';

// ── Recommendation Card ────────────────────────────────────────────────────────
// Each card represents one next-best-action surfaced by the ranking model.
// Feedback signals (thumbs up/down + reasons) would be logged to an event stream
// in production: track('nba_feedback', { card_id, signal, reason })
// This data feeds back into the personalization model to improve future rankings.

export default function RecommendationCard({ rec, onOpen, isDataUnavailable, isExpired, animationDelay = 0 }) {
  const [thumbState, setThumbState] = useState(null); // null | 'up' | 'down'
  const [showReasons, setShowReasons] = useState(false);
  const [selectedReason, setSelectedReason] = useState(null);

  const handleThumbUp = e => {
    e.stopPropagation();
    const next = thumbState === 'up' ? null : 'up';
    setThumbState(next);
    setShowReasons(false);
    // Production: track('nba_feedback', { card_id: rec.id, signal: 'positive' })
  };

  const handleThumbDown = e => {
    e.stopPropagation();
    const next = thumbState === 'down' ? null : 'down';
    setThumbState(next);
    setShowReasons(next === 'down');
    if (next !== 'down') setSelectedReason(null);
    // Production: track('nba_feedback', { card_id: rec.id, signal: 'negative' })
  };

  const handleReason = reason => {
    setSelectedReason(reason);
    // Production: track('nba_feedback_reason', { card_id: rec.id, reason })
  };

  // ── Edge case: data unavailable ─────────────────────────────────────────────
  if (isDataUnavailable) {
    return (
      <div className="rec-card" style={{ animationDelay: `${animationDelay}ms`, cursor: 'default' }}>
        <div style={{ height: 4, background: 'var(--border)' }} />
        <div className="rec-card-body">
          <div className="rec-card-top">
            <div className="rec-card-icon" style={{ background: 'var(--bg)', fontSize: 20 }}>⚠️</div>
            <div className="rec-card-content">
              <div className="rec-card-title" style={{ color: 'var(--text-secondary)' }}>{rec.title}</div>
              <div className="rec-card-desc">We're having trouble loading this recommendation. Please try again later.</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="rec-card"
      style={{ animationDelay: `${animationDelay}ms` }}
      onClick={() => onOpen(rec)}
    >
      {/* Accent bar uses card's brand color */}
      <div className="rec-card-accent" style={{ background: rec.accentColor }} />

      <div className="rec-card-body">
        <div className="rec-card-top">
          <div className="rec-card-icon" style={{ background: rec.iconBg }}>
            {rec.icon}
          </div>
          <div className="rec-card-content">
            {/* Show expired badge on benefit card when offer expired state is on */}
            {isExpired && rec.id === 'weekly-benefit' && (
              <div className="expired-badge">⏰ Expired</div>
            )}
            <div className="rec-card-title">{rec.title}</div>
            <div className="rec-card-desc">{rec.description}</div>
          </div>
        </div>
      </div>

      <div className="rec-card-footer">
        <div className="rec-card-why">💡 {rec.why}</div>
        <button
          className="rec-card-cta"
          style={{ background: rec.ctaColor, color: rec.ctaTextColor }}
          onClick={e => { e.stopPropagation(); onOpen(rec); }}
        >
          {rec.cta}
        </button>
      </div>

      {/* Feedback row */}
      <div className="feedback-row" onClick={e => e.stopPropagation()}>
        <span className="feedback-label">Helpful?</span>
        <button
          className={`feedback-btn ${thumbState === 'up' ? 'active-up' : ''}`}
          onClick={handleThumbUp}
          title="This is helpful"
        >👍</button>
        <button
          className={`feedback-btn ${thumbState === 'down' ? 'active-down' : ''}`}
          onClick={handleThumbDown}
          title="Not helpful"
        >👎</button>
        {thumbState === 'up' && (
          <span style={{ fontSize: 11, color: 'var(--success)', marginLeft: 4 }}>Thanks for the feedback!</span>
        )}
      </div>

      {/* Thumbs-down reason selector */}
      {showReasons && thumbState === 'down' && (
        <div className="dislike-reasons" onClick={e => e.stopPropagation()}>
          <div className="dislike-reasons-title">Why isn't this helpful?</div>
          {rec.dislikeReasons.map(r => (
            <label className="dislike-reason-option" key={r}>
              <input
                type="radio"
                name={`reason-${rec.id}`}
                checked={selectedReason === r}
                onChange={() => handleReason(r)}
              />
              {r}
            </label>
          ))}
          {selectedReason && (
            <div style={{ marginTop: 8, fontSize: 11, color: 'var(--text-secondary)' }}>
              ✓ Got it — we'll use this to improve your recommendations.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
