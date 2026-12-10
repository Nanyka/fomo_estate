"""
Agent-based launch-day models.

LaunchABM      : N individual buyers, identical plots. Built to "dock" with the
                 mean-field theory (docs/theory/fomo_launch_model.md): same decision
                 rule, but a finite crowd, random revision timing and sampling noise.

CityLaunchABM  : the first extension. Plots sit on a city grid and differ in
                 desirability (a Zeus/Caesar-style field from amenities and nuisances).
                 Each buyer targets her favourite plot and reacts to the crowd she sees
                 AROUND that plot ("spatial FOMO", on the buyer side).

Timeline of a launch (both models)
    1. Registration phase, ticks t = 0..T-1. Each tick a random fraction `alpha` of buyers
       reconsider. A reconsidering buyer registers (commits to buy at launch) with
       probability sigmoid(beta_i * Delta_i), where Delta_i is the theory's advantage of
       buying now, evaluated at the crowd share she currently observes. Registered buyers
       may also drop out when they reconsider (registration is a refundable intention
       until launch).
    2. Launch: registrants are served in random order (a lottery if oversubscribed).
    3. Later: buyers who waited buy what is left (only if worth it to them).
"""
from __future__ import annotations

from dataclasses import dataclass, field

import numpy as np

from .theory import advantage, sigmoid


# --------------------------------------------------------------------------------------
# 1. Docking model: identical plots
# --------------------------------------------------------------------------------------
@dataclass
class LaunchParams:
    N: int = 1000            # buyers
    k: float = 0.8           # plots per buyer
    u: float = 0.1           # launch surplus V - p - c
    D: float = 1.6           # value of waiting (delta * G)
    omega: float = 1.0       # visibility of the live purchase feed
    J: float = 1.0           # behavioral FOMO weight
    beta: float = 2.0        # choice sharpness
    alpha: float = 0.1       # share of buyers who reconsider each tick


class LaunchABM:
    def __init__(self, p: LaunchParams, m0: float = 0.0, seed: int = 0):
        self.p = p
        self.rng = np.random.default_rng(seed)
        self.reg = self.rng.random(p.N) < m0          # registered (= will buy at launch)
        self.history: list[float] = [self.share()]

    def share(self) -> float:
        return float(self.reg.mean())

    def step(self):
        p, N = self.p, self.p.N
        R = self.reg.sum()
        m_others = (R - self.reg) / (N - 1)           # what each buyer sees: everyone else
        revise = self.rng.random(N) < p.alpha
        prob = sigmoid(p.beta * advantage(m_others[revise], p.u, p.D, p.k, p.omega, p.J))
        self.reg[revise] = self.rng.random(revise.sum()) < prob
        self.history.append(self.share())

    def run(self, T: int) -> np.ndarray:
        for _ in range(T):
            self.step()
        return np.array(self.history)

    def expected_payoffs(self) -> dict:
        """Expected material payoff per buyer at launch (theory's accounting)."""
        p, m = self.p, self.share()
        buy = p.u * min(1.0, p.k / max(m, 1e-12))     # lottery if oversubscribed
        wait = p.D * max(0.0, 1.0 - m / p.k)          # preferred plot still free (A2)
        return {"m": m, "payoff_registrant": buy, "payoff_waiter": wait,
                "mean_payoff": m * buy + (1 - m) * wait}


# --------------------------------------------------------------------------------------
# 2. City model: heterogeneous plots on a grid
# --------------------------------------------------------------------------------------
@dataclass
class CityParams:
    grid: int = 24                 # city is grid x grid cells
    N: int = 600                   # buyers
    n_amenities: int = 4           # temples / parks: raise desirability nearby
    n_nuisances: int = 2           # workshops / industry: lower desirability nearby
    amenity_range: float = 4.0     # distance decay (cells)
    nuisance_range: float = 3.0
    v0: float = 1.0                # base value of any plot
    taste_mean: float = 1.0        # mean weight a buyer puts on desirability
    taste_sd: float = 0.3          # log-sd of that weight across buyers
    eps_sd: float = 0.15           # idiosyncratic plot-buyer match value
    price_base: float = 1.0        # developer price schedule: base + step * tier
    price_step: float = 0.35
    price_tiers: int = 3           # coarse tiers -> best plots of each tier are underpriced
    price_markup: float = 0.0      # add to every price (positive = overpriced launch)
    commit_cost: float = 0.0       # c: cost of committing at launch
    D: float = 0.25                # perceived value of waiting
    omega: float = 1.0             # visibility of the live purchase feed / map activity
    J: float = 0.8                 # behavioral FOMO weight
    beta: float = 8.0              # choice sharpness
    alpha: float = 0.1             # share reconsidering per tick
    fomo_radius: float = 3.0       # how far a buyer looks around her target plot
    later_info_sd: float = 0.15    # uncertainty resolved by waiting (realized later)
    seed: int = 0


class CityLaunchABM:
    def __init__(self, p: CityParams):
        self.p = p
        rng = self.rng = np.random.default_rng(p.seed)
        g = p.grid
        cells = np.array([(x, y) for x in range(g) for y in range(g)], dtype=float)

        # --- city layout: amenities, nuisances, residential plots ---------------------
        idx = rng.permutation(len(cells))
        self.amenities = cells[idx[: p.n_amenities]]
        self.nuisances = cells[idx[p.n_amenities: p.n_amenities + p.n_nuisances]]
        self.plots = cells[idx[p.n_amenities + p.n_nuisances:]]
        K = self.K = len(self.plots)
        self.k = K / p.N

        def decay(points, rng_, centers):
            d = np.linalg.norm(points[:, None, :] - centers[None, :, :], axis=2)
            return np.exp(-d / rng_).sum(axis=1)

        raw = decay(self.plots, p.amenity_range, self.amenities) - decay(self.plots, p.nuisance_range, self.nuisances)
        self.desir = (raw - raw.min()) / (raw.max() - raw.min())           # 0..1, Zeus-style field

        # --- developer price schedule: coarse tiers by desirability --------------------
        edges = np.quantile(self.desir, np.linspace(0, 1, p.price_tiers + 1)[1:-1])
        self.tier = np.searchsorted(edges, self.desir)
        self.price = p.price_base + p.price_step * self.tier + p.price_markup

        # --- buyers -----------------------------------------------------------------------
        self.taste = p.taste_mean * rng.lognormal(0.0, p.taste_sd, p.N)
        self.value = p.v0 + self.taste[:, None] * self.desir[None, :] + rng.normal(0, p.eps_sd, (p.N, K))
        self.surplus = self.value - self.price[None, :] - p.commit_cost           # u_ij
        self.target = self.surplus.argmax(axis=1)                                 # favourite plot
        self.u_best = self.surplus[np.arange(p.N), self.target]

        # --- spatial neighbourhoods for "what a buyer sees around her plot" -------------
        dist = np.linalg.norm(self.plots[:, None, :] - self.plots[None, :, :], axis=2)
        W = np.exp(-dist / p.fomo_radius)
        self.W = W / W.sum(axis=1, keepdims=True)

        self.reg = np.zeros(p.N, dtype=bool)
        self.reg_tick = np.full(p.N, -1)
        self.t = 0
        self.history: list[float] = [0.0]

    # local crowd share around each plot, scaled so its plot-average equals the global share m
    def local_share(self) -> np.ndarray:
        n_per_plot = np.bincount(self.target[self.reg], minlength=self.K).astype(float)
        return self.k * (self.W @ n_per_plot)

    def step(self):
        p = self.p
        m_loc = self.local_share()[self.target]                    # each buyer looks around her plot
        own = self.reg * self.k * self.W[self.target, self.target]  # remove own contribution
        m_seen = np.maximum(m_loc - own, 0.0)
        revise = self.rng.random(p.N) < p.alpha
        delta = advantage(m_seen[revise], self.u_best[revise], p.D, self.k, p.omega, p.J)
        new = self.rng.random(revise.sum()) < sigmoid(p.beta * delta)
        idx = np.where(revise)[0]
        first = idx[new & ~self.reg[idx]]
        self.reg_tick[first[self.reg_tick[first] < 0]] = self.t
        self.reg[idx] = new
        self.t += 1
        self.history.append(float(self.reg.mean()))

    def run(self, T: int):
        for _ in range(T):
            self.step()
        return np.array(self.history)

    def launch(self) -> dict:
        """Allocate plots: registrants first (random order), then waiters later. Material payoffs."""
        p, rng = self.p, self.rng
        available = np.ones(self.K, dtype=bool)
        owner = np.full(self.K, -1)
        payoff = np.zeros(p.N)
        got = np.zeros(p.N, dtype=bool)

        for i in rng.permutation(np.where(self.reg)[0]):               # launch: committed buyers
            if not available.any():
                break
            s = np.where(available, self.surplus[i], -np.inf)
            j = int(s.argmax())
            available[j] = False; owner[j] = i; got[i] = True
            payoff[i] = self.surplus[i, j]                              # committed: takes best left

        later_value = self.value + rng.normal(0, p.later_info_sd, self.value.shape)  # info revealed
        for i in rng.permutation(np.where(~self.reg)[0]):              # later: waiters buy if worth it
            s = np.where(available, later_value[i] - self.price, -np.inf)
            j = int(s.argmax())
            if s[j] > 0:
                available[j] = False; owner[j] = i; got[i] = True
                payoff[i] = later_value[i, j] - self.price[j]

        reg_plots = owner >= 0
        launch_sold = np.zeros(self.K, dtype=bool)
        launch_sold[[j for j in range(self.K) if owner[j] >= 0 and self.reg[owner[j]]]] = True
        return {
            "registered_share": float(self.reg.mean()),
            "mean_buyer_payoff": float(payoff.mean()),
            "registrant_payoff": float(payoff[self.reg].mean()) if self.reg.any() else float("nan"),
            "share_registrants_losing": float((payoff[self.reg] < 0).mean()) if self.reg.any() else 0.0,
            "developer_revenue": float(self.price[reg_plots].sum()),
            "plots_sold_share": float(reg_plots.mean()),
            "owner": owner, "launch_sold": launch_sold, "payoff": payoff,
        }
