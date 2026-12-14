# Sold Out — Game Design Document

**Working title:** Sold Out (availability and trademarks not checked)
**Version:** 0.1, 11 December 2026
**Status:** design on paper. Nothing in this document has been playtested. Every duration, threshold, team size and percentage is an estimate to be tuned.

**How this was made.** The design combines three inputs: the launch-day model in `paper/main.tex` and `abm/fomo_abm/`, a study of why *Zeus: Master of Olympus* (Impressions Games, 2000) holds players, and five critique rounds with ChatGPT acting as a co-designer and red team. Section 20 records where we disagreed and what was decided.

**How to read it.** Sections 1–3 give the whole game in ten minutes. Sections 4–11 are the systems. Sections 12–14 are the campaign and the first-time experience. Sections 15–19 cover balance, presentation, ethics, production and the first prototype.

---

## 1. Vision

> Build neighbourhoods, sell them before they exist, and live with the people who believed you, in a living isometric town that remembers every decision you make.

You are a property developer in a town you do not control. You buy land, lay out homes and amenities, and sell the homes before construction at a launch weekend where a quiet showroom can tip into a frenzy. Then the buyers find out whether the home really suits them, the bank decides whether to fund you, and the people who stay turn your project into a neighbourhood or a dark block.

### 1.1 Design pillars

| # | Pillar | What it rules in | What it rules out |
|---|---|---|---|
| 1 | **Launch day is the battle.** | A short, readable set piece the player prepares for and acts in. | Menus that resolve a sale with a number. |
| 2 | **Sold out is not success.** | Four separate achievements: selling, financing, creating value, building a living place. | One "popularity" score. |
| 3 | **The town is the scoreboard.** | One persistent town for the whole campaign; old projects stay standing. | Starting over each mission. |
| 4 | **Every number has a face.** | Clickable households with a plain-language reason for what they did. | Unexplained satisfaction percentages. |
| 5 | **Simple inputs, surprising outputs.** | Three household needs and a few launch dials; the behavioural model stays under the hood. | Equations, equilibrium diagrams or economics vocabulary on screen. |

### 1.2 Audience, platform, format

- **Audience:** players of city-builders and management games; secondary audience, people curious about housing and markets.
- **Platform:** PC (Windows, macOS, Linux), mouse and keyboard.
- **Format:** single-player premium game. Campaign of about 16 episodes (12 at minimum), an estimated 20–25 hours, plus sandbox and challenge modes.
- **Rivals are computer-controlled.** Multiplayer is out of scope.

---

## 2. What makes Zeus engaging, and what we take from it

We take lessons about structure and psychology only. Nothing of its names, myths, characters, art, levels or look is used.

**Evidence note.** Public sources confirmed the episodic adventures on one parent city with colonies, the walker-driven economy, the simplified needs, gods and heroes that appear in the city, the weak military layer and the friendly reputation. The details of hero requirements, sanctuaries and colony tribute below come from my own knowledge of the game and were not confirmed from a source in this session.

| Zeus hook | Why it works | Our translation |
|---|---|---|
| One parent city persists through an adventure's episodes | Effort is never thrown away; attachment grows | One home town for the whole campaign (section 12) |
| Colony episodes: a small fresh start that then sends goods home | Variety without losing the main city; a homecoming reward | Satellite sites that feed the home town with buyers, materials or rent |
| Housing visibly upgrades when goods and culture arrive | An instant, readable reward for a correct layout | Neighbourhood maturation in five visible stages (section 5.4) |
| The city is a machine of roads and walkers | Problems have a location; fixing one is a spatial puzzle | Service walkers on paths you lay out (section 5.3) |
| Clicking a walker gives a funny line that is also a diagnosis | Humour and information in one gesture | Every household and walker explains itself in one sentence |
| Few, shallow needs | The first hour works without a manual | Three needs: affordability, convenience, comfort |
| Heroes arrive only when a checklist of city conditions is met | Drama becomes a concrete building goal | Specialists who join when town conditions are met (section 10.3) |
| Sanctuaries: long multi-stage projects that end with a god in your streets | A slow reward that overlaps the fast ones | Landmark projects that change the town (section 10.4) |
| Gods and monsters interrupt | Surprise, and a reason to keep reserves | Town patrons and crises (sections 10.1, 10.2) |
| World map of allies, rivals and vassals | A world beyond the map edge | Region map: neighbouring towns, lenders, suppliers, rival firms |
| A short visible goal list per episode | Always know what "done" means | Three to five goals per episode, always on screen |
| Light comic tone | Failure is funny, not punishing | Warm satire of property marketing (section 16) |

**The deepest lesson is nested reward cycles.** In Zeus something is always about to finish: a walker arrives in seconds, a house upgrades in minutes, a district prospers in half an hour, a sanctuary takes hours. Watching something nearly complete is itself the entertainment. Our game must not put all its excitement into launch day.

| Every… | The player sees |
|---|---|
| 10 seconds | A walker arrives, an application registers, a delivery lands, a window lights up |
| 1 minute | A launch changes momentum, a block matures a stage, a new amenity starts serving |
| 5 minutes | A launch resolves, a loan is released, a land auction ends, families move in |
| 20 minutes | One whole project cycle closes, with its money and its residents |
| 1 hour | An episode ends, a specialist joins, a satellite opens |
| 5 hours | The town and the company change character; old strategies stop working |

These overlap by design: at any time the player should have one project selling, one building and one maturing.

---

## 3. The core loop on one page

```
        ┌──────────────────────────────────────────────────────────────┐
        │                                                              │
   1 LAND ──► 2 LAYOUT ──► 3 LAUNCH ──► 4 VIEWING ──► 5 BUILD ──► 6 LIVE
   auction     homes,       presale      buyers learn   bank loan    residents
   or deal     paths,       weekend      their fit;     released;    move in,
               amenities    (set piece)  some cancel    crews work   block matures
        │                                                              │
        └────────── reputation, cash and demand feed the next ─────────┘
```

1. **Land.** Win a plot at auction or by negotiation. The council owns roads and zoning.
2. **Layout.** Place homes, paths, gardens and private amenities on the plot. This is a spatial puzzle in its own right.
3. **Launch.** Set the terms, then play the launch weekend (section 6).
4. **Viewing week.** Each allocated buyer visits a show home, learns how well the home really fits, and completes or cancels and forfeits the deposit.
5. **Build.** If confirmed reservations reach the bank's threshold, the construction loan is released and crews build.
6. **Live.** Families move in. Windows light up at night. The block matures or decays, and that feeds your reputation and the next launch.

**The four achievements stay separate** and are shown as one row of household portraits moving through stages: *interested → applied → confirmed → living here*. A launch can win the second and lose the rest.

---

## 4. The town

### 4.1 Map and ownership

- An isometric tile map of one town, opened district by district as the campaign advances.
- **You own only your plots.** The council owns roads, schools, clinics, parks and transit. Rivals own their plots.
- You influence the public realm by sponsoring municipal buildings, connecting paths and pleasing patrons. You never place a public road.

### 4.2 Households

Each household is a simulated agent with a portrait, a name, a budget and weights on three needs.

| Need | Raised by | Lowered by |
|---|---|---|
| **Affordability** | Lower price, lower deposit, smaller home types | Price above the household's budget |
| **Convenience** | Short walk to groceries, school, clinic, transit | Long or blocked routes |
| **Comfort** | Home size, gardens, quiet, upkeep | Neglect, construction next door, dark neighbours |

Household types differ in budget, need weights and how strongly a crowd moves them:

| Type | Arrives | Wants most | Crowd sensitivity | Typical behaviour |
|---|---|---|---|---|
| First-time buyers | Act I | Affordability | High | Join rushes, cancel most often |
| Growing families | Act I | Convenience | Medium | Stay long if school and shops are near |
| Downsizers | Act II | Comfort | Low | Rarely rush, rarely cancel |
| Investors | Act III | Resale prospects | High | Buy in rushes, do not move in |

Ordinary households also supply the town's workforce for building crews and service jobs. Capital does not come from residents; it comes from the bank, partners and retained profit.

### 4.3 Lit windows

At night every occupied home shows a lit window. A sold-out block bought by investors stands dark. This is the game's signature image and needs no explanation: it shows the difference between a commercial success and a living place.

---

## 5. Building and neighbourhood life

### 5.1 Home types

| Type | Unlocks | Suits | Note |
|---|---|---|---|
| Cottage row | Act I | First-time buyers, families | Cheap, low density |
| Terrace | Act I | Families | Efficient use of a plot |
| Courtyard flats | Act II | First-time buyers, downsizers | Shared garden raises comfort |
| Villa | Act II | Downsizers, affluent families | Large plot, high comfort |
| Tower | Act III | First-time buyers, investors | High density, high risk |

### 5.2 Buildings you can place

| Building | Effect | Walker |
|---|---|---|
| Sales gallery | Required to launch; holds the public board | Sales agent (raises awareness before a launch) |
| Corner shop | Convenience | Grocer |
| Caretaker lodge | Upkeep, slows decay | Caretaker |
| Garden, playground | Comfort | None; a radius effect |
| Builders' yard | Supplies materials to your sites | Carter |
| Sponsored public building (school, clinic, bus stop, park) | Convenience or comfort for the whole district, including rivals' homes | Teacher, nurse (municipal) |

Materials are kept shallow: **materials** for all homes and **fittings** for villas and towers.

### 5.3 Walkers and paths

- Service walkers leave their building and walk the paths; a home is served when a walker passes it.
- You lay out paths and gates inside your plots to steer them. A badly looped path leaves homes unserved beside a full shop.
- Residents also walk: to work, school, shops, and to your sales gallery on launch day.
- **Clicking anyone** gives one voiced sentence that states their situation: "Twenty minutes to buy milk. Twenty!" or "We got carried away. The flat is too small for us."
- Only a sample of the population is drawn as walkers; each drawn walker represents a real simulated state.

### 5.4 Neighbourhood maturation

Each block moves through five visible stages. This is the equivalent of housing evolution.

| Stage | Looks like | Needs |
|---|---|---|
| 1 Building site | Scaffolding, mud | Loan released, materials arriving |
| 2 Moved in | Bare gardens, moving vans | Over half the homes occupied |
| 3 Settled | Fences, bikes, washing lines | Groceries and upkeep reaching the homes; few regretful residents |
| 4 Sought-after | Planted gardens, a café opens | School or clinic within reach, green space, most windows lit |
| 5 Cherished | Street parties, mature trees, a plaque with the project's name | A landmark or cultural building nearby, low turnover, residents who are glad they bought |

- **Regret holds a block back.** Residents who bought in a rush and found a poor fit count against stages 3 to 5. This is how the paper's welfare result becomes visible.
- **Decay is slow and signalled.** A block drops a stage only after a clear warning and a delay, so stages do not flicker.
- **Affordable housing can reach stage 5.** Maturity depends on fit and services, not price.
- **Mature blocks run themselves.** From stage 4 a block needs no routine attention, so late-game play is about the company, not chores.

---

## 6. Launch day

This is the centre of the game and the part that comes from the research.

### 6.1 Before the launch: four dials

Dials are introduced one at a time over the first four launches.

| Dial | Options | Trade-off |
|---|---|---|
| **Price** | Five steps around an uncertain appraised value | Margin against demand |
| **Deposit** | 5, 10, 20 or 30 percent, shown also as money | A low deposit draws more applicants and more cancellations |
| **Release size** | How many of the project's homes go on sale this phase | Scarcity against financing progress |
| **Public board** | Hidden; number of applicants; percent reserved (stops at "sold out"); later, times oversubscribed | How much the crowd feeds on itself |

A **preview week** comes first: sales agents walk the town, and their reach sets how many households know about the launch.

### 6.2 The launch weekend

- Lasts about 90 seconds of real time and can be paused.
- Aware households walk to the gallery and decide to apply or wait. They can change their minds until closing.
- The model underneath has a calm state and a rush state. Between them is a tipping point.

**The crowd gauge.** A gauge beside the gallery counts applicants. Your sales manager marks the estimated tipping point on it as a band:

- If the count climbs past the band, the rush sustains itself.
- The band narrows as your market research improves, but luck never disappears.
- The band moves when you change the board, release more homes or lower the hassle of applying.
- When the dials make a rush impossible or certain, there is no band, and the sales manager says so: "No stampede in this market, boss" or "This one will run itself."

**Market pulse.** Four named states with matching crowd animation and sound: Quiet, Gathering, Accelerating, Rush. The player's private pulse stays visible even when the public board is hidden.

### 6.3 Launch cards

Before each launch the player picks three options from the capabilities the company has unlocked. Each can be used once in that launch.

| Card | Effect | Cost or risk |
|---|---|---|
| Release next phase | More homes on sale now | Less scarcity; can deflate a rush near the tipping point |
| Flip the board | Change what the public board shows | Can reverse momentum either way |
| Late opening | Extends the weekend | Helps only a launch that is already climbing |
| Shuttle and coffee | Lowers the hassle of applying; play early | Cash |
| Easy-exit guarantee | Smaller forfeit for new applicants | More applicants, more cancellations |
| Priority appointments | Invites households with a strong fit first | Smaller crowd, fewer cancellations |
| Planted queue | Fake queuers push the count up | Leaves evidence; fakes take no homes and do not count for the bank |

**Closing early** is always available. It locks in the result but breaks the advertised hours, which costs some reputation.

### 6.4 Four tactics that must all be viable

1. **Engineer a rush:** small release, visible board, push past the band.
2. **Rescue a slow launch:** lower hassle, flip the board, extend hours.
3. **Contain an overheating launch:** release more homes or hide the board, to end up with buyers who will stay.
4. **Accept a modest, reliable result:** high deposit, hidden board, priority appointments.

If the first is always the most profitable, the game's central tension is gone (section 15).

### 6.5 After closing

- **Ballot.** If applicants exceed homes, a ballot drum is drawn on the gallery stage. Losers either wait for your next phase or drift to rivals.
- **Viewing week.** Winners visit the show home and learn their true fit. Some complete; some cancel and forfeit the deposit. Cancelled homes can be offered to ballot losers or held for a later phase.
- **The bank.** The construction loan is released only if confirmed reservations across the *whole project* reach the contract threshold (60 percent in the opening scenario). A sold-out small phase does not meet it by itself.
- **The post-mortem.** One screen shows: households who wanted the home on its merits, households pulled in by the crowd, ballot results, cancellations with reasons, confirmed reservations and loan status. Without this screen twenty launches give experience but no mastery.

### 6.6 What the player gets better at

From launch 1 to launch 20 the player learns to estimate real demand, tell it from crowd pressure, see a tipping point coming, time one intervention, and predict who will still be there after viewing week. A beginner celebrates 200 applicants for 60 homes. An expert asks how many will complete.

---

## 7. From the model to the game

The player never sees this section's vocabulary.

### 7.1 Parameter mapping

| Model quantity (paper notation) | Game source |
|---|---|
| Value of an allocated home, *u* | Fit of the layout to the household's three needs, minus price, plus developer reputation |
| Deposit, *d* | Deposit dial; easy-exit card lowers it |
| Units per buyer, *k* | Release size divided by aware households |
| Visibility times sensitivity, *a = ωJ* | Board type and gallery prominence (ω); household type (J) |
| Displayed statistic, *s(m)* | Board: applicants (`apps`), percent reserved capped (`ratio_capped`), times oversubscribed (`ratio`); hidden sets ω to zero |
| Application cost, *c₀* | Walking distance to the gallery; shuttle and coffee card |
| Chance a buyer still wants the home after learning, *q*; cancellation chance, *π* | Spread of fit shocks; a show home and honest brochure narrow it |
| Share of cancelled homes re-offered, *χ* | Player's choice after viewing week |
| Number of buyers, *N* | Preview-week reach |
| Launch length, *T* | 90 seconds; late-opening card extends it |
| Unstable middle equilibrium | The band on the crowd gauge |

### 7.2 What the simulation already says

These come from `abm/fomo_abm/meanfield.py` on the paper's worked example. They show the shape of the behaviour; game values will be tuned.

**Board type changes the outcome at the same crowd sensitivity.** Share of aware buyers applying in each stable state:

| Crowd sensitivity | Applicants board | Percent-reserved board (capped) | Times-oversubscribed board |
|---|---|---|---|
| None (hidden board) | calm 7% | calm 7% | calm 7% |
| Low (0.8) | calm 8% | calm 9% or rush 75% | calm 9% or rush 87% |
| Medium (1.5) | calm 9% or rush 91% | calm 12% or rush 93% | calm 12% or rush 99% |
| High (2.5) | calm 12% or rush 99% | rush only, 99% | rush only, near 100% |

So the oversubscription board is the strongest and is unlocked last, and a capped board makes a rush easier to start but smaller at the top.

**A lower deposit attracts and then loses buyers.** With the same homes, cutting the deposit from 2.6 to 0.3 (model units) raises the value of holding a reservation from −0.11 to +0.62 and the cancellation rate from 16% to 50%.

**Small launches tip by luck; big ones do not.** Chance that a launch reaches the rush within the weekend:

| Aware buyers | Sensitivity 2.0 | 2.5 | 3.0 |
|---|---|---|---|
| 30 | 27% | 77% | 98% |
| 100 | 0.2% | 22% | 93% |
| 300 | 0% | 0.3% | 83% |
| 1,000 | 0% | 0% | 60% |

This gives the game a natural arc: early boutique launches are lively gambles, and late large launches must be engineered.

### 7.3 What goes beyond the paper

These are game extensions. The paper's results do not cover them, so each needs its own simulation before it is trusted.

- A fixed outside option ("other homes in town") in the first prototype, then real rival launches with choice among several projects.
- Reputation that carries from one launch to the next.
- Ballot losers as pent-up demand.
- Priority appointments (selecting buyers by fit).
- Investors, resale prices and the town-wide boom and bust (section 11).

---

## 8. Money and standing

One currency, two obligations, two ratings.

| Item | Earned by | Spent on or lost by |
|---|---|---|
| **Cash** | Completed sales, rent, forfeited deposits, service income | Land, construction, amenities, wages, marketing, interest |
| **Debt** | Construction loans, released at the presale threshold | Interest and repayment dates |
| **Deposits held** | Reservations | Not spendable until completion or cancellation; rules vary by episode regulation |
| **Reputation** | Homes delivered as promised, residents glad they bought | Scandals, poor quality, broken dates |
| **Neighbourhood quality** | Access, amenities, upkeep, fit | Neglect, regret, dark blocks |

- Reputation raises real willingness to buy and improves loan terms. It never generates crowd pressure. Hype and trust are separate quantities throughout.
- Neighbourhood quality is an outcome, not something to spend.

**Losing.** The company cannot meet a due payment and cannot raise emergency finance or sell enough assets before the deadline.

**Coming back.** Instead of "game over", the bank offers a restructuring: emergency funds in exchange for selling chosen properties, giving up development rights and accepting stricter loan terms. The player keeps the town but loses power. Recovery is meant to be a memorable chapter, not a restart.

---

## 9. Episode scoring

Each episode ends with four independent results, never combined into one score:

| Result | Measures | Distinction |
|---|---|---|
| Financial strength | Cash, debt, asset value | Market Master |
| Household welfare | How many buyers are better off for having bought | Trusted Builder |
| Reputation | Standing with buyers and lenders | Good Name |
| Neighbourhood quality | Maturation stages reached, lit windows | Community Architect |

The episode closes with short illustrated stories of three households the player met, showing what became of them. A player who got rich while families regret buying sees that directly.

---

## 10. Powers, crises, specialists, landmarks

### 10.1 Town patrons

Five institutions with interests that conflict. There are no favour meters to babysit; each patron reacts to what you actually do.

| Patron | Wants | When pleased | When crossed |
|---|---|---|---|
| The Mayor | Homes built, voters housed | Faster permits, first refusal on council land | Zoning delays |
| The Banker | Stable, confirmed sales | Lower threshold, cheaper credit | Loan recalled early |
| The Editor | A story | Free publicity before a launch | An exposé; planted queues are found sooner |
| The Inspector | Rules followed | Quick sign-off | Site stopped, rule changes |
| The Elder | Neighbours who stay | Word of mouth among residents | Organised objection to your next plot |

Pleasing one often displeases another: the Editor loves a frenzy that the Banker distrusts.

### 10.2 Crises

Crises arise from the state of the town where possible, not from a timer: a flood on low land, a scandal after repeated manipulation, a credit squeeze when lenders are overextended, a flipper swarm when resale prices run ahead, a rival's raid on a plot you need.

### 10.3 Specialists

A specialist joins the firm permanently when listed town conditions are met, and changes what the firm can do.

| Specialist | Joins when | Gives |
|---|---|---|
| Market researcher | Three launches with a post-mortem reviewed | Narrower band on the crowd gauge |
| Star architect | One block at stage 4 and two gardens | Villas, landmark designs |
| Community organiser | Two blocks at stage 3 with few regretful residents | Faster maturation, the Elder's support |
| Auditor | A year with no missed payment | Better loan terms, early warning of a squeeze |
| The fixer | One scandal survived | Planted queue leaves less evidence; the Inspector trusts you less |

The checklist is always visible, so drama turns into a building goal.

### 10.4 Landmarks

A landmark is a long, multi-stage civic project built with the council: market hall, station, riverside park, theatre. Each stage needs cash, materials and a patron's backing. On completion the town holds an opening day, visitors arrive, and demand in the surrounding districts changes for good. Landmarks are the slowest reward cycle and the precondition for stage 5 blocks.

---

## 11. Rivals, boom and bust

### 11.1 Rival developers

Three persistent firms run as simple state machines with fixed personalities:

| Rival | Style | Weakness |
|---|---|---|
| The speculator | Small releases, loud boards, high debt | Fragile in a squeeze |
| The premium builder | Villas, high deposits, slow | Few launches, loses on volume |
| The volume builder | Cheap terraces, thin amenities | Blocks stall at stage 2 |

- Each tracks cash, debt, reputation, a preferred household type and a project pipeline.
- They bid at auctions from expected profit and their cash position.
- Their launches are announced on billboards and in the paper. Households compare all open launches, so a rival's weekend can drain yours.
- Their scandals come from their real cancellations and missed dates. A struggling rival may sell good land cheaply.

Predictable personalities in unpredictable circumstances give better drama than clever, opaque opponents.

### 11.2 The boom and the ghost district

- **Build-up the player can see:** cranes everywhere, rising auction prices, crowded galleries, more resale signs, luxury blocks with dark windows.
- **Cause:** successful launches draw developers into land, land prices rise, rising prices draw investors, lenders loosen, and firms come to depend on the next sale.
- **The turn:** real demand saturates, affordability worsens, borrowing costs rise, investors expect weaker resale. Cancellations climb, loan thresholds are missed, distressed firms sell land, and falling prices weaken collateral.
- **No timer.** Episodes add pressures; the turn comes from the feedback loop, and its timing and depth vary between playthroughs.
- **Surviving and profiting:** hold cash, limit debt, build for households who will live there, stagger commitments. A careful player can buy distressed land, turn unsold homes into rentals and finish a rival's abandoned project.
- **Recklessness can win.** A speculator who exits in time should sometimes beat a careful builder. Timing the turn must be uncertain.

This loop is the largest extension beyond the paper and is prototyped separately (section 18).

---

## 12. Campaign

One home town, named by the player, for the entire campaign. Starting over each act would destroy the effect of the ghost district, which depends on remembering that place when it thrived.

Each act ends with a **satellite episode** on a fresh site with restricted resources, which then sends something home. Between episodes the player **drafts one of three company capabilities** (for example modular construction, patient finance, market research, community partnerships, flexible presales), so two playthroughs produce different firms.

| Act | Episodes | New systems | Satellite and what it sends home |
|---|---|---|---|
| **I Small Beginnings** | 1 The inheritance · 2 A rival on the next plot · 3 The corner shop | Layout, price and deposit, viewing week, maturation, first auction | 4 The seaside row — weekend buyers who later move to town |
| **II Growing Pains** | 5 The bank's terms · 6 The Editor calls · 7 Market hall | Release size, loan threshold, boards, patrons, first landmark, downsizers | 8 The quarry village — cheaper materials |
| **III The Boom** | 9 Towers · 10 Three launches, one weekend · 11 Dark windows | Investors, oversubscription board, three rivals, resale market | 12 The commuter new town — a station link and a bigger buyer pool |
| **IV The Turn** | 13 The squeeze · 14 Other people's ruins | Credit squeeze, restructuring, distressed land, rentals | — |
| **V Legacy** | 15 The town votes · 16 Opening day | Regulation chosen by town vote (deposit caps, board rules, cooling-off periods), final landmark, legacy scoring | — |

If production time runs short, episodes 3, 8, 10 and 14 are the first to merge or drop, leaving twelve.

### 12.1 Five moments the campaign must deliver

| # | Moment | Mechanic behind it |
|---|---|---|
| 1 | **The first frenzy.** A quiet showroom becomes a crowd. | Tipping |
| 2 | **The beautiful failure.** A launch that disappointed becomes the town's best-loved street. | Fit and maturation outlast hype |
| 3 | **The homecoming.** Back from a satellite, the home town has matured and new options have opened. | Persistence and satellites |
| 4 | **The ghost district.** A sold-out luxury quarter stands dark, then the market turns. | Investors and the boom loop |
| 5 | **Opening day.** The final landmark opens, surrounded by everything the player built. | Landmarks and the persistent town |

---

## 13. The first thirty minutes

No manual and no text walls. The opening launch is set in a deliberately favourable market.

| Minutes | Beat | What the player learns |
|---|---|---|
| 0–2 | **Welcome home.** You inherit a tiny firm and one plot. Goals: build six homes, sell four, welcome three families. | Goals are short and visible |
| 2–4 | **Make something.** Place six cottages, a path and a shared garden. Passers-by stop to look; clicking them reveals what they want. | Layout; households explain themselves |
| 4–5 | **First wow.** Open the presale with only price and deposit to set. A handful of applicants becomes a crowd and the sold-out banner drops. | Launches can tip |
| 5–8 | **First surprise.** After the ballot, one winner visits, finds the cottage too small, cancels and forfeits. | Sold out is not secured |
| 8–12 | **First reward.** A compressed build. Vans arrive, gardens fill, windows light at dusk. | The living-place payoff |
| 12–17 | **First spatial problem.** Residents complain about the walk to the shop. Build one or cut a path; the row matures a stage. | Walkers, paths, maturation |
| 17–24 | **First competition.** A rival takes the next plot and announces a launch. Release size and the board unlock. Success is no longer guaranteed. | Real choice between trust and hype |
| 24–30 | **Chapter end.** Results on four measures, three household stories, and an invitation to a seaside site shown as a landscape. | Why to play the next episode |

---

## 14. Keeping players past hour 5 and hour 15

- **Hour 5: specialisation.** The capability draft and specialists let the firm become something distinct: affordable-housing specialist, luxury architect, rental owner, aggressive preseller. New systems must create new strategies, not larger versions of the old one.
- **Hour 15: structural change.** Demographic shifts, a transport link, the credit squeeze and regulation votes turn old projects into assets or liabilities. The player adapts the town they built instead of repeating its construction.
- **Less upkeep over time.** Mature blocks manage themselves; routine operations can be delegated.
- **Freedom between obligations.** Episode goals say what, never how.

### 14.1 Other modes

- **Sandbox:** any town, any rules, no goals.
- **Launch challenges:** single seeded launches with a target, for players who want only the set piece. There is no daily schedule and nothing expires.
- **Difficulty:** three levels that change rival aggression, loan terms and how wide the band on the crowd gauge is.
- **Accessibility:** pause at any time including launches, adjustable speed, colour-safe overlays, full subtitles, rebindable keys, save anywhere.

---

## 15. Balance: strategies that could break the game

The rule is that every strategy must have conditions where it works. No arbitrary bans.

| Exploit | Why it tempts | What limits it |
|---|---|---|
| Always release tiny phases | Fake scarcity sells out every time | Loan threshold is on the whole project; each launch has a fixed cost; repeated ballot losers tire and leave |
| Always the lowest deposit | Most applicants, biggest crowd | More cancellations; the bank counts confirmed reservations only; homes are tied up with buyers who leave |
| Always plant queuers | Reliable push past the tipping point | Evidence accumulates across uses; exposure damages loan terms and buyer trust, not just a fine |
| Never build amenities | Hype sells the homes anyway | Blocks stall, future demand and resale fall, upkeep contracts bind; sites near existing public services can still skip them |
| Hoard cash and wait for the crash | Buy distressed land cheaply | Timing and depth of the turn are not fixed; idle cash misses the expansion |

---

## 16. Tone, look and sound

- **Tone:** a morally open tycoon with light satire and real consequences. Exploiting a rush sometimes works. Honesty is viable, never automatically best. Pure satire would cut the player off from the residents; a neutral simulation would trivialise them.
- **Writing:** brochure language is the running joke ("an exciting lifestyle opportunity moments from the bypass"). Household lines are short, human and specific.
- **Art:** warm, hand-painted isometric tiles with exaggerated readable silhouettes; an invented present-day small town. Day and night matter because of the windows.
- **Sound:** the crowd is the instrument on launch day. The four pulse states have distinct layers, so the player hears a launch tip before they see it.
- **Interface:** overlays for convenience, comfort, lit windows and reputation; the household-stage row always visible during a project; one-screen post-mortems.

---

## 17. Ethics and business model

A game about fear of missing out must not use it on its players.

- A complete premium game. No consumables, paid advantages, loot boxes, premium currency or paid speed-ups. Expansions only if they add substantial content.
- No daily rewards, login streaks, expiring items, artificial waiting or return notifications.
- Save anywhere, pause anywhere, clear stopping points between episodes.
- Players stay because the next episode is interesting.

**Optional research mode (later, separate decision).** With explicit opt-in consent kept separate from access to the game, anonymised launch decisions could inform the research. A "buyer's seat" mini-mode, where the player is a household deciding to apply or wait, would speak most directly to the paper's hypotheses. This needs ethics review before any data is collected and is not part of the core plan.

---

## 18. Production plan

All figures are planning estimates.

### 18.1 Team and technology

- **Team of five:** designer and simulation programmer; gameplay programmer; interface and tools programmer; environment artist; character artist and animator. Contractors for audio, localisation and testing.
- **Engine:** Godot 4 with a 2D isometric tile renderer.
- **Architecture:** the simulation is separate from rendering and deterministic for a given seed. Households are simulated in aggregate with a sampled set of visible walkers. Each launch runs the birth–death chain already implemented in `abm/fomo_abm/meanfield.py`, which is cheap enough for real time. Off-screen districts are simulated coarsely.

### 18.2 Milestones

| Milestone | Duration | Contents | Exit criterion |
|---|---|---|---|
| **0 Launch prototype** | 2 weeks | Section 19 | Players ask for a fourth launch |
| **A Vertical slice** | 4 months | One polished district: layout, launch, viewing, build, occupancy, maturation, one rival | A compelling 45-minute episode showing the whole loop |
| **B Systems alpha** | 6 months | Persistent town, three rivals, finance, patrons, drafting, satellites, boom and bust | A 5-hour campaign with several viable strategies and a stable economy |
| **C Content and release** | 8–12 months | All episodes, landmarks, art, sound, accessibility, balance | The full campaign is enjoyable without developer help |

Estimated total: 18–22 months after the prototype, for an experienced full-time team.

**Side prototype during A:** the boom-and-bust loop as a headless simulation, to check that it produces a turn without a timer and does not always produce one.

### 18.3 What to cut first

Elaborate voice acting, specialist cut-scenes, patron politics beyond the five reactions, detailed traffic, extra satellite environments, surplus episodes. Never cut simulation readability, the persistent town or the launch set piece.

### 18.4 Playtest gates

Proposed internal gates, measured on voluntary play, not industry benchmarks.

| Milestone | Pass when |
|---|---|
| 0 | 80% of testers start a fourth launch unprompted; 75% can state the main cause of their last result; repeat players' results improve |
| A | 80% finish the opening unaided; 70% start another episode; 75% can explain how layout affected residents |
| B | 60% continue past five hours; no single launch set-up wins across most market conditions |
| C | 65% reach the midpoint and 40% finish in an unrestricted multi-week test; leavers report being satisfied, not confused or bored |

---

## 19. Prototype 0: the launch game alone

The city-building half is a proven source of fun. The launch mechanic is not. It is tested alone first, with no map.

- **Form:** a small web or desktop app driven by the existing Python model. Placeholder art: a gallery, a crowd of dots, a gauge.
- **Session:** three consecutive launches, 10–15 minutes in total.
- **Persistent between launches:** cash, reputation, and ballot losers as pent-up demand.
- **Each launch:**
  1. A one-line brief: project size, market size (30, 100 or 300 aware buyers), buyer mix, loan threshold.
  2. Set price (five steps), deposit (four steps), release size, board (hidden, applicants, percent reserved).
  3. Pick three of five cards: release next phase, flip the board, late opening, shuttle and coffee, planted queue.
  4. Play the 90-second weekend with the crowd gauge, band and pulse.
  5. Ballot, viewing week, loan decision.
  6. Post-mortem screen.
- **Outside option:** a fixed "other homes in town" value, so waiting has an alternative and price has discipline.
- **Logged:** every dial, card timing, outcome and whether the tester starts another launch.
- **Questions it answers:** Is 90 seconds with three cards a game or a slot machine? Do players read the band? Do the four tactics of section 6.4 all get used? Does anyone choose the modest reliable launch?
- **If it fails:** rework the launch before building anything else.

---

## 20. Decisions and disagreements

| Topic | First position | Outcome |
|---|---|---|
| Momentum signal | ChatGPT: cut the hype meter | Kept as the market pulse and crowd gauge; it conceded tipping would otherwise feel random |
| First prototype | ChatGPT: whole loop in two weeks | Launch only, no map; it agreed the launch is the untested part |
| Affluent residents as investors | Mine | Dropped: it tied wealth to function artificially. Capital comes from the bank and partners |
| When buyers learn their fit | Mine: at handover | Moved to a viewing week right after allocation, which matches the paper |
| Deposits fund construction | Mine | Replaced by deposits held, equity and a loan released at a presale threshold |
| Tipping point as a chalk line for the queue | Mine | Became an applicant count on a gauge that can vanish, since the threshold is a share of buyers and moves with the dials |
| Patrons | Mine: five favour meters | Five institutions with conflicting interests and no meters |
| "Close early" as a card | Mine | Made a standing action with a reputation cost |
| One town or one per act | Open | One town throughout; satellites provide variety |
| Gossip walkers | Mine | Kept, but they show pressure only and never carry information about quality, to stay true to the paper |

## 21. Open questions and risks

1. **Is the launch fun to play repeatedly?** Unknown until prototype 0.
2. **Do the paper's results survive several competing launches?** Unproven; needs simulation.
3. **Can the boom and bust emerge without a script and without being inevitable?** Unknown; side prototype.
4. **Will players read the band correctly, or feel cheated by luck in small markets?** Prototype 0.
5. **Is the persistent town affordable to simulate and to balance over 20 hours?** Systems alpha.
6. **Does the moral openness land, or do players feel pushed toward one path?** Vertical slice.
7. **Title and theme checks:** name availability, and a wider search for existing games with similar launch mechanics, have not been done.

## 22. Sources

- [Zeus: Master of Olympus (Wikipedia)](https://en.wikipedia.org/wiki/Zeus:_Master_of_Olympus)
- [Impressions Games city builders, ranked (Cities of the Aegean blog; a competing game's site, so opinion)](https://www.citiesoftheaegean.com/blog/impressions-games-city-builders/)
- [Games like Zeus: Master of Olympus (same site)](https://www.citiesoftheaegean.com/blog/games-like-zeus-master-of-olympus/)
- [Zeus: Master of Olympus (Giant Bomb)](https://www.giantbomb.com/games/3030-3769/)
- [Zeus: Master of Olympus (MobyGames)](https://www.mobygames.com/game/2640)
- [A look at the city builder genre (Game Developer)](https://www.gamedeveloper.com/design/a-look-at-the-city-builder-genre)
- [What should we do with mediocre gameplay depth in management games? (Game Developer)](https://www.gamedeveloper.com/design/what-should-we-do-with-mediocre-gameplay-depth-in-management-games-)
- [What makes a great tycoon game? A design analysis](https://polylusion-games-site.pages.dev/blog/what-makes-great-tycoon-game)
- [The First Hour Experience (Microsoft Research, CHI PLAY 2014)](https://www.microsoft.com/en-us/research/?p=167075)
- Internal: `paper/main.tex`, `abm/fomo_abm/meanfield.py`, `research_notes/FOMO housing ABM feasibility/game_design_and_venues.md`
