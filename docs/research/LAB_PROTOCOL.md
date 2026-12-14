# Zeus lab: experiment protocol (LAB-003)

How the owner runs and records a lab session. The lab lives outside this repository, in `~/Desktop/Projects/ZeusLab` (its own git repo; see its README.md). Raw logs and saves stay there. The cleaned-up findings go in [GAMEPLAY_FINDINGS.md](GAMEPLAY_FINDINGS.md).

## 1. Starting an experiment

Double-click a launcher in Finder, in `ZeusLab/Launchers/`. **Play Zeus - original game (no lab)** starts normal Zeus with no panel, filters or logging. The lab launchers are:

| Launcher | What changes |
|---|---|
| Zeus Lab 0 - Baseline | Nothing. Unchanged Zeus, used as the reference |
| Zeus Lab 1 - No scheduled invasions | Scheduled invasions and invasion warnings are skipped |
| Zeus Lab 2 - No scheduled invasions or mythology events | Also skips god visits and attacks, monster events and divine disasters |
| Zeus Lab 3 - No scheduled invasions, mythology or market events | Also skips scheduled trade openings and shutdowns, and supply, demand and price changes |

- The phases are **cumulative**: each one keeps the previous phase's cuts.
- Only **scheduled** events are filtered. Armies you raise, quests, ordinary trade and anything already under way still happen.
- A Terminal window opens beside the game. It shows the run name and the log file, and any error that stops the lab from starting.

**Custom mixes (LAB-004).** From Terminal, run for example `ZeusLab/run.sh 0 "mythology=off"`. The switches are `invasions`, `mythology` and `marketEvents`, each `=on` or `=off`. A wrong name stops the game with a readable message.

**In the game.** The lab panel sits at the top left.
- Click it, or press F8 (fn+F8 on a Mac keyboard), to switch between compact, expanded and hidden.
- **Compact:** the phase, the experiment, the number of suppressed events and the logging status.
- **Expanded:** adds the date, population, treasury, switches, run log name and the last 20 suppressed events.
- **Hidden:** a small "LAB" tag only.
- Every suppressed event also shows a 5-second notice, for example "LAB - Invasion suppressed - Athens".
- If the panel says LOGGING FAILED, that run's numbers are not being recorded.

## 2. Baseline session (LAB-003)

**Scenario.** The owner picks it in the New Adventure list after seeing what this eZeus build offers. Suggested:
- **Scenario A, the urban economy:** *The Founding of Athens*, episode 1, or an economic open-play map if eZeus lists one. It should have housing, food, employment, services and trade, and free land to expand.
- **Scenario B, external pressure:** a later episode or a military map with scheduled invasions or god events. Phases 1–3 can only show an effect where such events actually occur.

**Protected starting save.**
1. Start the scenario with launcher 0.
2. Save immediately, before placing anything, as `LAB-A-start`. This save is never overwritten.
3. Later sessions load `LAB-A-start` and save their own results under a new name, such as `LAB-A-p0-s1`.

**Session A0: natural play (first session).**
- Phase 0. The lab panel is compact or hidden.
- About 30–45 minutes. No experiment changes, no need to optimise, and no questionnaire interruptions. The owner just enjoys the game.
- Afterwards, in ordinary language:
  - What were you trying to achieve when you stopped?
  - Which moment made you happiest?
  - Which problem was most satisfying to solve?
  - What did you find yourself repeating unnecessarily?
  - What would you remove if you designed the game yourself?
  - Which visual changes made you feel the city was progressing?
  - Did you want to keep playing?
- Then the ratings below.

**Session A1: analytical replay.** Reload `LAB-A-start` and observe:
- the order of construction decisions
- the first binding resource limit
- the first meaningful trade-off
- the reason for expanding
- the first major housing improvement
- the first idle period

A0 is about enjoyment and A1 about the mechanics behind it. Their impressions are never merged into one score.

**Scenario B** must be checked first: confirm its event setup really schedules invasions or god events within the session's time span. **Scenario C** is a controlled sandbox for later development experiments: enough buildable land, essential resources, manageable finances, little scripted interference, no unavoidable military, and explicit achievable goals. Look for an existing map before building a custom one.

**Notes during the analytical session.** About 30–45 minutes. Write short notes at three points:

| Time | Question |
|---|---|
| 0–10 min | What makes me want to continue? |
| 10–25 min | Which decisions need real thought? |
| 25–45 min | What makes me want to expand further? |

**Ratings at the end (1–5):** enjoyment, strategic depth, sense of progress, pressure and tension, clarity of cause and effect, attachment to the city.

**Questions at the end:**
- The first five meaningful decisions I made.
- The longest boring stretch, and what caused it.
- A decision I regretted, and one I was proud of.
- What I planned to do next when I stopped.
- Which activity made the city feel like mine?
- Which activity felt like pointless admin?
- If I could remove one system right now, which would it be?

**What was observed and what the owner thinks are recorded separately.** Observed: what happened on screen and in the log. Interpretation: why the owner thinks it happened. Never fill in ratings or impressions for the owner, and never replace the owner's session with an automated simulation.

## 3. Comparing phases

Repeat the session for phases 1, 2 and 3, each time from the same `LAB-A-start` save, one run per launch.

Each run writes `ZeusLab/logs/phase-N-<time>.csv` with the columns `phase, year, month, day, kind, id, label, population, drachmas`:

| `kind` | Meaning |
|---|---|
| `config` | Written once at start: the exact switches used |
| `monthly` | Population and treasury of each player, once per game month |
| `fired` / `skipped` | One row per scheduled event occurrence. The city id is in `id`, the event type in `label` |

Check exposure before drawing conclusions. If a run has no `skipped` rows, that phase changed nothing in that session, and it can't show an effect.
