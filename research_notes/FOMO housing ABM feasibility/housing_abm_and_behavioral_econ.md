# Housing/Land-Market ABMs and Behavioral Mechanisms behind FOMO, Herding, and Extrapolative Expectations

**Method note.** Research done Dec 2026 using web search (about 17 queries). Full-text fetches failed for ideas.repec.org, bankofengland.co.uk and faculty.sites.iastate.edu because those hosts are blocked in this session's network. So most details below were checked against abstracts and search-result extracts, not full papers.

**Labels.** Each claim carries one of two tags:
- **[V]** = verified in this session from a search result or abstract (source linked).
- **[R]** = taken from the researcher's own background knowledge and **not re-verified** in this session. Check these before citing.

---

## Q1. Main housing and land-market ABMs: decision rules, expectations, social influence, stylized facts, calibration

### Takeaway
The main housing ABMs are the Washington DC model, the Bank of England UK model and its descendants, Gilbert et al. (England), Erlingsson et al. (Iceland), Ge (2017), and Glavatskiy/Evans et al. (Sydney). Most of them build expectations through a **single aggregate trend-following term** (recent house price appreciation raises bids or investment demand). Leverage and credit are the main drivers in most of these models.

Explicit **peer-to-peer social influence or FOMO is rare**. The main exceptions are:
- the Sydney models (trend-following "rational herding" and social influence through spatial submarkets);
- non-ABM contagion models: Burnside, Eichenbaum & Rebelo; and heterogeneous-expectations switching models (Dieci & Westerhoff; Kouwenberg & Zwinkels; Bolt et al.).

No ABM found here models FOMO as anticipated regret relative to peers, or as scarcity- or queue-driven urgency.

### Cited Findings

**Washington DC housing ABM (Geanakoplos, Axtell, Farmer, Howitt et al.)**
- [V] Citation: Geanakoplos, J., Axtell, R., Farmer, J.D., Howitt, P., Conlee, B., Goldstein, J., Hendrey, M., Palmer, N., Yang, C.-Y. (2012), "Getting at Systemic Risk via an Agent-Based Model of the Housing Market," *American Economic Review P&P* 102(3): 53–58, doi 10.1257/aer.102.3.53. Working paper: Cowles Foundation DP 1852. — [EconPapers](https://econpapers.repec.org/RePEc:aea:aecrev:v:102:y:2012:i:3:p:53-58); [Cowles DP](https://cowles.yale.edu/sites/default/files/2022-08/d1852.pdf)
- [V] Main finding: the 1997–2007 boom and bust was "due in large part to changes in leverage rather than interest rates." The authors argue that systemic-risk monitoring needs a housing-market model. — [EconPapers](https://econpapers.repec.org/RePEc:aea:aecrev:v:102:y:2012:i:3:p:53-58)
- [R] How it works:
  - Households are drawn from micro data (IRS, census, HMDA, CoreLogic/MLS) for the DC metro area.
  - Buyers bid a price based on income and the mortgage terms available.
  - Sellers list at a markup over comparable sales, then cut the price with time on market.
  - The model is calibrated at roughly 1:1 scale to DC households.
  - Expectations play only a minor role; the leverage (LTV) channel does most of the work.
  - Fuller write-up: Axtell et al. (2014), "An Agent-Based Model of the Housing Market Bubble in Metropolitan Washington, D.C.," working paper.

**Bank of England UK housing ABM (Baptista et al. 2016) and its descendants**
- [V] Citation: Baptista, R., Farmer, J.D., Hinterschweiger, M., Low, K., Tang, D., Uluc, A. (2016), "Macroprudential policy in an agent-based model of the UK housing market," Bank of England Staff Working Paper No. 619. — [BoE](https://www.bankofengland.co.uk/working-paper/2016/macroprudential-policy-in-an-agent-based-model-of-the-uk-housing-market); [SSRN](https://papers.ssrn.com/abstract=2850414)
- [V] Findings:
  - A larger buy-to-let sector can amplify house price cycles and raise volatility.
  - A loan-to-income portfolio limit dampens the price cycle. — [EconPapers](https://econpapers.repec.org/paper/boeboeewp/0619.htm)
- [V] Follow-up: Carro, A., Hinterschweiger, M., Uluc, A., Farmer, J.D. (2022), "Heterogeneous effects and spillovers of macroprudential policy in a model of the UK housing market," BoE Staff Working Paper No. 976. — [BoE PDF](https://www.bankofengland.co.uk/-/media/boe/files/working-paper/2022/heterogeneous-effects-and-spillovers-of-macroprudential-policy-in-model-of-uk-housing-market.pdf)
- [V] A 2023 *Journal of Economic Dynamics and Control* paper (vol. 155) is titled "A high-resolution, data-driven agent-based model of the housing market." [R] I believe it is by Carro et al. and is the journal version of this line of work; I could not open the page to confirm. — [IDEAS](https://ideas.repec.org/a/eee/dyncon/v155y2023ics0165188923001446.html)
- [R] Decision rules in the BoE model (from memory; the full paper could not be fetched):
  - Households choose between owner-occupation and renting.
  - The desired purchase price is a multiple of income times a factor that rises with expected house price appreciation (HPA).
  - Expected HPA is a trend-following extrapolation of recent HPA.
  - Buy-to-let investors are split into "fundamentalist" types (rental yield) and "trend-follower" types (capital gains).
  - Sellers set an initial list price as a markup over the average price of similar-quality houses, then apply stochastic price reductions over time.
  - A double-auction-style matching clears the market each month.
  - Calibration uses Wealth and Assets Survey, Living Costs and Food Survey, Product Sales Database mortgage data, and Zoopla listings.
  - The model reproduces price cycles, the distribution of time on market, and the distributions of LTV/LTI ratios.
  - This trend-follower investor is the closest existing ingredient to "FOMO", but it reacts to the aggregate trend, not to peers.

**Gilbert, Hawksworth & Swinney (2009), England**
- [V] Citation: Gilbert, N., Hawksworth, J.C., Swinney, P. (2009), "An Agent-Based Model of the English Housing Market," AAAI Spring Symposium Technical Report SS-09-09, pp. 30–35. — [AAAI PDF](https://cdn.aaai.org/Symposia/Spring/2009/SS-09-09/SS09-09-007.pdf)
- [V] Households buy and sell; prices emerge from their trading; the model is used to study shocks. It is implemented in NetLogo, and Surrey describes its results as "purely illustrative." — [Surrey CRESS](https://cress.soc.surrey.ac.uk/housingmarket)
- [V] It was replicated in 2024 as an environment for reinforcement-learning policy responses ("Mitigating housing market shocks: an agent-based reinforcement learning approach…"). — [White Rose](https://eprints.whiterose.ac.uk/id/eprint/214772/1/Mitigating%20housing%20market%20shocks%20%20an%20agent-based%20reinforcement%20learning%20approach%20with%20implications%20for%20real-time%20decision%20support.pdf)
- [R] Decision rules:
  - Sellers set the asking price from the prices of nearby recent sales and cut it by a fixed percentage each period the house stays unsold.
  - Buyers can afford a mortgage that is a multiple of income.
  - The model has no explicit expectation formation.

**Erlingsson et al. (2014), Iceland**
- [V] Citation: Erlingsson, E.J., Cincotti, S., Stefansson, H., Sturluson, J.T., Teglio, A., Raberto, M., "Housing Market Bubbles and Business Cycles in an Agent-Based Credit Economy," *Economics: The Open-Access, Open-Assessment E-Journal* 8 (2014). — [CORE](https://core.ac.uk/download/61453449.pdf)
- [V] It is a macro ABM (the Eurace-family ICEACE model) with consumption-goods, labour, credit and housing markets. Households need mortgages to buy, and the housing market is non-spatial.
- [R] House prices form through a matching of bids and asks driven by wealth and income. Credit supply drives the boom.

**Ge (2017)**
- [V] Venue correction: the paper is **not in JASSS**. Citation: Ge, J. (2017), "Endogenous rise and collapse of housing price: An agent-based model of the housing market," *Computers, Environment and Urban Systems* 62: 182–198, doi 10.1016/j.compenvurbsys.2016.11.005. — [Leeds repository](https://eprints.whiterose.ac.uk/146363); [CoMSES](https://catalog.comses.net/publications/227388)
- [V] The decision rules are based on interviews with local real-estate agents and are set in the pre-GFC US context. The paper finds that lenient lending combined with speculation produces sharp price rises followed by collapse. — [Leeds](https://eprints.whiterose.ac.uk/146363)

**Sydney / Australia ABMs (Glavatskiy, Evans, Harré, Prokopenko)**
- [V] Glavatskiy, K.S., Prokopenko, M., Carro, A., Ormerod, P., Harré, M., "Explaining herding and volatility in the cyclical price dynamics of urban housing markets using a large-scale agent-based model," arXiv 2004.07571, later published in *SN Business & Economics* (2021). — [arXiv](https://arxiv.org/abs/2004.07571v1); [Springer PDF](https://link.springer.com/content/pdf/10.1007/s43546-021-00077-2.pdf)
  - [V] Price volatility before the peak comes from household agents' "trend-following aptitude ... (rational herding)" combined with their propensity to borrow.
- [V] Evans, B.P., Glavatskiy, K., Harré, M.S., Prokopenko, M. (2023), "The impact of social influence in Australian real estate: market forecasting with a spatial agent-based model," *Journal of Economic Interaction and Coordination* 18(1). It models social influence and imperfect spatial information, with submarkets represented as a graph. — [arXiv 2009.06914](https://arxiv.org/pdf/2009.06914); [IDEAS](https://ideas.repec.org/a/spr/jeicoo/v18y2023i1d10.1007_s11403-021-00324-7.html)
- [R] These models are adapted from the BoE model. "Herding" there means aggregate trend-following in the HPA expectation, not network contagion. **These are the closest prior art to a FOMO ABM.**

**Recent national ABMs (2023–2024)**
- [V] Wiegel & Yorke-Smith (2024): ABM of the Dutch (Amsterdam) housing market, *Real Estate* (MDPI). — [MDPI](https://www.mdpi.com/2813-8090/1/1/6); [TU Delft](https://starlab.ewi.tudelft.nl/papers/j48.pdf)
- [V] Lessnau (2023): master's thesis at UQO, adapting the English model to Canada. — [UQO](https://di.uqo.ca/1491/1/Lessnau_Tatiana_Alves_2023_memoire.pdf)

**Heterogeneous-expectations (HAM) housing models (low-dimensional, not full ABMs)**
- [V] Dieci, R., Westerhoff, F. (2016), "Heterogeneous expectations, boom-bust housing cycles, and supply conditions: A nonlinear economic dynamics approach," *JEDC* 71: 21–44, doi 10.1016/j.jedc.2016.07.011. — [EconPapers](https://econpapers.repec.org/RePEc:eee:dyncon:v:71:y:2016:i:c:p:21-44); [accepted manuscript](https://cris.unibo.it/retrieve/e1dcb338-3265-7715-e053-1705fe0a6cc9/DWhousing_Revised_full.pdf)
  - [V] A stock-flow model (prices, stock, rents) plus an investor expectation rule. It produces endogenous boom-bust cycles with long stretches of overvaluation and overbuilding.
  - [R] Investors switch between extrapolators and fundamentalists using a logit (Brock–Hommes) rule.
- [V] Bolt, W., Demertzis, M., Diks, C., Hommes, C., van der Leij, M. (2019), "Identifying booms and busts in house prices under heterogeneous expectations," *JEDC* (DNB WP 450). Estimated on 8 countries. Finds temporary, long-lasting bubbles amplified by trend extrapolation, with crashes reinforced by mean-reverting expectations. — [DNB WP 450](https://www.dnb.nl/media/imijkmty/working-paper-450.pdf); [UvA](https://pure.uva.nl/ws/files/36706678/1_s2.0_S0165188919300557_main.pdf)
- [V] Kouwenberg, R., Zwinkels, R.C.J. (2014), "Forecasting the US housing market," *International Journal of Forecasting* 30(3): 415–425. Short-term positive serial correlation is combined with long-term mean reversion, with weights that switch by recent forecast performance; it beats benchmarks out of sample. — [EconPapers](https://econpapers.repec.org/RePEc:eee:intfor:v:30:y:2014:i:3:p:415-425)
- [V] Kouwenberg & Zwinkels (2015), "Endogenous Price Bubbles in a Multi-Agent System of the Housing Market," *PLOS ONE*. Chartist/fundamentalist switching; the deterministic version generates boom-bust cycles endogenously. — [PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4479606/)

**Land-market ABMs**
- [V] Filatova, T., Parker, D.C., van der Veen, A. (2009), "Agent-Based Urban Land Markets: Agent's Pricing Behavior, Land Prices and Urban Land Use Change," *JASSS* 12(1): 3. — [JASSS](https://jasss.soc.surrey.ac.uk/12/1/3.html)
  - [V] Bilateral trade: buyer and seller form bid and ask prices, and the gains from trade are split.
  - [V] It reproduces the Alonso/von Thünen gradients and varies relative market power. "ALMA" is the model name.
  - [V] A coastal-city version appeared in *Canadian J. Agricultural Economics* (2009). — [UTwente](https://research.utwente.nl/en/publications/land-market-interactions-between-heterogeneous-agents-in-a-hetero-2/)
- [R] RHEA (Risks and Hedonics in an Empirical Agent-based land market) is Filatova's later model of coastal flood risk; see Filatova (2015), *Computers, Environment and Urban Systems*, and Magliocca et al. (2015) "CHALMS." Not verified in this session.
- [R] Land-market ABMs model bilateral bargaining and amenity or risk perception. They generally **do not** model speculative or extrapolative expectations.

**Carstensen**
- [Gap] No search result found a Carstensen housing ABM. [R] It is probably Carstensen, C.L. (2015), "An agent-based model of the housing market: steps toward a computational tool for policy analysis," MSc thesis, University of Copenhagen (Danish data, adapted from the DC model). Unverified.

### Inferences
- The standard "expectation module" in housing ABMs is: bid (or investor demand) rises with an extrapolation of aggregate HPA. FOMO in the colloquial sense (peers gaining while I miss out, scarcity, deadlines) is **not** modelled in any ABM reviewed.
- A novel contribution could add one or more of the following at agent level:
  - anticipated regret relative to a peer network;
  - network-local price information (in the style of Bailey et al.);
  - scarcity or queue signals in presale launches;
  - an endogenous switch between "wait" and "buy now".
- Such a model could then be calibrated against the BoE/Sydney model structure.
- HAM models (Dieci–Westerhoff, Bolt et al.) give a tractable benchmark. A FOMO ABM should show what agent-level heterogeneity and networks add beyond logit switching.

### Gaps
- I could not fetch the full BoE or DC papers, so the exact functional forms and parameter values (e.g., the HPA expectation coefficient, markdown rates) are unverified.
- The authorship of the 2023 JEDC "high-resolution" paper was not confirmed.
- No dedicated 2023–2026 survey of housing ABMs was found. The closest is a review of market clearing in land-use–transport models: Liu, Miller & Habib (2023), *J. Transport and Land Use*. — [JTLU](https://jtlu.org/index.php/jtlu/article/view/2268)
- Axtell & Farmer's survey "Agent-based modeling in economics and finance: past, present, and future" (*J. Economic Literature*, 2025?) was not checked [R].
- I found no 2024–2026 LLM-agent housing ABMs in these searches.

---

## Q2. Evidence for extrapolative/momentum expectations and social contagion in housing

### Takeaway
There is robust evidence that household house-price expectations extrapolate recent local and personally experienced price growth, and that these beliefs causally affect behaviour.
- Survey evidence: Case–Shiller.
- Experimental evidence: Armona–Fuster–Zafar.
- Experience-based evidence: Kuchler–Zafar.
- Social-network evidence: Bailey et al. (beliefs spread through friends' experiences).
- Theory: Glaeser–Nathanson (extrapolation) and Burnside–Eichenbaum–Rebelo (contagion of optimism) generate momentum and boom-bust patterns.

### Cited Findings

**Case, Shiller & Thompson (2012)**
- [V] Citation: "What Have They Been Thinking? Homebuyer Behavior in Hot and Cold Markets," *Brookings Papers on Economic Activity* Fall 2012: 265–315 (NBER w18400).
- [V] Data: surveys of recent buyers in 4 US metros in 1988 and annually 2003–2012.
- [V] Findings:
  - Buyers were generally well informed, and their short-run expectations, if anything, *underreacted* to annual price changes.
  - **10-year expectations** reached abnormally high levels relative to mortgage rates at the peak.
  - The 2005 turning point was associated with changing public understanding of bubbles. — [Brookings](https://www.brookings.edu/bpea-articles/what-have-they-been-thinking-homebuyer-behavior-in-hot-and-cold-markets/); [NBER](https://www.nber.org/papers/w18400)
- [R] Earlier work: Case & Shiller (1988), "The Behavior of Home Buyers in Boom and Post-Boom Markets," *New England Economic Review*, documents investment motives and "fear of being priced out" in boom cities. Also Case & Shiller (2003), "Is There a Bubble in the Housing Market?" *BPEA*.

**Glaeser & Nathanson (2017)**
- [V] Citation: "An extrapolative model of house price dynamics," *J. Financial Economics* 126(1): 147–170, doi 10.1016/j.jfineco.2017.06.012 (NBER w21037).
- [V] Buyers make an "approximating" error: they treat past prices as if they reflect only current demand. This error produces short-run momentum, mean reversion over about 5 years, and excess long-run volatility. — [NBER](https://www.nber.org/papers/w21037); [Kellogg](https://www.kellogg.northwestern.edu/academics-research/research/detail/2017/an-extrapolative-model-of-house-price-dynamics)

**Armona, Fuster & Zafar (2019)**
- [V] Citation: "Home Price Expectations and Behaviour: Evidence from a Randomized Information Experiment," *Review of Economic Studies* 86(4): 1371–1410, doi 10.1093/restud/rdy038 (NY Fed SR 798).
- [V] Findings:
  - One-year expectations follow short-term momentum but understate its strength.
  - Information on past price changes shifts expectations.
  - Expectations causally affect investment choices in an embedded portfolio task.
  - Long-run revisions do not reflect mean reversion. — [EconPapers](https://econpapers.repec.org/RePEc:oup:restud:v:86:y:2019:i:4:p:1371-1410.); [NY Fed SR798](https://www.newyorkfed.org/medialibrary/media/research/staff_reports/sr798.pdf)

**Kuchler & Zafar (2019)**
- [V] Citation: "Personal Experiences and Expectations about Aggregate Outcomes," *J. Finance* 74(5): 2491–2542, doi 10.1111/jofi.12819.
- [V] Findings:
  - Locally experienced house price changes shift expectations about *national* price changes.
  - Higher experienced volatility widens the distribution of expectations.
  - Extrapolation is stronger among less sophisticated respondents and is not explained by how informative the experience is. — [PDF](https://pages.stern.nyu.edu/~tkuchler/PDF/KuchlerZafar_Expectations.pdf); [EconPapers](https://econpapers.repec.org/RePEc:bla:jfinan:v:74:y:2019:i:5:p:2491-2542)

**Bailey, Cao, Kuchler & Stroebel (2018)**
- [V] Citation: "The Economic Effects of Social Networks: Evidence from the Housing Market," *J. Political Economy* 126(6): 2224–2276, doi 10.1086/700073.
- [V] Findings:
  - People whose geographically distant Facebook friends saw larger recent price gains are more likely to move from renting to owning, buy larger houses, and pay more for a given house.
  - Survey data show the channel runs through expectations. — [JPE](https://www.journals.uchicago.edu/doi/10.1086/700073)
- [V] Working-paper magnitudes (NBER w22258): a 5 pp larger friend HPA over 24 months goes with:
  - +3.1 pp probability of moving from renting to owning;
  - a 1.7% larger house;
  - 3.3% more paid for a given house;
  - a 7% larger down payment.
  - The effects aggregate to county prices and volume. Check the final JPE numbers before citing. — [NBER w22258](https://www.nber.org/papers/w22258)
- [R] A companion paper, Bailey, Dávila, Kuchler & Stroebel (2019), "House Price Beliefs and Mortgage Leverage Choice," *Review of Economic Studies*, finds that more optimistic friends' experiences change leverage choices, with the direction depending on the buyer.

**Burnside, Eichenbaum & Rebelo (2016)**
- [V] Citation: "Understanding Booms and Busts in Housing Markets," *J. Political Economy* 124(4): 1088–1147 (NBER w16734).
- [V] Mechanism:
  - Agents hold heterogeneous priors about long-run fundamentals and meet randomly.
  - Agents with tighter priors are more likely to convert others ("social dynamics", in the style of an epidemic).
  - Heterogeneity in beliefs alone cannot produce protracted booms; the social dynamics are needed.
  - Boom-bust episodes occur when the skeptics turn out to be right; booms without busts occur when the optimists are right.
  - The model produces "fads".
  - The contagion is embedded in a Piazzesi–Schneider-style search/matching model. — [Kellogg](https://www.kellogg.northwestern.edu/academics-research/research/detail/2016/understanding-booms-and-busts-in-housing-markets/); [NBER PDF](https://www.nber.org/system/files/working_papers/w16734/revisions/w16734.rev3.pdf)

**Shiller**
- [R] Shiller, R.J. (2017), "Narrative Economics," *AER* 107(4): 967–1004 (AEA Presidential Address).
- [R] Shiller, R.J. (2019), *Narrative Economics: How Stories Go Viral and Drive Major Economic Events*, Princeton University Press. It uses SIR epidemic models for narratives, and real-estate boom narratives are a chapter topic.
- [R] Shiller, *Irrational Exuberance* (3rd ed. 2015) covers housing feedback loops.

**Other related work [R]**
- Piazzesi & Schneider (2009), "Momentum Traders in the Housing Market: Survey Evidence and a Search Model," *AER P&P* 99(2): 406–411. A small share of optimistic "momentum" traders can drive prices in a search market. Highly relevant to agent-level FOMO.
- Kaplan, Mitman & Violante (2020), "The Housing Boom and Bust: Model Meets Evidence," *JPE* 128(9). Belief shifts, not credit, explain the bulk of the 2000s boom-bust.
- Adelino, Schoar & Severino (2018), "Dynamics of Housing Debt in the Recent Boom and Great Recession," *NBER Macroeconomics Annual*. Middle-income and investor participation.
- Chinco & Mayer (2016), "Misinformed Speculators and Mispricing in the Housing Market," *Review of Financial Studies*. Out-of-town second-home buyers behave like extrapolators.
- DeFusco, Nathanson & Zwick (2022), "Speculative Dynamics of Prices and Volume," *J. Financial Economics*. Short-term "flippers" enter during booms; volume leads prices.
- Soo (2018), "Quantifying Sentiment with News Media across Local Housing Markets," *Review of Financial Studies*. Housing news sentiment predicts prices.
- Bottan & Perez-Truglia, "Betting on the House: Subjective Expectations and Market Choices" (NBER w27412, 2020; published *AEJ: Applied* 2025?). A field experiment in which home-price expectations affect sellers' listing and timing decisions. The working-paper link appeared in search results. — [NBER w27412 PDF](https://www.nber.org/system/files/working_papers/w27412/revisions/w27412.rev1.pdf)

### Inferences
- The evidence supports three behavioral modules for a FOMO ABM:
  1. Extrapolation from local and personally experienced price growth (Kuchler–Zafar; Armona et al.).
  2. Belief transmission through social ties, including distant friends (Bailey et al.).
  3. Epidemic-style conversion of optimists and skeptics (Burnside et al.; Shiller).
- Bailey et al.'s magnitudes give empirical moments a network ABM could target.
- The Case–Shiller finding that **short-run** expectations underreact while **long-run** expectations overshoot is a caveat. A FOMO model should probably act on long-horizon or "now-or-never" beliefs, not only one-year HPA.

### Gaps
- I did not retrieve 2023–2026 updates, such as Kuchler, Piazzesi & Stroebel's *Handbook of Economic Expectations* chapter "Housing Market Expectations" (2023) [R]. Worth checking.

---

## Q3. Is "FOMO" formally defined in economics/finance?

### Takeaway
Yes, but formal definitions are few and recent. The clearest is Kaddouhah (2024, *Finance Research Letters*), which defines FOMO in decision-theory terms as **anticipated regret relative to a social peer group's choices**, building on regret-averse asset pricing.

Most other "FOMO" finance papers are psychometric or survey studies, mostly about crypto. The economic building blocks are well established:
- regret theory;
- relative-wealth and "keeping up with the Joneses" preferences, which can create herding and bubbles (DeMarzo–Kaniel–Kremer).

### Cited Findings
- [V] Kaddouhah (2024): "An Economic Definition of 'Fear of Missing Out' (FOMO)," *Finance Research Letters* vol. 63 (2024); Swansea University working paper 2023-01.
  - Agents' utility depends on their own anticipated regret **and** on the decisions of their social peer group.
  - It uses game-theoretic analysis and builds on the regret-averse asset market model of Qin (2015). — [IDEAS FRL](https://ideas.repec.org/a/eee/finlet/v63y2024ics154461232400374x.html); [Swansea WP](https://ideas.repec.org/p/swn/wpaper/2023-01.html); [Cronfa PDF](https://cronfa.swan.ac.uk/Record/cronfa65956)
  - [R] The author's full name is not confirmed here; check the spelling before citing.
- [V] Gerrans, P. et al. (2023), "Fear of missing out on cryptocurrency and stock investments: direct and indirect effects of financial literacy and risk tolerance," *Journal of Financial Literacy and Wellbeing* (Cambridge UP). FoMO is associated more strongly with owning, and intending to own, crypto than stocks. — [Cambridge](https://www.cambridge.org/core/journals/journal-of-financial-literacy-and-wellbeing/article/fear-of-missing-out-on-cryptocurrency-and-stock-investments-direct-and-indirect-effects-of-financial-literacy-and-risk-tolerance/59806F268F1A96B46BDFE23E68B244B5)
- [V] Jajoo & Baag (2025), IIM Kozhikode WP 640, "The Role of FOMO in Making Financial Decisions." Its content and formalism were not verified. — [IIMK](https://www.iimk.ac.in/uploads/publications/IIMKWPS640FIN202507.pdf)
- [V-weak] A Morningstar article reports a "Bonaparte" study linking high-FOMO periods to roughly 4% lower Sharpe ratios. I could not locate the original, so treat it as unverified. — [Morningstar](https://www.morningstar.com/markets/fomo-can-lead-lower-returns-dont-fall-it)
- [R] Psychology origin of the construct: Przybylski, Murayama, DeHaan & Gladwell (2013), "Motivational, emotional, and behavioral correlates of fear of missing out," *Computers in Human Behavior* 29(4): 1841–1848. Defines FoMO as "a pervasive apprehension that others might be having rewarding experiences from which one is absent," and provides the FoMO scale.
- [R] Building blocks in economics:
  - Regret theory: Bell (1982), "Regret in Decision Making under Uncertainty," *Operations Research*; Loomes & Sugden (1982), "Regret Theory," *Economic Journal*.
  - Qin, J. (2015), "A model of regret, investor behavior, and market turbulence," *Journal of Economic Theory* 160.
  - Keeping up with the Joneses: Abel (1990), *AER P&P*; Galí (1994), *J. Money, Credit and Banking*.
  - DeMarzo, Kaniel & Kremer (2008), "Relative Wealth Concerns and Financial Bubbles," *Review of Financial Studies* 21(1). Relative-wealth concerns make agents herd into a risky asset and can create bubbles. The closest formal analogue to "fear of falling behind."
  - Gómez (2007) and Roussanov (2010, *J. Finance*), on "Diversification and its discontents: idiosyncratic and entrepreneurial risk in the quest for social status."
  - Herding: Banerjee (1992), *QJE*; Bikhchandani, Hirshleifer & Welch (1992), *JPE* (informational cascades); Scharfstein & Stein (1990), *AER* (reputational herding).
  - Loss aversion in housing: Genesove & Mayer (2001), "Loss Aversion and Seller Behavior: Evidence from the Housing Market," *QJE* 116(4). Sellers facing nominal losses list higher and sell more slowly. This is a seller-side mechanism that fits naturally alongside buyer FOMO.
  - Peer and neighbour effects in housing: [R] Bayer, Mangum & Roberts (2021), "Speculative Fever: Investor Contagion in the Housing Bubble," *AER* 111(2). Neighbours of investors become investors themselves; direct evidence of investor contagion. Highly relevant.

### Inferences
- A rigorous FOMO agent rule could combine Kaddouhah's peer-relative anticipated regret with extrapolative beliefs and network information, plus a deadline or scarcity element. This specific combination does not appear in the housing ABM literature reviewed.
- Bayer, Mangum & Roberts (2021) and Bailey et al. (2018) provide micro-level empirical targets for such a model.

### Gaps
- No housing-specific formal FOMO model was found. Fuller literature on FOMO in crypto (2021–2025) was not compiled.

---

## Q4. Stylized facts a housing ABM should reproduce

### Takeaway
The core targets are:
- positive autocorrelation of price changes at 1–3 year horizons (momentum) and mean reversion over about 5+ years;
- excess volatility relative to fundamentals;
- price–volume correlation (volume leads prices);
- time on market that falls in booms and rises in busts;
- price dispersion for similar houses;
- seller loss aversion;
- boom-bust cycles amplified by leverage.

### Cited Findings
- [V] Momentum is stronger than standard theory can explain. Guren (2018), "House Price Momentum and Strategic Complementarity," *JPE* 126(3): 1172–1218, doi 10.1086/697207. Sellers' list prices respond to other sellers' prices (demand is concave in relative price); this amplifies momentum 2–3x in a calibrated search model. — [JPE](https://www.journals.uchicago.edu/doi/10.1086/697207); [WP PDF](https://people.bu.edu/guren/Guren_momentum.pdf)
- [V] Short-run momentum, about 5-year mean reversion, and excess long-run volatility are the targets of Glaeser & Nathanson (2017). — [NBER](https://www.nber.org/papers/w21037)
- [V] Bubbles amplified by trend extrapolation, with crashes reinforced by mean reversion, in 8 countries (Bolt et al. 2019). — [DNB](https://www.dnb.nl/media/imijkmty/working-paper-450.pdf)
- [V] Leverage drives booms and busts in the DC ABM. — [EconPapers](https://econpapers.repec.org/RePEc:aea:aecrev:v:102:y:2012:i:3:p:53-58)
- [R] Original sources for the other facts:
  - Momentum: Case & Shiller (1989), "The Efficiency of the Market for Single-Family Homes," *AER* 79(1).
  - Momentum and mean reversion: Cutler, Poterba & Summers (1991), "Speculative Dynamics," *Review of Economic Studies*.
  - Price–volume correlation: Stein (1995), "Prices and Trading Volume in the Housing Market: A Model with Down-Payment Effects," *QJE* 110(2); Ortalo-Magné & Rady (2006), *Review of Economic Studies*.
  - Time on market falls in booms: Krainer (2001), "A Theory of Liquidity in Residential Real Estate Markets," *J. Urban Economics*; Genesove & Han (2012), "Search and matching in the housing market," *J. Urban Economics*.
  - Overview of momentum, mean reversion and volatility: Glaeser, Gyourko, Morales & Nathanson (2014), "Housing dynamics: An urban approach," *J. Urban Economics* 81.
  - Seller loss aversion: Genesove & Mayer (2001).
  - Price dispersion and list-price dynamics: Merlo & Ortalo-Magné (2004), *J. Urban Economics*; Piazzesi, Schneider & Stroebel (2020), "Segmented Housing Search," *AER*.
  - Volume and speculators: DeFusco, Nathanson & Zwick (2022).
- [R] The BoE ABM validates against the time-on-market distribution, price-to-income ratios, and LTV/LTI distributions, as well as price cycles.

### Inferences
- A FOMO ABM should be validated on at least four facts: (i) the momentum and mean-reversion autocorrelation pattern; (ii) price–volume correlation and volume leading prices; (iii) countercyclical time on market and sale-to-list ratios; (iv) the share of investors and flippers rising late in booms (DeFusco et al.; Bayer et al.).
- FOMO should additionally generate observable signatures: bidding wars and sale-above-list, and faster presale absorption.

### Gaps
- Exact magnitudes (e.g., autocorrelation coefficients) were not retrieved in this session.

---

## Q5. Housing-specific features: illiquidity, search, supply, heterogeneity, leverage, presale/off-plan markets

### Takeaway
Housing is illiquid and search-based. Supply responds with a lag and is constrained in different ways by location. Goods are heterogeneous in quality and location, and buyers are heavily leveraged.

These features are why momentum persists:
- search frictions and strategic list pricing (Guren);
- supply elasticity shapes cycles (Dieci–Westerhoff; Glaeser et al.);
- leverage amplifies cycles (DC ABM; BoE).

Presale/off-plan markets dominate China (over 90% of new units in the 2010s). FOMO-driven off-plan buying is widely reported in Vietnam, but the academic evidence there is thin and much of it is news-based.

### Cited Findings
- [V] Supply conditions shape expectation-driven cycles: overbuilding during long overvaluation phases (Dieci & Westerhoff 2016). — [EconPapers](https://econpapers.repec.org/RePEc:eee:dyncon:v:71:y:2016:i:c:p:21-44)
- [V] Search frictions combined with strategic list pricing amplify momentum (Guren 2018). — [JPE](https://www.journals.uchicago.edu/doi/10.1086/697207)
- [V] Burnside et al. embed contagion in a search/matching housing model (Piazzesi–Schneider type). — [Kellogg](https://www.kellogg.northwestern.edu/academics-research/research/detail/2016/understanding-booms-and-busts-in-housing-markets/)
- [V] China presale: an NBER working paper (w32013) studies 2,330 unfinished residential projects in 2010–2017 and notes that **over 90% of residential units in mainland China were sold through presale in the 2010s**. — [NBER w32013 PDF](https://nber.org/system/files/working_papers/w32013/w32013.pdf)
- [V] Singapore presale: an AEA 2023 paper finds that presale prices tend to rise after launch and that new developers underprice their first projects. — [AEA 2023](https://aeaweb.org/conference/2023/program/paper/4dKFeKe2)
- [V-news] Vietnam: VnExpress, via International Investment, reports that in 2024–2025 apartments and land were often bought for quick resale. The rush is attributed to fear of missing out on further gains. The absorption rate fell to 31% from 70–80% a year earlier. — [International Investment](https://internationalinvestment.biz/en/real-estate/9052-vietnam-real-estate-the-price-boom-gives-way-to-a-slowdown.html)
- [V-news] Vietnam: lawmakers say off-plan buying makes prices surge. — [VnExpress](https://e.vnexpress.net/news/property/off-plan-home-buying-makes-prices-surge-lawmakers-4619733.html)
- [V-news] Vietnam: Hanoi apartment prices are cited as rising amid speculation. — [VietnamNet](https://vietnamnet.vn/en/hanoi-apartments-soar-to-12-500-m-amid-speculation-concerns-2447652.html)
- [V-news] Vietnam: HCMC listing prices are "hype-driven", but these are asking prices, not transaction prices. — [Vietnam News](https://vietnamnews.vn/society/1721595/hype-driven-apartment-prices-distort-hcm-city-market.html)
- [V] A 2026 VNU journal paper gives a qualitative comparison of China megacity bubbles with policy lessons for Vietnam. — [VNU](https://js.vnu.edu.vn/PaM/article/view/4471/4136)
- [R] Additional presale literature (unverified here):
  - Chan, Fang & Yang (2008), "Presales, financing constraints, and developers' production decisions," *J. Real Estate Research*.
  - Lai, Wang & Zhou (2004), "Sale before completion of development," *J. Real Estate Finance and Economics*.
  - Fang, Gu, Xiong & Zhou (2016), "Demystifying the Chinese Housing Boom," *NBER Macroeconomics Annual*. Documents very high price growth and buyers with low income relative to prices.
  - Glaeser, Huang, Ma & Shleifer (2017), "A Real Estate Boom with Chinese Characteristics," *J. Economic Perspectives*.
  - Deng, Tang, Wang & Wu (2022?), on Chinese presale and project-completion risk.
- [R] Supply elasticity: Saiz (2010), "The Geographic Determinants of Housing Supply," *QJE*. Glaeser, Gyourko & Saiz (2008), "Housing supply and housing bubbles," *J. Urban Economics*: bubbles are shorter but more intense where supply is inelastic.

### Inferences
- Presale/off-plan markets add FOMO-relevant mechanics that resale ABMs lack:
  - discrete launch events with limited allocations or queues;
  - small deposits, which give high effective leverage;
  - resale of purchase rights (flipping) before completion;
  - developer pricing strategy (underpricing to create a rush);
  - completion risk.
- An ABM of a presale market with peer-relative regret and network information would be largely new. No ABM of presale/off-plan FOMO was found in this search (absence of evidence, not proof).
- Vietnam's FOMO evidence is mostly journalistic. An empirical calibration would need transaction or absorption data from developers, brokers (e.g., CBRE, Savills, DKRA), or government sources.

### Gaps
- No peer-reviewed empirical study of FOMO specifically in Vietnamese presale markets was found.
- No ABM of presale or off-plan housing markets was found. Searches of Chinese-language literature were not performed.
- Recent work on land-market speculation in Vietnam ("sốt đất" land fevers, 2018–2022) was not covered.
