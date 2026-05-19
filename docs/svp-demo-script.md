# SVP Interview Demo Script — T-Life NBA Hub
**Target runtime: 3 minutes** · ~420 words at a comfortable speaking pace
Stage directions in [brackets] — do not read aloud.

---

## Opening — Why I built this (20 sec)

"I wanted to show up to this conversation with something tangible, not a deck.
The question I started with was: what does a genuinely personalized carrier app feel like
from a customer's perspective — and what would it actually take to build one?
So I built a working prototype of a Next Best Action hub in about a day,
using React and AI-assisted coding tools. Let me show you what it does."

[Open browser to localhost:3000]

---

## The prototype walkthrough (60 sec)

"This is a mobile-first dashboard. The customer — Vivek — sees a personalized greeting,
an account snapshot, and a ranked list of recommended actions.

The ranking is the core idea. In production, each card has a propensity score from an
NBA model — bill change magnitude, device age, address eligibility, offer redemption rate.
The highest-scoring cards surface first.

[Tap the 'Your bill changed' card]

Every card opens a detail view with the data a customer actually needs — not a generic upsell.
This one shows exactly what changed on the bill and why.

[Close modal. Tap the 'Device upgrade' card]

This card knows the customer is 28 months post-upgrade. It shows trade-in value and promo
credit. Hitting 'See upgrade options' takes you to a full comparison page —
three devices, side-by-side specs, ranked by margin and attach rate.

[Navigate back. Tap 'Home Internet']

Same pattern — eligibility context first, then a full coverage map page with a live
address check. The button stays greyed out until an address is entered, then turns magenta.

[Type 'New York' to trigger autocomplete. Select address. Click Check Availability]

The popup confirms availability and gives the customer their next three steps."

---

## What's mocked (20 sec)

"Everything you just saw is hardcoded — the account, the bill, the device list, the
recommendations, the trade-in value, the coverage dots on the map.
There are no API calls anywhere in this codebase. It's intentionally all fake
so I could move fast and keep the focus on the experience, not the plumbing."

---

## Production APIs required (25 sec)

"To go live, this needs nine backend endpoints.
Account and billing APIs already exist in most carrier stacks.
The interesting ones are the NBA recommendations API — which is the ranking model output —
a trade-in valuation API, a coverage eligibility API, and a feedback ingestion endpoint
that sends thumbs-up and thumbs-down signals back into the model.

I've written a full API contract doc with request/response shapes for each one —
I can share that after this conversation."

---

## Metrics I would track (25 sec)

"Three categories.
Engagement: card click-through rate and thumbs-up ratio per card type.
Conversion: detail view to CTA click, and CTA click to funnel entry — so upgrade page
views that turn into actual upgrade starts.
And model quality: thumbs-down reason distribution, which feeds directly back into
retraining the propensity scores.

The goal is a closed loop — customer signal improves the model, better model improves CTR,
higher CTR justifies investment."

---

## How this helps PMs work better with engineering (25 sec)

"The prototype replaced three weeks of spec documents.
Instead of writing a 20-page PRD and asking engineering to imagine the experience,
I can put something interactive in front of them on day one.
Engineers can immediately see the API surface they need to build.
Design can react to a real layout, not a static mockup.
And stakeholders can actually use it — which surfaces requirements that no document
would have caught.

The prototype also came with a mock data dictionary, an API contract file, and a
production readiness checklist. Those artifacts come out of the build process naturally —
they're not extra work."

---

## Cursor vs Claude Code — my take (25 sec)

"I used Claude Code for this, which is Anthropic's CLI coding tool.
The honest comparison: Cursor is better when you're navigating a large existing codebase —
the inline autocomplete and file context awareness are hard to beat for that use case.

Claude Code is better when you're building something new and want to have a conversation
about what you're building. It asks clarifying questions, pushes back on approach,
and produces more considered output rather than just completing the next line.

For a greenfield prototype like this, Claude Code was the right tool.
For maintaining a 200,000-line production repo, I'd reach for Cursor."

---

## Close (10 sec)

"That's the prototype. Happy to go deeper on any of the technical decisions,
the API design, or the product thinking behind the card ranking.
What would be most useful to dig into?"

---

*Total runtime at ~140 wpm: approx. 3 min 10 sec. Trim the API section by one sentence if running long.*
