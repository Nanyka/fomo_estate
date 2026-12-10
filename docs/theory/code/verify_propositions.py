"""
Numerical checks for the propositions in docs/theory/fomo_launch_model.md.

The model (mean-field launch game):
    u   = V - p - c          net expected payoff of buying at launch (if you get a plot)
    D   = delta * G          discounted option value of waiting (if your plot is still free)
    k   in (0,1)             plots per buyer (scarcity)
    w   in [0,1]             visibility of peer purchases (omega)
    J   >= 0                 behavioral FOMO weight (peer regret + positional concern)
    beta > 0                 choice sharpness (logit)

    Delta(m) = u - D*(1 - m/k) + w*J*m      for m <= k
    Delta(m) = (k/m)*u + w*J*m              for m >  k
    F(m)     = sigmoid(beta * Delta(m))
    equilibrium: m = F(m)

Run:  python3 docs/theory/code/verify_propositions.py
"""
import numpy as np
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import os

FIG = os.path.join(os.path.dirname(__file__), "..", "figures")
os.makedirs(FIG, exist_ok=True)
rng = np.random.default_rng(42)


def sigmoid(x):
    return 1.0 / (1.0 + np.exp(-x))


def Delta(m, u, D, k, w, J):
    m = np.asarray(m, dtype=float)
    low = u - D * (1 - m / k) + w * J * m
    high = (k / np.maximum(m, 1e-12)) * u + w * J * m
    return np.where(m <= k, low, high)


def F(m, beta, u, D, k, w, J):
    return sigmoid(beta * Delta(m, u, D, k, w, J))


def G_gap(m, beta, u, D, k, w, J):
    """g(m) = F(m) - m, computed without rounding error near m = 1."""
    m = np.asarray(m, dtype=float)
    x = beta * Delta(m, u, D, k, w, J)
    return np.where(m < 0.5, sigmoid(x) - m, (1 - m) - sigmoid(-x))


def fixed_points(beta, u, D, k, w, J, n=200001):
    m = np.linspace(0, 1, n)
    g = G_gap(m, beta, u, D, k, w, J)
    s = np.sign(g)
    idx = np.where(s[:-1] * s[1:] < 0)[0]
    roots = [float(x) for x in m[s == 0]]          # roots that land exactly on a grid point
    for i in idx:  # bisection refine
        lo, hi = m[i], m[i + 1]
        for _ in range(60):
            mid = 0.5 * (lo + hi)
            if np.sign(G_gap(mid, beta, u, D, k, w, J)) == np.sign(G_gap(lo, beta, u, D, k, w, J)):
                lo = mid
            else:
                hi = mid
        roots.append(0.5 * (lo + hi))
    return sorted(roots)


def check(name, ok):
    print(f"[{'PASS' if ok else 'FAIL'}] {name}")
    return ok


all_ok = True

# ---------- Proposition 0: existence --------------------------------------
ok = True
for _ in range(2000):
    beta = rng.uniform(0.1, 30); u = rng.uniform(-2, 2); D = rng.uniform(0, 2)
    k = rng.uniform(0.05, 0.95); w = rng.uniform(0, 1); J = rng.uniform(0, 3)
    ok &= len(fixed_points(beta, u, D, k, w, J, n=20001)) >= 1
all_ok &= check("P0 existence: every random market has >= 1 equilibrium", ok)

# ---------- Proposition 3(i): uniqueness when beta*S < 4 (u >= 0) ---------
ok = True
for _ in range(3000):
    k = rng.uniform(0.05, 0.95); D = rng.uniform(0, 2); w = rng.uniform(0, 1); J = rng.uniform(0, 3)
    S = D / k + w * J
    beta = rng.uniform(0.01, 0.999) * 4 / S
    u = rng.uniform(0, 3)
    ok &= len(fixed_points(beta, u, D, k, w, J, n=20001)) == 1
all_ok &= check("P3(i) uniqueness: beta*S < 4 and u >= 0  =>  exactly 1 equilibrium (3000 random markets)", ok)

# ---------- Proposition 3(ii): three equilibria when beta*S > 4, k > 1/2 --
ok = True
for _ in range(1000):
    k = rng.uniform(0.55, 0.95); D = rng.uniform(0.1, 2); w = rng.uniform(0, 1); J = rng.uniform(0, 3)
    S = D / k + w * J
    beta = rng.uniform(1.05, 4) * 4 / S
    a = -S / 2                     # the "symmetric" net appeal
    u = a + D                      # because a = u - D
    ok &= len(fixed_points(beta, u, D, k, w, J, n=200001)) >= 3
all_ok &= check("P3(ii) multiplicity: beta*S > 4, k > 1/2, a = -S/2  =>  at least 3 equilibria (1000 random markets)", ok)

# ---------- Proposition 1: rational benchmark (J = 0, beta large) ---------
k, D, u, beta = 0.6, 1.0, 0.4, 400.0   # 0 < u < D
fps = fixed_points(beta, u, D, k, 0.0, 0.0)
m_hat = k * (1 - u / D)
ok = len(fps) == 3 and fps[0] < 0.01 and abs(fps[1] - m_hat) < 0.01 and fps[2] > 0.99
all_ok &= check(f"P1 rational coordination game: equilibria ~ (0, {m_hat:.2f}, 1); found {[round(x,3) for x in fps]}", ok)
fps_over = fixed_points(beta, -0.2, D, k, 0.0, 0.0)
all_ok &= check(f"P1 rational buyers never rush an overpriced launch (u<0): equilibria {[round(x,3) for x in fps_over]}",
                max(fps_over) < 0.01)

# ---------- Proposition 2: overpriced rush needs behavioral FOMO ----------
k, D, u, beta, J = 0.6, 1.0, -0.2, 400.0, 1.0     # k|u| = 0.12
fps_vis = fixed_points(beta, u, D, k, 1.0, J)      # w*J = 1 >= 0.12
fps_hid = fixed_points(beta, u, D, k, 0.0, J)      # counter hidden
all_ok &= check(f"P2 overpriced rush exists with visible counter: equilibria {[round(x,3) for x in fps_vis]}",
                max(fps_vis) > 0.99)
all_ok &= check(f"P2 hiding the counter (w=0) removes it: equilibria {[round(x,3) for x in fps_hid]}",
                max(fps_hid) < 0.01)

# ---------- Proposition 4: sudden sell-out and hysteresis -----------------
k, D, w, J, beta = 0.7, 0.7, 1.0, 1.0, 3.0   # S = 1 + 1 = 2, beta*S = 6 > 4
S = D / k + w * J
a_grid = np.linspace(-2.0, 1.0, 601)
m = 0.0
up = []
for a in a_grid:                      # price slowly falls (a rises)
    for _ in range(3000):
        m = float(F(m, beta, a + D, D, k, w, J))
    up.append(m)
down = []
for a in a_grid[::-1]:                # price slowly rises back (a falls)
    for _ in range(3000):
        m = float(F(m, beta, a + D, D, k, w, J))
    down.append(m)
down = down[::-1]
up, down = np.array(up), np.array(down)
jump_up = a_grid[np.argmax(np.diff(up))]
jump_dn = a_grid[np.argmax(np.diff(down))]
ok = np.max(np.diff(up)) > 0.3 and np.max(np.diff(down)) > 0.3 and jump_up > -S / 2 > jump_dn
all_ok &= check(f"P4 hysteresis: jump up at a={jump_up:.2f} > a0={-S/2:.2f} > jump down at a={jump_dn:.2f}", ok)

plt.figure(figsize=(6.4, 4))
plt.plot(a_grid, up, label="price falling (a rises)", lw=2)
plt.plot(a_grid, down, "--", label="price rising back (a falls)", lw=2)
plt.axvline(-S / 2, color="grey", lw=0.8)
plt.xlabel("net appeal of buying now, a  (higher = cheaper launch)")
plt.ylabel("share of buyers rushing at launch, m")
plt.title(f"Sudden sell-out and hysteresis (beta*S = {beta*S:.0f} > 4)")
plt.legend()
plt.tight_layout()
plt.savefig(os.path.join(FIG, "hysteresis.png"), dpi=150)

# ---------- Figure: F(m) vs 45-degree line ---------------------------------
mm = np.linspace(0, 1, 500)
plt.figure(figsize=(6.4, 4))
for bS, ls in [(2.0, ":"), (4.0, "--"), (6.0, "-")]:
    b = bS / S
    plt.plot(mm, F(mm, b, -S / 2 + D, D, k, w, J), ls, label=f"beta*S = {bS:.0f}")
plt.plot(mm, mm, color="black", lw=0.8, label="45-degree line (equilibrium)")
plt.xlabel("share who bought at launch, m (what others do)")
plt.ylabel("F(m): share who then want to buy")
plt.title("Equilibria are where the curve crosses the diagonal")
plt.legend()
plt.tight_layout()
plt.savefig(os.path.join(FIG, "best_response.png"), dpi=150)

# ---------- Proposition 5: social multiplier formula ----------------------
k, D, w, J, beta, u = 0.8, 0.4, 0.5, 1.0, 2.0, 0.1
fps = fixed_points(beta, u, D, k, w, J)
assert len(fps) == 1 and fps[0] <= k, fps
ms = fps[0]
S = D / k + w * J
formula = beta * J * ms * ms * (1 - ms) / (1 - beta * S * ms * (1 - ms))
h = 1e-5
num = (fixed_points(beta, u, D, k, w + h, J)[0] - fixed_points(beta, u, D, k, w - h, J)[0]) / (2 * h)
all_ok &= check(f"P5 social multiplier dm*/dw: formula {formula:.5f} vs numeric {num:.5f}", abs(formula - num) < 1e-3)

# ---------- Proposition 6: identification by logit regression -------------
def logit_fit(X, y, iters=50):
    b = np.zeros(X.shape[1])
    for _ in range(iters):
        p = sigmoid(X @ b)
        W = p * (1 - p)
        b += np.linalg.solve(X.T @ (X * W[:, None]), X.T @ (y - p))
    return b

k, D, J, beta, u = 0.6, 0.6, 1.5, 2.0, 0.3   # true rational slope D/k = 1, behavioral J = 1.5
n = 200_000
m_shown = rng.uniform(0, k, n)        # NPC purchases randomized by the designer
omega = rng.integers(0, 2, n)         # peer feed shown or hidden (randomized)
p_buy = sigmoid(beta * ((u - D) + (D / k) * m_shown + J * omega * m_shown))
y = (rng.uniform(size=n) < p_buy).astype(float)
X = np.column_stack([np.ones(n), m_shown, omega * m_shown])
b0, b1, b2 = logit_fit(X, y)
phi_true = J / (D / k + J)
phi_hat = b2 / (b1 + b2)
all_ok &= check(f"P6 identification: behavioral share Phi true {phi_true:.3f}, estimated {phi_hat:.3f}",
                abs(phi_hat - phi_true) < 0.03)

print("\nALL CHECKS PASSED" if all_ok else "\nSOME CHECKS FAILED")
