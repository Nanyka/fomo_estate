"""
Agent-based experiments for the paper.   python3 abm/experiments/paper_abm.py [quick]
Writes paper/figures/a*.pdf and paper/results_abm.json

A1  Docking: finite-N launches converge to the mean-field equilibria (both availability rules).
A2  Equilibrium selection: probability that a calm launch tips into a sell-out, by N and visibility.
A3  City: 2 x 2 decomposition of local vs city-wide crowd measures for each channel (+ J = 0, D = 0).
A4  City: markup x visibility x deposit; applications, sales, cancellations, material welfare.
A5  City: where rushes start under coarse vs continuous pricing.
A6  City: global sensitivity (Latin hypercube, partial rank correlations).
"""
from __future__ import annotations

import json
import os
import sys
import warnings

import numpy as np
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from scipy.stats import rankdata

warnings.simplefilter("ignore", RuntimeWarning)
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
from fomo_abm import CityLaunchABM, CityParams  # noqa: E402
from fomo_abm.meanfield import (MF, capacity_fold, close_probability, delta, equilibria, hit_probability,  # noqa: E402
                                horizon_threshold, log_stationary, mean_first_passage, passage_time,
                                potential_barrier, rationing_fold, sigmoid, stable)

QUICK = len(sys.argv) > 1 and sys.argv[1] == "quick"
OUT = os.path.join(HERE, "..", "..", "paper")
FIG = os.path.join(OUT, "figures")
os.makedirs(FIG, exist_ok=True)
R: dict = {}
plt.rcParams.update({"font.size": 9, "axes.spines.top": False, "axes.spines.right": False,
                     "figure.dpi": 150, "savefig.bbox": "tight"})
C = {"calm": "#2a6f97", "rush": "#c1121f", "mid": "#8d99ae", "ink": "#222222"}


def save(name):
    plt.savefig(os.path.join(FIG, name))
    plt.close()


def ci(x):
    x = np.asarray(x, float); x = x[np.isfinite(x)]
    return (float(np.mean(x)), float(1.96 * np.std(x, ddof=1) / np.sqrt(len(x)))) if len(x) > 1 else (float("nan"), float("nan"))


# ------------------------------------------------------------------ finite-N launch with the general model
def finite_launch(p: MF, N: int, T: int, m0: float, seed: int, alpha: float = 0.1) -> np.ndarray:
    rng = np.random.default_rng(seed)
    reg = rng.random(N) < m0
    hist = np.empty(T + 1); hist[0] = reg.mean()
    for t in range(T):
        m_others = (reg.sum() - reg) / (N - 1)
        rev = rng.random(N) < alpha
        reg[rev] = rng.random(rev.sum()) < sigmoid(p.beta * delta(m_others[rev], p))
        hist[t + 1] = reg.mean()
    return hist


# ------------------------------------------------------------------ A1 docking
print("A1 docking ...")
Ns = [100, 300, 1000, 3000, 10000]
seeds = 6 if QUICK else 24
A1 = {}
plt.figure(figsize=(3.8, 3.0))
for (lab, p, ls) in (("linear availability", MF(u=0.1, D=1.6, k=0.8, a=1.0, beta=2.0), "-"),
                     ("uniform rationing", MF(u=-0.3, D=1.0, k=0.6, a=1.5, beta=2.0, avail="ration", q=0.5), "--")):
    st = stable(p)
    errs = {"calm": [], "rush": []}
    for N in Ns:
        for key, start, eq in (("calm", 0.02, st[0]), ("rush", 0.95, st[-1])):
            e = [abs(finite_launch(p, N, 600, start, s)[-200:].mean() - eq) for s in range(seeds)]
            errs[key].append(float(np.mean(e)))
    A1[lab] = {"stable": st, "N": Ns, **errs}
    plt.loglog(Ns, errs["calm"], "o" + ls, color=C["calm"], label=f"calm, {lab}")
    plt.loglog(Ns, errs["rush"], "s" + ls, color=C["rush"], label=f"sell-out, {lab}")
plt.loglog(Ns, 0.12 / np.sqrt(Ns), ":", color=C["mid"], label=r"$\propto N^{-1/2}$")
plt.xlabel("buyers $N$"); plt.ylabel("mean |ABM $-$ theory|"); plt.legend(frameon=False, fontsize=6.5)
save("a1_docking.pdf")
R["A1"] = A1

# ------------------------------------------------------------------ A2 selection in finite markets (exact chain)
print("A2 selection ...")
p2 = MF(u=-0.3, D=1.0, k=0.6, a=0.0, beta=2.0, avail="ration", q=0.5)     # the worked example of Theorem 1
cf2, rf2 = capacity_fold(p2), rationing_fold(p2)
a_grid2 = np.linspace(0.6, 3.6, 61)
Ns2 = [100, 300, 1000, 3000]
HOR = 40.0                                                               # revision opportunities per buyer
cols2 = plt.cm.viridis(np.linspace(0.05, 0.85, len(Ns2)))
A2 = {"a": a_grid2.tolist(), "N": Ns2, "horizon": HOR, "a_star": cf2["a_star"], "a_dag": rf2["a_dag"],
      "tip_prob": {}, "log10_mfpt": {}, "tip_prob_by_start": {}, "mc_check": {}}
fig, ax = plt.subplots(1, 3, figsize=(7.6, 2.7))
for N, col in zip(Ns2, cols2):
    M = int(np.ceil(p2.k * N))
    pr = [float(hit_probability(p2.with_(a=a), N, M, HOR)[0]) for a in a_grid2]
    mf = [float(np.log10(mean_first_passage(p2.with_(a=a), N, M))) for a in a_grid2]
    A2["tip_prob"][str(N)] = pr; A2["log10_mfpt"][str(N)] = mf
    ax[0].plot(a_grid2, pr, color=col, lw=1.2, label=f"$N={N}$")
    ax[1].plot(a_grid2, mf, color=col, lw=1.2)
    h = hit_probability(p2.with_(a=1.5), N, M, HOR)
    A2["tip_prob_by_start"][str(N)] = {"m0": (np.arange(M) / N).tolist(), "p": h.tolist()}
    ax[2].plot(np.arange(M) / N, h, color=col, lw=1.2)
# Monte Carlo cross-check with the synchronous simulation (probability 0.1 per period, 400 periods)
runs = 40 if QUICK else 200
for N, col in ((100, cols2[0]), (1000, cols2[2])):
    a_mc = np.linspace(0.6, 3.6, 11)
    mc = [sum(finite_launch(p2.with_(a=a), N, 400, 0.0, 1000 * N + s)[-1] >= p2.k for s in range(runs)) / runs for a in a_mc]
    A2["mc_check"][str(N)] = {"a": a_mc.tolist(), "p": mc}
    ax[0].plot(a_mc, mc, "o", ms=3, mfc="none", color=col)
a_T = horizon_threshold(p2, HOR, rf2["a_dag"] + 1e-6, 3.6)
A2["a_T"] = a_T
A2["a_T_other_horizons"] = {str(T_): horizon_threshold(p2, T_, rf2["a_dag"] + 1e-7, 3.6) for T_ in (20.0, 100.0)}
for a_ in ax[:2]:
    a_.axvline(cf2["a_star"], color=C["mid"], lw=0.7, ls=":"); a_.axvline(rf2["a_dag"], color=C["mid"], lw=0.7, ls=":")
    a_.set_xlabel(r"social strength $a$")
ax[0].axvline(a_T, color=C["ink"], lw=0.7, ls="--")
a_det = np.linspace(rf2["a_dag"] + 1e-4, 3.6, 200)
ax[1].plot(a_det, np.log10([passage_time(p2.with_(a=a)) for a in a_det]), color=C["ink"], lw=0.8, ls="--")
ax[0].set_ylabel("P(capacity reached)", fontsize=8); ax[0].legend(frameon=False, fontsize=6.5)
ax[1].set_ylabel(r"$\log_{10}$ mean time to capacity", fontsize=8); ax[1].set_ylim(0, 12)
eq15 = equilibria(p2.with_(a=1.5))
ax[2].axvline(eq15[1][0], color=C["mid"], lw=0.7, ls=":")
ax[2].set_xlabel("initial share registered"); ax[2].set_ylabel("P(capacity reached), $a=1.5$", fontsize=8)
save("a2_selection.pdf")
# stationary mass above the unstable equilibrium, and a display comparison at N = 300
A2["stationary_mass_rush"] = {str(N): [float(np.exp(log_stationary(p2.with_(a=a), N))[int(np.ceil(0.4806 * N)):].sum())
                                       for a in (1.0, 1.5, 2.0, 2.5)] for N in Ns2}
A2["close_prob"] = {str(N): [close_probability(p2.with_(a=a), N, int(np.ceil(p2.k * N)), HOR) for a in (2.4, 2.7, 2.85, 3.0, 3.15)]
                    for N in (100, 1000)}
A2["persistence_from_capacity_N100"] = {sg: [close_probability(p2.with_(a=a, signal=sg), 100, 60, HOR, start=60) for a in (0.9, 1.0, 1.2, 1.5)]
                                        for sg in ("apps", "sales")}
A2["barrier_a1.5"] = potential_barrier(p2.with_(a=1.5))
A2["log10_mfpt_over_N_a1.5"] = {str(N): float(np.log10(mean_first_passage(p2.with_(a=1.5), N, int(np.ceil(p2.k * N)))) / N)
                                for N in (100, 300, 1000, 3000)}
rf_ = rf2; C_ = p2.beta * rf_["m_bar"] * (1 - rf_["m_bar"])
A2["passage_log_coefficient"] = (1 / rf_["tau_minus"] + 1 / rf_["tau_plus"]) / C_
R["A2"] = A2

# ------------------------------------------------------------------ city baseline
BASE = dict(N=800, D_mode="option", later_info_sd=0.3, beta=10.0, J=0.8, deposit=0.2, price_markup=1.0)
T_CITY = 250


def city(seed, **kw):
    c = CityLaunchABM(CityParams(seed=seed, **{**BASE, **kw}))
    h = c.run(T_CITY)
    r = c.launch()
    r["t50"] = float(np.argmax(h >= 0.5)) if h.max() >= 0.5 else float("nan")
    r["final"] = float(h[-1])
    return c, r


# ------------------------------------------------------------------ A3 local vs city-wide, by channel
print("A3 decomposition ...")
seeds3 = 6 if QUICK else 30
T3 = 400
Js = [0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.6, 0.8]
combos = [("global", "global", "both city-wide", C["ink"], "-"), ("local", "global", "scarcity local", C["calm"], "--"),
          ("global", "local", "social local", C["rush"], "--"), ("local", "local", "both local", C["rush"], "-")]
A3 = {"J": Js, "T": T3, "cells": {}}
raw = {}
for rs, bs, lab, _, _ in combos:
    t_mu, f_mu, c_mu, k_mu = [], [], [], []
    for J in Js:
        t, f, cen, tk = [], [], [], []
        for s_ in range(seeds3):
            c = CityLaunchABM(CityParams(seed=s_, **{**BASE, "J": J, "rational_scope": rs, "behavioral_scope": bs}))
            h = c.run(T3)
            t.append(float(np.argmax(h >= 0.5)) if h.max() >= 0.5 else float(T3)); f.append(float(h[-1]))
            cen.append(float(h.max() < 0.5)); tk.append(float(np.argmax(h >= c.k)) if h.max() >= c.k else float(T3))
        raw[(lab, J)] = np.array(t)
        t_mu.append(ci(t)); f_mu.append(ci(f)); c_mu.append(float(np.mean(cen))); k_mu.append(ci(tk))
    A3["cells"][lab] = {"t50": t_mu, "final": f_mu, "share_not_reaching_half": c_mu, "t_capacity": k_mu}
A3["interaction_t50"] = [ci(raw[("both local", J)] - raw[("scarcity local", J)] - raw[("social local", J)] + raw[("both city-wide", J)]) for J in Js]
A3["effect_scarcity_local"] = [ci(raw[("scarcity local", J)] - raw[("both city-wide", J)]) for J in Js]
A3["effect_peers_local"] = [ci(raw[("social local", J)] - raw[("both city-wide", J)]) for J in Js]
# controls at the baseline J
ctrl = {}
for label, extra in (("J=0", {"J": 0.0}), ("D=0", {"D_mode": "fixed", "D": 0.0})):
    f = []
    for s_ in range(seeds3):
        c = CityLaunchABM(CityParams(seed=s_, **{**BASE, **extra})); f.append(float(c.run(T3)[-1]))
    ctrl[label] = ci(f)
A3["controls_final_share"] = ctrl
R["A3"] = A3
fig, ax = plt.subplots(1, 2, figsize=(7.2, 2.9))
for rs, bs, lab, col, ls in combos:
    ax[0].errorbar(Js, [v[0] for v in A3["cells"][lab]["t50"]], yerr=[v[1] for v in A3["cells"][lab]["t50"]],
                   fmt="o" + ls, ms=3, color=col, capsize=2, label=lab, lw=1)
    ax[1].errorbar(Js, [v[0] for v in A3["cells"][lab]["final"]], yerr=[v[1] for v in A3["cells"][lab]["final"]],
                   fmt="o" + ls, ms=3, color=col, capsize=2, lw=1)
ax[0].set_xlabel("sensitivity $J$"); ax[0].set_ylabel("periods until half registered")
ax[1].set_xlabel("sensitivity $J$"); ax[1].set_ylabel("final share registered"); ax[0].legend(frameon=False, fontsize=7)
for a_ in ax:
    a_.set_xscale("log"); a_.set_xticks([0.1, 0.2, 0.4, 0.8]); a_.set_xticklabels(["0.1", "0.2", "0.4", "0.8"]); a_.minorticks_off()
save("a3_decomposition.pdf")

# ------------------------------------------------------------------ A4 markup x visibility x deposit
print("A4 markup x visibility x deposit ...")
seeds4 = 4 if QUICK else 20
marks = [0.4, 0.55, 0.7, 0.85, 1.0, 1.15, 1.3]
A4 = {}
keys = ("registered_share", "plots_sold_share", "walked_share", "mean_buyer_payoff", "developer_revenue")
for dep_label, dep in (("binding", None), ("d=0.2", 0.2), ("d=0.05", 0.05)):
    for om in (0.0, 1.0):
        rows = {k: [] for k in keys}
        for mk in marks:
            acc = {k: [] for k in keys}
            for s in range(seeds4):
                _, r = city(s, price_markup=mk, omega=om, deposit=dep)
                for k in keys:
                    acc[k].append(r[k])
            for k in keys:
                rows[k].append(ci(acc[k]))
        A4[f"{dep_label}|omega={om:g}"] = rows
R["A4"] = {"markup": marks, **A4}
fig, ax = plt.subplots(1, 4, figsize=(7.6, 2.5))
for a_, key, yl in zip(ax, keys[:4], ("applications", "plots sold", "cancellations", "mean material payoff")):
    for dep_label, ls in (("binding", ":"), ("d=0.2", "-"), ("d=0.05", "--")):
        for om, col in ((0.0, C["calm"]), (1.0, C["rush"])):
            mu = [v[0] for v in A4[f"{dep_label}|omega={om:g}"][key]]
            a_.plot(marks, mu, ls, color=col, lw=1.2)
    a_.set_xlabel("price markup"); a_.set_title(yl, fontsize=8)
ax[3].axhline(0, color=C["mid"], lw=0.5)
from matplotlib.lines import Line2D  # noqa: E402
fig.legend(handles=[Line2D([], [], color=C["rush"], label="display visible"), Line2D([], [], color=C["calm"], label="display hidden"),
                    Line2D([], [], color=C["ink"], ls=":", label="binding"), Line2D([], [], color=C["ink"], ls="-", label="deposit 0.2"),
                    Line2D([], [], color=C["ink"], ls="--", label="deposit 0.05")],
           loc="lower center", ncol=5, frameon=False, fontsize=7)
fig.tight_layout(rect=(0, 0.08, 1, 1))
save("a4_markup.pdf")

# ------------------------------------------------------------------ A5 where rushes start: coarse vs continuous pricing
print("A5 nucleation ...")
seeds5 = 4 if QUICK else 20
A5 = {}
for pricing, J5 in (("tiers", 0.8), ("continuous", 0.8), ("tiers", 0.2), ("continuous", 0.2)):
    cors = {"bargain": [], "desirability": [], "own_surplus": []}
    q_first = []
    for s in range(seeds5):
        c, r = city(s, pricing=pricing, omega=1.0, J=J5)
        ok = c.reg_tick >= 0
        tgt = c.target[ok]; tick = c.reg_tick[ok].astype(float)
        if pricing == "tiers":
            tier_mean = np.array([c.desir[c.tier == t].mean() for t in range(c.p.price_tiers)])
            barg = c.desir - tier_mean[c.tier]
        else:
            barg = np.zeros(c.K)
        if barg.std() > 0:
            cors["bargain"].append(float(np.corrcoef(barg[tgt], tick)[0, 1]))
        cors["desirability"].append(float(np.corrcoef(c.desir[tgt], tick)[0, 1]))
        cors["own_surplus"].append(float(np.corrcoef(c.u_best[ok], tick)[0, 1]))
        edges = np.quantile(c.desir, [0.2, 0.4, 0.6, 0.8])
        qq = np.searchsorted(edges, c.desir[tgt])
        q_first.append([tick[qq == i].mean() if (qq == i).any() else np.nan for i in range(5)])
    A5[f"{pricing}|J={J5}"] = {k: ci(v) for k, v in cors.items() if v}
    A5[f"{pricing}|J={J5}"]["first_tick_by_desirability_quintile"] = np.nanmean(q_first, axis=0).tolist()
R["A5"] = A5
c, r = city(3, omega=1.0, J=0.2, pricing="continuous")
fig, ax = plt.subplots(1, 2, figsize=(7.0, 3.0))
sc = ax[0].scatter(c.plots[:, 0], c.plots[:, 1], c=c.desir, s=9, marker="s", cmap="YlGn")
ax[0].scatter(c.amenities[:, 0], c.amenities[:, 1], marker="^", color="k", s=30)
ax[0].scatter(c.nuisances[:, 0], c.nuisances[:, 1], marker="x", color="k", s=30)
ax[0].set_title("desirability (triangles: amenities, crosses: nuisances)", fontsize=8); ax[0].set_aspect("equal")
plt.colorbar(sc, ax=ax[0], fraction=0.046)
first = np.full(c.K, np.nan)
for i in np.where(c.reg_tick >= 0)[0]:
    j = c.target[i]
    first[j] = c.reg_tick[i] if np.isnan(first[j]) else min(first[j], c.reg_tick[i])
sc = ax[1].scatter(c.plots[:, 0], c.plots[:, 1], c=first, s=9, marker="s", cmap="magma", vmax=np.nanpercentile(first, 95))
ax[1].set_title("tick of first application (dark = early)", fontsize=8); ax[1].set_aspect("equal")
plt.colorbar(sc, ax=ax[1], fraction=0.046)
for a_ in ax:
    a_.set_xticks([]); a_.set_yticks([])
save("a5_map.pdf")

# ------------------------------------------------------------------ A7 released supply under the four displays
print("A7 capacity x display ...")
seeds7 = 4 if QUICK else 20
REL = [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0]                # share of the 570 plots released; 800 buyers throughout
A7 = {"release": REL, "J": 0.4}
fig, ax = plt.subplots(1, 2, figsize=(7.2, 2.9), sharey=True)
names7 = {"apps": "application count", "sales": "reserved-unit count", "ratio": "subscription ratio", "ratio_capped": "share of units reserved"}
style7 = {"apps": (C["rush"], "-"), "sales": (C["calm"], "-"), "ratio": (C["rush"], "--"), "ratio_capped": (C["calm"], "--")}
for a_, J7 in zip(ax, (0.4, 0.25)):
    for sg in ("apps", "sales", "ratio", "ratio_capped"):
        mu, ks = [], []
        for rel in REL:
            v = []
            for s_ in range(seeds7):
                c = CityLaunchABM(CityParams(seed=s_, **{**BASE, "release": rel, "signal": sg, "J": J7,
                                                         "rational_scope": "global", "behavioral_scope": "global"}))
                v.append(float(c.run(T_CITY)[-1]))
            mu.append(ci(v)); ks.append(c.k)
        A7[f"{sg}|J={J7}"] = mu; A7["k"] = ks
        a_.errorbar(ks, [m_[0] for m_ in mu], yerr=[m_[1] for m_ in mu], fmt="o" + style7[sg][1], ms=3, color=style7[sg][0],
                    capsize=2, label=names7[sg], lw=1)
    a_.plot(ks, ks, color=C["mid"], lw=0.6)
    a_.set_xlabel("supply per buyer $k$"); a_.set_title(f"$J={J7}$", fontsize=8)
ax[0].set_ylabel("final share registered"); ax[0].legend(frameon=False, fontsize=6.5)
save("a7_capacity.pdf")
R["A7"] = A7

# ------------------------------------------------------------------ A6 global sensitivity (LHS + PRCC)
print("A6 sensitivity ...")
n6 = 60 if QUICK else 400
rng = np.random.default_rng(2026)
ranges = {"beta": (4.0, 20.0), "J": (0.0, 1.6), "price_markup": (0.4, 1.3), "later_info_sd": (0.1, 0.5),
          "deposit": (0.02, 0.6), "N": (600, 1100), "fomo_radius": (1.0, 8.0), "taste_sd": (0.0, 0.6),
          "eps_sd": (0.05, 0.3), "alpha": (0.05, 0.3)}
names = list(ranges)
lhs = (np.argsort(rng.random((n6, len(names))), axis=0) + rng.random((n6, len(names)))) / n6
X = np.empty_like(lhs)
for j, nme in enumerate(names):
    lo, hi = ranges[nme]
    X[:, j] = lo + lhs[:, j] * (hi - lo)
Y = {"d_applications": [], "d_welfare": [], "d_cancellations": []}
for i in range(n6):
    kw = {nme: (int(round(X[i, j])) if nme == "N" else float(X[i, j])) for j, nme in enumerate(names)}
    _, rv = city(10_000 + i, omega=1.0, **kw)
    _, rh = city(10_000 + i, omega=0.0, **kw)
    Y["d_applications"].append(rv["registered_share"] - rh["registered_share"])
    Y["d_welfare"].append(rv["mean_buyer_payoff"] - rh["mean_buyer_payoff"])
    Y["d_cancellations"].append(rv["walked_share"] - rh["walked_share"])


def prcc(X, y):
    Xr = np.column_stack([rankdata(X[:, j]) for j in range(X.shape[1])]); yr = rankdata(y)
    out = []
    for j in range(Xr.shape[1]):
        Z = np.column_stack([np.ones(len(yr)), np.delete(Xr, j, axis=1)])
        rx = Xr[:, j] - Z @ np.linalg.lstsq(Z, Xr[:, j], rcond=None)[0]
        ry = yr - Z @ np.linalg.lstsq(Z, yr, rcond=None)[0]
        out.append(float(np.corrcoef(rx, ry)[0, 1]))
    return out


A6 = {"n": n6, "ranges": ranges, "names": names}
for k_, y in Y.items():
    y = np.array(y)
    A6[k_] = {"prcc": prcc(X, y), "mean": float(y.mean()), "share_positive": float((y > 0).mean()),
              "share_negative": float((y < 0).mean()), "q05": float(np.quantile(y, 0.05)), "q95": float(np.quantile(y, 0.95))}
Jcol = X[:, names.index("J")]
A6["d_welfare_when_J_above_0.4"] = {"share_negative": float((np.array(Y["d_welfare"])[Jcol > 0.4] < 0).mean()),
                                    "mean": float(np.array(Y["d_welfare"])[Jcol > 0.4].mean())}
R["A6"] = A6
fig, ax = plt.subplots(1, 3, figsize=(7.6, 2.8), sharey=True)
pretty = {"beta": r"$\beta$", "J": "$J$", "price_markup": "markup", "later_info_sd": "info sd", "deposit": "deposit $d$",
          "N": "$N$ (so $1/k$)", "fomo_radius": "radius", "taste_sd": "taste sd", "eps_sd": "match sd", "alpha": r"$\alpha$"}
for a_, (k_, title) in zip(ax, (("d_applications", "effect of visibility on applications"),
                                 ("d_cancellations", "... on cancellations"), ("d_welfare", "... on material payoff"))):
    v = A6[k_]["prcc"]
    a_.barh(range(len(names)), v, color=[C["rush"] if x_ > 0 else C["calm"] for x_ in v])
    a_.axvline(0, color=C["ink"], lw=0.6); a_.set_title(title, fontsize=8); a_.set_xlim(-1, 1); a_.set_xlabel("PRCC")
ax[0].set_yticks(range(len(names))); ax[0].set_yticklabels([pretty[n_] for n_ in names])
save("a6_sensitivity.pdf")

json.dump(R, open(os.path.join(OUT, "results_abm.json"), "w"), indent=1, default=float)
print("done")
