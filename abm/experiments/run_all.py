"""
Run all ABM experiments and write figures + numbers for docs/abm/abm_report.md.

    python3 abm/experiments/run_all.py            (about 1-2 minutes)

E1  Docking: finite-N ABM converges to the theory's stable equilibria as N grows.
E2  Tipping: below beta*S = 4 launches end in one mood; above it, outcomes split (bimodal).
E3  Hysteresis: a slow price sweep reproduces the theory's bistable window.
E4  FOMO trap (docking model): a hyped, overpriced launch keeps rushing only if the feed is visible.
E5  City: Zeus-style desirability map, spatial (buyer-side) FOMO, markup sweep, timing by desirability.
"""
from __future__ import annotations

import json
import os
import sys

import numpy as np
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
from fomo_abm import CityLaunchABM, CityParams, LaunchABM, LaunchParams, stable_fixed_points  # noqa: E402

OUT = os.path.join(HERE, "..", "..", "docs", "abm")
FIG = os.path.join(OUT, "figures")
os.makedirs(FIG, exist_ok=True)
results: dict = {}


def save(name):
    plt.tight_layout()
    plt.savefig(os.path.join(FIG, name), dpi=150)
    plt.close()


# ------------------------------------------------------------------------------ E1
print("E1 docking ...")
base = LaunchParams()                      # worked example of the theory: k=.8, D=1.6, J=1, omega=1, beta=2, u=.1
theory = stable_fixed_points(base.beta, base.u, base.D, base.k, base.omega, base.J)
Ns = [100, 300, 1000, 3000, 10000]
e1 = {"theory_stable": theory, "N": Ns, "calm_err": [], "rush_err": [], "calm_switch": [], "rush_switch": []}
for N in Ns:
    p = LaunchParams(N=N)
    for start, eq, key in ((0.02, theory[0], "calm"), (0.95, theory[-1], "rush")):
        errs, switches = [], 0
        for seed in range(12):
            h = LaunchABM(p, m0=start, seed=seed).run(600)
            errs.append(abs(h[-200:].mean() - eq))
            switches += int(abs(h[-1] - eq) > 0.25)          # ended in the other basin
        e1[f"{key}_err"].append(float(np.mean(errs)))
        e1[f"{key}_switch"].append(switches / 12)
results["E1_docking"] = e1
plt.figure(figsize=(6.4, 4))
plt.loglog(Ns, e1["calm_err"], "o-", label="calm equilibrium (theory 0.071)")
plt.loglog(Ns, e1["rush_err"], "s-", label="rush equilibrium (theory 0.873)")
ref = np.array(Ns, float)
plt.loglog(Ns, e1["calm_err"][0] * np.sqrt(Ns[0] / ref), "k:", label=r"$1/\sqrt{N}$ reference")
plt.xlabel("number of buyers N")
plt.ylabel("|ABM average - theory|")
plt.title("E1 Docking: the ABM converges to the theory")
plt.legend()
save("e1_docking.png")

# ------------------------------------------------------------------------------ E2
print("E2 tipping ...")
e2 = {}
plt.figure(figsize=(6.4, 4))
for beta, col in ((1.0, "tab:blue"), (2.0, "tab:red")):
    p = LaunchParams(N=2000, beta=beta)
    S = p.D / p.k + p.omega * p.J
    p.u = -S / 2 + p.D                                       # a = a0 = -S/2 (symmetric point)
    finals = [LaunchABM(p, m0=0.5, seed=s).run(300)[-1] for s in range(80)]
    e2[f"beta*S={beta*S:.0f}"] = {"finals": [float(x) for x in finals],
                                  "share_below_0.3": float(np.mean(np.array(finals) < 0.3)),
                                  "share_above_0.7": float(np.mean(np.array(finals) > 0.7))}
    plt.hist(finals, bins=np.linspace(0, 1, 41), alpha=0.6, color=col, label=f"beta*S = {beta*S:.0f}")
plt.xlabel("final share registered (80 launches each, all starting at 0.5)")
plt.ylabel("number of launches")
plt.title("E2 Tipping: one mood below 4, two moods above 4")
plt.legend()
save("e2_tipping.png")
results["E2_tipping"] = {k: {kk: vv for kk, vv in v.items() if kk != "finals"} for k, v in e2.items()}

# ------------------------------------------------------------------------------ E3
print("E3 hysteresis ...")
p = LaunchParams(N=5000, k=0.7, D=0.7, J=1.0, omega=1.0, beta=3.0, alpha=0.2)   # S = 2, beta*S = 6
a_grid = np.linspace(-2.0, 0.5, 126)
abm = LaunchABM(p, m0=0.0, seed=7)
up, down = [], []
for a in a_grid:
    abm.p.u = a + p.D
    abm.run(40); up.append(np.mean(abm.history[-10:]))
for a in a_grid[::-1]:
    abm.p.u = a + p.D
    abm.run(40); down.append(np.mean(abm.history[-10:]))
down = down[::-1]
branches = [stable_fixed_points(p.beta, a + p.D, p.D, p.k, p.omega, p.J) for a in a_grid]
low = np.array([b[0] for b in branches]); high = np.array([b[-1] for b in branches])
bistable = a_grid[np.array([len(b) > 1 for b in branches])]
jump_up = float(a_grid[np.argmax(np.diff(up))]); jump_dn = float(a_grid[np.argmax(np.diff(down))])
results["E3_hysteresis"] = {"theory_bistable_window": [float(bistable.min()), float(bistable.max())],
                            "abm_jump_up_at_a": jump_up, "abm_jump_down_at_a": jump_dn}
plt.figure(figsize=(6.4, 4))
plt.plot(a_grid, low, color="grey", lw=4, alpha=0.4, label="theory: stable equilibria")
plt.plot(a_grid, high, color="grey", lw=4, alpha=0.4)
plt.plot(a_grid, up, "-", label="ABM, price falling")
plt.plot(a_grid, down, "--", label="ABM, price rising back")
plt.xlabel("net appeal a (higher = cheaper launch)")
plt.ylabel("share registered")
plt.title("E3 Hysteresis: 5,000 agents follow the theory's branches")
plt.legend()
save("e3_hysteresis.png")

# ------------------------------------------------------------------------------ E4
print("E4 FOMO trap ...")
e4 = {}
plt.figure(figsize=(6.4, 4))
for omega, ls in ((1.0, "-"), (0.0, "--")):
    p = LaunchParams(N=3000, k=0.6, D=1.0, J=1.0, u=-0.2, beta=20.0, omega=omega, alpha=0.1)
    m = LaunchABM(p, m0=0.8, seed=3)                      # developer seeds hype: 80% pre-registered
    h = m.run(200)
    e4[f"omega={omega:.0f}"] = {"final_share": float(h[-1]), **{k: float(v) for k, v in m.expected_payoffs().items()}}
    plt.plot(h, ls, label=f"feed {'visible' if omega else 'hidden'} (omega={omega:.0f})")
plt.xlabel("tick")
plt.ylabel("share registered")
plt.title("E4 FOMO trap: overpriced launch (u = -0.2), hype seeded at 80%")
plt.legend()
save("e4_fomo_trap.png")
results["E4_fomo_trap"] = e4

# ------------------------------------------------------------------------------ E5
print("E5 city ...")
city_base = dict(N=800, D=0.6, beta=4.0)
c = CityLaunchABM(CityParams(**city_base, price_markup=0.8, omega=1.0, seed=0))
c.run(250)
fig, ax = plt.subplots(1, 2, figsize=(11, 4.6))
sc = ax[0].scatter(c.plots[:, 0], c.plots[:, 1], c=c.desir, cmap="viridis", s=38, marker="s")
ax[0].scatter(*c.amenities.T, marker="*", s=260, c="gold", edgecolors="k", label="temple / park")
ax[0].scatter(*c.nuisances.T, marker="X", s=200, c="crimson", edgecolors="k", label="workshop")
ax[0].set_title("Desirability of each plot (Zeus-style field)")
ax[0].legend(loc="lower left", fontsize=8)
plt.colorbar(sc, ax=ax[0], fraction=0.046)
first_tick = np.full(c.K, np.nan)
for j in range(c.K):
    t = c.reg_tick[(c.target == j) & (c.reg_tick >= 0)]
    if len(t):
        first_tick[j] = t.min()
sc2 = ax[1].scatter(c.plots[:, 0], c.plots[:, 1], c=first_tick, cmap="magma", s=38, marker="s")
ax[1].scatter(*c.amenities.T, marker="*", s=260, c="gold", edgecolors="k")
ax[1].set_title("Tick when a plot first got a committed buyer (dark = early)")
plt.colorbar(sc2, ax=ax[1], fraction=0.046)
for a_ in ax:
    a_.set_xticks([]); a_.set_yticks([]); a_.set_aspect("equal")
save("e5_city_map.png")

markups = [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0]
sweep = {"markup": markups}
for omega in (0.0, 1.0):
    reg, pay, lose = [], [], []
    for mk in markups:
        rr = []
        for seed in range(6):
            cc = CityLaunchABM(CityParams(**city_base, price_markup=mk, omega=omega, seed=seed))
            cc.run(250)
            out = cc.launch()
            rr.append((out["registered_share"], out["mean_buyer_payoff"], out["share_registrants_losing"]))
        rr = np.array(rr).mean(axis=0)
        reg.append(float(rr[0])); pay.append(float(rr[1])); lose.append(float(rr[2]))
    sweep[f"omega={omega:.0f}"] = {"registered": reg, "mean_buyer_payoff": pay, "share_registrants_losing": lose}
results["E5_city_markup_sweep"] = sweep
fig, ax = plt.subplots(1, 2, figsize=(11, 4))
for omega, ls in ((0.0, "--"), (1.0, "-")):
    s = sweep[f"omega={omega:.0f}"]
    lab = f"feed {'visible' if omega else 'hidden'}"
    ax[0].plot(markups, s["registered"], ls + "o", label=lab)
    ax[1].plot(markups, s["mean_buyer_payoff"], ls + "o", label=lab)
ax[0].set_xlabel("price markup (higher = more overpriced)"); ax[0].set_ylabel("share who commit at launch")
ax[1].set_xlabel("price markup"); ax[1].set_ylabel("mean realized buyer payoff")
ax[1].axhline(0, color="k", lw=0.7)
ax[0].set_title("Commitment at launch"); ax[1].set_title("Buyer welfare")
ax[0].legend(); ax[1].legend()
save("e5_city_trap.png")

spatial = {}
for label, rad in (("spatial (radius 3)", 3.0), ("global (no space)", 1e6)):
    t50, by_q = [], []
    for seed in range(10):
        cc = CityLaunchABM(CityParams(**city_base, price_markup=0.8, omega=1.0, seed=seed, fomo_radius=rad))
        h = cc.run(250)
        t50.append(int(np.argmax(np.array(h) > 0.5)))
        d = cc.desir[cc.target]
        t = np.where(cc.reg_tick >= 0, cc.reg_tick, 250)
        q = np.digitize(d, np.quantile(d, [0.2, 0.4, 0.6, 0.8]))
        by_q.append([float(np.median(t[q == i])) for i in range(5)])
    spatial[label] = {"tick_to_50pct_mean": float(np.mean(t50)), "tick_to_50pct_sd": float(np.std(t50)),
                      "median_first_tick_by_desirability_quintile": list(np.round(np.mean(by_q, axis=0), 1))}
results["E5_city_spatial_vs_global"] = spatial

# what predicts EARLY commitment? (negative correlation with first tick = earlier)
cors = []
for seed in range(10):
    cc = CityLaunchABM(CityParams(**city_base, price_markup=0.8, omega=1.0, seed=seed))
    cc.run(250)
    t = np.where(cc.reg_tick >= 0, cc.reg_tick, 250).astype(float)
    tier_mean = np.array([cc.desir[cc.tier == tt].mean() for tt in cc.tier])
    bargain = (cc.desir - tier_mean)[cc.target]             # how far above its own price tier's average
    cors.append([np.corrcoef(t, bargain)[0, 1], np.corrcoef(t, cc.desir[cc.target])[0, 1],
                 np.corrcoef(t, cc.u_best)[0, 1]])
cors = np.mean(cors, axis=0)
results["E5_city_who_commits_first"] = {"corr_first_tick_vs_bargain_within_tier": float(cors[0]),
                                        "corr_first_tick_vs_desirability": float(cors[1]),
                                        "corr_first_tick_vs_own_surplus": float(cors[2])}

with open(os.path.join(OUT, "results.json"), "w") as f:
    json.dump(results, f, indent=2)
print(json.dumps(results, indent=2))
