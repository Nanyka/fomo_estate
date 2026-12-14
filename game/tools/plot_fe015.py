"""FE-015 figures from docs/engineering/fe015/results.json.  Run: python3 game/tools/plot_fe015.py"""
import json
import os

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.colors import LinearSegmentedColormap

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "docs", "engineering", "fe015")

SEQ = ["#ffffff", "#cce3fd", "#9dc8f7", "#6aabf1", "#338ced", "#2370cd", "#1757ac", "#0e3d7e"]
TEXT, TEXT2, GRID, NA = "#191919", "#666666", "#e4e4e4", "#f2f2f2"
cmap = LinearSegmentedColormap.from_list("seq_blue", SEQ)
plt.rcParams.update({"font.size": 9, "text.color": TEXT, "axes.labelcolor": TEXT, "xtick.color": TEXT2,
                     "ytick.color": TEXT2, "axes.edgecolor": GRID, "font.family": "sans-serif"})

res = json.load(open(os.path.join(OUT, "results.json")))
P, Ks, N0s = res["prices"], res["Ks"], res["n0s"]
idx = {(c["priceEur"], c["K"], c["display"], c["n0"]): c for c in res["cells"]}
V, UC, CASH = res["valueEur"], res["unitCostEur"], res["openingCashEur"]
SUB = (f"Central + standard: value EUR {V // 1000}k, unit cost EUR {UC // 1000}k, N = 100 fresh buyers, T = 5, binding contract. "
       f"Exact; K above {CASH // UC} is not affordable from the EUR {CASH / 1e6:.0f}M opening cash.")


def heat(ax, grid, vmax, fmt, title, rows, rowlabel, best=None, na=None, vmin=0.0):
    data = [[(v if v is not None else float("nan")) for v in row] for row in grid]
    cm = cmap.copy()
    cm.set_bad(NA)
    ax.imshow(data, cmap=cm, vmin=vmin, vmax=vmax, aspect="auto", origin="lower")
    for i, row in enumerate(grid):
        for j, v in enumerate(row):
            if v is None:
                ax.text(j, i, na or "", ha="center", va="center", fontsize=6.5, color=TEXT2)
                continue
            dark = (v - vmin) / (vmax - vmin) > 0.55
            ax.text(j, i, fmt(v), ha="center", va="center", fontsize=6.5, color="#ffffff" if dark else TEXT,
                    fontweight="bold" if best and best[i] == j else "normal")
    ax.set_xticks(range(len(P)), [f"{p // 1000}" for p in P])
    ax.set_yticks(range(len(rows)), [str(r) for r in rows])
    ax.set_xlabel("Price per home (EUR thousand)")
    ax.set_ylabel(rowlabel)
    ax.set_title(title, fontsize=9.5, loc="left")
    ax.axvline(P.index(V) if V in P else -1, color=TEXT2, lw=0.8, ls=(0, (2, 2)))
    for s in ax.spines.values():
        s.set_visible(False)
    ax.tick_params(length=0)


def save(fig, name):
    fig.savefig(os.path.join(OUT, name), bbox_inches="tight", facecolor="white")
    plt.close(fig)


# 1. Expected realised profit by price and capacity (hidden vs apps, n0 = 0)
fig, axes = plt.subplots(1, 2, figsize=(15, 4.2), dpi=150, sharey=True)
vmax = max(c["expRealisedProfitEur"] for c in res["cells"] if c["n0"] == 0) / 1e3
for ax, d in zip(axes, ["hidden", "apps"]):
    g = [[idx[(p, K, d, 0)]["expRealisedProfitEur"] / 1e3 for p in P] for K in Ks]
    best = [max(range(len(P)), key=lambda j: g[i][j]) for i in range(len(Ks))]
    heat(ax, g, vmax, lambda v: f"{v:.0f}", f"Expected realised profit, EUR thousand: counter {'hidden' if d == 'hidden' else 'shown'}, n0 = 0 (bold = best price)",
         Ks, "Homes released K")
fig.suptitle(SUB + " Dashed line = fundamental value.", fontsize=8.5, color=TEXT2, x=0.01, ha="left", y=0.01)
save(fig, "fe015_profit.png")

# 2. Sell-through by price and capacity (apps, n0 = 0)
fig, axes = plt.subplots(1, 2, figsize=(15, 4.2), dpi=150, sharey=True)
for ax, d in zip(axes, ["hidden", "apps"]):
    g = [[100 * idx[(p, K, d, 0)]["sellThrough"] for p in P] for K in Ks]
    heat(ax, g, 100, lambda v: f"{v:.0f}", f"Expected sell-through, % of released homes sold: counter {'hidden' if d == 'hidden' else 'shown'}, n0 = 0",
         Ks, "Homes released K")
fig.suptitle(SUB, fontsize=8.5, color=TEXT2, x=0.01, ha="left", y=0.01)
save(fig, "fe015_sellthrough.png")

# 3. Incremental profit from showing the counter (apps - hidden), n0 = 0 and n0 = 80
fig, axes = plt.subplots(1, 2, figsize=(15, 4.2), dpi=150, sharey=True)
inc = {n0: [[(idx[(p, K, "apps", n0)]["expRealisedProfitEur"] - idx[(p, K, "hidden", n0)]["expRealisedProfitEur"]) / 1e3 for p in P] for K in Ks] for n0 in (0, 80)}
vmax = max(max(max(r) for r in g) for g in inc.values())
for ax, n0 in zip(axes, (0, 80)):
    heat(ax, inc[n0], vmax, lambda v: f"{v:.0f}" if abs(v) >= 0.5 else "0",
         f"Extra expected profit from showing the counter, EUR thousand: n0 = {n0}", Ks, "Homes released K")
fig.suptitle(SUB + " Showing the counter never lowers expected profit in this grid (smallest difference -0.0000002).",
             fontsize=8.5, color=TEXT2, x=0.01, ha="left", y=0.01)
save(fig, "fe015_visibility.png")

# 4. P(ending above the tipping point) where the visible market has several equilibria, by price x n0, K = 10 and 20
fig, axes = plt.subplots(1, 2, figsize=(15, 2.9), dpi=150, sharey=True)
for ax, K in zip(axes, (10, 20)):
    g = [[(100 * idx[(p, K, "apps", n0)]["pAboveTipping"]) if idx[(p, K, "apps", n0)]["multiple"] else None for p in P] for n0 in N0s]

    def fmt(v):
        return "<0.1" if 0 < v < 0.1 else f"{v:.0f}" if v >= 0.5 or v == 0 else f"{v:.1f}"
    heat(ax, g, 100, fmt, f"K = {K}, counter shown: chance (%) of ending above the tipping point\n(grey = single equilibrium, no tipping point)",
         N0s, "Applicants at opening n0", na="–")
fig.suptitle(SUB, fontsize=8.5, color=TEXT2, x=0.01, ha="left", y=-0.04)
save(fig, "fe015_rush.png")
print("ok")
