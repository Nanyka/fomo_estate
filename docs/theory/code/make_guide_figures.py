"""Figures and hand-check numbers for docs/theory/fomo_launch_model.md (v0.3).

Run:  python3 docs/theory/code/make_guide_figures.py
"""
import os, sys
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "abm"))
from fomo_abm.meanfield import (MF, H, availability, capacity_fold, close_probability, delta, equilibria,  # noqa: E402
                                horizon_threshold, material_welfare, passage_time, potential_barrier,
                                rationing_fold, rush_threshold, sigmoid, threshold_map)

OUT = os.path.join(ROOT, "docs", "theory", "figures")
EX = MF(u=-0.3, D=1.0, k=0.6, a=1.5, beta=2.0, avail="ration", q=0.5)      # the worked example
CALM, RUSH, MID, INK = "#2a6f97", "#c1121f", "#8d99ae", "#222222"
plt.rcParams.update({"font.size": 9, "axes.spines.top": False, "axes.spines.right": False})
m = np.linspace(1e-4, 1 - 1e-4, 4001)

# 1. timeline -------------------------------------------------------------------------------------------------------
# Boxes are placed from their measured widths, so they cannot overlap whatever the labels or the font.
fig = plt.figure(figsize=(9.6, 1.0)); ax = fig.add_axes([0, 0, 1, 1]); ax.axis("off"); ax.set_xlim(0, 1); ax.set_ylim(0, 1)
steps = ["1 Launch\napply or wait", "2 Allocation\nlottery if m > k", "3 Reservation\npay deposit d", "4 Information\nlearn own value",
         "5 Completion\ncomplete or cancel", "6 Spot market\nleftover homes"]
boxes = [ax.text(0.5, 0.5, s_, ha="center", va="center", fontsize=8.5, bbox=dict(boxstyle="round,pad=0.5", fc="#f1f3f5", ec=MID))
         for s_ in steps]
fig.canvas.draw()
figw = fig.bbox.width
widths = [t.get_bbox_patch().get_window_extent().width / figw for t in boxes]
edge = 0.01
gap = (1 - 2 * edge - sum(widths)) / (len(steps) - 1)
assert gap > 0.02, "timeline labels too wide for the figure"
x = edge
for i, (t, w) in enumerate(zip(boxes, widths)):
    t.set_position((x + w / 2, 0.5))
    if i < len(steps) - 1:
        ax.annotate("", xy=(x + w + gap * 0.85, 0.5), xytext=(x + w + gap * 0.15, 0.5), arrowprops=dict(arrowstyle="->", color=INK))
    x += w + gap
fig.savefig(os.path.join(OUT, "g1_timeline.png"), dpi=170); plt.close(fig)

# 2. the pieces: Q, A, Delta -------------------------------------------------------------------------------------------
fig, ax = plt.subplots(1, 3, figsize=(8.6, 2.6))
ax[0].plot(m, np.minimum(1, EX.k / m), color=INK); ax[0].set_title("Q(m): chance an applicant gets a home", fontsize=8.5)
ax[1].plot(m, availability(m, EX), color=INK); ax[1].set_title("A(m): chance a waiter can still buy", fontsize=8.5)
for a_, c_, ls in ((0.0, CALM, "-"), (1.5, RUSH, "-")):
    ax[2].plot(m, delta(m, EX.with_(a=a_)), color=c_, ls=ls, label=f"a = {a_}")
ax[2].axhline(0, color=MID, lw=0.6); ax[2].set_title(r"$\Delta(m)$: advantage of applying", fontsize=8.5); ax[2].legend(frameon=False)
for a_ in ax:
    a_.axvline(0.2, color=MID, lw=0.7, ls=":"); a_.axvline(0.6, color=MID, lw=0.7, ls=":"); a_.set_xlabel("share applying m")
ax[0].text(0.2, 0.72, " rationing\n starts", fontsize=7, color=MID); ax[0].text(0.6, 0.63, " sold out\n (m = k)", fontsize=7, color=MID)
fig.tight_layout(); fig.savefig(os.path.join(OUT, "g2_pieces.png"), dpi=170); plt.close(fig)

# 3. response curve and H ---------------------------------------------------------------------------------------------
fig, ax = plt.subplots(1, 2, figsize=(8.2, 3.0))
for a_, c_ in ((0.0, CALM), (1.5, RUSH)):
    ax[0].plot(m, sigmoid(EX.beta * delta(m, EX.with_(a=a_))), color=c_, label=f"a = {a_}")
ax[0].plot([0, 1], [0, 1], color=MID, lw=0.8); ax[0].set_xlabel("share applying m"); ax[0].set_ylabel("share who want to apply, F(m)")
ax[0].legend(frameon=False); ax[0].set_title("Equilibria: F crosses the diagonal", fontsize=8.5)
for a_, c_, ls in ((0.0, CALM, "-"), (0.838, INK, "--"), (1.5, RUSH, "-"), (3.034, INK, ":"), (3.6, "#6a4c93", "-")):
    ax[1].plot(m, H(m, EX.with_(a=a_)), color=c_, ls=ls, label=f"a = {a_}")
ax[1].axhline(0, color=MID, lw=0.8); ax[1].set_ylim(-1.2, 1.6); ax[1].set_xlabel("share applying m"); ax[1].set_ylabel("H(m) = L(m) − Δ(m)")
ax[1].axvline(0.2, color=MID, lw=0.7, ls=":"); ax[1].axvline(0.6, color=MID, lw=0.7, ls=":")
ax[1].legend(frameon=False, fontsize=7); ax[1].set_title("Same thing: H crosses zero", fontsize=8.5)
fig.tight_layout(); fig.savefig(os.path.join(OUT, "g3_equilibrium.png"), dpi=170); plt.close(fig)

# 4. the h-curve: read equilibria off a horizontal line ---------------------------------------------------------------
fig, ax = plt.subplots(figsize=(5.6, 3.6))
h = threshold_map(m, EX)
ax.plot(m[m <= 0.2], h[m <= 0.2], color=CALM, lw=2, label="calm (stable)")
sel = (m >= 0.2) & (m <= 0.6); ax.plot(m[sel], h[sel], color=MID, lw=2, label="tipping point (unstable)")
ax.plot(m[m >= 0.6], h[m >= 0.6], color=RUSH, lw=2, label="rush (stable)")
for a_, lab in ((0.838, "a* = 0.838"), (3.034, "a† = 3.034")):
    ax.axhline(a_, color=INK, lw=0.7, ls="--"); ax.text(0.99, a_ + 0.06, lab, ha="right", fontsize=8)
ax.axhline(1.5, color="#e09f3e", lw=1.0); ax.text(0.02, 1.56, "a = 1.5: three crossings", fontsize=8, color="#b7791f")
for e_, _ in equilibria(EX):
    ax.plot(e_, 1.5, "o", color="#e09f3e", ms=5)
ax.set_ylim(-0.5, 4.5); ax.set_xlabel("share applying m"); ax.set_ylabel("h(m): social weight that makes m an equilibrium")
ax.legend(frameon=False, fontsize=8, loc="upper center")
fig.tight_layout(); fig.savefig(os.path.join(OUT, "g4_hcurve.png"), dpi=170); plt.close(fig)

# 5. passage time ---------------------------------------------------------------------------------------------------
rf = rationing_fold(EX); ad = rf["a_dag"]
aa = np.linspace(ad + 0.002, 3.6, 120); T = [passage_time(EX.with_(a=a_)) for a_ in aa]
fig, ax = plt.subplots(figsize=(5.0, 3.0))
ax.plot(aa, T, color=INK); ax.axvline(ad, color=MID, ls=":"); ax.axhline(40, color=RUSH, lw=0.8, ls="--")
aT = horizon_threshold(EX, 40.0, ad + 1e-6, 3.6); ax.plot(aT, 40, "o", color=RUSH)
ax.text(aT + 0.01, 44, f"a_T = {aT:.3f}  (launch lasts 40)", fontsize=8, color=RUSH); ax.text(ad + 0.004, 110, "a†", fontsize=9, color=MID)
ax.set_ylim(0, 130); ax.set_xlabel("social weight a"); ax.set_ylabel("time for a calm launch to reach capacity")
fig.tight_layout(); fig.savefig(os.path.join(OUT, "g5_passage.png"), dpi=170); plt.close(fig)

# paper figures as PNG ---------------------------------------------------------------------------------------------
import subprocess
for name in ("t2_fold", "t4_joint", "t5_display", "t6_deposit", "t7_welfare", "a2_selection", "a3_decomposition", "a7_capacity"):
    src = os.path.join(ROOT, "paper", "figures", name + ".pdf")
    subprocess.run(["sips", "-s", "format", "png", "-Z", "1800", src, "--out", os.path.join(OUT, "p_" + name + ".png")],
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

# hand-check numbers ------------------------------------------------------------------------------------------------
if __name__ == "__main__":
    print("fold at capacity:", capacity_fold(EX)); print("fold at rationing:", rf)
    for a_ in (0.0, 1.5):
        e = equilibria(EX.with_(a=a_)); print("a =", a_, "equilibria", [round(x[0], 4) for x in e],
                                              "W", [round(float(material_welfare(x[0], EX.with_(a=a_))), 3) for x in e])
    p = EX.with_(a=1.5); ms = equilibria(p)[-1][0]
    Hp = 1 / (p.beta * ms * (1 - ms)) - (-p.k * p.u / ms ** 2 + p.a)
    print("rush, application count: m* =", round(ms, 4), " H' =", round(Hp, 3), " dm/dk =", round((p.u / ms) / Hp, 4))
    pc = p.with_(signal="sales"); e = equilibria(pc); print("reserved-unit count, a = 1.5:", [round(x[0], 4) for x in e])
    for a_ in (2.0, 2.5):
        e = equilibria(pc.with_(a=a_)); mc = e[-1][0]
        Hc = 1 / (pc.beta * mc * (1 - mc)) - (-pc.k * pc.u / mc ** 2)
        print(f"reserved-unit count, a = {a_}: m* = {mc:.4f}  H' = {Hc:.3f}  dm/dk = {((pc.u / mc + a_) / Hc):.4f}")
        ea = equilibria(p.with_(a=a_))[-1][0]; Ha = 1 / (p.beta * ea * (1 - ea)) - (-p.k * p.u / ea ** 2 + a_)
        print(f"application count,   a = {a_}: m* = {ea:.4f}  H' = {Ha:.3f}  dm/dk = {((p.u / ea) / Ha):.4f}")
    for sg in ("apps", "sales"):
        print("rush threshold a^c(r = 0.9), beta = 2,", sg, round(rush_threshold(0.6, 0.3, 2.0, 0.9, sg), 4),
              "| k = 0.2, beta = 50:", round(rush_threshold(0.2, 0.3, 50.0, 0.5, sg), 4))
    # deposit d = 1 in the two-point example: u = 1 - d/2 = 0.5, half of reservations cancelled
    for a_ in (0.0, 1.5):
        pd_ = EX.with_(u=0.5, pi=0.5, a=a_); e = equilibria(pd_)
        print("deposit 1, a =", a_, "equilibria", [round(x[0], 4) for x in e], "cancellations at largest", round(0.5 * min(e[-1][0], 0.6), 3),
              "W", [round(float(material_welfare(x[0], pd_)), 3) for x in e])
    print("barrier at a = 1.5:", potential_barrier(EX), " a_T(40) =", aT, " T_k(3.1) =", passage_time(EX.with_(a=3.1)))
    print("stay at capacity N = 100:", [(a_, round(close_probability(EX.with_(a=a_), 100, 60, 40.0, start=60), 3)) for a_ in (0.9, 1.0, 1.2)])
