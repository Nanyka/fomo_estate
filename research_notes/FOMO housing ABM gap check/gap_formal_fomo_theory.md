# Adversarial novelty check: formal economic/game-theoretic models of FOMO vs. our planned contribution

Scope: an attempt (Dec 2026) to falsify our planned contribution. The plan is a model of buyers of scarce, heterogeneous, illiquid plots with three parts. (i) It combines rational preemption/stock-out timing with behavioral FOMO: anticipated regret that grows with the share of peers who bought, relative-position utility, and belief contagion. (ii) It identifies these channels separately (peer visibility vs. information). (iii) It derives a mean-field threshold/bifurcation condition for FOMO-driven rushes and boom-bust.

How to read the evidence. Bibliographic data (authors, year, venue, DOI) for every paper below was confirmed in this session through the OpenAlex, Crossref, Semantic Scholar or arXiv APIs. **[ABS]** means the claim rests on an abstract retrieved in this session. **[META]** means only metadata, title or reference list was retrieved, with no abstract. **[B]** means background knowledge not re-verified in this session. No full text of any paper was read: see Gaps under Q0. Prior-session context comes from `research_notes/FOMO housing ABM feasibility/game_theory_formal_models.md` and is not repeated here unless it bears on the verdicts.

---

## Q0. Kaddouhah (2024): what can be established, and what was searched?

### Takeaway
The full text of Kaddouhah (2024) could not be obtained. The repository PDF host is blocked by this session's network policy, and the proxy said not to look for the same file on another host. Metadata confirms the paper is a short (10-page) decision-theory research note by **Mohammed Kaddouhah** (Swansea University School of Management). It defines FOMO as utility that depends on (a) the decision-maker's own anticipated regret and (b) the decisions of their social peer group. It illustrates this with an asset-trading example and contrasts it with plain regret aversion. The author has since extended it into a FOMO-CAPM (2025) and a general-equilibrium "social regret / social relief" asset-pricing model (2026). Most of its 52 citing works are empirical survey studies.

### Cited Findings
**Kaddouhah (2024): everything retrievable**
- Journal version: Kaddouhah, M. (2024), "An economic definition of 'Fear of Missing Out' (FOMO)," *Finance Research Letters* 63, article 105344, DOI 10.1016/j.frl.2024.105344. OpenAlex lists it as open access (status "hybrid") with a repository copy at Swansea (cronfa65956), and 52 citing works as of Dec 2026. **[ABS]** — [OpenAlex W4393408738](https://api.openalex.org/works/W4393408738); [DOI](https://doi.org/10.1016/j.frl.2024.105344)
- Journal abstract (verbatim gist): "proposes a decision theoretic definition of… FOMO. Our definition assumes that FOMO causes individuals to base their decision-making utility on their own anticipated regret and the decisions made by individuals in their social peer group. We use an example related to asset trading in order to illustrate how to analyse decision-making under FOMO preferences and to highlight differences with the concept of regret aversion." **[ABS]** — [OpenAlex](https://api.openalex.org/works/W4393408738)
- Working paper: Swansea University School of Management Working Paper 2023-01, dated 2023-09-04, 10 pages. Keywords: "anticipated regret; Fear of Missing Out; FOMO; financial decision making." The WP abstract says only "We use an example to illustrate…", without "related to asset trading". **[META]** — [IDEAS/RePEc](https://ideas.repec.org/p/swn/wpaper/2023-01.html)
- The WP's RePEc reference list contains six items. Four are identifiable: Loomes & Sugden (1982, *EJ* 92(368):805–24), Bell (1982, *Operations Research* 30(5):961–981), Qin (2015, *JET* 160:150–174), and a *J. Risk & Uncertainty* 8(2):153–65 (1994) item. The other two are a *Review of Economic Studies* 79(4):1591–1636 (2012) item and a Tilburg University item. The two RES/Tilburg items are listed only by RePEc handle and were not resolved. This suggests the construction is built on Loomes-Sugden/Bell regret theory plus Qin-style inaction regret. **[META]** — [IDEAS/RePEc reference export](https://ideas.repec.org/p/swn/wpaper/2023-01.html)
- **Exact utility function, setting and results: NOT obtained.** The proxy rejected the WP PDF host (`rahwebdav.swan.ac.uk/repec/pdf/WP2023-01.pdf`, which OpenAlex lists as a location) with HTTP 403. The functional form therefore cannot be reported. In particular, we cannot say whether peer choices enter through the regret term, through a separate comparison term, or through the *share* of peers.

**Kaddouhah follow-ons (most important for T1)**
- Kaddouhah, M., Rudkin, S. & Rudkin, W. (2025), "A FOMO-based Capital Asset Pricing Model," SSRN 5276817. "Investors experience a Fear of Missing Out (FOMO) when observing peers' investment choices outperforming their own. Agents require compensation for holding stocks that deliver lower expected returns than the equities held by their peers." It gives a theoretical and empirical FOMO-CAPM. On US equities from 1980 to 2024 it reports an "annualized FOMO risk premium of 21.4%." **[ABS]** — [DOI 10.2139/ssrn.5276817](https://doi.org/10.2139/ssrn.5276817)
- Kaddouhah, M. (2026), "Social Regret, Social Relief and Asset Prices," SSRN 7681801. Investors regret missing what a peer's portfolio paid and feel relief when their own choice beats every peer's. The comparison is against the best portfolio the peers chose, evaluated at the investor's own endowment. The paper works this out in general equilibrium. "Prices follow peer gaps, not skewness… Strong relief can make prices fall with peer gaps, and can make visible portfolios raise welfare." Peer effects explain "a tenth to a fifth of lottery-stock overpricing." **[ABS]** — [DOI 10.2139/ssrn.7681801](https://doi.org/10.2139/ssrn.7681801)
- The other 49 citing works are almost all survey or SEM studies of FOMO in consumer, crypto or Gen-Z finance, plus a few unrelated items. Three exceptions are a regret-rejoicing portfolio paper (*FRL* 2025, DOI 10.1016/j.frl.2025.107762), an LLM-agent market simulation (LNCS 2025), and an *Acta Psychologica* 2026 scale for "fear of missing financial opportunities". None builds a timing game, a scarce-asset model or a bifurcation analysis. **[META/ABS]** — [OpenAlex citing list](https://api.openalex.org/works?filter=cites:W4393408738)

### Search log
Sources: OpenAlex `title_and_abstract.search` (sorted by relevance), the arXiv API, Crossref `query.bibliographic`, IDEAS/RePEc, and Semantic Scholar. "Screened" means the results returned and read at title/abstract level (capped at the page size). "Relevant" means hits retained as bearing on T1–T3.

| # | Query | Source | Total hits | Screened | Relevant |
|---|---|---|---|---|---|
| 1 | fear of missing out kaddouhah | OpenAlex search | — | 5 | 0 (title search below found it) |
| 2 | title: economic definition fear missing out | OpenAlex | 1 | 1 | 1 (Kaddouhah 2024) |
| 3 | forward citations of Kaddouhah 2024 (cites:W4393408738) | OpenAlex | 52 | 52 | 3 (FOMO-CAPM; regret-rejoicing portfolio; social-regret line) |
| 4 | "fear of missing out" equilibrium model | OpenAlex | 3 | 3 | 2 (Guimarães et al. 2025; Vu-Ichiba 2025) |
| 5 | "fear of missing out" asset pricing theory | OpenAlex | 11 | 11 | 1 (Arnott-McQuarrie 2025, tangential) |
| 6 | "fear of missing out" game theory | OpenAlex | 26 | 25 | 0 (gacha/loot-box psychology) |
| 7 | "fear of missing out" bubble model | OpenAlex | 10 | 10 | 2 (Taiwan MRT housing FOMO, empirical; crypto ABM) |
| 8 | "fear of missing out" cryptocurrency model price dynamics | OpenAlex | 1 | 1 | 0 |
| 9 | "FOMO" agent-based model market | OpenAlex | 7 | 7 | 2 (Park-Ryu-Webb 2023; Stephan et al. 2025) |
| 10 | "fear of missing out" regret utility | OpenAlex | 8 | 8 | 2 (Kaddouhah 2024; opportunity-cost choice model, *JMP* 2025) |
| 11 | "anticipated regret" peer | OpenAlex | 35 | 20 | 1 (Kaddouhah) |
| 12 | "social regret" | OpenAlex | 27 | 20 | 2 (Cooper-Rege 2011; Kaddouhah 2026) |
| 13 | regret herding model | OpenAlex | 127 | 20 | 3 (Qin 2015; Qin 2008; ISR 2022 post-adoption regret) |
| 14 | "missing out" investment timing | OpenAlex | 7 | 7 | 0 |
| 15 | "relative wealth" bubble | OpenAlex | 19 | 19 | 2 (DeMarzo-Kaniel-Kremer 2008; He 2026) |
| 16 | preemption regret | OpenAlex | 13 | 13 | 0 |
| 17 | "panic buying" model | OpenAlex | 359 | 20 | 4 (Noda-Teramoto 2024; Schmidt et al. 2023; Zheng et al. 2021; Frontiers 2021 propagation model) |
| 18 | "panic buying" social contagion model | OpenAlex | 8 | 8 | 0 (empirical) |
| 19 | stockpiling scarcity equilibrium consumers | OpenAlex | 1 | 1 | 0 |
| 20 | "buying frenzies" | OpenAlex | 42 | 20 | 6 (DeGraba 1995; Courty-Nasiry 2016; Liu-Schiraldi 2014; Qiu 2021; Amaldoss-Jain 2008; Land Econ 2026) |
| 21 | "envy" investment timing | OpenAlex | 3 | 3 | 0 |
| 22 | "keeping up with the Joneses" housing boom | OpenAlex | 2 | 2 | 0 |
| 23 | "social interactions" housing market multiple equilibria | OpenAlex | 1 | 1 | 0 |
| 24 | bifurcation herding market tipping | OpenAlex | 1 | 1 | 0 |
| 25 | "tipping point" FOMO | OpenAlex | 3 | 3 | 0 |
| 26 | hype token launch model strategic buyers | OpenAlex | 0 | 0 | 0 |
| 27 | NFT mint game theory | OpenAlex | 3 | 3 | 0 |
| 28 | "sneaker" resale scarcity model | OpenAlex | 4 | 4 | 0 (descriptive) |
| 29 | "limited edition" scarcity strategic consumers social | OpenAlex | 5 | 5 | 0 |
| 30 | "bank run" rush purchase scarcity | OpenAlex | 0 | 0 | 0 |
| 31 | "social learning" scarcity timing purchase | OpenAlex | 0 | 0 | 0 |
| 32 | "preemption" housing land development cascades | OpenAlex | 0 | 0 | 0 |
| 33 | "herd" "pre-sale" housing model | OpenAlex | 1 | 1 | 1 (Taiwan pre-sale thesis, empirical) |
| 34 | "regret" "stockout" strategic consumers | OpenAlex | 4 | 4 | 3 (Nasiry-Popescu 2012; Özer-Zheng 2016; Wang et al. 2024) |
| 35 | "anticipated regret" auction OR timing model equilibrium | OpenAlex | 3,507 | 15 | 1 (Filiz-Ozbay & Ozbay 2007) |
| 36 | "peer effects" regret investment model | OpenAlex | 0 | 0 | 0 |
| 37 | "mean-field game" herding bubble crash | OpenAlex | 0 | 0 | 0 |
| 38 | "dynamic regret avoidance" | OpenAlex | 1 | 1 | 1 (Fioretti et al. 2022) |
| 39 | regret "social comparison" asset prices equilibrium | OpenAlex | 0 | 0 | 0 |
| 40 | envy bubble model investors | OpenAlex | 0 | 0 | 0 |
| 41 | "social interactions" house prices model | OpenAlex | 26 | 12 | 1 (Minetti-Peng-Jiang 2019) |
| 42 | housing "global games" coordination | OpenAlex | 1 | 1 | 0 |
| 43 | "clock game" OR "clock games" bubble | OpenAlex | 12 | 12 | 1 (clock-game anxiety experiment 2010) |
| 44 | "strategic consumers" "social learning" scarcity pricing | OpenAlex | 0 | 0 | 0 |
| 45 | "postcode lottery" regret | OpenAlex | 2 | 2 | 1 (Zeelenberg-Pieters 2004) |
| 46 | herding "real estate" theoretical model bubble | OpenAlex | 1 | 1 | 0 |
| 47 | "relative consumption" housing boom model | OpenAlex | 1 | 1 | 0 |
| 48 | "conformity" "regret" equilibrium choice | OpenAlex | 0 | 0 | 0 |
| 49 | "preemption game" scarcity buyers | OpenAlex | 0 | 0 | 0 |
| 50 | regret "real estate" purchase timing model | OpenAlex | 1 | 1 | 0 |
| 51 | "fear of missing out" housing | OpenAlex | 15 | 12 | 1 (Evans et al. 2021) |
| 52 | "fear of missing out" real estate model | OpenAlex | 4 | 4 | 2 (Evans et al. 2021; Hsu et al. 2026) |
| 53 | regret bubble theory investors inaction | OpenAlex | 0 | 0 | 0 |
| 54 | hoarding contagion epidemic model consumers | OpenAlex | 1 | 1 | 0 |
| 55 | "panic buying" SIR model | OpenAlex | 4 | 4 | 1 (Frontiers Public Health 2021 propagation model) |
| 56 | "envy" "real options" | OpenAlex | 0 | 0 | 0 |
| 57 | "relative wealth" housing demand model | OpenAlex | 4 | 4 | 0 |
| 58 | "herding" presale housing | OpenAlex | 0 | 0 | 0 |
| 59 | "fear of missing out" token/NFT/ICO/IPO model | OpenAlex | 43,370 (OR-inflated) | 12 | 0 |
| 60 | "fear of missing out" network effects | OpenAlex | 263 | 10 | 1 (Guimarães et al.) |
| 61 | all:"fear of missing out" | arXiv | 15 | 15 | 2 (Evans et al.; Vu-Ichiba) |
| 62 | abs:FOMO AND (market OR equilibrium OR model) | arXiv | 35 | 20 | 1 (Vu-Ichiba; rest ML "FoMo" acronyms) |
| 63 | abs:"panic buying" AND abs:model | arXiv | 4 | 4 | 0 |
| 64 | abs:regret AND abs:herding | arXiv | 4 | 4 | 0 |
| 65 | abs:"anticipated regret" (econ.TH/q-fin/cs.GT) | arXiv | 1 | 1 | 0 (counterfactual-utility axioms 2026, tangential) |
| 66 | abs:hype AND bubble AND "mean-field" | arXiv | 0 | 0 | 0 |
| 67 | abs:housing AND herding AND bifurcation | arXiv | 1 | 1 | 0 |
| 68 | abs:"social regret" | arXiv | 7 | 7 | 0 (online-learning "regret") |
| 69 | fear of missing out equilibrium model | Crossref | 3.7M (fuzzy) | 15 | 0 |
| 70 | fear of missing out game theoretic | Crossref | 0.7M (fuzzy) | 15 | 0 |
| 71 | regret peer group decision theory FOMO | Crossref | 4.3M (fuzzy) | 15 | 1 ("FOMO and Regret for Non-Doings," philosophy 2019) |
| 72 | references and citers of Guimarães-Machado-Pereira 2025 | OpenAlex | 36 refs / 2 citers | 38 | 2 citers (optimal social media regulation; NBER "Non-User Externalities") |
| 73 | IDEAS full-text search (5 queries) | IDEAS/RePEc | — | 0 | search form returned no results (needs JS/cookie) |
| 74 | EconPapers search; SSRN abstract pages | — | — | 0 | blocked by proxy (403) |
| 75 | Semantic Scholar batch/single lookups | S2 | — | ~12 | rate-limited (429) on most calls; 3 abstracts/TLDRs obtained |

### Inferences
- In this corpus, the only formal objects labelled "FOMO" with explicit preferences are: Kaddouhah's decision-theoretic definition and its two asset-pricing extensions; Guimarães-Machado-Pereira's dynamic network-effects model; Park-Ryu-Webb's networked minority game; and a handful of ABMs that use "FOMO" as a behavioral rule (Evans et al.; Stephan et al.). There is no evidence of a FOMO model in the housing or land timing-game setting.

### Gaps
- Kaddouhah's exact utility function, the structure of the asset-trading example, and any propositions are unverified. Read the open-access FRL version (DOI 10.1016/j.frl.2024.105344) before submission, through a browser or with the user's help. In particular, check whether peer choices enter as the *share of peers* who chose the alternative or as a binary peer comparison.
- SSRN abstracts for Guimarães-Machado-Pereira (2025) and Park-Ryu-Webb (2023, Elsevier) were not retrievable (SSRN host blocked; S2 returned no abstract).

---

## T1. Is there an existing formal model that defines FOMO as peer-dependent anticipated regret?

### Takeaway
**Verdict: ALREADY DONE as a definition. Partially occupied as an applied model. Confidence high.** Kaddouhah (2024) explicitly defines FOMO as anticipated regret combined with peer-group choices. Cooper & Rege (2011, *GEB*) had already formalized "social regret," where regret over a choice depends on what peers chose, and tested it against conformity. Kaddouhah (2025, 2026) carries peer-referenced regret into equilibrium asset pricing. We cannot claim to be first to define FOMO as peer-dependent anticipated regret. What is still open is putting this preference into a **purchase-timing game over a finite stock of heterogeneous, indivisible assets**, where the peer share m_t is an endogenous state variable that also signals the stock-out hazard.

### Cited Findings
- **Kaddouhah (2024)**, *FRL* 63:105344. Defines FOMO utility as depending on "own anticipated regret and the decisions made by individuals in their social peer group," and distinguishes it from regret aversion using an asset-trading example. **[ABS]** — [DOI](https://doi.org/10.1016/j.frl.2024.105344); [WP](https://ideas.repec.org/p/swn/wpaper/2023-01.html)
- **Kaddouhah (2026)**, "Social Regret, Social Relief and Asset Prices," SSRN 7681801. Regret is measured against "the best portfolio an investor's peers chose, at her endowment," solved in general equilibrium. Portfolio comparisons make claims on states where peers' holdings diverge expensive, and "prices follow peer gaps." **[ABS]** — [DOI](https://doi.org/10.2139/ssrn.7681801)
- **Kaddouhah, Rudkin & Rudkin (2025)**, "A FOMO-based CAPM," SSRN 5276817. FOMO is disutility when peers' investment choices outperform one's own. The paper derives a FOMO-CAPM and estimates a 21.4% annualized FOMO premium (US, 1980–2024). **[ABS]** — [DOI](https://doi.org/10.2139/ssrn.5276817)
- **Cooper & Rege (2011)**, "Misery loves company: Social regret and social interaction effects in choices under risk and uncertainty," *Games and Economic Behavior* 73(1):91–110 (pages [B]). S2 TLDR: the paper "uses a combination of theory and empirical analysis to show that preferences including 'social regret' are more consistent with the data than preferences including a taste for conformity." The idea, from the title and the [B] background: regret after a bad outcome is smaller when peers made the same choice. Equivalently, the regret of *not* acting grows with the share of peers who acted. **[META+TLDR]** — [DOI](https://doi.org/10.1016/j.geb.2010.12.012)
- **Qin (2015)**, "A model of regret, investor behavior, and market turbulence," *JET* 160:150–174. Investors "regret wrong actions but also regret inaction." Regret aversion can cause investors to ride a bubble, exit and re-enter, or not trade. "Herds and partial herds can occur… the stronger regret over inaction, the easier it is for herds to occur." Regret here is not peer-indexed. **[ABS]** — [IDEAS](https://ideas.repec.org/a/eee/jetheo/v160y2015icp150-174.html); [DOI](https://doi.org/10.1016/j.jet.2015.08.010)
- **Qin (2008)**, "Regret Aversion and Informational Cascade in a Sequential Trading Model," *J. Behavioral Economics and Finance* 1:32. With a Bayesian market maker, regret-averse informed traders still herd to buy when the price is extremely high. This overcomes the Avery-Zemsky "price critique." **[ABS]** — [DOI](https://doi.org/10.11167/jbef.1.32)
- **Nasiry & Popescu (2012)**, "Advance Selling When Consumers Regret," *Management Science* 58(6) (issue [B]). Delaying a purchase "may cause inaction regret from missing a discount or facing a stockout." Regret explains "inertia (delayed purchase) and frenzies (buying early at negative surplus)." Regret here is about stockout and price, not peers. **[ABS]** — [DOI](https://doi.org/10.1287/mnsc.1110.1473)
- **Filiz-Ozbay & Ozbay (2007)**, "Auctions with Anticipated Regret," *AER* 97(4):1407–1418. Anticipated *loser regret* explains overbidding in first-price auctions. **[META; result B]** — [DOI](https://doi.org/10.1257/aer.97.4.1407)
- **Fioretti, Vostroknutov & Coricelli (2022)**, "Dynamic Regret Avoidance," *AEJ: Micro*. In a stock-market experiment, sellers avoid past regret (earlier high prices) and future regret (after-sale highs) and switch dynamically between reference points. The setting is individual, not peer-based. **[ABS]** — [DOI](https://doi.org/10.1257/mic.20180260)
- **Zeelenberg & Pieters (2004)**, "Consequences of regret aversion in real life: The case of the Dutch postcode lottery," *OBHDP* 93. In the Dutch postcode lottery, non-players learn if their *neighbours* win. This is a field instance of anticipated regret driven by peers' outcomes (psychology; not an equilibrium model). **[META; content B]** — [DOI](https://doi.org/10.1016/j.obhdp.2003.10.001)
- **DeMarzo, Kaniel & Kremer (2008)**, *RFS* 21(1):19–50. Relative-wealth concerns make herding into bubbles rational. This is the relative-position channel. Stanford GSB labelled it FOMO in its summary (see prior notes). **[META]** — [DOI](https://doi.org/10.1093/rfs/hhm032)

### Inferences
- The definitional claim is taken. Any statement such as "we define FOMO as anticipated regret that depends on peers" would draw an immediate referee citation to Kaddouhah (2024) and Cooper & Rege (2011). The share-scaling version, regret amplified by the *share* m of peers who bought, is very close to Cooper-Rege's social-regret term. It is a parameterization, not a new construct.
- What looks novel is the **object over which regret is defined**. In Kaddouhah, Qin and Cooper-Rege, the forgone alternative is a lottery or portfolio that stays available. In our model the forgone alternative is a *specific scarce plot that a peer now owns*. So missed-out regret is tied to (a) irreversibility and stock-out and (b) the identity and position of the peer who got it. That links regret to relative position (DeMarzo-Kaniel-Kremer) and to preemption (Fudenberg-Tirole), which none of these papers combine.

### Gaps
- Cooper & Rege's exact functional form was not read. Verify whether social regret enters linearly in the share of peers choosing the other option. If it does, cite it as the direct antecedent of our γ·m term.
- Kaddouhah's exact peer term is unverified (see Q0).

---

## T2. Has anyone combined rational preemption/stock-out timing with behavioral FOMO, and identified the channels separately?

### Takeaway
**Verdict: PARTIALLY OCCUPIED. Confidence medium.** The operations/revenue-management literature already combines *rational strategic timing under stock-out risk* with *anticipated stock-out (inaction) regret*. Özer & Zheng explicitly contrast "strategic (pecuniary)" with "behavioral" motives. DeGraba and Courty-Nasiry give fully rational buying frenzies driven by scarcity. Amaldoss-Jain and Qiu add social reference-group/snob-conformist utility to limited-edition frenzies. Bursztyn et al. (2014, prior notes) separate social learning from social utility empirically. However, **no paper was found that puts all of the following in one model**:
- rational preemption among *peer buyers* of heterogeneous scarce items;
- regret indexed to peers' purchases;
- relative-position utility;
- belief contagion;
- a design that identifies these channels separately (visibility vs. information).

The ops papers have regret without peers. The social-utility frenzy papers have no regret and no identification strategy.

### Cited Findings
- **Nasiry & Popescu (2012)**, *Mgmt Sci*. "Emotionally rational" consumers act strategically on the firm's policy *and* anticipate action regret (paid too much) and inaction regret (stockout or missed discount). The paper shows regret produces both inertia and frenzies, and a normative regret threshold above which firms should not advance sell. It also finds "these effects are diminished by capacity constraints." This is the closest antecedent for "rational stock-out timing + regret," but with no peer dependence. **[ABS]** — [DOI](https://doi.org/10.1287/mnsc.1110.1473)
- **Özer & Zheng (2016)**, "Markdown or Everyday Low Price? The Role of Behavioral Motives," *Mgmt Sci* 62(2) (issue [B]). The behavioral motives are anticipated regret (wait then stock out; buy high then see markdown) and *misperception of product availability*. The paper "contrast[s] the roles of consumers' strategic (pecuniary) motives with" behavioral motives, and reports that ignoring them costs up to 10% of profit. This is conceptual separation of rational and behavioral channels, without peers. **[ABS]** — [DOI](https://doi.org/10.1287/mnsc.2014.2147); [MIT OA](https://dspace.mit.edu/bitstream/1721.1/109421/1/Markdown%20or%20everyday-low-price.pdf)
- **Wang, Bai, Lev & Chen (2024)**, "Quick response under strategic consumers with high-price and stockout regrets," *Computers & Operations Research* 106590. Same ingredients (strategic consumers plus stockout regret) in a quick-response supply setting. **[META]** — [DOI](https://doi.org/10.1016/j.cor.2024.106590)
- **DeGraba (1995)**, "Buying Frenzies and Seller-Induced Excess Demand," *RAND J. Econ.* 26(2). A monopolist sells fewer units than there are customers, which induces purchase before valuations are learned, "because anyone waiting to purchase until becoming informed finds no units available." This is a purely rational stock-out frenzy. **[ABS]** — [DOI](https://doi.org/10.2307/2555920)
- **Courty & Nasiry (2016)**, "Product Launches and Buying Frenzies: A Dynamic Perspective," *POM* 25. Frenzies arise "when customers are sufficiently uncertain about their valuations… and when they discount the future sufficiently but not excessively." The paper proposes measures of "customer desperation" and scarcity. These are rational frenzy conditions, i.e., parameter thresholds. **[ABS]** — [DOI](https://doi.org/10.1111/poms.12394)
- **Liu & Schiraldi (2014)**, "Buying frenzies in durable-goods markets," *European Economic Review*. **[META]** — [DOI](https://doi.org/10.1016/j.euroecorev.2014.03.008)
- **Amaldoss & Jain (2008)**, "Trading Up: A Strategic Analysis of Reference Group Effects," *Marketing Science* 27. Leaders want to distinguish themselves from followers and followers want to assimilate. "Offering a limited edition can increase sales and profits… reference group effects can even lead to a buying frenzy." This is the social-utility route to frenzies, with no regret and no preemption timing. **[ABS]** — [DOI](https://doi.org/10.1287/mksc.1070.0350)
- **Qiu (2021)**, "Buying Frenzies with Resale Market: Operational Strategies under Social Externality," SSRN 3820272. Forward-looking snobs, conformists and speculators buy a limited "capsule" collection, and there is a resale market. A large share of conformists produces an upward-sloping demand curve. **[ABS]** — [DOI](https://doi.org/10.2139/ssrn.3820272)
- **Zheng, Shou & Yang (2021)**, "Supply disruption management under consumer panic buying and social learning effects," *Omega* 101:102238. There are two batches of consumers: the first batch's panic stockpiling influences the second through social learning. At moderate initial panic intensity, panic buying plus social learning can *raise* retailer profit and welfare. At very low or very high intensity it hurts both. This combines rational stock-out fear with a social channel, but the social channel is informational, not regret. **[ABS]** — [DOI](https://doi.org/10.1016/j.omega.2020.102238)
- **Cooper & Rege (2011)**, *GEB*. Discriminates *social regret* from *conformity* preferences (TLDR). This is the closest precedent for separately identifying a peer-regret channel from a peer-utility channel. Their design varies information about peers' choices in risky-choice experiments [B, unverified]. **[META+TLDR]** — [DOI](https://doi.org/10.1016/j.geb.2010.12.012)
- **Bursztyn, Ederer, Ferman & Yuchtman (2014)**, *Econometrica* 82(4). A field experiment separates social learning from social utility in a peer's financial purchase (prior notes, [B]). — [DOI](https://doi.org/10.3982/ECTA11991)
- **Brunnermeier & Morgan (2010)** clock games and **Chamley & Gale (1994)** strategic delay are the rational preemption and timing templates. Neither has regret or social preferences (prior notes). — [Clock games](https://econpapers.repec.org/RePEc:eee:gamebe:v:68:y:2010:i:2:p:532-550)
- **Hsu, Lin, Yeh & Zhuang (2026)**, "Effects of herd behavior and fear of missing out on the intention to purchase residential units around MRT stations: Evidence from Taiwan," *Cities* 107035. Empirical (survey/intention). It confirms the housing-FOMO framing is live but provides no formal model. **[META]** — [DOI](https://doi.org/10.1016/j.cities.2026.107035)

### Inferences
- The space is occupied on **two sides**. Ops/RM has rational timing plus non-social regret plus a rational/behavioral contrast. Marketing/IO has rational or social-utility frenzies under scarcity. Our model's distinct contribution is the **bridge**: regret and relative-position utility indexed to *peers' purchases of the same scarce stock*. This makes the peer share m_t enter the payoff three ways: as a stock-out-hazard signal (rational), as a regret amplifier, and as a position cost. Our identification design (visibility of peers' purchases varied independently of information about stock/fundamentals) is not present in any formal paper found. Bursztyn et al. and Cooper-Rege are the empirical precedents for the identification logic and must be cited as such.
- Referee risk: an ops referee will say "Nasiry-Popescu with peers." Pre-empt this by showing a result that requires the peer index, for example a comparative static in visibility that has the opposite sign to the stock-out channel, or a multiplicity that disappears when γ = 0.

### Gaps
- Liu & Schiraldi (2014) and Wang et al. (2024) were not read beyond metadata.
- The INFORMS strategic-consumer/rationing literature (e.g., Liu & van Ryzin 2008, "Strategic capacity rationing to induce early purchases," *Mgmt Sci*) is a likely additional antecedent for rational stock-out timing. It was not verified in this session ([B]).
- Housing pre-sale or land-plot release with peer-dependent regret: nothing found, but this is negative evidence from abstract-level search only.

---

## T3. Has anyone derived threshold/bifurcation conditions for FOMO-driven collective buying?

### Takeaway
**Verdict: PARTIALLY OCCUPIED. Confidence medium-low, because two key FOMO-labelled papers could only be screened at metadata level.**
- Generic social-interaction thresholds are textbook results: Brock-Durlauf βJ > 1, and Brock-Hommes switching bifurcations. Housing boom-bust bifurcations under heterogeneous expectations also exist: Dieci-Westerhoff 2016, Bolt et al. 2019 (prior notes).
- Self-reinforcing purchase cascades under scarcity have recently been formalized for panic buying: Schmidt-Westbrock-Hoegen (*JEBO* 2023), Noda-Teramoto (*QE* 2024), and Zheng et al. (2021) with welfare thresholds in initial panic intensity.
- Two FOMO-labelled formal papers sit closest to T3: Guimarães-Machado-Pereira (2025), with dynamic network effects and FOMO in a dynamic-coordination framework, and Park-Ryu-Webb (2023), with FOMO and market stability in a networked minority game.

**No paper was found that derives a closed-form mean-field threshold mapping FOMO primitives (peer-regret intensity, visibility, relative-position weight) and scarcity (K/N) into rush or boom-bust regimes for a finite stock of illiquid assets.**

### Cited Findings
- **Schmidt, Westbrock & Hoegen (2023)**, "A simple model of panic buying," *JEBO* (SSRN 4291594). Consumers compete for a scarce good under an anticipated supply shock and stockpile to avoid non-consumption. "These stockpiling decisions can reinforce each other, thereby creating an excess demand cascade." Stockpiling is always welfare-reducing, and the paper studies a policy intervention. Agents are rational with no regret or peers per se; the cascade is strategic complementarity via scarcity. **[ABS]** — [DOI](https://doi.org/10.1016/j.jebo.2023.10.020); [SSRN DOI](https://doi.org/10.2139/ssrn.4291594)
- **Noda & Teramoto (2024)**, "A dynamic model of rational 'panic buying'," *Quantitative Economics* 15. A consumer-search equilibrium with (S,s) inventory policies. "Even if consumers are fully rational, an anticipated temporary increase in… shopping costs… can trigger an upward spiral of hoarding demand." Congestion externalities produce misallocation, the model is calibrated with survey data, and recognition timing is crucial. Policies are purchase quotas and future sales-tax cuts. **[ABS]** — [DOI](https://doi.org/10.3982/qe2126)
- **Zheng, Shou & Yang (2021)**, *Omega*. Effects are non-monotone in initial panic intensity, a threshold-type result for the social-learning panic-buying channel. **[ABS]** — [DOI](https://doi.org/10.1016/j.omega.2020.102238)
- **Guimarães, Machado & Pereira (2025)**, "Dynamic Network Effects with Fear of Missing Out," SSRN 5620150. Authors are at FGV-EESP, PUC Chile and Universidad de los Andes. The abstract was not retrievable. The reference list (36 items) includes Frankel-Pauzner (2000) "Resolving Indeterminacy in Dynamic Settings: The Role of Shocks", Guimarães-Machado (2018, *EJ*) "Dynamic Coordination and the Optimal Stimulus Policies", "Dynamic coordination with timing frictions" (2020), "Dynamic coordination among heterogeneous agents" (2017), and "Who matters in dynamic coordination problems?" (2022). It also cites Katz-Shapiro network externalities, positional externalities (Frank), social-media welfare papers, and the Przybylski et al. (2013) FOMO psychology scale. It is cited by "Optimal Social Media Regulation" (2026) and NBER "Non-User Externalities" (2026). **[META]** — [DOI](https://doi.org/10.2139/ssrn.5620150); [OpenAlex](https://api.openalex.org/works/W4415523609)
- **Park, Ryu & Webb (2023)**, "Fear of missing out and market stability: A networked minority game approach," *Physica A* 632:129420. Abstract not retrieved. The title indicates FOMO agents in a networked minority game with market-stability outcomes, most likely simulation-based (econophysics). **[META]** — [DOI](https://doi.org/10.1016/j.physa.2023.129420)
- **He (2026)**, "Status Competition, Ownership Concentration, and Bubble Fragility," SSRN 6579338. A tractable rational-bubble equilibrium. Status-motivated investors value relative wealth and take larger positions. With fixed supply, stronger status motives raise ownership concentration, and crash risk rises endogenously with concentration. This is relative-position utility producing fragility in closed form, not a regret or timing model. **[ABS]** — [DOI](https://doi.org/10.2139/ssrn.6579338)
- **Minetti, Peng & Jiang (2019)**, "Keeping up with the Zhangs and house price dynamics in China," *JEDC* 109:103778. Household evidence that Chinese households keep up with the homeownership status of their communities, embedded in a Bayesian-estimated DSGE. "These externalities significantly increase house prices in the long run… and amplify their response to shocks." This is relative-position housing demand with amplification, not bifurcation. **[ABS]** — [DOI](https://doi.org/10.1016/j.jedc.2019.103778)
- **Evans, Glavatskiy, Harré & Prokopenko (2021)**, "The impact of social influence in Australian real estate: market forecasting with a spatial agent-based model," *J. Economic Interaction and Coordination* (arXiv 2009.06914). A Greater-Sydney housing ABM whose agents' decisions include "fear of missing out, their trend following aptitude, and the strength of their submarket outreach," calibrated and validated on Sydney data. This is a direct precedent for a *housing ABM with a FOMO parameter*. It is simulation, not analytical thresholds. **[ABS]** — [DOI](https://doi.org/10.1007/s11403-021-00324-7); [arXiv](https://arxiv.org/abs/2009.06914)
- **Stephan, Fritzsch & Weiß (2025)**, "Riding the Crypto Rollercoaster: Agent-Based Insights into Bitcoin's Price Dynamics," SSRN 5096665/5118226. The OpenAlex hit came from the query "FOMO agent-based model market" and "fear of missing out bubble model", so FOMO is likely an agent rule. **[META]** — [DOI](https://doi.org/10.2139/ssrn.5096665)
- **Vu & Ichiba (2025)**, "Heterogenous Macro-Finance Model: A Mean-field Game Approach," arXiv 2502.10666. A mean-field game with expert and household classes, which "characterizes the deviating and fear-of-missing-out (FOMO) behaviors of households." FOMO is a descriptive label for an equilibrium pattern, not a preference. **[ABS]** — [arXiv](https://arxiv.org/abs/2502.10666)
- **DeMarzo, Kaniel & Kremer (2008)**, *RFS*. Relative-wealth concerns support bubbles in OLG equilibrium. **[META]** — [DOI](https://doi.org/10.1093/rfs/hhm032)
- Generic threshold results (prior notes, [B]/[V]): Brock & Durlauf (2001, *RES*) mean-field logit, multiplicity iff βJ > 1 at h ≈ 0; Brock & Hommes (1997/98) bifurcation in intensity of choice; Dieci & Westerhoff (2016, *JEDC*) housing boom-bust with supply; Bolt et al. (2019, *JEDC*) estimated housing heterogeneous expectations. — [Brock-Durlauf DOI](https://doi.org/10.1111/1467-937X.00168); [Dieci-Westerhoff](https://doi.org/10.1016/j.jedc.2016.07.011)

### Inferences
- The *mathematics* of our threshold will almost surely reduce to a Brock-Durlauf/global-games-type condition: effective social multiplier × choice sensitivity > 1. A referee will say so. The novelty must therefore lie in the **mapping from structural FOMO primitives to the threshold**. The effective coupling would be J_eff = λ_F·γ·E[gain] + κ + (∂h/∂m)·continuation value, which splits the social multiplier into a regret part, a position part and a rational scarcity part. The model should also show how **finite stock K/N and plot heterogeneity** shift the bifurcation point. That, rather than the existence of a bifurcation, is what is not in the literature found.
- Guimarães-Machado-Pereira is the most dangerous unread paper. Their framework (Frankel-Pauzner dynamic coordination with timing frictions) typically delivers a *unique* equilibrium with threshold switching, not multiplicity. If they model FOMO adoption of a network good with such thresholds, then "threshold conditions for FOMO-driven collective adoption" is partly done, for platforms. Our model would then need to be positioned as differing in three ways: rival/scarce goods (congestion and stock-out rather than network complementarity); regret indexed to peers' acquisitions; and boom-bust in prices rather than adoption paths.
- Panic-buying papers (Schmidt et al.; Noda-Teramoto) already show that rational scarcity alone can produce self-reinforcing rushes. Our behavioral FOMO terms must therefore deliver something rational stock-out fear cannot. Candidates are rushes when supply is *not* actually threatened, sensitivity to peer *visibility* holding stock information fixed, and busts or regret reversal after sell-out.

### Gaps
- Abstracts or full texts of Guimarães-Machado-Pereira (2025) and Park-Ryu-Webb (2023) are needed to finalize T3. SSRN and Elsevier hosts were blocked.
- Liu & Schiraldi (2014) may contain multiplicity or threshold results for durable-goods frenzies. Not read.
- The "Propagation Model of Panic Buying Under the Sudden Epidemic" (*Frontiers in Public Health* 2021, DOI 10.3389/fpubh.2021.675687) is an SIR-type contagion model that may report a basic reproduction number style threshold. Only the title was screened.

---

## Positioning: recommended framing and exact novelty wording

### Takeaway
Do not claim novelty in (a) defining FOMO as peer-dependent anticipated regret (Kaddouhah 2024; Cooper & Rege 2011), (b) regret-driven frenzies under stock-out (Nasiry & Popescu 2012; Özer & Zheng 2016), or (c) the existence of social-interaction bifurcations (Brock & Durlauf 2001; Brock & Hommes 1998). Claim novelty in the **integration** of these, in a setting that is defensibly unoccupied: a scarce, heterogeneous, illiquid asset market where peers' purchases are simultaneously a stock-out signal, a regret reference and a position shock. Also claim the **identification** and the **structural threshold mapping**.

### Cited Findings
- Closest papers, ranked by overlap, with how to position against each:
  1. Kaddouhah 2024 / 2025 / 2026 (T1). Adopt and cite their definition. We extend it from portfolio/lottery choice to irreversible timing over a finite, heterogeneous stock. — [2024](https://doi.org/10.1016/j.frl.2024.105344), [2025](https://doi.org/10.2139/ssrn.5276817), [2026](https://doi.org/10.2139/ssrn.7681801)
  2. Cooper & Rege 2011 (T1/T2). This is the formal origin of social regret and of separating it from conformity. We generalize their identification idea to a dynamic market with a rational scarcity channel. — [DOI](https://doi.org/10.1016/j.geb.2010.12.012)
  3. Nasiry & Popescu 2012; Özer & Zheng 2016 (T2). They have rational timing plus stock-out regret but no peers. We add peer indexing and show results that vanish without it. — [N&P](https://doi.org/10.1287/mnsc.1110.1473), [Ö&Z](https://doi.org/10.1287/mnsc.2014.2147)
  4. Guimarães, Machado & Pereira 2025 (T3). FOMO with dynamic coordination thresholds for network goods. We cover rival, scarce goods with congestion rather than complementarity, plus price boom-bust. — [DOI](https://doi.org/10.2139/ssrn.5620150)
  5. Schmidt, Westbrock & Hoegen 2023; Noda & Teramoto 2024 (T3). Rational scarcity cascades. We nest them as the γ = κ = 0 benchmark. — [SWH](https://doi.org/10.1016/j.jebo.2023.10.020), [NT](https://doi.org/10.3982/qe2126)
  6. Qin 2015 (T1/T3). Inaction regret leads to herds and bubble-riding. Our version uses peer-indexed regret plus scarcity. — [DOI](https://doi.org/10.1016/j.jet.2015.08.010)
  7. DeGraba 1995; Courty & Nasiry 2016; Amaldoss & Jain 2008; Qiu 2021 (T2). These are seller-induced frenzies. Our model is on the buyer side, with peer regret; the seller could be added as an extension. — [DeGraba](https://doi.org/10.2307/2555920), [C&N](https://doi.org/10.1111/poms.12394), [A&J](https://doi.org/10.1287/mksc.1070.0350)
  8. Zheng, Shou & Yang 2021 (T2/T3). Panic buying with social learning and threshold welfare effects. — [DOI](https://doi.org/10.1016/j.omega.2020.102238)
  9. DeMarzo, Kaniel & Kremer 2008; He 2026; Minetti, Peng & Jiang 2019 (relative position). — [DKK](https://doi.org/10.1093/rfs/hhm032), [He](https://doi.org/10.2139/ssrn.6579338), [MPJ](https://doi.org/10.1016/j.jedc.2019.103778)
  10. Evans et al. 2021 (housing ABM with a FOMO parameter, Sydney). This precedent must be cited for the ABM part. Our contribution is the analytical micro-foundation and threshold behind such a parameter. — [DOI](https://doi.org/10.1007/s11403-021-00324-7)
  11. Park, Ryu & Webb 2023 (FOMO and stability in a networked minority game). An econophysics precedent; our model is analytical and identified. — [DOI](https://doi.org/10.1016/j.physa.2023.129420)
  12. Filiz-Ozbay & Ozbay 2007; Fioretti et al. 2022 (regret in bidding and selling). — [F-O&O](https://doi.org/10.1257/aer.97.4.1407), [FVC](https://doi.org/10.1257/mic.20180260)

### Inferences
- **Recommended novelty wording (safe):**
  > "Building on the decision-theoretic definition of FOMO as peer-dependent anticipated regret (Kaddouhah, 2024; cf. social regret in Cooper and Rege, 2011), we develop the first model, to our knowledge, of FOMO in the *timing* of purchases from a finite stock of heterogeneous, illiquid assets. In our model, peers' purchases simultaneously (i) raise the rational risk of stock-out/preemption, (ii) amplify anticipated regret from missing out, and (iii) lower relative position. We show how these channels are separately identified by varying the visibility of peers' purchases independently of information about remaining supply and fundamentals. In the mean-field limit we derive a threshold condition, expressed in terms of regret intensity, peer visibility, positional concern and the supply-to-buyer ratio, at which purchase timing switches from staggered to collective rushes and the price path from stable to boom-bust. Rational scarcity-driven cascades (e.g., Schmidt et al., 2023; Noda and Teramoto, 2024) are nested as a special case."
- **Wording to avoid:** "first economic definition of FOMO"; "first model of FOMO"; "first to combine rational and behavioral motives for buying under scarcity" (Nasiry-Popescu and Özer-Zheng refute this); "first bifurcation analysis of herding/social influence in markets" (Brock-Durlauf and Brock-Hommes refute this); "first housing ABM with FOMO" (Evans et al. 2021 refutes this).
- **Verdict summary:**
  - T1 = **Already done** (definition), high confidence. The application to scarce-asset timing is open.
  - T2 = **Partially occupied**, medium confidence. Rational plus regret exists without peers, and social-utility frenzies exist without regret. The full combination with channel identification appears to be a gap.
  - T3 = **Partially occupied**, medium-low confidence. Generic thresholds and scarcity cascades exist, and FOMO-labelled coordination/minority-game models exist. A structural FOMO-to-threshold mapping for finite illiquid assets was not found, pending reading of Guimarães et al. (2025) and Park et al. (2023).

### Gaps
- Before submission: (1) read the full texts of Kaddouhah 2024, Cooper & Rege 2011, Guimarães-Machado-Pereira 2025 and Park-Ryu-Webb 2023; (2) run a Google Scholar forward-citation check on Cooper & Rege 2011 and Nasiry & Popescu 2012 for any later peer-indexed stock-out regret model. Semantic Scholar was rate-limited and Google Scholar was not used in this session.
- No coverage of non-English (e.g., Chinese-language pre-sale housing) formal literature beyond one Taiwanese thesis title.
