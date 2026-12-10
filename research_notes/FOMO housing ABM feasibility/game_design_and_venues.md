# Game Design and Publication Venues for a FOMO-Driven Real-Estate / City-Builder Web Game

Research conducted 2026-12-10. Method note: web search worked, but direct page fetching was blocked for most hosts in this session (gamedeveloper.com, dalerank.github.io, caesar3augustus.com did not resolve). Most findings below come from search-result summaries of the cited pages, not full-text reads. Items marked **[UNVERIFIED, background knowledge]** come from the researcher's prior knowledge and were not checked against a source this session. The report writer should treat them as leads, not facts.

---

## 1. How city-builder and economic games handle building progression, demand, desirability and NPC buyers, and what makes these loops engaging

### Takeaway
The Impressions city-builders (Caesar III, Pharaoh, Zeus/Poseidon) use a "housing evolution" ladder. A house goes up one tier only when it has the goods and services its current tier needs and its local desirability is high enough. Desirability is a spatial field made by nearby buildings. A house goes back down when supply lapses. Modern games add market or agent layers on top: Victoria 3 sets prices from the balance of buy and sell orders, Cities: Skylines ties land value to rent and to where businesses locate, and SimCity 2013's GlassBox simulates every actor as an agent. These map directly onto an investor-buyer game. Desirability works as a hedonic price field, evolution works as an upgrade and appreciation path, and order-book prices give a natural way for FOMO demand to move prices.

### Cited Findings
**Impressions series (Caesar III / Pharaoh / Zeus / Poseidon)**
- Houses go up a quality tier when the needs of their current tier are met. The series calls this "housing evolution." Needs can be commodities, services or local desirability. — [City Building Series (Gamicus wiki)](https://gamicus.fandom.com/wiki/City_Building_Series)
- Starting with Zeus, housing is split into "common" and "elite" classes from the beginning. — [City Building Series (Gamicus wiki)](https://gamicus.fandom.com/wiki/City_Building_Series); [City Building (series) mirror](https://alchetron.com/City-Building-(series))
- Zeus elite houses take 4x4 tiles. They must be built in high-desirability areas and kept stocked with food, fleece and olive oil. — [Zeus: Master of Olympus (Wikipedia)](https://en.wikipedia.com/wiki/Master_of_Olympus:_Zeus)
- In Zeus and its expansion, food is a single "universal" commodity. One food source can feed housing and let it evolve. — [City Building Series (Gamicus)](https://gamicus.fandom.com/wiki/City_Building_Series)
- One reviewer says goods distribution and access to culture are the most important factors for housing level in Zeus. — [MobyGames Zeus review](https://www.mobygames.com/game/2640)
- In Caesar III a house needs a certain desirability, as well as more services, to evolve, and the required desirability goes up at each tier. Desirability comes from nearby buildings: a reservoir is an undesirable neighbour and a temple is a desirable one. — [Caesar III (Gamicus wiki)](https://gamicus.fandom.com/wiki/Caesar_III)
- If a house runs out of a commodity it may devolve. The official Caesar III readme tells players to stockpile the goods a tier needs before evolving to it, or "you end up watching your housing evolve and devolve due to erratic goods supplies." — [Caesar III readme (Scribd)](https://www.scribd.com/document/442614620/Readme-txt); [Caesar III (Gamicus)](https://gamicus.fandom.com/wiki/Caesar_III)
- Akhenaten, an open-source reimplementation of the Pharaoh engine, documents an evolution algorithm with separate desirability thresholds for evolving and devolving, plus a decay delay before devolution. That is hysteresis. This is Pharaoh's logic, not Zeus's, and the page could not be fetched here, so the exact numbers were not obtained. — [Akhenaten dev wiki: Housing evolution algorithm](https://dalerank.github.io/Akhenaten/wiki/dev/housing/evolution.html)
- A community reference for Caesar III housing desirability exists, with per-building desirability values and tier thresholds, but it could not be fetched. — [caesar3augustus.com housing desirability](https://www.caesar3augustus.com/book/housingdesirability/start)
- CaesarIA, an open-source Caesar III clone, has issue threads on desirability and evolution bugs, for example tents evolving with no market. These show how sensitive players are to inconsistent upgrade rules. — [CaesarIA issue #143](https://bitbucket.org/dalerank/caesaria/issues/143/house-evolution-tents-evolve-to-large); [issue #1036](https://bitbucket.org/dalerank/caesaria/issues/1036/capua-low-desireability)

**Cities: Skylines I/II**
- In Cities: Skylines II, land value affects rents, and industrial companies choose low-value areas to maximise profit. — [Paradox CS2 Economy & Production feature](https://www.paradoxinteractive.com/zh-CN/games/cities-skylines-ii/features/economy-production)
- Secondary guides say services, entertainment and transport raise CS2 land value, while pollution, sewage and traffic lower it. — [CS2 land value guide](https://buzzaria.pages.dev/posts/how-to-increase-land-value-in-cities-skylines-2)
- Players reported a land value bug after CS2 launched, and modders built a "Land Value Overhaul" to rebalance profit, tax and land value. These point to balance problems with the shipped formula. — [PCGamesN on CS2 land value bug fix](https://www.pcgamesn.com/cities-skylines-2/land-values-bug-fix); [Land Value Overhaul mod](https://thunderstore.io/c/cities-skylines-ii/p/Jimmyok/LandValueOverhaul/)
- A player asked on the Paradox forum how CS2 calculates land value. No official formula turned up in the results. — [Paradox forum thread](https://admin-forum.paradoxplaza.com/forum/threads/land-value-calculation.1619537/latest)

**SimCity (2013) GlassBox**
- Andrew Willmott's GDC 2012 talk "Inside GlassBox" covered SimCity 2013's simulation architecture. Its philosophy, "What You See Is What You Sim," makes every element an agent: people go to work or home, firefighters go to fires, and even pollution is an agent. — [Andrew Willmott: Inside GlassBox](https://www.andrewwillmott.com/talks/inside-glassbox); [PC Gamer: Inside the GlassBox engine](https://www.pcgamer.com/simcity-inside-the-glassbox-engine); [Game Developer GDC 2012 coverage](https://gamedeveloper.com/design/gdc-2012-breaking-down-em-simcity-em-s-glassbox-engine)
- GlassBox is a data-driven engine driven by rules over four data types: resources, units, maps and globals. — [Game Watch GDC 2012 report (Japanese)](https://game.watch.impress.co.jp/docs/news/518102.html)
- At GDC 2013, Dan Moskowitz gave a talk on sandbox design with GlassBox. His lessons were to choose granularity, reuse patterns that work, and plan for scale. — [Game Developer: Building SimCity's sandbox](https://gamedeveloper.com/design/video-building-i-simcity-i-s-sandbox)

**Victoria 3**
- Market price starts from a base price and moves with the balance of buy and sell orders. More buy orders push the price up. Buy orders come from building and pop consumption and from exports. Sell orders come from production and imports. — [Victoria 3 Market Guide (gameplay.tips)](https://gameplay.tips/guides/victoria-3-market-guide.html); [Victoria 3 Dev Diary #9: National Markets](https://forum.paradoxplaza.com/forum/threads/victoria-3-dev-diary-9-national-markets.1484917/)
- Orders are scaled by each state's market access, so a state with poor infrastructure relies more on local goods. — [Dev Diary #9](https://admin-forum.paradoxplaza.com/forum/developer-diary/victoria-3-dev-diary-9-national-markets.1484917)
- A Game Developer "Deep Dive" on how Victoria 3 models the global economy exists. It could not be fetched. — [Game Developer: Deep Dive: Modeling the global economy in Victoria 3](https://www.gamedeveloper.com/design/deep-dive-modeling-the-global-economy-in-victoria-3)
- Mercatorio, an indie MMO, published a devlog on modelling price elasticity. — [Mercatorio: Price elasticity](https://www.moddb.com/features/price-elasticity)

**EVE Online (player-driven economy)**
- CCP hired economist Eyjólfur Guðmundsson ("Dr. EyjoG") in 2007. It was described as the first time an MMO hired a dedicated real-world economist. His team tracked production, prices and trade, published a Quarterly Economic Newsletter, and worked with universities, including the Helsinki Institute for Information Technology. — [CCP press release](https://community.eveonline.com/news/news-channels/press-releases/eve-online-appoints-in-world-economist-1); [Engadget/Massively interview](https://www.engadget.com/2009-02-19-massively-interviews-eve-online-lead-economist-dr-eyjog.html); [NPR Planet Money](https://www.npr.org/sections/money/2009/08/eve_onlines_got_a_real_economi.html)
- A 2009 newsletter analysed an in-game banking collapse (EBank), where the CEO took players' ISK and sold it for real money. That is a real speculative and fraud episode inside a game economy. — [Engadget tag page / coverage](https://www.engadget.com/tag/eyjolfur-gudmundsson); [Scientific American](https://www.scientificamerican.com/article/virtual-world-economists-on-real-economies/)

### Inferences
- **Desirability as a hedonic price field.** The Impressions design maps almost one-to-one onto a hedonic housing model: price = f(structure tier, amenities in radius, disamenities in radius). An investor game can show a desirability heatmap and let FOMO buyers form expectations on top of it, for example by extrapolating recent appreciation near new amenities.
- **Hysteresis and goods-buffer lessons.** Caesar III's "evolve/devolve flicker" warning shows that bistable thresholds with a delay (as in the Akhenaten docs) are needed to avoid jittery, frustrating feedback. A FOMO model already produces bubble-and-crash dynamics, so the UI must tell players clearly why prices fell, or crashes will feel like bugs. The CS2 land-value complaints are a cautionary example.
- **Order-book prices fit buyer agents.** Victoria 3's buy/sell-order imbalance is a simple, explainable price rule that fits FOMO buyers who submit bids. Each agent's demand is driven by recent returns, and the price moves with the order imbalance. This is close to the standard ABM chartist/fundamentalist setup.
- **"What You See Is What You Sim" helps legibility.** Showing individual buyer agents, such as visible bidders or queues at a listing, makes FOMO contagion visible and explainable. GlassBox also shows the cost: SimCity 2013 had to cap city size. **[UNVERIFIED, background knowledge: SimCity 2013 was widely criticised for small city plots and agent pathing artefacts; not checked this session.]**
- **Engagement loop (inference).** The progression these games share is: place, meet needs, upgrade, reach new needs or tiers, unlock elite housing. For an investor game the analogue is: buy plot, improve it, amenities raise desirability, buyers bid, sell or hold, then move to higher-tier districts. Housing cycles add risk and timing tension that classic city-builders lack.
- **Other games, not researched this session.** **[UNVERIFIED, background knowledge]** Anno (1404/1800) uses tiered population classes with needs; satisfying needs unlocks the next tier and raises tax income. Dwarf Fortress has had several economy systems, some of which were cut. Monopoly-style rent escalation (houses, then hotels, then monopoly sets) is a discrete upgrade ladder with deterministic rents and no market pricing. These need sourcing before use.

### Gaps
- No exact numeric desirability values or tier thresholds were retrieved for Zeus or Poseidon. The sources were fan wikis and reviews, and the detail pages could not be fetched.
- No official Cities: Skylines or CS2 land-value formula was found. A Reddit "code deep dive" on CS2 rents is referenced in a Steam thread but was not opened.
- The full text of the Game Developer Victoria 3 deep dive was not read, so its author, date and specific design lessons are missing.
- Anno, Dwarf Fortress and Monopoly / Monopoly Go mechanics were not researched with sources.
- No GDC postmortem focused on real-estate pricing was found.

---

## 2. Existing real-estate and property tycoon games, and whether any simulate speculative bubbles

### Takeaway
There are many commercial and indie property-flip and tycoon games, including REAL ESTATE Simulator, Flip Tycoon, Build-a-Lot, RichBroker, Real Estate Tycoon and Idle Realtor. In the material found, they all use deterministic or scripted price drift ("prices can drop without notice"). None advertises agent-based buyers or endogenous bubble formation. That looks like an open niche, but this rests on an absence of evidence from a shallow search.

### Cited Findings
- REAL ESTATE Simulator – From Bum to Millionaire is on Steam and Nintendo Switch. It is a renovate-and-resell property game. — [Steam](https://store.steampowered.com/app/2738900/REAL_ESTATE_Simulator_FROM_BUM_TO_MILLIONAIRE); [Nintendo eShop](https://ec.nintendo.com/apps/01003760235C6000/US)
- Flip Tycoon (itch.io): buy undervalued properties, upgrade them, collect rent and sell for profit. — [Flip Tycoon](https://webforgestudio.itch.io/flip-tycoon)
- Build-a-Lot: build, upgrade and sell houses as a property mogul. — [Metacritic](https://www.metacritic.com/game/build-a-lot/details/)
- Real Estate Tycoon: Simulator (iOS) has Career, Time Trial and Endless modes "across a dynamic market." — [App Store](https://apps.apple.com/us/app/id6477774274?l=en-us)
- RichBroker (Epic Store) earns income from flipping, new builds and rentals. — [Epic Games Store](https://store.epicgames.com/p/richbroker-d6a5ad)
- Real Estate Boss is a modern take on early-2000s Flash real-estate tycoon games. — [itch.io devlog](https://blinkogames.itch.io/realestateboss/devlog/423906/real-estate-boss-flashback-to-the-early-2000s)
- A Unity Asset Store "Real Estate Tycoon City Sim Game Kit" template exists, which suggests the genre is commoditised. — [Unity Asset Store](https://assetstore.unity.com/packages/templates/packs/real-estate-tycoon-city-sim-game-kit-46123)
- Consumer roundups list property tycoon games, including House Flipper and SimCity, for people who like browsing Zillow. — [Apartment Therapy](https://www.apartmenttherapy.com/real-estate-games-apps-36809865); [PropertyGuru](https://www.propertyguru.com.my/property-guides/best-simulation-games-to-become-property-tycoon-at-home-41961)
- Search did not find a game described as simulating a housing bubble. — (search result, see above)

### Inferences
- An endogenous-bubble mechanic driven by agent buyers would set the game apart from the existing genre. The positioning would be "the first property game whose market can bubble and crash because of how NPC buyers think."
- Monopoly Go and similar mobile titles use dice-roll and reward loops with heavy monetisation. **[UNVERIFIED: no Monopoly Go mechanics source found this session.]** Borrowing their monetisation would raise the regulatory risks in section 5.

### Gaps
- Pricing algorithms of the listed games were not examined, since store pages give no detail.
- "Landlord"-type games and Monopoly Go were not researched specifically.
- No academic or serious-game housing-bubble simulators were found, such as teaching games used in real-estate courses. A targeted search for "housing market simulation game education" is still needed.

---

## 3. Games as economic research platforms, and the ethics of collecting player data

### Takeaway
There is a long tradition of treating virtual worlds as economic laboratories: Castronova's *Synthetic Worlds* (2006), Lehdonvirta and Castronova's *Virtual Economies* (MIT Press, 2014), EVE Online's in-house economist, and web-based networked experiments. The ethics literature stresses opt-in consent that is separate from access to the game, IRB review (full review if deception is involved), caution about large incentives, and the fact that player populations distrust researchers who recruit inside the game.

### Cited Findings
- Castronova's *Synthetic Worlds: The Business and Culture of Online Games* (Univ. of Chicago Press, 2005/2006) argues that MMORPG players create real economic value and that these worlds are a research tool for social scientists. It suggests synthetic-world technology could be used for monetary-policy experiments. — [Minneapolis Fed review](https://minneapolisfed.org/article/2006/synthetic-worlds-the-business-and-culture-of-online-games); [UChicago Press interview](https://press.uchicago.edu/Misc/Chicago/096262in.html)
- Lehdonvirta and Castronova, *Virtual Economies: Design and Analysis* (MIT Press, 2014), apply markets, institutions and money to economies of artificially scarce virtual goods, for developers and policymakers. — [MIT Press Bookstore](https://mitpressbookstore.mit.edu/book/9780262535069); [LSE review](https://blogs.lse.ac.uk/usappblog/2014/09/28/book-review-virtual-economies-design-and-analysis-by-vili-lehdonvirta-and-edward-castronova)
- Lehdonvirta's work covers virtual economies, digital consumption and real-money trade. — [Game Studies 10(1) article](https://gamestudies.org/1001/articles/lehdonvirta); [Oxford Internet Institute](https://www.oii.ox.ac.uk/?p=9173)
- EVE Online's economist unit tracked production and prices, published quarterly reports, and worked with universities. — [CCP press release](https://community.eveonline.com/news/news-channels/press-releases/eve-online-appoints-in-world-economist-1)
- Duffy's review of trust experiments in Second Life and other virtual worlds says recruiting players in-game drew suspicion, and that player "subjects" may be teams rather than individuals. — [Duffy, UCI (PDF)](https://sites.socsci.uci.edu/~duffy/papers/TrustinSLRev.pdf)
- A game-based learning paper recommends opt-in consent and argues that access to the game should not depend on consenting to research, because players might consent just to play. — [arXiv:1402.5037](https://arxiv.org/pdf/1402.5037)
- The Morality Game, an online multiplayer platform for cooperation research, reports University of Michigan IRB approval and informed consent from all participants. — [arXiv:2606.24037](https://arxiv.org/pdf/2606.24037)
- Suri and Watts ran web-based networked public-goods experiments, an example of online behavioural experiments at scale. — [arXiv:1008.1276](https://arxiv.org/pdf/1008.1276)
- GDC 2017 "A Practical Guide to Doing Ethical Player Testing": consent should be ongoing, and very large incentives can lead participants to ignore risks. — [SlideShare GDC17](https://www.slideshare.net/slideshow/gdc17-a-practical-guide-to-doing-ethical-player-testing/72876770)
- An IRB protocol for an MTurk public-goods game flagged deception as the main review issue and was sent to full rather than expedited review. — [protocol (Google Docs)](https://docs.google.com/document/d/1QruzrqLESf3nF_LifyKFsc3FuFjpOHjsOj3kh0sH4js/export?format=pdf)
- oTree, an experiment framework, has public consent-page templates, showing standard practice for web-based economic experiments. — [oTree Hub consent example](https://s3.amazonaws.com/otreehub/browsable_source/1469e65f-95ac-4d51-a230-adf6ae37ae6c/intro/Consent.html)

### Inferences
- **Calibration loop.** Player bids and holding periods in a FOMO game could be used to estimate behavioural parameters, such as extrapolation weight and herding sensitivity, and to compare them with the NPC rules. That makes the game both an instrument and a validation testbed. It requires research consent that is separate from the game's terms of service, and a non-research mode for players who opt out (per arXiv:1402.5037).
- **Deception risk.** If players are not told that some "buyers" are NPCs running a FOMO model, IRBs may treat that as deception. Disclosing it up front avoids full review.
- **[UNVERIFIED, background knowledge]** Further leads: Castronova's 2001 EverQuest working paper "Virtual Worlds: A First-Hand Account of Market and Society on the Cyberian Frontier"; Bainbridge (2007), *Science*, "The Scientific Research Potential of Virtual Worlds"; von Ahn and Dabbish (2008, CACM), "Designing Games with a Purpose"; the Facebook emotional-contagion study controversy (Kramer et al., PNAS 2014) as an ethics cautionary tale. All need citation checks.

### Gaps
- No peer-reviewed paper was found that calibrates an ABM's agent parameters from game-player data. This likely exists in some form but was not located.
- GDPR and COPPA rules for analytics on web-game players were not researched.
- No sourced material on "games with a purpose" was retrieved this session.

---

## 4. Research-grade agent AI in games: LLM NPCs, cost and latency limits, and ways to make agents cheap

### Takeaway
Fully LLM-driven agents cost too much for a large web game. Park et al.'s 25-agent Smallville run is reported to have cost thousands of dollars over two simulated days. Recent work cuts cost 10 to 100 times by replacing repeated LLM calls with learned or rule policies and keeping the LLM for rare high-level reasoning or dialogue. For FOMO buyers, a closed-form rule-based demand function (research-grade ABM rules) is far cheaper and easier to reproduce than LLM agents. An LLM can be added optionally for flavour text or for distilling rules offline.

### Cited Findings
- Park et al. (2023), "Generative Agents": the Lyfe Agents paper reports that simulating 25 agents over two game days cost thousands of dollars in token fees. — [Lyfe Agents, arXiv:2310.02172](https://arxiv.org/html/2310.02172v1)
- Lyfe Agents reports running at 10 to 100 times lower computational cost than existing alternatives, mainly by relying less on the LLM, which also cuts latency. — [arXiv:2310.02172](https://arxiv.org/pdf/2310.02172)
- Affordable Generative Agents (Tencent) replaces repetitive LLM inference with learned policies to cut cost. — [arXiv:2402.02053](https://arxiv.org/html/2402.02053v2)
- A systematic mapping study of LLM-based NPCs names latency as a barrier to commercial adoption. The most common fix is switching to smaller models, which costs quality. Its scale example: 1M daily active users × 50 NPC exchanges = 50M API calls per day. — [arXiv:2611.05427](https://arxiv.org/pdf/2611.05427)
- A 2026 agent-systems survey recommends a split architecture: LLMs for dialogue, intent and goal reasoning, and small policies or controllers for real-time reactive decisions. — [arXiv:2601.01743](https://arxiv.org/pdf/2601.01743)
- TwinMarket (NeurIPS 2025 main track) uses LLM agents to simulate a stock market and reports emergent bubbles and recessions. It argues that rule-based ABMs struggle to capture the irrational factors behavioural economics emphasises. — [TwinMarket, NeurIPS 2025 proceedings](https://proceedings.neurips.cc/paper_files/paper/2025/hash/5bf234ecf83cd77bc5b77a24ba9338b0-Abstract-Conference.html)

### Inferences
- **Recommended architecture for a web game.**
  1. Write FOMO buyer agents as parameterised rules, for example demand = f(recent appreciation, neighbourhood desirability, peer purchase signals, budget). These are vectorisable, so thousands of agents per tick fit in a browser worker or a cheap server tick.
  2. Precompute or batch agent updates per market tick rather than per player action.
  3. Optionally use an LLM offline to generate or distil rule variants (TwinMarket-style behaviour, compressed into rules), or online only for rare narrative text ("Buyer Ana says she's worried she'll be priced out forever"), cached and templated.
- TwinMarket's claim that LLM agents capture irrationality better than rule-based ABMs is a counterpoint the paper must address. A rule-based FOMO model is defensible as transparent, reproducible and cheap. A comparison of LLM-distilled rules against hand-specified rules would itself be a publishable contribution.
- **[UNVERIFIED, background knowledge]** Inworld AI and NVIDIA ACE are commercial LLM-NPC stacks. NVIDIA ACE emphasises on-device small language models to cut latency. Pricing and latency figures were not retrieved.

### Gaps
- No pricing or latency data for Inworld or NVIDIA ACE was found.
- The exact cost figure in Park et al. (2023) was not checked in the original paper.

---

## 5. Design concerns: realism versus fun, gambling and loot-box regulation, multiplayer influence on NPC buyers, and exploitability

### Takeaway
The main regulatory risk is real-money purchase of randomised items whose contents can be transferred or cashed out. The Netherlands (2018) treats loot boxes as games of chance when content is random and items are transferable. Belgium (2018) treats paid loot boxes as gambling. A speculation game is safest if in-game currency cannot be bought or cashed out and property outcomes depend on a transparent market rather than paid random draws. Exploitability of deterministic FOMO rules, such as players pumping prices to dump on NPC buyers, is a real design risk. It is also a research opportunity because it mirrors manipulation of real markets.

### Cited Findings
- The Dutch Gaming Authority (April 2018) said a loot box is a game of chance if its contents are determined by chance and the items can be transferred. Offering one without a licence can lead to fines of up to €830,000. It also advised removing addictive elements such as near-miss effects. — [CMS Law: Loot boxes – a treasure trove of gambling regulatory issues](https://cms.law/en/int/publication/loot-boxes-a-treasure-trove-of-gambling-regulatory-issues)
- The Belgian Gaming Commission (April 2018) found that loot boxes paid for with real money or bought in-game currency qualify as games of chance under the Belgian Gambling Act. Its interpretation is broad and contested. — [CMS Law (same)](https://cms.law/en/int/publication/loot-boxes-a-treasure-trove-of-gambling-regulatory-issues)
- Caveat: the source is from 2018. Later enforcement and court rulings were not checked. — (ibid.)
- EVE's EBank episode (2009) shows that player-run speculative and financial institutions in games can collapse and leak into real-money markets. — [Engadget / EVE coverage](https://www.engadget.com/tag/eyjolfur-gudmundsson)

### Inferences
- **Regulatory design rules (inference):** (a) no real-money purchase of in-game currency used to speculate, or at least no cash-out or transferability; (b) no paid random boxes; (c) avoid near-miss and slot-machine presentation of price swings; (d) consider age-gating if prices are shown as "returns." **[UNVERIFIED, background knowledge: a Dutch court (Raad van State, 2022) overturned the KSA's fine against EA over FIFA packs; UK DCMS decided in 2022 not to legislate on loot boxes and to rely on industry self-regulation; check before citing.]**
- **Multiplayer influence.** If many players share one NPC buyer pool, coordinated players can create manufactured FOMO by bidding up prices and then selling into NPC demand. Possible mitigations: per-player instanced markets, NPC "cooling" rules (momentum decay, credit limits like LTV caps), detecting wash trades, and adding fundamentalist agents. Each mitigation can be framed as a policy intervention (macroprudential LTV limits, transaction taxes), which turns exploit fixes into research experiments.
- **Realism versus fun.** Real housing cycles last years. The game needs compressed time, legible signals (desirability heatmaps, buyer-sentiment meters), and hysteresis or buffering so crashes feel earned and not arbitrary. The Caesar III evolve/devolve flicker and the CS2 land-value complaints are the cautionary examples.

### Gaps
- Status of loot-box and simulated-gambling law in 2024 to 2026 (EU Digital Fairness Act proposals, UK, Australia classification rules for simulated gambling) was not verified.
- No academic paper on exploitability of ABM rules by human players in games was found.

---

## 6. Publication venues: scope, page limits, deadlines and the kinds of contribution each rewards

### Takeaway
The best fits depend on how the work is framed. A methods or ABM paper on FOMO buyer rules plus validation fits JASSS, the Social Simulation Conference (ESSA), WSC, or the computational-economics journals (JEDC, Computational Economics, JEBO for the behavioural angle). The game-as-system or player-study angle fits IEEE CoG, AIIDE, FDG and IEEE Transactions on Games. An LLM-agent or market-simulation angle fits ICAIF, AAMAS, and NeurIPS/ICML workshops such as the SocialAgent workshop on LLMs for social simulation, whose second edition is on 2026-12-14. Most 2026 conference deadlines have passed. The next targets are 2027 cycles.

### Cited Findings
**Games and AI venues**
- **IEEE CoG 2026**: Universidad Complutense de Madrid, 1–4 Sept 2026. Full technical papers due 17 Mar 2026, 8-page limit, double-anonymous review, camera-ready 28 May 2026. A second auxiliary-paper round closed 14 May 2026, and no deadlines were extended. — [CoG 2026 CFP](https://cog2026.fdi.ucm.es/cfp.html); [Connectionists CFP post](https://mailman.srv.cs.cmu.edu/pipermail/connectionists/2025-November/043750.html); [Auxiliary CFP](https://groups.google.com/g/proceduralcontent/c/AKIuDOukOVU)
- **AAAI AIIDE 2026** (22nd edition): Belo Horizonte, Brazil, 9–13 Nov 2026, its first edition outside the US and Canada. Abstracts were due 19 Jun 2026 and full papers 26 Jun 2026 (AoE), with notification 7 Aug 2026, via EasyChair. The special theme was "New Grounds." — [AIIDE 2026 CFP](https://sites.google.com/view/aiide2026/calls/call-for-papers); [Google Groups announcement](https://groups.google.com/g/proceduralcontent/c/ySgy2ubH9jQ)
- The Workshop on Automated Game Design (WAGD) at AIIDE 2026 is a possible lighter-weight venue. — [WAGD 2026](https://smshields.github.io/AIIDE-2026-WAGD/)

**AI in finance**
- **ACM ICAIF 2026**: submissions were originally due 2 Aug 2026 and extended to 9 Aug 2026. It is in person, and at least one author per paper must present. A third-party site lists an 8-page ACM-format limit, which was not confirmed against the official CFP (icaif2026.org). — [AIxIA mailing list](https://groups.google.com/a/aixia.it/g/aixia/c/XRlaI11uWuo); [aifin-worldwide list](https://groups.google.com/g/aifin-worldwide/c/zh7y9B-Gw-4); [myhuiban ICAIF](https://www.myhuiban.com/conference/3671?lang=en-us); [PaperPilot ICAIF 2026](https://www.getpaperpilot.com/deadlines/icaif-2026.html)
- ICAIF workshops, such as a "LLMs and Generative AI for Finance" workshop (3rd edition) and AI4DF (2025: 4 pages plus 2 for references, deadline 2 Oct 2025), accept short papers. — [AI4DF CFP](https://sites.google.com/view/ai4df/call-for-papers); [LinkedIn workshop post](https://se.linkedin.com/in/sina-molavipour)

**General AI**
- **IJCAI-ECAI 2026** main track CFP and an AI4Tech track exist. Dates were not extracted. — [IJCAI-ECAI 2026 CFP](https://2026.ijcai.org/ijcai-ecai-2026-call-for-papers-main-track/); [AI4Tech CFP](https://2026.ijcai.org/?p=2167)
- **AAAI-26 / IAAI-26** (applications track) CFP page. — [IAAI-26 CFP](https://aaai.org/conference/aaai/aaai-26/iaai-26-call/)

**NeurIPS and LLM social simulation**
- **SocialAgent: Second Workshop on Large Language Models for Social Reasoning and Simulation**, NeurIPS 2026, scheduled for 14 Dec 2026. Organisers include Alice Oh and Tim Rudner. — [NeurIPS 2026 workshop page](https://neurips.cc/virtual/2026/workshop/137570)
- NeurIPS 2025 hosted the "First Workshop on LLM Persona Modeling," which included an LLM-augmented agent-based simulation talk, and a keynote by Zhijing Jin on testing LLM cooperation in multi-agent simulations. — [NeurIPS 2025 keynote](https://neurips.cc/virtual/2025/136253); [NeurIPS 2025 oral](https://neurips.cc/virtual/2025/136254)
- A workshop series site, "Social Simulation with LLMs" (social-sim25), exists. Its venue affiliation was not confirmed. — [social-sim25](https://sites.google.com/view/social-sims-with-llms/social-sim25)
- TwinMarket at the NeurIPS 2025 main track shows that LLM market-bubble simulation can be accepted at a top ML venue. — [TwinMarket](https://proceedings.neurips.cc/paper_files/paper/2025/hash/5bf234ecf83cd77bc5b77a24ba9338b0-Abstract-Conference.html)

**Social simulation journals**
- **JASSS (Journal of Artificial Societies and Social Simulation)** publishes ABM across many fields, including systems of cities and adoption models. Guidelines, open-access terms and fees were not retrieved. — [JASSS keyword index](https://www.jasss.org/keywords.html); [RePEc listing](https://ideas.repec.org/s/jas/jasssj3.html)

### Inferences (venue fit, based on cited scope where available and background knowledge otherwise)
- **JASSS**: best for a rigorous ABM-methods paper (FOMO rule specification, ODD protocol, sensitivity analysis, stylised-fact replication). **[UNVERIFIED, background knowledge: diamond open access with no author fees, continuous submission, ODD documentation and code sharing are strongly encouraged.]**
- **JEDC / Computational Economics**: reward heterogeneous-agent models with formal analysis, calibration or estimation against housing data, and policy experiments such as LTV caps and taxes. **[UNVERIFIED]**
- **JEBO**: rewards behavioural mechanisms. Game-player data showing FOMO or extrapolation in a controlled environment could fit. **[UNVERIFIED]**
- **Journal of Housing Economics / Real Estate Economics**: need housing-specific empirical grounding. A game alone is unlikely to be enough without calibration to real price and transaction series. **[UNVERIFIED]**
- **AAMAS** (about 8 pages plus references, deadline usually October): agent design, mechanism or multi-agent-learning contributions. Its "Blue Sky" and demo tracks may suit the game system. **[UNVERIFIED]**
- **IJCAI / AAAI** (about 7 pages plus references; deadlines January and August respectively): novel AI methods. Pure ABM-in-game papers are a weak fit unless there is algorithmic novelty, for example LLM-to-rule distillation. **[UNVERIFIED]**
- **IEEE CoG** (8 pages, March deadline; verified above): game AI systems, player studies and simulation. A good fit for "FOMO NPC buyers as game AI" plus a player study.
- **AIIDE** (June deadline; verified above): AI in interactive entertainment, with an emphasis on systems that are deployed or deployable. A good fit.
- **FDG** (Foundations of Digital Games) and **IEEE Transactions on Games**: FDG for design-research framing; ToG as the journal version of CoG/AIIDE work. **[UNVERIFIED for limits and dates]**
- **ICAIF** (August deadline, about 8 pages; partly verified): market simulation, ABM for finance, LLM trading agents. A housing-market ABM fits if framed as asset-market simulation.
- **ESSA Social Simulation Conference** (usually September, extended abstracts or short papers) and **WSC** (Winter Simulation Conference; about 12 pages, deadline around April, with an agent-based simulation track): good early-stage venues with friendly reviewing of ABM methods. **[UNVERIFIED]**
- **NeurIPS / ICML workshops** (4 to 8 pages, non-archival, deadlines about 2 to 3 months before the conference): the fastest route for a "rule-based vs. LLM-based FOMO buyers" comparison. The SocialAgent workshop series is the most on-topic.
- **Suggested sequencing (inference):** a workshop paper (NeurIPS/ICML social-sim or ICAIF workshop), then a CoG or AIIDE system plus player study, then a JASSS or JEDC full ABM paper with calibration.

### Gaps
- Official page limits and 2027 deadlines for AAMAS, IJCAI, AAAI, FDG, ToG, ESSA SSC, WSC, JEDC, Computational Economics, JEBO, JHE and REE were not retrieved this session because of the tool-call budget and fetch restrictions.
- JASSS submission guidelines and open-access or fee terms were not confirmed.
- No complete list of 2025–2026 ICML or AAMAS workshops on LLM agents for economics was found, beyond the NeurIPS SocialAgent workshop and the 2025 persona-modelling workshop.
- 2027 CFPs for CoG, AIIDE and ICAIF had not been checked as of Dec 2026.
