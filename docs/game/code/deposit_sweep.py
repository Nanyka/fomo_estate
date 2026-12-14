import sys, pathlib, numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from lifecycle_check import run
print("revenue index / mean reserved / P(reserved >= 60%)  by deposit 0.3, 0.6, 1.0, 1.5   (N=20, H=12, x=-0.3, spread 1.5, cancelled homes held)")
for a in (0.0, 0.4, 0.8, 1.2):
    row = []
    for d in (0.3, 0.6, 1.0, 1.5):
        o = [run(seed=s, hidden_twin=False, N=20, H=12, x=-0.3, sd=1.5, d=d, c=0.15, g=0.2, a=a) for s in range(600)]
        row.append(f"{np.mean([r['revenue'] for r in o]):5.1f}/{np.mean([r['res'] for r in o]):4.1f}/{np.mean([r['res']>=7.2 for r in o]):.2f}")
    print(f"crowd pull a={a}: " + "   ".join(row))
