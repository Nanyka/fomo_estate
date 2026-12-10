# FOMO Estate ABM

Agent-based model of launch-day buyers with rational and behavioral FOMO.

* `fomo_abm/theory.py`: the mean-field theory (benchmark for docking).
* `fomo_abm/model.py`: two models.
  * `LaunchABM`: identical plots, docks with the theory.
  * `CityLaunchABM`: a Zeus-style city with a desirability field, tiered prices and spatial FOMO.
* `experiments/run_all.py`: experiments E1–E5. Writes figures and `results.json` to `docs/abm/`.
* `tests/`: fast docking tests.

To run the tests:

```bash
python3 -m pytest abm/tests -q
```

To run all experiments:

```bash
python3 abm/experiments/run_all.py
```

Requires `numpy` and `matplotlib`. The write-up is in [`docs/abm/abm_report.md`](../docs/abm/abm_report.md).
