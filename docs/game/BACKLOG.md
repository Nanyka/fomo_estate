# Backlog

Prioritised by ChatGPT (PM).

**Statuses:** TODO, IN PROGRESS, ENGINEERING COMPLETE, AWAITING PLAYTEST, ACCEPTED, BLOCKED.

## Sprint 1: the observable lab (14–20 Dec 2026)

**Goal:** the owner can launch experiments, see what changed, and judge the consequences without technical help.

| ID | Pri | Item | Status |
|---|---|---|---|
| LAB-001 | P0 | In-game research overlay: compact, expanded and hidden modes; F8 or click; a notice per suppressed event; logging status | ENGINEERING COMPLETE (screen check pending) |
| LAB-002 | P0 | Finder launchers for the four phases, with clear errors when files are missing | ENGINEERING COMPLETE (Finder test by the owner pending) |
| LAB-003 | P0 | Baseline playtest: protocol, scenario, protected starting save, owner session | IN PROGRESS: protocol written; scenario and save need the owner |
| LAB-004 | P1 | Named feature switches (`invasions`, `mythology`, `marketEvents`) with the old phases kept as presets | ENGINEERING COMPLETE |
| LAB-005 | P1 | `docs/research/ZEUS_SYSTEM_MAP.md`: Zeus systems and their dependencies, from the source | IN PROGRESS |
| LAB-006 | P1 | Technical answers on: completed housing becoming developer stock; separating housing from immigration; a developer ledger beside the treasury without double counting | IN PROGRESS (with LAB-005) |

**ChatGPT review (14 Dec):** LAB-001, LAB-002, LAB-004 and LAB-005 are accepted as ENGINEERING COMPLETE.

**Still needed for LAB-001:**
- The simulation advances normally with the panel compact, expanded or hidden.
- Existing dialogs still pause the game.
- Clicking the panel never places a building or moves the map.
- After save and reload, the experiment is still identifiable.
- If the CSV is unavailable, a warning shows and play continues.
- Panel counts match the CSV.
- Performance: average and p95 frame time, panel cost, and the population at the time. Target: under 5% extra frame time.

**LAB-002:** the DATA file count is only a quick diagnostic. Use `check.py` as the supplementary check.

**LAB-003:** sessions A0 (natural play) and A1 (analytical replay); scenarios A, B and C.

## Sprint 2 (provisional; no gameplay changes before the baseline evidence)

| ID | Pri | Item |
|---|---|---|
| LAB-006 | P0 | Check the integrity of baseline and experiment saves |
| LAB-007 | P0 | Controlled removal of the military |
| LAB-008 | P0 | Controlled removal of mythology |
| LAB-009 | P1 | Isolate external diplomacy and world events |
| LAB-010 | P1 | Trade simplification experiments |
| LAB-011 | P1 | Housing requirement dependency analysis |
| LAB-012 | P1 | Housing evolution telemetry |
| LAB-013 | P1 | Immigration and vacancy accounting tests |
| LAB-014 | P2 | Developer property registry design (design only) |
| LAB-015 | P2 | Separate developer ledger design (design only) |

The Sprint 1 three-question item ("LAB-006" above) is done and is recorded in DEC-003 and DEC-004. The ID LAB-006 now belongs to save integrity.

## Later (architecture approved in principle, not to be built in Sprint 1)

- **Stage A experiments.** A1 military, A2 mythology (separate hostile from helpful events), A3 world map and diplomacy, A4 trade variants.
- **Stage B.** B1 housing needs (groups H1–H4, chosen after LAB-005), B2 production and logistics, B3 resident simulation (keep walkers).
- **Stage C.**
  - DEV-001: developer company ledger.
  - DEV-002: plots the player can buy.
  - DEV-003: development costs shown before building.
  - DEV-004: housing stock with explicit property states.
  - DEV-005: a simple market as the control treatment.
- **Stage D.**
  - FOMO-001: launch controls.
  - FOMO-002: buyer population (prospects, applicants and residents kept separate).
  - FOMO-003: visible application dynamics.
  - FOMO-004: allocation and settlement.
  - Treatments T0–T3.
- **Lab economic adapter** ([DEC-002](DECISIONS.md)).
