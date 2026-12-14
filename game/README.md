# FOMO Estate / Sold Out: game

Browser game built on the FOMO launch model v0.3 (`docs/theory/fomo_launch_model.md`).

```
src/kernel/   pure economic kernel (no browser, no rendering, no randomness): v0.3 functions,
              equilibrium solver, valuation primitives, exact finite-buyer chain
src/sim/      seeded buyer dynamics (asynchronous revision), separate from the solver
test/         docking against abm/fomo_abm/meanfield.py + simulation checks
tools/        make_fixtures.py: regenerates test/fixtures from the Python reference
```

```bash
npm install
npm test            # 32 tests
npm run typecheck
npm run fixtures    # after any change to the Python reference
```

Symbol-to-code mapping, recorded discrepancies and open decisions: `docs/engineering/model_contract.md`.
