"""Household life-cycle check for the game design: launch chain -> ballot -> discovery -> waiting list -> completion.
Extensions off: one buyer type, no delivery gap. Compares totals with the paper's mean-field formulas."""
import sys, pathlib, numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[3] / "abm"))
from fomo_abm.meanfield import MF, primitives, delta, sigmoid, equilibria, availability

def run(N, H, x, sd, d, c, g, a, beta=2.0, c0=0.05, chi=0.0, signal="apps", T=30, seed=0, hidden_twin=True):
    rng = np.random.default_rng(seed)
    u, D, q, pi = primitives(x, sd, d, c, g)
    k = H / N
    p = MF(u=u, D=D, k=k, a=a, beta=beta, avail="ration", q=q, signal=signal, c0=c0, chi=chi, pi=pi)
    p0 = p.with_(a=0.0)
    U = rng.random((T, N)); order = np.array([rng.permutation(N) for _ in range(T)])
    def launch(par):
        s = np.zeros(N, bool)
        for t in range(T):
            for i in order[t]:
                m = (s.sum() - s[i]) / (N - 1)
                s[i] = U[t, i] < float(sigmoid(par.beta * delta(m, par)))
        return s
    app = launch(p); app0 = launch(p0) if hidden_twin else app
    eps = rng.normal(0, sd, N); X = x + eps
    idx = np.flatnonzero(app); rng.shuffle(idx)
    res = np.zeros(N, bool); res[idx[:H]] = True                      # ballot
    cancel = res & (X < -d); complete = res & ~cancel
    stock0 = H - res.sum()
    reoffer = rng.random(N) < chi
    stock = stock0 + (cancel & reoffer).sum()
    # discovery order is random and independent of X: waiting list in that order
    wl = np.flatnonzero(~res & (X > g)); rng.shuffle(wl)
    spot = np.zeros(N, bool); spot[wl[:stock]] = True
    # 'during construction' share: only leftover stock can sell before completion
    spot_early = min(stock0, len(wl))
    regret = complete & (X < 0); glad = (complete & (X >= 0)) | spot
    crowd = app & ~app0
    return dict(app=app.sum(), res=res.sum(), cancel=cancel.sum(), complete=complete.sum(), spot=spot.sum(),
                spot_early=spot_early, want=len(wl), stock=stock, regret=regret.sum(), glad=glad.sum(),
                crowd=crowd.sum(), crowd_regret=(crowd & regret).sum(), crowd_res=(crowd & res).sum(),
                sold=complete.sum() + spot.sum(), dark=H - complete.sum() - spot.sum(),
                welfare=X[complete].sum() - d * cancel.sum() + (X[spot] - g).sum() - c * res.sum() - c0 * app.sum(),
                revenue=10 * complete.sum() + (10 + g) * spot.sum() + d * cancel.sum(), p=p, pi=pi, q=q)

def avg(reps, **kw):
    out = [run(seed=s, **kw) for s in range(reps)]
    keys = [k for k in out[0] if k not in ("p", "pi", "q")]
    return {k: float(np.mean([o[k] for o in out])) for k in keys}, out

if __name__ == "__main__":
    base = dict(x=0.0, sd=1.5, d=0.6, c=0.15, g=0.2, a=1.2)
    # 1. equivalence check at large N
    print("== equivalence with the paper (N=1500, H=900, 20 seeds) ==")
    for chi in (0.0, 1.0):
        for a in (1.2, 0.0):
            kw = dict(base, a=a); m, out = avg(20, N=1500, H=900, chi=chi, T=40, hidden_twin=False, **kw)
            p = out[0]["p"]; eq = [round(float(e[0]), 3) for e in equilibria(p) if e[1]]
            mm = m["app"] / 1500; A = float(availability(mm, p))
            nonholders = 1500 - m["res"]
            print(f"chi={chi} a={a}: sim share applying {mm:.3f} | stable eq {eq} | cancel rate sim {m['cancel']/m['res']:.3f} vs pi {out[0]['pi']:.3f}"
                  f" | spot fill sim {m['spot']/max(m['want'],1):.3f} vs A(m) {A:.3f} | want share sim {m['want']/nonholders:.3f} vs q {out[0]['q']:.3f}")
    # 2. three ways to sell, a 12-home project
    print("\n== three ways to sell: 12 homes, 2000 seeds ==")
    S = {
      "baseline (20 hh)":        dict(N=20, H=12, **base),
      "value: better homes+show home": dict(N=20, H=12, x=0.3, sd=0.8, d=0.6, c=0.15, g=0.2, a=1.2),
      "mystery: early, little shown, low deposit": dict(N=20, H=12, x=0.0, sd=2.2, d=0.3, c=0.4, g=0.2, a=1.2),
      "buzz: 6 of 12 released, ratio board, displays, thin homes": dict(N=20, H=6, x=-0.3, sd=1.5, d=0.6, c=0.15, g=0.2, a=2.0, signal="ratio"),
      "board hidden":            dict(N=20, H=12, **dict(base, a=0.0)),
      "baseline, 40 hh":         dict(N=40, H=12, **base),
      "baseline, all re-offered": dict(N=20, H=12, chi=1.0, **base),
    }
    cols = ["app","res","cancel","complete","spot_early","spot","dark","regret","glad","crowd","crowd_res","crowd_regret","welfare","revenue"]
    print("strategy".ljust(58) + " ".join(c.rjust(9) for c in cols) + "  P(res>=60%)")
    for name, kw in S.items():
        m, out = avg(2000, **kw)
        thr = np.mean([o["res"] >= 0.6 * 12 for o in out])
        print(name.ljust(58) + " ".join(f"{m[c]:9.2f}" for c in cols) + f"  {thr:.2f}")
