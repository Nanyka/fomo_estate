"""Generate docking fixtures for the TypeScript kernel from the Python reference (abm/fomo_abm/meanfield.py).

Run from the repo root or game/:  python3 game/tools/make_fixtures.py
Writes game/test/fixtures/meanfield_v03.json. The file records the model version and the numpy/scipy versions.
"""
from __future__ import annotations

import json
import math
import os
import sys

import numpy as np
import scipy

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "abm"))
from fomo_abm import meanfield as mf  # noqa: E402

MODEL_VERSION = "0.3"
SEED = 20261214
N_RANDOM = 1200


def params_dict(p: mf.MF) -> dict:
    return {"u": p.u, "D": p.D, "k": p.k, "a": p.a, "beta": p.beta, "avail": p.avail, "q": p.q,
            "signal": p.signal, "c0": p.c0, "chi": p.chi, "pi": p.pi}


def point_values(p: mf.MF, ms) -> list[dict]:
    out = []
    for m in ms:
        a = np.array([m])
        row = {"m": m,
               "A": float(mf.availability(a, p)[0]),
               "Q": float(mf.alloc_prob(a, p)[0]),
               "s": float(mf.signal(a, p)[0]),
               "delta": float(mf.delta(a, p)[0]),
               "F": float(mf.sigmoid(p.beta * mf.delta(a, p))[0])}
        if 0.0 < m < 1.0:
            row["H"] = float(mf.H(a, p)[0])
        out.append(row)
    return out


def m_points(p: mf.MF, rng) -> list[float]:
    k = p.k
    pts = [0.0, 1e-9, k - 1e-9, k, k + 1e-9, 1.0 - 1e-9, 1.0]
    mb = mf.slack_boundary(p)
    if mb is not None:
        pts += [mb - 1e-9, mb, mb + 1e-9]
    pts += list(rng.uniform(0.0, 1.0, 6))
    return [float(x) for x in pts if 0.0 <= x <= 1.0]


def random_params(rng) -> mf.MF:
    avail = str(rng.choice(["linear", "ration"]))
    return mf.MF(
        u=float(rng.uniform(-2.0, 2.0)), D=float(rng.uniform(0.0, 3.0)), k=float(rng.uniform(0.05, 0.95)),
        a=float(rng.uniform(0.0, 4.0)), beta=float(np.exp(rng.uniform(np.log(0.5), np.log(20.0)))),
        avail=avail, q=float(rng.uniform(0.05, 0.95)), signal=str(rng.choice(mf.SIGNALS)),
        c0=float(rng.uniform(0.0, 0.5)), chi=float(rng.uniform(0.0, 1.0)) if avail == "ration" else 0.0,
        pi=float(rng.uniform(0.0, 0.5)) if avail == "ration" else 0.0)


def case(p: mf.MF, rng, name: str | None = None) -> dict:
    eq = mf.equilibria(p)
    Ak, ell = mf.availability_at_capacity(p)
    return {"name": name, "params": params_dict(p), "points": point_values(p, m_points(p, rng)),
            "equilibria": [{"m": m, "stable": s} for m, s in eq],
            "slack_boundary": mf.slack_boundary(p), "A_k": Ak, "ell": ell}


def main() -> None:
    rng = np.random.default_rng(SEED)
    worked = mf.MF(u=-0.3, D=1.0, k=0.6, beta=2.0, avail="ration", q=0.5, signal="apps", c0=0.0)
    cases = [case(worked.with_(a=0.0), rng, "worked_example_hidden"),
             case(worked.with_(a=1.5), rng, "worked_example_visible_a1.5")]
    cases += [case(random_params(rng), rng) for _ in range(N_RANDOM)]

    prims = []
    for _ in range(300):
        x, sd = float(rng.uniform(-2, 2)), float(rng.uniform(0.1, 3.0))
        d = math.inf if rng.random() < 0.2 else float(rng.uniform(0.0, 3.0))
        c, g = float(rng.uniform(0, 0.5)), float(rng.uniform(0, 1.0))
        u, D, q, pi = mf.primitives(x, sd, d, c, g)
        prims.append({"x": x, "sd": sd, "d": None if math.isinf(d) else d, "c": c, "g": g,
                      "u": u, "D": D, "q": q, "pi": pi})

    # Exact finite-population chain, used for statistical checks of the agent simulation.
    chains = []
    for name, p, N in [("worked_hidden_N100", worked.with_(a=0.0), 100),
                       ("worked_visible_N100", worked.with_(a=1.5), 100),
                       ("bistable_default_N100", mf.MF(u=0.1, D=1.6, k=0.8, a=1.0, beta=2.0), 100),
                       ("monostable_linear_N100", mf.MF(u=0.3, D=0.5, k=0.7, a=0.5, beta=1.5), 100),
                       ("monostable_ration_cancel_N100", mf.MF(u=0.0, D=0.8, k=0.5, a=0.8, beta=1.0, avail="ration", q=0.4,
                                                               signal="ratio_capped", c0=0.1, chi=0.5, pi=0.2), 100)]:
        up, dn = mf.birth_death(p, N)
        chains.append({"name": name, "params": params_dict(p), "N": N,
                       "equilibria": [{"m": m, "stable": st} for m, st in mf.equilibria(p)],
                       "up": up.tolist(), "down": dn.tolist(),
                       "log_stationary": mf.log_stationary(p, N).tolist()})

    # Finite-horizon law P(n_T >= target | n_0), via the reference's forward-equation solver (FE-013 docking).
    transient = []
    vis = worked.with_(a=1.5)
    for T in (1.0, 5.0, 20.0):
        for n0 in (0, 30, 50, 70):
            for target in (49, 60, 85):
                transient.append({"params": params_dict(vis), "N": 100, "T": T, "n0": n0, "target": target,
                                  "prob": mf.close_probability(vis, 100, target, T, start=n0)})

    out = {"model_version": MODEL_VERSION, "source": "abm/fomo_abm/meanfield.py", "seed": SEED,
           "numpy": np.__version__, "scipy": scipy.__version__,
           "cases": cases, "primitives": prims, "chains": chains, "transient": transient}
    path = os.path.join(HERE, "..", "test", "fixtures", "meanfield_v03.json")
    with open(path, "w") as f:
        json.dump(out, f, allow_nan=False)
    n_eq = sum(len(c["equilibria"]) for c in cases)
    print(f"wrote {os.path.relpath(path)}: {len(cases)} cases, {n_eq} equilibria, {len(prims)} primitives, {len(chains)} chains")


if __name__ == "__main__":
    main()
