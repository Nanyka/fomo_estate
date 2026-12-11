"""
Mean-field theory from docs/theory/fomo_launch_model.md, used as the benchmark
that the agent-based model must reproduce ("docking").

Notation (same as the theory document):
    u      net launch surplus  V - p - c
    D      discounted option value of waiting  delta * G
    k      plots per buyer, 0 < k < 1
    omega  visibility of peer purchases, 0..1
    J      behavioral FOMO weight (peer regret + status)
    beta   choice sharpness of the logit rule
    a = u - D,   S = D/k + omega*J
"""
from __future__ import annotations

import numpy as np


def sigmoid(x):
    return 0.5 * (1.0 + np.tanh(0.5 * np.asarray(x, dtype=float)))  # overflow-safe


def advantage(m, u, D, k, omega, J):
    """Delta(m): advantage of buying (registering) now when a share m of buyers buys now.

    Works element-wise; any argument may be a numpy array (one value per agent).
    Region 1 (m <= k): u - D(1 - m/k) + omega J m
    Region 2 (m >  k): (k/m) u + omega J m            (oversubscribed -> lottery)
    """
    m = np.asarray(m, dtype=float)
    m_safe = np.maximum(m, 1e-12)
    region1 = u - D * (1.0 - m / k) + omega * J * m
    region2 = (k / m_safe) * u + omega * J * m
    return np.where(m <= k, region1, region2)


def advantage2(m_r, m_b, u, D, k, omega, J):
    """Delta with the two channels fed by DIFFERENT crowd measures.

    m_r : crowd share driving the rational (stock-out) channel and the lottery odds
    m_b : crowd share driving the behavioral (peer-regret) channel
    advantage(m, ...) == advantage2(m, m, ...).
    """
    m_r = np.asarray(m_r, dtype=float)
    m_b = np.asarray(m_b, dtype=float)
    m_safe = np.maximum(m_r, 1e-12)
    region1 = u - D * (1.0 - m_r / k) + omega * J * m_b
    region2 = (k / m_safe) * u + omega * J * m_b
    return np.where(m_r <= k, region1, region2)


def option_value(x, s):
    """E[max(x + eta, 0)], eta ~ N(0, s^2): value of buying later only if it is worth it."""
    from math import sqrt, pi
    x = np.asarray(x, dtype=float)
    if s <= 0:
        return np.maximum(x, 0.0)
    z = x / s
    pdf = np.exp(-0.5 * z * z) / sqrt(2 * pi)
    from scipy.special import ndtr
    return s * pdf + x * ndtr(z)


def response(m, beta, u, D, k, omega, J):
    """F(m) = sigmoid(beta * Delta(m)): share that wants to buy when a share m buys."""
    return sigmoid(beta * advantage(m, u, D, k, omega, J))


def _gap(m, beta, u, D, k, omega, J):
    """g(m) = F(m) - m, computed without rounding error near m = 1."""
    m = np.asarray(m, dtype=float)
    x = beta * advantage(m, u, D, k, omega, J)
    return np.where(m < 0.5, sigmoid(x) - m, (1.0 - m) - sigmoid(-x))


def fixed_points(beta, u, D, k, omega, J, n_grid=100_001):
    """All equilibria m* = F(m*) on [0,1], found by sign changes + bisection."""
    m = np.linspace(0.0, 1.0, n_grid)
    g = _gap(m, beta, u, D, k, omega, J)
    s = np.sign(g)
    roots = [float(x) for x in m[s == 0]]
    for i in np.where(s[:-1] * s[1:] < 0)[0]:
        lo, hi = m[i], m[i + 1]
        g_lo = np.sign(_gap(lo, beta, u, D, k, omega, J))
        for _ in range(60):
            mid = 0.5 * (lo + hi)
            if np.sign(_gap(mid, beta, u, D, k, omega, J)) == g_lo:
                lo = mid
            else:
                hi = mid
        roots.append(0.5 * (lo + hi))
    return sorted(roots)


def stable_fixed_points(beta, u, D, k, omega, J):
    """Equilibria where F crosses the diagonal from above (locally stable under dm/dt = F(m) - m)."""
    out = []
    for r in fixed_points(beta, u, D, k, omega, J):
        h = 1e-6
        if _gap(max(r - h, 0.0), beta, u, D, k, omega, J) >= 0 >= _gap(min(r + h, 1.0), beta, u, D, k, omega, J):
            out.append(r)
    return out
