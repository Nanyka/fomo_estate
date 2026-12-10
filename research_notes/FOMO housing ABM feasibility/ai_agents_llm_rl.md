# AI-based economic agents (LLM, RL, learning/bounded-rational) in market simulations: bubbles, herding, housing

Method note: compiled Dec 2026 from web search results (about 20 queries). arxiv.org could not be fetched from this session's network, so arXiv paper details come from search-result abstracts and snippets, not full texts. Items marked "[background, not re-verified]" come from the researcher's prior knowledge and were not confirmed by a search in this session. Treat those as leads to check before citing.

## Q1. LLMs as simulated economic agents (Homo silicus and successors): claims and critiques

### Takeaway
The founding papers (2022-2024) show that LLMs reproduce the direction of many classic behavioural and economic results and can be given endowments, preferences and personas. Later work finds systematic distortions: hyper-accuracy, too little variance and homogeneity, sensitivity to prompt order, and correct signs with wrong magnitudes. These make "LLM = human subject" unsafe without calibration. The largest grounded effort, Park et al. 2024 (1,052 interview-based agents), reaches about 85% of human test-retest consistency on the GSS. Scale demonstrations (AgentSociety, 10k+ agents; Project Sid, 1,000+ agents) are self-reported and have not been independently replicated.

### Cited Findings
- **Horton (2023), with later versions by Horton, Filippas & Manning, "Large Language Models as Simulated Economic Agents: What Can We Learn from Homo Silicus?"** NBER WP 31122 / arXiv 2301.07543. It treats LLMs as implicit computational models of humans that can be given endowments, information and preferences and then studied in simulated scenarios. The authors concede each Homo silicus "is a flawed model" that can give responses "far away from what is rational or even sensical." — [NBER w31122](https://www.nber.org/papers/w31122); [arXiv 2301.07543](https://arxiv.org/pdf/2301.07543)
- **Aher, Arriaga & Kalai (ICML 2023), "Using LLMs to Simulate Multiple Humans and Replicate Human Subject Studies."** This paper introduces the "Turing Experiment," which simulates a representative sample rather than one person. Three of the four classic studies replicated. The fourth revealed a **"hyper-accuracy distortion"**: in newer GPT models (ChatGPT, GPT-4), most simulated participants gave perfectly correct estimates of obscure quantities. — [PMLR v202](https://proceedings.mlr.press/v202/aher23a/aher23a.pdf); [arXiv 2208.10264](https://arxiv.org/abs/2208.10264v5)
- **Manning, Zhu & Horton (2024), "Automated Social Science: Language Models as Scientist and Subjects."** NBER WP 32381 / arXiv 2404.11794. The LLM generates and tests hypotheses in silico using structural causal models, across negotiation, bail hearing, job interview and auction scenarios. The LLM predicts the **signs** of effects well but **not their magnitudes**. In the auction, its direct clearing-price predictions were inaccurate even though its simulations matched auction theory ("the LLM knows more than it can immediately tell"). — [NBER w32381](https://www.nber.org/papers/w32381); [arXiv 2404.11794](https://arxiv.org/abs/2404.11794)
- **EconAgent: Li, Gao, Li, Li & Liao (ACL 2024 long, pp. 15523-15536).** LLM households decide each month how much to work and consume, with memory and reflection modules. The authors claim the model reproduces inflation and unemployment phenomena "more reasonably" than rule-based or learning-based agents. Code: ACL24-EconAgent. — [ACL Anthology 2024.acl-long.829](https://aclanthology.org/2024.acl-long.829); [arXiv 2310.10436](https://arxiv.org/html/2310.10436v4)
- **Shapira, Madmon, Reichart & Tennenholtz, "Can LLMs Replace Economic Choice Prediction Labs? The Case of Language-based Persuasion Games."** arXiv 2401.17435 (ICLR 2025 listing; JAIR vol. 86, art. 37, 2026, DOI 10.1613/jair.1.21102). Choice-prediction models trained only on LLM-generated play predicted human choices well, sometimes better than models trained on human data. Capturing **history-dependent** decision patterns was key to that success. — [arXiv 2401.17435](https://arxiv.org/abs/2401.17435); [ICLR 2025](https://www.iclr.cc/virtual/2025/32171); [JAIR](https://jair.org/index.php/jair/article/download/21102/27341/57550)
- **Park et al. (2024), "Generative Agent Simulations of 1,000 People."** arXiv 2411.10109. Agents built from 2-hour interviews with 1,052 stratified US participants reproduced GSS answers at **85% of participants' own two-week test-retest accuracy**. They performed comparably on personality and experimental-outcome prediction. Interview grounding reduced accuracy gaps across racial and ideological groups compared with demographic-only persona agents. The agent bank is not public for privacy reasons (restricted API). — [arXiv 2411.10109](https://arxiv.org/abs/2411.10109); [Stanford HAI brief](https://hai.stanford.edu/policy/simulating-human-behavior-with-ai-agents); [GitHub genagents](https://github.com/joonspk-research/genagents)
- **AgentSociety (Piao et al. 2025, arXiv 2502.08691).** The authors report simulating more than 10k LLM agents and about 5 million interactions, studying polarization, spread of inflammatory messages and other social issues. — [arXiv 2502.08691](https://arxiv.org/html/2502.08691v1)
- **Project Sid (Altera.AL, Oct 2024, arXiv 2411.00114).** This report covers 10 to 1,000+ agents in Minecraft. It notes that earlier experiments had simulated only 25-50 agents. — [arXiv 2411.00114](https://arxiv.org/pdf/2411.00114); [GitHub](https://github.com/altera-al/project-sid)
- **Critiques and positions:**
  - Treating LLM outputs as random draws from a population distribution can be "deeply misleading."
  - Order dependence undermines the credibility of LLM-generated data. — [arXiv 2509.26080](https://arxiv.org/html/2509.26080v2)
  - Lack of diversity, meaning a failure to match the human population's variation, is a central critique. Bias is defined as systematic inaccuracy for particular groups. The position paper argues most studies use few of the available accuracy-improving methods but supports LLM simulations for pilots and exploration. — [Anthis et al., "Position: LLM Social Simulations Are a Promising Research Method," arXiv 2504.02234](https://arxiv.org/html/2504.02234v2)
  - One KIT paper describes an "uncanny valley": LLM agents can be more realistic than rule-based agents yet "recognisably unhuman." — [KIT publication](https://publikationen.bibliothek.kit.edu/1000191237/176486413)
  - A search summary reports one study finding LLM outputs more homogeneous than human participants' (exact source not isolated). — [arXiv 2502.16810](https://arxiv.org/html/2502.16810v5)
- **[background, not re-verified] Argyle, Busby, Fulda, Gubler, Rytting & Wingate (2023), "Out of One, Many: Using Language Models to Simulate Human Samples," Political Analysis 31(3).** This paper introduces "silicon samples" and "algorithmic fidelity," conditioning GPT-3 on demographic backstories to reproduce subgroup opinion distributions. — (search did not return it; DOI 10.1017/pan.2023.2)
- **[background, not re-verified] Park et al. (2023), "Generative Agents: Interactive Simulacra of Human Behavior," UIST 2023.** It introduced the memory stream, reflection and planning architecture with 25 agents in "Smallville."

### Inferences
- The recurring failure modes are hyper-accuracy, homogeneity and wrong magnitudes. These fall exactly where a FOMO study needs fidelity: irrational demand that is heterogeneous and sized correctly. Persona prompts alone are unlikely to be enough. Park et al. suggest grounding in individual data (interviews or survey responses) as the more credible route.
- The commonly cited critiques (WEIRD and Western-skewed training data, sycophancy and compliance with prompt framing, data contamination of famous experiments, closed-model deprecation hurting reproducibility, cost) are widely discussed. In this session they were verified only indirectly through the sources above.

### Gaps
- Argyle et al. and Park et al. 2023 details were not re-verified in this session.
- I did not retrieve dedicated papers quantifying the WEIRD bias of LLM respondents, e.g., Atari et al. "Which humans?" [background, not re-verified], or sycophancy in economic games.
- I did not find a source quantifying the reproducibility drift of LLM economic experiments across model versions.

## Q2. LLM agents in asset/financial markets: do they produce bubbles, herding, FOMO?

### Takeaway
The evidence is split and depends on the model and the design:
- In Smith-Suchanek-Williams (SSW 1988) style call markets, LLM-only markets price near fundamental value with muted bubbles. Henning et al. (Caltech, 2025) conclude LLM agents "do not replicate human market traders."
- In Hommes-style learning-to-forecast markets, newer work finds that some models form speculative bubbles, and that mixed-model markets are unstable (Saxena et al. 2026).
- Prompted speculative personas, or social-media channels (TwinMarket), can produce bubbles and herding.
- When FOMO is directly induced via attention shocks, GPT-4-family agents act hyper-rationally and buy less, even when told to feel FOMO (Garcia 2025/26).

So bubbles in LLM markets are mostly produced by persona prompts and the market environment, not by emergent emotion.

### Cited Findings
- **Henning, Ojha, Spoon, Han & Camerer (Caltech, 2025), "LLM Agents Do Not Replicate Human Market Traders: Evidence from Experimental Finance."** arXiv 2502.15800; v1 was titled "LLM Trading: Analysis of LLM Agent Behavior in Experimental Asset Markets"; listed at ICLR 2025 (workshop listing). In an SSW-style design, LLM markets price near fundamental value and show only a muted tendency toward bubbles; they are "more textbook-rational" than humans, who consistently bubble. The authors caution that LLM-only data may not substitute for human market behavior. — [arXiv 2502.15800v3](https://arxiv.org/html/2502.15800v3); [ICLR listing](https://iclr.cc/virtual/2025/33873)
- **Saxena, Pangallo, Hommes, Caccioli & del Rio-Chanona (Apr 2026), "Machine Spirits: Speculation and Adaptation of LLM Agents in Asset Markets."** arXiv 2604.18602. The setup has 6 agents over 50 periods, recreating Hommes et al. (2008) learning-to-forecast markets.
  - Behaviour varies widely across models. Low-capability models did not form bubbles and resemble heuristic-switching models.
  - Some LLMs form speculative bubbles that resemble human results.
  - Gemini-3-Flash shows theory-of-mind-like reasoning that raises profits but increases volatility.
  - In mixed-model markets, even advanced models fail to consistently stabilise prices. Bubbles form even when only a minority of agents naturally bubble.
  - The authors conclude LLM markets cannot generally be modelled with rational expectations. They coin "machine spirits": deviations from rational expectations driven by architecture, training data and reasoning constraints, not emotion.
  - — [arXiv 2604.18602](https://arxiv.org/html/2604.18602v1); [IDEAS](https://ideas.repec.org/p/arx/papers/2604.18602.html)
- **del Rio-Chanona, Pangallo & Hommes (2025), "Can Generative AI agents behave like humans? Evidence from laboratory market experiments."** arXiv 2505.07457. In the same framework, LLM markets show bounded rationality rather than strict rational expectations. — [arXiv 2505.07457](https://arxiv.org/html/2505.07457v1)
- **Ouyang & Sui (Apr 2026), "Dissecting AI Trading: Behavioral Finance and Market Bubbles."** arXiv 2604.18373. This uses an SSW-style open-call auction and links reasoning traces to prices. During bubbles, agents explicitly articulate momentum-chasing and "riding the bubble" strategies. Prompts that suppress specific biases significantly reduce bubble magnitude. — [arXiv 2604.18373](https://arxiv.org/pdf/2604.18373)
- **Lopez-Lira (2024/2025), "Can Large Language Models Trade? Testing Financial Theories with LLM Agents in Market Simulations."** arXiv 2504.10789. This uses a persistent order book with limit and market orders, partial fills and dividends, and prompt-defined heterogeneous agents (value, momentum, market maker, contrarian).
  - LLMs follow their assigned strategies consistently, and the simulations produce bubbles and underreaction.
  - Price discovery may be asymmetric: agents may correct undervaluation better than overvaluation.
  - The paper warns that agents built on the same foundation model may give correlated responses that amplify instability.
  - The README notes that small models (llama-3.1-8b) fail structured-output validation and recommends 70B+ models.
  - — [arXiv 2504.10789](https://arxiv.org/abs/2504.10789v1); [GitHub llm_trading_sim](https://github.com/alejandroll10/llm_trading_sim)
- **TwinMarket (Yang et al., Feb 2025, arXiv 2502.01506).** LLM investors use a belief-desire-intention (BDI) design and interact through a simulated social-media platform. The authors model herding and overconfidence and report that individual actions trigger group behaviours leading to bubbles and recessions. It is described as scalable. — [arXiv 2502.01506](https://arxiv.org/html/2502.01506v3)
- **Garcia (SSRN 5901742, Dec 2025, rev. Feb 2026), "Homo Silicus is Hyper-Rational: Why LLM Agents Fail to Replicate Attention-Driven Trading."**
  - The design uses 96 GPT-4-family agents in a staggered difference-in-differences setup, with attention shocks and viral social-media meme-stock signals while fundamentals are held fixed.
  - LLM agents **reduce** buying propensity by 11.67 pp (SE 4.92, p=.018), the opposite of humans.
  - They show a reversed disposition effect, selling losers 3:1 relative to winners.
  - **Even when explicitly prompted to exhibit FOMO**, they "rationally retreat" when attention shocks carry calculable costs.
  - — [SSRN 5901742](https://papers.ssrn.com/abstract=5901742); [slides "Too Smart to Be Human"](https://events.isi.edu/socalai-2026/socal-ai26-lt1-garcia-smart-human.pdf)
- **Herding:**
  - A 2026 Springer (J. Computational Social Science) study finds LLM agents show loss aversion with varying reference points, and herd behavior influenced by order-flow imbalances and leaderboards. — [Springer s42001-026-00465-4](https://link.springer.com/article/10.1007/s42001-026-00465-4)
  - Li et al. (arXiv 2602.07023, 2026) find only **partial** consistency between LLM agents' trading-style switching and behavioral-finance theories, herding included. — [arXiv 2602.07023](https://arxiv.org/pdf/2602.07023v2)
  - Federal Reserve FEDS 2025-090 (search snippet; authors given as Hansen & Lee) finds AI agents can herd "optimally" when guided toward profit maximization and carry some human-like biases. — [FEDS 2025-090](https://www.federalreserve.gov/econres/feds/files/2025090pap.pdf)
- **Hashimoto et al. (Simulacra Inc./U. Tokyo, arXiv 2510.12189), "Agent-Based Simulation of a Financial Market with Large Language Models."** Only metadata was retrieved. — [arXiv 2510.12189](https://arxiv.org/abs/2510.12189)
- **Applied LLM trading agents (performance-oriented, not behavioural-fidelity):**
  - The Ding et al. survey (arXiv 2408.06361) reviews 27 papers and splits them into "LLM as Trader" and "LLM as Alpha Miner." — [arXiv 2408.06361](https://arxiv.org/html/2408.06361v2)
  - FinMem uses layered memory and an adjustable character. A secondary review reports its return fell about 72% when rerun past the model's training cutoff, a look-ahead/contamination warning.
  - StockAgent: GPT agents behave more varied, while Gemini agents are more homogeneous and trend-following.
  - TradingAgents uses analyst, bull/bear researcher, trader and risk-team roles.
  - These three summaries come from survey snippets. — [Survey arXiv 2611.40358](https://arxiv.org/pdf/2611.40358)
- **Expectations:** "Simulating Macroeconomic Expectations using LLM Agents" (arXiv 2505.17648) and "Generative Agents and Expectations" (arXiv 2511.08604) apply LLM agents to expectation formation. Findings were not extracted. — [arXiv 2505.17648](https://arxiv.org/pdf/2505.17648v3); [arXiv 2511.08604](https://arxiv.org/html/2511.08604v1)

### Inferences
- Default, aligned LLMs lean toward the normative and fundamental answer, the "hyper-rational" pattern. Bubbles appear when one of three things holds:
  1. Agents are prompted with speculative or momentum personas.
  2. The task is forecasting with positive expectation feedback (Hommes LtF), where following trends is individually sensible.
  3. Agents receive social or peer signals (TwinMarket, leaderboards).
- So "FOMO" in LLM agents is currently an engineered input, not an emergent trait. A paper should say this openly and treat the FOMO channel as an explicit, measurable mechanism.
- Herding via a shared foundation model is a distinct, non-human mechanism (Lopez-Lira's correlated-response warning). It could be confounded with social herding unless model diversity is controlled.

### Gaps
- No full-text extraction of exact bubble metrics (RAD/RD, amplitude) for Henning et al., Saxena et al. or Ouyang & Sui, because arxiv.org was unreachable.
- I did not find a paper that directly compares LLM vs. rule-based vs. human subjects on the same FOMO manipulation in an asset market, beyond Garcia's LLM-vs-historical-human contrast.

## Q3. LLM agents in housing / real-estate simulation

### Takeaway
I found **no** published paper (through Dec 2026, in these searches) that simulates a housing or land market with LLM household or investor agents to study bubbles or FOMO. The nearest work covers LLM agents in public-housing allocation, urban macro simulations that include households but no explicit housing market, and LLM real-estate marketing agents. Housing ABMs with social influence and RL exist but use rule-based or RL agents, not LLMs. This is the clearest gap.

### Cited Findings
- **SRAP-Agent (arXiv 2410.14152):** an LLM-agent simulation for scarce-resource allocation policy, tested on **public housing allocation** scenarios, with genetic-algorithm policy optimization. — [arXiv 2410.14152](https://export.arxiv.org/pdf/2410.14152)
- **SimCity (arXiv 2510.01297, 2025):** a multi-agent urban economic simulation. Households live in residential buildings and work in productive buildings, alongside firms, a central bank and government, with labor, goods and financial markets. There appears to be no explicit housing price market. — [arXiv 2510.01297](https://arxiv.org/abs/2510.01297)
- **LLM real-estate marketing agent (arXiv 2510.18155, per search snippet):** claims to replicate homebuyer behavior using 50k+ real listings in a web platform. It does not model FOMO or bubbles. — [arXiv 2510.18155](https://arxiv.org/pdf/2510.18155v1)
- **GenWorld (arXiv 2606.27650):** "Empirically Grounded Urban Simulation Infrastructure for Scalable LLM-Agent Studies." It is infrastructure for urban LLM-agent studies (see Q5 for cost figures). — [arXiv 2606.27650](https://arxiv.org/pdf/2606.27650)
- **Non-LLM housing ABMs with social influence:** "The impact of social influence in Australian real-estate: market forecasting with a spatial agent-based model" (arXiv 2009.06914). — [arXiv 2009.06914](https://arxiv.org/pdf/2009.06914)

### Inferences
- An agent-level FOMO paper in a housing or land market with LLM, or LLM-distilled, agents appears novel as of Dec 2026, judging from these searches. The claim should be hedged ("to our knowledge"), since search coverage of 2026 preprints is imperfect.
- Housing differs from the stock setups above in ways that matter for FOMO and that no LLM paper tests:
  - Indivisible, illiquid assets.
  - Long holding periods.
  - Leverage and credit constraints.
  - Search frictions.
  - Spatial neighbour effects.
  - Owner-occupier vs. investor motives.

### Gaps
- I did not search Chinese-language or real-estate-journal venues (e.g., Journal of Housing Economics, Real Estate Economics) for LLM housing ABMs. A targeted search there is advised before claiming novelty.

## Q4. RL / multi-agent RL and learning agents in economic and market simulation

### Takeaway
MARL frameworks are mature for tax and policy design (AI Economist) and market microstructure (ABIDES / ABIDES-Gym). In housing, RL has been used for a **central-bank/policy agent** inside a rule-based housing ABM (Olmez et al. 2024), not for FOMO-prone households. RL traders trained with bubble experience tend to suppress bubbles. Learning agents can ride bubbles, but they do not naturally produce FOMO.

### Cited Findings
- **Zheng, Trott, Srinivasa, Parkes & Socher (2022), "The AI Economist: Taxation policy design via two-level deep multiagent reinforcement learning," Science Advances 8(18): eabk2607.** Agents and a social planner co-adapt. It recovers the theoretically optimal tax in one-step economies and improves welfare and the equality-productivity trade-off in dynamic economies. The Salesforce blog reports a 16% trade-off improvement (company claim). Code: salesforce/ai-economist. — [PMC9067926](https://pmc.ncbi.nlm.nih.gov/articles/PMC9067926); [Salesforce blog](https://www.salesforce.com/blog/ai-economist-science-advances/)
- **Amrouni, Moulin, Vann, Vyetrenko, Balch & Veloso (ICAIF 2021), "ABIDES-Gym."** This wraps the discrete-event multi-agent simulator ABIDES (ABIDES-Markets: a single exchange with many participants) in OpenAI Gym, with daily-investor and execution environments (JPMorgan). — [arXiv 2110.14771](https://arxiv.org/pdf/2110.14771); [GitHub abides-jpmc-public](https://github.com/purohitank/abides-jpmc-public)
- **Olmez, Heppenstall, Ge, Elsenbroich & Birks (2024), "Mitigating housing market shocks: an agent-based reinforcement learning approach with implications for real-time decision support," Journal of Simulation 18(6): 921-939.**
  - An RL central-bank agent sets mortgage interest rates inside a UK housing ABM that replicates Gilbert et al. (2009).
  - Its learned behaviour was conservative in sensitive scenarios.
  - Crashes are induced artificially to speed up learning on rare events.
  - — [White Rose eprint](https://eprints.whiterose.ac.uk/id/eprint/214772); [PMC11649216](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11649216/)
- **Ge (2017)** (cited via the Olmez et al. summary): housing bubbles and busts form endogenously from agent leniency and speculation, with no RL involved. — via [Olmez et al. PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11649216/)
- **RL traders in bubble markets (arXiv 2312.17472):** participants with enough bubble experience suppress bubble formation and shorten bubbles while staying profitable. — [ar5iv 2312.17472](https://ar5iv.labs.arxiv.org/html/2312.17472)
- RL market-making in simulated markets remains active, e.g., arXiv 2507.18680. — [arXiv 2507.18680](https://arxiv.org/pdf/2507.18680)
- **Learning and bounded-rational benchmarks.** The heuristic-switching model (Hommes) is the standard bounded-rational comparator. Saxena et al. 2026 find low-capability LLMs behave like heuristic-switching agents. — [arXiv 2604.18602](https://arxiv.org/html/2604.18602v1)

### Inferences
- Reward-maximizing RL households will tend to arbitrage away FOMO unless FOMO is put into the reward, e.g., regret or relative-wealth utility, or into the observation and belief update. That makes FOMO a modelling assumption, not a finding. The same applies to LLMs (Q2).
- Inverse RL or behavioural cloning from human data (lab sessions or game logs) is the principled way to get FOMO-prone policies. I found no housing application.

### Gaps
- I did not retrieve specific inverse-RL or imitation-learning papers that build behavioural financial agents from human trading data. This is a known area, but it went unsourced in this session.
- I did not find a published RL agent explicitly "learning to ride bubbles" in a housing market.

## Q5. Hybrid approaches, cost/latency at scale, and distillation into cheap policies

### Takeaway
Cost scales as agents × decision steps × per-call cost, which is prohibitive for real-time or large populations. Three remedies are emerging:
1. Archetypes: share one LLM call across a cluster of agents (AgentTorch "LLM archetypes").
2. Distillation or cloning of LLM decisions into low-parameter surrogate policies, validated on an EconAgent reimplementation.
3. Lookup and distilled policies with sub-microsecond inference (GenWorld).

Hybrid designs, where the LLM handles beliefs or narratives and a rule or utility layer handles actions, plus structured outputs, also cut failures and cost. For a game, distillation is essentially required.

### Cited Findings
- **LLM archetypes (Chopra et al., arXiv 2409.10568, AgentTorch):** agents are grouped into representative archetypes that share LLM-informed behaviour. This reproduces populations with far fewer queries than one LLM per agent. — [arXiv 2409.10568](https://arxiv.org/html/2409.10568v3)
- **Low-parameter surrogates of LLM societies (Research Square preprint rs-10346820):** each LLM agent is replaced by a low-parameter model fitted to a few hundred to a few thousand queries. This was validated on a reimplementation of **EconAgent** and seven other LLM simulations, reportedly for a few dollars, and then runs at any population size on a laptop. The key caveat: whether a surrogate works is decided before the run, mainly by what each agent perceives (its observation space). — [Research Square rs-10346820](https://www.researchsquare.com/article/rs-10346820)
- **GenWorld (arXiv 2606.27650):** 200,000 agents × 96 decisions/day ≈ **19 million inference calls per simulated day** with online LLMs. A distilled lookup policy runs at about **0.54 µs per query**. End-to-end timing across agent counts is still pending. — [arXiv 2606.27650](https://arxiv.org/pdf/2606.27650)
- **Staged Semantic Distillation (arXiv 2611.19299):** a low-compute non-LLM surrogate of a staged LLM agent in a market simulator that keeps the free-form semantic channel. — [arXiv 2611.19299](https://arxiv.org/pdf/2611.19299)
- **Structured outputs and model size:** Lopez-Lira's simulator requires structured outputs and function calls, and models below about 70B fail validation. This is a practical floor on cost and latency for reliable LLM traders. — [GitHub llm_trading_sim](https://github.com/alejandroll10/llm_trading_sim)
- **Belief-desire-intention layering:** TwinMarket structures LLM investors into belief, desire and intention stages. This is a hybrid of belief formation and decision. — [arXiv 2502.01506](https://arxiv.org/html/2502.01506v3)
- **Directional vs. magnitude:** Manning et al. show LLMs get effect signs right but not sizes. This argues for using LLMs to generate behavioural rules or beliefs, then calibrating magnitudes to human or market data. — [NBER w32381](https://www.nber.org/papers/w32381)

### Inferences
- A feasible game or ABM pipeline:
  1. Use an LLM, or interview-grounded agents à la Park et al., to elicit belief updates and buy/wait decisions across a grid of states: price trend, neighbours buying, media narratives, affordability.
  2. Fit a low-parameter FOMO policy, e.g., logit on social-signal intensity × trend × wealth.
  3. Run that cheap policy in-game.
  4. Spot-check it against live LLM calls and human players.

  The surrogate literature suggests this is cheap and that observation-space design is the critical choice.
- Because game players can supply human-subject data, the same environment could produce a three-way benchmark: human players vs. LLM agents vs. distilled or rule-based agents.

### Gaps
- The surrogate and GenWorld papers are unreviewed preprints, and their accuracy at scale is unsettled.
- I found no published per-agent-step dollar or latency benchmarks specific to economic ABMs beyond GenWorld's call-count estimate.

## Q6. Research gaps / novelty angles for an agent-level FOMO housing/land paper

### Takeaway
The verified literature leaves several open angles:
- No LLM-agent housing or land bubble simulation exists.
- LLM agents default to hyper-rationality and resist even prompted FOMO (Garcia), while social and peer channels and mixed-model populations can generate bubbles (TwinMarket, Saxena et al.).
- No study isolates a social-information FOMO channel and compares human, LLM and rule-based agents in the same environment.
- Distillation of LLM behaviour into cheap policies is new and untested in housing.

### Cited Findings (supporting the gaps)
- Housing LLM-ABM absence: the closest work is SRAP-Agent (public-housing allocation) and SimCity (no explicit housing market). — [arXiv 2410.14152](https://export.arxiv.org/pdf/2410.14152); [arXiv 2510.01297](https://arxiv.org/abs/2510.01297)
- LLMs resist FOMO even when prompted: −11.67 pp buying after attention shocks. — [SSRN 5901742](https://papers.ssrn.com/abstract=5901742)
- LLM markets are too rational in SSW designs. — [arXiv 2502.15800](https://arxiv.org/html/2502.15800v3)
- Mixed-model markets are unstable, and a minority of bubbling agents can tip prices. — [arXiv 2604.18602](https://arxiv.org/html/2604.18602v1)
- Social-media channels generate herding and bubbles. — [arXiv 2502.01506](https://arxiv.org/html/2502.01506v3)
- Prompt-level bias suppression reduces bubbles, which shows that prompt-specified behavioural mechanisms are causally manipulable. — [arXiv 2604.18373](https://arxiv.org/pdf/2604.18373)
- Correlated foundation-model responses are a non-human source of herding. — [arXiv 2504.10789](https://arxiv.org/abs/2504.10789v1)
- RL agents with bubble experience suppress bubbles. — [ar5iv 2312.17472](https://ar5iv.labs.arxiv.org/html/2312.17472)
- An RL policy agent was tested in a housing ABM, but not FOMO households. — [PMC11649216](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11649216/)

### Inferences (candidate novelty angles; these are the researcher's suggestions, not findings)
1. **Agent-level FOMO in an illiquid, leveraged, spatial asset.** Model FOMO as a decision-time response to observed neighbour or peer purchases and price momentum, with credit constraints and search frictions. Ask whether the stock-market LLM results (hyper-rationality vs. social-channel bubbles) carry over to housing.
2. **Decompose the FOMO channel.** Vary social-information exposure (none, aggregate price only, neighbour transactions, social-media narratives), following TwinMarket and Garcia, and measure the marginal effect on bubble amplitude. This would test whether FOMO is emergent or must be prompted in.
3. **Three- or four-way comparison in one environment:** human players (via the game), LLM agents, LLM-distilled surrogates and classic rule-based or heuristic-switching agents. No such housing benchmark exists, and none in stocks used the same FOMO manipulation.
4. **Behavioural-fidelity benchmark.** Report bubble metrics (e.g., amplitude, duration, RAD/RD from the experimental-finance tradition), cross-agent variance (to address the homogeneity critique), and sign vs. magnitude accuracy (following Manning et al.) relative to human data.
5. **Model-population heterogeneity as a policy lever.** Following Saxena et al., ask whether a minority of FOMO-prone agents tips a land market, and whether macroprudential policies (LTV caps, interest rates, as in Olmez et al.) dampen it differently for LLM vs. rule-based populations.
6. **Cheap deployable FOMO policies.** Distil LLM or human behaviour into low-parameter policies suitable for a real-time game, and report how fidelity is lost by surrogate size and observation space.

### Gaps
- Novelty claims rest on web searches that could not open arXiv full texts. A final check on arXiv, SSRN and Google Scholar for "LLM" + "housing market" + "agent-based" (and Chinese venues) is recommended before submission.
- I found no study measuring human FOMO in a lab housing or land market to serve as a ground-truth benchmark. This may need its own literature search in experimental economics (outside this note's scope).
