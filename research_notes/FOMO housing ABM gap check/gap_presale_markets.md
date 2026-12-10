# G3 adversarial novelty check: presale / off-plan housing and land-plot markets, ABMs of buyer FOMO, herding and urgency, and the formal theory of developer presale strategy

Scope: 2000–2026, English plus Chinese, Vietnamese and Korean queries. Run on 2026-12-10 against the OpenAlex API (main source), Crossref, the arXiv API, and Semantic Scholar (returned HTTP 429, so it gave nothing). SSRN returned a bot page, NBER was blocked by the network proxy, and RePEc search output could not be parsed. That means SSRN and NBER working-paper abstracts were **not** read. Unless a note says otherwise, a paper was read at **abstract level** only: no full texts were read.

## Q1. Is there an agent-based model of presale, off-plan or land-plot markets with buyer FOMO, herding or scarcity-driven urgency? (G3 verdict)

### Takeaway
The searches turned up **no** agent-based model of a presale, off-plan or developer land-plot sales market in which buyers act with FOMO, herding or scarcity urgency. Nearby work does exist, so the gap claim must be worded precisely:
- **ABMs of resale housing markets with explicit FOMO and herding parameters.** Evans et al. 2021 models Sydney and names "fear of missing out" as an agent decision factor.
- **Survey/SEM studies of FOMO and herding among presale buyers.** Taiwan, 2024 and 2026.
- **Non-ABM theory of seller-induced buying frenzies.** DeGraba 1995; Courty & Nasiry 2016; Liu & Schiraldi 2014.
- **System-dynamics (not agent-based) models of presale policy.** Shenzhen 2004; Iran 2022.

**Verdict on G3: Partially occupied. The narrow gap is confirmed.** "No ABM of presale/off-plan or land-plot markets with buyer FOMO, herding or scarcity urgency" survived about 70 query variants. The broader claims "no ABM of housing FOMO" and "no formal model of scarcity-induced buyer rush" are **false**. Confidence is moderate-to-high (about 75%) for English and Korean-indexed literature. It is lower (about 55–60%) for Chinese-language literature, because CNKI/Wanfang are not indexed by the tools used and the Chinese OpenAlex queries returned mostly noise.

### Search log
OA = OpenAlex. "ta" = title_and_abstract.search; otherwise the generic search was used. Hits screened = titles printed and read (20–40 per query).

| # | Query (language) | Source | Screened | Relevant |
|---|---|---|---|---|
| 1 | presale housing agent-based model (EN) | OA | 25 | 2 (Chen et al. NBER w32013; Zhou et al. 2018), neither an ABM |
| 2 | off-plan property agent-based simulation (EN) | OA | 25 | 0 |
| 3 | presale housing developer pricing game theory (EN) | OA | 25 | 1 (Juan & Lin 2018, cost–quality model) |
| 4 | pre-sale condominium developer (EN) | OA | 25 | 2 |
| 5 | presale contract housing option value (EN) | OA | 25 | 3 (option/forward papers) |
| 6 | housing lottery China price cap (EN) | OA | 25 | 1 (Feng, Wang & Lu 2022) |
| 7 | new home lottery oversubscription (EN) | OA | 25 | 0 |
| 8 | underpricing new condominium launch (EN) | OA | 25 | 1 (South Australia strategic underpricing, 2025) |
| 9 | off-the-plan apartments Australia (EN) | OA | 25 | 0 |
| 10 | Singapore new launch condominium presale (EN) | OA | 16 | 0 |
| 11 | housing herding agent-based model (EN) | OA | 25 | 3 (Ozel et al. 2021; Evans et al. 2021; Herding & clusters 2022), all resale ABMs |
| 12 | fear of missing out housing (EN) | OA | 25 | 1 |
| 13 | panic buying housing Korea (EN) | OA | 25 | 1 (Lee 2024) |
| 14 | land auction China bidding frenzy (EN) | OA | 25 | 0 directly |
| 15 | land fever Vietnam (EN) | OA | 25 | 0 |
| 16 | housing ABM buyer expectations urgency (EN) | OA | 25 | 2 (general ABMs) |
| 17 | developer phased release sales strategy (EN) | OA | 25 | 0 |
| 18 | scarcity urgency housing purchase behavior (EN) | OA | 25 | 0 |
| 19 | presale AND (agent-based OR simulation OR multi-agent) (EN, ta) | OA | 20 (all) | 2 non-housing presale ABM/RL papers; 1 Shenzhen SD model |
| 20 | presale AND housing AND (game OR equilibrium) AND developer (EN, ta) | OA | 4 (all) | 2 (Gan et al. presale strategies; presale-to-project-finance 2026) |
| 21 | "pre-sale" AND developer AND housing (EN, ta) | OA | 37 (all) | 4 (SD pre-sale policy model; Taiwan herding/FOMO thesis; Korea) |
| 22 | "off-plan" AND (housing OR property OR apartment) (EN, ta) | OA | 40/89 | 3 (French off-plan field experiment; emotion in off-plan purchase; Abu Dhabi) |
| 23 | "off-the-plan" (EN, ta) | OA | 25/42 | 1 (Ganguli & Randolph 2026) |
| 24 | "housing lottery" OR "home-purchase lottery" … (EN, ta) | OA | 30/53 | 2 (China lotteries) |
| 25 | "new launch" AND condominium (EN, ta) | OA | 0 | 0 |
| 26 | "panic buying" AND housing/apartment/real estate (EN, ta) | OA | 15 (all) | 4 (Korean) |
| 27 | "fear of missing out" AND housing/real estate/homebuyer (EN, ta) | OA | 20 (all) | 5 (Evans ABM; Taiwan presale SEM; Taiwan MRT FOMO; Korean YouTube real-estate FOMO ×2) |
| 28 | "land auction" AND (agent-based OR simulation OR bidding) (EN, ta) | OA | 25/46 | 6 (theory/empirical land auctions, no ABM of FOMO) |
| 29 | "agent-based" AND (developer OR new construction) AND housing AND (sales OR pricing) (EN, ta) | OA | 13 (all) | 3 (CHALMS; HoML; Iran speculators ABM) |
| 30 | (queue OR rationing) AND "new housing" AND price (EN, ta) | OA | 7 | 0 |
| 31 | presale AND (option OR forward) AND housing AND (valuation OR pricing) (EN, ta) | OA | 10 (all) | 7 |
| 32 | 期房 预售 仿真 (ZH) | OA lang:zh | 25 | 0 |
| 33 | 商品房预售 博弈 (ZH) | OA lang:zh | 25 | 0 (1 trade-press item) |
| 34 | 房地产 羊群效应 多主体 (ZH) | OA lang:zh | 25 | 0 |
| 35 | 购房 恐慌 心理 (ZH) | OA lang:zh | 25 | 0 |
| 36 | 抢房 摇号 (ZH) | OA lang:zh | 25 | 0 |
| 37 | 房地产 多智能体 仿真 购房者 (ZH) | OA lang:zh | 25 | 0 |
| 38 | 开发商 定价 预售 模型 (ZH) | OA lang:zh | 25 | 0 |
| 39 | 土地拍卖 竞价 仿真 (ZH) | OA lang:zh | 20 | 0 |
| 40 | 摇号 新房 限价 套利 (ZH) | Crossref | 15 | 0 (Hangzhou purchase-policy survey only) |
| 41 | 预售 羊群效应 购房者 仿真 (ZH) | Crossref | 15 | 0 |
| 42 | bất động sản mô hình tác tử (VI) | OA lang:vi | 20 | 0 |
| 43 | sốt đất (VI) | OA lang:vi | 25 | 1 (2019 commentary on taxing land-fever areas) |
| 44 | nhà ở hình thành trong tương lai (VI) | OA lang:vi | 20 | 2 (legal: mortgage and sale conditions of off-plan housing) |
| 45 | FOMO bất động sản (VI) | OA | 20 | 0 (FOMO in Gen-Z e-commerce only) |
| 46 | sốt đất đầu cơ tâm lý đám đông (VI) | Crossref | 15 | 0 |
| 47 | Vietnam real estate land price fever speculation (EN) | OA | 15 | 3 (bubble determinants, econometric) |
| 48 | 분양 아파트 에이전트 기반 (KO) | OA lang:ko | 0 | 0 |
| 49 | 패닉바잉 부동산 (KO) | OA | 3 | 0 |
| 50 | 청약 경쟁률 (KO) | OA lang:ko | 9 | 0 (IPO subscription) |
| 51 | 주택 청약 경쟁률 분양가 상한제 로또 (KO) | Crossref | 15 | 3 (price-ceiling studies; Chung & Lee 2026) |
| 52 | Korea housing panic buying young generation 2020 (EN) | OA | 15 | 1 |
| 53 | Korea apartment subscription competition rate lottery (EN) | OA | 15 | 0 |
| 54 | new housing price ceiling lottery China arbitrage (EN) | Crossref | 15 | 1 (Zhou 2023, SSRN 4597461) |
| 55 | housing lottery price control Shenzhen Hangzhou (EN) | Crossref | 15 | 0 |
| 56 | agent-based model presale housing market (EN) | Crossref | 15 | 0 ABMs of presale; 3 presale empirics |
| 57 | underpricing presale housing developer learning (EN) | Crossref | 15 | 4 (Agarwal–Qin–Zhan; Huang ERES 2017; Österling 2016) |
| 58 | buying frenzies seller-induced excess demand / product launches buying frenzies (EN) | OA | 10 | 3 (DeGraba; Courty & Nasiry; Liu & Schiraldi) |
| 59 | "buying frenz*" OR "housing frenz*" OR "bidding war*" (EN, ta) | OA | 30/425 | 5 |
| 60 | (agent-based OR multi-agent) AND "real estate developer*" (EN, ta) | OA | 25/59 | 0 (urban-growth ABMs with developer agents only) |
| 61 | (agent-based OR multi-agent) AND land AND (auction OR land market) AND (developer OR bidding) (EN, ta) | OA | 25/37 | 0 (CHALMS-family land-market ABMs, no FOMO) |
| 62 | informational cascade housing market new development sales (EN) | OA | 15 | 1 (Nathanson & Zwick) |
| 63 | presale housing China herding behavior buyers (EN) | OA | 15 | 0 |
| 64 | presale + Taiwan/HK/Singapore + price/speculation (EN, ta) | OA | 25 | 6 |
| 65–69 | presale+housing; agent-based+housing+developer; "fear of missing out"+agent; "buying frenzy"; housing market+herding+agent | arXiv | ~40 | 2 (Evans et al.; Ozel et al.), both resale ABMs |
| 70–74 | Title verification for Lai/Wang/Zhou; Edelstein/Liu/Wu; Chan/Fang/Yang; Chan/Wang/Yang; Wong et al. 2006 | OA | 5 each | all verified |
| 75 | presale housing agent-based simulation herding | Semantic Scholar | 0 | — (HTTP 429) |

### Closest papers (ordered by closeness to G3)

1. **Evans, B.P., Glavatskiy, K., Harré, M.S., Prokopenko, M. (2021). "The impact of social influence in Australian real estate: market forecasting with a spatial agent-based model." *Journal of Economic Interaction and Coordination*.**
   - Links: https://doi.org/10.1007/s11403-021-00324-7 ; arXiv 2009.06914.
   - Method: ABM calibrated to Greater Sydney.
   - Mechanism: the arXiv abstract says agents' decisions depend on "fear of missing out, their trend following aptitude, and the strength of their submarket outreach", treated spatially. First-home buyers are distinguished from local and overseas investors.
   - Overlap with G3: **High for "FOMO in a housing ABM"**. None for presale: it models the resale market, with no developer, launch, phased release or off-plan contract.
   - Read: abstract (arXiv).

2. **Ozel, B., Nathaniel, R., Glavatskiy, K., Prokopenko, M. et al. (2021, arXiv 2017). "Explaining herding and volatility in the cyclical price dynamics of urban housing markets using a large-scale agent-based model." *SN Business & Economics*.**
   - Links: https://doi.org/10.1007/s43546-021-00077-2 ; arXiv 2004.07571.
   - Method: ABM calibrated to Sydney.
   - Mechanism: trend-following ("rational herding") plus propensity to borrow reproduces boom-bust cycles and the rise in price variance before the 2017 peak.
   - Overlap: herding in a housing ABM, but resale only, with no presale.
   - Read: abstract.

3. **Feng (馮子恆) (2024). "A study on the impact of herd behavior and loss aversion on pre-sale house purchase decision."**
   - Source: Chinese Culture University (Taiwan) repository. OpenAlex W7111984150.
   - Method: survey and SEM. 420 valid questionnaires from people who bought presale homes in New Taipei, Feb–Mar 2024.
   - Mechanism: FOMO **mediates** the effects of herding and loss aversion on presale purchase decisions. Herding and FOMO in presale buyers are measured empirically, with no model.
   - Overlap: high on the behavioural premise, none on modelling. It is a useful empirical backing for agent rules.
   - Read: abstract (Chinese).

4. **Hsu, K.-C., Lin, S.-W., Yeh, J.-H., Zhuang, B.-J. (2026). "Effects of herd behavior and fear of missing out on the intention to purchase residential units around mass rapid transit stations: Evidence from Taiwan." *Cities* 107035.**
   - Link: https://doi.org/10.1016/j.cities.2026.107035
   - Method: empirical, presumably survey-based (inferred from the title only).
   - Mechanism: herding and FOMO acting on purchase intention.
   - Overlap: behavioural premise only. A related Chinese-language thesis, 從眾行為對捷運場站周邊地區住宅購買意願之影響研究 (2023, OpenAlex W7111691955), appears to be its precursor (inference).
   - Read: title only; no abstract was available.

5. **DeGraba, P. (1995). "Buying Frenzies and Seller-Induced Excess Demand." *RAND Journal of Economics* 26(2).**
   - Link: https://doi.org/10.2307/2555920
   - Method: theory.
   - Mechanism: a monopolist deliberately sells fewer units than there are customers. That forces customers to buy before they learn their valuations ("buying frenzy") and lets the seller price above the informed market-clearing price.
   - Overlap: **this is the core formal mechanism of scarcity-induced urgency**, directly applicable to presale launches. It is not housing-specific and not an ABM.
   - Read: abstract. Published before 2000 but foundational.

6. **Courty, P., Nasiry, J. (2016). "Product Launches and Buying Frenzies: A Dynamic Perspective." *Production and Operations Management*.**
   - Link: https://doi.org/10.1111/poms.12394
   - Method: dynamic theory.
   - Mechanism: the firm undersupplies on purpose. Frenzies occur when customers are uncertain enough about their valuations and discount the future moderately. The paper proposes measures of "customer desperation" and of scarcity extent, and shows frenzies partly recover the loss from not committing to future prices.
   - Overlap: high on mechanism (phased release, induced frenzy). Not housing, not ABM.
   - Read: abstract.

7. **Liu, T., Schiraldi, P. (2014). "Buying frenzies in durable-goods markets." *European Economic Review*.**
   - Link: https://doi.org/10.1016/j.euroecorev.2014.03.008
   - Method: theory.
   - Mechanism: frenzies for durable goods (inferred from the title).
   - Overlap: mechanism only.
   - Read: title and metadata only.

8. **Chen, Z., Hu, M.R., Jin, G.Z., Zhou, Q. (2024). "Haste or Waste? The Role of Presale in Residential Housing." NBER w32013.**
   - Link: https://doi.org/10.3386/w32013
   - Method: theory plus empirics. The abstract says it "provides the first theoretical framework and empirical evidence on housing presale policies".
   - Data: 3,179 unfinished projects (2010–2019) across 270 Chinese cities.
   - Findings: stricter presale criteria and fund supervision both reduce unfinished projects, but only the presale criterion slows development. Tightening supervision alone could cut unfinished projects by 55%.
   - Overlap: presale-policy IO, with no buyer FOMO or ABM.
   - Read: abstract (the NBER site was blocked).

9. **Chan, S.H., Fang, F., Yang, J. (2008). "Presales, Financing Constraints, and Developers' Production Decisions." *Journal of Real Estate Research* 30(3).**
   - Link: https://doi.org/10.1080/10835547.2008.12091221
   - Method: game theory.
   - Mechanism: with full capital-market access, developers and buyers are indifferent between presale and spot sale. Under financing constraints, presale makes both better off by injecting equity.
   - Overlap: developer presale pricing and production. No buyer urgency.
   - Read: abstract.

10. **Lai, R.N., Wang, K., Zhou, Y. (2004). "Sale before Completion of Development: Pricing and Strategy." *Real Estate Economics* 32(2).**
    - Link: https://doi.org/10.1111/j.1080-8620.2004.00094.x
    - Method: real-options theory.
    - Mechanism: presale serves risk sharing (it cuts bankruptcy and marketing risk) and creates an entry barrier. That helps explain oligopolistic Asian developer markets.
    - Overlap: developer side only.
    - Read: abstract.

11. **Edelstein, R.H., Liu, P., Wu, F. (2012; online 2011). "The Market for Real Estate Presales: A Theoretical Approach." *Journal of Real Estate Finance and Economics* 45.**
    - Link: https://doi.org/10.1007/s11146-011-9318-z
    - Method: theory (equilibrium of presale versus spot sale).
    - Overlap: developer presale decision.
    - Read: title verified only. No abstract was available, so its specific mechanisms are **not verified** here.

12. **Chan, S.H., Wang, K., Yang, J. (2012; online 2010). "Presale Contract and its Embedded Default and Abandonment Options." *JREFE* 44.**
    - Link: https://doi.org/10.1007/s11146-010-9289-5
    - Method: option theory. The title shows the buyer's default option and the developer's abandonment option.
    - Read: title only.

13. **Wong, S.K., Yiu, C.Y., Tse, M.K.S., Chau, K.W. (2006). "Do the Forward Sales of Real Estate Stabilize Spot Prices?" *JREFE* 32.**
    - Link: https://doi.org/10.1007/s11146-006-6803-x
    - Method: empirical (Hong Kong).
    - Mechanism: presales as forward contracts that carry price discovery.
    - Read: title only.

14. **Gan, Q., Hu, M.R., Wan, W.X. (2021). "Contract rescission in the real estate presale market." *Real Estate Economics*.**
    - Link: https://doi.org/10.1111/1540-6229.12363
    - Method: empirical, with an option-theory framing.
    - Findings: >10% of Hong Kong presale contracts were rescinded in 1996–2014, a loss of HKD 436.67m per year. Out-of-the-money contracts have a 12.2% higher rescission rate. Rescission fell after macroprudential measures.
    - Overlap: buyer-side presale behaviour (strategic default). Useful for calibration.
    - Read: abstract.

15. **Gan, Q., Hu, M.R., Shi, Y., Zhang, A.Q. (2024/2025/2026 versions). "Managing Risk Through Presale Strategies: Pricing and Timing Dynamics of Real Estate Developments." SSRN 4848642 / 5209955 / 6385029.**
    - Link: https://doi.org/10.2139/ssrn.4848642
    - The title points to dynamic developer pricing and release timing in presales.
    - Read: title only (SSRN blocked). **Must be checked in full text**, since it is the closest IO paper on phased release and timing.

16. **Agarwal, S., Qin, Y., Zhan, C. (SSRN 2022); Zhan, C. (2025). "Initial Property Offering: Underpricing and Learning Behavior in the Presale Housing Market." *JREFE*.**
    - Links: https://doi.org/10.1007/s11146-025-10013-y ; SSRN 10.2139/ssrn.4170846
    - The title frames presale launches as IPO-style underpricing with learning, which is directly the "underpricing new launch" mechanism.
    - Read: title only. **Must be checked**: it could formalize launch underpricing, which is the closest occupant of the "developer underpricing" leg of G3.

17. **Zhou, Q. (2023). "Under Control? Price Ceiling, Waiting, and Misallocation: Evidence from the Housing Market in China." SSRN 4597461.**
    - Link: https://doi.org/10.2139/ssrn.4597461
    - The title indicates Chinese new-home price ceilings that create waiting and queuing and misallocation. This is the lottery/excess-demand mechanism.
    - Read: title only.

18. **Wong, S.K., Li, L., Monkkonen, P. (2019). "How do Developers Price New Housing in a Highly Oligopolistic City?" RePEc working paper.**
    - Method: empirical, repeat-sales, Hong Kong.
    - Findings: new condos sell at a **discount**, not a premium. The discount is larger when more resellers are nearby and when developers sell more units simultaneously.
    - Overlap: launch pricing, and a calibration target.
    - Read: abstract.

19. **Ye, J.L. (2017). "The impact of real estate developers' pricing strategies on sales outcomes." HKU thesis.**
    - Link: https://doi.org/10.5353/th_991043979553403414
    - Method: empirical, using data disclosed under Hong Kong's Residential Properties (First-hand Sales) Ordinance (2013).
    - The outcome measure is the share of offered units sold on the first day. Nominal list-price discounts have no effect on it.
    - Overlap: provides a first-day absorption metric usable for calibration.
    - Read: abstract.

20. **Li, L., Chau, K.W. (2018). "What Motivates a Developer to Sell before Completion?" *JREFE*.**
    - Link: https://doi.org/10.1007/s11146-018-9662-3
    - Method: empirical, >1,000 Hong Kong projects.
    - Findings: presale is a hedge against price fluctuations, more effective for large portfolios. It is "not an important source of financing" for listed Hong Kong developers.
    - Read: abstract.

21. **Zhou, X., Zahirovic-Herbert, V., Gibler, K.M. (2018). "Time-on-market in Chinese condominium presales." *IJSPM*.**
    - Link: https://doi.org/10.3846/ijspm.2018.1547
    - Method: Cox hazard model of one Chengdu development.
    - Mechanism: the developer trades off a quick sale at a lower price ("sales momentum") against a high price with longer marketing time. A patient developer extracts a premium.
    - Read: abstract.

22. **System-dynamics presale models (not ABM):**
    - Luo Ping (2004), "Simulation of real estate system and experiments of policies of Shenzhen", *Tropical Geography*. A system-dynamics model that recommends raising the presale threshold.
    - Mohaghar et al. (2022), "A System Dynamics Model for Determining Pre-Sale Policies…", Iran. 48 simulated scenarios. https://doi.org/10.52547/jimp.12.1.291
    - Overlap: simulation of presale policy, but aggregate stocks and flows, with no heterogeneous buyers and no FOMO.
    - Read: abstracts.

23. **Housing ABMs with developer/construction or speculator agents, but no presale and no FOMO:**
    - CHALMS (Magliocca et al. 2011/2015). Coupled land and housing markets with developer land bidding. https://doi.org/10.1016/j.compenvurbsys.2011.01.002
    - Mérő et al. (2023), Hungarian 1:1 housing ABM with a construction sector. https://doi.org/10.1016/j.jedc.2023.104738
    - Alamolhoda et al. (2025/26), Iranian housing ABM with consumers, speculators and builders, estimated by genetic algorithm. https://doi.org/10.22054/ijer.2026.86895.1379
    - Xu & Liu (2019), agent-based housing market testbed on expectation formation. https://doi.org/10.1504/ijbcrm.2019.098803
    - Overlap: these are architectural templates. None models a presale queue, launch or FOMO.
    - Read: abstracts.

24. **Non-housing presale ABM/RL work (to show it is not the same thing):**
    - Gao & Tajima (2025), *World Wide Web*: revenue maximization with a viral-driven presale and a conformity-driven sale phase. Social diffusion plus community conformity, with Monte-Carlo simulation. https://doi.org/10.1007/s11280-025-01385-5
    - Liang et al. (2023), deep-RL dynamic pricing in e-commerce presale. https://doi.org/10.3390/su151310480
    - Overlap: closest *mechanistically* (presale, social diffusion, conformity), but e-commerce, not housing.
    - Read: abstracts.

### Cited Findings
- An ABM of the Sydney housing market already includes "fear of missing out" and trend-following as explicit agent decision factors, calibrated to Greater Sydney data — [Evans et al. 2021, arXiv 2009.06914](https://arxiv.org/abs/2009.06914)
- A large-scale Sydney housing ABM attributes the pre-2017-peak rise in price variability to trend-following ("rational herding") and borrowing propensity — [Ozel et al. arXiv 2004.07571](https://arxiv.org/abs/2004.07571)
- A survey of 420 New Taipei presale buyers finds that FOMO mediates the effect of herding and loss aversion on presale purchase decisions — [Feng 2024, CCU repository, OpenAlex W7111984150](https://api.openalex.org/works/W7111984150)
- Herding and FOMO effects on intention to buy homes near MRT stations in Taiwan have been studied empirically — [Hsu et al. 2026, Cities](https://doi.org/10.1016/j.cities.2026.107035)
- A monopolist can profitably create excess demand: when units are scarce, customers buy before learning their valuations, and the seller can price above the informed market-clearing price — [DeGraba 1995](https://doi.org/10.2307/2555920)
- Dynamic frenzy model: induced frenzies need moderate discounting and enough valuation uncertainty. The paper defines "customer desperation" and scarcity measures — [Courty & Nasiry 2016](https://doi.org/10.1111/poms.12394)
- Presale is modelled as a system-dynamics policy problem (Shenzhen, Iran), not with heterogeneous agents — [Luo 2004, OpenAlex W2359378809](https://api.openalex.org/works/W2359378809); [Mohaghar et al. 2022](https://doi.org/10.52547/jimp.12.1.291)
- Non-housing presale campaigns with social-diffusion and conformity phases have been simulated — [Gao & Tajima 2025](https://doi.org/10.1007/s11280-025-01385-5)

### Inferences
- The defensible novelty is the combination of (a) a developer agent controlling phased release, list price or underpricing and lottery/queue rules; (b) heterogeneous buyer agents with FOMO or social-influence urgency (Evans-style); and (c) presale-contract features such as the deposit, the delivery lag and default/rescission options. Each piece exists separately. No paper found combines them in an ABM.
- DeGraba and Courty–Nasiry give closed-form benchmarks an ABM should reproduce as a limiting case: a monopolist undersupply-induced frenzy. That makes it easy to argue the ABM adds heterogeneity, networks, speculators and policy rules rather than inventing the mechanism.
- Reviewers will likely cite Evans et al. 2021 against any claim that "housing ABMs ignore FOMO". The gap claim should say *presale/off-plan/land-plot primary markets*, not housing in general.

### Gaps
- The Chinese core literature (CNKI/Wanfang, e.g. 期房, 预售制度 博弈, 抢房 摇号 多主体仿真) is **not reachable** through OpenAlex/Crossref. Chinese-language engineering-management journals often publish 多主体仿真 work on housing policy, so an unindexed Chinese ABM of presale buyer herding cannot be ruled out. This is the main residual risk to G3.
- Korean (KCI) and Vietnamese journals are only partly indexed. No Korean ABM of 분양/청약 and no Vietnamese ABM of "sốt đất" was found, but coverage is thin.
- Full texts were not read for Edelstein–Liu–Wu, Chan–Wang–Yang, Gan et al. (presale strategies), Zhan (Initial Property Offering) or Zhou (price ceiling). Whether any of them models buyer urgency or a queue is unverified.
- Semantic Scholar (429), SSRN (bot page) and NBER (blocked) could not be used.

## Q2. Which presale mechanisms are already formalized in game-theoretic or IO models: developer pricing, phased release, underpricing, lotteries/queuing, buyer rush?

### Takeaway
The theory of developer presale is well developed on **finance and risk** (financing constraints, real options, risk sharing, hedging, default/abandonment options, entry barriers, presale regulation). **Buyer rush and induced scarcity** are formalized only in general product-launch theory (buying frenzies), not in housing-specific presale models. Launch **underpricing** and **price-ceiling queuing/lotteries** in Chinese new housing have recent empirical, IO-flavoured work (Zhan 2025; Zhou 2023). This search verified no housing-specific equilibrium model of developer phased release under FOMO buyers.

### Cited Findings
- **Financing:** presale lowers financing costs. Developers and buyers are indifferent between presale and spot sale without financing frictions, but both gain from presale under financing constraints (game-theoretic model) — [Chan, Fang & Yang 2008](https://doi.org/10.1080/10835547.2008.12091221)
- **Risk sharing and entry barrier:** presale in a real-options model reduces bankruptcy and marketing risk and creates an entry barrier, consistent with oligopolistic Asian developer markets — [Lai, Wang & Zhou 2004](https://doi.org/10.1111/j.1080-8620.2004.00094.x)
- **Embedded options:** presale contracts embed a buyer default option and a developer abandonment option (title-level verification) — [Chan, Wang & Yang 2012](https://doi.org/10.1007/s11146-010-9289-5)
- **Equilibrium presale market:** a theoretical model exists (title-level verification) — [Edelstein, Liu & Wu 2012](https://doi.org/10.1007/s11146-011-9318-z)
- **Presale regulation:** "first theoretical framework and empirical evidence on housing presale policies", covering presale criteria and fund supervision versus unfinished projects — [Chen, Hu, Jin & Zhou 2024, NBER w32013](https://doi.org/10.3386/w32013)
- **Hedging motive (empirical):** presale is a hedge against price risk, not a key financing source, for listed Hong Kong developers — [Li & Chau 2018](https://doi.org/10.1007/s11146-018-9662-3)
- **Buyer strategic default (empirical, option framing):** >10% of Hong Kong presale contracts were rescinded in 1996–2014. Out-of-the-money contracts have 12.2% higher rescission — [Gan, Hu & Wan 2021](https://doi.org/10.1111/1540-6229.12363)
- **Pricing and sales momentum:** the developer trades off fast sales at lower prices ("sales momentum") against a premium with longer time-on-market (Chengdu presales) — [Zhou, Zahirovic-Herbert & Gibler 2018](https://doi.org/10.3846/ijspm.2018.1547)
- **Launch discounts:** new Hong Kong condos sell at a discount. The discount rises with nearby resale competition and with simultaneous release volume — [Wong, Li & Monkkonen 2019](https://ideas.repec.org/) (RePEc working paper; OpenAlex W3002036667)
- **Information disclosure:** Hong Kong's first-hand sales ordinance reduced presale price dispersion where quality information was asymmetric, but increased it where pricing information was thin — [Wong & Cheung 2019](https://doi.org/10.1080/20954816.2019.1690267)
- **Underpricing as IPO analogue:** "Initial Property Offering: Underpricing and Learning Behavior in the Presale Housing Market" (title-level) — [Zhan 2025, JREFE](https://doi.org/10.1007/s11146-025-10013-y); [Agarwal, Qin & Zhan, SSRN 2022](https://doi.org/10.2139/ssrn.4170846)
- **Price ceilings and waiting/misallocation in Chinese new housing** (title-level) — [Zhou 2023, SSRN](https://doi.org/10.2139/ssrn.4597461)
- **Developer pricing and timing dynamics in presale** (title-level) — [Gan, Hu, Shi & Zhang 2024–26, SSRN](https://doi.org/10.2139/ssrn.4848642)
- **Developer price bunching:** under Korea's KRW 900m special-supply threshold, developers bunched prices just below it (density ratio 1.674 below, 0.513 above). After the threshold's repeal on 2023-02-28, the special-supply share for the KRW 0.9–1.0bn band rose 20.9 pp. Data: 12,180 unit types offered Feb 2020–Nov 2025 on Cheongyakhome — [Chung & Lee 2026, 대한부동산학회지](https://doi.org/10.37407/kres.2026.44.3.623)
- **Land auctions (developer side):** boundedly rational (reference-utility, probability-distortion) bidding models for Chinese land auctions, an incomplete-information game rather than an ABM. Deviation from rational bids grows with competition — [Liao et al. 2023, Sci. Rep.](https://doi.org/10.1038/s41598-023-41993-7). Related empirical work: [Tse, Pretorius & Chau 2009, market sentiment and winner's curse](https://doi.org/10.1007/s11146-009-9211-1); [Dong & Sing 2013, developer heterogeneity and land bidding](https://doi.org/10.1007/s11146-013-9408-1)
- **Land speculation as a cycle amplifier:** undeveloped land makes speculation easier and amplifies booms (theory plus evidence) — [Nathanson & Zwick 2018, JF](https://doi.org/10.1111/jofi.12719)
- **Korean "panic buying" 2020–21 studied empirically:** household loans and parental transfers were key financing for 20–39-year-old buyers. Lending rules concentrated in the metropolitan area appear to curb panic buying — [Lee 2024, J. Real Estate Analysis](https://doi.org/10.30902/jrea.2024.10.3.135). The "Youngkle" (영끌) phenomenon since 2016 is framed as FOMO-like panic buying — [Choi & Choi 2023](https://doi.org/10.21447/jusre.2023.14.1.149)
- **Off-plan presale practice (qualitative):** in Sydney's build-to-sell boom, off-plan presale targets were met through a retail-wholesale network of project marketing agents with domestic and international investor channels — [Ganguli & Randolph 2026, Housing Studies](https://doi.org/10.1080/02673037.2026.2617559)

### Inferences
Mechanism map, as far as this search could verify:

| Mechanism | Formalized? |
|---|---|
| Presale financing | Yes (Chan, Fang & Yang 2008) |
| Real options and risk sharing | Yes (Lai, Wang & Zhou 2004) |
| Default and abandonment options | Yes (Chan, Wang & Yang 2012) |
| Presale regulation | Yes (Chen et al. 2024) |
| Developer land bidding with bounded rationality | Yes (Liao et al. 2023) |
| Seller-induced scarcity and buying frenzy | Yes, generic (DeGraba 1995; Courty & Nasiry 2016) |
| Launch underpricing | Empirical-IO (Zhan 2025), with theory content unverified |
| Price-ceiling queuing and misallocation | Empirical-IO (Zhou 2023), with theory content unverified |
| Phased release and timing | Possibly Gan et al. (unverified) |
| Buyer FOMO, herding and social contagion in presale | **No formal or ABM model found**; only survey/SEM evidence (Taiwan) |
| Lottery allocation with speculative entry for Chinese/Korean new launches | **No formal model found** in indexed literature |

### Gaps
- No source was found giving **lottery odds or oversubscription ratios** for Chinese (Shenzhen/Hangzhou/Chengdu 摇号) or Korean (청약 경쟁률) new launches. Feng, Wang & Lu 2022 (*Economics Letters*, https://doi.org/10.1016/j.econlet.2022.110740) and Wang & Lü 2025 (SSRN, https://doi.org/10.2139/ssrn.5175489) use Chinese housing lotteries as natural experiments, but their abstracts were not available, so their odds and statistics are unverified.
- Not checked: Fu, Qian & Yeung (NBER w19400, "Speculative Investors and Tobin's Tax in the Housing Market") as a Hong Kong flipping/presale source, and Singapore-specific new-launch pricing papers. No Singapore "new launch" paper was returned.

## Q3. Which empirical facts from presale markets could serve as calibration targets?

### Takeaway
Several verified quantitative facts are available from Hong Kong, mainland China and Korea: rescission rates, launch discounts, first-day sales share, developer price bunching and unfinished-project counts. Directly verified **oversubscription and lottery-odds statistics were not found** in the indexed scholarly literature and remain a data gap. Platform data (Cheongyakhome; Hong Kong first-hand sales disclosures; city lottery notices) would have to be collected directly.

### Cited Findings
- Presale rescission rate >10% (Hong Kong 1996–2014). +12.2% for out-of-the-money contracts. Rates fall after macroprudential tightening — [Gan, Hu & Wan 2021](https://doi.org/10.1111/1540-6229.12363)
- First-day sales outcome (% of offered units sold on day 1) is measurable from Hong Kong data disclosed under the 2013 first-hand sales ordinance. Nominal discounts do not affect it — [Ye 2017, HKU thesis](https://doi.org/10.5353/th_991043979553403414)
- New-unit discount versus resale (Hong Kong) rises with nearby resellers and with simultaneous release volume. This gives a target for the effect of release batch size — [Wong, Li & Monkkonen 2019, OpenAlex W3002036667](https://api.openalex.org/works/W3002036667)
- Time-on-market hazard for presale units versus price premium (Chengdu) — [Zhou et al. 2018](https://doi.org/10.3846/ijspm.2018.1547)
- 3,179 unfinished residential projects (2010–2019, 270 Chinese cities). Supervision tightening could cut them by 55% — [Chen et al. 2024, NBER w32013](https://doi.org/10.3386/w32013)
- Korean developer price bunching below a regulatory threshold (density ratios 1.674 / 0.513). 12,180 unit types offered Feb 2020–Nov 2025 on Cheongyakhome, usable as a data source for subscription/competition statistics — [Chung & Lee 2026](https://doi.org/10.37407/kres.2026.44.3.623)
- Presale-price dispersion responses to disclosure regulation (Hong Kong) — [Wong & Cheung 2019](https://doi.org/10.1080/20954816.2019.1690267)
- Proposed scarcity and "customer desperation" metrics for frenzies, which could be adapted as ABM outputs — [Courty & Nasiry 2016](https://doi.org/10.1111/poms.12394)

### Inferences
- Candidate calibration moments for a presale FOMO ABM:
  1. First-day sell-through share by launch.
  2. Launch discount or premium versus resale comparables, as a function of batch size.
  3. Time-on-market distribution of presale units.
  4. Rescission/default rate conditional on price moves after the contract.
  5. Developer price bunching around regulatory caps.
  6. Lottery oversubscription ratios (to be collected, e.g. from Cheongyakhome or Chinese city lottery notices).
  7. Boom-bust price variance signatures, as in Ozel/Evans.
- Hong Kong (first-hand sales disclosures) and Korea (Cheongyakhome) look like the most data-rich settings for validation. Mainland China lottery data exist in natural-experiment papers but were not verified here.

### Gaps
- No verified numbers on oversubscription multiples, lottery win probabilities, presale absorption rates in Vietnam or Australia, or Singapore new-launch sell-through.
- Several 2026 Zenodo/Mendeley "datasets" surfaced: Dubai DLD off-plan sales by month/project, Phuket off-plan payment schedules, and a Vietnamese "Ghost City Occupancy Index". They are of unknown provenance and quality and were **not** used as evidence. They could be checked as data leads.
