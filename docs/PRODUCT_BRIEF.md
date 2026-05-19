# Product Brief — T-Life NBA Hub

## Problem

T-Mobile has rich customer data — device age, bill history, plan type, address eligibility,
benefit redemption — but the existing app surfaces the same generic carousel to every customer.
A subscriber who is 28 months post-upgrade and eligible for a $500 promo credit sees the same
home screen as a subscriber who upgraded last month. The data exists to do better. The
experience does not yet use it.

## Solution

A Next Best Action (NBA) hub that replaces the generic home screen with a ranked, personalised
list of actions specific to each customer's account state. Each card is scored by a ranking
model that weighs customer signals against propensity to act. The highest-scoring cards surface
first. Cards below a confidence threshold are suppressed.

## Customer

**Persona used in this prototype:** Vivek — existing T-Mobile subscriber, Go5G Plus plan,
iPhone 14 Pro (28 months since last upgrade), 2 active lines, Apple One bundle, AutoPay
enabled. A customer the system knows enough about to personalise meaningfully.

## Cards in scope (this prototype)

| Card | Trigger signal | Primary action |
|---|---|---|
| Bill change | Current bill > previous bill by >$5 | View itemised breakdown |
| Device upgrade | ≥24 months since last upgrade | See device options |
| Home internet | Address in 5G coverage footprint | Check availability |
| Weekly benefit | Go5G Plus member, benefit unclaimed | Claim offer |
| Notification prefs | One or more alert categories disabled | Update preferences |

## What this prototype does NOT cover

- Authentication or session management
- Payment or checkout flows (upgrade, internet order)
- Push notification delivery
- Account settings or plan changes
- Multi-line or business account views

## Value proposition

| Stakeholder | Benefit |
|---|---|
| Customer | Relevant actions surfaced at the right time, not buried in menus |
| T-Mobile (revenue) | Higher upgrade attach rate, home internet conversion, benefit redemption |
| T-Mobile (retention) | Proactive bill explanation reduces inbound care calls |
| Product | Closed-loop feedback signal (thumbs up/down) retrains the model |

## Success criteria (production)

- NBA card CTR ≥ 2× generic carousel CTR (A/B test, 30-day window)
- Upgrade funnel entry rate increase of ≥15% among eligible subscribers
- Home internet attach rate increase of ≥10% in covered addresses
- Inbound care call volume reduction correlated with bill-change card views
