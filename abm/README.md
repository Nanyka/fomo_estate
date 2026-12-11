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

## Paper (`paper/`)

The manuscript is `paper/main.tex` (with `institutions.tex`, `appendix.tex`, `refs.bib`); `paper/supplement.tex` is the online supplement (numerical verification, further simulations). To reproduce every number and figure:

```
python3 abm/experiments/verify_theory.py 400   # random-draw checks of every statement -> paper/results_verify.json
python3 abm/experiments/paper_theory.py        # mean-field figures t*.pdf            -> paper/results_theory.json
python3 abm/experiments/paper_abm.py           # exact finite-market chain + city     -> paper/results_abm.json
cd paper && tectonic --keep-intermediates main.tex && tectonic supplement.tex   # the supplement reads main.aux
```

`fomo_abm/meanfield.py` holds the general model of the paper (availability rules, four display formats,
`capacity_fold`, `rationing_fold`, `rush_threshold`, and the exact birth-death chain: `mean_first_passage`,
`hit_probability`, `close_probability`, `log_stationary`, and the deterministic `passage_time`,
`horizon_threshold`, `potential_barrier`, `threshold_map`). `fomo_abm/model.py` holds the simulations; `CityLaunchABM.launch()` follows the
timing of the paper (lottery, information, completion or cancellation with cancelled plots withheld, spot market
open to waiters and unsuccessful registrants).
