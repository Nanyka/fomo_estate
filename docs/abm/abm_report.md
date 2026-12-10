# FOMO Estate Agent-Based Model, v0.1

*Companion to the theory in [`../theory/fomo_launch_model.md`](../theory/fomo_launch_model.md). Code in [`/abm`](../../abm). Reproduce everything with:*

```bash
python3 -m pytest abm/tests -q
```

```bash
python3 abm/experiments/run_all.py
```

The second command takes about 20 seconds and writes `docs/abm/results.json` and every figure below.

---

## 1. Why an ABM, and what it must do first

The theory assumes infinitely many identical buyers and identical plots. The game has a **finite** number of buyers, plots that **differ** (layout, temples nearby, workshops nearby), and buyers who see the **map around them**. The ABM bridges the two in two stages:

1. **Docking.** With the theory's assumptions switched back on, the ABM must reproduce the theorems. If it does not, either the code or the theory is wrong. This is the standard credibility test for ABMs.
2. **Extension.** Then we relax the assumptions the math cannot handle, and look at what new behaviour appears.

---

## 2. Model description (ODD protocol, short form)

**Purpose.** Simulate launch-day buying of presale plots by individual buyers with rational and behavioral FOMO. Test whether finite-agent dynamics match the mean-field theory. Explore spatial and heterogeneous-plot effects the theory cannot cover.

**Entities.**

| Entity | State variables |
|---|---|
| Buyer $i$ (N of them) | registered or not; first registration tick; taste for desirability $\theta_i$; value of each plot $V_{ij}$; favourite plot $j^*_i$ |
| Plot $j$ (K of them, $k=K/N$) | grid position; desirability $d_j\in[0,1]$; price tier; price $p_j$ |
| City (grid) | amenities (temples or parks), nuisances (workshops) |
| Developer | fixed price schedule (not yet strategic) |

**Process and scheduling.** The launch has a registration phase of $T$ ticks, then the launch itself, then a later period.

1. **Each registration tick.** A random share $\alpha$ of buyers reconsider. A reconsidering buyer computes the theory's advantage of buying now, $\Delta_i$, at the crowd share $m$ she observes. She is registered after this tick with probability $\sigma(\beta\Delta_i)$, so she may also drop out.
2. **Launch.** Registered buyers, in random order, take their best available plot. Commitment is binding, so they take it even if its surplus turns out negative.
3. **Later.** Buyers who waited learn more: their value gets a mean-zero shock. In random order, each buys her best remaining plot only if it is worth it to her.

**Decision rule.** This is exactly the theory's rule (Section 3.5 of the theory document):
$$\Delta_i = u_i - D\Bigl(1-\tfrac{m}{k}\Bigr) + \omega J m \quad (m\le k), \qquad \Delta_i=\tfrac{k}{m}u_i+\omega J m \quad (m>k).$$

The two models differ in what $u_i$ and $m$ are:

| Model | $u_i$ | $m$ |
|---|---|---|
| **Docking model** (`LaunchABM`) | same for every buyer | the share of *other* buyers registered |
| **City model** (`CityLaunchABM`) | buyer $i$'s surplus on her favourite plot, $V_{ij^*}-p_{j^*}-c$ | the **local** registered share *around her favourite plot*: a distance-weighted average, scaled so the city-wide average equals the global share. This is **buyer-side spatial FOMO**, unlike the seller-side "spatial FOMO" of Evans et al. (2021). |

**City.** A 24×24 grid with 4 temples or parks and 2 workshops at random cells; the other 570 cells are plots. Desirability is the sum of exponentially decaying "pull" from amenities minus "push" from nuisances, rescaled to $[0,1]$. This mirrors the desirability systems of Zeus, Caesar III and Pharaoh. The developer prices plots in **3 coarse tiers** by desirability. So, as in real launches, the best plots *within* each tier are bargains. A `price_markup` parameter shifts every price; positive values mean an overpriced launch.

**Design concepts.**
- **Emergence:** rushes, bistability and spatial clustering are not programmed; they arise from the decision rule.
- **Sensing:** buyers sense the registered share, globally or locally. The live feed's visibility is $\omega$.
- **Stochasticity:** revision timing, logit choice noise, lottery order, idiosyncratic match values.
- **Observation:** registered share over time, first-registration tick per buyer and plot, realized payoffs, developer revenue.

**Default parameters.**

| Model | $N$ | $k$ | $D$ | $\beta$ | $J$ | $\alpha$ | Registration ticks |
|---|---|---|---|---|---|---|---|
| Docking (the theory's worked example) | varies | 0.8 | 1.6 | 2 | 1 | 0.1 | 300–600 |
| City | 800 | 0.71 | 0.6 | 4 | 0.8 | 0.1 | 250 |

In the docking model, $u=0.1$ and $\omega=1$. In the city model, taste has mean 1 and log-sd 0.3, and the match noise has sd 0.15.

**Calibration status: illustrative, not estimated.** The city parameters were chosen by a short exploratory scan (of markup, $D$ and $\beta$) to put the market near its tipping point, where behaviour is interesting. With $\omega=1$, $\beta S\approx 6.6$, above the theory's threshold of 4; with $\omega=0$, $\beta S\approx 3.4$, below it. This is a researcher choice and must be disclosed in any paper. Real values come from the game experiment (theory, Proposition 6).

---

## 3. Docking results: the ABM reproduces the theory

### E1. Convergence to the theory's equilibria

The theory's worked example has two stable equilibria, calm $m^*=0.0707$ and rush $m^*=0.8732$. We ran the ABM from a calm start and from a rush start, 12 seeds each, for each population size.

| Buyers $N$ | Error vs calm (0.071) | Error vs rush (0.873) |
|---|---|---|
| 100 | 0.0125 | 0.0123 |
| 300 | 0.0037 | 0.0070 |
| 1,000 | 0.0033 | 0.0029 |
| 3,000 | 0.0013 | 0.0018 |
| 10,000 | 0.0009 | 0.0012 |

![E1](figures/e1_docking.png)

The error shrinks roughly like $1/\sqrt N$, which is the expected rate for sampling noise. In none of the 120 runs did a market switch between the calm and rush basins within 600 ticks. **The finite-agent model docks with the theory.**

### E2. The tipping threshold $\beta S=4$ (theory, Proposition 3)

We started 80 launches exactly at the theory's symmetric point $m=0.5$, with $N=2000$.

| | Launches ending calm (below 0.3) | Launches ending in a rush (above 0.7) |
|---|---|---|
| $\beta S = 3$ | 0% | 0% (all stay near 0.5, the unique equilibrium) |
| $\beta S = 6$ | 54% | 46% |

![E2](figures/e2_tipping.png)

Below the threshold every launch ends in the **same** state. Above it, *identical* launches split into **two moods** by chance alone. That is the practical meaning of multiple equilibria: the same project, on the same day, at the same price, can either flop or stampede.

### E3. Hysteresis (theory, Proposition 4)

With 5,000 agents we slowly lowered the price, then raised it again: 40 ticks at each of 126 price levels. The theory's bistable window is $a\in[-1.10,-0.88]$.

| Direction | ABM jumps at | Theory's fold |
|---|---|---|
| Price falling (calm to rush) | $a\approx-0.84$ | $-0.88$ |
| Price rising back (rush to calm) | $a\approx-1.16$ | $-1.10$ |

![E3](figures/e3_hysteresis.png)

The ABM follows the theory's two branches and shows the same history-dependence. Both jumps happen slightly **beyond** the theory's folds. This is expected, and is itself a prediction of Proposition 5: near a fold the restoring force vanishes ("critical slowing down"), so with only 40 ticks per price step the agents lag behind the moving equilibrium.

### E4. The FOMO trap (theory, Proposition 2)

The launch is overpriced ($u=-0.2$), with $k=0.6$ and $\beta=20$. The developer seeds hype, so 80% of buyers start registered.

| Feed | Final share registered | Expected payoff per buyer |
|---|---|---|
| **Visible** ($\omega=1$) | **100%**: the rush sustains itself | **−0.12** (everyone loses) |
| **Hidden** ($\omega=0$) | **0%**: the hype collapses | **+1.00** (everyone waits and does well) |

![E4](figures/e4_fomo_trap.png)

---

## 4. Extension results: the city

### E5a. A visible feed creates the FOMO trap in a heterogeneous city

We varied the price markup, 6 seeds per point, with 800 buyers and 570 plots.

| Markup | Commit at launch, feed hidden | Commit at launch, feed visible | Mean buyer payoff, feed hidden | Mean buyer payoff, feed visible |
|---|---|---|---|---|
| 0.4 (cheap) | 74% | 99% | +0.136 | +0.122 |
| 0.6 | 63% | 99% | +0.036 | **−0.021** |
| 0.8 | 38% | 97% | +0.004 | **−0.163** |
| 1.0 (overpriced) | 12% | 92% | +0.010 | **−0.301** |

![E5 trap](figures/e5_city_trap.png)

When the feed is hidden, buyers respond to overpricing the way economics says they should: fewer commit, and average welfare stays near zero or positive. When the feed is visible, **commitment barely responds to price**: 99% at the cheapest launch versus 92% at the most expensive. Buyer welfare becomes increasingly negative. At markup 1.0, 74% of committed buyers lose money. The theory's FOMO trap therefore **survives heterogeneity, space and finite numbers**.

### E5b. Spatial FOMO speeds up rushes, and they start in "bargain" and prime plots

Same city (markup 0.8, feed visible), 10 seeds. "Local" means buyers react to the registered share *near their plot*; "global" means they react to the city-wide share.

| | Ticks until 50% committed | First-registration tick by plot-desirability quintile (low → high) |
|---|---|---|
| **Local (spatial)** | 29.6 ± 6.5 | 29.8, 25.9, 26.4, 25.4, **17.2** |
| **Global (no space)** | 67.9 ± 36.8 | 43.8, 40.0, 39.9, 39.0, **26.0** |

What predicts *early* commitment? These are correlations with the first-registration tick, so negative means earlier:

| Predictor | Correlation |
|---|---|
| How much better the plot is than its price tier's average (a "bargain") | −0.29 |
| Plot desirability | −0.28 |
| The buyer's own surplus | −0.31 |

![E5 map](figures/e5_city_map.png)

*Left: the desirability field. Right: the tick at which each targeted plot first got a committed buyer (dark = early). Early clusters form near temples and in bargain pockets at the top of a cheap price tier, then spread to neighbours.*

**Interpretation.**
1. **Spatial FOMO makes rushes about twice as fast and far more predictable.** The standard deviation of the take-off time falls from 37 ticks to 6.5. Hot spots nucleate locally and spread, instead of waiting for city-wide noise to build up.
2. **Rushes start in the best plots and in the plots the price schedule under-values.** This supports the theory's open conjecture that "FOMO concentrates on the best plots first", with a twist. **Coarse developer pricing decides where the fire starts.** That is a concrete design lever for both developers and the game.

---

## 5. Limitations (honest list)

| Limitation | Why it matters | Planned fix |
|---|---|---|
| **City calibration is illustrative**, chosen by an exploratory scan to sit near tipping | Magnitudes (e.g. "92% commit") are not empirical | Estimate from game data (theory, Proposition 6); report sensitivity analysis (Sobol) |
| **In the city, both FOMO channels are local.** The rational stock-out risk also uses the local share. | E5b's speed-up cannot be attributed to the *behavioral* channel alone | Rerun E5b with the local behavioral term and the global rational term, and vice versa |
| **Perceived waiting value $D$ is a fixed parameter**, not the realized value of waiting in the simulation | Agents are not fully consistent (not rational expectations) | Calibrate $D$ to the simulated later-period payoff by iteration |
| **Committed buyers must take their best remaining plot**, even at a loss | Strengthens the losses in E5a | Add a walk-away option that forfeits a deposit; vary the deposit |
| **The developer is not strategic** (fixed tiered prices) | Developer incentives to show counters are not modelled | Next version: the developer chooses prices, release phases and $\omega$ |
| **One launch only** | No boom-bust across launches (theory's Conjecture C1) | Repeated launches, resale market, extrapolative expectations |
| **Homogeneous $\beta$, $J$, $D$ across buyers** | Real players differ | Draw them per agent (the code already accepts arrays in the docking model) |
| **No social-learning channel** | Peer purchases carry no information here | Optional extension (theory, Section 6) |

---

## 6. What this means for the game

The ABM's decision rule is a few arithmetic operations per buyer per tick. The full 800-buyer city runs 250 ticks in a fraction of a second in Python, so a TypeScript port in a browser Web Worker will easily handle thousands of NPC buyers. Several game features fall straight out of the model:

* a **desirability heat map** (Zeus-style) that also predicts *where* buyers rush first;
* a **live purchase feed** ($\omega$), which the player, or the game's regulator events, can switch on and off; switching it is also the research treatment;
* **price tiers** chosen by the player-developer, where coarse tiers create bargain hot spots;
* **sudden rushes and hysteresis** as emergent, learnable dynamics, so the market "feels alive" without scripted events.

## 7. Next steps

1. Separate local versus global for each channel (the first limitation above). This is needed before claiming E5b as behavioral.
2. **v0.2:** walk-away option with a deposit, heterogeneous $\beta_i, J_i$, rational-expectations calibration of $D$.
3. **v0.3:** repeated launches plus resale, to test boom-bust (Conjecture C1); strategic developer.
4. TypeScript port of the same equations, with a cross-language equivalence test against this Python reference.
