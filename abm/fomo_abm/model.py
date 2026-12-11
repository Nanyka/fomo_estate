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

from .meanfield import allocated_surplus
from .theory import advantage, advantage2, option_value, sigmoid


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
    # --- v0.2 options (defaults reproduce v0.1 exactly) ------------------------------------
    rational_scope: str = "local"    # crowd measure for the stock-out channel: "local" | "global"
    behavioral_scope: str = "local"  # crowd measure for the peer-regret channel: "local" | "global"
    D_mode: str = "fixed"            # "fixed": D for all; "option": D_i = delta * E[max(u_i + c + eta, 0)]
    delta: float = 1.0               # discount factor used when D_mode == "option"
    deposit: float | None = None     # None: commitment binding. d >= 0: may walk away, forfeiting d
    beta_sd: float = 0.0             # log-sd of choice sharpness across buyers
    J_sd: float = 0.0                # log-sd of behavioral FOMO weight across buyers
    pricing: str = "tiers"           # "tiers" (coarse) | "continuous" (hedonic, same price range)
    signal: str = "apps"             # display: "apps" | "sales" (count capped at K) | "ratio" (m/k) | "ratio_capped"
    release: float = 1.0             # share of the residential plots offered in this launch (nested random subset)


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
        if p.release < 1.0:                                   # idx is a random permutation: a nested random subset
            self.plots = self.plots[: max(1, int(round(p.release * len(self.plots))))]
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
        if p.pricing == "continuous":
            self.price = p.price_base + p.price_step * (p.price_tiers - 1) * self.desir + p.price_markup
        else:
            self.price = p.price_base + p.price_step * self.tier + p.price_markup

        # --- buyers -----------------------------------------------------------------------
        self.taste = p.taste_mean * rng.lognormal(0.0, p.taste_sd, p.N)
        self.value = p.v0 + self.taste[:, None] * self.desir[None, :] + rng.normal(0, p.eps_sd, (p.N, K))
        self.surplus = self.value - self.price[None, :] - p.commit_cost           # u_ij
        self.target = self.surplus.argmax(axis=1)                                 # favourite plot
        self.u_best = self.surplus[np.arange(p.N), self.target]
        # surplus conditional on allocation, as the buyer perceives it when she can cancel later
        self.u_dec = self.u_best if p.deposit is None else allocated_surplus(
            self.u_best + p.commit_cost, p.later_info_sd, p.deposit, p.commit_cost)

        # --- spatial neighbourhoods for "what a buyer sees around her plot" -------------
        dist = np.linalg.norm(self.plots[:, None, :] - self.plots[None, :, :], axis=2)
        W = np.exp(-dist / p.fomo_radius)
        self.W = W / W.sum(axis=1, keepdims=True)

        # --- v0.2: per-buyer waiting value and heterogeneous psychology ------------------
        if p.D_mode == "option":
            self.D_i = p.delta * option_value(self.u_best + p.commit_cost, p.later_info_sd)
        else:
            self.D_i = np.full(p.N, p.D)
        self.beta_i = p.beta * (rng.lognormal(-0.5 * p.beta_sd**2, p.beta_sd, p.N) if p.beta_sd > 0 else np.ones(p.N))
        self.J_i = p.J * (rng.lognormal(-0.5 * p.J_sd**2, p.J_sd, p.N) if p.J_sd > 0 else np.ones(p.N))

        self.reg = np.zeros(p.N, dtype=bool)
        self.reg_tick = np.full(p.N, -1)
        self.t = 0
        self.history: list[float] = [0.0]

    # local crowd share around each plot, scaled so its plot-average equals the global share m
    def local_share(self) -> np.ndarray:
        n_per_plot = np.bincount(self.target[self.reg], minlength=self.K).astype(float)
        # numpy+Accelerate (macOS) raises spurious floating-point flags in matmul; inputs are finite
        with np.errstate(all="ignore"):
            return self.k * (self.W @ n_per_plot)

    def step(self):
        p = self.p
        m_loc = self.local_share()[self.target]                    # each buyer looks around her plot
        own = self.reg * self.k * self.W[self.target, self.target]  # remove own contribution
        m_seen = np.maximum(m_loc - own, 0.0)
        m_glob = (self.reg.sum() - self.reg) / (p.N - 1)           # city-wide share of others
        m_r = m_seen if p.rational_scope == "local" else m_glob
        m_b = m_seen if p.behavioral_scope == "local" else m_glob
        if p.signal in ("sales", "ratio_capped"):                  # display capped at the number of plots
            m_b = np.minimum(m_b, self.k)
        if p.signal in ("ratio", "ratio_capped"):                  # display normalised by supply
            m_b = m_b / self.k
        self.m_r_last, self.m_b_last = m_r, m_b
        revise = self.rng.random(p.N) < p.alpha
        delta = advantage2(m_r[revise], m_b[revise], self.u_dec[revise], self.D_i[revise],
                           self.k, p.omega, self.J_i[revise])
        new = self.rng.random(revise.sum()) < sigmoid(self.beta_i[revise] * delta)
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
        """Close of the launch, with the timing of the theory.

        1. Lottery: registrants in random order each reserve their best remaining plot, until plots run out.
        2. Every buyer learns her later shock. A reservation is completed, or cancelled by forfeiting the deposit
           (binding if deposit is None). Cancelled plots are withheld (chi = 0).
        3. Spot market: buyers without a plot who did not cancel - waiters and unsuccessful registrants - in
           random order buy their best remaining plot if it is worth it under the later information.
        Returns material payoffs.
        """
        p, rng = self.p, self.rng
        available = np.ones(self.K, dtype=bool)
        owner = np.full(self.K, -1)
        payoff = np.zeros(p.N)
        got = np.zeros(p.N, dtype=bool)
        walked = np.zeros(p.N, dtype=bool)
        reserved = np.zeros(p.N, dtype=bool)

        # information revealed by waiting is about the buyer's own fit with the project: one shock
        # per buyer, common to all plots (as in the theory, where v = V + eps)
        later_value = self.value + rng.normal(0, p.later_info_sd, (p.N, 1))
        for i in rng.permutation(np.where(self.reg)[0]):               # 1-2: lottery, then completion or cancellation
            if not available.any():
                break
            s = np.where(available, self.surplus[i], -np.inf)
            j = int(s.argmax())
            available[j] = False; reserved[i] = True
            realized = later_value[i, j] - self.price[j] - p.commit_cost
            if p.deposit is not None and realized < -p.deposit:
                payoff[i] = -p.deposit - p.commit_cost
                walked[i] = True                                        # plot withheld from the spot market
            else:
                owner[j] = i; got[i] = True
                payoff[i] = realized

        for i in rng.permutation(np.where(~reserved)[0]):              # 3: spot market
            if not available.any():
                break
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
            "waiter_payoff": float(payoff[~self.reg].mean()) if (~self.reg).any() else float("nan"),
            "walked_share": float(walked.mean()),
            "reserved_share": float(reserved.mean()),
            "cancel_per_reservation": float(walked.sum() / max(reserved.sum(), 1)),
            "got_share": float(got.mean()),
            "owner": owner, "launch_sold": launch_sold, "payoff": payoff, "got": got,
        }
