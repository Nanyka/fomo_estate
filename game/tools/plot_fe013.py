"""FE-013 figures from docs/engineering/fe013/*.json.  Run: python3 game/tools/plot_fe013.py"""
import json
import os

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.colors import LinearSegmentedColormap

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "docs", "engineering", "fe013")

# Reference palette (dataviz skill): sequential blue 100 -> 700, text inks, recessive grid.
SEQ = ["#ffffff", "#cce3fd", "#9dc8f7", "#6aabf1", "#338ced", "#2370cd", "#1757ac", "#0e3d7e"]
TEXT, TEXT2, GRID, SERIES = "#191919", "#666666", "#e4e4e4", "#257de0"
cmap = LinearSegmentedColormap.from_list("seq_blue", SEQ)
plt.rcParams.update({"font.size": 10, "text.color": TEXT, "axes.labelcolor": TEXT, "xtick.color": TEXT2,
                     "ytick.color": TEXT2, "axes.edgecolor": GRID, "font.family": "sans-serif"})

res = json.load(open(os.path.join(OUT, "results.json")))
Ts, n0s, prim = res["Ts"], res["n0s"], res["primaryRegime"]
grid = [[next(c for c in res["cells"] if c["T"] == T and c["n0"] == n0)["probs"][prim] for n0 in n0s] for T in Ts]
eq = [e["m"] for e in res["equilibria"]]

# 1. Heatmap
fig, ax = plt.subplots(figsize=(11, 3.6), dpi=160)
im = ax.imshow(grid, cmap=cmap, vmin=0, vmax=1, aspect="auto", origin="lower")
for i, T in enumerate(Ts):
    for j, n0 in enumerate(n0s):
        v = grid[i][j]
        ax.text(j, i, f"{100 * v:.0f}", ha="center", va="center", fontsize=8, color="#ffffff" if v > 0.55 else TEXT)
ax.set_xticks(range(len(n0s)), [str(n) for n in n0s])
ax.set_yticks(range(len(Ts)), [str(t) for t in Ts])
ax.set_xlabel("Applicants when the window opens, n0 (of 100 buyers)")
ax.set_ylabel("Window length T\n(revisions per buyer)")
tip = eq[1] * 100
ax.set_title(f"Chance (%) that a launch ends in the rush (within 10 points of {eq[2]:.3f}); tipping point {tip:.1f} applicants\n"
             "Exact finite-buyer law, bistable reference calibration (u = -0.3, D = 1, k = 0.6, beta = 2, a = 1.5), N = 100",
             fontsize=10, loc="left")
for s in ax.spines.values():
    s.set_visible(False)
ax.tick_params(length=0)
cb = fig.colorbar(im, ax=ax, fraction=0.025, pad=0.01)
cb.outline.set_visible(False)
cb.set_ticks([0, 0.5, 1], labels=["0%", "50%", "100%"])
fig.tight_layout()
fig.savefig(os.path.join(OUT, "fe013_heatmap.png"))
plt.close(fig)

# 2. Trajectories: small multiples, one panel per starting level
tr = json.load(open(os.path.join(OUT, "trajectories.json")))
N = tr["N"]
starts = sorted({t["n0"] for t in tr["trajectories"]})
fig, axes = plt.subplots(1, len(starts), figsize=(14, 3.4), dpi=160, sharey=True)
for ax, n0 in zip(axes, starts):
    for e, name in zip(eq, ["calm", "tipping", "rush"]):
        ax.axhline(e, color=TEXT2, lw=0.8, ls=(0, (3, 3)), zorder=1)
        if n0 == starts[-1]:
            ax.text(20.4, e, f"{name} {e:.3f}", va="center", fontsize=8, color=TEXT2)
    for t in (x for x in tr["trajectories"] if x["n0"] == n0):
        ax.step(t["t"], [n / N for n in t["n"]], where="post", color=SERIES, lw=1.6, alpha=0.85, zorder=2)
    ax.set_title(f"n0 = {n0}", fontsize=10)
    ax.set_xlim(0, 20)
    ax.set_ylim(0, 1)
    ax.set_xlabel("time T")
    ax.grid(axis="y", color=GRID, lw=0.6)
    for s in ("top", "right"):
        ax.spines[s].set_visible(False)
axes[0].set_ylabel("Share of buyers applying")
fig.suptitle("Simulated launches: 4 seeded runs per starting level (bistable reference calibration, N = 100). Dashed: analytical equilibria.",
             x=0.01, ha="left", fontsize=10)
fig.tight_layout(rect=(0, 0, 0.95, 0.93))
fig.savefig(os.path.join(OUT, "fe013_trajectories.png"))
plt.close(fig)
print("wrote fe013_heatmap.png, fe013_trajectories.png")
