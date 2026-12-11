# Companion to the Launch-Day Model: symbols, definitions, results, and help when stuck

*A lookup sheet for [`fomo_launch_model.md`](fomo_launch_model.md) (version 0.3) and for the paper in `paper/`. Nothing here is new. Everything is stated once, briefly, with a pointer to where it is explained. "§" refers to sections of the model document.*

**Contents**

- [A. The model on one page](#a-the-model-on-one-page)
- [B. Symbols](#b-symbols)
- [C. Words and definitions](#c-words-and-definitions)
- [D. Assumptions](#d-assumptions)
- [E. Results at a glance](#e-results-at-a-glance)
- [F. Formula sheet](#f-formula-sheet)
- [G. The worked example: every number](#g-the-worked-example-every-number)
- [H. If you get stuck](#h-if-you-get-stuck)
- [I. Short maths refreshers for the harder steps](#i-short-maths-refreshers-for-the-harder-steps)
- [J. Old notation (v0.2) to new notation (v0.3)](#j-old-notation-v02-to-new-notation-v03)

---

## A. The model on one page

1. A unit mass of buyers, $k<1$ homes per buyer, a fixed launch price.
2. Each buyer **applies** or **waits**. A share $m$ applies.
3. If $m>k$ a lottery allocates the homes: an applicant wins with probability $Q(m)=\min\{1,k/m\}$.
4. A winner reserves (deposit $d$). Then everyone learns her own value. A reservation holder completes or cancels.
5. Leftover homes are sold later. A buyer who wants one gets it with probability $A(m)$.
6. A number $s(m;k)$ is displayed and pulls buyers towards applying with weight $a=\omega J$.
7. **Advantage of applying:** $\Delta(m)=Q(m)[u-D\,A(m)]-c_0+a\,s(m;k)$.
8. **Equilibrium:** $m=\sigma(\beta\Delta(m))$, equivalently $H(m)=L(m)-\Delta(m)=0$.
9. $H<0$: applications rise. $H>0$: applications fall. Stable equilibrium: $H$ goes from $-$ to $+$.

**The chain of results.**

```
model (§3)
  ├─ P1 existence, P2 uniqueness, P3 no majority rush without the display   (§4)
  ├─ Theorem 1: two folds  ── a* (rush possible), a† (calm lost)            (§5)
  │     ├─ Corollary 1: the whole picture via the curve h  (one / three / one equilibria)
  │     ├─ Corollary 2: what moves a*
  │     └─ Corollary 3: scarcity and display are complements
  ├─ Theorem 2: capped displays need more social weight                     (§6)
  ├─ Theorem 3: more supply shrinks or feeds a rush, depending on the display
  ├─ Proposition 4: deposits                                                 (§7)
  ├─ Proposition 5 (wedges), Theorem 4 (surplus falls with visibility)       (§8)
  └─ Finite markets: P6 (stability), barrier, P7 (passage time, a_T)         (§9)
```

---

## B. Symbols

"Ex." is the value in the worked example (§3.3, §3.10).

### B.1 The market

| Symbol | Name | Meaning | Range | Ex. | § |
|---|---|---|---|---|---|
| $k$ | supply per buyer | homes divided by buyers | $(0,1)$ | 0.6 | 3.1 |
| $m$ | share applying | share of buyers who apply at launch | $[0,1]$ | – | 3.1 |
| $\hat m$ | share reserved | $\min\{m,k\}$: homes reserved at launch, per buyer | $[0,k]$ | – | 3.5 |
| $p$ | launch price | posted, fixed | – | – | 3.1 |
| $g$ | spot premium | spot price is $p+g$ | $\ge0$ | 0 | 3.1 |
| $\chi$ | re-offer rate | fraction of cancelled homes returned to the spot market | $[0,1]$ | 0 | 3.1 |
| $Q(m)$ | allocation probability | $\min\{1,k/m\}$ | $(0,1]$ | – | 3.4 |
| $A(m)$ | spot availability | chance that a buyer who wants a home later gets one | $[0,1]$ | 1 for $m\le0.2$; $\frac{0.6-m}{0.5(1-m)}$ for $0.2<m<0.6$; 0 for $m\ge0.6$ | 3.5 |
| $A_k$ | availability after a sell-out | value of $A$ for $m\ge k$; 0 if $\chi=0$ | $[0,1)$ | 0 | 3.5 |
| $\bar m$ | rationing boundary | largest $m$ with $A=1$: $(k-q)/(1-\chi\pi-q)$ | $(0,k)$ if it exists | 0.2 | 3.5 |
| $\ell$ | loss rate at capacity | $-A'$ just below $k$ | $\ge0$ | 5 | 3.5 |
| $\bar\ell$ | loss rate at the rationing boundary | $-A'$ just above $\bar m$: $(1-\chi\pi-k)/(q(1-\bar m)^2)$ | $\ge0$ | 1.25 | 5.3 |
| $B_A$ | steepest loss rate | largest value of $-A'$ below $k$ | $\ge0$ | 5 | 4.2 |

### B.2 The buyer's value and the contract

| Symbol | Name | Meaning | Ex. | § |
|---|---|---|---|---|
| $V$ | common value | known part of the value of a home | – | 3.2 |
| $\varepsilon$ | private shock | personal part, mean zero, learned after launch, independent across buyers | $+2.3$ or $-2.3$ (with $V-p=-0.3$) | 3.2 |
| $X$ | net value | $V+\varepsilon-p$: how good a deal the home is at the launch price | $+2$ or $-2.6$, each ½ | 3.2 |
| $(z)^+$ | positive part | $\max\{z,0\}$ | – | 3.3 |
| $d$ | deposit | lost if the reservation is cancelled; $d=\infty$ means binding | $\infty$ | 3.1 |
| $c$ | commitment cost | borne by anyone who reserves | 0 | 3.1 |
| $c_0$ | application cost | paid by every applicant, successful or not | 0 | 3.1 |
| $u$ or $u(d)$ | value of an allocation | $E\max\{X,-d\}-c$ | $-0.3$ | 3.3 |
| $D$ | option value of waiting | $E(X-g)^+$ | 1 | 3.3 |
| $q$ | late demand | $\Pr(X>g)$: share of waiters who will want a home | 0.5 | 3.3 |
| $\pi$ | cancellation probability | $\Pr(X<-d)$ | 0 | 3.3 |
| $\tilde u$ | net value of an allocation | $u-D\,A_k$ | $-0.3$ | 3.8 |
| $b$ | shortfall | $-\tilde u$, used when $\tilde u<0$ | 0.3 | 3.8 |
| $b^+$ | positive part of the shortfall | $\max\{-\tilde u,0\}$; used in Prop. 2, which allows $\tilde u\ge0$ | 0.3 | 4.2 |
| $d^*$ | break-even deposit | the deposit with $u(d^*)=0$ | 2 (if a deposit is allowed) | 7.1 |

### B.3 The display and the social term

| Symbol | Name | Meaning | Ex. | § |
|---|---|---|---|---|
| $s(m;k)$ | displayed statistic | one of four formats (table in §3.6) | $m$ | 3.6 |
| $s_k$ | display at sell-out | $s(k;k)$: $k$ for counts, 1 for ratios | 0.6 | 3.6 |
| $s'_-$, $s'_+$ | slopes of the display at $k$ | just below and just above capacity | 1, 1 | 3.6 |
| $\bar s$, $\bar s'$ | display at the rationing boundary | value and slope at $\bar m$ | 0.2, 1 | 5.3 |
| $\bar\sigma_-$, $\bar\sigma_+$ | steepest display slopes | below and above capacity | 1, 1 | 4.2 |
| $J$ | sensitivity | how strongly a buyer responds to one unit of the display | – | 3.7 |
| $\omega$ | visibility | 0 hidden, 1 fully visible | – | 3.7 |
| $a$ | **social weight** | $\omega J$ | 0 or 1.5 | 3.7 |
| $E_k$ | supply elasticity of the display | $(k/s)\,\partial s/\partial k$ at given applications, **above capacity**: $0,\ 1,\ -1,\ 0$ for the four formats in table order | 0 | 6.2 |
| $\xi$ | inflation of the counter | buyers see $s+\xi$ | – | 5.6 |

### B.4 Incentives and equilibrium

| Symbol | Name | Meaning | Ex. | § |
|---|---|---|---|---|
| $\Delta(m)$ | advantage of applying | payoff(apply) − payoff(wait) | – | 3.8 |
| $\beta$ | choice precision | large = little noise | 2 | 3.9 |
| $\sigma(x)$ | logistic function | $1/(1+e^{-x})$ | – | T1 |
| $F(m)$ | response | $\sigma(\beta\Delta(m))$: share who want to apply | – | 3.9 |
| $L(m)$ | needed advantage | $\frac1\beta\ln\frac{m}{1-m}$ | – | 3.9 |
| $H(m)$ | needed minus offered | $L(m)-\Delta(m)$; zero at equilibrium | – | 3.9 |
| $L_k$ | | $L(k)$ | 0.2027 | 3.9 |
| $B_m$, $B_k$, $B_{\bar m}$ | noise slope | $L'(m)=1/(\beta m(1-m))$, at $m$, $k$, $\bar m$ | $B_k=2.083$, $B_{\bar m}=3.125$ | 3.9 |
| $m^*$ | an equilibrium | a zero of $H$ | 0.069; or 0.088, 0.481, 0.912 | 3.9 |
| $\underline m$, $\overline m$ | smallest, largest equilibrium | | – | 4.1 |

### B.5 The folds and thresholds

| Symbol | Name | Formula | Ex. | § |
|---|---|---|---|---|
| $a^*$ | capacity threshold | $(L_k+c_0+b)/s_k$ | 0.838 | 5.1 |
| $\rho_-$ | feedback minus noise just below $k$ | $D\ell+a^*s'_--B_k$ | 3.755 | 5.2 |
| $\rho_+$ | noise minus feedback just above $k$ | $B_k-b/k-a^*s'_+$ | 0.745 | 5.2 |
| $m_-(a)$, $m_+(a)$ | tipping point, rush, born at $k$ | $k-m_-\approx\frac{s_k}{\rho_-}(a-a^*)$, $m_+-k\approx\frac{s_k}{\rho_+}(a-a^*)$ | 0.481, 0.912 at $a=1.5$ | 5.3 |
| $a^\dagger$ | rationing threshold | $(L(\bar m)+c_0+D-u)/\bar s$ | 3.034 | 5.3 |
| $\tau_-$ | noise minus display feedback just below $\bar m$ | $B_{\bar m}-a^\dagger\bar s'$ | 0.091 | 5.3 |
| $\tau_+$ | feedback minus noise just above $\bar m$ | $D\bar\ell+a^\dagger\bar s'-B_{\bar m}$ | 1.159 | 5.3 |
| $h(m)$ | the threshold curve | $[L-Q(u-DA)+c_0]/s$; $m$ is an equilibrium iff $h(m)=a$ | Figure 4 | 5.4 |
| $N(m)$ | what the display must pay for above capacity | $L(m)+c_0+kb/m$ | – | 6.1 |
| $r$ | rush size | a share with $r\ge k$, $r\ge\tfrac12$ | – | 6.1 |
| $a^c(r)$ | rush threshold | smallest $N(m)/s(m;k)$ over $m\ge r$ | 1.44 (count), 2.16 (capped) for $r=0.9$ | 6.1 |

### B.6 Surplus

| Symbol | Name | Formula | Ex. | § |
|---|---|---|---|---|
| $W(m)$ | material surplus per buyer | $\hat m\,u+(1-\hat m)\,D\,A(m)-c_0m$ | 0.91 calm, $-0.18$ rush | 8.1 |
| $W'(m)$ | marginal material surplus | change in $W$ from one more application | $-1.3$ in the slack region | 8.2 |
| $\theta$ | felt-regret share | fraction of the social term really experienced by non-applicants | – | 8.3 |

### B.7 Finite markets and time

| Symbol | Name | Meaning | Ex. | § |
|---|---|---|---|---|
| $N$ | number of buyers | finite market size | 100 to 3,000 | 9.2 |
| $n$ | number registered | $n/N$ is the share | – | 9.2 |
| $\lambda_n$, $\mu_n$ | up and down rates | $(N-n)F(\cdot)$ and $n[1-F(\cdot)]$ | – | 9.2 |
| $\pi_n$ | long-run probability of state $n$ | (not the cancellation probability $\pi$) | – | 9.3 |
| $m_L$, $m_U$ | calm equilibrium, tipping point | used for the barrier | 0.088, 0.481 | 9.3 |
| $\mathcal B$ | barrier | $\beta\int_{m_L}^{m_U}H\,dm$ | 0.1615 | 9.3 |
| $T$ | length of the launch | in revision rounds per buyer | 40 | 9.2 |
| $T_k(a)$ | passage time | $\int_0^k dm/(F(m)-m)$ | 39 at $a=3.05$ | 9.5 |
| $a_T$ | horizon threshold | $T_k(a_T)=T$; exists only if $T>-\ln(1-k)$ | 3.049 | 9.5 |
| $\epsilon$ | distance past the fold | $a-a^\dagger$ | – | 9.5 |
| $\lambda$, $\nu$ | adjustment speeds | of choices and of forecasts | – | 9.1 |
| $e$ | forecast | buyers' expectation of $m$ | – | 9.1 |

**Letters that look alike. Check here first.**

| Do not confuse | with |
|---|---|
| $D$ (option value of waiting) | $d$ (deposit), $\Delta$ (advantage of applying) |
| $a$ (social weight) | $a^*$, $a^\dagger$, $a_T$, $a^c(r)$ (four thresholds for $a$) |
| $u$ (value of an allocation) | $\tilde u$ (the same, net of what the spot market offers after a sell-out) |
| $\bar m$ (rationing boundary, a fixed number) | $\underline m,\overline m$ (smallest, largest equilibrium), $m_-,m_+$ (the pair born at $k$), $\hat m=\min\{m,k\}$ |
| $\pi$ (cancellation probability) | $\pi_n$ (long-run probability of state $n$) |
| $L(m)$ (needed advantage) | $\ell$ (loss rate of availability) |
| $k$ (homes per buyer) | $N$ (number of buyers) |
| $\sigma(\cdot)$ (logistic function) | $\bar\sigma_\pm$ (steepest slopes of the display) |
| $\lambda$ (adjustment speed) | $\lambda_n$ (up rate of the chain) |

---

## C. Words and definitions

| Term | Definition |
|---|---|
| **Apply / wait** | The two choices at launch. "Register" and "apply" mean the same. |
| **Allocation, reservation** | A home assigned to an applicant at launch. It becomes a sale only if completed. |
| **Sells out** | $m\ge k$: every home is reserved at launch. |
| **Oversubscribed** | $m>k$: more applicants than homes; a lottery is held. |
| **Overpriced** | $u<0$: a reservation loses money on average. |
| **Negative net value** | $\tilde u<0$: a reservation is worth less than what the spot market still offers after a sell-out. Same as overpriced when cancelled homes are not re-offered. |
| **Shortfall** | $b=-\tilde u$. |
| **Slack / rationed spot market** | Slack: leftover homes cover late demand, $A=1$. Rationed: they do not, $A<1$. |
| **Rationing boundary** | $\bar m$, where the spot market turns from slack to rationed. |
| **Scarcity channel** | The term $-D\,A(m)$ in $\Delta$. Active between $\bar m$ and $k$. |
| **Social channel / social term** | The term $a\,s(m;k)$ in $\Delta$. |
| **Dilution** | Above capacity, more applicants lower each applicant's chance $k/m$ of winning. |
| **Capped display** | Stops growing at sell-out (reserved-unit count, share reserved). |
| **Count / ratio display** | Measured in buyers / measured relative to homes. |
| **Decision utility** | What drives choices; includes the social term. |
| **Material surplus** | Buyers' payoff from homes and money only; excludes the social term. |
| **Equilibrium** | A share $m^*$ with $m^*=\sigma(\beta\Delta(m^*))$, i.e. $H(m^*)=0$. |
| **Regular equilibrium** | $H$ has a nonzero slope there. |
| **Stable equilibrium** | $H$ goes from negative to positive: the market returns after a small disturbance. |
| **Unstable equilibrium, tipping point, critical mass** | $H$ goes from positive to negative: the boundary between two basins. |
| **Calm launch / rush** | The stable equilibrium below $\bar m$ / the stable equilibrium above $k$. |
| **Majority rush** | An equilibrium with $m^*>\tfrac12$ (and usually $\ge k$). |
| **Bistable** | Two stable equilibria exist for the same parameters. |
| **Extremal equilibria** | The smallest and the largest one. |
| **Kink** | A point where a continuous curve changes slope abruptly. $\Delta$ and $H$ have kinks at $\bar m$ and $k$. |
| **Fold** | A parameter value at which two equilibria appear or disappear together. |
| **Nonsmooth fold** | A fold that happens at a kink. The two equilibria separate *linearly* in the parameter. |
| **Smooth fold (saddle-node)** | A fold at a smooth tangency. The two equilibria separate like a *square root*. |
| **Local / global result** | Local: true near one point (e.g. near $k$). Global: true for the whole range of $m$. |
| **Sufficient / necessary** | Sufficient: the condition guarantees the conclusion. Necessary: the conclusion cannot hold without it. Proposition 2 and Corollary 3 give sufficient conditions only. |
| **Wedge** | $\Delta-W'$: the part of the private incentive that is not a gain for buyers as a group. |
| **Congestion externality** | The harm an applicant does to waiting buyers by taking a home they might have bought. |
| **Mean-field / continuum** | The model with infinitely many tiny buyers. |
| **Birth–death chain** | A random process that moves one step up or down at a time. |
| **Stationary distribution** | The long-run share of time the chain spends in each state. |
| **Barrier** | $\mathcal B$: the area under $H$ between calm and tipping point, times $\beta$. Governs how rare a spontaneous rush is. |
| **Passage time** | Time for the smooth dynamics to travel from 0 to capacity. |
| **Bottleneck** | The stretch near $\bar m$ where travel is slow just beyond $a^\dagger$. |
| **History-dependent selection** | Which stable equilibrium a launch reaches depends on its opening registrations. |
| **Reduced-form effect** | The measured effect of a treatment on an outcome, without recovering the underlying parameters. |

---

## D. Assumptions

| Assumption | Says | Why it is there | Fails when |
|---|---|---|---|
| Continuum of buyers | No single buyer moves the totals | Makes $m$ deterministic | Small markets: see §9 |
| Private independent shocks | Others' choices carry no information about my value | Isolates social influence from learning | Buyers infer quality from the counter |
| Passive seller | Price, deposit, supply, display are given | Keeps the focus on buyers | The developer optimises |
| Random rationing | Lottery at launch and on the spot market | Simple, common in practice | Priority schemes, queues |
| **Assumption 1** (availability) | $A$ continuous, never increasing, constant at $A_k<1$ above $k$, smooth except at kinks | Applications never *improve* the prospects of waiting | So many cancelled homes return that $\chi\pi>1-k$ |
| **Assumption 2** (display) | $s\ge0$, never decreasing in $m$, smooth below and above $k$, concave above $k$, $s_k>0$ | Covers the four formats; concavity is used in Theorem 1(c) | Exotic displays |
| Logit noise | Share applying is $\sigma(\beta\Delta)$ | Smooth response; standard | Other noise shapes (thresholds would change, structure would not) |
| Negative net value ($\tilde u<0$) | Needed for Prop. 3, Thm 1, Thm 2 | Defines the "trap" case | Real launch discounts, cheap deposits |
| No re-offers ($\chi=0$) | Needed for Cor. 3, Thm 3, Prop. 4(3) | Keeps $\tilde u=u$ and $A$ independent of $d$ | Cancelled homes go back on sale |
| Same $J$ across formats | Needed for the comparison in Thm 2 | A controlled comparison | Buyers react differently to different formats |

---

## E. Results at a glance

| Result | Says (one line) | Intuition (one line) | Uses | § |
|---|---|---|---|---|
| **Prop. 1** existence and structure | An equilibrium exists; smallest and largest are stable (when regular) and rise with $a$, $u$, fall with $c_0$, $D$ (weakly) | $H$ runs from $-\infty$ to $+\infty$; lowering $H$ pushes crossings right | T2 | 4.1 |
| **Prop. 2** uniqueness | One equilibrium if feedback never exceeds $4/\beta$ | Several moods need feedback stronger than noise | T1, T3 | 4.2 |
| **Prop. 3** no majority rush without the display | $a=0$, $\tilde u<0$ ⟹ $\Delta<0$ everywhere, $m^*<\tfrac12$ | Scarcity makes waiting worse but never worse than a bad prize | T1 | 4.3 |
| **Thm 1(a)** | $m=k$ is an equilibrium iff $a=a^*$ | Display at sell-out exactly pays for noise, cost and shortfall | – | 5.1 |
| **Thm 1(b)** capacity fold | If $\rho_\pm>0$: past $a^*$ a tipping point and a rush are born at $k$, separating linearly | The V-shaped bottom of $H$ dips below zero | T4, T7 | 5.3 |
| **Thm 1(c)** global threshold | $k\ge\tfrac12$, $\rho_+>0$: sold-out equilibrium iff $a\ge a^*$; unique and stable for $a>a^*$ (at $a=a^*$ it is $m=k$, attracting from above only) | $H$ is bowl-shaped above $k$ | T6 | 5.3 |
| **Thm 1(d)** rationing fold | If $\tau_\pm>0$: at $a^\dagger$ the calm equilibrium and the tipping point meet at $\bar m$ and vanish | The inverted-V top of $H$ dips below zero | T4, T7 | 5.3 |
| **Cor. 1** two-fold regime | If $h$ goes up–down–up: one, three, one equilibria, with boundaries $a^*<a^\dagger$ | Read equilibria off a horizontal line on the curve $h$ | T2, T3 | 5.4 |
| **Cor. 2** what moves $a^*$ | $a^*$ rises with $c_0$, $b$, $A_k$; falls with counter inflation, and with scarcity (ratio displays; application count if $\rho_+>0$) | Direct from the formula | calculus | 5.6 |
| **Cor. 3** complementarity | Each channel alone: one mood. Both: at least three equilibria (two stable if equilibria are isolated) | Scarcity destabilises calm, display sustains rush | P2, Thm 1(b), T2 | 5.7 |
| **Thm 2** display and thresholds | Capping multiplies the needed social weight by between $r/k$ and $1/k$ | A capped counter shows homes, not people | T2 | 6.1 |
| **Thm 3** supply response | Below capacity more supply calms. In a rush it shrinks applications under three formats and raises them under the reserved-unit count | Lottery effect against display effect | T4 | 6.2 |
| **Prop. 4** deposits | Lower deposit: higher $u$, more applications, more cancellations (no re-offers) | A cheaper option is more attractive to everyone | P1 | 7.1 |
| **Prop. 5** wedges | $\Delta-W'=$ social term + congestion (below $k$) or + share of the prize (above $k$) | What I gain that the group does not | calculus | 8.2 |
| **Thm 4** visibility and surplus | $\tilde u\le0$: $W$ falls with $m$, hence with $a$ at the extreme equilibria | A rush destroys option value | P1 | 8.3 |
| **Prop. 6** adaptive forecasts | Same stability condition $H'>0$ | Trace and determinant of a 2×2 system | linear algebra | 9.1 |
| **Barrier** (§9.3) | $\frac1N\ln(\text{expected first-passage time})\to\mathcal B=\beta\int_{m_L}^{m_U}H$ | A hill climbed by luck; exponentially rare in $N$ | detailed balance | 9.3 |
| **Prop. 7** passage time | Past $a^\dagger$: $T_k\sim\text{coef}\times\ln\frac{1}{a-a^\dagger}$; large markets tip at $a_T>a^\dagger$ | A bottleneck where calm used to be | Thm 1(d), Cor. 1 | 9.5 |

**What each result needs (so you can see what breaks when an assumption is dropped).**

| Result | $\tilde u<0$ | $\chi=0$ | slack region exists | $k\ge\tfrac12$ | slope conditions |
|---|---|---|---|---|---|
| Prop. 1, 2 | – | – | – | – | – |
| Prop. 3 | yes | – | – | for "no sell-out" | – |
| Thm 1(b) | yes | – | – | – | $\rho_\pm>0$ |
| Thm 1(c) | yes | – | – | yes | $\rho_+>0$ |
| Thm 1(d) | – | – | yes | – | $\tau_\pm>0$ |
| Cor. 1 | – | – | yes | – | $h$ up–down–up |
| Cor. 3 | yes | yes | – | – | $\rho_\pm>0$ and two bounds |
| Thm 2 | yes | – | – | via $r\ge\tfrac12$ | – |
| Thm 3 | for the signs ($u<0$) | yes | – | $m^*>\tfrac12$ for the signs | stable, regular |
| Prop. 4(3) | – | yes | – | – | – |
| Thm 4 | $\tilde u\le0$ | – | – | – | – |
| Prop. 7 | – | – | yes | – | Cor. 1 regime, $\tau_\pm>0$ |

---

## F. Formula sheet

**Primitives.**
$$u(d)=E\max\{X,-d\}-c=EX^+-c-\int_0^d\Pr(X<-t)\,dt,\quad D=E(X-g)^+,\quad q=\Pr(X>g),\quad \pi=\Pr(X<-d).$$

**Market.**
$$Q(m)=\min\{1,k/m\},\qquad A(m)=\min\Bigl\{1,\frac{k-(1-\chi\pi)\hat m}{q(1-\hat m)}\Bigr\},\qquad \bar m=\frac{k-q}{1-\chi\pi-q},\qquad A_k=\min\Bigl\{1,\frac{\chi\pi k}{q(1-k)}\Bigr\}.$$
$$\ell=\frac{1-\chi\pi-k}{q(1-k)^2},\qquad \bar\ell=\frac{1-\chi\pi-k}{q(1-\bar m)^2}\qquad(\text{linear benchmark: }A=1-m/k\text{ for }m\le k,\ 0\text{ above};\ \ell=1/k).$$

**Incentive.**
$$\Delta(m)=Q(m)[u-DA(m)]-c_0+a\,s(m;k)=\begin{cases}u-DA(m)-c_0+a\,s,&m\le k\\[2pt]\dfrac km\tilde u-c_0+a\,s,&m>k\end{cases}\qquad \tilde u=u-DA_k=-b.$$
$$\Delta'(m)=\begin{cases}D\,(-A'(m))+a\,s'(m),&m<k\\[2pt]\dfrac{kb}{m^2}+a\,s'(m),&m>k\end{cases}$$

**Equilibrium.**
$$L(m)=\frac1\beta\ln\frac{m}{1-m},\quad L'(m)=B_m=\frac{1}{\beta m(1-m)}\ge\frac4\beta,\quad H=L-\Delta,\quad H(m)=s(m;k)\,[h(m)-a].$$
$$h(m)=\frac{L(m)-Q(m)[u-DA(m)]+c_0}{s(m;k)},\qquad \frac{dm^*}{da}=\frac{s(m^*;k)}{H'(m^*)}.$$

**Thresholds.**
$$a^*=\frac{L_k+c_0+b}{s_k},\quad \rho_-=D\ell+a^*s'_--B_k,\quad \rho_+=B_k-\frac bk-a^*s'_+ .$$
$$a^\dagger=\frac{L(\bar m)+c_0+D-u}{\bar s},\quad \tau_-=B_{\bar m}-a^\dagger\bar s',\quad \tau_+=D\bar\ell+a^\dagger\bar s'-B_{\bar m}.$$
$$a^c(r)=\min_{m\in[r,1)}\frac{L(m)+c_0+kb/m}{s(m;k)}\ \xrightarrow{\ \beta\to\infty\ }\ \frac{c_0+kb}{s(1;k)},\qquad \frac rk\le\frac{a^c_{\text{capped}}}{a^c_{\text{uncapped}}}\le\frac1k .$$
**Uniqueness (sufficient).** $\beta\max\{DB_A+a\bar\sigma_-,\ a\bar\sigma_++b^+/k\}\le4$.

**Supply response above capacity ($\chi=0$, regular stable equilibrium; the inequality is for $\tilde u<0$, $m^*>\tfrac12$).**
$$\frac{dm^*}{dk}=\frac{1}{H'(m^*)}\Bigl[\frac{u}{m^*}+a\frac{\partial s}{\partial k}\Bigr]>0\iff E_k>\frac{kb/m^*}{L(m^*)+c_0+kb/m^*}.$$

**Surplus.**
$$W(m)=\hat m\,u+(1-\hat m)DA(m)-c_0m,\qquad \Delta-W'=\begin{cases}a\,s+(1-m)D(-A'),&m<k\\ a\,s+\frac km\tilde u,&m>k\end{cases}$$

**Finite market.**
$$\lambda_n=(N-n)F\bigl(\tfrac{n}{N-1}\bigr),\quad \mu_n=n\bigl[1-F\bigl(\tfrac{n-1}{N-1}\bigr)\bigr],\quad \frac{\pi_{n+1}}{\pi_n}=\frac{\lambda_n}{\mu_{n+1}}\approx e^{-\beta H(m)},\quad \mathcal B=\beta\int_{m_L}^{m_U}H\,dm .$$
$$T_k(a)=\int_0^k\frac{dm}{F(m;a)-m}\approx\frac{1}{\beta\bar m(1-\bar m)}\Bigl(\frac1{\tau_-}+\frac1{\tau_+}\Bigr)\ln\frac1{a-a^\dagger},\qquad T_k(a_T)=T\quad(T>-\ln(1-k)) .$$

---

## G. The worked example: every number

**Inputs.** $X=+2$ or $-2.6$ with probability ½ each; binding reservation; $c=c_0=g=\chi=0$; $k=0.6$; $\beta=2$; application count $s=m$.

| Quantity | How | Value |
|---|---|---|
| $u$ | $\tfrac12(2)+\tfrac12(-2.6)$ | $-0.3$ |
| $D$ | $\tfrac12(2)+\tfrac12(0)$ | 1 |
| $q$, $\pi$ | | 0.5, 0 |
| $\tilde u$, $b$ | $A_k=0$ | $-0.3$, 0.3 |
| $A(m)$ | | 1 for $m\le0.2$; $(0.6-m)/(0.5(1-m))$ for $0.2<m<0.6$; 0 for $m\ge0.6$ |
| $\bar m$ | $(0.6-0.5)/(1-0.5)$ | 0.2 |
| $\ell$ | $0.4/(0.5\times0.4^2)$ | 5 |
| $\bar\ell$ | $0.4/(0.5\times0.8^2)$ | 1.25 |
| $L_k$ | $\tfrac12\ln(0.6/0.4)$ | 0.2027 |
| $B_k$ | $1/(2\times0.6\times0.4)$ | 2.0833 |
| $a^*$ | $(0.2027+0.3)/0.6$ | **0.8379** |
| $\rho_-$ | $5+0.8379-2.0833$ | 3.7546 |
| $\rho_+$ | $2.0833-0.5-0.8379$ | 0.7454 |
| $L(\bar m)$ | $\tfrac12\ln(0.2/0.8)$ | $-0.6931$ |
| $B_{\bar m}$ | $1/(2\times0.2\times0.8)$ | 3.125 |
| $a^\dagger$ | $(-0.6931+1+0.3)/0.2$ | **3.0343** |
| $\tau_-$ | $3.125-3.0343$ | 0.0907 |
| $\tau_+$ | $1.25+3.0343-3.125$ | 1.1593 |
| Equilibrium, $a=0$ | $\sigma(-2.6)$ | 0.0691 |
| Equilibria, $a=1.5$ | see §3.10 | 0.0882, 0.4806, 0.9123 |
| Bistable range | Corollary 1 | $(0.838,\ 3.034)$ |
| $W$ hidden / calm at $a=1.5$ / rush | $0.069(-0.3)+0.931$; …; $0.6(-0.3)$ | 0.910 / 0.885 / $-0.18$ |
| Rush threshold $r=0.9$ | count / capped count | 1.443 / 2.164 |
| $dm^*/dk$ at $a=2$ | count / capped count | $-0.020$ / $+0.369$ |
| With deposit $d<2.6$ | $u(d)=1-d/2$, $\pi=\tfrac12$, $d^*=2$ | – |
| Barrier at $a=1.5$ | $2\int_{0.088}^{0.481}H\,dm$ | 0.1615 |
| $\log_{10}$ time to tip at $a=1.5$ | $N=100,300,1000,3000$ | 8.0, 22.0, 71.1, 211.4 |
| Passage-time coefficient | $(1/0.0907+1/1.1593)/0.32$ | 37.1 |
| $T_k$ at $a=3.035,\ 3.05,\ 3.1,\ 3.2$ | | 107.6, 39.2, 21.8, 14.3 |
| $a_T$ for $T=20,40,100$ | | 3.114, 3.049, 3.035 |

All of these are printed by `python3 docs/theory/code/make_guide_figures.py`.

---

## H. If you get stuck

**H1. "Why is equilibrium $H=0$ and not $\Delta=0$?"**
Because choices are noisy. $\Delta$ is the *incremental* payoff of applying instead of waiting. $\Delta=0$ means a buyer is indifferent, and then half the buyers apply. Equilibrium asks for *consistency*: if a share $m$ applies, the share that wants to apply must also be $m$. That is $m=\sigma(\beta\Delta(m))$. Taking log-odds on both sides gives $L(m)=\Delta(m)$.

**H2. "I keep forgetting which sign of $H$ means what."**
$H=$ needed − offered. Negative: more advantage is on offer than is needed to keep $m$ buyers in, so more come: $m$ rises. Positive: $m$ falls. One picture: $H$ is negative on the far left (almost nobody applies, yet a few always do, so $m$ rises) and positive on the far right.

**H3. "Why is the equilibrium stable where $H$ is rising?"**
Rising through zero means: slightly below the equilibrium $H<0$ (so $m$ rises, back towards it), slightly above $H>0$ (so $m$ falls, back towards it).

**H4. "What is the difference between $a$, $J$ and $\omega$?"**
$J$ is the buyer's sensitivity (psychology). $\omega$ is how visible the display is (policy or design). Only their product $a=\omega J$ enters the model. "Raising $a$" can mean a more visible counter or more sensitive buyers.

**H5. "There are four thresholds for $a$. Which is which?"**
$a^*$: a rush becomes possible (born at capacity). $a^\dagger$: calm disappears (at the rationing boundary). $a_T$: a calm launch in a large market tips before closing (above $a^\dagger$; close to it for a long launch; exists only if the launch lasts longer than $-\ln(1-k)$; reachable through visibility only if $J\ge a_T$). $a^c(r)$: the smallest social weight for a rush of size at least $r$ (equals $a^*$ when $r=k$, $k\ge\tfrac12$, $\rho_+>0$).

**H6. "Why does the launch not tip at $a^*$, if a rush exists from there on?"**
Existing is not the same as being reached. Just past $a^*$ the calm launch is still a stable equilibrium, and the tipping point sits almost at capacity. A launch that starts calm stays calm unless something pushes it over the tipping point. Calm stops being available only at $a^\dagger$ (in the two-fold regime of Corollary 1).

**H7. "Overpriced or negative net value?"**
Overpriced: $u<0$. Negative net value: $\tilde u=u-DA_k<0$. The second compares the allocation with what you could still get after a sell-out. If nothing is left after a sell-out ($A_k=0$) the two are the same. If cancelled homes return, an allocation can have positive value ($u>0$) and still negative *net* value.

**H8. "Why does availability stay at 1 and then fall?"**
At low $m$ there are more leftover homes ($k-m$) than buyers who will want one later ($q(1-m)$). Everyone who wants one gets one. As $m$ grows, leftover homes shrink faster than late demand. They are equal at $\bar m$. Beyond it there is a shortage.

**H9. "Above capacity, why does a higher $m$ make applying *more* attractive when the prize is bad?"**
Above capacity the applicant's material payoff is $\frac km\tilde u$. With $\tilde u<0$ this is a loss, weighted by the chance $k/m$ of "winning". More applicants make that chance smaller, so the expected loss is smaller. Applying becomes less bad.

**H10. "What do $\rho_-$, $\rho_+$, $\tau_-$, $\tau_+$ have in common?"**
Each is "feedback minus noise" or "noise minus feedback" on one side of one corner, arranged so that **positive means the corner has the right shape**: a V at $k$ (down then up), an inverted V at $\bar m$ (up then down).

| Corner | Left of it | Right of it |
|---|---|---|
| $\bar m$ | $\tau_->0$: noise beats the display, $H$ rising | $\tau_+>0$: scarcity + display beat noise, $H$ falling |
| $k$ | $\rho_->0$: scarcity + display beat noise, $H$ falling | $\rho_+>0$: noise beats dilution + display, $H$ rising |

**H11. "Why linear and not square-root separation?"**
At a smooth minimum $H$ looks like a parabola, $H\approx c\,x^2-\text{(shift)}$; solving gives $x\approx\sqrt{\text{shift}/c}$. At a corner $H$ looks like a V, $H\approx\rho\,|x|-\text{(shift)}$; solving gives $|x|\approx\text{shift}/\rho$. Square root in the first case, proportional in the second.

**H12. "How can more supply raise applications?"**
Only above capacity, with cancelled homes withheld, at a stable rush, and only when the display grows with supply strongly enough. Under "units reserved", a bigger launch shows a bigger number at sell-out. The social pull $a\,s$ rises, and this outweighs the fact that a bad prize has become easier to win. See §6.2.

**H13. "Why does material surplus fall with applications even when $u>0$?"**
With equal prices and no re-offers, an early reservation is worth at most as much as deciding later ($u\le D$): you commit before you know. Each application moves a home from an informed late buyer to an uninformed early one. That changes only with a real launch discount ($g>0$).

**H14. "Why do buyers who cancelled not return to the spot market?"**
They cancelled because $X<-d\le0$: the home is a bad deal for them at the launch price, and the spot price is at least as high.

**H15. "The application count is $s=m$. But $m$ is a share, not a count."**
The model fixes the number of buyers, so counts are measured per buyer. "5,500 registrations" with 10,000 buyers is $m=0.55$. What matters is how the statistic scales with $m$ and $k$.

**H16. "What is the curve $h$ and why is it enough?"**
$h(m)$ is the equilibrium condition solved for $a$. Every question "which $m$ are equilibria at this $a$?" becomes "where does the horizontal line at height $a$ cut the curve?". Rising parts are stable, falling parts unstable. Its local minimum is $a^*$ (at $k$) and its local maximum is $a^\dagger$ (at $\bar m$) in the two-fold regime. Outside that regime the curve can have a different shape, and the same reading applies to whatever shape it has.

**H17. "Local versus global: why was Corollary 1 needed?"**
Theorem 1(b) and (d) each look at a small neighbourhood of one corner. They cannot rule out, for example, that the two thresholds come in the opposite order (they can: see the counterexample in §5.4). Corollary 1 adds a condition on the *whole* curve $h$ and then describes *all* equilibria for *every* $a$.

**H18. "Is the barrier formula exact?"**
It is exact as a limit: $\frac1N\ln(\text{expected time})\to\mathcal B$. For a given $N$ the time is $e^{N\mathcal B}$ times a factor that grows more slowly than exponentially. The table in §9.3 shows the convergence.

**H19. "Why is the launch length measured in 'revision rounds'?"**
One unit of time is the average time between two reconsiderations by the same buyer. The model has no calibration that turns this into hours or days.

**H20. "Which results are theorems and which are computed examples?"**
Everything called Proposition, Theorem or Corollary is proven in the paper. In the guide, most proofs are complete; the barrier formula (§9.3) and Proposition 7 (§9.5) are given as step-by-step **sketches**, with the full arguments in the paper's appendix. The tables of probabilities and waiting times in §9 are exact computations **for the worked example**. §10 is a simulation.

---

## I. Short maths refreshers for the harder steps

### I.1 The implicit function theorem at a corner (Theorem 1(b), (d))

At a corner the function $H$ is not smooth, so the theorem cannot be applied to $H$ directly. The trick: $H$ is made of **two smooth pieces glued at the corner**. Extend each piece smoothly past the corner (pretend it continues). Apply the theorem to each extended piece. Each gives one solution curve. Then throw away the part of each curve that lies on the wrong side of the corner, because there the true $H$ is the *other* piece. What survives are the real equilibria.

### I.2 Straight-line approximation in two variables

Near a point $(m_0,a_0)$ where $G=0$: $G(m,a)\approx G_m\,(m-m_0)+G_a\,(a-a_0)$. Setting this to zero gives $m-m_0\approx-\dfrac{G_a}{G_m}(a-a_0)$. In Theorem 1(b): $G_a=-s_k$ on both sides, $G_m=-\rho_-$ on the left and $+\rho_+$ on the right.

### I.3 A convex function crosses zero once (Theorem 1(c))

Convex means: the graph lies **on or above every straight line through two of its points, outside the stretch between them**. Suppose $g$ is convex, $g(x_0)<0$, and $z>x_0$ is a point with $g(z)=0$. The line through $(x_0,g(x_0))$ and $(z,0)$ slopes upward. To the right of $z$ the graph of $g$ lies on or above that line, so $g>0$ there. Hence $g$ has no second zero to the right of $z$, and it is rising when it passes through $z$. Together with the IVT (a zero exists if $g$ is positive somewhere further right) this gives **exactly one** crossing.

### I.4 Why $L$ is convex for $m\ge\tfrac12$

$L'(m)=\dfrac{1}{\beta m(1-m)}$. The product $m(1-m)$ is largest at $m=\tfrac12$ and shrinks as $m$ moves towards 1. So $L'$ increases on $[\tfrac12,1)$, which is what convex means.

### I.5 Flow balance in a birth–death chain (§9.3)

In the long run, the flow of probability from state $n$ up to $n+1$ must equal the flow from $n+1$ down to $n$: $\pi_n\lambda_n=\pi_{n+1}\mu_{n+1}$. (Otherwise probability would pile up on one side.) So $\pi_{n+1}/\pi_n=\lambda_n/\mu_{n+1}$, and multiplying these ratios along a path gives the probability of any state relative to any other.

### I.6 From a product of ratios to an integral

$\ln\dfrac{\pi_{n+1}}{\pi_n}\approx-\beta H(n/N)$. Summing over the steps from $n=Nm_L$ to $n=Nm_U$: $\ln\dfrac{\pi(m_U)}{\pi(m_L)}\approx-\beta\sum H(n/N)\approx-N\beta\int_{m_L}^{m_U}H(m)\,dm$, because a sum of $N\,(m_U-m_L)$ terms spaced $1/N$ apart is $N$ times the integral.

### I.7 The integral in Proposition 7

$\displaystyle\int_0^\eta\frac{dx}{c+\tau x}=\frac1\tau\Bigl[\ln(c+\tau x)\Bigr]_0^\eta=\frac1\tau\ln\frac{c+\tau\eta}{c}$. With $c=\bar s\,\epsilon$ small this is $\approx\frac1\tau\ln\frac1\epsilon$ plus a constant. Compare the smooth case: $\displaystyle\int_{-\infty}^{\infty}\frac{dx}{\epsilon+x^2}=\frac{\pi}{\sqrt\epsilon}$, which is much larger for small $\epsilon$.

### I.8 Stability of a two-variable linear system (Proposition 6)

For $\dot z=Mz$ with a 2×2 matrix $M$: the system returns to rest from every small disturbance exactly when trace$(M)<0$ and det$(M)>0$. If det$(M)<0$ there is one direction along which it runs away (a "saddle").

### I.9 Why $F/(1-F)=e^{\beta\Delta}$

$F=\dfrac{1}{1+e^{-\beta\Delta}}$, so $1-F=\dfrac{e^{-\beta\Delta}}{1+e^{-\beta\Delta}}$ and the ratio is $e^{\beta\Delta}$.

---

## J. Old notation (v0.2) to new notation (v0.3)

| v0.2 | v0.3 | Comment |
|---|---|---|
| "buy now" | "apply" | Applying leads to a reservation, not directly to a purchase |
| $a=u-D$ (net appeal) | no single symbol; $u-D$ appears in $a^\dagger$ | **$a$ now means $\omega J$** |
| $\omega J$ | $a$ | social weight |
| $u=V-p-c$ | $u(d)=E\max\{X,-d\}-c$ | now includes the cancellation option |
| $D=\delta G$ | $D=E(X-g)^+$ | derived from $X$ |
| $1-m/k$ | $A(m)$ | linear rule kept as a benchmark, with $\ell=1/k$ |
| $S=D/k+\omega J$ | $DB_A+a\bar\sigma_-$ | the "total feedback" of Proposition 2 |
| $\beta S=4$ | Proposition 2 | sufficient bound only |
| $g(m)=F(m)-m$ (the gap) | $H(m)=L(m)-\Delta(m)$ | opposite sign: $g>0\iff H<0$ |
| the crowd share $m$ shown | $s(m;k)$ shown | four formats |
| Prop. 0 | Prop. 1 | |
| Prop. 1, 2 | Prop. 3 and the worked example | |
| Prop. 3 | Prop. 2 | |
| Prop. 4 | Theorem 1, Corollary 1 | |
| Prop. 5 | Remark after Prop. 1 | |
| Prop. 6 | retired; see §12 | |
