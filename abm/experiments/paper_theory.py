"""
Mean-field figures and numbers for the paper.   python3 abm/experiments/paper_theory.py
Writes paper/figures/t*.pdf and paper/results_theory.json
"""
from __future__ import annotations

import json
import os
import sys

import numpy as np
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.colors import ListedColormap
from matplotlib.patches import Patch

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
from fomo_abm.meanfield import (MF, SIGNALS, H, L, allocated_surplus, availability, capacity_fold, delta,  # noqa: E402
                                equilibria, material_welfare, primitives, rush_threshold, sigmoid, signal, stable)

OUT = os.path.join(HERE, "..", "..", "paper")
FIG = os.path.join(OUT, "figures")
os.makedirs(FIG, exist_ok=True)
R: dict = {}
plt.rcParams.update({"font.size": 9, "axes.spines.top": False, "axes.spines.right": False,
                     "figure.dpi": 150, "savefig.bbox": "tight"})
C = {"calm": "#2a6f97", "rush": "#c1121f", "mid": "#8d99ae", "ink": "#222222"}
NAMES = {"apps": "application count", "sales": "reserved-unit count",
         "ratio": "subscription ratio", "ratio_capped": "share of units reserved"}
LS = {"apps": "-", "sales": "--", "ratio": "-.", "ratio_capped": ":"}

# The worked example: X = +2 or -2.6 with equal probability, binding reservation, no costs:
# u = -0.3, D = G = 1, q = 1/2; three units for every five buyers; beta = 2.
EX = MF(u=-0.3, D=1.0, k=0.6, a=0.0, beta=2.0, avail="ration", q=0.5)


def save(name):
    plt.savefig(os.path.join(FIG, name))
    plt.close()


def window(p, lo, hi, n=1601):
    """Range of a with more than one stable equilibrium."""
    aa = np.linspace(lo, hi, n)
    multi = np.array([len(stable(p.with_(a=a))) > 1 for a in aa])
    return (float(aa[multi].min()), float(aa[multi].max())) if multi.any() else (float("nan"), float("nan"))


# ------------------------------------------------------------------ T1  the advantage of applying and the response map
print("T1 ...")
m = np.linspace(1e-4, 1 - 1e-4, 4001)
fig, ax = plt.subplots(1, 3, figsize=(7.4, 2.7))
p1 = EX.with_(a=1.5)
ax[0].plot(m, availability(m, p1), color=C["ink"], label="uniform rationing")
ax[0].plot(m, availability(m, p1.with_(avail="linear")), "--", color=C["ink"], label="linear benchmark")
ax[0].set_xlabel("applications $m$"); ax[0].set_ylabel("spot availability $A(m)$"); ax[0].legend(frameon=False, fontsize=7)
for sg in SIGNALS:
    aa = 1.5 if sg in ("apps", "sales") else 0.9
    ax[1].plot(m, delta(m, p1.with_(signal=sg, a=aa)), LS[sg], color=C["ink"], label=NAMES[sg])
ax[1].axhline(0, color=C["mid"], lw=0.5)
ax[1].set_xlabel("applications $m$"); ax[1].set_ylabel(r"advantage of applying $\Delta(m)$"); ax[1].legend(frameon=False, fontsize=6.5)
ax[2].plot(m, sigmoid(p1.beta * delta(m, p1)), color=C["ink"])
ax[2].plot([0, 1], [0, 1], color=C["mid"], lw=0.8)
for mm, st in equilibria(p1):
    ax[2].plot(mm, mm, "o", ms=5, mfc=C["ink"] if st else "white", mec=C["ink"])
ax[2].set_xlabel("applications $m$"); ax[2].set_ylabel(r"response $\sigma(\beta\Delta(m))$")
for a_ in ax:
    a_.axvline(EX.k, color=C["mid"], lw=0.6, ls=":")
fig.tight_layout()
save("t1_delta.pdf")
R["T1"] = {"example": {"u": EX.u, "D": EX.D, "k": EX.k, "beta": EX.beta, "q": EX.q},
           "equilibria_a=1.5": [(float(x), bool(s)) for x, s in equilibria(p1)]}

# ------------------------------------------------------------------ T2  capacity fold versus smooth fold
print("T2 ...")
cf = capacity_fold(EX)
a_star = float(cf["a_star"])
win = window(EX, 0.5, 3.7)
R["T2"] = {"a_star": a_star, "B_k": cf["B_k"], "left": float(cf["left"]), "right": float(cf["right"]), "fold": cf["fold"],
           "bistable_window": win,
           "a=0": [float(x) for x, _ in equilibria(EX)],
           "both_a=1.5": [float(x) for x, _ in equilibria(EX.with_(a=1.5))],
           "D=0_a=1.5": [float(x) for x, _ in equilibria(EX.with_(a=1.5, D=0.0))],
           "max_equilibria_D=0": int(max(len(equilibria(EX.with_(a=a, D=0.0), n=4001)) for a in np.linspace(0, 4, 401))),
           "max_equilibria_a=0_over_D": int(max(len(equilibria(EX.with_(D=d), n=4001)) for d in np.linspace(0, 1.0, 101)))}
fig, ax = plt.subplots(1, 3, figsize=(7.4, 2.7))
for a in np.linspace(0.3, 3.4, 621):
    for mm, st in equilibria(EX.with_(a=a), n=8001):
        ax[0].plot(a, mm, ".", ms=1.4, color=C["calm"] if (st and mm < EX.k) else (C["rush"] if st else C["mid"]))
ax[0].axhline(EX.k, color=C["mid"], lw=0.6, ls=":"); ax[0].axvline(a_star, color=C["mid"], lw=0.6, ls=":")
ax[0].set_xlabel(r"social strength $a$"); ax[0].set_ylabel("equilibrium applications $m^*$")
ax[0].text(a_star + 0.06, 0.45, "$a^*$", color=C["mid"]); ax[0].text(2.6, EX.k + 0.02, "$m=k$", color=C["mid"])
mm = np.linspace(0.45, 0.75, 1201)
for a, ls in ((a_star - 0.1, "--"), (a_star, "-"), (a_star + 0.1, "-.")):
    ax[1].plot(mm, H(mm, EX.with_(a=a)), ls, color=C["ink"], label=f"$a={a:.2f}$")
ax[1].axhline(0, color=C["mid"], lw=0.6); ax[1].axvline(EX.k, color=C["mid"], lw=0.6, ls=":")
ax[1].set_xlabel("applications $m$"); ax[1].set_ylabel(r"$H(m)=L(m)-\Delta(m)$"); ax[1].legend(frameon=False, fontsize=7)
# separation of the two new branches: linear at the capacity fold, square root at a smooth fold
SM = EX.with_(beta=6.0)                                   # right slope < 0: the rush is born above capacity by a smooth fold
aa = np.linspace(0.2, 1.2, 20001)
h = np.array([np.min(H(np.linspace(SM.k, 0.999, 4001), SM.with_(a=a))) for a in aa])
a_sm = float(aa[np.argmax(h < 0)])
R["T2"]["smooth_example"] = {"beta": SM.beta, "a_fold": a_sm, "a_star": float(capacity_fold(SM)["a_star"]),
                             "right": float(capacity_fold(SM)["right"])}
for p, a0, col, lab in ((EX, a_star, C["rush"], "capacity fold (slope 1)"), (SM, a_sm, C["calm"], "smooth fold (slope 1/2)")):
    da = 10.0 ** np.linspace(-4, -1.3, 28)
    gap = []
    for d in da:
        eq = [x for x, _ in equilibria(p.with_(a=a0 + d), n=20001) if x > p.k - 0.2]
        gap.append(eq[-1] - eq[-2] if len(eq) >= 2 else np.nan)
    ax[2].loglog(da, gap, "o", ms=3, color=col, label=lab)
    sl = np.polyfit(np.log(da[5:20]), np.log(np.array(gap)[5:20]), 1)[0]
    R["T2"]["loglog_slope_" + ("capacity" if p is EX else "smooth")] = float(sl)
ax[2].set_xlabel("distance past the threshold"); ax[2].set_ylabel("gap between new equilibria")
ax[2].legend(frameon=False, fontsize=7)
fig.tight_layout()
save("t2_fold.pdf")

# ------------------------------------------------------------------ T3  regimes in (k, a) for the four displays
print("T3 ...")


def regime(p):
    st = stable(p)
    lo = any(x < p.k for x in st)
    hi = any(x >= p.k for x in st)
    return 0 if (lo and not hi) else (1 if (lo and hi) else 2)     # 0 no sell-out, 1 both, 2 sell-out only


ks = np.linspace(0.06, 0.94, 89)
As = np.linspace(0.0, 3.0, 121)
cmap = ListedColormap(["#dbe9f4", "#f4d58d", "#e5989b"])
fig, axes = plt.subplots(2, 2, figsize=(7.2, 5.6), sharex=True, sharey=True)
R["T3"] = {"share_bistable": {}}
for ax, sg in zip(axes.ravel(), SIGNALS):
    Z = np.array([[regime(EX.with_(k=kk, a=aa, signal=sg)) for kk in ks] for aa in As])
    ax.pcolormesh(ks, As, Z, cmap=cmap, vmin=0, vmax=2, shading="nearest", rasterized=True)
    ast = np.array([capacity_fold(EX.with_(k=kk, signal=sg))["a_star"] for kk in ks])
    fold = np.array([capacity_fold(EX.with_(k=kk, signal=sg))["fold"] for kk in ks])
    ax.plot(ks, np.where(fold, ast, np.nan), color=C["ink"], lw=1.2, label="$a^*(k)$, capacity fold")
    ax.plot(ks, np.where(~fold, ast, np.nan), color=C["ink"], lw=1.0, ls=":", label="$a^*(k)$, no fold")
    ax.set_ylim(0, 3); ax.set_title(NAMES[sg], fontsize=9)
    R["T3"]["share_bistable"][sg] = float((Z == 1).mean())
for ax in axes[1]:
    ax.set_xlabel("supply per buyer $k$")
for ax in axes[:, 0]:
    ax.set_ylabel(r"social strength $a$")
axes[0, 0].legend(frameon=False, loc="upper right", fontsize=7)
fig.legend(handles=[Patch(color="#dbe9f4", label="no sold-out equilibrium"),
                    Patch(color="#f4d58d", label="bistable: calm and sold-out"),
                    Patch(color="#e5989b", label="sold-out only")], loc="lower center", ncol=3, frameon=False)
fig.subplots_adjust(bottom=0.14)
save("t3_phase.pdf")

# ------------------------------------------------------------------ T4  where multiplicity needs both channels
print("T4 ...")
Ds = np.linspace(0.0, 2.0, 101)
As2 = np.linspace(0.0, 4.0, 121)
fig, axes = plt.subplots(1, 2, figsize=(7.2, 3.0), sharey=True)
R["T4"] = {}
for ax, av in zip(axes, ("ration", "linear")):
    base = EX.with_(avail=av)
    multi_D = np.array([len(stable(base.with_(D=d, a=0.0))) > 1 for d in Ds])
    multi_a = np.array([len(stable(base.with_(D=0.0, a=a))) > 1 for a in As2])
    Z = np.zeros((len(As2), len(Ds)))
    for i, a in enumerate(As2):
        for j, d in enumerate(Ds):
            both = len(stable(base.with_(D=d, a=a))) > 1
            Z[i, j] = 0 if not both else (1 if not (multi_D[j] or multi_a[i]) else 2)
    ax.pcolormesh(Ds, As2, Z, cmap=ListedColormap(["#f2f2f2", "#f4d58d", "#bfbfbf"]), vmin=0, vmax=2,
                  shading="nearest", rasterized=True)
    ax.set_xlabel("option value of waiting $D$"); ax.set_title("uniform rationing" if av == "ration" else "linear benchmark", fontsize=9)
    R["T4"][av] = {"share_joint_only": float((Z == 1).mean()), "share_single_suffices": float((Z == 2).mean())}
axes[0].set_ylabel(r"social strength $a$")
axes[1].legend(handles=[Patch(color="#f2f2f2", label="unique equilibrium"),
                        Patch(color="#f4d58d", label="multiple only with both channels"),
                        Patch(color="#bfbfbf", label="multiple with one channel alone")],
               frameon=False, fontsize=7, loc="upper right")
save("t4_joint.pdf")

# ------------------------------------------------------------------ T5  what the display shows
print("T5 ...")
ks5 = np.linspace(0.1, 0.9, 81)
fig, ax = plt.subplots(1, 3, figsize=(7.4, 2.8))
for axx, beta5 in zip(ax[:2], (4.0, 40.0)):
    for sg in SIGNALS:
        axx.plot(ks5, [rush_threshold(kk, 1.0, beta5, max(kk, 0.5), sg) for kk in ks5], LS[sg], color=C["ink"], label=NAMES[sg])
    axx.set_title(rf"rush threshold, $\beta={beta5:g}$", fontsize=9); axx.set_xlabel("supply per buyer $k$")
    axx.set_ylim(0, 2.6)
ax[0].set_ylabel(r"minimum social strength $a^c$"); ax[1].legend(frameon=False, fontsize=6.5, loc="upper right")
R["T5"] = {f"k={kk}": {sg: rush_threshold(kk, 1.0, 40.0, max(kk, 0.5), sg) for sg in SIGNALS} for kk in (0.2, 0.5, 0.8)}
# capacity response of the sold-out equilibrium
ks_r = np.linspace(0.25, 0.75, 51)
resp = {}
for sg in SIGNALS:
    aa = 2.5 if sg in ("apps", "sales") else 1.6
    top = [max(stable(EX.with_(k=kk, a=aa, signal=sg))) for kk in ks_r]
    resp[sg] = top
    ax[2].plot(ks_r, top, LS[sg], color=C["ink"], label=NAMES[sg])
ax[2].plot(ks_r, ks_r, color=C["mid"], lw=0.6)
ax[2].set_xlabel("supply per buyer $k$"); ax[2].set_ylabel("sold-out equilibrium $m^*$"); ax[2].set_title("capacity response ($u<0$)", fontsize=9)
fig.tight_layout()
save("t5_display.pdf")
R["T5"]["capacity_response_slope_sign"] = {sg: float(np.sign(resp[sg][-1] - resp[sg][0])) for sg in SIGNALS}
R["T5"]["capacity_response_endpoints"] = {sg: [float(resp[sg][0]), float(resp[sg][-1])] for sg in SIGNALS}

# ------------------------------------------------------------------ T6  the forfeited deposit
print("T6 ...")
x, sd, cc = -0.2, 0.3, 0.0                      # X ~ N(-0.2, 0.3^2): overpriced in expectation
ds = np.linspace(0.0, 1.0, 201)
prim = [primitives(x, sd, d, cc) for d in ds]
ud = np.array([pr[0] for pr in prim])
d_star = float(ds[np.argmin(np.abs(ud))])
k6, beta6, J6 = 0.6, 8.0, 0.2
fig, ax = plt.subplots(1, 4, figsize=(7.6, 2.4))
ax[0].plot(ds, ud, color=C["ink"]); ax[0].axhline(0, color=C["mid"], lw=0.6); ax[0].axvline(d_star, color=C["mid"], lw=0.6, ls=":")
ax[0].set_ylabel("allocated surplus $u(d)$")
T6 = {}
for om, col, lab in ((1.0, C["rush"], "display visible"), (0.0, C["calm"], "display hidden")):
    for chi, ls in ((0.0, "-"), (1.0, "--")):
        ms, ws, cs = [], [], []
        for (u_d, D_, q_, pi_) in prim:
            p = MF(u=u_d, D=D_, k=k6, a=om * J6, beta=beta6, avail="ration", q=q_, chi=chi, pi=pi_)
            mh = max(stable(p)); ms.append(mh); ws.append(float(material_welfare(mh, p))); cs.append(pi_ * min(mh, k6) / k6)
        ax[1].plot(ds, ms, ls, color=col, label=f"{lab}, $\\chi={chi:g}$")
        ax[2].plot(ds, cs, ls, color=col)
        ax[3].plot(ds, ws, ls, color=col)
        T6[f"omega={om:g}|chi={chi:g}"] = {"m_at_d0": ms[0], "m_at_d1": ms[-1], "W_at_d0": ws[0], "W_at_d1": ws[-1],
                                           "W_at_d=0.2": ws[40], "m_at_d=0.2": ms[40]}
ax[1].set_ylabel("largest stable $m^*$")
from matplotlib.lines import Line2D  # noqa: E402
fig.legend(handles=[Line2D([], [], color=C["rush"], label="display visible"), Line2D([], [], color=C["calm"], label="display hidden"),
                    Line2D([], [], color=C["ink"], ls="-", label=r"cancelled homes withheld ($\chi=0$)"),
                    Line2D([], [], color=C["ink"], ls="--", label=r"re-offered ($\chi=1$)")],
           loc="lower center", ncol=4, frameon=False, fontsize=7)
ax[2].set_ylabel("cancellations per unit offered")
ax[3].axhline(0, color=C["mid"], lw=0.6); ax[3].set_ylabel("material buyer surplus $W$")
for a_ in ax:
    a_.set_xlabel("forfeited deposit $d$")
fig.tight_layout(rect=(0, 0.08, 1, 1))
save("t6_deposit.pdf")
R["T6"] = {"x": x, "sd": sd, "d_star": d_star, "G": prim[0][1], "q": prim[0][2], "k": k6, "beta": beta6, "J": J6, **T6}

# ------------------------------------------------------------------ T7  visibility and buyer surplus; experienced social utility
print("T7 ...")
oms = np.linspace(0, 1, 201)
J7 = 3.2
fig, ax = plt.subplots(1, 3, figsize=(7.4, 2.7))
lo, hi, wlo, whi = [], [], [], []
for om in oms:
    p = EX.with_(a=om * J7)
    st = stable(p)
    lo.append(min(st)); hi.append(max(st))
    wlo.append(float(material_welfare(min(st), p))); whi.append(float(material_welfare(max(st), p)))
lo, hi, wlo, whi = map(np.array, (lo, hi, wlo, whi))
ax[0].plot(oms, lo, color=C["calm"], label="smallest stable"); ax[0].plot(oms, hi, color=C["rush"], label="largest stable")
ax[0].axhline(EX.k, color=C["mid"], lw=0.6, ls=":"); ax[0].set_xlabel(r"visibility $\omega$"); ax[0].set_ylabel("applications $m^*$"); ax[0].legend(frameon=False, fontsize=7)
ax[1].plot(oms, wlo, color=C["calm"]); ax[1].plot(oms, whi, color=C["rush"]); ax[1].axhline(0, color=C["mid"], lw=0.6)
ax[1].set_xlabel(r"visibility $\omega$"); ax[1].set_ylabel("material buyer surplus $W(m^*)$")
a_arr = oms * J7
s_hi = signal(hi, EX)
ax[2].plot(oms, whi, "-", color=C["ink"], label=r"material only ($\theta=0$)")
ax[2].plot(oms, whi - (1 - hi) * a_arr * s_hi, "--", color=C["rush"], label=r"regret of non-applicants ($\theta=1$)")
ax[2].plot(oms, whi + hi * a_arr * s_hi, ":", color=C["calm"], label=r"enjoyment of applicants ($\theta=1$)")
ax[2].axhline(wlo[0], color=C["mid"], lw=0.6)
ax[2].set_xlabel(r"visibility $\omega$"); ax[2].set_ylabel("surplus incl. social utility"); ax[2].legend(frameon=False, fontsize=6, loc="upper left")
ax[2].set_ylim(-0.6, 4.2)
fig.tight_layout()
save("t7_welfare.pdf")
R["T7"] = {"J": J7, "W_hidden": float(wlo[0]), "W_visible_calm": float(wlo[-1]), "W_visible_rush": float(whi[-1]),
           "m_hidden": float(lo[0]), "m_visible_rush": float(hi[-1]),
           "omega_first_bistable": float(oms[np.argmax(hi - lo > 0.05)]),
           "W_all_wait": float(material_welfare(1e-9, EX)), "W_sold_out": float(EX.k * EX.u)}

# ------------------------------------------------------------------ T9  robustness of the sold-out threshold and the bistable range
print("T9 ...")
xN, sdN, dN, cN = -0.3, 3.0, 3.0, 0.3           # X ~ N(-0.3, 3^2), deposit 3, commitment cost 0.3: u = -0.3, 18% cancel
uN, DN, qN, piN = primitives(xN, sdN, dN, cN)
NB = MF(u=uN, D=DN, k=0.6, a=0.0, beta=2.0, avail="ration", q=qN, pi=piN)
R["T9"] = {"primitives": {"x": xN, "sd": sdN, "d": dN, "c": cN, "u": uN, "D": DN, "q": qN, "pi": piN}}
fig, ax = plt.subplots(1, 4, figsize=(7.6, 2.5), sharey=True)
sweeps = [("chi", np.linspace(0, 1, 41), r"share of cancelled units re-offered $\chi$", lambda v: NB.with_(chi=v)),
          ("c0", np.linspace(0, 0.5, 41), r"application cost $c_0$", lambda v: NB.with_(c0=v)),
          ("g", np.linspace(0, 2.0, 41), r"spot-price premium $g$",
           lambda v: NB.with_(D=primitives(xN, sdN, dN, cN, v)[1], q=primitives(xN, sdN, dN, cN, v)[2])),
          ("xi", np.linspace(0, 0.5, 41), r"inflation of the displayed count $\xi$", None)]
for a_, (name, vals, lab, make) in zip(ax, sweeps):
    lo_w, hi_w, ast, fold = [], [], [], []
    for v in vals:
        if name == "xi":                        # displayed statistic m + xi: equivalent to an application cost of -a*xi
            p = NB
            aa = np.linspace(0.0, 4.0, 801)
            multi = np.array([len(stable(p.with_(a=a, c0=-a * v))) > 1 for a in aa])
            w = (aa[multi].min(), aa[multi].max()) if multi.any() else (np.nan, np.nan)
            cfv = capacity_fold(p)
            a_st = (L(p.k, p.beta) + cfv["b"]) / (p.k + v)
            ast.append(a_st); fold.append(True)
        else:
            p = make(v)
            w = window(p, 0.0, 4.0, 801)
            cfv = capacity_fold(p)
            ast.append(float(cfv["a_star"])); fold.append(cfv["fold"])
        lo_w.append(w[0]); hi_w.append(w[1])
    a_.fill_between(vals, lo_w, hi_w, color="#f4d58d", lw=0, label="bistable range")
    ast, fold = np.array(ast), np.array(fold, dtype=bool)
    a_.plot(vals, np.where(fold, ast, np.nan), color=C["ink"], lw=1.2, label="$a^*$, capacity fold")
    a_.plot(vals, np.where(~fold, ast, np.nan), color=C["ink"], lw=1.0, ls=":", label="$a^*$, no fold")
    a_.set_xlabel(lab, fontsize=7.5); a_.set_ylim(0, 4)
    R["T9"][name] = {"values": [float(vals[0]), float(vals[-1])], "a_star": [float(ast[0]), float(ast[-1])],
                     "window_first": [float(lo_w[0]), float(hi_w[0])], "window_last": [float(lo_w[-1]), float(hi_w[-1])],
                     "fold_share": float(np.mean(fold)),
                     "fold_lost_at": float(vals[np.argmax(~fold)]) if (~fold).any() else None}
ax[0].set_ylabel(r"social strength $a$"); ax[0].legend(frameon=False, fontsize=7, loc="upper left")
fig.tight_layout()
save("t9_robust.pdf")

json.dump(R, open(os.path.join(OUT, "results_theory.json"), "w"), indent=1, default=float)
print(json.dumps(R, indent=1, default=float))
