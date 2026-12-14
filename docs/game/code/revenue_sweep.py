import sys, pathlib, numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from lifecycle_check import run
def avg(reps, **kw):
    o = [run(seed=s, hidden_twin=False, **kw) for s in range(reps)]
    f = lambda k: float(np.mean([r[k] for r in o]))
    return f("app"), f("res"), f("complete"), f("spot"), f("dark"), f("revenue")
print("== revision rounds: mean applicants (baseline) ==")
for N, H in ((20, 12), (200, 120)):
    print(N, [round(avg(300 if N == 20 else 40, N=N, H=H, x=0, sd=1.5, d=0.6, c=0.15, g=0.2, a=1.2, T=T)[0] / N, 3) for T in (5, 10, 20, 30, 60)], "for T = 5,10,20,30,60")
print("\n== revenue index (12 homes): board on & held | board hidden & held | board on & re-offered ; then homes dark ==")
for N in (20, 40):
    for d in (0.3, 0.6, 1.5):
        for sd in (0.8, 1.5, 2.2):
            b = dict(N=N, H=12, x=0.0, sd=sd, d=d, c=0.15, g=0.2)
            r1 = avg(400, a=1.2, **b); r2 = avg(400, a=0.0, **b); r3 = avg(400, a=1.2, chi=1.0, **b)
            print(f"N={N} deposit={d} spread={sd}: revenue {r1[5]:6.1f} | {r2[5]:6.1f} | {r3[5]:6.1f}   dark {r1[4]:4.1f} | {r2[4]:4.1f} | {r3[4]:4.1f}   reserved {r1[1]:4.1f} | {r2[1]:4.1f} | {r3[1]:4.1f}")
