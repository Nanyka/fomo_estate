"""
Generalised mean-field launch model (paper version).

A unit mass of buyers, a mass k < 1 of units, one launch. Each buyer applies at launch or waits.
If a share m applies, an applicant is allocated a unit with probability Q(m) = min{1, k/m}; a buyer
without a unit (waiter or unsuccessful applicant) can buy on the spot market with probability A(m).
The decision advantage of applying is

    Delta(m) = Q(m) * [u - D * A(m)] - c0 + a * s(m; k)

    u      expected surplus of an allocated applicant (net of commitment cost, after the
           cancellation option; see `allocated_surplus`)
    D      option value of buying later, conditional on a unit being available
    A(m)   spot-market availability, nonincreasing on [0, k] and constant (= A_k) on [k, 1]
             "linear"  reduced-form benchmark:  A = (1 - m/k)^+
             "ration"  uniform rationing:       A = min{1, K(m) / (q (1 - min(m,k)))},
                       K(m) = k - (1 - chi*pi) min(m,k)
                       q   probability that a buyer wants a unit after learning her value
                       pi  probability that an allocated applicant cancels
                       chi share of cancelled units that is re-offered on the spot market
    c0     unconditional application cost
    a      omega * J, visibility times sensitivity to the displayed statistic
    s      displayed demand statistic
             "apps"          application count        s = m
             "sales"         reserved-unit count      s = min(m, k)
             "ratio"         subscription ratio       s = m / k
             "ratio_capped"  share of units reserved  s = min(m / k, 1)

Choice is logit with precision beta; an equilibrium solves m = sigmoid(beta * Delta(m)),
equivalently H(m) := L(m) - Delta(m) = 0 with L(m) = logit(m)/beta.  An equilibrium is stable under
dm/dt = F(m) - m iff H crosses zero from below.
"""
from __future__ import annotations

from dataclasses import dataclass, replace

import numpy as np
from scipy.special import ndtr

SIGNALS = ("apps", "sales", "ratio", "ratio_capped")


@dataclass(frozen=True)
class MF:
    u: float = 0.1
    D: float = 1.6
    k: float = 0.8
    a: float = 1.0            # omega * J
    beta: float = 2.0
    avail: str = "linear"     # "linear" | "ration"
    q: float = 0.6            # only used when avail == "ration"
    signal: str = "apps"      # one of SIGNALS
    c0: float = 0.0           # unconditional application cost
    chi: float = 0.0          # share of cancelled units re-offered (avail == "ration")
    pi: float = 0.0           # cancellation probability of an allocated applicant

    def with_(self, **kw) -> "MF":
        return replace(self, **kw)


def sigmoid(x):
    return 0.5 * (1.0 + np.tanh(0.5 * np.asarray(x, dtype=float)))


def availability(m, p: MF):
    m = np.asarray(m, dtype=float)
    mm = np.minimum(m, p.k)
    if p.avail == "linear":
        A = 1.0 - mm / p.k
    elif p.avail == "ration":
        A = (p.k - (1.0 - p.chi * p.pi) * mm) / np.maximum(p.q * (1.0 - mm), 1e-300)
    else:
        raise ValueError(p.avail)
    return np.clip(A, 0.0, 1.0)


def signal(m, p: MF):
    m = np.asarray(m, dtype=float)
    if p.signal == "apps":
        return m
    if p.signal == "sales":
        return np.minimum(m, p.k)
    if p.signal == "ratio":
        return m / p.k
    if p.signal == "ratio_capped":
        return np.minimum(m / p.k, 1.0)
    raise ValueError(p.signal)


def alloc_prob(m, p: MF):
    m = np.asarray(m, dtype=float)
    return np.minimum(1.0, p.k / np.maximum(m, 1e-300))


def delta(m, p: MF):
    m = np.asarray(m, dtype=float)
    return alloc_prob(m, p) * (p.u - p.D * availability(m, p)) - p.c0 + p.a * signal(m, p)


def H(m, p: MF):
    m = np.asarray(m, dtype=float)
    return (np.log(m) - np.log1p(-m)) / p.beta - delta(m, p)


def slack_boundary(p: MF):
    """Largest m below which the spot market is not rationed (A = 1), or None."""
    if p.avail != "ration":
        return None
    den = 1.0 - p.chi * p.pi - p.q
    if den <= 0:
        return None
    ms = (p.k - p.q) / den
    return ms if 0.0 < ms < p.k else None


def _zgrid(p: MF, n: int):
    """Grid in log-odds z = logit(m): uniform in m, plus far tails, refined at the kinks."""
    base = np.linspace(0.0, 1.0, n)[1:-1]
    kinks = [p.k]
    if slack_boundary(p) is not None:
        kinks.append(slack_boundary(p))
    near = np.concatenate([x + np.linspace(-1e-3, 1e-3, 201) for x in kinks])
    mg = np.concatenate([base, near, kinks])
    mg = mg[(mg > 0) & (mg < 1)]
    zmax = 50.0 + p.beta * (abs(p.u) + p.D + p.c0 + abs(p.a) * max(1.0, 1.0 / p.k))
    tails = np.linspace(8.0, zmax, 600)
    return np.unique(np.concatenate([np.log(mg) - np.log1p(-mg), tails, -tails]))


def _Hz(z, p: MF):
    return z / p.beta - delta(sigmoid(z), p)


def equilibria(p: MF, n: int = 40_001):
    """All equilibria as a list of (m, stable) sorted by m."""
    g = _zgrid(p, n)
    h = _Hz(g, p)
    out = []
    sgn = np.sign(h)
    for i in np.where(sgn[:-1] * sgn[1:] < 0)[0]:
        lo, hi = g[i], g[i + 1]
        slo = sgn[i]
        for _ in range(80):
            mid = 0.5 * (lo + hi)
            if np.sign(_Hz(mid, p)) == slo:
                lo = mid
            else:
                hi = mid
        out.append((float(sigmoid(0.5 * (lo + hi))), bool(slo < 0)))      # H goes - to +  => stable
    for i in np.where(sgn == 0)[0]:                     # a grid point that is exactly an equilibrium
        st = 0 < i < len(g) - 1 and sgn[i - 1] < 0 < sgn[i + 1]
        out.append((float(sigmoid(g[i])), bool(st)))
    return sorted(out)


def stable(p: MF):
    return [m for m, s in equilibria(p) if s]


def material_welfare(m, p: MF):
    """Expected material payoff per buyer (experienced utility; the peer term is excluded)."""
    m = np.asarray(m, dtype=float)
    mm = np.minimum(m, p.k)
    return mm * p.u + (1.0 - mm) * p.D * availability(m, p) - p.c0 * m


def allocated_surplus(x, sd, d, c=0.0):
    """u_d = E[max(x + eps, -d)] - c with eps ~ N(0, sd^2): surplus of an allocated applicant who
    may cancel after learning eps by forfeiting the deposit d.  x = V - p.
    d = inf gives x - c (binding); d = 0 gives the option value G - c."""
    if np.isinf(d):
        return x - c
    z = (x + d) / sd
    return -d + sd * (np.exp(-0.5 * z * z) / np.sqrt(2 * np.pi)) + (x + d) * ndtr(z) - c


def option_value(x, sd):
    """G = E[(x + eps)^+]."""
    return allocated_surplus(x, sd, 0.0)


def want_prob(x, sd):
    """q = Pr(x + eps > 0)."""
    return float(ndtr(x / sd))


def cancel_prob(x, sd, d):
    """pi = Pr(x + eps < -d)."""
    return 0.0 if np.isinf(d) else float(ndtr(-(x + d) / sd))


def primitives(x, sd, d, c=0.0, g=0.0):
    """(u, D, q, pi) from one valuation distribution: X = x + eps, eps ~ N(0, sd^2); launch price
    premium g >= 0 on the spot market."""
    return (float(allocated_surplus(x, sd, d, c)), float(option_value(x - g, sd)),
            want_prob(x - g, sd), cancel_prob(x, sd, d))


# ------------------------------------------------------------------ closed forms used in the paper
def L(m, beta):
    return (np.log(m) - np.log1p(-m)) / beta


def signal_at_capacity(p: MF):
    """(s_k, s'_-, s'_+): the displayed statistic and its one-sided slopes at m = k."""
    return {"apps": (p.k, 1.0, 1.0), "sales": (p.k, 1.0, 0.0),
            "ratio": (1.0, 1.0 / p.k, 1.0 / p.k), "ratio_capped": (1.0, 1.0 / p.k, 0.0)}[p.signal]


def availability_at_capacity(p: MF):
    """(A_k, ell): availability at m = k and ell = -A'(k-)."""
    if p.avail == "linear":
        return 0.0, 1.0 / p.k
    Ak = p.chi * p.pi * p.k / (p.q * (1.0 - p.k))
    if Ak >= 1.0:
        return 1.0, 0.0
    return Ak, (1.0 - p.chi * p.pi - p.k) / (p.q * (1.0 - p.k) ** 2)


def capacity_fold(p: MF):
    """Capacity-boundary (nonsmooth) fold.  Returns a dict with
        b       = D A_k - u   (shortfall of an allocation relative to the residual spot market)
        a_star  = (L_k + c0 + b) / s_k      : m = k is an equilibrium iff a = a_star
        left    = B_k - D ell - a_star s'_- : slope of H at k from the left at a_star
        right   = B_k - b/k  - a_star s'_+  : slope of H at k from the right at a_star
        fold    = left < 0 < right
    """
    sk, sl, sr = signal_at_capacity(p)
    Ak, ell = availability_at_capacity(p)
    b = p.D * Ak - p.u
    Bk = 1.0 / (p.beta * p.k * (1.0 - p.k))
    a_star = (L(p.k, p.beta) + p.c0 + b) / sk
    left = Bk - p.D * ell - a_star * sl
    right = Bk - b / p.k - a_star * sr
    return {"b": b, "a_star": a_star, "B_k": Bk, "left": left, "right": right, "fold": bool(left < 0 < right)}


def rush_threshold(k, b, beta, r, signal="apps", c0=0.0, n=200_001):
    """a_c: smallest a = omega*J for which an equilibrium with m >= r >= k exists when the net
    surplus of an allocation is -b < 0."""
    m = np.linspace(r, 1.0, n)[:-1]
    N = L(m, beta) + c0 + k * b / m
    s = {"apps": m, "sales": np.full_like(m, k), "ratio": m / k, "ratio_capped": np.ones_like(m)}[signal]
    return float((N / s).min())


def signal_slope(m, p: MF):
    """ds/dm away from m = k."""
    below = m < p.k
    return {"apps": 1.0, "sales": 1.0 if below else 0.0, "ratio": 1.0 / p.k,
            "ratio_capped": 1.0 / p.k if below else 0.0}[p.signal]


def rationing_fold(p: MF):
    """Nonsmooth fold at the onset of spot-market rationing (uniform rationing, q < k).
        m_bar   = (k - q) / (1 - chi*pi - q)            : A = 1 below, A < 1 above
        a_dag   = (L(m_bar) + c0 + D - u) / s(m_bar)    : m = m_bar is an equilibrium iff a = a_dag
        tau_m   = B(m_bar) - a_dag s'(m_bar)            : slope of H from the left
        tau_p   = D ell_bar + a_dag s'(m_bar) - B(m_bar): minus the slope of H from the right
        fold    = tau_m > 0 and tau_p > 0  (calm and unstable equilibria collide and vanish as a rises)
    Returns None when there is no slack region.
    """
    mb = slack_boundary(p)
    if mb is None:
        return None
    s = float(signal(mb, p)); sp = signal_slope(mb, p)
    B = 1.0 / (p.beta * mb * (1.0 - mb))
    ell = (1.0 - p.chi * p.pi - p.k) / (p.q * (1.0 - mb) ** 2)
    a_dag = (L(mb, p.beta) + p.c0 + p.D - p.u) / s
    tau_m = B - a_dag * sp
    tau_p = p.D * ell + a_dag * sp - B
    return {"m_bar": mb, "a_dag": a_dag, "s_bar": s, "tau_minus": tau_m, "tau_plus": tau_p,
            "fold": bool(tau_m > 0 and tau_p > 0)}


# ------------------------------------------------------------------ finite population: exact birth-death chain
def birth_death(p: MF, N: int):
    """Asynchronous revision: every buyer receives revision opportunities at rate 1 and then applies with
    probability sigma(beta*Delta(share of the others)).  The number registered n is a birth-death chain with
        up[n]   = (N - n) F(n/(N-1)),      down[n] = n (1 - F((n-1)/(N-1))).
    """
    n = np.arange(N + 1, dtype=float)
    F_up = sigmoid(p.beta * delta(np.clip(n / (N - 1), 0, 1), p))
    F_dn = sigmoid(p.beta * delta(np.clip((n - 1) / (N - 1), 0, 1), p))
    return (N - n) * F_up, n * (1.0 - F_dn)


def log_stationary(p: MF, N: int):
    up, dn = birth_death(p, N)
    lp = np.concatenate([[0.0], np.cumsum(np.log(up[:-1]) - np.log(dn[1:]))])
    return lp - np.logaddexp.reduce(lp)


def mean_first_passage(p: MF, N: int, target: int, start: int = 0):
    """Expected time for n to first reach `target` from `start` < target (time unit: one revision per buyer)."""
    up, dn = birth_death(p, N)
    lp = np.concatenate([[0.0], np.cumsum(np.log(up[:-1]) - np.log(dn[1:]))])
    cum = np.logaddexp.accumulate(lp)                       # log sum_{i<=j} pi_i
    j = np.arange(start, target)
    return float(np.exp(np.logaddexp.reduce(cum[j] - lp[j] - np.log(up[j]))))


def hit_probability(p: MF, N: int, target: int, horizon: float):
    """P(n reaches `target` within `horizon` | n_0 = n) for n = 0..target-1 (backward equation, implicit solver)."""
    from scipy.integrate import solve_ivp
    up, dn = birth_death(p, N)
    M = target
    u_, d_ = up[:M], dn[:M]

    def rhs(_, h):
        out = -(u_ + d_) * h
        out[:-1] += u_[:-1] * h[1:]
        out[-1] += u_[-1]                                   # absorbed at M with value 1
        out[1:] += d_[1:] * h[:-1]
        return out

    from scipy.sparse import diags
    jac = diags([d_[1:], -(u_ + d_), u_[:-1]], [-1, 0, 1], format="csc")
    sol = solve_ivp(rhs, (0.0, horizon), np.zeros(M), method="BDF", jac=jac, rtol=1e-6, atol=1e-9, t_eval=[horizon])
    return np.clip(sol.y[:, -1], 0.0, 1.0)


def close_probability(p: MF, N: int, target: int, horizon: float, start: int = 0):
    """P(n_T >= target | n_0 = start): the launch is at or above `target` when it closes (forward equation)."""
    from scipy.integrate import solve_ivp
    from scipy.sparse import diags
    up, dn = birth_death(p, N)
    G = diags([up[:-1], -(up + dn), dn[1:]], [-1, 0, 1], format="csc")     # dp/dt = G p (columns = from-state)
    p0 = np.zeros(N + 1); p0[start] = 1.0
    sol = solve_ivp(lambda _, y: G @ y, (0.0, horizon), p0, method="BDF", jac=G, rtol=1e-7, atol=1e-10, t_eval=[horizon])
    return float(np.clip(sol.y[target:, -1].sum(), 0.0, 1.0))


def passage_time(p: MF, to: float | None = None, n: int = 20_001):
    """Deterministic time for m' = F(m) - m to travel from 0 to `to` (default k); inf if the drift vanishes on the way.

    Adaptive quadrature with break points clustered at the rationing boundary, where the drift has its bottleneck."""
    import warnings
    from scipy.integrate import quad
    to = p.k if to is None else to
    grid = np.linspace(0.0, to, n)
    if np.any(sigmoid(p.beta * delta(grid, p)) - grid <= 0):
        return float("inf")
    mb = slack_boundary(p) if p.avail == "ration" else None
    pts = []
    if mb is not None and 0 < mb < to:
        pts = sorted({mb} | {mb + sg * 10.0 ** -j for j in range(2, 10) for sg in (-1, 1) if 0 < mb + sg * 10.0 ** -j < to})
    f = lambda m: 1.0 / (sigmoid(p.beta * delta(np.array([m]), p))[0] - m)
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        return float(quad(f, 0.0, to, points=pts or None, limit=2000, epsabs=1e-9, epsrel=1e-10)[0])


def horizon_threshold(p: MF, horizon: float, lo: float, hi: float):
    """a_T: the social weight at which the deterministic passage time to capacity equals the horizon."""
    from scipy.optimize import brentq
    return float(brentq(lambda a: min(passage_time(p.with_(a=a)), 1e6) - horizon, lo, hi, xtol=1e-7))


def potential_barrier(p: MF):
    """beta * integral of H between the calm and the unstable equilibrium: N^{-1} log of the escape time."""
    eq = equilibria(p)
    if len(eq) < 3:
        return None
    m = np.linspace(eq[0][0], eq[1][0], 200_001)
    h = H(m, p)
    return float(p.beta * np.sum((h[1:] + h[:-1]) * np.diff(m)) / 2.0)


def threshold_map(m, p: MF):
    """h(m) = [L(m) - Q(m)(u - D A(m)) + c0] / s(m;k): m is an equilibrium iff a = h(m)."""
    p0 = p.with_(a=0.0)
    return H(m, p0) / signal(m, p)
