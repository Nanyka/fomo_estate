"""
Numerical verification of every formal statement in the paper on randomly drawn parameters.
    python3 abm/experiments/verify_theory.py [n_draws]
Writes paper/results_verify.json.  Each check reports (instances tested, violations).
"""
from __future__ import annotations

import json
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
from fomo_abm.meanfield import (MF, SIGNALS, H, L, allocated_surplus, availability, availability_at_capacity,  # noqa: E402
                                capacity_fold, delta, equilibria, material_welfare, passage_time, primitives, rationing_fold,
                                rush_threshold, threshold_map,
                                signal, signal_at_capacity)

N_DRAWS = int(sys.argv[1]) if len(sys.argv) > 1 else 400
rng = np.random.default_rng(20261211)
OUT = os.path.join(HERE, "..", "..", "paper")
R: dict = {}


def draw(**fix) -> MF:
    """A random model. Rationing draws respect chi*pi <= 1-k and A_k < 1 (availability nonincreasing)."""
    k = rng.uniform(0.1, 0.9)
    avail = rng.choice(["linear", "ration"])
    q = rng.uniform(0.15, 0.95)
    chi = rng.choice([0.0, rng.uniform(0, 1)])
    pi = rng.uniform(0, 1) * min(1.0, (1 - k), q * (1 - k) / k) * 0.95
    p = MF(u=rng.uniform(-1.5, 1.5), D=rng.uniform(0, 3), k=k, a=rng.uniform(0, 4), beta=10 ** rng.uniform(-0.3, 1.2),
           avail=avail, q=q, signal=rng.choice(SIGNALS), c0=rng.choice([0.0, rng.uniform(0, 0.3)]), chi=chi, pi=pi)
    return p.with_(**fix)


def sup_slopes(p: MF):
    """(B_A, sup s' below k, sup s' above k)."""
    m = np.linspace(1e-6, p.k - 1e-9, 20001)
    A = availability(m, p)
    BA = float(np.max(-np.diff(A) / np.diff(m)))
    _, sl, sr = signal_at_capacity(p)
    return max(BA, 0.0), sl, sr


def record(name, n, bad, note=""):
    R[name] = {"tested": int(n), "violations": int(bad), "note": note}
    print(f"{name:42s} tested {n:5d}   violations {bad}")


# ---------------------------------------------------------------- P1 existence, interior, odd count, extremal stability
n = bad = 0
for _ in range(N_DRAWS):
    p = draw()
    eq = equilibria(p)
    n += 1
    ok = len(eq) >= 1 and len(eq) % 2 == 1 and eq[0][1] and eq[-1][1] and all(0 <= m <= 1 for m, _ in eq)
    ok = ok and all(eq[i][1] != eq[i + 1][1] for i in range(len(eq) - 1))
    bad += not ok
record("P1 existence/odd/extremal stable", n, bad)

# ---------------------------------------------------------------- P2 uniqueness bound
n = bad = 0
while n < N_DRAWS:
    p = draw()
    BA, sl, sr = sup_slopes(p)
    Ak, _ = availability_at_capacity(p)
    bneg = max(p.D * Ak - p.u, 0.0)
    if p.beta * max(p.D * BA + p.a * sl, p.a * sr + bneg / p.k) <= 4.0:
        n += 1
        bad += len(equilibria(p)) != 1
record("P2 uniqueness under slope bound", n, bad)

# ---------------------------------------------------------------- P3 no oversubscription of an overpriced launch without the social term
n = bad = 0
while n < N_DRAWS:
    p = draw(a=0.0)
    Ak, _ = availability_at_capacity(p)
    if p.u - p.D * Ak < 0:
        n += 1
        bad += any(m >= max(p.k, 0.5) for m, _ in equilibria(p))
record("P3 a=0, overpriced: m* < max(k,1/2)", n, bad)

# ---------------------------------------------------------------- T1 capacity fold (local) and the classification of crossings
n = bad = 0
n_lin = bad_lin = 0
cases = {"fold": 0, "reverse fold": 0, "persistence (stable)": 0, "persistence (unstable)": 0}
bad_class = n_class = 0
tries = 0
while n < N_DRAWS and tries < 400 * N_DRAWS:
    tries += 1
    p = draw()
    cf = capacity_fold(p)
    if cf["b"] <= 0 or cf["a_star"] <= 0 or min(abs(cf["left"]), abs(cf["right"])) < 0.05:
        continue
    sb = None if p.avail != "ration" else (p.k - p.q) / max(1 - p.chi * p.pi - p.q, 1e-9)
    if sb is not None and abs(sb - p.k) < 0.05:
        continue
    eps = 1e-4 * min(abs(cf["left"]), abs(cf["right"]))
    w = 5 * eps * signal_at_capacity(p)[0] * max(1 / abs(cf["left"]), 1 / abs(cf["right"]))   # 5 x predicted displacement

    def near(a):
        return [(m, s) for m, s in equilibria(p.with_(a=a), n=4001) if abs(m - p.k) < w]

    lo, hi = near(cf["a_star"] - eps), near(cf["a_star"] + eps)
    if cf["left"] < 0 < cf["right"]:
        kind = "fold"; okc = len(lo) == 0 and len(hi) == 2 and (not hi[0][1]) and hi[1][1] and hi[0][0] < p.k < hi[1][0]
    elif cf["left"] > 0 > cf["right"]:
        kind = "reverse fold"; okc = len(hi) == 0 and len(lo) == 2 and lo[0][1] and not lo[1][1]
    elif cf["left"] > 0 and cf["right"] > 0:
        kind = "persistence (stable)"; okc = len(lo) == 1 and len(hi) == 1 and lo[0][1] and hi[0][1] and lo[0][0] < p.k < hi[0][0]
    else:
        kind = "persistence (unstable)"; okc = len(lo) == 1 and len(hi) == 1 and not lo[0][1] and not hi[0][1] and hi[0][0] < p.k < lo[0][0]
    cases[kind] += 1; n_class += 1; bad_class += not okc
    if kind == "fold":
        n += 1; bad += not okc
        if okc:
            sk = signal_at_capacity(p)[0]
            pred = eps * sk * (1 / cf["right"] + 1 / abs(cf["left"]))
            n_lin += 1; bad_lin += abs((hi[1][0] - hi[0][0]) / pred - 1) > 0.02
record("T1 nonsmooth fold: 0 -> 2 equilibria at k", n, bad)
record("T1 linear separation of the two branches", n_lin, bad_lin, "relative error tolerance 2%")
record("T1' classification of capacity crossings", n_class, bad_class, json.dumps(cases))

# ---------------------------------------------------------------- T1 global: k >= 1/2, right slope > 0  =>  sold-out equilibrium iff a > a*
n = bad = 0
tries = 0
while n < N_DRAWS and tries < 400 * N_DRAWS:
    tries += 1
    p = draw(k=rng.uniform(0.5, 0.9))
    cf = capacity_fold(p)
    if cf["b"] <= 0 or cf["right"] <= 0.02 or cf["a_star"] <= 0:
        continue
    n += 1
    for a, expect in ((cf["a_star"] * rng.uniform(0, 0.999), 0), (cf["a_star"] * rng.uniform(1.001, 3), 1)):
        above = [(m, s) for m, s in equilibria(p.with_(a=a)) if m >= p.k]
        bad += not (len(above) == expect and all(s for _, s in above))
record("T1 global: eq. with m > k iff a > a* (k>=1/2)", n, bad)

# ---------------------------------------------------------------- C1 joint necessity (chi = 0)
n = bad = 0
tries = 0
while n < N_DRAWS and tries < 2000 * N_DRAWS:
    tries += 1
    p = draw(chi=0.0, c0=0.0, u=-rng.uniform(0.05, 1.0), beta=rng.uniform(0.5, 3))
    cf = capacity_fold(p)
    BA, sl, sr = sup_slopes(p)
    b = -p.u
    if not cf["fold"] or cf["a_star"] <= 0 or min(abs(cf["left"]), cf["right"]) < 0.05:
        continue                                                      # same non-degeneracy margin as in the T1 check
    a = cf["a_star"] + 1e-3 * min(abs(cf["left"]), cf["right"])      # the statement is local: a just above a*
    if p.beta * max(p.D * BA, b / p.k) < 4 and p.beta * max(a * sl, a * sr + b / p.k) < 4:
        n += 1
        both = equilibria(p.with_(a=a))
        bad += not (len(equilibria(p.with_(a=0.0))) == 1 and len(equilibria(p.with_(a=a, D=0.0))) == 1
                    and len(both) >= 3 and sum(s for _, s in both) >= 2)
record("C1 multiplicity needs both channels", n, bad)

# ---------------------------------------------------------------- T2 rush thresholds
n = bad = n2 = bad2 = 0
for _ in range(max(40, N_DRAWS // 5)):
    k = rng.uniform(0.1, 0.9); b = rng.uniform(0.05, 1.5); beta = 10 ** rng.uniform(-0.3, 1.3); c0 = rng.choice([0.0, 0.1])
    r = max(k, 0.5)
    th = {sg: rush_threshold(k, b, beta, r, sg, c0) for sg in SIGNALS}
    for sg in SIGNALS:                                   # brute force: an equilibrium >= r exists iff a >= a_c
        p = MF(u=-b, D=rng.uniform(0, 2), k=k, a=0.0, beta=beta, signal=sg, c0=c0, avail=rng.choice(["linear", "ration"]))
        for a, expect in ((th[sg] * 0.99, False), (th[sg] * 1.01, True)):
            n += 1
            bad += any(m >= r for m, _ in equilibria(p.with_(a=a))) != expect
    for cap, unc in (("sales", "apps"), ("ratio_capped", "ratio")):
        n2 += 1
        ratio = th[cap] / th[unc]
        bad2 += not (r / k - 1e-9 <= ratio <= 1 / k + 1e-9)
record("T2 threshold formula vs brute force", n, bad)
record("T2 capped/uncapped ratio in [r/k, 1/k]", n2, bad2)
lim = {sg: rush_threshold(0.3, 1.0, 1e5, 0.5, sg) for sg in SIGNALS}
R["T2 sharp limits (k=0.3, b=1, beta=1e5)"] = lim
print("T2 sharp limits", lim, "(theory: apps kb=0.3, sales b=1, ratio k^2 b=0.09, ratio_capped kb=0.3)")

# ---------------------------------------------------------------- T3 capacity response above capacity (chi = 0)
n = bad = 0
signs = {sg: {"u<0": [0, 0], "u>0": [0, 0]} for sg in SIGNALS}
tries = 0
while n < 2 * N_DRAWS and tries < 400 * N_DRAWS:
    tries += 1
    p = draw(chi=0.0)
    top = equilibria(p)[-1]
    if not top[1] or top[0] <= max(p.k, 0.5) + 0.02 or top[0] > 0.995 or abs(p.u) < 0.02:
        continue
    dk = 1e-6
    eq2 = equilibria(p.with_(k=p.k + dk))[-1][0]
    num = (eq2 - top[0]) / dk
    m = top[0]
    ds = {"apps": 0.0, "sales": 1.0, "ratio": -m / p.k**2, "ratio_capped": 0.0}[p.signal]
    h = 1e-6
    Hp = float((H(m + h, p) - H(m - h, p)) / (2 * h))
    formula = (p.u / m + p.a * ds) / Hp
    n += 1
    bad += abs(num - formula) > 1e-3 * (1 + abs(formula))
    key = "u<0" if p.u < 0 else "u>0"
    signs[p.signal][key][0 if num < 0 else 1] += 1
record("T3 dm*/dk formula (oversubscribed eq.)", n, bad, json.dumps(signs))
print("   signs [negative, positive] by display and sign of u:", signs)

# below capacity: more supply reduces applications at a stable under-subscribed equilibrium
n = bad = 0
tries = 0
while n < N_DRAWS and tries < 400 * N_DRAWS:
    tries += 1
    p = draw(chi=0.0)
    low = equilibria(p)[0]
    if low[0] >= p.k - 0.02 or low[0] < 1e-3:
        continue
    n += 1
    bad += equilibria(p.with_(k=p.k + 1e-5))[0][0] > low[0] + 1e-12
record("T3 below capacity: dm*/dk <= 0", n, bad)

# ---------------------------------------------------------------- P4 deposit
n = bad = n2 = bad2 = 0
for _ in range(N_DRAWS):
    x = rng.uniform(-0.8, 0.3); sd = rng.uniform(0.1, 0.8)
    ds_ = np.linspace(0, 6, 4001)
    ud = np.array([allocated_surplus(x, sd, d, 0.0) for d in ds_])
    G = ud[0]
    c = rng.uniform(max(x, 0) + 1e-3, G - 1e-3) if G - 1e-3 > max(x, 0) + 1e-3 else None
    n += 1
    okm = np.all(np.diff(ud) <= 1e-12)
    if c is not None:
        okm = okm and int(np.sum(np.diff(np.sign(ud - c)) != 0)) == 1
    bad += not okm
    # extremal equilibria fall with the deposit (chi = 0)
    k = rng.uniform(0.2, 0.9); a = rng.uniform(0, 2); beta = rng.uniform(1, 12); sg = rng.choice(SIGNALS)
    prev = (2.0, 2.0)
    okd = True
    for d in (0.0, 0.05, 0.2, 0.5, 2.0):
        u, D, q, pi = primitives(x, sd, d, c or 0.0)
        eq = equilibria(MF(u=u, D=D, k=k, a=a, beta=beta, avail="ration", q=max(q, 0.02), signal=sg))
        cur = (eq[0][0], eq[-1][0])
        okd = okd and cur[0] <= prev[0] + 1e-9 and cur[1] <= prev[1] + 1e-9
        prev = cur
    n2 += 1; bad2 += not okd
record("P4 u(d) decreasing, unique d*", n, bad)
record("P4 extremal equilibria fall with deposit", n2, bad2)

# ---------------------------------------------------------------- P5 wedge and T4 welfare
n = bad = n2 = bad2 = n3 = bad3 = n4 = bad4 = 0
for _ in range(N_DRAWS):
    p = draw()
    Ak, _ = availability_at_capacity(p)
    h = 1e-6
    sb = None if p.avail != "ration" else (p.k - p.q) / max(1 - p.chi * p.pi - p.q, 1e-9)
    for m in rng.uniform(0.02, 0.98, 4):
        if abs(m - p.k) < 1e-3 or (sb is not None and abs(m - sb) < 1e-3):
            continue
        Wp = float((material_welfare(m + h, p) - material_welfare(m - h, p)) / (2 * h))
        Ap = float((availability(m + h, p) - availability(m - h, p)) / (2 * h))
        if m < p.k:
            wedge = p.a * signal(m, p) + (1 - m) * p.D * (-Ap)
        else:
            wedge = p.a * signal(m, p) + (p.k / m) * (p.u - p.D * Ak)
        n += 1
        bad += abs(float(delta(m, p)) - Wp - float(wedge)) > 1e-5
    if p.u - p.D * Ak <= 0:                               # welfare nonincreasing in m when an allocation is not worth it
        g = np.linspace(1e-4, 1 - 1e-4, 4001)
        n2 += 1
        bad2 += np.any(np.diff(material_welfare(g, p)) > 1e-10)
        prev = None                                       # ... hence nonincreasing in a at the extremal equilibria
        okw = True
        for a in np.linspace(0, 4, 9):
            eq = equilibria(p.with_(a=a))
            cur = (eq[0][0], eq[-1][0])
            if prev is not None:
                okw = okw and cur[0] >= prev[0] - 1e-9 and cur[1] >= prev[1] - 1e-9
                okw = okw and material_welfare(cur[0], p) <= material_welfare(prev[0], p) + 1e-9
                okw = okw and material_welfare(cur[1], p) <= material_welfare(prev[1], p) + 1e-9
            prev = cur
        n3 += 1; bad3 += not okw
    prev = None                                           # extremal equilibria rise with a for any u
    okm = True
    for a in np.linspace(0, 4, 9):
        eq = equilibria(p.with_(a=a)); cur = (eq[0][0], eq[-1][0])
        if prev is not None:
            okm = okm and cur[0] >= prev[0] - 1e-9 and cur[1] >= prev[1] - 1e-9
        prev = cur
    n4 += 1; bad4 += not okm
record("P5 wedge identity Delta - W' ", n, bad)
record("T4 W nonincreasing in m when u~ <= 0", n2, bad2)
record("T4 W at extremal eq. falls with visibility", n3, bad3)
record("T4 extremal equilibria rise with a", n4, bad4)

# ---------------------------------------------------------------- P6 adaptive expectations: same stability
n = bad = 0
for _ in range(N_DRAWS):
    p = draw()
    lam, nu = rng.uniform(0.1, 5), rng.uniform(0.1, 5)
    for m, st in equilibria(p):
        h = 1e-7
        if abs(m - p.k) < 1e-4:
            continue
        Fp = p.beta * m * (1 - m) * float((delta(m + h, p) - delta(m - h, p)) / (2 * h))
        ev = np.linalg.eigvals(np.array([[-lam, lam * Fp], [nu, -nu]]))
        n += 1
        bad += bool(np.all(ev.real < 0)) != st
record("P6 adaptive expectations: same stability", n, bad)

# ---------------------------------------------------------------- T1(d) rationing fold: calm and unstable equilibria vanish at a_dag
n = bad = n_lin = bad_lin = 0
tries = 0
while n < N_DRAWS and tries < 4000 * N_DRAWS:
    tries += 1
    p = draw(avail="ration", k=rng.uniform(0.3, 0.9))
    p = p.with_(q=rng.uniform(0.1, 0.95) * p.k)
    rf = rationing_fold(p)
    if rf is None or not rf["fold"] or rf["a_dag"] <= 0 or min(rf["tau_minus"], rf["tau_plus"]) < 0.05:
        continue
    if min(rf["m_bar"], p.k - rf["m_bar"]) < 0.03:
        continue
    eps = 1e-4 * min(rf["tau_minus"], rf["tau_plus"])
    w = 5 * eps * rf["s_bar"] * max(1 / rf["tau_minus"], 1 / rf["tau_plus"])

    def near(a):
        return [(m, st) for m, st in equilibria(p.with_(a=a), n=4001) if abs(m - rf["m_bar"]) < w]

    lo, hi = near(rf["a_dag"] - eps), near(rf["a_dag"] + eps)
    ok = len(hi) == 0 and len(lo) == 2 and lo[0][1] and not lo[1][1] and lo[0][0] < rf["m_bar"] < lo[1][0]
    n += 1; bad += not ok
    if ok:
        pred = eps * rf["s_bar"] * (1 / rf["tau_minus"] + 1 / rf["tau_plus"])
        n_lin += 1; bad_lin += abs((lo[1][0] - lo[0][0]) / pred - 1) > 0.02
record("T1(d) rationing fold: 2 -> 0 equilibria", n, bad)
record("T1(d) linear separation", n_lin, bad_lin, "relative error tolerance 2%")

# ---------------------------------------------------------------- T2(iii) sharp limit with an application cost
n = bad = 0
for _ in range(40):
    k, b, c0 = rng.uniform(0.15, 0.9), rng.uniform(0.1, 1.5), rng.uniform(0, 0.5)
    for sg, s1 in (("apps", 1.0), ("sales", k), ("ratio", 1 / k), ("ratio_capped", 1.0)):
        beta_ = 20000.0
        val = rush_threshold(k, b, beta_, max(k, 0.5), sg, c0)
        mb_ = 1 - 1 / beta_                                   # the proof's bounds: limit <= a_c <= h(m_beta)
        s_mb = {"apps": mb_, "sales": k, "ratio": mb_ / k, "ratio_capped": 1.0}[sg]
        upper = (np.log(beta_ - 1) / beta_ + c0 + k * b / mb_) / s_mb
        lim = (c0 + k * b) / s1
        n += 1; bad += not (lim - 1e-9 <= val <= upper + 1e-9)
record("T2(iii) limit (c0 + k b)/s(1;k)", n, bad, "beta = 20000; limit <= a_c <= h(1 - 1/beta)")

# ---------------------------------------------------------------- Remark: uniform rationing, chi = 0, g = 0: W nonincreasing whatever the sign of u
n = bad = 0
for _ in range(N_DRAWS):
    D = rng.uniform(0.05, 3)
    p = draw(avail="ration", chi=0.0, pi=0.0, D=D, u=D - rng.uniform(0, 3))
    m = np.linspace(1e-4, 1 - 1e-4, 4001)
    n += 1; bad += bool(np.any(np.diff(material_welfare(m, p)) > 1e-10))
record("R3 W nonincreasing (rationing, chi=0, u<=D)", n, bad)

# ---------------------------------------------------------------- C(global) two-fold regime: h up / down / up  =>  1, 3, 1 equilibria
n = bad = n_log = bad_log = 0
tries = 0
while n < N_DRAWS and tries < 20000 * N_DRAWS:
    tries += 1
    p = draw(avail="ration", k=rng.uniform(0.3, 0.9), u=-rng.uniform(0.05, 1.5), signal="apps")
    p = p.with_(q=rng.uniform(0.2, 0.95) * p.k)
    rf = rationing_fold(p)
    if rf is None or min(rf["m_bar"], p.k - rf["m_bar"]) < 0.03:
        continue
    g = np.linspace(1e-5, 1 - 1e-5, 20001)
    dh = np.diff(threshold_map(g, p)); mid = 0.5 * (g[1:] + g[:-1])
    lo, md, hi = mid < rf["m_bar"] - 1e-3, (mid > rf["m_bar"] + 1e-3) & (mid < p.k - 1e-3), mid > p.k + 1e-3
    if not (np.all(dh[lo] > 0) and np.all(dh[md] < 0) and np.all(dh[hi] > 0)):
        continue
    a_s, a_d = capacity_fold(p)["a_star"], rf["a_dag"]
    if a_s <= 0.05 or a_d - a_s < 0.05:
        continue
    n += 1
    e1 = equilibria(p.with_(a=a_s * rng.uniform(0.2, 0.98)))
    e3 = equilibria(p.with_(a=a_s + (a_d - a_s) * rng.uniform(0.05, 0.95)))
    e5 = equilibria(p.with_(a=a_d * rng.uniform(1.02, 1.5)))
    ok = (len(e1) == 1 and e1[0][0] < rf["m_bar"] and len(e3) == 3 and e3[0][0] < rf["m_bar"] < e3[1][0] < p.k < e3[2][0]
          and len(e5) == 1 and e5[0][0] > p.k and a_s < a_d)
    bad += not ok
    if n <= 40 and min(rf["tau_minus"], rf["tau_plus"]) > 0.05:          # P7: logarithmic divergence of the passage time
        Cc = p.beta * rf["m_bar"] * (1 - rf["m_bar"]); coef = (1 / rf["tau_minus"] + 1 / rf["tau_plus"]) / Cc
        T1, T2 = (passage_time(p.with_(a=a_d + e_)) for e_ in (1e-6, 1e-7))
        n_log += 1; bad_log += abs((T2 - T1) / np.log(10) / coef - 1) > 0.01
record("C2 two-fold regime: 1 / 3 / 1 equilibria", n, bad)
record("P7 passage time ~ coef * ln(1/(a - a_dag))", n_log, bad_log, "slope between 1e-6 and 1e-7 within 1%")

R["n_draws"] = N_DRAWS
json.dump(R, open(os.path.join(OUT, "results_verify.json"), "w"), indent=1, default=float)
total_bad = sum(v["violations"] for v in R.values() if isinstance(v, dict) and "violations" in v)
print("TOTAL VIOLATIONS:", total_bad)
