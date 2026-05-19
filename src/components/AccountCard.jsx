import React from 'react';
import { mockAccount } from '../data/mockData';

export default function AccountCard() {
  const acct = mockAccount;
  return (
    <div className="account-card">
      <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.6px', color: 'var(--text-tertiary)', marginBottom: 10 }}>Account Snapshot</div>
      <div className="account-card-header">
        <div>
          <span className="plan-badge">{acct.planName}</span>
          <div className="bill-amount" style={{ marginTop: 10 }}>{acct.billAmount}</div>
          <div className="bill-label">Due {acct.billDueDate}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginBottom: 4 }}>Device</div>
          <div style={{ fontSize: 13, fontWeight: 600 }}>{acct.deviceName}</div>
          <span className="chip chip-success" style={{ marginTop: 4 }}>
            ● {acct.deviceStatus}
          </span>
        </div>
      </div>

      <div className="account-grid">
        <div>
          <div className="account-stat-label">Member Since</div>
          <div className="account-stat-value">{acct.memberSince}</div>
        </div>
        <div>
          <div className="account-stat-label">Lines</div>
          <div className="account-stat-value">{acct.lines} active</div>
        </div>
        <div>
          <div className="account-stat-label">Current Services</div>
          <div className="account-stat-value" style={{ fontSize: 12 }}>{acct.currentServices}</div>
        </div>
        <div>
          <div className="account-stat-label">Benefits Claimed</div>
          <div className="account-stat-value success">{acct.benefitsClaimed} saved</div>
        </div>
      </div>
    </div>
  );
}
