# Model contract: FOMO launch model v0.3 → game kernel

Status: Sprint 1A (FE-001). Owner of the mathematics: `docs/theory/fomo_launch_model.md` (v0.3).
Reference implementation: `abm/fomo_abm/meanfield.py`. Game kernel: `game/src/kernel/` (TypeScript).
Every simulation result carries `modelVersion: "0.3"` (`MODEL_VERSION` in `game/src/kernel/model.ts`).

Order of authority when sources disagree: (1) the model document, (2) `meanfield.py`, (3) the game kernel.
Disagreements are recorded in Section 7 before anything is changed.

## 1. Primitives (inputs to the kernel)

All money-like quantities are in **model units**: one unit is a fixed amount of money chosen by the game layer (Section 6). The kernel never sees euros.

| Symbol | Code (`ModelParams`) | Meaning | Valid range | Source |
|---|---|---|---|---|
| $u$ | `u` | Value of an allocation to an applicant: $E\max\{X,-d\}-c$ | finite real | §3.3 |
| $D$ | `D` | Option value of waiting: $E(X-g)^+$ | $\ge 0$ | §3.3 |
| $q$ | `q` | Chance a buyer wants a unit later: $\Pr(X>g)$ | $[0,1]$ | §3.3 |
| $\pi$ | `pi` | Chance an allocated applicant cancels: $\Pr(X<-d)$ | $[0,1]$ | §3.3 |
| $k$ | `k` | Units per buyer (supply ratio) | $0<k<1$ | §3.4 |
| $\chi$ | `chi` | Share of cancelled units re-offered on the spot market | $[0,1]$ | §3.5 |
| $c_0$ | `c0` | Unconditional application cost | finite real ($\ge0$ in the paper) | §3.8 |
| $\omega$ | (game layer) | Visibility of the display | $[0,1]$ | §3.7 |
| $J$ | (game layer) | Sensitivity to the displayed number | $\ge 0$ | §3.7 |
| $a=\omega J$ | `a` | Social weight; the only way the display acts | $\ge 0$ | §3.7 |
| $\beta$ | `beta` | Logit choice precision | $>0$ | §3.9 |
| $s(\cdot)$ | `signal` | Display format: `apps` ($m$), `sales` ($\min\{m,k\}$), `ratio` ($m/k$), `ratio_capped` ($\min\{m/k,1\}$) | one of four | §3.6 |
| $A(\cdot)$ rule | `avail` | `ration` (v0.3 paper rule) or `linear` (v0.2 benchmark, $1-m/k$) | one of two | §3.5 |

The valuation primitives come from one distribution $X=x+\varepsilon$, $\varepsilon\sim N(0,\sigma^2)$:
`primitives(x, sd, d, c, g)` in `game/src/kernel/primitives.ts` returns $(u,D,q,\pi)$, with $d=\infty$ for a binding reservation ($\pi=0$, $u=x-c$). Here $x=V-p$ is the expected surplus over the launch price, $\sigma$ the buyer's uncertainty that waiting resolves, $d$ the deposit, $c$ the commitment cost, $g\ge0$ the spot-market price premium.

`validateParams` rejects anything outside these ranges. Assumption 1 ($A_k<1$) is not enforced: with heavy re-offering ($\chi\pi$ large) the kernel clips $A$ to 1, exactly as the reference does.

## 2. Derived quantities and functions

| Quantity | Code | Definition |
|---|---|---|
| Allocation probability $Q(m)$ | `allocProb` | $\min\{1,k/m\}$, $Q(0)=1$ |
| Spot availability $A(m)$ | `availability` | `ration`: $\min\{1,\frac{k-(1-\chi\pi)\hat m}{q(1-\hat m)}\}$ clipped to $[0,1]$, $\hat m=\min\{m,k\}$; `linear`: $(1-\hat m/k)^+$ |
| Display $s(m;k)$ | `displaySignal` | per format above |
| Advantage $\Delta(m)$ | `delta` | $Q(m)[u-DA(m)]-c_0+a\,s(m;k)$ |
| Apply probability $F(m)$ | `applyProb` | $\sigma(\beta\Delta(m))$, $\sigma(x)=\tfrac12(1+\tanh\tfrac x2)$ (overflow-safe) |
| $H(m)$ | `H` | $\operatorname{logit}(m)/\beta-\Delta(m)$, for $0<m<1$ |
| Rationing boundary $\bar m$ | `slackBoundary` | $(k-q)/(1-\chi\pi-q)$ if in $(0,k)$, else none |
| $A_k$, $\ell$ | `availabilityAtCapacity` | $A$ at $k$, and $-A'(k^-)$ |
| Equilibrium set | `equilibria` | all $m^*$ with $H(m^*)=0$, with stability ($H$ crosses from below) |
| Finite chain | `birthDeath`, `logStationary` | rates and stationary law of the buyer dynamics (Section 5) |

## 3. Regions of the application share

| Case | $Q$ | $A$ | $\Delta$ |
|---|---|---|---|
| $m=0$ | 1 | 1 (`ration`, if $q\le k$) | $u-D-c_0+a\,s(0)$ |
| $0<m\le\bar m$ (slack) | 1 | 1 | $u-D-c_0+a\,s(m)$ |
| $\bar m<m<k$ (rationed) | 1 | falling | $u-DA(m)-c_0+a\,s(m)$ |
| $m=k$ | 1 | $A_k$ | $\tilde u-c_0+a\,s_k$, $\tilde u=u-DA_k$ |
| $k<m<1$ (oversubscribed) | $k/m$ | $A_k$ | $\frac km\tilde u-c_0+a\,s(m)$ |
| $m=1$ | $k$ | $A_k$ | $k\tilde u-c_0+a\,s(1)$ |

$\Delta$ is continuous at $k$ (tested) and has kinks at $\bar m$ and $k$.

## 4. Applications, allocations, completions

These are three different counts and are never merged.

| Stage | Mean field | Finite launch ($N$ buyers, $K$ units, $k=K/N$) |
|---|---|---|
| Applications | share $m$ | $n$ applicants when the window closes |
| Allocations (reserved at launch) | $\hat m=\min\{m,k\}$ | $\min\{n,K\}$ by uniform lottery among applicants |
| Unsuccessful applicants | $m-\hat m$ | $n-\min\{n,K\}$; they go to the spot market like waiters |
| Completions | $(1-\pi)\hat m$ | each allocation completes unless its holder cancels (prob. $\pi$) |
| Cancelled units re-offered | $\chi\pi\hat m$ | (M2) |

M1 uses binding reservations ($d=\infty$, so $\pi=0$): every allocation completes. The stages are still kept separate in the data so that deposits and cancellations (M2) slot in without restructuring.

## 5. Buyer dynamics (FE-004)

The equilibrium solver (`equilibria`) and the buyer simulation (`game/src/sim/revision.ts`) are separate components.

**Adjustment process** (the one `meanfield.birth_death` specifies): each of $N$ buyers gets revision opportunities at Poisson rate 1. At a revision she applies with probability $F(m_{\text{others}})$, $m_{\text{others}}=$ (other applicants)$/(N-1)$; applying is reversible until the window closes. The applicant count is the birth-death chain with $\text{up}_n=(N-n)F(\tfrac n{N-1})$, $\text{down}_n=n(1-F(\tfrac{n-1}{N-1}))$. The simulation is exact (Gillespie), seeded, and records every state change; the initial number of applicants $n_0$ and the window length $T$ are inputs. Nothing selects an equilibrium.

**Consequence the game must respect: metastability.** With several stable equilibria and $N$ around 100, escaping a basin takes far longer than any launch window. Which mood a launch ends in is decided by the starting state, the window length and the early random draws. Tests compare simulated occupation with the exact chain restricted to the starting basin.

## 6. Mapping of the five M1 player controls (game layer, provisional)

The kernel stays pure; this mapping lives in the game layer and is **provisional pending product decisions** (Section 8).

| Control | Game variable | Model parameter(s) |
|---|---|---|
| Location | land cost; fundamental value $V$ | $x=V-p$ (via $V$) |
| Construction quality | construction cost; $V$ | $x$ (via $V$) |
| Selling price | $p$ | $x=V-p$, hence $u,D,q$ |
| Release quantity | units released $K$ of the $N=100$ buyers | $k=K/N$ |
| Sales visibility | live counter on/off (and later its format) | $\omega$, hence $a=\omega J$; `signal` |

Structural parameters $\beta$, $J$, $\sigma$, $c$, $c_0$, $g$, $d$ are not player controls; they live in the developer/research panel. In M1, $d=\infty$, $\chi=0$.

## 7. Recorded discrepancies

| # | Where | What | Impact | Proposed resolution |
|---|---|---|---|---|
| D1 | `abm/fomo_abm/theory.py`, used by `LaunchABM` and parts of `CityLaunchABM` | Implements the **v0.2** rule: linear availability $1-m/k$, no $c_0$, no $\chi,\pi$. Docstring also defines `a = u - D`, which clashes with v0.3's $a=\omega J$. | `LaunchABM` docks to v0.2, not v0.3. The game does **not** use it. | Game docks to `meanfield.py`. Owner to decide whether to update `LaunchABM` to v0.3 or label it v0.2. |
| D2 | `LaunchABM` vs `meanfield.birth_death` | Two different adjustment processes: discrete ticks with a share $\alpha$ revising vs continuous-time asynchronous revision. | Same equilibria; different transition speeds. | Game uses the continuous-time chain because its exact law is known and testable. |
| D3 | Model doc §3.10 table | Prints $A=0.4597$ at $m=0.4806$; the exact value is $0.459761$ (0.4598 rounded). Python and TS agree. | Cosmetic. | Correct the table in the next doc revision. |
| D4 | Finite market | Capacity uses $k=K/N$ while buyers react to $m_{\text{others}}=n/(N-1)$, as in the reference. | Order $1/N$. | Keep; matches the reference. |

## 8. Decisions needed (product)

1. Money scale: how many euros one model unit is (needed to show prices and costs).
2. How $V$ depends on location and quality, and the buyers' uncertainty $\sigma$.
3. Launch window length $T$ (revisions per buyer) and the starting applicant count $n_0$ (default 0: nobody has applied when the window opens).
4. Default display format when visibility is on (the paper compares four).
5. Default $\beta$ and $J$ for the reference calibration.

## 9. Verification (Sprint 1A)

`cd game && npm test`: 32 tests. Fixtures regenerate with `npm run fixtures` (calls `meanfield.py` directly; seed 20261214).

| Check | Scope | Result |
|---|---|---|
| $A,Q,s,F$ | 16,253 points in 1,202 parameter sets (incl. all boundaries) | max abs diff $2.2\times10^{-16}$ |
| $\Delta$, $H$ | same | $0$ and $3.6\times10^{-15}$ |
| Equilibria | 2,056 roots, 427 sets with several equilibria | same count and stability everywhere; max root diff $3.3\times10^{-16}$ |
| $u,D,q,\pi$ | 300 random $(x,\sigma,d,c,g)$, 20% binding | max abs diff $6.7\times10^{-16}$ |
| Finite chain | 5 chains, $N=100$ | rates and stationary law agree to $10^{-9}$ |
| Simulation vs exact chain | 2 monostable, 2 bistable | total variation $<0.03$ (bistable: within the starting basin) |
| Worked example | doc §3.10 | 6.9% hidden; equilibria 0.088 / 0.4806 / 0.912 |
