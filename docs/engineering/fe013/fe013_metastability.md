# FE-013: metastability and initial demand

**Question (product owner):** how much initial demand must the developer generate before social interaction can sustain a purchasing rush?

**Setup.** Scenario `research_reference_visible`: the v0.3 worked example with the live application count visible (u = −0.3, D = 1, q = 0.5, k = 0.6, β = 2, a = ωJ = 1.5, binding contract, two-point value X ∈ {+2, −2.6}). N = 100 buyers, K = 60 units. Equilibria: calm 0.088 (stable), tipping 0.4806 (unstable), rush 0.912 (stable).
Buyer dynamics: asynchronous revision at rate 1 per buyer (model contract §5). For every (T, n0) the **exact** finite-time law of the applicant count is computed by uniformisation (`transientDistribution`, docked to `meanfield.close_probability` within 1e-5), and checked against 500 simulated launches per cell (105 cells; largest gap 3.2 standard errors, consistent with sampling noise over 105 comparisons).

Reproduce: `cd game && npx tsx tools/fe013.ts && python3 tools/plot_fe013.py`. Data: `results.json` (full distribution per cell), `trajectories.json`.

![heatmap](fe013_heatmap.png)

*Chance that a launch ends within 10 points of the rush equilibrium. The n0 axis is not evenly spaced: it is refined between 40 and 60, around the tipping point.*

![trajectories](fe013_trajectories.png)

## Findings

1. **From zero, a rush practically never happens.** With n0 ≤ 30 the probability of ending in the rush is below 0.0005 for every window length up to T = 20 (exact values below). It is never structurally zero. Visibility alone cannot start a rush in this calibration.
2. **The threshold sits at the tipping point.** For T ≥ 5, the smallest n0 with at least a 50% chance of a rush is **48–50 applicants**, right at the unstable equilibrium (48.1). Below about 40 it is under 6%; above 56 it is over 94%.
3. **Short windows need far more momentum.** At T = 1 the 50% threshold is 80 applicants; at T = 2 it is 60. A short window freezes the launch before the crowd has finished moving: a launch can close between moods.
4. **Longer windows stop mattering after T ≈ 5.** T = 10 and T = 20 give the same picture: the outcome is decided in the first few revisions per buyer.
5. **A rush changes who buys and when, more than how many.** Expected units sold (launch allocations + spot sales, out of 60):

| T = 5 | n0 = 0 | 40 | 48 | 50 | 56 | 100 |
|---|---|---|---|---|---|---|
| Mean applicant share | 0.087 | 0.149 | 0.520 | 0.653 | 0.876 | 0.914 |
| SD | 0.032 | 0.177 | 0.380 | 0.351 | 0.128 | 0.033 |
| Expected allocations at launch | 8.7 | 13.5 | 37.4 | 45.6 | 58.8 | 60.0 |
| Expected spot sales | 45.3 | 41.6 | 20.4 | 13.1 | 1.1 | 0.0 |
| **Expected units sold** | **54.0** | 55.1 | 57.8 | 58.7 | 59.9 | **60.0** |

   In the calm mood most units still sell, later, to waiting buyers who find they like the home (q = 0.5). The rush moves sales forward and fills the last 6 units, but half of the rush buyers draw the bad value (X = −2.6) and are bound to complete. Revenue here is units × launch price p (the reference has no euro price). **Implication:** in this calibration a rush is worth about +11% units to the developer and costs buyers a lot. Whether momentum is worth chasing in the game depends on the gameplay calibration, which has a different equilibrium structure (below).

## Sensitivity to the definition of "high-demand regime"

| T = 5 | above tipping (m > 0.4806) | applications ≥ K | within 10 pts of rush | within 5 pts of rush |
|---|---|---|---|---|
| n0 = 46 | 0.354 | 0.352 | 0.312 | 0.222 |
| n0 = 48 | 0.523 | 0.521 | 0.474 | 0.349 |
| n0 = 50 | 0.693 | 0.691 | 0.643 | 0.488 |
| n0 = 56 | 0.973 | 0.973 | 0.946 | 0.770 |
| n0 = 100 | 1.000 | 1.000 | 0.995 | 0.880 |

The three wide definitions agree within about 5 points; "within 5 points" is stricter because the rush itself fluctuates (SD ≈ 0.03). The threshold conclusion (≈ 48–50 for T ≥ 5) holds under all four.

## Answer to the product question

In the reference calibration the developer must bring roughly **half the market** to the counter before the window opens (≈ 48–50 of 100 buyers) for social pressure to carry a rush, and the window must be long enough (T ≥ 5) for the crowd to finish moving. Starting from nobody, visibility never tips the market. Any game mechanic that builds pre-launch demand (registrations of interest, marketing, a queue at the sales office) has to move n0 into the 40–60 band to matter; below 40 it is wasted, above 60 it is overkill.

## Gameplay calibration differs (reported before balancing)

With the gameplay baseline (central, standard: V = €140,000; σ = €10,000; binding; K = 20 of N = 100, k = 0.2) the equilibrium structure is different:

| Price | x = V − p | Hidden (a = 0) | Visible (a = 1.5) |
|---|---|---|---|
| €120,000 | +2 | 0.745 (one) | 0.977 (one) |
| €130,000 | +1 | 0.649 (one) | 0.965 (one) |
| €140,000 | 0 | 0.500 (one) | 0.944 (one) |
| €150,000 | −1 | 0.108 (one) | 0.193 / 0.202 / 0.907 (three) |

At these prices the market has a single equilibrium for all but overpriced launches, and it is already oversubscribed (k = 0.2): visibility raises applications without a tipping point. Bistability appears only once the launch is overpriced (€150,000), and there the calm and tipping equilibria sit almost together (0.193 vs 0.202), so small early momentum could tip it. Balancing should look at this before copying the reference numbers.

## Reporting refinements (PO review, Sprint 1B)

**A. What "0" means.** All probabilities are exact (uniformisation, double precision). The buyer chain is irreducible, so for T > 0 every event has strictly positive probability: **no structural zeros**. A value shown as 0% or 0.000 is positive but below the shown precision. An exact 0 in `results.json` would mean double-precision underflow (< 1e-300); none occurs on this grid. Simulation frequencies are reported separately as counts out of 500.

**B. Separate events** (exact values):

| T | n0 | P(m_T > m_M\*) | P(\|m_T − m_H\*\| ≤ 0.10) | P(oversubscribed, n > K) | P(final sell-out incl. spot) |
|---|---|---|---|---|---|
| 1 | 0 | 2.2e-21 | 3.8e-37 | 3.1e-26 | 0.077 |
| 1 | 50 | 0.674 | 0.00075 | 0.388 | 0.993 |
| 5 | 0 | 1.7e-9 | 7.9e-12 | 3.6e-10 | 0.153 |
| 5 | 30 | 3.9e-4 | 2.2e-4 | 3.7e-4 | 0.176 |
| 5 | 40 | 0.056 | 0.044 | 0.055 | 0.255 |
| 5 | 50 | 0.693 | 0.643 | 0.691 | 0.781 |
| 5 | 60 | 0.998 | 0.979 | 0.998 | 0.999 |
| 20 | 0 | 1.3e-7 | 1.0e-7 | 1.2e-7 | 0.158 |
| 20 | 50 | 0.693 | 0.688 | 0.693 | 0.741 |

Oversubscription and final sell-out are different events. From n0 = 0 a launch is essentially never oversubscribed, yet it sells every unit in about 15% of cases, because the spot market (91 non-allocated buyers, each wanting a unit with q = 0.5) can absorb all 51 leftovers. At T = 1, n0 = 50 the window closes before the crowd settles: 39% oversubscribed, but only 0.08% within 10 points of the rush.

**C. Scope.** The 48–50 applicant threshold belongs to this bistable reference calibration (k = 0.6, u = −0.3, D = 1, a = 1.5). It is not a gameplay rule. In the gameplay baseline at €150,000 and K = 20 the tipping point is at 20.2 applicants; see FE-015.
