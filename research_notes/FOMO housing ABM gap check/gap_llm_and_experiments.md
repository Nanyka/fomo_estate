# Adversarial novelty check: LLM housing and land market simulations (G4), and peer-visibility FOMO experiments or games for housing-like purchases (G5)

Method note (Dec 10, 2026). I ran about 75 queries against the arXiv API, OpenAlex, Semantic Scholar (forward citations of EconAgent, Henning et al., SRAP-Agent, SimCity, Horton's Homo silicus and TwinMarket, plus one keyword search), and Crossref (to verify DOIs). Full texts were read for arXiv 2411.17724, 2501.09601, 2502.15800 and 2610.29330. Everything else was judged from the title and abstract (arXiv API, OpenAlex abstract index, or the Semantic Scholar abstract). These hosts were blocked by the proxy: hdl.handle.net, econpapers.repec.org, nber.org, osf.io and jasss.org. As a result, the Cornell thesis (Ma 2026) and the RePEc and NBER full texts were not read. The prior note `FOMO housing ABM feasibility/ai_agents_llm_rl.md` already covers Henning, Saxena et al., Ouyang & Sui, Lopez-Lira, TwinMarket, Garcia, SRAP-Agent and SimCity. Below they are only re-assessed against G4 and G5.

### Search log

| # | Query | Source | Hits screened | Relevant hits |
|---|---|---|---|---|
| 1 | housing AND "language model" AND agent | arXiv | 50 | 2 (SRAP-Agent; Dizaji 2411.17724) |
| 2 | "real estate" AND "large language model" AND simulation | arXiv | 1 | 0 |
| 3 | housing AND LLM AND simulation | arXiv | 20 | 3 (2411.17724, 2410.14152, 2607.27100) |
| 4 | "housing market" AND (LLM OR "generative agents") | arXiv | 6 | 0 (forecasting/datasets only) |
| 5 | housing AND "agent-based" AND "language model" | arXiv | 3 | 1 (2411.17724) |
| 6 | landlord AND LLM | arXiv | 3 | 0 (tenant forum NLP, legal) |
| 7 | rent AND "LLM agents" | arXiv | 3 | 1 (AgentMonopoly 2610.29330) |
| 8 | homebuyer / "home buyer" AND LLM | arXiv | 7 | 0 |
| 9 | "land market" AND agent | arXiv | 0 | 0 |
| 10 | "real estate" AND "agent-based" | arXiv | 10 | 1 (2607.25098 REIT ABM, rule-based) |
| 11 | "LLM agents" AND bubble | arXiv | 8 | 5 (asset-market LLM papers, already known) |
| 12 | "fear of missing out" | arXiv | 15 | 0 relevant to housing |
| 13 | "generative agents" urban economy | arXiv | 0 | 0 |
| 14 | metaverse AND land AND price | arXiv | 4 | 3 (2209.04385, 2202.03081, 2501.09601) |
| 15 | Decentraland | arXiv | 7 | 2 (2404.07533, 2501.09601) |
| 16 | "virtual land" | arXiv | 0 | 0 |
| 17 | "virtual economy" game "agent-based" | arXiv | 1 | 0 |
| 18 | rule-based + LLM agents + market + human | arXiv | 1 | 1 (TwinMarket) |
| 19 | LLM herding agents | arXiv | 18 | 3 (2610.30769, 2611.36764, 2512.11943; none housing) |
| 20 | "house price" AND LLM AND agents | arXiv | 1 | 0 (price prediction) |
| 21 | "real estate market" AND LLM | arXiv | 2 | 0 |
| 22 | housing multi-agent "large language" | arXiv | 11 | 1 (2411.17724) |
| 23 | abs:"housing market" AND abs:"agent-based", 2023-26 | arXiv | 1 | 0 |
| 24 | LLM "human participants" "market experiment" | arXiv | 1 | 1 (2505.07457) |
| 25 | humans "LLM agents" "same market" | arXiv | 1 | 1 (2502.15800) |
| 26 | residential location / residential generative agents / gentrification LLM / property market agents / rental LLM-based agents | arXiv (5 queries) | 4 | 0 |
| 27 | abs:housing AND "LLM agents" / "generative agent" | arXiv | 11 | 1 (2411.17724) |
| 28 | Monopoly AND LLM | arXiv | 9 | 1 (FinBoardBench 2605.27896) |
| 29 | human + LLM + hybrid asset market / experimental asset market LLM / learning-to-forecast LLM | arXiv (4 queries) | 9 | 3 (2505.07457, 2410.21280, 2604.18373) |
| 30 | large language model agents housing market simulation | OpenAlex | 40 (of 9,401) | 3 (Li ERES 2026; CoRenew; Ma 2026 thesis) |
| 31 | LLM agent-based model real estate | OpenAlex | 40 | 1 (MURENA, management only) |
| 32 | generative agents housing prices | OpenAlex | 40 | 1 (Rehan 2025 "Synthetic Ecosystems") |
| 33 | LLM agents rental market landlord tenant simulation | OpenAlex | 28 | 0 |
| 34 | large language model homebuyer decision | OpenAlex | 40 | 1 (Li ERES 2026) |
| 35 | laboratory experiment housing market bubble | OpenAlex | 32 | 2 (Bao & Hommes 2019; Hommes et al. 2021) |
| 36 | experimental housing market purchase timing | OpenAlex | 32 | 0 |
| 37 | fear of missing out experiment purchase decision | OpenAlex | 32 | 1 (Friederich et al. 2023 crypto) |
| 38 | scarcity cue limited availability others bought experiment | OpenAlex | 32 | 0 housing (consumer-goods surveys) |
| 39 | social proof peer purchases field experiment | OpenAlex | 32 | 1 (Tucker & Zhang 2011) |
| 40 | peer effects financial decisions randomized Bursztyn | OpenAlex + Crossref | 32 | 2 (Bursztyn et al. 2014; Ouimet & Tate 2020) |
| 41 | metaverse land prices herding / Decentraland LAND bubble / Sandbox virtual land NFT | OpenAlex (3 queries) | 96 | 7 (see Q3) |
| 42 | agent-based model calibrated online game data | OpenAlex | 32 | 0 |
| 43 | video game economy experiment virtual real estate | OpenAlex | 32 | 0 |
| 44 | herding experiment real estate investors | OpenAlex | 32 | 0 experimental |
| 45 | experimental real estate market Ikromov Yavas | OpenAlex + Crossref | 4 | 1 |
| 46 | relative performance info / social info others' trades / leaderboards asset market experiment | OpenAlex (2 queries) | 52 | 3 (Chmura et al. 2022; Hommes et al. 2021; tournament incentives) |
| 47 | clock games / endogenous-timing social learning experiments | OpenAlex (2 queries) | 52 | 3 (Brunnermeier & Morgan 2010; Drehmann et al. 2005; endogenous timing social learning 2015) |
| 48 | fear of missing out experimental asset market | OpenAlex | 26 | 2 (Friederich et al. 2023; Epelbaum 2025) |
| 49 | keeping up with Joneses experiment housing consumption | OpenAlex | 26 | 1 (van Rooij et al. 2024) |
| 50 | serious game housing market players / online game housing market players | OpenAlex (2 queries) | 52 | 0 |
| 51 | Second Life virtual land / EVE Online economy | OpenAlex (2 queries) | 52 | 0 relevant |
| 52 | virtual-world economy data ABM calibration players / ABM calibrated with lab data | OpenAlex (2 queries) | 52 | 2 (HSM microfoundations 2016; tax-compliance ABM calibrated on experiments) |
| 53 | NFT land FOMO investors / NFT herding | OpenAlex (2 queries) | 40 | 2 (Fridgen et al. 2024; 2026 network effects) |
| 54 | housing purchase survey/info experiment price expectations; info experiment home sellers | OpenAlex (2 queries) | 40 | 3 (Armona et al. 2019; Bottan & Pérez-Truglia 2025; Fuster et al. 2022) |
| 55 | panic buying housing experiment; housing search lab experiment; vignette homebuyers scarcity | OpenAlex (3 queries) | 50 | 1 (Zhang 2013 CNKI lab housing search) |
| 56 | social networks housing market friends; speculative fever contagion | OpenAlex (2 queries) | 34 | 2 observational (Bailey et al.; Bayer et al. 2021 AER) |
| 57 | metaverse land WTP / Sandbox location / Otherside-Axie land | OpenAlex (3 queries) | 50 | 3 (Nakavachara & Saengchote 2022; Saengchote et al. 2025; Ruggeri et al. 2024) |
| 58 | FOMO housing purchase intention / FOMO homeownership | OpenAlex (2 queries) | 26 | 0 |
| 59 | social information timing of purchase / queue / others bought | OpenAlex | 13 | 0 |
| 60 | Forward citations of EconAgent (264), Horton (702), TwinMarket (82), Henning (12), SimCity (4), SRAP-Agent (0 returned), filtered by housing/land/urban keywords | Semantic Scholar | 1,064 | 3 new (Yang et al. 2026 rural housing GABM; Vannier et al. 2026 SMARTscape-AI; Zeng et al. 2025) |
| 61 | Forward citations of Bao & Hommes 2019 (27) | Semantic Scholar | 27 | 0 new housing experiments with peer info |

## G4: Has a housing or land market been simulated with LLM buyer/seller agents, and has any study compared humans vs LLM agents vs rule-based agents in the same housing-like market?

### Takeaway
I found **no** published or preprint study that simulates a housing or land market with LLM buyer and seller agents in which prices form endogenously through trade, and no study comparing humans, LLM agents and rule-based agents in the same housing-like market. The space around it is filling up quickly in 2025-2026, though:
- LLM agents in public-housing allocation (SRAP-Agent).
- LLM housing valuation compared with panel data (Li 2026).
- LLM household housing decisions benchmarked against survey-calibrated and rule-based kernels (Yang et al. 2026).
- An LLM negotiation ABM for residential redevelopment validated against residents (CoRenew).
- A thesis describing a "multi-agent" Seoul housing-price simulation with simulated homebuyer behaviour (Ma 2026; method unverified).
- Toy house-trading in Concordia (Dizaji 2024).
- LLM property trading in Monopoly (AgentMonopoly, FinBoardBench).
- Human-vs-LLM comparisons in the same market design exist for stock-like SSW markets (Henning et al.) and learning-to-forecast (LtF) markets (del Rio-Chanona et al.), but not for housing.

Verdict for G4: **Partially occupied**. The literal claim "no LLM housing market simulation exists" survives only with careful wording. The three-way human/LLM/rule-based comparison claim is a confirmed gap in a housing market. It is partly done for asset markets, and for non-market housing decisions (Yang et al.).

### Cited Findings
- **Dizaji (2024), arXiv 2411.17724 (full text read).** Extends AI-Economist (MARL) and Concordia (LLM generative ABM) so agents can "build houses, trade houses, and trade house building skill" under different governing systems. Markets in the AI-Economist part are bid/ask order books for wood and stone (11 price levels). Houses are tiles built from resources. There is no housing price formation, no human data, no FOMO. It compares MARL vs LLM, not humans. — [arXiv 2411.17724](https://arxiv.org/abs/2411.17724)
- **SRAP-Agent: Ji et al. (2024), arXiv 2410.14152.** Integrates LLM agents into economic simulations of scarce-resource allocation, "using public housing allocation scenarios as a case study", with policy optimisation. It is an administrative allocation, not a price market. — [arXiv 2410.14152](https://arxiv.org/abs/2410.14152)
- **Li, Longtu (2026), "Large Language Models as Structural Housing Valuation Agents: Evidence from User-Cost Theory and UK Household Panel Data," ERES 2026.**
  - Prompts GPT-4o with household budget and financing narratives. Compares GPT-implied willingness to pay against Understanding Society 2010-2024 valuations.
  - GPT reproduces the user-cost relationship "with a systematically smaller elasticity". Its updates co-move with households "albeit with dampened magnitude". The author interprets GPT as "a frictionless optimizer".
  - It explicitly names "future agent-based simulations in real estate economics" as a use. That is a single-agent valuation study, not a market.
  - — [ERES 2026 DOI 10.15396/eres2026_013](https://doi.org/10.15396/eres2026_013)
- **Yang, Wang, Wu & Zhang (2026), "From housing decisions to built form: A generative-agent framework for rural settlement simulation," Frontiers of Architectural Research.** An LLM proposes one of six housing actions per household, a rule layer applies constraints, and an ABM updates dwellings and parcels.
  - Data: 724 survey records from the Yangtze River Delta; 331 held-out respondents.
  - Off-the-shelf and survey-anchored LLM kernels are **benchmarked against a survey-calibrated multinomial-logit kernel and a rule-based kernel**.
  - The survey-anchored LLM reached accuracy 0.547 vs MNL 0.577. All off-the-shelf models under-represent "exit".
  - It has no price market and no FOMO, but it is the closest analogue to the G4 "LLM vs rule-based vs human data" design in housing.
  - — [DOI 10.1016/j.foar.2026.10.007](https://doi.org/10.1016/j.foar.2026.10.007)
- **CoRenew: Zhang et al. (2026), arXiv 2607.25447.** An open-source LLM-agent platform simulating multi-stakeholder negotiation in multifamily residential redevelopment under policy combinations. Validated against survey responses of 324 residents and a nine-month observed negotiation. Collective-action bargaining, not a purchase market. — [arXiv 2607.25447](https://arxiv.org/abs/2607.25447)
- **Ma, Ziteng (2026), "A Multi-Agent Policy Simulation System for Housing Market Dynamics: Housing Price Prediction in Seoul Using Policy and Behavioral Data," Cornell eCommons (thesis).**
  - The abstract describes a "dynamic multi-agent strategic simulation system" integrating transaction data, policy text and "homebuyer behavior simulation". It was trained on 2013 data and validated on 2014.
  - The abstract does not say whether the agents are LLMs. Processing "policy text information" suggests NLP or an LLM component.
  - Full text not reachable (hdl.handle.net blocked). **This is the most dangerous unverified item for G4 and must be read before claiming novelty.**
  - — [OpenAlex W7161219289 / hdl 1813/122136](https://hdl.handle.net/1813/122136)
- **Rehan (2025), "Synthetic Ecosystems: Using Generative Agents to Simulate Urban Policy Outcomes in Virtual Cityscapes."** Generative-agent digital twin of an "Amsterdam Smart District" simulating "housing reforms", UBI and mobility. The abstract is vague and the venue is low-visibility. It is not a housing market with trading. — [DOI 10.65923/hkstgg68](https://doi.org/10.65923/hkstgg68)
- **Cai et al. (2026), arXiv 2607.27100.** Eight open-weight LLMs vs 843 human respondents in a US affordable-housing **survey experiment** (NIMBY support vs distance; owner vs renter).
  - Qwen 2.5 14B matched the aggregate owner-renter contrast (−0.242 vs human −0.285).
  - But the median model-to-human variance ratio was 0.099, and question order shifted the contrast by +0.367.
  - This is a human-vs-LLM housing comparison on attitudes, not market behaviour.
  - — [arXiv 2607.27100](https://arxiv.org/abs/2607.27100)
- **AgentMonopoly: Wu et al. (2026), arXiv 2610.29330 (full text read).** LLM agents "buy and trade properties", communicate and pay rent in Monopoly, across four model families. Persona prompts change words more than actions. The paper states there are "no human participants". — [arXiv 2610.29330](https://arxiv.org/abs/2610.29330)
- **FinBoardBench: Hu et al. (2026), arXiv 2605.27896.** Nine LLMs in Cashflow, Acquire and Monopoly. LLMs "tend to prioritize immediate asset acquisition over maintaining sufficient liquidity". This is a property-game, over-buying tendency, but a benchmark with no human comparison. — [arXiv 2605.27896](https://arxiv.org/abs/2605.27896)
- **Vannier et al. (2026), SMARTscape-AI, Ecological Modelling.** LLM role-playing agents for land-use transitions (sheep farming to forest). Comparisons with human surveys show LLMs "emulate rational decisions but exhibit ecological over-optimism and reduced behavioural heterogeneity". There is no land price market. — [DOI 10.1016/j.ecolmodel.2026.111731](https://doi.org/10.1016/j.ecolmodel.2026.111731)
- **Zeng et al. (2025), Earth System Dynamics 16:423.** LLM institutional (policy) agents inside an agent-based land-use model, benchmarked against no-policy and GA-optimal baselines. — [DOI 10.5194/esd-16-423-2025](https://doi.org/10.5194/esd-16-423-2025)
- **Henning, Ojha, Spoon, Han & Camerer (2025), arXiv 2502.15800 (full text read).**
  - Human sessions were run under "identical experimental conditions", with University students and staff plus Prolific participants, using instructions that mirror the LLM prompts. Results were compared with LLM-only and mixed-LLM markets.
  - The authors "advise caution in replacing human subjects with 'off-the-shelf' LLM agents".
  - It is an SSW stock-like asset, not housing. No rule-based arm was found in the text searched.
  - This is the closest template for the "humans vs LLMs in the same market" design.
  - — [arXiv 2502.15800](https://arxiv.org/abs/2502.15800)
- **del Rio-Chanona, Pangallo & Hommes (2025), arXiv 2505.07457.** LLM agents in Hommes-style positive and negative feedback LtF markets compared with human lab data. LLMs show bounded rationality but "less heterogeneity in behavior than humans". — [arXiv 2505.07457](https://arxiv.org/abs/2505.07457)
- **Yee & Koh (2026), arXiv 2602.01022.** 24,000 agent-scenario pairs show baseline LLMs have "attenuated loss aversion, weak herding". Profile-based calibration brings herding and extrapolation to benchmark magnitudes, and the calibrated parameters are embedded in an asset-pricing ABM. — [arXiv 2602.01022](https://arxiv.org/abs/2602.01022)
- **Liu et al. (2025), arXiv 2512.11943.** LLM agents in network-effect participation games show persistent "AI optimism", overestimating others' participation under strong network effects. This is relevant to peer-driven entry, but not housing. — [arXiv 2512.11943](https://arxiv.org/abs/2512.11943)
- **Non-LLM housing ABMs found in the same searches (rule-based only):**
  - Proskurovska & Morawski (2026), Housing Studies: a Swedish housing ABM on blockchain conveyancing. — [DOI 10.1080/02673037.2026.2638389](https://doi.org/10.1080/02673037.2026.2638389)
  - Passos et al. (2026), arXiv 2607.25098: a Brazilian real-estate fund (FII) artificial market with fundamentalist, speculator and noise agents. — [arXiv 2607.25098](https://arxiv.org/abs/2607.25098)

### Inferences
- **Defensible G4 wording:** "To our knowledge, no study has simulated a housing or land *market* — with endogenous price formation through bids/offers — populated by LLM buyer and seller agents, nor compared human participants, LLM agents and rule-based agents within the same housing-like market. Related work uses LLMs for housing allocation (SRAP-Agent), valuation (Li 2026), non-market household housing choices benchmarked against rule-based and survey-calibrated kernels (Yang et al. 2026), redevelopment negotiation (CoRenew), and board-game property trading (AgentMonopoly), and human-vs-LLM comparisons exist only for stock-like experimental asset markets (Henning et al. 2025; del Rio-Chanona et al. 2025)." Cite all of these. Reviewers will know some of them.
- The three-way comparison can no longer be pitched as methodologically new. Yang et al. (LLM vs rule-based vs survey-calibrated, in housing decisions) and Henning et al. (LLM vs humans in the same market) together cover the method. The novelty is the **conjunction**:
  1. a housing or land market with price formation;
  2. a FOMO or peer-visibility manipulation;
  3. humans, LLMs and rule-based agents in the same environment.
- Prior LLM evidence (Li 2026: dampened elasticity and "frictionless optimizer"; Garcia, from the prior note; Yee & Koh: weak herding) predicts that off-the-shelf LLM buyers will under-react to peer visibility. That is a testable, publishable hypothesis in itself.

### Gaps
- Ma (2026), the Cornell thesis, was not read; whether its agents are LLMs is unknown.
- Chinese-language venues (CNKI) and Korean venues were not searched for LLM housing simulations. CNKI search is not available via these APIs.
- SSRN was not searched directly; papers.ssrn.com search was not attempted. It is covered only indirectly through OpenAlex SSRN records.
- SRAP-Agent forward citations returned 0 from Semantic Scholar, possibly an indexing failure, so follow-ups to SRAP-Agent may be missed.

## G5: Has a game or lab experiment randomized the visibility of other buyers' purchases or scarcity information to identify peer-driven FOMO in housing-like purchase timing, and has an ABM been calibrated from player data on such decisions?

### Takeaway
I found no study that randomizes the visibility of other buyers' purchases, or scarcity cues, in a housing-like market and measures purchase *timing*. Each adjacent component exists separately:
- Housing-framed lab markets (Bao & Hommes 2019; Ikromov & Yavas 2012).
- Randomized peer-purchase information in financial decisions (Bursztyn et al. 2014).
- Randomized news to subsets of traders in bubble experiments (Hommes et al. 2021).
- Leaderboard or peer visibility in lab asset markets (Chmura et al. 2022).
- Randomized home-price information affecting seller timing in the field (Bottan & Pérez-Truglia 2025).
- FOMO appeals in crypto investment experiments (Friederich et al. 2023).
- Lab-calibrated heterogeneous-agent models (the heuristic-switching model, HSM, fitted to the housing LtF experiment).

Verdict for G5: **Confirmed gap for the conjunction**, with high-moderate confidence. The sub-claim "no ABM calibrated from player data" is **partially occupied**: HSM is a heterogeneous-agent model estimated on lab data from an experimental housing market (Bao & Hommes 2019), though without peer-visibility or FOMO treatments.

### Cited Findings
- **Bao & Hommes (2019), "When speculators meet suppliers: Positive versus negative feedback in experimental housing markets," JEDC 109:103730.**
  - Designs an "experimental housing market" (learning-to-forecast) varying supply elasticity.
  - Without endogenous supply, markets "exhibit large bubbles and crashes because speculators coordinate on trend-following expectations". Elastic supply stabilizes prices.
  - "Individual expectations and aggregate market outcome are well described by the heuristics switching model."
  - No peer-visibility or scarcity treatment, and the decision is a forecast, not purchase timing.
  - — [DOI 10.1016/j.jedc.2019.103730](https://doi.org/10.1016/j.jedc.2019.103730) (abstract via Semantic Scholar)
- **Ikromov & Yavas (2012), "Asset Characteristics and Boom and Bust Periods: An Experimental Study," Real Estate Economics.** A real-estate-framed experimental asset market (title and venue verified via Crossref; abstract not read). — [DOI 10.1111/j.1540-6229.2012.00333.x](https://doi.org/10.1111/j.1540-6229.2012.00333.x)
- **Zhang, Yang (2013), "Effects of Buyer Demand Information Transmission on Housing Search: An Experimental Study," Journal of Hunan University (Chinese).**
  - Lab housing-search experiment with three treatments varying how much buyer-demand information is transmitted to brokers.
  - No effect on earnings, search duration or price competition.
  - The information is buyer-to-broker, not about peers' purchases.
  - — [CNKI HNDX201307019](https://oversea.cnki.net/kcms/detail/detail.aspx?dbcode=CJFD&filename=HNDX201307019)
- **Bursztyn, Ederer, Ferman & Yuchtman (2014), "Understanding Mechanisms Underlying Peer Effects: Evidence From a Field Experiment on Financial Decisions," Econometrica.** A field experiment randomizing whether peers' asset purchases are observed or possessed, separating social learning from social utility. It is the canonical design for G5's identification strategy, in a financial-asset purchase, not housing. — [DOI 10.3982/ECTA11991](https://doi.org/10.3982/ECTA11991) (metadata verified; content from background knowledge)
- **Hommes, Kopányi-Peuker & Sonnemans (2021), Experimental Economics.** Large-group LtF bubbles. When prices deviate from fundamentals, "a random selection of participants receives news about overvaluation". Information contagion "may break the coordination on a bubble". It randomizes information to a subset, which is the methodological analogue of a visibility treatment. — [DOI 10.1007/s10683-020-09664-w](https://doi.org/10.1007/s10683-020-09664-w)
- **Chmura, Le & Nguyen (2022), JEBO.** A lab "social trading platform" with leaderboards. Traders imitate the highest wealth gainers even though gains are not due to skill. Yet "herd behavior does not produce more price bubbles". This is peer visibility in a lab asset market, not housing or timing. — [DOI 10.1016/j.jebo.2022.08.035](https://doi.org/10.1016/j.jebo.2022.08.035)
- **Brunnermeier & Morgan (2010), "Clock games: Theory and experiments," Games and Economic Behavior.** An experimental test of timing games about when to exit a bubble. This is the closest lab precedent for *timing* under strategic uncertainty about others. — [DOI 10.1016/j.geb.2009.09.005](https://doi.org/10.1016/j.geb.2009.09.005). (Treatment details of observable vs unobservable exits not verified in this session.)
- **Endogenous-timing social-learning experiments**, e.g., "A comparison of endogenous and exogenous timing in a social learning experiment" (J. Economic Interaction and Coordination 2015), and Drehmann, Oechssler & Roider (2005, AER) "Herding and Contrarian Behavior in Financial Markets: An Internet Experiment". These show the timing and herding literature exists in the abstract (no housing framing). — [DOI 10.1007/s11403-015-0156-6](https://doi.org/10.1007/s11403-015-0156-6); [DOI 10.1257/000282805775014317](https://doi.org/10.1257/000282805775014317)
- **Bottan & Pérez-Truglia (2025), "Betting on the House," AEJ: Applied.** Letters with randomized home-price information sent to 57,910 listing homeowners. A 1 pp rise in expectations reduced the 12-week selling probability by 2.63 pp. This is the closest randomized housing-*timing* study, but the information concerns prices, not peers' purchases, and it covers sellers, not buyers. — [DOI 10.1257/app.20230641](https://doi.org/10.1257/app.20230641)
- **Armona, Fuster & Zafar (2019), "Home Price Expectations and Behaviour: Evidence from a Randomized Information Experiment," RESTUD.** Randomized information on past and future home prices in a survey with hypothetical housing investment. — [DOI 10.1093/restud/rdy038](https://doi.org/10.1093/restud/rdy038)
- **van Rooij, Coibion, Georgarakos, Candia & Gorodnichenko (2024), "Keeping Up with the Jansens," NBER w32107.** An RCT telling Dutch households peers' average income or debt. There is "some evidence of reallocative 'keeping up with the Joneses'" toward durables, but the effects on spending are small. — [DOI 10.3386/w32107](https://doi.org/10.3386/w32107)
- **Friederich, Meyer, Matute & Palau-Saumell (2023), "CRYPTO-MANIA," Psychology & Marketing.** "Five studies including eight experiments": externally evoked FOMO appeals increase risky crypto investment, including repeated investment after losses, mediated by affect and moderated by impulsivity. FOMO manipulation is established for crypto, not housing. — [DOI 10.1002/mar.21906](https://doi.org/10.1002/mar.21906)
- **Epelbaum (2025), IJAIM.** n=412 retail investors randomized to a risk disclosure. Higher investment-FOMO raises the propensity to invest, and disclosures attenuate it. — [DOI 10.1108/ijaim-10-2024-0396](https://doi.org/10.1108/ijaim-10-2024-0396)
- **Tucker & Zhang (2011), Management Science.** A field experiment introducing popularity information on a wedding-vendor site. Narrow-appeal vendors gain disproportionately. This is the canonical "others chose X" visibility experiment, outside housing. — [DOI 10.1287/mnsc.1110.1312](https://doi.org/10.1287/mnsc.1110.1312)
- **Observational housing peer and contagion evidence (no randomization):** Bayer, Geissler, Mangum & Roberts (2021), "Speculative Fever: Investor Contagion in the Housing Bubble," AER. — [DOI 10.1257/aer.20171611](https://doi.org/10.1257/aer.20171611)
- **Consumer FOMO and scarcity literature.** Dozens of 2022-2026 survey or SEM papers on FOMO, scarcity and impulse buying in fashion and e-commerce (e.g., [J. Retailing & Consumer Services 2022](https://doi.org/10.1016/j.jretconser.2022.102948)). Searches found none on home purchase with a randomized peer-visibility treatment.
- **ABM calibration from experimental data.** HSM microfoundations were tested experimentally ([JEBO 2016](https://doi.org/10.1016/j.jebo.2016.06.002)). One tax-compliance ABM was calibrated on experimental data ([OpenAlex W2347009539](https://openalex.org/W2347009539)). I found no ABM calibrated from *video-game or online-game player* data on purchase decisions (queries 42, 50-52 returned nothing relevant).

### Inferences
- **Defensible G5 wording:** "Randomized peer-purchase information has been used to identify peer effects in financial purchases (Bursztyn et al. 2014), randomized information shifts housing-market timing in the field (Bottan & Pérez-Truglia 2025), and housing-framed laboratory markets reproduce bubbles that a heuristic-switching model fits (Bao & Hommes 2019). To our knowledge, no study combines these: a game or experiment that randomizes visibility of other buyers' purchases and/or scarcity signals in a housing-like market and measures purchase timing, then uses the resulting player-level data to calibrate an agent-based housing model."
- **Do not** claim "first ABM calibrated from experimental data". The Hommes school's HSM-on-LtF tradition, including a housing variant, pre-empts it. The novelty is calibrating **peer-visibility-dependent timing rules** from players, and doing so through a game rather than a lab.

### Gaps
- Treatment details for Brunnermeier & Morgan (observability of others' moves) and Ikromov & Yavas were not read.
- Korean and Chinese studies on housing "panic buying" or "영끌" with experiments were not searched in local-language databases.
- No dedicated search of marketing journals for "X people viewed or bought this property" experiments on real-estate portals (Zillow/Rightmove-style A/B tests). Such industry experiments may exist unpublished.

## Metaverse and virtual-land markets: do they undermine novelty, or can they serve as external validation data?

### Takeaway
Metaverse LAND markets (Decentraland, The Sandbox) have documented bubble, attention and new-entrant dynamics, observed from on-chain transactions. All the studies found are **observational econometrics**. None randomizes peer visibility, none uses LLM agents, and none calibrates an ABM. They **do not undermine** G4 or G5 novelty. They are a strong candidate **external validation dataset**: a fixed-supply, spatial, indivisible, transparent-ledger "land" market with a full boom-bust cycle in 2021-2022.

### Cited Findings
- **Kawai, Soska, Routledge, Zetlin-Jones & Christin (2025), "Anatomy of a Digital Bubble," arXiv 2501.09601 (full text read).**
  - Early Decentraland prices followed real-estate models (value decaying with distance from desirable areas).
  - Those models "stopped applying" when metaverse and NFT attention rose in 2021.
  - Most buyers were new entrants, many joining during the bubble. Early adopters supplied liquidity and earned about USD 10,000-15,000 per parcel, while late entrants typically lost about USD 1,000 per parcel.
  - Reddit submissions correlate with Google Trends at r=0.75, giving a usable attention proxy.
  - — [arXiv 2501.09601](https://arxiv.org/abs/2501.09601)
- **Saengchote (2022), arXiv 2209.04385.** Metaverse token and LAND prices correlate above 0.96, and token prices Granger-cause LAND prices (a wealth effect). — [arXiv 2209.04385](https://arxiv.org/abs/2209.04385)
- **Nakavachara & Saengchote (2022), Finance Research Letters 103089.** The unit of account affects willingness to pay in metaverse LAND transactions. — [DOI 10.1016/j.frl.2022.103089](https://doi.org/10.1016/j.frl.2022.103089)
- **Saengchote, Nakavachara & Xu (2025), J. Open Innovation 100625.** Difference-in-differences on 9,920 Sandbox transactions around new land releases.
  - Nearby parcels appreciate about 9%, decaying with distance.
  - The effect strengthens in "branded partner/celebrity waves".
  - It "wanes during a market-wide salience episode (Facebook rebranding to Meta)".
  - The authors conclude value concentrates "through attention-driven network externalities". This is quasi-experimental evidence on supply announcements and salience, which is relevant to scarcity cues.
  - — [DOI 10.1016/j.joitmc.2025.100625](https://doi.org/10.1016/j.joitmc.2025.100625)
- **Jha et al. (2024), IITP-VDLand dataset, arXiv 2404.07533.** A Decentraland parcel dataset combining characteristics, OpenSea trading history, Ethereum transactions and social-media interactions. The best price model reaches R²=0.825. Ready-made validation data. — [arXiv 2404.07533](https://arxiv.org/abs/2404.07533)
- **Fridgen, Kräussl, Papageorgiou & Tugnetti (2024), "Pricing dynamics and herding behaviour of NFTs," European Financial Management.** Herding in NFT markets (title and authors verified via Crossref; abstract not read). — [DOI 10.1111/eufm.12506](https://doi.org/10.1111/eufm.12506)
- **Ruggeri, Marella & Gabrielli (2024), Land.** Interviews and AHP with six metaverse-land investors rank "virtual land trading (buying to resell)" and day-trading as the most appealing strategies. Location and "proximity to famous neighbours" rank as key price drivers. — [DOI 10.3390/land13081135](https://doi.org/10.3390/land13081135)
- No metaverse-land study was found that used LLM agents, an ABM, or a randomized visibility treatment (queries 14-17, 41, 53, 57).

### Inferences
- Metaverse LAND is best framed as **external validation** for the project:
  - Fixed and announced supply.
  - Spatial premia.
  - Public transaction logs with wallet-level timing.
  - A clean 2021 attention shock (the Meta rebrand) and a documented new-entrant buying wave.
  - The ABM's FOMO channel should reproduce late-entrant net buying and the breakdown of distance-based pricing during attention spikes.
- A caveat to state: metaverse LAND is closer to a speculative crypto asset than to owner-occupied housing. It has no consumption value for most holders, no mortgages, 24/7 liquidity, and prices tied to tokens (correlation above 0.96 with MANA). It validates the *speculative, peer-driven* channel, not the owner-occupier channel.
- A second use: wallet-level purchase timing relative to neighbours' purchases and to social-media attention could give observational moments to target alongside game-based estimates.

### Gaps
- Otherside, Axie land and Earth2 were not specifically covered by the searches (one query returned nothing relevant).
- I did not verify whether any 2026 paper builds an ABM of Decentraland or Sandbox land. Searches found none, but the coverage of computer-science venues is imperfect.
