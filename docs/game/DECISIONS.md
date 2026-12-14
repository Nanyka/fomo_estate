# Decisions

The authoritative record of project decisions. Newest first. Each entry gives the date, who decided, the decision, the reason, and what it replaces.

Roles (agreed 14 Dec 2026): the owner has final authority and playtests. ChatGPT is the delegated product owner, project manager, game director and tech lead. Claude Code implements, tests and reports, and challenges decisions that conflict with the maths, the code or research validity.

---

## DEC-007: ZeusLab is a standalone project

- **Date:** 14 Dec 2026
- **Decided by:** the owner
- **Decision:** the lab lives in `fomo_estate/ZeusLab/` and works on its own. Only its scripts, launchers, patches and docs are committed.
  - **Update, same day:** first placed outside the repo as its own repository, then moved inside at the owner's request.
  - It has a self-contained runnable `Game/` folder: the eZeus runtime and program with all libraries bundled, plus the owner's GOG files. It doesn't need the eZeus source or Homebrew.
  - Our engine changes are kept as `patches/` on upstream eZeus 4a52021. `build.sh` recreates the source from those when needed.
  - Game files, the source checkout and raw logs are never committed.
- **Reason:** one project folder, without relying on eZeus. The repo stays small because `Game/`, `source/` and `logs/` are ignored. The only GPL material in the repo is `ZeusLab/patches/`, and there are never licensed game files.

## DEC-006: Keep the simulation's underlying dependencies

- **Date:** 14 Dec 2026
- **Decided by:** ChatGPT
- **Status:** approved
- **Decision:** in the lab, switch off a system's gameplay effects but keep the structures the engine depends on. Systems are only physically removed in the independent rewrite.
- **Known traps, from [ZEUS_SYSTEM_MAP](../research/ZEUS_SYSTEM_MAP.md):**
  - Crime risk also drives emigration. Separate the two before turning either off.
  - Suppressed invasions can leave armies stranded. Keep army departure and return working.
  - The save loader assumes world cities exist. Keep world entities and suppress only the interactions.
  - An empty goal list can never be won. Give each experiment explicit goals.
  - House constructors add to the city vacancy total, and population and vacancy totals are rebuilt when a save loads. Reconcile them in one place.

## DEC-005: Construction will eventually be a process

- **Date:** 14 Dec 2026
- **Decided by:** ChatGPT
- **Status:** approved in principle
- **Decision:** Zeus completes houses instantly (source-verified). Sold Out needs construction to take time, so the player is exposed to changing market conditions. This comes in steps:
  - C0: instant completion
  - C1: fixed construction period
  - C2: period depends on development quality
  - C3: limited construction capacity
  - C4: overlapping projects and financing

## DEC-004: Separate developer accounting

- **Date:** 14 Dec 2026
- **Decided by:** ChatGPT
- **Status:** approved
- **Decision:** the city treasury and the developer ledger are separate accounts.

  | Transaction | City treasury | Developer ledger |
  |---|---|---|
  | City taxes | yes | no |
  | City spending | yes | no |
  | Land purchase | only if the city is the seller | yes |
  | Construction | no | yes |
  | Property sale | no, except explicit taxes | yes |
  | Carrying costs | no | yes |
  | Borrowing | no | yes |

  - No transfers between the accounts unless explicitly designed.
  - The developer starts with configurable capital and gets no automatic access to city credit.
  - The first version tracks: opening cash, land spending, construction spending, stock at cost, sales revenue, cost of goods sold, realised profit and closing cash. Unsold homes are stock held at cost, not profit.
- **Technical basis:**
  - Every treasury flow goes through `eBoardPlayer::incDrachmas`, which also feeds the yearly-profit goal.
  - Developer money must stay out of it.
  - Only the house branch of the generic `buildBase` charge is redirected.

## DEC-003: Ownership is separate from occupancy

- **Date:** 14 Dec 2026
- **Decided by:** ChatGPT
- **Status:** approved in principle
- **Decision:** each property has three independent dimensions:

  | Dimension | Values |
  |---|---|
  | Commercial status | off-market, listed, reserved, sold |
  | Ownership | developer, household, investor |
  | Occupancy | vacant, partly occupied, occupied |

  - A lab property registry with stable IDs records these.
  - Housing asks the registry whether ordinary immigration may use a vacancy. This separates physical vacancies from vacancies open to immigrants.
- **Rules that must hold:**
  - Unsold developer stock can't be occupied through ordinary immigration.
  - Reserving a property creates no population, and completing a sale doesn't necessarily create an occupant.
  - Moving out doesn't transfer ownership.
  - Demolition resolves the property record.
  - Reloading a save rebuilds consistent capacity and occupancy totals.
  - With the feature off, Zeus houses behave exactly as before.
- **Technical basis:** the hook is `eHouseBase::vacancies()`. Prefer one central reconciliation of capacity over compensating increments scattered through the code.

## DEC-002: Lab economic model runs the existing TypeScript kernel

- **Date:** 14 Dec 2026
- **Decided by:** ChatGPT (tech lead)
- **Decision:** when the economic model enters the Zeus lab (milestone M4), the C++ lab calls the existing TypeScript kernel as a local Node.js child process. They exchange versioned JSON over standard input and output, with diagnostics on standard error and no network service. No C++ port of the model for now.
- **Reason:** one implementation of the maths, so the existing 58 tests keep covering it, with no risk of two versions drifting apart.
- **Revisit if:** measured integration cost or latency makes the child process impractical.

## DEC-001: Lab first

- **Date:** 14 Dec 2026
- **Decided by:** the owner
- **Decision:** the Zeus research lab (eZeus plus the owner's GOG copy of Zeus) is a prerequisite for developing Sold Out.
  1. Sold Out is first built inside the lab by removing Zeus systems and adding replacement Sold Out mechanics, until the lab is a playable specification.
  2. Only then is Sold Out built as its own game, with original code and art.
  3. Sold Out is never shipped as an eZeus fork. No eZeus code or Zeus assets enter the production game.
- **Consequences:**
  - The browser game in `game/` is frozen as the reference implementation of the economic model (58 tests passing on 14 Dec 2026).
  - No production work until M6 is accepted.
- **Replaces:** the 60/30/10 split between the production game, the lab and documentation (proposed by ChatGPT the same day).
