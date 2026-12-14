# Sold Out — Game Design Document

**Working title:** Sold Out (availability and trademarks not checked)
**Version:** 0.3, 12 December 2026. Earlier versions are kept as `game_design_v1.md` and `game_design_v2.md`.
**Status:** design on paper. Nothing here has been playtested. Every duration, threshold, team size and percentage is an estimate to be tuned.

**What changed in 0.3.** The gaps left by version 0.2 are filled: what happens to every household from first visit to moving out (section 8.7), sales after launch weekend (section 6.7), units and the game clock (section 8.8), formulas for every rule added beyond the paper (section 8.9), residents after move-in (section 7.5), opening numbers (section 13.1) and the ending (section 14.2). A simulation of the whole project cycle was checked against the paper's formulas and corrected two claims of version 0.2 (section 8.11).

**What changed in 0.2.** The game is now one continuous flow per project in four phases, proposed by the project owner: acquire land, prepare and attract visitors, launch and deliver, complete and operate. Visitors with wishes replace the abstract "aware buyers" of version 0.1. The neighbourhood levels up by itself in response to what the player builds. Every game lever is now tied to one named quantity of the economic model, or declared an extension (section 8).

**How this was made.** Three inputs: the launch-day model in `paper/main.tex` and `abm/fomo_abm/`; a study of why *Zeus: Master of Olympus* (Impressions Games, 2000) holds players; and eleven critique rounds with ChatGPT as co-designer, economist referee and red team. Section 22 records what was decided and where the first proposals were changed.

**How to read it.** Sections 1–3 give the whole game. Sections 4–7 are the four phases. Section 8 is the link to the economic model. Sections 9–13 are the town, its powers, rivals and money. Sections 14–16 are the campaign and first-time experience. Sections 17–21 cover balance, presentation, ethics, production and risks.

---

## 1. Vision

> Turn empty land into places people dream of living, turn that desire into a thriving property business, and watch an entire town grow around the consequences of your decisions.

You are a property developer in a town you do not control. You win a plot, make it a place people come to look at, sell the homes before they are finished, deliver what you promised, and then live beside the people who believed you.

### 1.1 Design pillars

| # | Pillar | What it rules in | What it rules out |
|---|---|---|---|
| 1 | **People arrive because of what you build.** | Visitors appear on the map within seconds of a good decision. | Demand as a hidden number. |
| 2 | **Three ways to sell.** | Value, mystery and buzz can each fill a launch, with different consequences. | One best strategy. |
| 3 | **Four achievements, never merged.** | Attracting visitors, selling homes, completing purchases, and making a neighbourhood are separate. | A single "popularity" score. |
| 4 | **Launch weekend is the event.** | A short staged event inside the continuous world, prepared for and acted in. | A sale resolved in a menu, or a launch that feels like routine. |
| 5 | **The town answers back.** | One persistent town that levels up around the player's projects. | Starting over each mission; a town that only the player changes. |
| 6 | **Every number has a face.** | Clickable people who explain themselves in a sentence. | Unexplained percentages, symbols or equations. |

### 1.2 Audience, platform, format

- **Audience:** players of city-builders and management games.
- **Platform:** PC, mouse and keyboard.
- **Format:** single-player premium game; a campaign of about 16 episodes (12 at minimum), an estimated 20–25 hours; sandbox and challenge modes.
- **Rivals are computer-controlled.**

---

## 2. What makes Zeus engaging, and what we take from it

We take lessons about structure and psychology only. Nothing of its names, myths, characters, art, levels or look is used.

**Evidence note.** Public sources confirmed the episodic adventures on one parent city with colonies, the walker-driven economy, simplified needs, gods and heroes appearing in the city, the weak military layer and the friendly reputation. The details of immigration, hero requirements, sanctuaries, advisers and overlays come from my own knowledge of the game and were not confirmed from a source.

| Zeus hook | Why it works | Our translation |
|---|---|---|
| Immigrants arrive the moment housing and appeal allow | Building is rewarded with people within seconds | **Visitors** arrive when the site becomes worth seeing (section 5) |
| Housing visibly upgrades when goods and culture arrive | Instant, readable reward for a correct layout | Blocks mature through five visible stages (section 9.3) |
| Every building shows its state at a glance | No hunting through menus for what is wrong | State signals for each project phase (section 7.5) |
| The city is a machine of roads and walkers | Problems have a location | Service walkers and visitor routes on paths you lay out |
| Clicking a walker gives a funny line that is also a diagnosis | Humour and information in one gesture | Every visitor, buyer and resident explains itself in one sentence |
| Few, shallow needs | The first hour works without a manual | Three needs: affordability, convenience, comfort |
| Advisers and overlays explain everything | The player always knows why | Four advisers and a small set of overlays (section 18) |
| Heroes arrive when a checklist of city conditions is met | Drama becomes a building goal | Visitor wishes (section 5.3) and specialists (section 11.3) |
| Sanctuaries: long projects ending with a god in your streets | A slow reward overlapping the fast ones | Landmarks (section 11.4) |
| Gods and monsters interrupt | Surprise; a reason to keep reserves | Town patrons and crises (section 11) |
| One parent city through an adventure; colonies feed it | Effort is never thrown away; fresh starts add variety | One home town for the whole campaign; satellite sites (section 14) |
| A short visible goal list per episode | Always know what "done" means | Three to five goals per episode |
| Light comic tone | Failure is funny, not punishing | Warm satire of property marketing |

**The deepest lesson is nested reward cycles.** Something is always about to finish.

| Every… | The player sees |
|---|---|
| 10 seconds | A visitor stops and smiles, a brochure is picked up, a delivery lands, a window lights |
| 1 minute | A wish is met, a show home opens, a launch changes momentum, a block matures a stage |
| 5 minutes | A launch resolves, the loan is released, an auction ends, a shop opens next door |
| 20 minutes | One project goes from bare plot to lived-in street |
| 1 hour | An episode ends, a specialist joins, a satellite opens |
| 5 hours | The town and the company change character |

---

## 3. The game on one page

Each project runs through four phases. Once the player has several projects, they overlap.

```
 1 ACQUIRE ──► 2 PREPARE ───────────► 3 SELL AND DELIVER ─────────► 4 COMPLETE AND OPERATE
 land auction   site, show home,       launch weekend, then build;    handover; buyers complete
                amenities, marketing;  buyers learn their fit and     or cancel; residents move in;
                visitors come and      waver; leftover homes sell;    the block matures; the town
                register interest      promises fall due              reacts
      ▲                                                                        │
      └──────── cash, reputation, a changed town and dearer land ◄─────────────┘
```

**What the player asks in each phase**

| Phase | The question | Mood |
|---|---|---|
| 1 Acquire | Which plot, and how much is it worth to me? | Calculating |
| 2 Prepare | What should I build, for whom, and when do I launch? | Creative, optimistic |
| 3 Sell and deliver | Can I deliver what I sold without wrecking my margin? | Tense, consequential |
| 4 Complete and operate | Did they stay, and what has this done to the town? | Rewarding, reflective |

**Three ways to sell a launch**

| Strategy | How | Consequence |
|---|---|---|
| **Value** | Build homes and surroundings that really suit the buyers | Fewer cancellations, mature blocks, slow money |
| **Mystery** | Launch early, show little; the right to cancel makes the unknown attractive | Big launch, then cancellations when buyers find out |
| **Buzz** | Small release, loud board, live counters | Rush or flop; a sell-out that can end with cancellations and dark homes |

The game is interesting when all three can succeed and leave different towns behind. Section 8.11 shows what the model says about each.

---

## 4. Phase 1 — Acquire

- Plots come up at **auction** or by negotiation with the council or a distressed rival.
- Each plot shows what is visible about it: road and path connections, nearby schools, shops and transit, zoning (maximum height and density), and flood or noise drawbacks.
- **Land value reflects expected neighbourhood benefits.** A plot beside a street the player improved costs more, and rivals bid for it too. Improving your neighbourhood makes your next plot dearer and helps competitors who contributed nothing.
- Signals on the map: boundary stakes on available land, an auction board with the date, rival flags showing interest.

---

## 5. Phase 2 — Prepare

The longest creative phase. Everything here is paid from the firm's own cash; the bank's loan comes only after launch.

### 5.1 What the player does

1. **Prepare the site:** clear, fence, connect paths to the public street.
2. **Plan the homes:** choose home types and how many (section 9.1). The plan can be shown to visitors as a model before anything is built.
3. **Build what visitors can see:** a sales gallery, optionally a show home, gardens, a playground, a shop, a sponsored bus stop.
4. **Hire staff** (section 5.5) and **run marketing** (section 5.4).
5. **Set the terms:** price, deposit, how many homes to release, what the public board shows.
6. **Press Launch** when ready.

Building the homes themselves before launch is allowed but risky: it uses the firm's own cash with no loan and no reservations.

### 5.2 Visitors

Visitors are this game's immigrants. They are the potential buyers, and they are on the map.

| Moment | What it looks like |
|---|---|
| **Arrival** | They walk in along public roads, from bus stops and through path connections. More marketing means a thicker stream. |
| **Looking round** | They follow a readable route: plan model, show home, amenities, gallery. They stop, point and talk. |
| **A wish** | An icon over a head: tree, school, bus, bigger home. Clicking gives a line: "Lovely. Where would the children play?" |
| **A wish met** | A brief happy reaction as they pass the new thing. |
| **Registering interest** | They leave the gallery carrying a cream brochure; a teal tick flashes. They join the **interest register**. |
| **Interest expiring** | The brochure icon fades; some say "We've found somewhere else." The register count falls. There are no individual countdown timers. |

Registered interest is not an application. The register is the pool that turns up on launch weekend.

Each visitor has a **profile**:

- **Visible:** household type, budget band, and up to two wishes.
- **Hidden until researched:** how strongly a crowd moves them, and how much they still have to find out about whether the home suits them.

| Type | Arrives | Wants most | Crowd sensitivity |
|---|---|---|---|
| First-time buyers | Act I | Affordability | High |
| Growing families | Act I | Convenience | Medium |
| Local workers | Act I | Affordability, short commute | Low |
| Downsizers | Act II | Comfort | Low |
| Investors | Act III | Resale prospects | High; they do not move in |

### 5.3 Wishes: the guidance system

Wishes tell the player what the market wants. They are opportunities, not orders.

- **Three aggregated wishes** are on screen at once, each with the number of interested households behind it and an estimated cost: "A larger park — 24 families", "Better transport — 18 professionals", "Larger homes — 12 affluent households". More detail sits in an optional market research panel.
- **Wishes conflict.** Different groups want different things and the budget never covers all of them, so the player is choosing whom to serve.
- **Diminishing returns.** A park raised from level 1 to 2 wins many households; from 2 to 3, few.
- **No guarantee.** A met wish raises how much that group values the project. Whether they register and later apply is their decision.
- **A wish is not a promise.** Ignoring a wish costs nothing but that group's interest. Anything advertised at launch becomes a promise (section 6.4).

### 5.4 Marketing

Two kinds, which do different things (section 8):

| Kind | Examples | Effect |
|---|---|---|
| **Awareness** | Posters, leaflets, newspaper adverts, sales agents walking the town | More visitors |
| **Live display** | Counter screens and banners at busy spots that repeat the public board | Stronger crowd pressure on launch weekend, for households who pass them |

### 5.5 Staff

Each role has one direct effect.

| Role | Effect |
|---|---|
| Sales agents | More visitors reached |
| Gallery advisers | Less hassle in applying |
| Buyer-care desk | Less burden in holding a reservation until completion |
| Site manager | Fewer construction delays |
| Market researcher | Better forecasts for the player; reveals hidden visitor traits. Changes no one's behaviour. |

### 5.6 When to launch

Launch timing is the one decision that moves several things at once, and it is meant to be hard.

| Launch early | Launch late |
|---|---|
| Cash and the bank loan arrive sooner | The firm's own cash is tied up longer |
| Buyers know less, so more apply and more cancel later | Buyers know more, so fewer apply and fewer cancel |
| Buyers face a longer wait, which puts some off | Short wait |
| Fewer visitors registered yet | More registered, but interest expires and rivals launch first |

Waiting is never free: interest decays, finance costs run, rival launches drain the same households, and market conditions move.

---

## 6. Phase 3 — Sell and deliver

### 6.1 Launch weekend

Launch weekend is a staged event inside the continuous world, not a separate screen.

- The camera moves to the gallery, other projects slow down, and the music and crowd sound change.
- It lasts about 90 seconds of real time and can be paused.
- Registered households walk in and decide to apply or wait. They can change their minds until closing.
- **Priority registration** (if the player offered it) means the weekend opens with some applications already in.

**The crowd gauge.** A gauge beside the gallery counts applicants. The sales manager marks the estimated tipping point on it as a band.

- If the count climbs past the band, the rush sustains itself.
- The band narrows with better market research; luck never disappears.
- The band moves when the player changes the board, releases more homes or eases applying.
- When a rush is impossible or certain there is no band, and the sales manager says so.

**Market pulse.** Four named states with matching animation and sound: Quiet, Gathering, Accelerating, Rush.

**Forecast before launch.** The project panel shows two ranges, never a single number: expected applications and expected completed purchases.

### 6.2 Launch cards

Before each launch the player picks three options from the capabilities the firm has unlocked. Each can be used once.

| Card | Effect | Cost or risk |
|---|---|---|
| Release next phase | More homes on sale now | Less scarcity; can deflate a rush |
| Flip the board | Change what the public board shows | Can reverse momentum either way |
| Late opening | Extends the weekend | Gives a climbing launch time to tip; does nothing for a flat one |
| Shuttle and coffee | Eases applying; play early | Cash |
| Easy-exit guarantee | Smaller forfeit on cancelling | More applicants, more cancellations |
| Planted queue | Fake queuers inflate the count | Leaves evidence; fakes take no homes and do not count for the bank |

**Closing early** is always available; it breaks the advertised hours and costs some reputation.

### 6.3 After the weekend

- **Ballot.** If applicants exceed homes, a ballot drum is drawn on the gallery stage. Losers join a waiting list or drift to rivals.
- **The bank.** The construction loan is released when reservations across the whole project reach the contract threshold (60 percent in the opening scenario). Reservations with a deposit below the bank's minimum count for less. A sold-out small phase does not meet the threshold alone.
- **Building starts.** Crews, materials and scaffolding arrive.
- **Leftover homes** stay on sale at the post-launch price (section 6.7).

### 6.4 The Commitment Board

After launch the wish panel is replaced by the Commitment Board. It lists:

- **Promises:** everything advertised at launch that is not yet built, with its due date.
- **Deadlines:** construction milestones and the completion date.
- **Reservations:** each buyer shown as teal (secure), amber (wavering) or red (cancelled).

### 6.5 Buyers learn and waver

During this phase each reservation holder visits the show home or the rising building and **learns how well the home really suits them**. The surprise can be pleasant or unpleasant.

- Each household's fit is fixed when it first registers; only the date it finds out is random. That date does not depend on whether the news is good or bad.
- A show home brings discovery dates forward. It does not shrink the surprise a second time.

- A buyer who finds the home worse than expected by more than the deposit turns **amber**: they will cancel at completion unless something changes.
- Clicking an amber buyer gives the reason: "The second bedroom is a cupboard."
- **Over-delivering holds waverers.** Finishing promised amenities early, or adding one that was not promised, raises what everyone gets and can turn amber back to teal.
- **Under-delivering loses many at once.** A missing park or a late handover lowers what everyone gets, so cancellations come in a wave.
- Amber is a display state. The decision itself is taken once, at completion, as in the paper.

### 6.6 What the player does, minute to minute

Three decisions carry this phase. Routine work (crews, materials) can be delegated.

| Decision | The trade-off |
|---|---|
| **Deliver more or protect the margin** | An extra amenity can hold amber buyers and lift the neighbourhood, and uses cash wanted for the next auction. The panel shows reservations at risk, never a guaranteed result. |
| **Sell now or hold** | Keep the announced price, cut it, re-offer cancelled homes where the contract allows, or carry finished stock. Each choice moves cash, carrying costs and the records buyers judge the next launch by. |
| **Finish faster or expand** | Crews and cash go to this project's completion and promises, or to preparing the next one. Delay raises the burden buyers expect at the next launch. |

### 6.7 Sales after launch weekend

Reservations at the launch price and deposit happen only during launch weekend. Afterwards homes sell in three ways.

| When | Who buys | What they buy | Price |
|---|---|---|---|
| During construction | Households who waited, or lost the ballot, and have since found that the home suits them | Leftover homes | Post-launch price |
| At completion | The waiting list, in order | Cancelled homes, if the player re-offers them | Post-launch price |
| After completion | Households newly arriving in town, who can walk round the finished home | Finished stock | Asking price; no deposit, nothing left to find out |

- **The waiting list.** A household that wants a home when none is in stock joins a visible list at the gallery, in the order it found out. Stock that appears later goes down the list. This is what keeps the totals equal to the paper's (section 8.11).
- **Two contracts for cancelled homes**, chosen before launch and shown on the board:
  - *Flexible release.* The firm may re-offer cancelled homes. Buyers judge how likely that is from what the firm did before.
  - *Guaranteed scarcity.* Cancelled homes stay off the market until a stated date after completion. Buyers believe it fully; breaking it means compensating every reservation holder.
- **Post-launch price.** The player announced a price rise at launch. Holding it rewards early buyers; cutting it angers them and weakens the next announcement.
- **Finished stock costs money**: interest and upkeep every month it stands unsold. It sells only as fast as new households arrive, can afford it and find it suits them.

---

## 7. Phase 4 — Complete and operate

### 7.1 Completion day

- Scaffolding comes down. Each buyer makes the final choice: **complete** and pay the balance, or **cancel** and forfeit the deposit.
- Moving vans arrive; keys are handed over.
- Re-offered cancelled homes go down the waiting list. The rest become finished stock.
- At dusk, windows light one by one. Unsold homes and homes bought by investors stay dark.

### 7.2 The project tally

One screen, four separate results:

| Result | Shows |
|---|---|
| **Money** | Sales, forfeited deposits, costs, loan repaid, profit |
| **Buyers** | How many are better off for having bought; how many completed only because the deposit was already paid; how many lost a deposit |
| **Reputation** | Delivery, punctuality, pricing and re-offer records, and board trust, each moved by this project |
| **Neighbourhood** | Stage reached, lit windows, what opened nearby |

It also shows, for the launch: how many applicants would have applied with the board hidden and how many the board added, ballot results, and cancellations with reasons. Without this, experience does not become mastery. These are three separate counts (section 8.7); a household the board added is not a household that regrets.

### 7.3 Operating

- The block matures or decays (section 9.3).
- Finished stock can be sold, rented or held (section 6.7).
- From stage 4 a block runs itself.

### 7.4 Residents after move-in

Kept simple on purpose. All of it is beyond the paper.

- **Purchase regret and living there are separate.** Purchase regret is fixed at completion and fades over the years. Satisfaction with living there follows the neighbourhood: quality, upkeep, what has opened or closed nearby.
- **Once a year each household reviews.** It moves out if a life event occurs (a small yearly chance) or if satisfaction is low. Its home goes on a resale board.
- **Resale homes are finished homes** that buyers can walk round. They compete with the player's finished stock and give buyers at nearby launches somewhere else to turn. No direct penalty on tipping is applied; the competing homes do the work.
- **Investors** compare expected price growth, rent and carrying cost. They rent the home out where there are tenants, keep it dark where there are not, and sell when expected growth falls. Many deciding on the same expectation is what produces a wave of sales.
- Residents who move out re-enter the town's pool of households looking for a home.

Deferred until after the vertical slice: negotiation over resale prices, and managing individual investors.

### 7.5 State signals by phase

The map shows normal activity through animation. Icons mark exceptions only. Overlays diagnose patterns. Advisers explain causes.

| Phase | At a glance |
|---|---|
| 1 Acquire | Boundary stakes; auction board; rival flags; path and road connections |
| 2 Prepare | Surveyors and fencing; an empty gallery (weak attraction) or crowded paths (strong); wish icons; brochure carriers; a finished show home; the Launch button lit |
| 3 Sell and deliver | Queue, crowd gauge and public board; teal, amber and red buyer markers; the bank's seal on the hoarding; scaffolding, idle machines, missing-material icons, unbuilt-promise markers |
| 4 Complete and operate | Moving vans; "for sale" boards on leftover homes; lit and dark windows; gardens, bikes and street life, or neglected grounds; "Coming soon" signs on neighbouring plots |

---

## 8. The link to the economic model

This section is for the team. The player never sees its vocabulary.

### 8.1 The rule

**Every lever moves one named model quantity directly, or is declared an extension.** Indirect effects that the model produces by itself are welcome. Launch timing is the single documented exception: it is a scheduling action that changes several quantities.

The model in brief: each household compares applying now with waiting. Applying is worth more when the home is valuable, the deposit is small, applying is easy, leftover homes will be scarce or dearer, and the displayed demand is high and visible. A household that reserves then learns its personal fit and completes or cancels.

### 8.2 The mapping

| Game element | Phase | Model quantity | Effect |
|---|---|---|---|
| Awareness marketing, sales agents, footfall past the site | 2 | Number of buyers in the market, *N* | Larger pool; less luck in tipping |
| Home type and size, layout, amenities already built, neighbourhood stage, location | 2 | Common value for each buyer type, *V* | Higher value of buying |
| Amenities promised but not built | 2 | *V*, weighted by the developer's delivery record | Promises count only as far as they are believed |
| Price | 2 | *p* | Lower value of buying |
| Show home, open days, construction progress at launch | 2 | Spread of the private fit shock, *ε* | Less left to find out |
| Deposit; easy-exit guarantee; regulation caps | 2, 3 | Amount forfeited on cancelling, *d* | Lower forfeit: more applicants, more cancellations |
| Wait from launch to completion; punctuality record; buyer-care desk | 2 | Expected commitment cost, *c* | Burden of holding a reservation |
| Gallery location and capacity; gallery advisers; online desk; shuttle | 2, 3 | Application cost, *c₀* | Hassle of applying |
| Announced post-launch price rise, weighted by the pricing record | 2 | Expected spot premium, *g* | Waiting looks worse |
| Homes released | 2, 3 | With *N*, supply per buyer, *k* | Scarcity |
| Contract for cancelled homes (flexible release or guaranteed scarcity), with the re-offer record | 2 | Expected re-offer rate, *χ* | Expected re-offering makes waiting safer |
| Board on or off; live displays around town; press that repeats the number; board trust | 2, 3 | Visibility, *ω* | Strength of crowd pressure |
| Board type | 2, 3 | Displayed statistic, *s* | Which number pulls |
| Buyer type | — | Sensitivity, *J* | No lever. The player chooses whom to attract, never how susceptible they are |
| Planted queue | 3 | Inflation of the counter, *ξ* | Already in the paper |
| Priority registration | 2 | Starting share of applicants | The weekend opens part-way up the gauge |
| Opening hours; late-opening card | 3 | Launch length, *T* | Time to tip |
| — | — | Choice precision, *β* | Held fixed. A more mixed pool behaves like lower precision without a lever |

### 8.3 Extensions beyond the paper

Each needs its own simulation before it is trusted. The paper's model stays as the reference implementation that the game simulation is checked against, with a developer dashboard recording which quantity each action changed.

| Extension | Why it is outside the paper |
|---|---|
| Visitors deciding whether to register (an endogenous pool) | The paper takes the buyer population as given |
| Several buyer types with different values and sensitivities | The paper's results are for one type |
| A delivery gap that raises or lowers everyone's realised value | The paper has only independent private shocks |
| Records carried between launches: delivery, punctuality, pricing, re-offer, and board trust | The paper is one launch |
| A finite town pool of households, with memory of past dealings | The paper has one anonymous population |
| Finished stock sold after completion; resale by residents; rentals | The paper ends at completion |
| A fixed outside option, later real rival launches | The paper has one seller |
| Post-launch prices that can fall | The paper's spot premium is not negative |
| The site manager and real delays; staged payments; mortgages; rentals | Operations, not in the paper |
| Queues that raise the hassle of applying | Left out on purpose: it would damp the rush and could remove tipping |
| The town-wide boom and bust | Section 12.2 |

### 8.4 What the model says about the levers

From `abm/fomo_abm/meanfield.py`, at one baseline with normally distributed fit shocks. In the baseline the public board is on, 91% of the pool applies for homes that cover 60% of it, and 34% of those allocated later cancel. Each row changes one thing. These show direction at one setting; they are not universal and game values will be tuned.

| Change | Share applying | Cancellation rate |
|---|---|---|
| Baseline | 91% | 34% |
| Better homes (higher value) | 94% | 27% |
| Higher price | 89% | 42% |
| **Show home (less left to find out)** | **87%** | **23%** |
| **Little shown (more left to find out)** | **94%** | **39%** |
| Lower forfeit | 93% | 45% |
| Higher forfeit | 88% | 16% |
| Heavier burden of holding a reservation | 87% | 34% |
| More hassle in applying | 86% | 34% |
| **Board hidden** | **37%** | 34% |
| Oversubscription board | 98% | 34% |
| Cancelled homes all re-offered | 79% | 34% |
| Launch early (more unknown, longer wait) | 92% | 39% |
| Launch late (less unknown, shorter wait) | 89% | 23% |

Three things to note:

- **Mystery sells.** Because a buyer can cancel, not knowing is attractive at launch. A show home lowers both applications and cancellations. The direction of the cancellation effect depends on the terms: when value plus forfeit is negative, less uncertainty means more cancellations. The game lets the model decide and does not hard-code it.
- **The board is the biggest single lever.** Hiding it took applications from 91% to 37%, below the 60% needed to sell out.
- **The announced price rise did nothing in this baseline**, because the launch sold out and no homes were left to buy later. It matters only when homes remain.

From the paper's worked example (version 0.1 of this document, unchanged):

- **Small launches tip by luck.** At the same crowd sensitivity a 30-buyer launch reaches a rush 77% of the time, a 100-buyer launch 22%, a 1,000-buyer launch never.
- **Board types differ.** The oversubscription board makes a rush possible at lower sensitivity than the applicant count; a capped percentage starts a rush more easily but tops out lower.

### 8.5 Results that will feel wrong, and how they are shown

| Model result | Why it feels wrong | Presentation |
|---|---|---|
| A show home reduces applications | "I spent money and got fewer buyers" | Two forecasts side by side: applications down, completed purchases up |
| More marketing does not mean proportionally more sales | A bigger pool is less scarce per head and tips less by luck | The sales manager says so before the spend |
| A low deposit can make a launch fail financially | The sold-out animation looks like victory | Applications, expected completions and loan status always shown separately |
| Longer hours do not rescue a flat launch | "More time should mean more buyers" | The pulse shows stabilising versus accelerating |
| A visible small number still adds a little pressure, never negative | Players expect an empty showroom to put people off | Kept as the paper has it for now; flagged as a possible extension |

### 8.6 The project panel: seven words

The player sees seven headings. They are interface groups, not merged variables.

| Word | Covers |
|---|---|
| **Reach** | How many households know, and who they are |
| **Appeal** | Homes, amenities, location |
| **Terms** | Price, deposit, announced price rise |
| **Confidence** | How much buyers still have to find out; the firm's delivery record |
| **Convenience** | Hassle of applying; burden of waiting |
| **Availability** | Homes released; waiting-list policy |
| **Buzz** | Board, live displays, crowd momentum |

### 8.7 What happens to a household

Every household is in exactly one state. "Paper" means the rule is the paper's; "added" means it is a game rule beyond it.

| From | To | Rule | Source |
|---|---|---|---|
| In the town pool | Visitor | Reached by awareness marketing or footfall | Added |
| Visitor | Registered | More likely the more the project is worth to that household type compared with a fixed alternative | Added |
| Registered | Lapsed | A small weekly chance, higher when a rival launches | Added |
| Registered | Applicant or waiter | During launch weekend, at each chance to reconsider, applies with a probability that rises with the value of applying and with the board. Reversible until closing | Paper |
| Applicant | Reservation holder or ballot loser | Uniform ballot when applicants exceed homes | Paper |
| Reservation holder | Completes or cancels | Finds out its fit on a random date; shown amber if it will cancel. At completion it completes unless the home is worse than expected by more than the deposit | Paper; the date is added |
| Waiter or ballot loser | Buyer, or waiting list | Finds out its fit on a random date. If the home is worth more than the post-launch price, buys a leftover home, or joins the waiting list when none is in stock | Paper totals; the date and the list are added |
| Waiting list | Buyer | Receives a re-offered cancelled home at completion, in list order | Paper |
| Buyer | Resident | Moves in | — |
| Canceller, unserved waiter | Town pool | Returns, less willing to deal with this firm for a few years | Added |
| Resident | Stays, or lists the home | Yearly review (section 7.4) | Added |

**Three counts the game keeps apart.** They overlap but are not the same people.

- **Added by the board:** applicants who would not have applied with the board hidden. Measured by running the same launch twice with the same households and the same luck.
- **Purchase regret:** buyers who completed although the home was worth less to them than the price, because walking away would have cost the deposit.
- **Lost a deposit:** buyers who cancelled.

A household holds one live reservation at a time. Investors may hold several, up to a stated limit.

### 8.8 Units and the clock

- **Value unit.** One unit is 10% of the reference price of the home type. All model quantities are in these units, so changing the currency changes no decision.
- **Baseline in plain terms.** Fit uncertainty has a standard deviation of 15% of the price, on a normal distribution. The deposit is 6% of the price. The announced price rise is 2%. The burden of holding a reservation is worth 1.5% of the price.
- **Supply per buyer** is homes released divided by households in the register on launch day.
- **Crowd pressure** is visibility (the share of households who see the number, times board trust) times the household type's sensitivity.
- **Calendar.** One week is 6 seconds at normal speed, so a year is about 5 minutes. Three speeds and pause. Proposed build times: cottage row 6 months, terrace 8, villa 10, courtyard flats 12, tower 24.
- **Launch weekend** stops the calendar. It runs 30 rounds in 90 seconds; in each round every household gets one chance to reconsider, in random order. The Late opening card adds 10 rounds.
- **Simulation steps are fixed** and independent of display speed and frame rate, so playing faster changes no outcome.
- In a test at the baseline, the share applying had settled by round 5 for 20 and for 200 households. More rounds matter only near the tipping point, where the paper shows time decides whether a launch tips.

### 8.9 Rules added beyond the paper

Starting forms, each bounded, each to be tested alone before it is trusted. Every number is a first guess.

| Rule | Form |
|---|---|
| Visitor arrivals | Each week a share of each household type in the pool visits; the share rises with awareness spending at a diminishing rate and with footfall past the site |
| Registering | Probability rises smoothly with the believed value of the project to that type, less a fixed alternative |
| Amenity value | Each level of an amenity adds half as much as the level before, for the types that want it |
| Promised amenities | Believed value = value × delivery record (0 to 1) |
| Interest lapsing | About 2% of the register a week; more in a week when a rival launches |
| Records | After each project, each record moves 30% of the way toward that project's outcome: share of promises kept, completed on time or not, announced price held or not, cancelled homes handled as stated or not |
| Expected burden of waiting | Proportional to the wait in years; up to doubled by a poor punctuality record; reduced by the buyer-care desk |
| Expected price rise | Announced rise × pricing record |
| Expected re-offering | Guaranteed scarcity: none. Flexible release: the share of cancelled homes the firm re-offered in past projects; one half for a new firm |
| Board trust | Starts at 1. Halved each time manipulation is exposed. Recovers by 0.1 for each clean launch. It multiplies visibility, so it can remove crowd pressure and never add it |
| Exposure of a planted queue | A chance per use: about 20%; higher when the Editor is crossed, lower with the fixer |
| Reluctance | A household that lost a deposit values this firm's homes less; the effect halves every two years, so a well-suited project can win it back |
| Finished stock | Sells to newly arriving households who find the finished home worth its asking price. Interest and upkeep are charged monthly |
| Moving out | A base chance of about 3% a year, more when satisfaction with living there is low |
| Town responses | Fire when a measure stays above its threshold for eight weeks; reverse only below a lower threshold, so they do not flicker |

### 8.10 Order of events and bookkeeping

Each simulation step runs in this order: player commands; construction and deliveries; households finding out their fit; completions (cancellations first, then re-offers); the waiting list and leftover sales; payments, interest and loan tests; records; town responses; visitors arriving, registering and lapsing.

- **Every home is in exactly one state:** planned, released, reserved, finished unsold, withheld, occupied, rented, or listed for resale.
- **Every payment has two sides.** Deposits are held apart and are not the firm's to spend until completion or cancellation.
- **Verification rule.** With every added rule switched off, the game simulation must reproduce the paper's results for the same settings. This is a standing automated test.

### 8.11 What the whole-project simulation showed

Scripts are in `docs/game/code/`. The simulation follows the rules of sections 6.7 and 8.7 with one buyer type and no added rules.

**It reproduces the paper.** With 1,500 households and 900 homes:

| Check | Simulation | Paper's formula |
|---|---|---|
| Share applying, board on | 91.0% | 91.3% |
| Share applying, board hidden | 37.9% | 37.0% |
| Cancellation rate | 33.7% | 34.5% |
| Chance a waiter who wants a home gets one, board hidden | 79.2% | 79.7% |

The cases with all cancelled homes re-offered agree as closely.

**One project, 12 homes, 20 registered households, 2,000 runs each.** Revenue is shown as a share of what 12 homes sold at the launch price would bring. Costs are not included, so the "value" row does not show the cost of better homes and a show home.

| Set-up | Reserved at launch | Cancel | Complete | Sold later | Dark at completion | Revenue |
|---|---|---|---|---|---|---|
| Baseline: board on, cancelled homes held | 12.0 | 4.2 | 7.8 | 0 | 4.2 | 67% |
| Board hidden | 8.3 | 2.9 | 5.4 | 3.4 | 3.3 | 75% |
| Baseline, cancelled homes re-offered | 11.8 | 4.1 | 7.7 | 3.1 | 1.2 | 92% |
| Value: better homes and a show home | 12.0 | 1.6 | 10.4 | 0 | 1.6 | 87% |
| Mystery: early, little shown, low deposit | 12.0 | 5.5 | 6.5 | 0 | 5.5 | 56% |

A buzz launch that releases 6 of the 12 homes sold out every time and, by construction, never reached the bank's 60% threshold in one release.

**Four findings that change the design.**

1. **A sell-out can earn less than a quiet launch.** With the board on, all 12 homes were reserved, a third of the buyers cancelled, and those homes stood dark. With the board hidden, fewer reserved and more sold later at the higher price. Across nine combinations of deposit and uncertainty with 20 households, the hidden board earned clearly more in six, about the same in two and less in one (high deposit, little uncertainty). With 40 households both sold out and earned the same.
2. **The board does not cause regret.** Of 18.3 applicants, 9.8 were added by the board. They ended in purchase regret at the same rate as everyone else, 16%, because how well a home suits a household does not depend on why it applied. Version 0.2 claimed that buyers pulled in by a rush regret it; that claim is withdrawn. With two buyer types (60% well suited, 40% less suited) the board drew slightly more of the less suited (46% of those it added), and those it added cancelled more (37% against 33%) with the same regret (15%). Hype costs the developer cancellations and dark homes. It does not hand buyers worse homes.
3. **Re-offering cancelled homes earned more in every setting tested**, 18 of 18, although expecting it lowers applications (91% to 79% here). The player therefore wants to promise scarcity before launch and re-offer afterwards. The two contracts of section 6.7 exist to make that promise either binding or a matter of record.
4. **The deposit decides the trade-off only near the tipping point.** At the easy baseline every deposit sells out, so the highest deposit simply wins. With weaker crowd pressure and homes worth slightly less than their price:

| Deposit | 3% | 6% | 10% | 15% |
|---|---|---|---|---|
| Revenue | 51% | 60% | 74% | 79% |
| Chance of reaching the loan threshold | 100% | 97% | 74% | 31% |

These are results at a handful of settings with normally distributed fit, not general laws. ChatGPT reviewed the reported numbers and did not see the code.

---

## 9. The town

### 9.1 Home types

| Type | Unlocks | Build time | Suits | Note |
|---|---|---|---|---|
| Cottage row | Act I | Short | First-time buyers, local workers | Cheap, low density |
| Terrace | Act I | Short | Families | Efficient use of a plot |
| Courtyard flats | Act II | Medium | First-time buyers, downsizers | Shared garden; novel type, so more for buyers to find out |
| Villa | Act II | Medium | Downsizers, affluent families | High comfort, needs richer buyers |
| Tower | Act III | Long | First-time buyers, investors | High density, long wait, high risk |

The order in which types are built matters: quick, dearer homes first bring richer households and early cash; slow, dense ones bring many households later.

### 9.2 What the player can place

| Building | Effect | Walker |
|---|---|---|
| Sales gallery | Required to launch; holds the public board | Gallery adviser |
| Show home | Lets visitors and buyers find out how the home suits them | — |
| Corner shop | Convenience | Grocer |
| Caretaker lodge | Upkeep | Caretaker |
| Garden, playground, park (levels 1–3) | Comfort | — |
| Builders' yard | Supplies materials | Carter |
| Sponsored public building (bus stop, school room, clinic) | Convenience for the district, including rivals' homes | Municipal staff |

You own only your plots. The council owns roads, schools, clinics, parks and transit. Materials are kept to two goods: materials and fittings.

### 9.3 Neighbourhood maturation

| Stage | Looks like | Needs |
|---|---|---|
| 1 Building site | Scaffolding, mud | Loan released, materials arriving |
| 2 Moved in | Bare gardens, moving vans | Over half the homes occupied |
| 3 Settled | Fences, bikes, washing lines | Groceries and upkeep reaching the homes; few dissatisfied residents |
| 4 Sought-after | Planted gardens, a café | School or clinic within reach, green space, most windows lit |
| 5 Cherished | Street parties, mature trees, a plaque | A landmark nearby, low turnover, residents glad to live there |

- **Dark homes and unhappy residents hold a block back.** Unsold homes, investor-held empty homes and residents dissatisfied with living there count against stages 3–5. How a household came to apply does not.
- **Decay is slow and signalled**, so stages do not flicker.
- **Affordable housing can reach stage 5.**
- **Mature blocks run themselves.**

### 9.4 The town answers back

The player creates conditions; the town responds. This is what makes the developer different from a mayor.

| What the player causes | Readable trigger | Town response |
|---|---|---|
| A park or gallery draws people | Footfall on the street passes a threshold | The street becomes busy; a kiosk or café opens |
| More residents near an empty plot | Local spending passes a threshold | A "Coming soon" sign, then a shop |
| More children in the district | School places used pass a threshold and the council has funds | The school announces, then builds, an extension |
| Many commuters | Bus stop use passes a threshold | A more frequent service, later a station proposal |
| Dark blocks and neglect | Vacancy passes a threshold | Shops close; the street quietens |

- Every response has a visible trigger and an announcement before it happens.
- Richer residents do not by themselves produce a better school; use and funding do.
- Responses raise appeal for the next project, raise nearby land prices, and are open to rivals.

---

## 10. Overlapping projects

- Each project has a status: **Preparing, Selling, Delivering, Operating**. A portfolio ribbon shows each project's cash need, next event and open problems.
- Projects share cash, borrowing capacity, crews, marketing staff and the town's households. Moving a crew to rescue one project delays another. Two of your own launches close together take buyers from each other.
- Launches are scheduled by the player. Important events offer an optional pause. Routine operations can be delegated.
- The fantasy shifts as the firm grows: from tending one street to running a portfolio whose money, space and people interact.

---

## 11. Powers, crises, specialists, landmarks

### 11.1 Town patrons

Five institutions with interests that conflict. There are no favour meters; each reacts to what the player does.

| Patron | Wants | When pleased | When crossed |
|---|---|---|---|
| The Mayor | Homes built, voters housed | Faster permits, first refusal on council land | Zoning delays |
| The Banker | Stable, confirmed sales | Lower threshold, cheaper credit | Loan recalled early |
| The Editor | A story | Free publicity | An exposé; planted queues found sooner |
| The Inspector | Rules followed | Quick sign-off | Site stopped |
| The Elder | Neighbours who stay | Word of mouth among residents | Organised objection to the next plot |

### 11.2 Crises

Crises arise from the state of the town where possible: a flood on low land, a scandal after repeated manipulation, a credit squeeze when lenders are overextended, a flipper swarm when resale prices run ahead, a rival's raid on a plot.

### 11.3 Specialists

A specialist joins permanently when visible town conditions are met.

| Specialist | Joins when | Gives |
|---|---|---|
| Market researcher | Three project tallies reviewed | Narrower band; hidden visitor traits shown |
| Star architect | One block at stage 4 and two gardens | Villas, landmark designs |
| Community organiser | Two blocks at stage 3 with few dissatisfied residents | Faster maturation; the Elder's support |
| Auditor | A year with no missed payment | Better loan terms; early warning of a squeeze |
| The fixer | One scandal survived | Planted queue leaves less evidence; the Inspector trusts the firm less |

### 11.4 Landmarks

A long, multi-stage civic project built with the council: market hall, station, riverside park, theatre. On completion the town holds an opening day and demand in the surrounding districts changes for good. Landmarks are the slowest reward cycle and the precondition for stage 5.

---

## 12. Rivals, boom and bust

### 12.1 Rival developers

Three persistent firms run as simple state machines.

| Rival | Style | Weakness |
|---|---|---|
| The speculator | Small releases, loud boards, high debt | Fragile in a squeeze |
| The premium builder | Villas, high deposits, slow | Few launches |
| The volume builder | Cheap terraces, thin amenities | Blocks stall at stage 2 |

They bid at auctions, announce launches on billboards, draw from the same households, benefit from the player's improvements, and suffer scandals from their own real cancellations and delays.

### 12.2 The boom and the ghost district

- **Build-up the player can see:** cranes everywhere, rising auction prices, crowded galleries, resale boards, luxury blocks with dark windows.
- **Cause:** successful launches draw developers into land, land prices rise, rising prices draw investors, lenders loosen, firms depend on the next sale.
- **The turn:** real demand saturates, affordability worsens, borrowing costs rise, investors expect weaker resale; cancellations climb, loan thresholds are missed, distressed firms sell land.
- **No timer.** The turn comes from the feedback loop; its timing and depth vary.
- **Surviving and profiting:** hold cash, limit debt, build for households who will live there. A careful player can buy distressed land, rent unsold homes and finish a rival's abandoned project. A speculator who exits in time can also win.

---

## 13. Money and standing

| Item | Earned by | Spent on or lost by |
|---|---|---|
| **Cash** | Completed sales, rent, forfeited deposits | Land, site preparation, show homes, amenities, marketing, wages, construction, interest |
| **Debt** | Construction loans released at the reservation threshold | Interest and repayment dates |
| **Deposits held** | Reservations | Not spendable until completion or cancellation |
| **Reputation** (four records) | Delivery: promises kept. Punctuality: dates met. Pricing: announced price rises honoured. Re-offer: cancelled homes handled as stated | Broken promises, delays, discounting after launch, breaking a scarcity contract |
| **Board trust** (kept apart from reputation) | Clean launches | Exposed manipulation of the public number |
| **Neighbourhood quality** | Access, amenities, upkeep, residents glad to live there | Neglect, dark blocks |

- Reputation raises how far promises are believed, lowers the expected burden of waiting, and makes an announced price rise or a flexible-release policy predictable. It never creates crowd pressure.
- A firm can build excellent homes and still publish misleading numbers, which is why board trust is separate.
- **Losing:** the firm cannot meet a due payment and cannot raise emergency finance or sell enough assets in time.
- **Coming back:** the bank offers a restructuring: emergency funds in exchange for selling chosen properties, giving up development rights and accepting stricter terms. The player keeps the town and loses power.

**Episode scoring** uses four independent results: financial strength, household welfare, reputation, neighbourhood quality. Each episode ends with short illustrated stories of three households the player met.

### 13.1 Opening numbers (episode 1)

All figures are first estimates, in thousands.

| Item | Amount |
|---|---|
| Starting cash | 750 |
| Land | 150 |
| Site preparation and gallery | 50 |
| Show home (optional) | 25 |
| Garden (optional) | 15 |
| Construction, 12 cottages at 110 each | 1,320 |
| Reference price per cottage | 200 |
| Deposit, 6% | 12 per reservation, held apart until completion |
| Bank loan | 70% of construction (924), released when 8 of 12 homes are reserved |
| Interest | 6% a year on the amount drawn |
| Register on launch day | About 20 households |

- The firm must find about 396 of construction from its own cash, on top of up to 240 spent before launch, plus interest and wages of roughly 55. Starting cash of 750 leaves a small margin. ChatGPT's check of an earlier figure of 500 found it left the firm short even with the loan, so a beginner would have gone bankrupt by arithmetic.
- Ten homes completed gives a profit near 385. Eight completed roughly breaks even and leaves four finished homes to sell.
- The opening scenario is tuned so that the launch sits near the tipping point. Away from it the terms hardly matter (section 8.11, finding 4).

---

## 14. Campaign

One home town, named by the player, for the whole campaign. Each act ends with a satellite episode on a fresh site that then sends something home. Between episodes the player drafts one of three company capabilities.

| Act | Episodes | New systems | Satellite and what it sends home |
|---|---|---|---|
| **I Small Beginnings** | 1 The inheritance · 2 A rival on the next plot · 3 The corner shop | The four phases, visitors and wishes, price and deposit, show home, maturation | 4 The seaside row — weekend buyers who later move to town |
| **II Growing Pains** | 5 The bank's terms · 6 The Editor calls · 7 Market hall | Release size, loan threshold, boards, live displays, patrons, first landmark, downsizers, two projects at once | 8 The quarry village — cheaper materials |
| **III The Boom** | 9 Towers · 10 Three launches, one weekend · 11 Dark windows | Investors, oversubscription board, three rivals, resale, three projects at once | 12 The commuter new town — a station link and a larger pool |
| **IV The Turn** | 13 The squeeze · 14 Other people's ruins | Credit squeeze, restructuring, distressed land, rentals | — |
| **V Legacy** | 15 The town votes · 16 Opening day | Regulation by town vote, final landmark, the town's letter, four plaques (section 14.1) | — |

If time runs short, episodes 3, 8, 10 and 14 merge or drop first.

### 14.1 The ending

**Episode 15 — The town votes.** The council puts up to three measures to a vote. They are generated from what has happened in the town, counting rivals' conduct as well as the player's.

| Town history | Measure | Effect on the levers |
|---|---|---|
| Many deposits forfeited | A deposit cap and a cooling-off period | Limits the deposit; lets a buyer withdraw without loss for a short time after reserving, which changes the cancellation terms |
| Manipulated numbers exposed | Audited boards | Removes planted queues and inflated counts; real numbers may still be shown |
| Many dark windows | An empty-homes levy | A yearly charge on unsold and unoccupied homes |

- **Who votes:** households living in the town now. Each votes from its own history with developers: glad to live there, completed with regret, lost a deposit, lost ballot after ballot. Households that left do not vote; they colour public opinion.
- **What the player can do:** make public commitments, comply early, or present the evidence of their own record. There is no campaigning mini-game.
- Measures that pass stay in force for the rest of the game and in free play.

**Episode 16 — Opening day.** The final landmark is built with the council. It must give the town something lasting: a station, a market, a riverside. The quarter around it is the largest project of the game, launched under whatever the town voted.

- **The launch does not have to succeed.** A sell-out, a modest result and a failure all lead to an opening day, with different speeches and a different town.
- **The tour.** The camera visits every project in the order it was built, at dusk, with its windows lit or dark.
- **The town's letter.** Households the player actually dealt with each add a line drawn from their saved history and the years that have passed: a child from the first cottages now grown, a family that cancelled and later found the right home, a resident who remembers a park that never came. Lines are written templates filled from saved histories; no two players get the same letter. It ends with the town's name, chosen in the first minute.
- **Four plaques, never added together:**

| Plaque | Measured by |
|---|---|
| Money | The firm's net worth against the scenario's benchmarks |
| Households | Average gain or loss across every household that reserved or bought, deposits lost included |
| Reputation | The four records, with board trust shown beside them |
| Town | Share of the firm's homes with lit windows, and the stage each block reached |

- **A legacy title** drawn from the strongest and weakest plaque. It describes; it does not rank. Thresholds are to be set in playtests.

**After the credits.** The town continues as free play under its laws. A **Launch Lab** lets the player rerun any past launch with different settings. Each launch is saved with its households, market state, settings and simulation version, since a random seed alone would not reproduce it.

### 14.2 Five moments the campaign must deliver

| # | Moment | Mechanic behind it |
|---|---|---|
| 1 | **They came.** The first visitors walk onto an empty plot because of a garden. | Visitors |
| 2 | **The first frenzy.** A quiet gallery becomes a crowd. | Tipping |
| 3 | **The beautiful failure.** A disappointing launch becomes the town's best-loved street. | Fit and maturation outlast buzz |
| 4 | **The ghost district.** A sold-out luxury quarter stands dark, then the market turns. | Investors and the boom loop |
| 5 | **Opening day.** The final landmark opens, surrounded by everything the player built and everything the town added, and the town's letter is read. | Landmarks, the answering town, saved household histories |

---

## 15. The first thirty minutes

| Minutes | Beat | What the player learns |
|---|---|---|
| 0–2 | **Your first auction.** You inherit a small firm in a town you name. An adviser points to an affordable plot; one rival bids. Goals: attract buyers, sell six homes, welcome your first residents. | Land, goals |
| 2–5 | **First wow: they came.** Choose cottages, connect a path, build a small garden. Visitors arrive at once; a family stops at the garden, shows a heart and walks to the gallery. Others follow. | Building brings people |
| 5–8 | **Discover the market.** Three wishes appear and the budget covers one. Build a show home and watch the forecast change: fewer applications, more completed purchases. | Wishes are choices; mystery against confidence |
| 8–10 | **Ready to launch?** The Launch button lights. Set price and deposit only. Launch now or invest further. | Timing is a decision |
| 10–12 | **Launch weekend.** The camera moves in, the music changes, the board flips, the crowd gauge climbs through the band. A ballot is drawn. | Launches can tip |
| 12–18 | **From wishes to commitments.** The Commitment Board appears. The loan is released, crews arrive, one buyer turns amber and says why. | Sold is not completed |
| 18–24 | **Completion day.** Scaffolding down, vans in, keys handed over, windows lit at dusk. One buyer cancels. | The living-place payoff |
| 24–30 | **The town responds.** A "Coming soon" sign goes up next door, the cottages mature a stage, nearby land prices rise and a rival announces a project. | The player changed more than their own plot |

The opening launch is set in a favourable market. Release size, the board and cards unlock over the next three launches.

---

## 16. Keeping players past hour 5 and hour 15

- **Hour 5: specialisation.** The capability draft and specialists let the firm become something distinct: value builder, early-launch gambler, buzz merchant, rental owner.
- **Hour 15: structural change.** Demographic shifts, a transport link, the credit squeeze and regulation votes turn old projects into assets or liabilities.
- **Less upkeep over time.** Mature blocks manage themselves; routine operations can be delegated.
- **Freedom between obligations.** Episode goals say what, never how.

**Other modes:** sandbox; seeded launch challenges with no schedule and nothing that expires; three difficulty levels; pause and save anywhere, adjustable speed, colour-safe overlays, subtitles, rebindable keys.

---

## 17. Balance: strategies that could break the game

Every strategy must have conditions where it works. No arbitrary bans.

**Tuning rule.** Each scenario is set near its tipping point. At an easy setting every launch sells out whatever the terms, and one choice dominates (section 8.11, finding 4).

| Exploit | Why it tempts | What limits it |
|---|---|---|
| Always release tiny phases | Fake scarcity sells out every time | The loan threshold is on the whole project; each launch has a fixed cost; repeated ballot losers leave |
| Always the lowest deposit | Most applicants | More cancellations; low-deposit reservations count for less at the bank |
| Always plant queuers | Reliable push past the tipping point | Each use risks exposure; exposure halves board trust, which weakens every later board |
| Never build amenities | Buzz sells the homes anyway | Blocks stall, future appeal falls; sites near public services can still skip them |
| Always launch as late as possible | Fewest cancellations | Own cash tied up, interest expires, rivals launch first, finance costs run |
| Always launch as early as possible | Earliest cash, most applicants | Cancellations and long waits; a poor punctuality record raises the burden for the next launch |
| Satisfy every wish | Largest register | Budget; diminishing returns; a mixed crowd is harder to tip |
| Promise everything, deliver late | High appeal at launch | Promises count only as far as the delivery record allows; missed promises cause a wave of cancellations |
| Always the highest deposit | Fewest cancellations, most revenue per reservation | Fewer applicants, so the loan threshold is missed when crowd pressure is moderate; each scenario is checked for a deposit that always wins |
| Promise scarcity, then re-offer | More applicants at launch, more sales afterwards | Guaranteed scarcity is a contract with compensation; under flexible release buyers expect what the firm did before |
| Hoard cash and wait for the crash | Cheap distressed land | The turn's timing and depth are not fixed; idle cash misses the expansion |

---

## 18. Tone, look, sound, interface

- **Tone:** a morally open tycoon with light satire and real consequences.
- **Writing:** brochure language is the running joke. People's lines are short and specific.
- **Art:** warm, hand-painted isometric present-day small town; dusk and night matter because of the windows. Three concept images were made with ChatGPT (launch weekend, town at night, store sheet); they show direction, not production art.
- **Interface style:** estate-agent print: cream brochure-paper panels, a bold friendly serif, teal accents, a coral-red SOLD sticker as the signature shape.
- **Sound:** the crowd is the instrument on launch weekend; the four pulse states are audible.
- **Advisers:** sales manager (visitors, launch, band), site manager (construction, promises), finance officer (cash, loan, deadlines), town clerk (council, patrons, town responses).
- **Overlays:** convenience, comfort, lit windows, visitor routes, land value.
- **Always on screen during a project:** the row of household portraits moving through *visiting → interested → applied → reserved → living here*.

---

## 19. Ethics and business model

A game about fear of missing out must not use it on its players.

- A complete premium game. No consumables, paid advantages, loot boxes, premium currency or paid speed-ups.
- No daily rewards, login streaks, expiring items, artificial waiting or return notifications.
- Save anywhere, pause anywhere, clear stopping points between episodes.

**Optional research mode (later, separate decision).** With explicit opt-in consent kept separate from access to the game, anonymised decisions could inform the research, most directly through a "buyer's seat" mini-mode. This needs ethics review first and is not part of the core plan.

---

## 20. Production plan

All figures are planning estimates.

### 20.1 The prototype ladder

Each step must pass before the next is built.

| # | Prototype | Must prove |
|---|---|---|
| 1 | Standalone launch | Reading momentum and setting launch conditions is fun without anything else |
| 2 | Three consecutive launches | Cash, cancellations and reputation produce learning between launches |
| 3 | Visitor attraction sandbox | Building produces an immediate, satisfying, understandable visitor response |
| 4 | Preparation to launch | Choosing whom to serve and when to launch makes the launch more interesting |
| 5 | Commitment and completion | Delivering promises is a set of decisions, not administration |
| 6 | Full four-phase loop | Players choose to buy another plot after finishing their first project |
| 7 | Persistent multi-project town | Overlapping projects and the answering town add depth without overload |

Before prototype 1, the whole-project simulation of section 8.11 is extended into the reference test of section 8.10.

Prototype 1 is unchanged from version 0.1: three launches on the existing Python model, 10–15 minutes, placeholder art, a fixed outside option, everything logged.

### 20.2 Team, technology, milestones

- **Team of five:** designer and simulation programmer; gameplay programmer; interface and tools programmer; environment artist; character artist and animator. Contractors for audio, localisation and testing.
- **Engine:** Godot 4, 2D isometric tiles.
- **Architecture:** simulation separate from rendering and deterministic for a seed; households simulated in aggregate with a sampled set of visible walkers whose animation reflects simulation results; the paper's model kept as a reference implementation with a developer dashboard showing which quantity each action moved.

| Milestone | Duration | Contents | Exit criterion |
|---|---|---|---|
| Prototypes 1–5 | 2–3 months | The ladder above, greybox | Each passes its gate |
| **A Vertical slice** | 4 months | One polished district with the full four-phase loop, one rival, the eight levers of section 20.3 | A compelling 45-minute episode; players start a second project unprompted |
| **B Systems alpha** | 6 months | Persistent town, three rivals, patrons, drafting, satellites, three overlapping projects, boom and bust | A 5-hour campaign with several viable strategies |
| **C Content and release** | 8–12 months | All episodes, landmarks, art, sound, accessibility, balance | The full campaign is enjoyable without developer help |

Estimated total: 20–25 months for an experienced full-time team.

### 20.3 Levers in the vertical slice

Ship eight: selling price, deposit, release size, public board, show home, home types and amenities, launch timing, awareness marketing.

Defer: planted queues and board trust, live displays around town, detailed buyer segments, staged payments, the two contracts for cancelled homes, pricing-record credibility, specialist staff, residents moving out and resale.

### 20.4 Cut order and playtest gates

Cut first: any campaigning beyond the three actions of section 14.1, resale negotiation, individual investor management, elaborate voice acting, specialist cut-scenes, patron politics beyond five reactions, detailed traffic, extra satellite environments, surplus episodes. Never cut readability, the persistent town or launch weekend.

| Milestone | Pass when (proposed internal gates) |
|---|---|
| Prototype 1 | 80% of testers start a fourth launch unprompted; 75% can state the main cause of their last result |
| Prototype 4 | Testers disagree about which wish to fund; most prefer the embedded launch to the standalone one |
| Prototype 7 | New testers can state each project's condition and next useful action without instruction |
| A | 80% finish the opening unaided; 70% start another project |
| B | 60% continue past five hours; no single launch set-up wins across most market conditions |
| C | 65% reach the midpoint and 40% finish in an unrestricted multi-week test |

---

## 21. Open questions and risks

1. **Is the launch fun on the twentieth play?** Prototype 1.
2. **Does preparation become repetitive wish-filling?** Paper test with competing visitor groups and a tight budget (prototype 4).
3. **Does the launch lose its drama inside continuous play?** Compare standalone against embedded (prototype 4).
4. **Is three overlapping projects readable?** Animated greybox (prototype 7).
5. **Do the paper's results survive several buyer types, an endogenous pool and rival launches?** Simulation against the reference model.
6. **Can the boom and bust emerge without a script and without being inevitable?** Headless side prototype.
7. **Does "mystery sells" feel fair?** It is correct in the model at the settings tested and counter-intuitive; the two-forecast display is the planned answer.
8. **Does it become an administration simulator?** Four records, board trust, loan conditions, patrons and household states could bury the pleasure of building. The panel shows seven words; everything else stays in adviser reports. Cut records before cutting building.
9. **Is every project the same sequence?** Auction, attract, launch, deliver, repeat. Variety must come from scenario constraints, conflicting wishes, uncertain launches and a visibly changing town. Cut campaign length before variety.
10. **Do the simulation findings hold away from the settings tested?** Sweep deposits, uncertainty, buyer mix, pool size and expected re-offering to find where each way of selling wins and where it fails.
11. **Title and theme checks** have not been done.

---

## 22. Decisions and changes

### 22.1 Changes to the owner's four-phase proposal

| Proposal | Decision | Reason |
|---|---|---|
| A continuous flow in four phases | **Adopted as the foundation** | It joins the building game and the selling game: a park now attracts identifiable future buyers |
| Visitors with profiles holding reasons to come and model parameters | **Adopted** | Visitors are the immigrants of this game |
| Visitors' reasons become tasks | **Adopted, as opportunities** | Three on screen, conflicting, with diminishing returns, so it is not a checklist |
| The private shock *ε* as "how much they are willing to pay" | **Changed** | In the model *ε* is the personal fit learned after reserving, with mean zero. Known differences between buyer types go into the common value per type. The player can reduce how much is left to find out, never its direction |
| Phase 3 work changes commitment cost *c* and spot premium *g* | **Changed** | Both enter the decision at launch, so they are expectations formed before it: *c* from the wait and the punctuality record, *g* from the announced price rise and the pricing record. Phase 3 performance changes the records, which feed the next launch |
| Phase 3 work changes value | **Adopted, as an extension** | Over- or under-delivering moves everyone's realised value; the paper has only independent private shocks |
| The player chooses when to launch | **Adopted** | A real trade-off between early cash and later certainty, with costs to waiting |
| Start construction in phase 2 | **Adjusted** | Site preparation and a show home before launch; main construction after the loan, or earlier on the firm's own cash |
| The neighbourhood levels up by itself | **Adopted** | With a visible trigger and an announcement for every response |
| A school improves when richer buyers arrive | **Changed** | The trigger is use and council funding, so the cause is readable |

### 22.2 Changes from ChatGPT's review

| Topic | Outcome |
|---|---|
| Wishes and amenities moved both the pool and value | Separated: marketing and footfall bring visitors; amenities raise value for the relevant type; registering is the visitor's decision |
| Queue length raising the hassle of applying | Dropped: it would damp the rush and could remove tipping |
| Choice precision as an information lever | Dropped: held fixed |
| Reputation as one number | Split into delivery, punctuality and pricing records |
| Staff with several effects | One direct effect each; the researcher changes the player's information only |
| Launch as routine inside continuous play | Kept as a staged event: camera, sound, slowdown elsewhere |
| Planted queue called an extension | Corrected by me: an inflated counter is already in the paper |
| "Lower uncertainty means fewer cancellations" | Not hard-coded; the model decides, and the sign can reverse |

### 22.3 Changes in version 0.3

| Topic | Outcome | Origin |
|---|---|---|
| Sales after launch weekend had no rule | Leftover homes sell during construction as waiters find out their fit; a waiting list takes re-offered homes at completion; finished stock sells afterwards | My proposal; ChatGPT found the flaw that homes freed at completion would miss earlier waiters, which the waiting list fixes; verified by simulation |
| "Buyers pulled in by a rush regret it" | Withdrawn; the simulation shows the same regret rate | My simulation |
| Regret as one idea | Split into added by the board, purchase regret, and lost a deposit; living there is separate again | ChatGPT |
| Re-offering cancelled homes as a free choice | Two contracts: flexible release and guaranteed scarcity | ChatGPT, after my finding that re-offering always paid afterwards |
| Three reputation records | Four records plus separate board trust | ChatGPT |
| Fixed exclusion of households that lost a deposit | Reluctance that fades | ChatGPT |
| Starting cash of 500 | 750 | ChatGPT's arithmetic, which I checked |
| Every household ever met votes | Current residents vote; measures come from the whole town's history including rivals | ChatGPT |
| The final launch must succeed | Any result leads to opening day | ChatGPT |
| The ending had no content | The vote, opening day, the town's letter, four plaques, free play, Launch Lab | Mine, except the letter, which is ChatGPT's |
| Turnover directly making launches harder to tip | Dropped; competing resale homes do it without a special rule | ChatGPT |

### 22.4 Carried over from version 0.1

Persistent town; lit windows; five maturation stages; patrons as conflicting institutions; specialists; landmarks; three rivals; the loan threshold on the whole project; four separate results; premium model with no retention tricks; launch-only first prototype.

## 23. Sources

- [Zeus: Master of Olympus (Wikipedia)](https://en.wikipedia.org/wiki/Zeus:_Master_of_Olympus)
- [Impressions Games city builders, ranked (Cities of the Aegean blog; a competing game's site, so opinion)](https://www.citiesoftheaegean.com/blog/impressions-games-city-builders/)
- [Games like Zeus: Master of Olympus (same site)](https://www.citiesoftheaegean.com/blog/games-like-zeus-master-of-olympus/)
- [Zeus: Master of Olympus (Giant Bomb)](https://www.giantbomb.com/games/3030-3769/)
- [Zeus: Master of Olympus (MobyGames)](https://www.mobygames.com/game/2640)
- [A look at the city builder genre (Game Developer)](https://www.gamedeveloper.com/design/a-look-at-the-city-builder-genre)
- [What should we do with mediocre gameplay depth in management games? (Game Developer)](https://www.gamedeveloper.com/design/what-should-we-do-with-mediocre-gameplay-depth-in-management-games-)
- [What makes a great tycoon game? A design analysis](https://polylusion-games-site.pages.dev/blog/what-makes-great-tycoon-game)
- [The First Hour Experience (Microsoft Research, CHI PLAY 2014)](https://www.microsoft.com/en-us/research/?p=167075)
- Internal: `paper/main.tex`, `abm/fomo_abm/meanfield.py`, `docs/theory/fomo_launch_companion.md`, `docs/game/game_design_v1.md`, `docs/game/game_design_v2.md`, `docs/game/code/` (`lifecycle_check.py`, `two_types_check.py`, `revenue_sweep.py`, `deposit_sweep.py`)
