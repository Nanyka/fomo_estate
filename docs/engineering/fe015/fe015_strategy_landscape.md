# FE-015: developer strategy landscape

**Question (product owner):** under the current gameplay calibration, do the developer's choices matter economically, and does one strategy dominate?

**Grid.** Central + standard (value €140,000, unit cost €110,000). Price €110k–€180k in €5k steps × K ∈ {10, 20, 30, 40, 50, 60, 80} × counter {hidden, shown (apps)} × n0 ∈ {0, 20, 50, 80}. T = 5, N = 100 fresh buyers per launch, binding contract, spot premium 0. That makes 840 configurations. Only K ≤ 27 is affordable from the €3M opening cash, so **K = 10 and 20 are the feasible rows** in ordinary play.

**Method: exact, so there is no Monte Carlo error.** Applicants at closing follow the exact finite-time law of the buyer chain (uniformisation, as in FE-013). With a binding contract, launch completions are c = min(n, K). Spot sales are min(Binomial(N − c, q), K − c), because each buyer's value is drawn independently of the decision to apply. This gives the exact distribution of units sold, and from it revenue, profit and risk. **Validation** against `runLaunch`, the code the game uses: 8 configurations × 400 launches; the largest gap is 1.97 standard errors (`validation` in `results.json`).

Reproduce: `cd game && npx tsx tools/fe015.ts && python3 tools/plot_fe015.py`. Data: `results.json` and `results.csv` (all outputs for every cell, including equilibria and stability).

**Two profit measures.** *Realised profit* = units sold × (price − unit cost). It is never negative when price > cost, because unsold homes stay on the books at cost. *Launch margin* = revenue − K × unit cost: cash recovered minus cash spent on the released homes. `pFailToRecoverCost` is P(revenue < K × unit cost), the liquidity risk that realised profit hides.

![profit](fe015_profit.png)
![sell-through](fe015_sellthrough.png)
![visibility](fe015_visibility.png)
![rush](fe015_rush.png)

## Answers

**1. Does one pricing strategy dominate? Yes, at n0 = 0.** The best price is €5k–€15k above value (€145k–€155k, best on the larger side for small K). It is the best price for every K, with the counter shown or hidden. Above it, profit falls off a cliff: K = 20, counter shown goes from €798k at €150k to €516k at €155k and €204k at €160k. Sales collapse as the launch falls into the calm basin and fewer waiting buyers want a home (q drops). Below it, profit falls linearly with price, because every home sells anyway. **The price decision is meaningful, but there is a single right answer that the player can learn quickly.**

**2. Does showing the counter matter financially? It is weakly dominant and rarely matters at affordable sizes.**
- In 840 cells, showing the counter never lowers expected profit; the smallest difference is −€0.0000002.
- At n0 = 0 and the best price, it adds +€8k (+2%) at K = 10, +€9k (+1%) at K = 20, and +€238k to +€419k (+13% to +21%) at K = 60–80.
- With momentum (n0 = 80) it adds up to €891k at K = 20 / €165k.
- In feasible play the counter is a free option the player should always switch on, so it is not a real decision.

**3. Is there a scarcity-versus-volume trade-off? No.** For every n0 and both display settings, the best-price profit rises strictly with K, for example €421k, €798k, €1,083k, …, €2,399k (counter shown, n0 = 0). Two reasons:
- Each launch meets 100 fresh buyers, and at fair prices more than K of them want a home.
- Unsold homes cost nothing to hold and can be re-released.

So capacity is limited only by cash, and the right answer is always "as many as you can afford". This is the main balancing gap.

**4. Is there a profitable but risky speculative strategy? Only with momentum, which the player cannot create in M1.** With the counter shown, the market is bistable only at overpriced launches: K = 10 at €155k–€180k; K = 20 at €150k–€160k (the bistable table in `results.json`). From n0 = 0 these launches almost always stay calm:

| Counter shown, n0 = 0 | €150k / K = 20 | €155k / K = 20 | €160k / K = 10 |
|---|---|---|---|
| P(end above tipping point) | 0.35 | 2.8e-9 | 9.4e-8 |
| Expected profit | €798k | €516k | €204k |
| P(not recovering cost) | 0.001 | 0.82 | 0.88 |

With momentum the same overpricing pays: n0 = 80, K = 10 sells out at €180k (29% above value, €700k profit vs €450k at the best hidden price). n0 = 50 is risky: €175k gives €569k ± €185k with a 16% chance of not recovering cost. **The FOMO trap exists in the model, but in M1 the player has no lever to reach it**, because n0 = 0 in normal play.

**5. Does initial demand change the optimal price? Only when the counter is shown, and only for small K.**
- With the counter shown, the best price for K = 10 rises from €155k (n0 = 0) to €170k (n0 = 50) and €180k (n0 = 80); for K = 20 it rises from €150k to €155k and €165k.
- Hidden: the best price stays the same for every n0 (€155k for K = 10, €150k for K = 20), because without the counter buyers do not react to each other.

## Which decisions feel economically meaningful now (engineering assessment)

| Decision | Meaningful now? | Why |
|---|---|---|
| Price | **Yes**, with a sharp cliff | One right answer (value + €5–15k), learnable in 2–3 launches |
| Homes released (K) | **No** | More is always better; limited only by cash |
| Counter visible | **No** in feasible play | Never hurts; worth +1–2% at K ≤ 20 |
| Location / quality | Not tested here | Margin scales with the value premium vs cost; next FE-015 slice |
| Re-releasing unsold homes | Weak | Free, with fresh buyers each time, so a failed launch can simply be repeated |

## Model and product conflicts surfaced

- **Fresh buyers every launch.** N = 100 new buyers per launch means the market never runs out: no saturation, no memory and no reputation. This removes the scarcity trade-off and makes failed launches free to retry. This is a product decision, not a v0.3 conflict: the paper models a single launch.
- **Spot premium g = 0.** Later buyers pay the launch price, so the developer gains nothing from momentum except speed and the extra launch completions of buyers who would not have bought later. That is exactly the FE-014 channel.
- **Realised profit can never be negative when price > cost.** The visible score hides liquidity risk. For M1 balance, the top bar may need to show cash recovered or the launch margin.
