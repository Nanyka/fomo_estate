"""Fast checks that the ABM stays docked to the theory. Run: python3 -m pytest abm/tests -q"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from fomo_abm import CityLaunchABM, CityParams, LaunchABM, LaunchParams, stable_fixed_points  # noqa: E402


def test_converges_to_both_stable_equilibria():
    p = LaunchParams(N=5000)
    calm, rush = stable_fixed_points(p.beta, p.u, p.D, p.k, p.omega, p.J)
    assert abs(LaunchABM(p, 0.02, seed=1).run(400)[-100:].mean() - calm) < 0.01
    assert abs(LaunchABM(p, 0.95, seed=1).run(400)[-100:].mean() - rush) < 0.01


def test_rational_buyers_do_not_rush_overpriced_launch():
    p = LaunchParams(N=3000, k=0.6, D=1.0, J=0.0, u=-0.2, beta=20.0)
    assert LaunchABM(p, 0.8, seed=2).run(200)[-1] < 0.05


def test_fomo_trap_needs_visibility():
    vis = LaunchParams(N=3000, k=0.6, D=1.0, J=1.0, u=-0.2, beta=20.0, omega=1.0)
    hid = LaunchParams(N=3000, k=0.6, D=1.0, J=1.0, u=-0.2, beta=20.0, omega=0.0)
    assert LaunchABM(vis, 0.8, seed=3).run(200)[-1] > 0.9
    assert LaunchABM(hid, 0.8, seed=3).run(200)[-1] < 0.05


def test_city_reduces_to_docking_model_without_space_or_heterogeneity():
    """Identical plots + global neighbourhood: the city model must behave like LaunchABM."""
    cp = CityParams(N=1000, taste_sd=0.0, taste_mean=0.0, eps_sd=0.0, price_tiers=1, price_step=0.0,
                    fomo_radius=1e9, D=1.6, J=1.0, beta=2.0, omega=1.0)
    c = CityLaunchABM(cp)
    u = float(c.u_best[0])
    assert np.allclose(c.u_best, u)
    calm = stable_fixed_points(cp.beta, u, cp.D, c.k, cp.omega, cp.J)[0]
    h = c.run(400)
    assert abs(np.mean(h[-100:]) - calm) < 0.03
