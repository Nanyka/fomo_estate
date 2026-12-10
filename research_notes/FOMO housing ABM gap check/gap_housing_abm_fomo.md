# Adversarial novelty check: individual-level FOMO in housing and land-market ABMs (G1, G2)

**Method.** Research done 10 Dec 2026 by querying APIs directly with curl/Python:
- OpenAlex (`title_and_abstract.search` and relevance `search`, restricted to 2000–2026; abstracts rebuilt from `abstract_inverted_index`)
- arXiv API, plus full-text PDFs read with pdftotext
- Crossref
- Semantic Scholar (abstracts and citations; rate-limited at times)
- OpenAlex `cites:` filters, for forward-citation chasing of five seed papers × 12 keywords

**Hosts I could not reach.** link.springer.com, sciencedirect.com, osf.io and jasss.org were blocked (proxy 403). As a result:
- Several Springer and Elsevier papers were screened from title, metadata or TLDR only.
- The 2026 SocArXiv review could not be read in full.

**Reading-depth labels.** Each paper is labelled:
- **[FULL]** full text read (relevant sections);
- **[ABS]** abstract only;
- **[TITLE]** title and metadata only;
- **[R]** from background knowledge, not re-verified this session.

---

## Q0. Search log: what was searched, and how many hits were screened

### Takeaway
I ran about 70 distinct queries: 34 OpenAlex title/abstract queries, 20 OpenAlex relevance queries, 6 arXiv, 3 Crossref, 2 Semantic Scholar citation pulls, and 60 keyword-filtered forward-citation queries across 5 seeds. I screened roughly 1,500 titles. Only one housing ABM uses the label "FOMO" for an agent-level rule: Evans, Glavatskiy, Harré & Prokopenko (2021). In that paper the rule is seller-side, not buyer-side.

### Cited Findings

**OpenAlex, title/abstract search (2000–2026)**

| # | Query | Hits screened | Relevant hits |
|---|---|---|---|
| 1 | "fear of missing out" housing | 15 | Evans et al. 2021; two Taiwanese MRT-housing herding/FOMO survey studies (Cities 2026; CCU thesis); none are ABMs except Evans |
| 2 | "fear of missing out" "agent-based" | 7 | Evans et al. 2021; Park, Ryu & Webb 2023 (FOMO minority game, not housing); Stephan et al. 2025 crypto ABM |
| 3 | "fear of missing out" real estate | 8 | Korean YouTube "real-estate FoMO" surveys; Cities 2026 (Taiwan); no models |
| 4 | "agent-based" housing "social influence" | 6 | Evans et al. 2021 only |
| 5 | "agent-based" housing herding | 5 | Glavatskiy et al. 2021 |
| 6 | "agent-based" housing "peer effects" | 1 | 0 |
| 7 | "anticipated regret" housing | 4 | Housing Studies 2011 (empirical survey, China); no model |
| 8 | "agent-based" housing "social network" | 12 | 0 market-price ABMs with peer networks (retrofit/PV diffusion ABMs only) |
| 9 | "agent-based" housing bubble | 20 | Ge 2014, Ge 2017; Gangopadhyay 2013; Erlingsson et al. 2014; Gamal et al. 2024 |
| 10 | "agent-based" "real estate" bubble | 9 | same set |
| 11 | "agent-based" "land market" speculation | 0 | 0 |
| 12 | "agent-based" housing contagion | 2 | 0 relevant (financial contagion) |
| 13 | "agent-based" housing expectations heterogeneous | 10 | Park, Hong & Ryu 2024 (sugarscape); Tarne 2024 thesis |
| 14 | "keeping up with the Joneses" housing | 13 | Bellet 2017 (empirical); renovation spillovers (RSUE 2011); Minetti et al. 2019 (DSGE) |
| 15 | "bidding war" housing model | 5 | Ziengs 2019 Delft ABM (bidding strategy) |
| 16 | "panic buying" housing | 11 | 0 |
| 17 | housing "scarcity" urgency purchase | 7 | 0 |
| 18 | housing "fear of missing out" model | 8 | Evans et al. 2021 |
| 19 | regret "home purchase" | 3 | 0 |
| 20 | housing market "social interactions" simulation | 3 | 0 |
| 21 | "agent-based" housing market review | 15 | Vidanaarachchi et al. 2026 review; Prunetti 2019 |
| 22 | housing "epidemic" expectations | 51 | Burnside, Eichenbaum & Rebelo 2016 |
| 23 | housing "social dynamics" boom bust | 2 | Burnside, Eichenbaum & Rebelo |
| 24 | "agent-based" housing "preemption" | 0 | 0 |
| 25 | "agent-based" housing "relative wealth" | 0 | 0 |
| 26 | "agent-based" housing "status" | 34 | 0 |
| 27 | land market "agent-based" bidding | 19 | Filatova et al. (ALMA) 2009/2014; Magliocca CHALMS; agricultural land-auction ABMs |
| 28 | housing market "bifurcation" expectations | 8 | Campisi et al. 2018; Dieci & Westerhoff line |
| 29 | housing "fear of missing out" boom | 2 | 0 new |
| 30 | "agent-based" housing "overconfidence" | 0 | 0 |
| 31 | "agent-based" housing "momentum" | 3 | 0 |
| 32 | housing "rational herding" | 1 | 0 |
| 33 | "agent-based" housing "opinion dynamics" | 0 | 0 |
| 34 | "agent-based" housing "imitation" | 3 | 0 housing ABMs |

**OpenAlex, relevance search (top 25–30 screened each)**

| # | Query | Relevant hits |
|---|---|---|
| 35 | fear of missing out asset pricing model bubble | 0 housing models |
| 36 | FOMO bubble model theory | 0 (empirical retail-trading paper) |
| 37 | fear of missing out housing boom model | 0 |
| 38 | regret theory housing purchase timing model | 0 |
| 39 | anticipated regret real estate investment decision | survey studies only (regret aversion, information cascade) |
| 40 | relative wealth concerns house prices model | 0 |
| 41 | status consumption housing boom bust model | 0 |
| 42 | preemption real estate development cascades overbuilding | Lv & Fan 2015; Bulan, Mayer & Somerville (NBER 2006); real-options game papers |
| 43 | housing search competition buyers hot market model | search-theory papers (directed search; segmented search) |
| 44 | bidding wars housing market theory | Coles & Smith 2026 EER; Ziengs 2019 |
| 45 | housing lottery queue speculation China simulation | 0 |
| 46 | land market speculation agent-based model China | Beirut vacancy-tax ABM; Kuwait ABM; MR POTATOHEAD 2026 |
| 47 | social learning housing boom bust model | Kaplan et al. 2020 (macro) |
| 48 | sentiment contagion housing market model | Hong & Ryu 2023 |
| 49 | housing market Ising model social interaction phase transition | Becharat 2025 thesis; anti-herding (Canada) 2026 |
| 50 | house price bubble heterogeneous agents bifurcation social interactions | Martin, Schmitt & Westerhoff 2021; Ozbakan et al. 2018 |
| 51 | ABM housing market extrapolative expectations peer network | MR POTATOHEAD 2026 |
| 52 | ABM housing market behavioral finance psychological | Cokayne 2019 (Denmark); Carro et al. 2022 |
| 53 | land auction agent-based simulation bidding behavior | Liao et al. 2023 (Sci Rep); farmland-auction ABMs |
| 54 | housing panic buying scarcity simulation | Ozbakan et al. 2018 |

**arXiv, Crossref and Semantic Scholar**

| # | Query | Source | Hits screened | Relevant hits |
|---|---|---|---|---|
| 55 | all:"agent-based" AND all:housing | arXiv | 37 | 2009.06914 (Evans); 2004.07571 (Glavatskiy); 1606.00424 (Pangallo) |
| 56 | abs:"fear of missing out" | arXiv | 13 | 2009.06914; 2502.10666 (mean-field game; "household" = macro sector, not housing) |
| 57 | housing AND herding AND model | arXiv | 6 | 2004.07571 |
| 58 | "real estate" AND "agent-based" | arXiv | 10 | Evans; PolicySpace2 |
| 59 | housing AND "social influence" | arXiv | 6 | Evans |
| 60 | housing AND bubble AND agents | arXiv | 0 | 0 |
| 61 | "fear of missing out housing agent-based" | Crossref | 30 | 0 |
| 62 | "regret housing market simulation agents" | Crossref | 30 | JASSS 2014 search ABM (Beijing); JASSS 2020 LTV/DTI ABM; none with regret |
| 63 | "scarcity urgency home buyers model" | Crossref | 30 | 0 |
| 64 | Citations of Evans et al. 2021 | Semantic Scholar | 29 | Carro 2023; Gamal et al. 2024 JASSS; Park, Hong & Ryu 2024; none add buyer FOMO (titles) |
| 65 | Citations of Bailey et al. 2018 (JPE) | Semantic Scholar | ~40 filtered | Irwin & Livy 2026 (seller listing contagion, empirical); no ABMs |
| 66–125 | Forward citations of Geanakoplos et al. 2012; Burnside, Eichenbaum & Rebelo 2016; Evans et al. 2021; Glavatskiy et al. 2021; Ge 2017. Each filtered by {fear of missing out, regret, peer, social, herding, contagion, scarcity, urgency, bifurcation, imitation, envy, relative} | OpenAlex `cites:` | ~230 unique | Bolt et al. 2019; Minetti et al. 2019; Schaal & Taschereau-Dumouchel 2023; Dieci, Schmitt & Westerhoff 2025; Bayer et al. 2021; Axtell & Farmer 2025 JEL; Mutlu & Filatova 2026. "Regret", "urgency" (except the Evans self-link) and "envy" returned 0 citers for every seed. |

Sources for the table: [OpenAlex API](https://api.openalex.org/works); [arXiv API](https://export.arxiv.org/api/query); [Crossref API](https://api.crossref.org/works); [Semantic Scholar API](https://api.semanticscholar.org/graph/v1/paper/DOI:10.1007/s11403-021-00324-7/citations)

### Inferences
- The term "FOMO" almost never appears in housing-model titles or abstracts. The OpenAlex filtered citation sets returned **zero** citing papers containing "regret" or "envy" for any of the five seed ABMs. This is strong negative evidence for G1(a), but only at the title/abstract level.

### Gaps
- Not covered:
  - Google Scholar, SSRN full-text search, RePEc/IDEAS search;
  - Chinese-, Korean- and Japanese-language journals (CNKI, KCI);
  - conference proceedings without DOIs (e.g., the Social Simulation Conference, MABS).
- A paper that models regret or urgency inside the decision rule, without naming it in the abstract, would be missed. Examples: a bidding-war ABM with a "probability of losing" term, or a land-lottery queue model.

---

## Q1 (G1). Does any housing or land-market ABM model FOMO at the individual-buyer level, as (a) anticipated regret or peer-dependent missing-out utility, or (b) scarcity- or queue-driven urgency (fear of being preempted)?

### Takeaway
**Verdict: partially occupied.** The label "FOMO" and an agent-level FOMO rule already exist in one calibrated housing ABM: **Evans et al. 2021, JEIC**. But that rule acts on sellers' listing probability, driven by local submarket clearing speed. It does not touch buyers' bids or entry, and it is neither regret utility nor fear of preemption. The DC, Sydney and BoE-lineage models do carry an "urgency to buy" multiplier, but it grows mechanically with months since the household's last sale; it does not depend on scarcity. I found no housing or land ABM in which buyers bear anticipated regret relative to peers, or in which buyers bid up or enter earlier because they fear losing a scarce unit to competitors.

### Cited Findings

**The closest paper.** Evans, B.P., Glavatskiy, K., Harré, M.S., Prokopenko, M. (2021), "The impact of social influence in Australian real estate: market forecasting with a spatial agent-based model," *J. Economic Interaction and Coordination*, doi 10.1007/s11403-021-00324-7; arXiv 2009.06914. **[FULL]** — [arXiv](https://arxiv.org/abs/2009.06914); [DOI](https://doi.org/10.1007/s11403-021-00324-7)
- The abstract says the model "explicitly captures several social and economic factors that influence the agents' decision-making behaviour (such as fear of missing out, their trend following aptitude, and the strength of their submarket outreach)." — [arXiv](https://arxiv.org/abs/2009.06914)
- Section 4.3, "Spatial FOMO": they "introduce the 'fear of missing out' (FOMO) parameter, denoted by β, which modulates the probability of listing a dwelling situated in l_i by the number of recent sales in l_i … if a certain LGA becomes a popular location for selling a dwelling, the owners of dwellings in this LGA would not want to miss an opportunity to sell." The rule is p_list(l_i) = p_b + p_b·β·[f_li / mean(f) − 1], where f_li is the fraction of the LGA's dwellings currently listed. — [arXiv](https://arxiv.org/abs/2009.06914)
- The conclusion describes it as "a novel fear of missing out component which alters sellers decision-making behaviour." — [arXiv](https://arxiv.org/abs/2009.06914)
- Buyers' bid follows Axtell et al.: B = H·U_b·φ_b·I^φI / (φ_M + φ_H − h·ΔHPI).
  - U_b, "the urgency of a household to buy," equals 1, or exceeds 1 "by a term proportional to the number of months since the last sale."
  - h is aggregate trend-following on the city HPI.
  - So buyer behaviour carries no peer, regret or scarcity term. — [arXiv](https://arxiv.org/abs/2009.06914)
- **How it differs from G1.** The FOMO is (i) seller-side, (ii) a reduced-form listing-hazard modifier, (iii) not utility-based (no regret or reference point), and (iv) driven by local submarket liquidity, not by fear of being preempted for a scarce unit. The paper does "pinpoint the parameter thresholds, beyond which the resultant dynamics exhibit strong nonlinear responses," but it does this numerically through calibration and sensitivity analysis. It derives no analytical tipping condition. — [arXiv](https://arxiv.org/abs/2009.06914)

**Sydney model, herding paper.** Glavatskiy, K.S., Prokopenko, M., Carro, A., Ormerod, P., Harré, M. (2021), "Explaining herding and volatility in the cyclical price dynamics of urban housing markets using a large-scale agent-based model," *SN Business & Economics*, doi 10.1007/s43546-021-00077-2; arXiv 2004.07571. **[FULL, abstract and relevant sections]** — [arXiv](https://arxiv.org/abs/2004.07571)
- "Herding" here is "trend-following aptitude of the household agents (rational herding)" on the aggregate price index, combined with propensity to borrow.
- It uses the same time-since-sale urgency U_b.
- It has no peer network, regret or scarcity term. **No overlap** with G1(a) or G1(b) beyond the word "herding."

**DC model.** Geanakoplos et al. (2012), *AER P&P* 102(3):53–58, doi 10.1257/aer.102.3.53; and Axtell et al. (2014/2024 SSRN 4710928). **[R]/[ABS]**
- This is the origin of the bid equation with an urgency factor and HPA extrapolation. Leverage is the main driver.
- No peer, regret or scarcity FOMO. — [DOI](https://doi.org/10.1257/aer.102.3.53); [SSRN](https://doi.org/10.2139/ssrn.4710928)

**BoE lineage.** Baptista et al. (2016) BoE SWP 619; Carro et al. (2022, ICC); Carro (2023), "Taming the housing roller coaster," *JEDC*, doi 10.1016/j.jedc.2023.104753; Carro et al. (2023 JEDC); Tarne (2024 thesis, Groningen). **[TITLE]/[ABS]/[R]**
- Tarne's abstract says bid and ask prices respond to "income, wealth, credit access, and previous transaction prices, leading to boom-bust cycles driven by price expectations and household heterogeneity."
- Expectations are aggregate HPA extrapolation, and buy-to-let investors are split into trend-followers and fundamentalists.
- No peer, regret or scarcity FOMO. — [Tarne 2024](https://doi.org/10.33612/diss.930848106); [Carro 2023](https://doi.org/10.1016/j.jedc.2023.104753)

**UK ABM.** Gamal, Elsenbroich, Gilbert, Heppenstall & Zia (2024), "A Behavioural Agent-Based Model for Housing Markets: Impact of Financial Shocks in the UK," *JASSS*, doi 10.18564/jasss.5518. **[ABS]**
- Mortgage, buy-to-let and rental interactions, studied under interest-rate and LTV shocks.
- Despite the "behavioural" title, the abstract mentions no social or FOMO mechanism. — [DOI](https://doi.org/10.18564/jasss.5518)

**Sugarscape model.** Park, D., Hong, J., Ryu, D. (2024), "Heterogeneous expectations in the housing market: a sugarscape agent-based model," *J. Housing and the Built Environment*, doi 10.1007/s10901-024-10116-7. **[TITLE + TLDR only]**
- The Semantic Scholar TLDR says it "integrates houses into a Sugarscape model … and incorporates spatial factors into pricing."
- **Highest-priority unverified threat.** Two of the same authors (Park & Ryu) published a FOMO minority-game paper in 2023 (below). This paper could contain a FOMO-type expectation rule; its abstract was elided and Springer was blocked. — [Semantic Scholar](https://api.semanticscholar.org/graph/v1/paper/DOI:10.1007/s10901-024-10116-7)

**FOMO minority game.** Park, D., Ryu, D., Webb, R.I. (2023), "Fear of missing out and market stability: A networked minority game approach," *Physica A*, doi 10.1016/j.physa.2023.129420. **[TITLE]**
- A networked minority-game ABM with FOMO and a stability analysis. Generic market, **not housing or land**.
- Closest precedent for G2's style (FOMO leads to instability), but outside housing. Must be cited and distinguished. — [DOI](https://doi.org/10.1016/j.physa.2023.129420)

**Ge (2014, 2017).** Ge, J. (2017), "Endogenous rise and collapse of housing price," *CEUS*, doi 10.1016/j.compenvurbsys.2016.11.005; Ge (2014), "Who creates housing bubbles? An agent-based study," LNCS. **[TITLE]/[R]**
- [R] Speculative and naive agents with imitation of neighbours' price expectations, plus lenient lending.
- **Possible overlap with "belief contagion"** (a G2 behavioral channel), but not with regret or scarcity FOMO.
- Full text not read; check whether imitation is peer-to-peer. — [DOI](https://doi.org/10.1016/j.compenvurbsys.2016.11.005)

**Turkish ABM.** Ozbakan, Kale & Dikmen (2018), "Exploring House Price Dynamics: An Agent-Based Simulation with Behavioral Heterogeneity," *Computational Economics*, doi 10.1007/s10614-018-9850-5. **[TITLE]**
- A behavioral-heterogeneity ABM. An open-access PDF exists (gcris.iyte.edu.tr) but was not read. **Unverified.** — [DOI](https://doi.org/10.1007/s10614-018-9850-5)

**Dutch bidding-war ABM.** Ziengs, B. (2019), "Property Bidding War Strategies for the Dutch Housing Market Using an Agent-Based Model," TU Delft repository. **[ABS]**
- Buyer bidding strategies; only "initial overbidding on the list price results in a higher success rate" was confirmed.
- This is the closest buyer-side competition ABM. Overbidding is a fixed strategy, not regret- or scarcity-driven urgency, and there is no market-level boom-bust analysis. — [OpenAlex W2947910974](https://openalex.org/W2947910974)

**Flood-risk ABM.** Mutlu, A., Filatova, T. (2026), "Urban housing markets under flood risk: Modeling demand pressure, risk perception bias, and public interventions," *CEUS*, doi 10.1016/j.compenvurbsys.2026.102440. **[ABS]**
- A spatial ABM with "persistent scarcity" and exogenous "market demand pressure" plus biased risk perception.
- Scarcity enters as an aggregate demand/supply scenario, not as an individual fear of preemption. — [DOI](https://doi.org/10.1016/j.compenvurbsys.2026.102440)

**Land-market ABMs.**
- Filatova et al. (ALMA), "Empirical agent-based land market" (*CEUS* 2014, doi 10.1016/j.compenvurbsys.2014.06.007) **[TITLE]/[R]**: buyers and sellers adapt bid/ask to market excess demand (a "market pressure" markup). This is aggregate excess-demand adaptation, the closest land-ABM analogue to scarcity urgency, but not fear of preemption or regret. — [DOI](https://doi.org/10.1016/j.compenvurbsys.2014.06.007)
- Liao et al. (2023), "Boundedly rational bidding decision for land auctions," *Sci. Rep.*, doi 10.1038/s41598-023-41993-7 **[ABS]**: reference-dependent utility and winning-probability distortion of developers, which "increases as developer competition intensifies." This is a game-theoretic auction model, not an ABM, and it has no boom-bust dynamics. Its probability-weighting of winning under competition is a partial analogue of scarcity FOMO on the supply/developer side. — [DOI](https://doi.org/10.1038/s41598-023-41993-7)

**Peer-dependent housing utility outside ABMs.** Minetti, Peng & Jiang (2019), "Keeping up with the Zhangs and house price dynamics in China," *JEDC*, doi 10.1016/j.jedc.2019.103778. **[ABS]**
- "Housing consumption externalities" (keeping up with the community's home-ownership status) in an estimated DSGE. These "significantly increase house prices in the long run … and amplify their response to shocks."
- **This occupies G1(a)'s peer-dependent utility idea, but in a representative-agent DSGE, not an ABM.** It is about status consumption, not missing-out regret. — [DOI](https://doi.org/10.1016/j.jedc.2019.103778)

**Empirical micro-evidence that a G1 model could use.**
- Bellet (2017), "The Paradox of the Joneses": upward size comparison drives upscaling and new loans. [ABS] — [OpenAlex](https://openalex.org/W2584111407)
- Irwin & Livy (2026, *J. Housing Research*): "contagion effect" of neighbourhood listings, an 11–15% rise in listing likelihood. [ABS] This is empirical support for exactly the seller-side mechanism in Evans et al. — [DOI](https://doi.org/10.1080/10527001.2026.2750578)
- Housing Studies (2011), "Perceived Risk, Anticipated Regret and Post-purchase Experience in the Real Estate Market: The Case of China." [TITLE] — [DOI](https://doi.org/10.1080/02673037.2011.542098)
- Cities (2026), "Effects of herd behavior and fear of missing out on the intention to purchase residential units around MRT stations: Evidence from Taiwan." [TITLE] FOMO mediates the herding-to-purchase-intention link (from the CCU thesis abstract). — [DOI](https://doi.org/10.1016/j.cities.2026.107035)

### Inferences
- G1 as written ("no housing ABM models FOMO at the individual level") is **falsified in its broad form** by Evans et al. 2021, which models an agent-level "FOMO" parameter and calls it novel.
- The **narrower** G1 survives: no housing or land ABM models
  - (a) **buyer-side** anticipated regret or peer-relative missing-out utility, or
  - (b) **buyer-side** fear of preemption or queue/scarcity urgency that depends on competing buyers or local inventory.
- Existing "urgency" terms (Axtell et al., and the Sydney and BoE descendants) depend on time since the household's own last sale and on seller financial stress. They are not scarcity-driven.
- Confidence that the narrow G1 gap holds: **about 75%**. The main residual risks are three papers I could not read in full: Park, Hong & Ryu 2024; Ozbakan et al. 2018; and Ge 2017.

### Gaps
- Full texts not read: Park, Hong & Ryu 2024 (highest priority); Ozbakan et al. 2018 (an OA PDF exists); Ge 2017 CEUS; Park, Ryu & Webb 2023; Stephan et al. 2025 (crypto ABM with FOMO, SSRN 5118226); Coles & Smith 2026 (bidding wars, theory); Choi et al. 2025 (*The Winner's Curse in Housing Markets*, SSRN 5399525).
- Not searched: Chinese/Korean-language ABMs of pre-sale housing, housing lotteries ("摇号") or land auctions.

---

## Q2 (G2). Does any housing model separate "rational FOMO" (preemption or scarcity timing) from "behavioral FOMO" (regret, relative wealth, belief contagion) and derive a threshold or bifurcation condition for FOMO-driven boom-bust?

### Takeaway
**Verdict: confirmed gap, with closely adjacent prior work.** The pieces exist separately:
- analytical bifurcation conditions in behavioral housing models (Dieci & Westerhoff; Campisi et al.; Martin, Schmitt & Westerhoff);
- belief-contagion boom-bust in housing (Burnside, Eichenbaum & Rebelo);
- "rational herding" in housing ABMs (Glavatskiy et al.), which is really trend-following;
- rational preemption in real-estate development (Grenadier 1996; Lv & Fan 2015);
- herding-driven participation waves with derived conditions, for generic asset markets (Dieci, Schmitt & Westerhoff 2025; Schaal & Taschereau-Dumouchel 2023).

No paper combines a rational preemption channel and a behavioral regret/peer channel for buyers in one housing model and derives the tipping condition on their joint strength.

### Cited Findings

**Bifurcation analyses of behavioral housing models (no FOMO, no rational/behavioral split)**
- Campisi, Naimzada & Tramontana (2018), "Local and global analysis of a speculative housing market with production lag," *Chaos* 28, doi 10.1063/1.5024139. **[ABS]** They extend Dieci & Westerhoff (2012), where a "speculative housing market populated by heterogeneous interacting agents" shows "complicated dynamics through the occurrence of bifurcations." They "analytically and numerically explain the appearance of instability … providing conditions on the parameters that lead to a bifurcation." Channels are expectation rules (naive vs perfect foresight) plus a supply lag; no FOMO, regret or preemption. — [DOI](https://doi.org/10.1063/1.5024139)
- Martin, Schmitt & Westerhoff (2021), "Heterogeneous expectations, housing bubbles and tax policy," *JEBO*, doi 10.1016/j.jebo.2020.12.033. **[ABS]** "Investors switch between heterogeneous expectation rules according to an evolutionary fitness measure … We analytically show that our housing market model may produce endogenous boom-bust dynamics." This is the template G2 would extend, but its switching is profit-based, not FOMO or regret. — [Semantic Scholar record](https://api.semanticscholar.org/graph/v1/paper/DOI:10.1016/j.jebo.2020.12.033); [EconStor PDF](https://www.econstor.eu/bitstream/10419/214657/1/1690556269.pdf)
- Martin (2022), Bamberg doctoral thesis: four papers on a boundedly rational heterogeneous-investor housing model and its "steady state, its stability and out-of-equilibrium behavior." **[ABS]** — [DOI](https://doi.org/10.20378/irb-56642)
- Bolt, Demertzis, Diks, Hommes & van der Leij (2019), "Identifying booms and busts in house prices under heterogeneous expectations," *JEDC*, doi 10.1016/j.jedc.2019.04.003. **[TITLE]/[R]** An estimated fundamentalist/chartist switching model for 8 countries; finds parameter regions with explosive or bimodal dynamics. No FOMO, no rational preemption. — [DOI](https://doi.org/10.1016/j.jedc.2019.04.003)
- Hong & Ryu (2023), "Expectations and the housing market: A model of house price dynamics," *Bull. Econ. Res.*, doi 10.1111/boer.12408. **[ABS]** Adaptive and heterogeneous expectations generate "endogenous oscillation"; no FOMO or decomposition. — [DOI](https://doi.org/10.1111/boer.12408)

**Herding and participation-wave models with derived conditions (not housing)**
- Dieci, Schmitt & Westerhoff (2025), "Boom–bust cycles and asset market participation waves: Momentum, value, risk, and herding," *J. Evolutionary Economics*, doi 10.1007/s00191-025-00905-w. **[ABS]** Market entry depends on momentum, value, risk (and herding per the title). "We derive conditions under which endogenous asset market participation waves and co-evolving boom–bust cycles emerge." **This is methodologically the closest analogue to G2's threshold claim**, but for a generic asset market, without a rational-preemption channel or regret. — [DOI](https://doi.org/10.1007/s00191-025-00905-w)
- Schaal & Taschereau-Dumouchel (2023), "Herding through booms and busts," *JET*, doi 10.1016/j.jet.2023.105669. **[ABS]** "Rational investors decide whether to invest based on their private information and the investment behavior of others. Herd-driven boom-bust cycles arise endogenously." This is the canonical "rational herding generates boom-bust" result: a rational, information-based peer channel, but in a technology-investment business-cycle model, not housing, and not preemption or regret. — [DOI](https://doi.org/10.1016/j.jet.2023.105669)
- Park, Ryu & Webb (2023), *Physica A*: FOMO and market stability in a networked minority game. **[TITLE]** Generic market, not housing. — [DOI](https://doi.org/10.1016/j.physa.2023.129420)

**Belief contagion in housing (behavioral channel only)**
- Burnside, Eichenbaum & Rebelo (2016), "Understanding Booms and Busts in Housing Markets," *JPE*, doi 10.1086/686732. **[R]/[TITLE]** Optimistic and pessimistic views about long-run fundamentals spread through "social dynamics" (an epidemic-style contagion). Booms with or without busts depend on which view's confidence prevails. This is a pure belief-contagion channel, with no regret or preemption and no rational/behavioral decomposition. Thresholds come from contagion rates; I did not re-verify whether they are stated analytically. — [DOI](https://doi.org/10.1086/686732)
- Bayer, Geissler, Mangum & Roberts (2021), "Speculative Fever: Investor Contagion in the Housing Bubble," *AER*, doi 10.1257/aer.20171611. **[TITLE]/[R]** Empirical neighbour-to-neighbour contagion of novice-investor entry. Evidence, not a model with a threshold. — [DOI](https://doi.org/10.1257/aer.20171611)
- Bailey, Cao, Kuchler & Stroebel (2018), "The Economic Effects of Social Networks: Evidence from the Housing Market," *JPE*, doi 10.1086/700073. **[R]** Friends' house-price experiences shift individual expectations and purchase decisions. Empirical; its ~40 keyword-matched citers include no ABM implementing peer-network FOMO (S2 pull above). — [DOI](https://doi.org/10.1086/700073)

**Rational preemption in real estate (rational channel only, developer side)**
- Grenadier (1996), "The Strategic Exercise of Options: Development Cascades and Overbuilding in Real Estate Markets," *J. Finance*. **[R]** Rational preemption among developers produces development cascades and overbuilding. This is "rational FOMO" on supply, not buyers.
- Lv & Fan (2015), "Overbuilding and development cascades under irrational expectations," *Int. J. Strategic Property Management*, doi 10.3846/1648715x.2015.1073193. **[ABS]** Extends Grenadier (1996) "by further allowing for … irrational expectation for the strategic interaction amongst competing investors." **This is the only paper found that puts rational preemption and a behavioral (expectational) deviation in one real-estate model.** It differs from G2 on three counts:
  - it is developer-side, in a two-player real-options duopoly;
  - the behavioral component is heterogeneous growth/volatility beliefs, not regret or peer comparison;
  - there is no boom-bust bifurcation analysis. — [DOI](https://doi.org/10.3846/1648715x.2015.1073193)
- Coles & Smith (2026), "Bidding wars in the housing market: When directed search becomes stock-flow matching," *EER*, doi 10.1016/j.euroecorev.2026.105455. **[TITLE]** A rational buyer-competition (bidding-war) search model. It could supply the "rational scarcity" channel, but no behavioral FOMO is indicated. — [DOI](https://doi.org/10.1016/j.euroecorev.2026.105455)

**Sydney ABM thresholds (numerical only)**
- Evans et al. 2021 "pinpoint the parameter thresholds, beyond which the resultant dynamics exhibit strong nonlinear responses" for FOMO β, trend following h and spatial information α. This is found numerically through Bayesian-optimisation sensitivity analysis, with no analytical bifurcation condition and no rational/behavioral split. **[FULL]** — [arXiv](https://arxiv.org/abs/2009.06914)

### Inferences
- G2 is the stronger claim. The nearest neighbours each have one of the three ingredients:
  - a rational preemption channel (Grenadier; Lv & Fan; Coles & Smith);
  - a behavioral peer/contagion channel (Burnside, Eichenbaum & Rebelo; Evans; Minetti et al.);
  - an analytical tipping condition (Dieci & Westerhoff; Campisi et al.; Martin, Schmitt & Westerhoff; Dieci, Schmitt & Westerhoff 2025).

  None has all three for housing buyers.
- Be careful with the phrase "rational herding." Glavatskiy et al. use it for trend-following, and Schaal & Taschereau-Dumouchel for information-based herding. A G2 paper should define "rational FOMO" as preemption/option-value timing under scarcity so it is not conflated with either.
- Confidence that G2 is an open gap: **about 80%**.

### Gaps
- Not checked: Stephan, Fritzsch & Weiß (2025, crypto ABM, SSRN 5118226) full text, for a FOMO/rational split; and Dieci, Schmitt & Westerhoff 2025 full text, to see whether "herding" there includes a regret-type term.
- Abreu & Brunnermeier-type synchronization or timing-game bubble models applied to housing were not searched specifically.

---

## Q3. What do reviews and surveys of housing ABMs catalogue as behavioral mechanisms?

### Takeaway
Recent reviews and meta-models describe housing ABMs in terms of bid–ask matching, expectations (trend-following vs fundamentalist), credit and macroprudential levers, and spatial and segregation preferences. In the abstracts I could read, none lists FOMO, regret or scarcity urgency as a catalogued mechanism. That is consistent with the narrow gap.

### Cited Findings
- **Vidanaarachchi, Chandrashekeran & Stevenson (2026), "A Review of Agent-Based Models of Housing Markets," SocArXiv, doi 10.31235/osf.io/y5sek_v1.** [ABS] A systematic Web of Science review of **37 studies (2009–2024)**, synthesised by objectives, agent characteristics, market mechanisms, spatial representation, policy, calibration, validation and theory.
  - "decentralised, bid–ask market structures predominate"; "Behavioural realism and empirical calibration have advanced, but systematic validation … remains uncommon."
  - Policy levers covered: "macroprudential limits, zoning, taxation, transfers and short-term-rental regulation."
  - The abstract names no social-influence, FOMO or regret category. Full text blocked (osf.io). — [DOI](https://doi.org/10.31235/osf.io/y5sek_v1)
- **Parker, Idda, Detotto, Filatova, Ge, Huang, Innocenti, Magliocca (2026), "MR POTATOHEAD: Real Estate Market Edition," *Socio-Environmental Systems Modeling*, doi 10.18174/sesmo.18913.** [ABS] A meta-model template showing that six independently developed ABM real-estate market models (land and housing, incl. Filatova's and Ge's groups) "are special cases of a generalized meta-model." The motivating applications are environmental (flooding, carbon, heat islands). The abstract does not list peer or FOMO modules. — [DOI](https://doi.org/10.18174/sesmo.18913)
- **Axtell & Farmer (2025), "Agent-Based Modeling in Economics and Finance: Past, Present, and Future," *JEL*, doi 10.1257/jel.20221319.** [ABS] It lists "housing markets" among ABM's "substantial accomplishments," alongside clustered volatility, market impact and systemic risk. Full text not read; [R] its housing section centres on the DC and BoE models (leverage, LTV/LTI, trend-following buy-to-let). — [DOI](https://doi.org/10.1257/jel.20221319)
- Prunetti (2019), "Status and usefulness of Agent-Based Models in Economics as virtual laboratories: the case of land and housing markets models," HAL. [TITLE] — [OpenAlex](https://openalex.org/W4318425003)
- Other housing ABMs seen in the citation chase, all centred on credit and macroprudential policy with no FOMO in their abstracts [ABS]:
  - Cokayne (2019), Danish ABM: LTI/LTV non-linearities — [OpenAlex](https://openalex.org/W3005244875)
  - Tarne (2024) — [DOI](https://doi.org/10.33612/diss.930848106)
  - Gamal et al. (2024) — [DOI](https://doi.org/10.18564/jasss.5518)

### Inferences
- For positioning, the reviews support saying that behavioral content in housing ABMs is concentrated in expectation-rule heterogeneity (trend vs fundamental) and spatial/segregation preferences. Social-comparison and scarcity-urgency drivers of buyer timing are not a recognised module category.

### Gaps
- Full texts of the 2026 review, the MR POTATOHEAD paper and the JEL survey were not read, so their mechanism lists come from abstracts only.

---

## Final verdicts and defensible novelty wording

### Takeaway
- **G1: partially occupied.** Evans et al. (2021) already use an agent-level "FOMO" parameter in a calibrated housing ABM, but on the seller listing side. The narrow claim about buyer-level regret or preemption FOMO holds (about 75% confidence).
- **G2: confirmed gap.** No housing model decomposes rational (preemption/scarcity) and behavioral (regret, peer, contagion) FOMO and derives a tipping/bifurcation condition (about 80% confidence).

### Cited Findings
- Evans et al. 2021 seller-side "Spatial FOMO" β — [arXiv 2009.06914](https://arxiv.org/abs/2009.06914)
- Rational preemption plus irrational expectations, developer side, no bifurcation — [Lv & Fan 2015](https://doi.org/10.3846/1648715x.2015.1073193)
- Analytical boom-bust conditions with heterogeneous expectations, no FOMO — [Martin, Schmitt & Westerhoff 2021](https://doi.org/10.1016/j.jebo.2020.12.033); [Campisi et al. 2018](https://doi.org/10.1063/1.5024139); [Dieci, Schmitt & Westerhoff 2025](https://doi.org/10.1007/s00191-025-00905-w)
- FOMO plus stability in a non-housing ABM — [Park, Ryu & Webb 2023](https://doi.org/10.1016/j.physa.2023.129420)
- Peer-status housing externality in a DSGE — [Minetti, Peng & Jiang 2019](https://doi.org/10.1016/j.jedc.2019.103778)

### Inferences

**Wording to avoid:**
- "first housing ABM with FOMO" (falsified by Evans et al. 2021);
- "no housing model features social influence" (Evans; Burnside, Eichenbaum & Rebelo; Minetti et al.; Ge).

**Suggested G1 wording:**
> "To our knowledge, this is the first housing (or land) market agent-based model in which fear of missing out operates on the *buyer* side as an explicit individual decision component: anticipated regret relative to peers' realised gains, and/or urgency arising from the risk of being preempted for a scarce unit. Existing housing ABMs encode expectations through aggregate trend extrapolation, and the one prior 'FOMO' component (Evans et al., 2021) modulates *sellers'* listing probability in response to local sales activity."

**Suggested G2 wording:**
> "To our knowledge, no housing-market model separates a rational FOMO channel (preemption and option-value timing under scarcity) from a behavioral FOMO channel (peer-relative regret and belief contagion) and characterises analytically the threshold at which their combined strength tips the market into boom-bust dynamics. Prior work either derives bifurcation conditions for heterogeneous-expectation housing models without FOMO (Dieci & Westerhoff 2012; Campisi et al. 2018; Martin et al. 2021), models rational preemption only on the developer side (Grenadier 1996; Lv & Fan 2015), or models belief contagion without a rational counterpart (Burnside et al. 2016)."

**Must-cite list for the related-work section:**
- Evans et al. 2021
- Glavatskiy et al. 2021
- Park, Ryu & Webb 2023
- Park, Hong & Ryu 2024
- Burnside, Eichenbaum & Rebelo 2016
- Minetti et al. 2019
- Dieci & Westerhoff 2012 and Campisi et al. 2018
- Martin, Schmitt & Westerhoff 2021
- Dieci, Schmitt & Westerhoff 2025
- Schaal & Taschereau-Dumouchel 2023
- Grenadier 1996 and Lv & Fan 2015
- Bailey et al. 2018 and Bayer et al. 2021
- Irwin & Livy 2026

### Gaps
Before submitting, verify full texts in this order:
1. Park, Hong & Ryu 2024 (JHBE)
2. Ozbakan et al. 2018 (Comput. Econ.; OA PDF at gcris.iyte.edu.tr)
3. Ge 2017 (CEUS)
4. Park, Ryu & Webb 2023
5. Dieci, Schmitt & Westerhoff 2025
6. The Vidanaarachchi et al. 2026 review's table of mechanisms

Also run a CNKI search on 预售/摇号/土地拍卖 + 多主体仿真 + 恐慌/错失恐惧 (pre-sale / lottery / land auction + multi-agent simulation + panic / fear of missing out).
