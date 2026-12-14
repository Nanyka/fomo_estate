# eZeus gameplay system map (for cutting Zeus down and adding property development)

Source: the eZeus fork in ZeusLab (`ZeusLab/source`, branch `lab`), as of 14 December 2026. The base is commit `0b074b6`. The lab instrumentation, since committed as ZeusLab `patches/0002`, is in `engine/egameboard.cpp`, `gameEvents/egameevent.cpp`, `main.cpp` and `widgets/egamewidget*.cpp`.

All paths are relative to `ZeusLab/source/`. Line numbers refer to that working tree, and they shift if the lab patch changes. `build/` was ignored. The document describes eZeus (GPL v3) code but reproduces none of it: only identifiers and file:line pointers appear. "Not found" means a targeted grep or read found nothing. "Unclear" means the code was not traced far enough to be sure.

Corrections to `lab/CODEMAP.md` (it is at `ZeusLab/source/lab/CODEMAP.md`):
- `eGameEvent::handleNewDate` is at `gameEvents/egameevent.cpp:303`. The lab filter is at :309-321.
- `eGameBoard::incTime` is at `engine/egameboard.cpp:2247`, and the goal check is at :2458-2473 (not 2453).
- The AI attack block is at `engine/eboardcity.cpp:536-590`.
- Everything else CODEMAP cites was found within ±2 lines.

---

## 0. Simulation skeleton

### Board tick: `eGameBoard::incTime` (`engine/egameboard.cpp:2247-2478`)

| Step | Where |
|---|---|
| Stop if the episode is lost | :2248 |
| Autosave | :2250-2261 |
| Planned actions | :2263-2271 |
| Earthquake, wave, lava and landslide progress | :2286-2312 |
| Soldier banners update, every 1000 ticks | :2314-2321 |
| Per-city `eBoardCity::incTime` | :2323-2325 |
| Per-player `incTime` | :2327-2332 |
| Date advance | :2333-2339 |
| Yearly: production roll-over, `c->nextYear`, tribute owed to rivals | :2341-2368 |
| Monthly: `c->nextMonth`, `p->nextMonth`, lab CSV log, Olympic games | :2369-2389 |
| Employment message check, every 5000 ticks | :2391-2421 |
| `mWorld.nextMonth` | :2423-2425 |
| Yearly: `mWorld.nextYear` and tribute received | :2426-2434 |
| Characters | :2435-2443 |
| Timed buildings, with `incTime` and `nextMonth` | :2444-2448 |
| Spawners | :2449-2451 |
| Missiles | :2453-2456 |
| Goals, every 5050 ticks | :2458-2473 |
| Employee redistribution | :2475-2477 |

### City tick: `eBoardCity::incTime` (`engine/eboardcity.cpp:92-269`)

| Step | Where |
|---|---|
| Coverage, every 2000 ticks | :93-98 |
| Population milestone messages and commemorative unlocks | :100-140 |
| Resource totals | :142-147 |
| No-food tracking | :149-159 |
| Immigration limit | :160-214 |
| Invasion handlers | :216-218 |
| City events (`mCityEvents.handleNewDate`) | :220 |
| AI defence | :222-229 |
| Cut-off check (collapses blockers on the entry-to-exit path) | :231-268 |

### Monthly city step: `eBoardCity::nextMonth` (`engine/eboardcity.cpp:503`)

- wages, :504
- excessive military service, :506-527
- population data reset, :529
- hippodromes, :530-532
- commemorative swap, :534
- AI conquest planning, :536-590

### Building tick

`eBuilding::incTime` (`buildings/ebuilding.cpp:~2339-2410`) handles fire, collapse, maintenance decay and fire risk, then calls the virtual `timeChanged`.

### Save model

- Save files and `.epak` adventures are untagged int32 binary streams.
- There are only 3 version gates (`fileIO/efileformat.h:5-14`). Precedent: `characters/esettler.cpp:20-26`.
- Board order is in `engine/egameboardwrite.cpp:10-178`: cities, players (including finances), tiles, buildings by type (`fileIO/ebuildingwriter.cpp` / `ebuildingreader.cpp`), characters, goals, disasters, production.
- **Derived aggregates are not saved; they are rebuilt from deltas on load:** `ePopulationData`, `mTotalJobVacs`, the appeal map and `mRoadState`.
- Rules for changes:
  - Add new enum values only at the end.
  - Every new building type needs reader, writer and `costBase` cases (`engine/edifficulty.cpp:20-360`, which has no default return).
  - Every new field needs a format-version gate.
- Disabled systems are safest as *behaviour gates*. Classes and reader cases must stay, or old saves desync.

---

## Part 1: Systems

Each system below lists files, entry points, upstream (what it needs), downstream (what depends on it), the effect of disabling it, whether a replacement is needed, and the effect on saves, goals and stability.

### 1.1 Military

**Files and entry points**
- Soldier logic in `engine/eboardcity.cpp:1575-1850`; `einvasionhandler.cpp`.
- Events: `gameEvents/einvasionevent.cpp`, `einvasionwarning.cpp`, `eplayerconquestevent.cpp`, `earmyeventbase.cpp`, `earmyreturnevent.cpp`, `eplayerraidevent.cpp`, `etroopsrequestevent.cpp`, `erequeststrikeevent.cpp`.
- Units and defences: `characters/esoldier.cpp`, `eenlistedforces.cpp`; `buildings/etower.cpp`, `ewall.cpp`, `egatehouse.cpp`, `earmory.cpp`, `ehorseranch.cpp`.
- `soldierBannersUpdate` runs every 1000 ticks (`engine/egameboard.cpp:2314-2321`). It calls `updateMaxSoldiers`, then `distributeSoldiers`, then `consolidateSoldiers` (`engine/eboardcity.cpp:1657-1661`).
- AI conquest is planned in `eBoardCity::nextMonth` (:536-590) and leads to `ePlayerConquestEvent`.
- `eInvasionEvent::trigger` (`gameEvents/einvasionevent.cpp:143-251`) offers surrender, bribe or fight. Fighting creates an `eInvasionHandler`, whose stage machine is in `einvasionhandler.cpp:653-864`.
- Towers spawn archers when staffed (`buildings/etower.cpp:80-120`).

**Upstream**
- **Soldiers are derived from housing; people are not removed from houses.** `updateMaxSoldiers` (`engine/eboardcity.cpp:1663-1708`) returns 0 without a palace (:1667).
  - Rabble comes from common houses at level 2 or higher: the smaller of a per-level cap and people/4, then divided by `sRabbleDivisor` (:1670-1682, :1700).
  - Hoplites and horsemen come from elite `level`, `arms` and `horses` (:1683-1697).
  - Both are capped by palace banner slots (:1702-1708).
- Arms and horses come from armory, arms vendor and horse ranch.
- The treasury pays bribes (`einvasionevent.cpp:216`).

**Downstream**
- Casualties kill house residents: `rockThrowerKilled`, `hopliteKilled` and `horsemanKilled` (`engine/eboardcity.cpp:1575-1630`, called from `characters/esoldier.cpp:45-53` and `eenlistedforces.cpp:148-151`).
- Excessive service, meaning at least 25% of troops called out for more than 6 months, sets an immigration limit (`engine/eboardcity.cpp:506-527`, :181-182).
- Two defeats by the same city cause an episode loss (`engine/egameboard.cpp:3153-3164`). Each defeat adds yearly tribute owed (:2353-2366).
- Hero requirements depend on military: Achilles, Atalanta, Jason, Theseus (`buildings/eheroshall.cpp:754-803`).
- Goals: `support` and `rule`.

**Disabling**
- Filtering `invasion` events also skips the internal invasion used by on-board conquests. Its `planArmyReturn` never runs (`einvasionevent.cpp:156,220,487,522`), so banners, heroes and allies stay "abroad" forever.
- If an invasion is filtered after its warning fired, `addInvasion` (:325) has run but `removeInvasion` (:152) never will, leaving a stale `mInvasions` entry.
- **Safer:** stop AI planning at its source (`engine/eboardcity.cpp:536-590`), filter `invasion`, `playerConquest`, `raid`, `troopsRequest`, `requestStrike` and `requestAid` together, and hide the military menu.
- Existing hazard: `eBoardCity::incTime` iterates `mInvasionHandlers` (:216-218) while a handler can delete itself and erase itself from that vector (`einvasionhandler.cpp:715,864`; `eboardcity.cpp:2181`). This is unclear, but it may be an iterator invalidation.

**Replacement needed:** only if `support`/`rule` goals or military heroes are kept. Elite housing needs `mArms > 0` for level 2 and above (`buildings/eelitehousing.cpp:342-345`). If arms production is removed, the elite house ladder must change.

**Saves:** per-city military state (`engine/eboardcitywrite.cpp:57-70,117,127-152`), `mDefeatedBy` (`egameboardwrite.cpp:154`), world city troops (`engine/eworldcity.cpp:577-580`). These are unaffected if behaviour is only gated.

**Goals:** `support`, `rule`, and indirectly `housing` (elite), `surviveUntil` and `completeBefore`.

### 1.2 Mythology (gods, monsters, heroes, sanctuaries)

**Files**
- `buildings/sanctuaries/*`, `buildings/emonument.cpp`, `buildings/eheroshall.cpp`
- `characters/gods/*`, `heroes/*`, `monsters/*`, `characters/actions/godHelp/*`
- `gameEvents/egod*event.cpp`, `emonster*event*.cpp`
- Event types are created in `gameEvents/egameevent.cpp:92-142`.

**Entry points**
- God visits: `eGodVisitEvent::trigger` (`egodvisitevent.cpp:31-70`). The recurring friendly visits are set up at `engine/eboardcity.cpp:2599-2609`.
- God attacks: `eGodAttackEvent::trigger` (`egodattackevent.cpp:36-91`). Attacks by Zeus, Poseidon or Hermes also shut trade for 365 days (:76-90).
- `eGodDisasterEvent` toggles trade shutdown (`egoddisasterevent.cpp:16-41`).
- Monsters: `emonsterinvasioneventbase.cpp:93-110`.
- Quests: `eGodQuestEvent::trigger` and `fulfill` (`egodquestevent.cpp:28-91`).
- Sanctuaries:
  - `timeChanged` spawns the patrolling god (`esanctuary.cpp:317-337`);
  - the AI asks for help or attack (:339-365, 431-470); the attack path calls `trigger()` directly at :452, **bypassing the lab filter**;
  - completion bonuses are applied in `buildingProgressed` (:135-211).
- Sanctuary construction: carts deliver materials (`buildings/emonument.cpp:86-137,189-192`), artisans use them (:181), and progress is tracked at :198-210.
- Heroes: requirements at `eheroshall.cpp:740-805`, arrival at :396-426.

**Upstream:** treasury (sanctuary cost `engine/egameboard.cpp:3943-3946`, which also takes marble), material logistics, artisans, storage, soldiers (for heroes).

**Downstream: dependencies that are easy to miss**
- A finished Aphrodite sanctuary disables house leaving (`buildings/esmallhouse.cpp:222-225`).
- A finished Dionysus sanctuary disables and clears disgruntlement (:194-206).
- Aphrodite help moves people straight into vacancies (`characters/actions/godHelp/eaphroditehelpaction.h:50-51`).
- Hades help adds 1500 drachmas, booked as gifts (`ehadeshelpaction.h:44`).
- Sanctuaries also change terrain and resources, unlock the wheat farm, and enable heroes.

**Disabling**
- Event-level filtering is straightforward. Already-spawned gods and monsters persist in saves (`engine/eboardcitywrite.cpp:83-95,130-134`).
- Hiding sanctuary placement removes the Aphrodite and Dionysus protections. That changes emigration and crime balance, which matters for Q2.

**Replacement:** for `sanctuary`, `quest` and `slay` goals only.

**Saves:** per-city gods, monsters and heroes; per-player quests and slain monsters (`engine/eboardplayer.cpp:146-170`). Unaffected by gating.

**Goals:** `sanctuary`, `quest`, `slay`, `pyramid`.

### 1.3 World map and diplomacy

**Files:** `engine/eworldboard.cpp`, `engine/eworldcity.cpp/.h`, `engine/egameboard.cpp`, `engine/eboardplayer.cpp`, and the events in `gameEvents/`.

| Area | Where |
|---|---|
| Requests | `engine/egameboard.cpp:823-841` |
| Tribute received | `engine/egameboard.cpp:853-914` |
| Gifts | `engine/egameboard.cpp:916-964` |
| AI gifts and asks | `engine/eboardplayer.cpp:203-279` |
| Events | `gameEvents/ereceiverequestevent.cpp`, `emakerequestevent`, `egiftfromevent`, `egifttoevent`, `epaytributeevent`, `eresourcegrantedeventbase`, `ecitybecomesevent` |

**Model**
- City types and relationships are in `engine/eworldcity.h:39-52`.
- Attitude is stored per player, defaults to 60 and is clamped to 0-100 (`eworldcity.cpp:233-245`). It changes only through explicit events: requests −10 to all cities (`egameboard.cpp:836-840`), gifts (:946-958), and others.
- The yearly tick calls `getTribute` (`eworldboard.cpp:19-34`) and then `tributeFrom` (`egameboard.cpp:2426-2434`).

**Upstream:** treasury and storage (gifts and requests), military (vassals).

**Downstream**
- Trade works only if the world city `trades()` (`eworldcity.cpp:487-496`).
- Goals: `rule` and `tradingPartners`. The partner count reads relationships, not trade posts (`engine/egameboard.cpp:3067-3084`).
- Losing the parent city or failing its troop request can lose the episode (`ecitybecomesevent.cpp:168-169`, `etroopsrequestevent.cpp:374,412`).

**Disabling**
- **Do not delete world cities.** The trade post loader dereferences the world city without a null check (`fileIO/ebuildingreader.cpp:213-217`).
- Gate the events instead, and hide the world button.

**Replacement:** only if `rule` goals or tribute income are kept.

**Saves:** the world board is saved in the campaign stream (`engine/ecampaign.cpp:331`; `engine/eworldboard.cpp:109-141`).

### 1.4 Trade

**Files and flow**
- `buildings/etradepost.cpp`, `epier.cpp`, `characters/etrader.cpp`, `etradeboat.cpp`, `characters/actions/etraderaction.cpp`.
- The trade post spawns a trader every `sTraderSpawnPeriod` if `trades()` is true (`etradepost.cpp:105-112, 296-305`). Spawning is at :134-162.
- The trader alternates `buy` and `sell` with a budget of 1000 (`etraderaction.cpp:107-116`).
- Exports are credited at `etradepost.cpp:213`; imports are debited at :255.
- There is one global price map (`engine/egameboard.cpp:1013-1021`). It is changed by `ePriceChangeEvent`; supply and demand events change quotas (`eworldcity.cpp:509-521`).

**Upstream:** world city relationships, storage, roads (carts), employees.

**Downstream:** treasury, the `yearlyProfit` goal (through `incProduced`, see 1.14), and the supply of goods that houses need (fleece, oil, wine, arms) when they are not produced locally.

**Disabling:** gate trader spawning or hide trade posts. Market events can be filtered already (the lab `marketEvents` feature).

**Replacement:** only for imported house goods. If housing needs are simplified (1.6), there is no replacement.

**Saves:** trade post imports and exports (`etradepost.cpp:280-294`), trader cash and items, prices (`engine/egameboardwrite.cpp:20`).

### 1.5 Food supply

**Production**
- Farms grow at a rate scaled by `effectiveness()` and produce 4 units (`buildings/efarmbase.cpp:58-70`).
- Fishery: `efishery.cpp:24-42`. Urchin quay, hunting lodge.
- Food is a bitmask resource (`engine/eresourcetype.h:12-22`).

**Transport and storage**
- Carts move on roads and avenues only (`characters/actions/ecarttransporteraction.cpp:125-212, 352-364`).
- Granaries (`buildings/egranary.cpp:6-7`) hold the stock. City totals are computed in `engine/eboardcity.cpp:1428-1451`.
- Agora food vendors pull stock by cart (`buildings/evendor.cpp:106-168`).
- Peddlers deliver to houses through `eAgoraBase::agoraProvide` (`buildings/eagorabase.cpp:191-215`).

**Consumption**
- Common house: cap is 2 × people (`buildings/esmallhouse.cpp:67-70`); monthly use is people/4 (:275-285).
- Elite house: `eelitehousing.cpp:149-152, 225-236`.

**Downstream**
- Food above 0 is the only gate for common level 1 (`esmallhouse.cpp:410, 426-428`). Elite housing needs food at every level (`eelitehousing.cpp:342`).
- Food satisfaction feeds satisfaction, leaving, crime and hygiene (`esmallhouse.cpp:152-155, 435-461`).
- No food for more than a year triggers the `lackOfFood` immigration block (`engine/eboardcity.cpp:149-172`).

**Disabling:** houses fall to level 0 and lose capacity through `setLevel`/`evict` (`ehousebase.cpp:155-174`).

**Replacement needed:** yes. Either synthesise `mFood` in `nextMonth`, or change `updateLevel`/`missing` in both house classes together.

**Saves:** house `mFood`, vendor and storage stock, city `mNoFood` (`engine/eboardcitywrite.cpp:31-32`).

**Goals:** `yearlyProduction` (food types), `setAsideGoods`.

### 1.6 Housing evolution (common and elite levels, needs, appeal)

**Files:** `buildings/ehousebase.*`, `esmallhouse.*`, `eelitehousing.*`; appeal in `engine/egameboard.cpp` and `buildings/eheatgetters.cpp`.

**Capacity per level**
- Common: {8,16,24,32,40,48,60} (`esmallhouse.cpp:19-20`).
- Elite: {6,6,10,16,20} (`eelitehousing.cpp:14-15`).
- `vacancies() = cap[level] − people` (`ehousebase.cpp:105-107`).

**Level ladder (common house, `eSmallHouse::updateLevel`, `esmallhouse.cpp:403-429`)**

| Level | Requirement |
|---|---|
| 1 | food |
| 2 | water + 1 venue |
| 3 | fleece + appeal > 2 |
| 4 | 2 venues |
| 5 | oil + appeal > 5 |
| 6 | 3 venues + appeal > 8 |

`missing()` (:303-341) mirrors this ladder for the UI. Both functions must be kept in sync.

**Level ladder (elite housing, `eelitehousing.cpp:335-355`)**

| Level | Requirement |
|---|---|
| 1 | food + fleece + oil + 3 venues + appeal > 5 |
| 2 | arms + appeal > 7 |
| 3 | wine + appeal > 9 |
| 4 | horses + 4 venues + appeal > 10 |

`missing()` is at :254-298.

**When levels are re-evaluated**
- On every `provide()` call (`esmallhouse.cpp:124`, `eelitehousing.cpp:212`).
- Common houses also re-check every 1000 ticks while occupied (`esmallhouse.cpp:242-247`).
- Elite `timeChanged` never increments `mUpdateLevel` (`eelitehousing.cpp:216-223`), so elite levels change only on `provide`.
- Culture counters decay in `ehousebase.cpp:30-41`.
- Observed bug: `esmallhouse.cpp:144` increments `mUpdateCulture` where `mUpdateWater` looks intended. Common-house water therefore never decays (`mUpdateWater` is only compared and serialised: :145-147, 354, 384), and culture decays at double speed.
- `setLevel` clamps the level to `[0, size]`, not `size − 1` (`ehousebase.cpp:159-160`). This is a latent out-of-range read if `levelUp` is ever called at the top level.

**Appeal**
- `eBuilding::appeal()` is the average of `eGameBoard::appeal(dx,dy)` over the house's tiles (`buildings/ebuilding.cpp:2690-2701`).
- The appeal map is rebuilt asynchronously (`engine/egameboard.cpp:273-295`). The rebuild is scheduled on any building register or unregister (:1971, :1982), and triggered only from the render loop (`emainwindow.cpp:460`, `widgets/egamewidgetpaint.cpp:388`). **A headless test harness must trigger it.**

**Upstream:** food, water, agora goods (fleece, oil, wine, arms, horses), culture walkers, appeal buildings, the treasury indirectly.

**Downstream**
- Capacity, and through capacity vacancies and immigration.
- Taxes: the multiplier depends on level (`engine/edifficulty.cpp:636-668`).
- Soldier caps.
- The `housing` goal (`engine/eepisodegoal.cpp:532-556`).
- AI building replacement reads house appeal (`engine/eboardcity.cpp:394-404`).

**Disabling:** replace the ladder rather than delete it, for example a fixed level per developer product tier. The level must still drive capacity. Keep `updateLevel` and `missing` consistent with each other.

**Saves:** `level`, `people`, goods and culture counters (`ehousebase.cpp:109-153`), plus each subclass's own fields.

**Stability:** level drops evict people (`ehousebase.cpp:166-174`), so needs failures cause population loss.

### 1.7 Immigration and emigration

**Immigration**
- `eEntryPoint::incTime` sets the spawn period to `500*(115−popularity)/15` (`spawners/eentrypoint.cpp:15-22`).
- `spawn` (:24-46) returns early in four cases: an invasion is active, the immigration limit is anything other than `none` or `lackOfVacancies`, pending settlers already cover the vacancies, or there is no population data. Otherwise it spawns a settler carrying `min(8, v−s)` people.
- The limit is chosen in `engine/eboardcity.cpp:160-187`. Popularity is the people-weighted mean satisfaction of common houses (:326-336).
- Settler routing and move-in: see Q1.

**Emigration**
- Only common houses emigrate. There is a random `leave()` driven by satisfaction × `crimeRisk`, skipped if an Aphrodite sanctuary is finished (`buildings/esmallhouse.cpp:222-240`).
- `leave()` empties the house and sends an emigrant settler to the map edge (`ehousebase.cpp:72-103`).
- God actions can also force `leave()` (`characters/actions/egodaction.h:180-196`).
- Elite housing never calls `leave()`.

**Upstream:** vacancies (from housing), food, debt, wages, employment, taxes, military service, invasions.

**Downstream:** population, and everything driven by it (Q2 table).

**Disabling:** gate `eEntryPoint::spawn`. Emigration has its own path. See Q1 and Q2 for the developer-specific gate.

**Saves**
- Settlers save `mNPeople` and `mNoHouses` (`characters/actions/esettleraction.cpp:36-48`).
- `mImmigrationLimit` is saved (`engine/eboardcitywrite.cpp:30`).
- Population data is not saved (Q1).

### 1.8 Employment

**Labour supply**
- `eEmploymentData::employable()` = `workerFrac(difficulty, wage) × population` (`engine/boardData/eemploymentdata.cpp:22-30`; table at `engine/edifficulty.cpp:698+`). It is not summed per house.
- `employed` = min(employable, job vacancies) (:32-34).

**Demand**
- `registerEmplBuilding` adds that building's max employees to the city's job-vacancy total (`engine/eboardcity.cpp:946-982`).
- Shutdowns are handled at :1255-1304.

**Distribution**
- `eEmploymentDistributor` allocates workers by sector priority weights (`engine/eemploymentdistributor.cpp:51-132, 245-261`).
- `eBoardCity::distributeEmployees` (`engine/eboardcity.cpp:1161-1212`) splits each sector's total across its buildings.
- `eEmployingBuilding::setEmployed` sets `enabled = employed > 0`, and effectiveness = fill fraction (`buildings/eemployingbuilding.cpp:21-41`).

**Upstream:** population, the wage rate.

**Downstream**
- Every producer, storage and patrol building checks `enabled()`.
- Work satisfaction is `100·ef⁴` (`esmallhouse.cpp:443-446`).
- The `unemployment` immigration block (`eboardcity.cpp:177-178`).

**Disabling:** the city becomes inert. **A replacement is needed**, for example forcing full staffing.

**Stability risks (unclear, not traced fully)**
- Agora job vacancies can drift: an agora registers with 0 employees, then changes its max by ±4 per vendor (`buildings/eagorabase.cpp:24, 118-131`).
- A possible division by zero in `distributeEmployees` (`eboardcity.cpp:1164`).

**Saves:** sector priorities only (`eemploymentdistributor.cpp:59-69`) and per-building employed counts (`eemployingbuilding.cpp:47-61`).

### 1.9 Taxation

**Collection**
- The tax office is a patrol building whose walker is an `eTaxCollector` (`buildings/etaxoffice.cpp:6-14`). The collector's provide type is `taxes` (`characters/etaxcollector.cpp:11`).
- On each tile step, `eCharacter::provideToBuilding` calls `provide` on the neighbouring buildings (`characters/echaracter.cpp:80-83`).

**Amount**
- Common house (`buildings/esmallhouse.cpp:91-107`): the tax is constant × `mPeople` × level multiplier × tax rate, paid once per month (`mPaidTaxes` is reset in `nextMonth`, :276-277).
- It needs a palace that is not cursed (:95-96).
- Elite housing uses the same rule (`eelitehousing.cpp:187-203`).
- Level multipliers: `engine/edifficulty.cpp:636-668`.

**Booking**
- `eGameBoard::payTaxes` (`engine/egameboard.cpp:2562-2570`) records city statistics (`engine/eboardcity.cpp:339-349`) and calls `incDrachmas(+d, taxesIn)`.

**Side effects of the rate:** tax sentiment feeds satisfaction (`esmallhouse.cpp:448-454`, `edifficulty.cpp:670-696`). A high rate also blocks immigration (`eboardcity.cpp:179-180`).

**Upstream:** palace, roads (walker), employees (office), occupied houses.

**Downstream:** treasury, `yearlyProfit`, coverage statistics (`eboardcity.cpp:299-322`).

**Disabling:** removes the main city income. **Replacement:** if municipal income is still needed, a direct monthly per-capita tax is simpler than walkers.

**Saves:** `mPaidTaxes` and last month's value (`ehousebase.cpp:112-113`); city tax-year counters.

### 1.10 Walkers (patrollers, agora vendors)

**Spawning**
- `ePatrolBuildingBase::timeChanged` spawns a walker when the building is `enabled()`, scaled by effectiveness (`buildings/epatrolbuildingbase.cpp:44-56`).
- `spawn` needs an adjacent road (:86-94). Agoras are the exception (:82-85).

**Movement**
- Without guides: `ePatrolMoveAction` over roads, with a maximum distance (`characters/actions/epatrolaction.cpp:61-85`, `epatrolmoveaction.cpp:40-88`).
- With guides: `eGuidedMovePathTask`. Guides are recomputed on road changes (`epatrolbuildingbase.cpp:166-178`).

**Service to houses**
- On every tile step, the walker provides to the 3×3 neighbourhood (`characters/echaracter.cpp:194-211`).
- The house `provide` cases are in `esmallhouse.cpp:55-126` and `eelitehousing.cpp:~140-214`.
- Avenues relay services (`buildings/eavenue.cpp:11-29`).

| Walker | Provides | Where |
|---|---|---|
| Water | water | `characters/ewaterdistributor.cpp:9` |
| Healer | hygiene | `ehealer.cpp:9` |
| Watchman | satisfaction | `ewatchman.cpp:10` |
| Firefighter | maintenance | `efirefighter.cpp:13` |
| Tax collector | taxes | |
| Culture walkers | culture | |
| Peddler | agora goods | `epeddler.cpp:7-17` → `eagorabase.cpp:191-215` |

**Disabling:** houses get no water, culture, goods or taxes, and stop at level 1. Maintenance is never restored. **Replacement needed:** a coverage-radius provide, or direct need satisfaction.

**Saves:** patrol state and guides (`epatrolbuildingbase.cpp:115-160`), character provide fields (`echaracter.cpp:342-388`).

### 1.11 Roads and accessibility

**Placement**
- Road placement: `widgets/egamewidgetbuild.cpp:757-781`. Roadblock: :782-800. Bridge: :795-813.
- `eRoad` is in `buildings/eroad.cpp:11-43`.
- Road changes bump `mRoadState` (`engine/eboardcity.cpp:~838, ~927`).

**Access rules**
- **No road adjacency is checked when a building is placed** (not found in `canBuildBase`, `engine/egameboard.cpp:3709`).
- Access is implicit:
  - patrollers need an adjacent road;
  - carts travel only on roads and avenues (`ecarttransporteraction.cpp:352-364`);
  - settlers use a default walkable that does not need roads (`characters/actions/esettleraction.cpp:93`).
- Helpers: `eBuilding::surroundingRoad` (`buildings/ebuilding.cpp:2308-2337`), `eTile::hasRoad` (`engine/etile.cpp:437`).
- The cut-off check collapses non-walkable buildings on the entry-to-exit path (`engine/eboardcity.cpp:231-268`).

**Upstream:** treasury (cost 2 per tile, `edifficulty.cpp:26-27`).

**Downstream:** every walker and cart system.

**Disabling:** not recommended. Keep roads. They are also a natural "plot frontage" concept for developer lots.

**Saves:** roads are buildings. `mRoadState` is not saved.

### 1.12 Public services (water, fire, damage, health, crime, culture, appeal)

| Service | Building and walker | Effect | Risk source |
|---|---|---|---|
| Water | Fountain, 4 employees (`buildings/efountain.cpp:6-14`) | Common level 2 and above; water satisfaction (`esmallhouse.cpp:411, 438-439`). Not used by elite housing | none |
| Fire | Maintenance office, 5 employees, firefighter (`buildings/emaintenanceoffice.cpp:12-22`, `characters/actions/efirefighteraction.cpp:19-80`) | Restores maintenance; fights fires | `eBuilding::incTime` fire branch (`ebuilding.cpp:2371-2390`); `fireRisk` (`engine/edifficulty.cpp:488`) |
| Damage / collapse | same | Collapse leaves ruins (`ebuilding.cpp:2359-2365`) | `damageRisk` (`edifficulty.cpp:628`) |
| Health | Hospital, 11 employees, healer (`buildings/ehospital.cpp:8-12`) | Hygiene; plague start and heal (`esmallhouse.cpp:149-192`; `engine/egameboard.cpp:1476,1503`) | `plagueRisk` (`edifficulty.cpp:512`) |
| Crime | Watch post, 6 employees (`buildings/ewatchpost.cpp:8-12`) | Satisfaction; disgruntled fighter walker (`esmallhouse.cpp:206-220, 489-497`) | `crimeRisk` (`edifficulty.cpp:532`), **which also drives house leaving** (`esmallhouse.cpp:232`) |
| Culture | Patrol source (gymnasium, drama school, college) feeding patrol target (theatre, stadium, podium) (`buildings/epatrolsourcebuilding.cpp`, `epatroltarget.cpp:30-39`) | Venue count gates levels | none |
| Appeal | Parks and aesthetics; heat map | Gates level 3 and above | none |

**Empty houses are immune** to maintenance decay and fire (`ebuilding.cpp:2371-2379`, `isEmptyHome` at :2475-2484).

**Disabling:** setting the risk functions in `engine/edifficulty.cpp` to 0 removes fire, damage, plague and crime cleanly.
- **Caveat:** a zero `crimeRisk` also turns off emigration (`esmallhouse.cpp:232-237`), which may be desirable for a developer game.
- Water and culture removal require a housing-ladder change (1.6).

**Saves:** house hygiene, plague and disgruntled state (`esmallhouse.cpp:343-397`); building maintenance and fire state (`eBuilding::read/write`, `ebuilding.cpp:2626-2681`).

### 1.13 Construction (placement, cost, build-menu availability)

**Placement flow**
- `eGameWidget::mouseReleaseEvent` (`widgets/egamewidget.cpp:2067`) calls `buildMouseRelease` (`widgets/egamewidgetbuild.cpp:569`).
- `buildMouseRelease` first applies a credit gate: placement is refused if drachmas < −1000 (:587-591). It then switches on the building mode (:592-~2133).
- Each case calls `eGameBoard::build` (`engine/egameboard.cpp:3829-3847`), which calls `buildBase` (:3775-3827).
- `buildBase` validates with `canBuildBase` (:3709), creates the object, links tiles, and charges the cost (:3821-3825).
- Sanctuaries and pyramids use `buildSanctuary` (:3921) and `buildPyramid` (:3879). They have staged construction (`buildingProgressed`, :4104). Ordinary buildings, **including houses**, are complete at once.

**Registration**
- The `eBuilding` constructor calls `registerBuilding` (`buildings/ebuilding.cpp:31`).
- `eGameBoard::registerBuilding` (`engine/egameboard.cpp:1960-1970`) adds the building to board lists, then calls `eBoardCity::registerBuilding` (`engine/eboardcity.cpp:829-916`), which sorts it into type lists, including `mHouses` at :876-878.

**Costs**
- `buildingCost` = `costBase` × difficulty multiplier (`engine/edifficulty.cpp:20-388`). Temples are not multiplied.
- Examples: common house 10, elite 100, road 2, bridge 5, erase 1. The horse-ranch enclosure costs 0.
- Every charge site is listed in Q3. No refunds were found.

**Availability**
- `eAvailableBuildings` (`buildings/eavailablebuildings.*`) is defined per episode in `eEpisode::fAvailableBuildings` (`engine/eepisode.h:41`) and merged at `startEpisode` (`eavailablebuildings.cpp:547`).
- The engine gate is `eBoardCity::availableBuilding` (`engine/eboardcity.cpp:1115`).
- The menu filters buttons through `supportsBuilding` (`eboardcity.cpp:1076`; `widgets/egamemenu.cpp:113,121,231`) and refreshes in `updateButtonsVisibility` (:1142).
- Common housing is always available (default branch).
- **Placement itself does not re-check availability** (except olive and vine, `egamewidgetbuild.cpp:1399-1404`). The menu is the only gate.

**Adding a building type requires all of:**
- an `eBuildingType` value at the end of the enum;
- a `costBase` case;
- an `eBuildingMode` value and a `toBuildingType` mapping (`widgets/ebuildingmode.cpp:3`);
- a `buildMouseRelease` case;
- reader and writer cases;
- if needed, an availability flag, which is versioned and also stored in `.epak` (`engine/eepisode.cpp:79-83`).

### 1.14 Treasury

**Balance and ledger**
- There is one balance per **player**: `eBoardPlayer::mDrachmas`, starting at 2500 (`engine/eboardplayer.h:96`).
- The sole mutator is `incDrachmas(by, eFinanceTarget)` (`engine/eboardplayer.cpp:67-79`). It:
  - books the yearly ledger `eCityFinances` (`engine/boardData/ecityfinances.h:7-163`);
  - tracks `mInDebtSince`;
  - for the human player, adds the **signed** amount to `incProduced(drachmas)` (`engine/egameboard.cpp:4115-4118`).
- `setDrachmas` bypasses the ledger. It is used at episode start (`engine/egameboard.cpp:1923-1927, 2900-2902`).

**Effects of debt**
- Immigration stops after more than a year in debt (`engine/eboardcity.cpp:173-174`).
- A debt-anniversary event fires (`eboardplayer.cpp:24-30`).
- Construction is blocked below −1000 (`egamewidgetbuild.cpp:587-591`).

**Downstream:** the `treasury` goal (`engine/eepisodegoal.cpp:368-377`) and the `yearlyProfit` goal (:524-531, best net yearly drachma flow).

**Saves:** drachmas and finances per player (`eboardplayer.cpp:167-208`); campaign drachmas (`engine/ecampaign.cpp:323, 428-431`).

### 1.15 Scenario victory conditions (episode goals)

**Goal types**
- `eEpisodeGoalType` has 16 values (`engine/eepisodegoal.h:9-26`).
- A goal is met when `fStatusCount >= fRequiredCount` (`eepisodegoal.cpp:36-38`).
- Status is recomputed by `eEpisodeGoal::update` (:355-590).

| Goal | Reads |
|---|---|
| population | `b.population(ppid)` (:358) |
| treasury | `drachmas` (:368) |
| housing | people in houses of a type at or above a level (:532-556) |
| yearlyProfit / yearlyProduction | `bestYearlyProduction` (:498-531) |
| sanctuary, quest, slay, support, rule, pyramid, hippodrome, tradingPartners | their own systems |
| setAsideGoods | set only by the UI button (`widgets/eepisodeintroductionwidget.cpp:145-152`) |
| completeBefore | can force a loss |

**Checking:** `checkGoalsFulfilled` runs every 5050 ticks (`engine/egameboard.cpp:2458-2473, 2930-2939`).
- An empty goal list is never fulfilled (:2931). **Keep at least one goal.**
- On victory: `handleEpisodeCompleteEvents`, then `mEpisodeFinishedHandler` (`widgets/egamewidget.cpp:120`), then campaign progression (`engine/ecampaign.cpp:575`).
- Loss: `setEpisodeLost` (`engine/egameboard.cpp:3063`) stops the tick (:2248).

**Neutralising a goal:** set `fRequiredCount` to 0 or below, because status is recomputed on every check. Goals are copied from the episode at `startEpisode` (:2909-2915), so editing the episode does not change a running save.

**Unclear:** `initializeDate` may overwrite `fRequiredCount` with a year for `surviveUntil`/`completeBefore` (`eepisodegoal.cpp:~599`). Not verified.

**Developer goals:** a new goal type must go at the end of the enum, with read/write (`eepisodegoal.cpp:20-34`), `update`, text, and the editor.

### 1.16 Dependency table

Read each row as: **row system needs column system** (●), or row system is weakly or optionally coupled to it (○). Abbreviations:

| Abbreviation | System | Abbreviation | System |
|---|---|---|---|
| Mil | Military | Emp | Employment |
| Myth | Mythology | Tax | Taxation |
| World | World map and diplomacy | Walk | Walkers |
| Trade | Trade | Road | Roads and accessibility |
| Food | Food supply | Svc | Public services |
| House | Housing evolution | Cons | Construction |
| Immi | Immigration and emigration | Tres | Treasury |
| | | Goal | Episode goals |

| needs → | Mil | Myth | World | Trade | Food | House | Immi | Emp | Tax | Walk | Road | Svc | Cons | Tres | Goal |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **Military** | – | ○ heroes | ○ conquest targets | ○ arms/horses | | ● soldiers from house level, arms | | ● staffed armory/towers | | | ● carts | | ● | ● bribes | |
| **Mythology** | ○ hero reqs | – | ○ god trade shutdown | | | | | ● artisans | | ● | ● | | ● | ● | |
| **World** | ○ vassals | | – | | | | | | | | | | | ● gifts/tribute | |
| **Trade** | | ○ shutdowns | ● world city `trades()` | – | | | | ● | | | ● | | ● | ● | |
| **Food** | | ○ Demeter wheat | | ○ imports | – | | | ● | | ● peddlers | ● carts | | ● | | |
| **Housing** | ○ arms (elite) | ○ Aphrodite, Dionysus | | ○ goods | ● | – | ● people | ○ work sat. | ○ tax sat. | ● all needs | ● | ● water, culture, appeal | ● | | |
| **Immigration** | ○ service, invasions | | | | ● no-food block | ● vacancies | – | ● unemployment block | ● high-tax block | | | ○ satisfaction | | ● debt block | |
| **Employment** | | | | | | | ● population | – | | | | | ● job buildings | ● wages | |
| **Taxation** | | | | | | ● level mult. | ● people | ● office | – | ● collector | ● | | ● palace | | |
| **Walkers** | | | | | ○ agora stock | | | ● enabled() | | – | ● | | ● | | |
| **Roads** | | | | | | | | | | | – | | ● | ● | |
| **Services** | | ○ sanctuaries | | | | | | ● | | ● | ● | – | ● | | |
| **Construction** | | | | | | | | | | | | | – | ● cost, credit gate | |
| **Treasury** | ○ bribes | ○ Hades | ○ tribute, gifts | ○ ex/imports | | | | ● wages | ● income | | | | ● costs | – | |
| **Goals** | ● support, rule | ● sanct., quest, slay | ● rule, partners | ○ profit | ○ production | ● housing | ● population | | ○ profit | | | | | ● treasury, profit | – |

### 1.17 Suggested safe removal order

Gate behaviour; never delete classes or reader cases (see Save model).

1. **Military threats.** Stop AI conquest planning (`engine/eboardcity.cpp:536-590`), then filter invasion, conquest, raid, troop-request, strike and aid events together, then hide the military menu. *Reason:* this removes the main destructive pressure first. Filtering the events together avoids the stalled "abroad" chains. Soldiers, towers and the soldier-cap tick can stay; they are inert without threats.
2. **Mythology events** (visits, attacks, disasters, monsters, quests). *Reason:* these are independent random shocks. **Keep sanctuary placement until step 6**, because Aphrodite and Dionysus currently stabilise emigration and crime.
3. **World and diplomacy events and trade market events.** Gate requests, gifts, tribute (including the yearly paths at `engine/egameboard.cpp:2353-2366, 2426-2434`, which bypass the event filter) and price, supply and demand changes. Keep world cities in the save. *Reason:* removes treasury noise, which makes developer accounting legible.
4. **Episode goals.** Replace them with treasury, custom or developer goals, and remove `completeBefore`. *Reason:* steps 1-3 make several goal types unwinnable.
5. **Disasters and risks.** Set fire, damage and plague risk to 0 (`engine/edifficulty.cpp`). Decide separately on `crimeRisk`, because it also controls emigration. *Reason:* removes random losses of developer stock while keeping the walker systems intact.
6. **Housing needs.** Simplify both ladders together (`updateLevel` and `missing`) to a developer product tier. Then sanctuaries can go. *Reason:* this is the pivot. After it, food, agora, water and culture walkers stop being load-bearing.
7. **Food, agora and culture or water walkers.** Remove or hide them once step 6 no longer reads their outputs. *Reason:* doing this earlier collapses house levels and population.
8. **Taxation via walkers.** Optionally replace it with a direct monthly tax. *Reason:* the walkers are the last coupling to the patrol system.
9. **Keep:** roads, construction, treasury, employment (or force full staffing), and immigration modified per Q1 and Q2.

---

## Part 2: Technical questions

### Q1. Where to convert a finished house into developer-owned inventory

#### How a house is built

1. The player drags in `eBuildingMode::commonHousing`. `widgets/egamewidgetbuild.cpp:815-831` loops over the dragged rectangle, checks each 2x2 lot with `eGameBoard::canBuildBase` (:823) and calls `eGameBoard::build(..., 2, 2, ...)` with a creator that makes an `eSmallHouse` (:827-828). Elite housing is one 4x4 lot: `canBuild` then `build` with an `eEliteHousing` creator (`widgets/egamewidgetbuild.cpp:1045-1053`).
2. `eGameBoard::build` (`engine/egameboard.cpp:3829-3847`) computes the tile rectangle and forwards to `eGameBoard::buildBase` (:3775). `buildBase` creates the object (:3792), assigns tiles (:3809-3819) and charges `eDifficultyHelpers::buildingCost` to the player under `eFinanceTarget::construction` unless `editorDisplay` is set (:3821-3825).
3. Creating the object runs `eBuilding`'s constructor, which calls `eGameBoard::registerBuilding` (`buildings/ebuilding.cpp:31`). That puts the house in the board's `mTimedBuildings` (`engine/egameboard.cpp:1960-1970`) and the city's `mTimedBuildings` and `mHouses` lists (`engine/eboardcity.cpp:829-835`, `:876-878`).
4. `eHouseBase`'s constructor adds the level-0 capacity to the city's vacancy pool straight away: `popData.incVacancies(mMaxPeople[0])` (`buildings/ehousebase.cpp:12-21`). Level-0 capacity is 8 for a common house (`buildings/esmallhouse.cpp:19-20`, capacities {8,16,24,32,40,48,60}) and 6 for elite housing (`buildings/eelitehousing.cpp:14-15`, {6,6,10,16,20}).

**There is no construction phase for houses.** The lot is "finished" as soon as it is placed. It shows the vacant "house space" sprite while `mPeople == 0` (`buildings/esmallhouse.cpp:39`; elite: `buildings/eelitehousing.cpp:326,330`). Only sanctuaries and pyramids have staged construction (`eGameBoard::buildSanctuary` :3921, `buildPyramid` :3879, `buildingProgressed` :4104). "Completed housing" in FOMO terms therefore means "a placed house lot with `mPeople == 0`".

#### How immigrants are routed to it

1. **Spawn gate.** `eEntryPoint::incTime` sets the spawn period from city popularity (`spawners/eentrypoint.cpp:15-22`). `eEntryPoint::spawn` (:24-46) returns early if there are active invasions (:27-28) or if `immigrationLimit` is anything other than `none` or `lackOfVacancies` (:29-33). It also returns if pending settlers already cover the vacancies (`settlers >= vacancies`, :36-38). Otherwise it spawns an invisible `eSettler` carrying `min(8, v - s)` people (:39-45). Both figures come from the city's aggregate `ePopulationData` (`engine/boardData/epopulationdata.h:15-17`).
2. **City limit.** `eBoardCity::incTime` recomputes `mImmigrationLimit` (`engine/eboardcity.cpp:160-187`). The checks run in this priority order: prolonged lack of food, debt for more than a year, low wages, unemployment above 25% (and over 50 people), high taxes, excessive military service, then `v <= 0` meaning `lackOfVacancies`.
3. **Pathfinding to a house.** `eSettlerAction::findHouse` (`characters/actions/esettleraction.cpp:58-95`) runs an `eMoveToAction` whose target predicate is "a tile under a `commonHouse` or `eliteHousing` with `houseVacancies() > 0`" (:62-67). That predicate reads the worker-thread snapshot `eThreadBuilding::mVacancies`, which is copied from `vacancies()` for both house types (`engine/thread/ethreadbuilding.cpp:70-77`). The snapshot is refreshed for every house in `eBoardCity::houses()` when the board state changes and the action declares `eStateRelevance::houseVacancies` (`engine/thread/ethreadboardhandler.cpp:136-144`; relevance flag set at `esettleraction.cpp:77`).
4. **Move-in.** On arrival `eSA_findHouseFinish::call` runs `enterHouse` (`characters/actions/esettleraction.h:57-75`). `enterHouse` scans the 8 neighbouring tiles for a house with `vacancies() > 0` and calls `moveIn(mNPeople)` (`characters/actions/esettleraction.cpp:126-162`). `eHouseBase::moveIn` clamps to `vacancies()` and calls `setPeople` (`buildings/ehousebase.cpp:66-70`). If no house is found, `mNoHouses` is set and a settler walks back out of the city (:82-85, :21-34).
5. **Other paths that put people into houses.** The Aphrodite god-help action moves people straight in with `moveIn(vacancies())` (`characters/actions/godHelp/eaphroditehelpaction.h:50-51`; target search at `eaphroditehelpaction.cpp:54-77`). Demolishing an occupied house spawns an `eHomeless` that runs an `eSettlerAction` carrying the former residents (`widgets/ebuildingstoerase.cpp:85-107`), so those people look for another vacancy. Not found: any other `moveIn` callers (grep for `moveIn(` returns only these).

#### How occupancy and population are counted

- Per house: `mPeople` and `mLevel`, with `vacancies() = mMaxPeople[mLevel] - mPeople` (`buildings/ehousebase.cpp:105-107`).
- City aggregate `ePopulationData` (`mPop`, `mVacs`, `mSettlers`, arrivals and departures; `engine/boardData/epopulationdata.h:22-27`) is changed only by deltas:
  - `setPeople` → `board.incPopulation` and `incVacancies(delta)` (`buildings/ehousebase.cpp:176-195`)
  - `setLevel` → `incVacancies(delta)` then `evict()` (:155-167)
  - constructor +`mMaxPeople[0]` (:20); destructor −`mPeople` and −`vacancies()` (:23-28)
  - `eSettlerAction::setNumberPeople` → `incSettlers` (`characters/actions/esettleraction.cpp:50-56`)
- `eBoardCity::incPopulation` also schedules re-distribution of workers (`engine/eboardcity.cpp:1246-1249`).
- **`ePopulationData` is not saved.** No `mPopData` appears in `engine/eboardcityread.cpp` or `engine/eboardcitywrite.cpp`. It is rebuilt on load as the houses replay their constructor and `read()`, which calls `setLevel` and `setPeople` (`buildings/ehousebase.cpp:109-132`), and as settlers replay `setNumberPeople` (`esettleraction.cpp:36-41`).
- Consumers of the counts:
  - the population goal, via `eGameBoard::population` (`engine/egameboard.cpp:2492-2505`; `engine/eepisodegoal.cpp:358-367`)
  - the housing goal, which counts people in houses at or above a level (`engine/eepisodegoal.cpp:532-556`)
  - labour supply (`engine/boardData/eemploymentdata.cpp:22-30`)
  - population milestones and commemorative unlocks (`engine/eboardcity.cpp:102-140`)
  - culture and tax coverage, popularity and health (`engine/eboardcity.cpp:275-337`)
  - soldier caps (`engine/eboardcity.cpp:1663-1708`)

#### Recommendation: gate at `eHouseBase::vacancies()`, with a balanced lock/unlock

Add an ownership state to `eHouseBase`, for example `developerOwned` and `unsold`. While the unit is unsold, `vacancies()` returns 0. Every consumer above then reads 0 with no other change: the spawn gate (through `ePopulationData`), the thread snapshot (`ethreadbuilding.cpp:72,76`), `enterHouse`, `moveIn`, Aphrodite and the demolition homeless. This is the narrowest choke point found. Other choke points were checked and rejected:

- **Gating `eEntryPoint::spawn`** stops immigration city-wide. It does not stop settlers who are already walking, or homeless people from demolition, from entering unsold units.
- **Gating the `findHouse` predicate** misses `enterHouse`, which scans *neighbouring* houses (`esettleraction.cpp:133-160`), and misses Aphrodite.
- **Not placing the house at all until sale** (keeping a placeholder building instead) needs a new building type, plus changes to the reader/writer switch and the renderer.

Why the vacancy pool needs care: `mVacs` is maintained by deltas. The constructor adds `mMaxPeople[0]` directly (`ehousebase.cpp:20`), but the destructor removes `vacancies()` (:27). If `vacancies()` silently returns 0 for unsold units, `mVacs` drifts upward each time an unsold unit is demolished. The lock must therefore be a method that applies the delta itself:

- `lock()` → `incVacancies(-currentVacancies)`
- `sell()` / `unlock()` → `incVacancies(+capacity)`

The constructor should either add `vacancies()` instead of the raw capacity, or the developer path should call `lock()` immediately after creation, before the first tick.

**Where to set the flag.**
- *Option A (least invasive)*: set it in the `commonHousing` and `eliteHousing` cases of `widgets/egamewidgetbuild.cpp`, inside the creator lambda (:827-828, :1050-1052). Only player-placed houses then become developer stock, and AI districts (`engine/ai/eaidistrict.cpp`) and editor placements are not affected.
- *Option B*: add a "developer build" mode in `eGameBoard::buildBase`, which also controls who pays (see Q3).

**How a sold unit fills.**
- *Option (i)*: unlock it and let normal immigration fill it. The buyer is abstract; settlers arrive gradually at the popularity-driven rate.
- *Option (ii)*: call `moveIn(n)` directly when the sale happens, using the same pattern as Aphrodite (`eaphroditehelpaction.h:50-51`). Population appears at once and no settler walks in.

For FOMO "allocations and completions" accounting, (ii) gives deterministic move-in. Note that a level-0 common house holds only 8 people, and capacity grows only as the house evolves (`ehousebase.cpp:105-107`, `esmallhouse.cpp:403-429`). "One unit = one 2x2 lot" is the natural mapping. A buyer household size above 8 cannot move into a level-0 lot.

**Persistence.** Append the flag at the end of `eHouseBase::write` and `read` (`buildings/ehousebase.cpp:109-153`), gated on a new `eFileFormat` enum value (`fileIO/efileformat.h:5-14`). The precedent is `eSettler::read` checking `eFileFormat::settlerEmigrant` (`characters/esettler.cpp:20-26`). Apply the vacancy delta in `read` *after* `setLevel`/`setPeople` have replayed, because `mVacs` is rebuilt from deltas.

**Risks.**
- **Vacancy drift:** `mVacs` stops matching the sum of per-house vacancies if any code path skips the lock delta.
- **Stale snapshot:** the thread snapshot refreshes only when the board state counter changes (`ethreadboardhandler.cpp:136-144`). A settler mid-path may target a unit that was just locked. `enterHouse` re-checks `vacancies()` (`esettleraction.cpp:148-149`), so this fails safe, and the settler retries via `eSA_findHouseFail` (`esettleraction.h:30-55`).
- **Wrong idle reason:** with every vacancy locked, the city reports `lackOfVacancies` (`eboardcity.cpp:183-184`), which is correct but may confuse the player tip (:208-209).
- **Elite levels:** elite levels 0 and 1 share capacity 6 (`eelitehousing.cpp:15`).
- **Level clamp:** `setLevel` clamps to `[0, size]` (`ehousebase.cpp:159-160`). Any product-tier code that sets levels directly must stay below the size of the capacity vector.
- **Unsold lots stay frozen**, which is probably the behaviour you want:
  - Empty houses skip maintenance decay and fire risk (`buildings/ebuilding.cpp:2371-2379`).
  - `provide()` returns 0 when `mPeople <= 0` (`esmallhouse.cpp:56`), so walkers deliver nothing and taxes are 0.
  - A house's level only updates from `provide()` or from `timeChanged()` when people are present (`esmallhouse.cpp:128-143`, :242-247).

**Tests needed.**
1. Place N houses and check that `ePopulationData::vacancies()` equals the sum of `vacancies()` over `eBoardCity::houses()` after each of: place, lock, sell, level-up, demolish locked, demolish sold-occupied, save and load.
2. Run 24 months with locked stock only and check that no settler enters and `population()` stays constant.
3. A settler is already walking to a house when it becomes locked.
4. Demolish an occupied neighbour next to a locked unit; the homeless must not enter it.
5. Aphrodite help with only locked vacancies.
6. Load an old save without the flag (version gate).

### Q2. Can housing construction be decoupled from immigration without destabilising the city?

**Yes. Construction and immigration are already separate code paths**, and they meet only through the vacancy counter. Placing a house just adds vacancies (Q1). Everything downstream reacts to *people* (`mPeople`, `ePopulationData::mPop`), not to buildings. With locked unsold units the simulation sees a city with fewer vacancies, which is a state Zeus already handles (`lackOfVacancies`). How each dependent behaves:

| Dependent | Driven by | Effect of locked, unsold houses | Evidence |
|---|---|---|---|
| Labour supply | `employable = workerFrac(diff, wage) * population` | Smaller workforce until units sell; buildings understaffed; `distributeEmployees` reruns on every population change | `engine/boardData/eemploymentdata.cpp:22-34`; `engine/eboardcity.cpp:1246-1249` |
| Wages | `pensions()` from `employed()`, paid monthly | Wage bill only for actual workers; no cost from empty stock | `eemploymentdata.cpp:36-41`; `engine/eboardcity.cpp:351-355, 504` |
| Taxes | Tax collector walker → `provide(taxes)` on each house; tax = multiplier × `mPeople` × level multiplier × rate; needs a palace | Empty units pay 0 (`provide` returns 0 when `mPeople <= 0`) | `characters/etaxcollector.cpp:11`; `characters/echaracter.cpp:80-83`; `buildings/esmallhouse.cpp:56, 91-107`; `buildings/eelitehousing.cpp:187-203`; `engine/egameboard.cpp:2562-2570` |
| House levels | Per-house stock of food, water, fleece, oil and culture plus appeal | No evolution while empty; normal once occupied. Capacity at level 0 caps first occupancy | `buildings/esmallhouse.cpp:403-429`; `buildings/eelitehousing.cpp:335-355` |
| Emigration | Common houses only: random `leave()` driven by satisfaction × `crimeRisk`; suppressed by a finished Aphrodite sanctuary. Elite housing has no `leave()` call | Unaffected for occupied units. Emigrants walk off the map; their house becomes vacant again, so it would **re-enter the immigrant pool** unless the resale policy re-locks it | `buildings/esmallhouse.cpp:222-240`; `buildings/ehousebase.cpp:72-103`; `buildings/eelitehousing.cpp:216-223` |
| Popularity (spawn rate) | Mean satisfaction of common-house residents; 100 if none | A city with no residents shows popularity 100 | `engine/eboardcity.cpp:326-336`; `spawners/eentrypoint.cpp:19-20` |
| Population goal | `eGameBoard::population(ppid)` | Counts only occupants; unsold stock does not count | `engine/eepisodegoal.cpp:358-367` |
| Housing goal | Sum of `people()` in houses of type T at or above level L | Only occupied, evolved units count | `engine/eepisodegoal.cpp:532-556` |
| Military | Rabble cap from common-house level and people; hoplites and horsemen from elite arms and horses | Lower caps until units are occupied | `engine/eboardcity.cpp:1663-1708` |
| Milestones | Population thresholds unlock commemorative monuments | Delayed | `engine/eboardcity.cpp:102-140` |
| Plague, crime, fire on houses | Only occupied houses run these timers | Empty stock is inert | `buildings/esmallhouse.cpp:128-143`; `buildings/ebuilding.cpp:2371-2379` |

**Destabilisation risks.**
1. **Workforce collapse if sales lag.** The workforce falls below job vacancies, so industry stalls. Because `workSatisfaction` uses employed/employable (`esmallhouse.cpp:443-446`), it is the *buildings* that suffer, not resident satisfaction. Zeus raises the "need employees" message when employable < 0.75 × jobs (`engine/egameboard.cpp:2391-2421`).
2. **Immigration gate.** `eEntryPoint::spawn` already refuses when `settlers >= vacancies` (`spawners/eentrypoint.cpp:36-38`). With all units locked, no settlers spawn at all, which is stable.
3. **Resale after emigration.** Decide whether a unit vacated by `leave()` returns to the developer or stays an owner-occupied vacancy. Otherwise immigrants silently refill sold units.
4. **AI and rival cities on the same board** use the same house classes (`engine/ai/eaidistrict.cpp`). Lock only person-player houses.

**Recommendation.** Decouple at the vacancy gate (Q1). Keep immigration enabled for *sold* units, or replace it with direct `moveIn` on sale. Treat labour as a balancing parameter. **Episode goals:** use treasury, yearly profit and custom goals. Population and housing goals remain meaningful but now measure *sold and occupied* units.

**Tests needed.**
- Monthly CSV of population, employable, employed, job vacancies, taxes and `mImmigrationLimit` across 24 months for three sale-rate scenarios.
- A check that no NaN or division edge case occurs with population 0 (`employedFraction` returns 1 when employable is 0, `eemploymentdata.cpp:61-66`; coverage code guards `totalPeople <= 0`, `eboardcity.cpp:313-317`).

### Q3. Can a developer ledger coexist with the municipal treasury without double counting?

**Treasury structure.**
- There is one cash balance per **player**, not per city: `eBoardPlayer::mDrachmas`, which starts at 2500 (`engine/eboardplayer.h:96`).
- All normal changes go through `eBoardPlayer::incDrachmas(by, eFinanceTarget)` (`engine/eboardplayer.cpp:67-79`). It does three things:
  - (a) adds the amount to the categorised yearly ledger `eCityFinances mFinances` (`eboardplayer.h:103`; categories in `engine/boardData/ecityfinances.h:7-22`);
  - (b) updates `mInDebtSince` when the balance crosses below zero;
  - (c) for the human player, calls `incProduced(drachmas, by)` with **signed** amounts (`eboardplayer.cpp:75-78`; `engine/egameboard.cpp:4115-4118`). That figure is the net cash flow that drives the `yearlyProfit` goal through `bestYearlyProduction(drachmas)` (`engine/eepisodegoal.cpp:524-531`; year roll-over `engine/egameboard.cpp:2341-2347`).
- Two flows bypass `incDrachmas`:
  - `setDrachmas`, used at episode start from `fDrachmas` (`engine/egameboard.cpp:1923-1927, 2900-2902`), and campaign carry-over (`engine/ecampaign.cpp:43-49, 577`).
  - Reads only: `eBoardCity::resourceCount(drachmas)` (`engine/eboardcity.cpp:1439-1444`).
- Debt has gameplay effects: immigration stops after more than a year in debt (`engine/eboardcity.cpp:173-174`), and a `debtAnniversary` event fires (`engine/eboardplayer.cpp:24-30`).
- The treasury goal reads `drachmas(ppid)` (`engine/eepisodegoal.cpp:368-377`).

**Every debit (expense) site.**

| Flow | Site | Category |
|---|---|---|
| Any building placed via `build`/`buildBase` (includes **houses**, roads, all 1-click buildings) | `engine/egameboard.cpp:3821-3825` | construction |
| Agora vendor placed into an agora space (UI) | `widgets/egamewidgetbuild.cpp:347-350` | construction |
| Erase/clear (forest clearing + per erased building) | `widgets/egamewidgetbuild.cpp:604-632` and confirm-dialog path `:646-650` | construction |
| Common agora / grand agora (UI) | `widgets/egamewidgetbuild.cpp:698-701`, `:750-753` | construction |
| Bridge (per tile) | `widgets/egamewidgetbuild.cpp:807-811` | construction |
| Urchin quay, fishery, trireme wharf | `widgets/egamewidgetbuild.cpp:1151-1153`, `:1180-1182`, `:1225-1227` | construction |
| Gatehouse | `widgets/egamewidgetbuild.cpp:1530-1532` | construction |
| Crosswalk | `widgets/egamewidgetbuild.cpp:1920-1922` | construction |
| Pyramid / monument (+ marble taken from storage) | `engine/egameboard.cpp:3910-3913` | construction |
| Sanctuary (+ marble) | `engine/egameboard.cpp:3943-3946` | construction |
| AI district vendors / agoras | `engine/ai/eaidistrict.cpp:105-108`, `:569-572`, `:608-611` | construction |
| Wages ("pensions") monthly | `engine/eboardcity.cpp:351-355` called from `nextMonth` :504 | wages |
| Imports (trade post buys) | `buildings/etradepost.cpp:255` | importCosts |
| Invasion bribe paid | `gameEvents/einvasionevent.cpp:216` | bribesTributePaid |
| Buying a city on the board | `widgets/egamewidget.cpp:719` | bribesTributePaid |
| Any `takeResource(drachmas)`: gifts to world cities, fulfilling requests, **tribute paid to rivals** (a tribute-type request, `engine/egameboard.cpp:2353-2366`), "set aside" goal goods | `engine/eboardcity.cpp:1453-1458` via `engine/egameboard.cpp:916-923`, `gameEvents/ereceiverequestevent.cpp:637-641`, `widgets/eepisodeintroductionwidget.cpp:145-152` | giftsAndAidGiven (**for all of them**) |

Cost size: `eDifficultyHelpers::buildingCost` = `costBase(type)` × difficulty multiplier (`engine/edifficulty.cpp:378-388`). The base is 10 for a common house and 100 for elite housing (:30-33). Temples are exempt from the multiplier (:382-385). Not found: any refund on demolition.

**Every credit (income) site.**

| Flow | Site | Category |
|---|---|---|
| House taxes (via tax collector) | `engine/egameboard.cpp:2562-2570` ← `buildings/esmallhouse.cpp:91-107`, `buildings/eelitehousing.cpp:187-203` | taxesIn |
| Exports (trade post sells) | `buildings/etradepost.cpp:213` | exports |
| Tribute received (yearly, from vassals) | `engine/egameboard.cpp:862-867` ← yearly loop :2426-2434 | tributeReceived |
| Invasion bribe received (AI side) | `gameEvents/einvasionevent.cpp:215` | tributeReceived |
| Gifts of drachmas from world cities | `gameEvents/eresourcegrantedeventbase.cpp:80-84` | giftsReceived |
| Any `addResource(drachmas)` (e.g. Hades help +1500) | `engine/eboardcity.cpp:1485-1490` ← `characters/actions/godHelp/ehadeshelpaction.h:44` | giftsReceived |
| Mint silver | `buildings/eresourcecollectbuilding.cpp:140-141` | minedSilver |
| Hippodrome | `buildings/ehippodrome.cpp:12` | hippodrome |

**Answer.** Yes, they can coexist. There is a single API choke point, `eBoardPlayer::incDrachmas`, plus a small number of *call sites* that decide whose money is spent. The double-counting risks are specific:

1. **Housing construction is charged inside the generic `buildBase`** (`engine/egameboard.cpp:3821-3825`), together with every other building. If the developer pays for the house *and* `buildBase` still charges the city, the cost is counted twice. Fix: for developer builds, pass a flag through `build` → `buildBase` (or use the existing `editorDisplay` bypass semantics; that flag also changes other behaviour, so a dedicated flag is safer). Skip the municipal charge for house types, and post the amount to the developer ledger instead. Roads, agoras and services stay municipal.
2. **Land.** Not found: any land price or ownership concept in Zeus. Plots are free tiles, and the only "land" cost is clearing (`eBuildingType::erase` cost, `widgets/egamewidgetbuild.cpp:604-632`). Plot purchase must be a new ledger entry with no municipal counterpart, unless you choose to credit the city for land sales. In that case add a new `eFinanceTarget` (for example `landSales`); `eFinanceYear` must then be extended in `add`, `read`, `write`, `totalIncome` and the finance UI (`engine/boardData/ecityfinances.h:24-145`), which changes the save format.
3. **Sales revenue** must go only to the developer ledger. If any of it is routed through `incDrachmas`, it will also inflate `yearlyProfit` through `incProduced` (`eboardplayer.cpp:75-78`) and the treasury goal.
4. **Taxes on sold units** stay municipal. They are a separate flow (residents pay the city), so this is not double counting.
5. **Generic resource paths mislabel money.** `addResource` and `takeResource` with drachmas book *everything* as gifts (`engine/eboardcity.cpp:1453-1458, 1485-1490`). Do not use them for developer cash.
6. **Build credit gate.** `buildMouseRelease` refuses any placement when the player's drachmas < −1000 (`widgets/egamewidgetbuild.cpp:587-591`). Developer builds must check the developer's balance instead, or the city's debt would block developer construction.
7. **Debt coupling.** If the developer is modelled as the same player, the developer's losses push `mDrachmas` negative. That triggers the immigration stop and the debt event. Keep the developer balance separate (a new object owned by `eGameBoard`, serialised next to `eBoardPlayer`; `engine/eboardplayer.cpp:160-210` shows the read/write pattern).

**Recommended approach.** Create a separate `DeveloperLedger` (cash, owned plot ids, unit ids, construction spend, sales revenue). Write it in its own save block after the board players. Do not reuse `eCityFinances`. Redirect only (a) the house-type branch of `buildBase`'s charge and (b) any new plot-purchase and sale flows. Leave all municipal flows untouched.

**Tests needed.**
- Place K houses as developer and M services as city. Assert that the city's `fConstruction` rose by exactly the M service costs and the ledger by exactly the K house costs.
- Assert `bestYearlyProduction(drachmas)` excludes sales revenue.
- Push the developer balance negative and assert the city `inDebtSince` is unchanged.
- Save/load round-trip for both ledgers.
