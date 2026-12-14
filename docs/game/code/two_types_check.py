"""Two buyer types (extension): does the crowd pull in the worse-suited type, and do crowd-induced buyers regret more?"""
import sys, pathlib, numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[3] / "abm"))
from fomo_abm.meanfield import MF, primitives, delta, sigmoid

def run(seed, N=20, H=12, xs=(0.4, -0.6), share=0.6, sd=1.5, d=0.6, c=0.15, g=0.2, a=1.2, beta=2.0, c0=0.05, T=30):
    rng = np.random.default_rng(seed)
    typ = (rng.random(N) > share).astype(int)                     # 0 = suited, 1 = less suited
    prim = [primitives(x, sd, d, c, g) for x in xs]
    w = np.array([share, 1 - share])
    qbar = float(w @ [p[2] for p in prim]); pibar = float(w @ [p[3] for p in prim])
    k = H / N
    def pars(aa): return [MF(u=p[0], D=p[1], k=k, a=aa, beta=beta, avail="ration", q=qbar, c0=c0, pi=pibar) for p in prim]
    U = rng.random((T, N)); order = [rng.permutation(N) for _ in range(T)]
    def launch(P):
        s = np.zeros(N, bool)
        for t in range(T):
            for i in order[t]:
                m = (s.sum() - s[i]) / (N - 1)
                s[i] = U[t, i] < float(sigmoid(beta * delta(m, P[typ[i]])))
        return s
    app, app0 = launch(pars(a)), launch(pars(0.0))
    X = np.array(xs)[typ] + rng.normal(0, sd, N)
    idx = np.flatnonzero(app); rng.shuffle(idx); res = np.zeros(N, bool); res[idx[:H]] = True
    cancel = res & (X < -d); comp = res & ~cancel; regret = comp & (X < 0)
    crowd = app & ~app0
    return dict(app=app.sum(), app0=app0.sum(), crowd=crowd.sum(), crowd_B=(crowd & (typ == 1)).sum(), n_B=(typ == 1).sum(),
                res_c=(res & crowd).sum(), res_o=(res & ~crowd).sum(),
                can_c=(cancel & crowd).sum(), can_o=(cancel & ~crowd).sum(),
                reg_c=(regret & crowd).sum(), reg_o=(regret & ~crowd).sum(),
                comp_c=(comp & crowd).sum(), comp_o=(comp & ~crowd).sum(),
                appB0=(app0 & (typ == 1)).sum(), appB=(app & (typ == 1)).sum(), appA0=(app0 & (typ == 0)).sum(), appA=(app & (typ == 0)).sum())

R = [run(s) for s in range(3000)]
S = {k: float(np.sum([r[k] for r in R])) for k in R[0]}
n = len(R)
print(f"applicants: board on {S['app']/n:.1f}, hidden {S['app0']/n:.1f}; crowd-induced {S['crowd']/n:.1f}")
print(f"share of each type applying: suited hidden {S['appA0']/(20*n-S['n_B']):.2f} -> on {S['appA']/(20*n-S['n_B']):.2f}; less suited hidden {S['appB0']/S['n_B']:.2f} -> on {S['appB']/S['n_B']:.2f}")
print(f"less-suited share: of pool {S['n_B']/(20*n):.2f}; of crowd-induced applicants {S['crowd_B']/S['crowd']:.2f}")
print(f"reservation holders - crowd-induced: cancel {S['can_c']/S['res_c']:.3f}, regretful completer {S['reg_c']/S['res_c']:.3f}")
print(f"reservation holders - would apply anyway: cancel {S['can_o']/S['res_o']:.3f}, regretful completer {S['reg_o']/S['res_o']:.3f}")
