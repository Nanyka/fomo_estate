# Roadmap (lab first)

Set by ChatGPT (PM) on 14 Dec 2026 after [DEC-001](DECISIONS.md). Dates are planning targets. The project moves through acceptance gates, and the owner's playtest results come before calendar dates.

| Milestone | Target | Outcome |
|---|---|---|
| M0: visible lab | 17 Dec 2026 | In-game overlay, Finder launchers, reliable logging |
| M1: baseline and subtraction | 24 Dec 2026 | Understand which Zeus systems matter |
| M2: minimal living city | 3 Jan 2027 | A simplified city simulation that still works |
| M3: first property developer | 17 Jan 2027 | Buy land, build and sell homes, inside the lab |
| M4: first FOMO launch | 31 Jan 2027 | The economic model running inside eZeus ([DEC-002](DECISIONS.md)) |
| M5: integrated Sold Out lab | 21 Feb 2027 | Several developments, unsold stock, neighbourhood feedback |
| M6: playable specification accepted | 7 Mar 2027 | Evidence-based decision to start the rewrite |

## Stages inside the lab

- **A. Subtraction.** Military, then mythology, then the world map and diplomacy, then trade. Each step is behind a switch and gets an owner playtest.
- **B. Simplification.**
  - Housing needs.
  - Production and logistics.
  - Resident simulation. Keep walkers early: they show the city is alive.
- **C. The player becomes a developer.**
  - Developer company ledger, kept separate from the city treasury.
  - Plots the player can buy.
  - Construction produces developer-owned stock, not automatic residents.
  - Explicit property states.
  - A simple market as the control treatment.
- **D. FOMO launch.**
  - Buyer agents and visible application dynamics.
  - Allocation and settlement.
  - Comparison against the control treatment: T0 independent demand; T1 the model with the crowd hidden; T2 the crowd visible; T3 visible plus a strategic release quantity.
- **E. The city responds.**
  - Carrying costs and lead times.
  - Financing pressure.
  - Neighbourhood quality.
  - Resale.
  - Reputation and rival developers.
  - Economic cycles.

## Exit criteria (M6)

- **Gate A: functional completeness.** All of these work in the lab:
  - Land, construction, quality, price and release decisions.
  - Applications and a visible crowd.
  - Allocation, cancellations and spot sales.
  - Unsold stock and financial pressure.
  - Reinvestment.
  - A neighbourhood feedback mechanism.
  - A failure condition.
- **Gate B: gameplay validation.** At least 5 structured sessions. Internal targets:
  - Sessions of 30 minutes or more that the owner enjoys.
  - 3 or more completed development cycles per mature session.
  - Enjoyment, strategic depth, wish to continue and understanding of outcomes all 4/5 or better.
  - Repetitive workload 3/5 or lower.
- **Gate C: decision quality.**
  - No dominant strategy.
  - Decisions have consequences.
  - The player can't exploit the simulation indefinitely.
  - FOMO adds value over the control treatment.
- **Gate D: economic validity.**
  - Reference tests pass and the lab agrees with the model.
  - Every deviation from the model is documented.
  - Seeded runs reproduce exactly.
  - Units and money are conserved.
- **Gate E: rewrite readiness.** An approved specification of:
  - The game loop, actions and state transitions.
  - Equations, data, pacing and information shown to the player.
  - Scenarios, and how the player wins and loses.
  - The design principles learned from the Zeus experiments, and the features deliberately left out.

ChatGPT then issues GO, ITERATE or another recommendation. The owner decides.
