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
    return sorted(float(r) for r in roots)


def check(name, ok):
    print(f"[{'PASS' if ok else 'FAIL'}] {name}")
    return ok



def r3(xs):
    return [round(x, 3) for x in xs]


def random_market(kmin=0.05, kmax=0.95):
    k = rng.uniform(kmin, kmax); D = rng.uniform(0.01, 2); w = rng.uniform(0, 1); J = rng.uniform(0, 3)
    return k, D, w, J, D / k + w * J


all_ok = True

# ---------- Proposition 0: existence --------------------------------------
ok = True
for _ in range(2000):
    beta = rng.uniform(0.1, 30); u = rng.uniform(-2, 2)
    k, D, w, J, S = random_market()
    ok &= len(fixed_points(beta, u, D, k, w, J, n=20001)) >= 1
all_ok &= check("P0 existence: every random market has >= 1 equilibrium", ok)

# ---------- Proposition 3(i): uniqueness when beta*S < 4 and u >= -D ------
ok = True
for _ in range(3000):
    k, D, w, J, S = random_market()
    beta = rng.uniform(0.01, 0.999) * 4 / S
    u = rng.uniform(-D, 3)                       # includes mildly overpriced launches
    ok &= len(fixed_points(beta, u, D, k, w, J, n=20001)) == 1
all_ok &= check("P3(i) uniqueness: beta*S < 4 and u >= -D  =>  exactly 1 equilibrium (3000 random markets)", ok)

# The condition u >= -D cannot simply be dropped (referee counterexamples):
ce1 = fixed_points(3.0, -2.5, 0.01, 0.1, 1.0, 1.0)
ce2 = fixed_points(1.40, -1.13, 0.198, 0.601, 1.0, 2.26)
all_ok &= check(f"P3(i) boundary: grossly overpriced (u < -D) can be multiple even with beta*S < 4: "
                f"{r3(ce1)} and {r3(ce2)}", len(ce1) == 3 and len(ce2) == 3)

# ---------- Proposition 3(ii): >= 3 equilibria on a RANGE of a ------------
ok = True
for _ in range(500):
    k, D, w, J, S = random_market(0.55, 0.95)
    beta = rng.uniform(1.05, 4) * 4 / S
    a0 = -S / 2
    for a in (a0 - 0.002 / beta, a0, a0 + 0.002 / beta):   # small neighbourhood of a0
        ok &= len(fixed_points(beta, a + D, D, k, w, J, n=200001)) >= 3
all_ok &= check("P3(ii) multiplicity: beta*S > 4, k > 1/2  =>  >= 3 equilibria for a near -S/2 (500 markets x 3 prices)", ok)

# ---------- Proposition 1: rational benchmark (J = 0, beta large) ---------
k, D, u, beta = 0.6, 1.0, 0.4, 400.0   # 0 < u < D
fps = fixed_points(beta, u, D, k, 0.0, 0.0)
m_hat = k * (1 - u / D)
ok = len(fps) == 3 and fps[0] < 0.01 and abs(fps[1] - m_hat) < 0.01 and fps[2] > 0.99
all_ok &= check(f"P1 rational coordination game: equilibria ~ (0, {m_hat:.2f}, 1); found {r3(fps)}", ok)
fps_over = fixed_points(beta, -0.2, D, k, 0.0, 0.0)
all_ok &= check(f"P1 rational buyers never rush an overpriced launch (u<0): equilibria {r3(fps_over)}",
                max(fps_over) < 0.01)

# ---------- Proposition 2: overpriced rush needs behavioral FOMO ----------
k, D, u, beta, J = 0.6, 1.0, -0.2, 400.0, 1.0     # k|u| = 0.12
fps_vis = fixed_points(beta, u, D, k, 1.0, J)      # w*J = 1 > 0.12
fps_hid = fixed_points(beta, u, D, k, 0.0, J)      # counter hidden
all_ok &= check(f"P2 overpriced rush exists with visible counter: equilibria {r3(fps_vis)}", max(fps_vis) > 0.99)
all_ok &= check(f"P2 hiding the counter (w=0) removes it: equilibria {r3(fps_hid)}", max(fps_hid) < 0.01)
# welfare: rush payoff k*u (decision utility, lottery losers get 0) vs calm payoff D
all_ok &= check(f"P2 welfare: calm payoff D={D} > rush payoff k*u={k*u:.2f}", D > k * u)

# ---------- Proposition 4: monotone branches and the bistable window -----
k, D, w, J, beta = 0.7, 0.7, 1.0, 1.0, 3.0   # S = 2, beta*S = 6 > 4
S = D / k + w * J
a_grid = np.linspace(-2.0, 0.2, 441)
lows, highs = [], []
for a in a_grid:
    f = fixed_points(beta, a + D, D, k, w, J, n=40001)
    lows.append(f[0]); highs.append(f[-1])
lows, highs = np.array(lows), np.array(highs)
mono = np.all(np.diff(lows) >= -1e-9) and np.all(np.diff(highs) >= -1e-9)
a1 = a_grid[np.argmax(lows > 0.5)]            # first a with calm branch above 1/2
a2 = a_grid[np.argmax(highs > 0.5)]           # first a with rush branch above 1/2
all_ok &= check("P4 m_low(a) and m_high(a) are nondecreasing in a", mono)
all_ok &= check(f"P4 bistable window: a2 ~ {a2:.2f} < a0 = {-S/2:.2f} < a1 ~ {a1:.2f} <= 0",
                a2 < -S / 2 < a1 <= 0 + 1e-9)

# Figure: tick-by-tick adjustment m_{t+1} = F(m_t) while the price moves slowly
a_path = np.linspace(-2.0, 1.0, 601)
m = 0.0
up = []
for a in a_path:
    for _ in range(3000):
        m = float(F(m, beta, a + D, D, k, w, J))
    up.append(m)
down = []
for a in a_path[::-1]:
    for _ in range(3000):
        m = float(F(m, beta, a + D, D, k, w, J))
    down.append(m)
down = down[::-1]
plt.figure(figsize=(6.4, 4))
plt.plot(a_path, up, label="price falling (a rises)", lw=2)
plt.plot(a_path, down, "--", label="price rising back (a falls)", lw=2)
plt.axvline(-S / 2, color="grey", lw=0.8)
plt.xlabel("net appeal of buying now, a  (higher = cheaper launch)")
plt.ylabel("share of buyers rushing at launch, m")
plt.title(f"Sudden rush and hysteresis (beta*S = {beta*S:.0f} > 4)")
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
def dm_dw(beta, u, D, k, w, J, h=1e-5):
    return (fixed_points(beta, u, D, k, w + h, J)[0] - fixed_points(beta, u, D, k, w - h, J)[0]) / (2 * h)

k, D, w, J, beta, u = 0.8, 0.4, 0.5, 1.0, 2.0, 0.1
fps = fixed_points(beta, u, D, k, w, J)
ms = fps[0]
S = D / k + w * J
formula = beta * J * ms * ms * (1 - ms) / (1 - beta * S * ms * (1 - ms))
num = dm_dw(beta, u, D, k, w, J)
all_ok &= check(f"P5 social multiplier dm*/dw: formula {formula:.5f} vs numeric {num:.5f}",
                len(fps) == 1 and ms <= k and abs(formula - num) < 1e-3)

# Corollary holds at EQUAL uptake m*: scarcer market (smaller k) responds more
m_target = 0.4; J, w, beta, D = 1.0, 0.5, 1.5, 0.6
effects = []
for k in (0.9, 0.6):
    S = D / k + w * J
    a = np.log(m_target / (1 - m_target)) / beta - S * m_target    # price set so that m* = 0.4
    effects.append(dm_dw(beta, a + D, D, k, w, J))
all_ok &= check(f"P5 corollary (equal uptake m*=0.4): effect k=0.9 -> {effects[0]:.3f} < k=0.6 -> {effects[1]:.3f}",
                effects[0] < effects[1])
# ...but NOT at a fixed price (referee example): scarcer can respond less
D, J, beta, a, w = 0.589, 1.628, 1.409, -0.05, 0.5
e_big = dm_dw(beta, a + D, D, 0.946, w, J); e_small = dm_dw(beta, a + D, D, 0.886, w, J)
all_ok &= check(f"P5 caveat (fixed price): k=0.946 -> {e_big:.3f} > k=0.886 -> {e_small:.3f}", e_big > e_small)

# ---------- Proposition 6: identification by logit regression -------------
def logit_fit(X, y, iters=50):
    b = np.zeros(X.shape[1])
    for _ in range(iters):
        p = sigmoid(X @ b)
        W = p * (1 - p)
        b += np.linalg.solve(X.T @ (X * W[:, None]), X.T @ (y - p))
    return b


def simulate(J1, J0=0.0, hetero=0.0, n=200_000, k=0.6, D=0.6, beta=2.0, u=0.3):
    m_shown = rng.uniform(0, k, n)                 # NPC purchases randomized by the designer
    omega = rng.integers(0, 2, n)                  # peer feed shown or hidden (randomized)
    if hetero:
        b_i = beta * rng.lognormal(0, hetero, n); J_i = J1 * rng.lognormal(0, hetero, n)
    else:
        b_i, J_i = beta, J1
    Jeff = np.where(omega == 1, J_i, J0)
    p_buy = sigmoid(b_i * ((u - D) + (D / k) * m_shown + Jeff * m_shown))
    y = (rng.uniform(size=n) < p_buy).astype(float)
    X = np.column_stack([np.ones(n), m_shown, omega * m_shown])
    _, b1, b2 = logit_fit(X, y)
    return b2 / (b1 + b2), J1 / (D / k + J1)

phi_hat, phi_true = simulate(1.5)
all_ok &= check(f"P6 identification (assumptions I1-I5 hold): Phi true {phi_true:.3f}, estimated {phi_hat:.3f}",
                abs(phi_hat - phi_true) < 0.03)
phi_hat_J0, _ = simulate(1.5, J0=0.5)
all_ok &= check(f"P6 caveat: if buyers feel FOMO with feed hidden (J0>0, violates I5), estimate {phi_hat_J0:.3f} "
                f"is only a lower bound on the visibility-free truth", phi_hat_J0 < phi_true)
for sd in (0.5, 1.0):
    phi_hat_het, _ = simulate(1.5, hetero=sd)
    print(f"[INFO] P6 caveat: heterogeneous buyers (log-sd {sd}): pooled logit gives Phi = {phi_hat_het:.3f} "
          f"vs mean-J share {phi_true:.3f} -> use mixed logit / within-player design")

print("\nALL CHECKS PASSED" if all_ok else "\nSOME CHECKS FAILED")
