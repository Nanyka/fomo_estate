# A Launch-Day Model of Scarcity and Social Influence (FOMO)

*The theoretical core of the FOMO Estate research project. Version 0.3. This version follows the paper in `paper/main.tex` result by result, and explains each step in plain words.*

*Companion file: [`fomo_launch_companion.md`](fomo_launch_companion.md) is a lookup sheet. It lists every symbol, definition, assumption and result on one line each, with the numbers of the worked example. Keep it open in a second window.*

---

## 0. How to read this document

This document builds a small model of **launch day**. A developer offers a limited number of new homes. Each buyer decides whether to **apply now** or **wait**. We then **prove** what the model implies, one step at a time.

Every proof is written so that you can follow it with high-school algebra and a few facts from first-year calculus, all collected in Section 2. After each formal step there is a box called **"In plain words"** that says what just happened and why it matters economically.

Every result has a status label:

| Label | Meaning |
|---|---|
| **Proven** | Full mathematical proof in this document. |
| **Proven + checked** | Proven, and also confirmed by the computer on random examples in `abm/experiments/verify_theory.py` (Section 13). |
| **Computed** | An exact numerical calculation for the worked example, not a general theorem. |
| **Illustration** | A simulation result. It shows what can happen. It proves nothing in general. |

### 0.1 A suggested reading order

1. Read Section 1 (the story) and Section 3 (the model). Do the hand calculations in Section 3.10.
2. Read Section 4 (three basic results). These are short.
3. Read Section 5 (the two folds). This is the centre of the paper. Look at Figure 4 until it feels obvious.
4. Sections 6 to 9 can be read in any order.
5. When a symbol or a term stops you, look it up in the companion file. When a step of a proof stops you, the companion file has a section called "If you get stuck".

### 0.2 What changed since version 0.2

Version 0.2 was the first model. Version 0.3 is the model of the paper. The story is the same, but the model is richer and **some letters changed meaning**. Please read this table once.

| Topic | Version 0.2 | Version 0.3 (this document) |
|---|---|---|
| The letter $a$ | $a = u - D$, "net appeal" | **$a = \omega J$, the social weight.** This is the most important change of notation. |
| Value of waiting | A number $D=\delta G$ taken as given | $D = E(X-g)^+$, computed from the buyer's uncertain value $X$ |
| Launch surplus | $u = V-p-c$ | $u(d) = E\max\{X,-d\} - c$, which includes the right to cancel and lose the deposit $d$ |
| Chance that a waiter can still buy | Always $1 - m/k$ (linear) | $A(m)$ from a spot market with rationing. The linear rule is kept as a comparison case |
| What buyers see | The share $m$ | A displayed statistic $s(m;k)$ in one of four formats |
| "Tipping threshold $\beta S = 4$" (old Prop. 3) | Main theorem | Now a *sufficient* uniqueness bound (Proposition 2) |
| "Sudden rushes and hysteresis" (old Prop. 4) | Qualitative | Replaced by two explicit thresholds $a^*$ and $a^\dagger$ (Theorem 1, Corollary 1) |
| "FOMO trap" (old Prop. 2) | Separate result | Now Proposition 3 plus the worked example |
| "Social multiplier" (old Prop. 5) | Formula for $dm^*/d\omega$ | Kept as a remark after Proposition 1 |
| "The game separates the two FOMOs" (old Prop. 6) | A regression identifies the share of behavioural FOMO | **Retired from the core.** The paper claims only a reduced-form treatment effect (Section 12). The old argument is still in the git history |
| Finite number of buyers | "Not proven yet" | Section 9: exact results for a finite market |
| Welfare | One comparison in the trap | Section 8: a general surplus result with its limits |

### 0.3 Honesty note on novelty

Several building blocks are classic, and the paper says so:

- the logit choice rule (McFadden 1974);
- unique versus multiple equilibria in a binary choice with social interactions (Brock and Durlauf 2001);
- buying before you know your value, rationing and regret (Xie and Shugan 2001; Nasiry and Popescu 2012);
- the mathematics of a fold at a kink ("nonsmooth fold": di Bernardo et al. 2008; Simpson 2025);
- waiting times in finite populations (Sandholm 2010; Sandholm and Staudigl 2018).

What the paper claims as its own is the combination: a capacity constraint puts **two kinks** into the buyer's incentive, each kink can create or destroy an equilibrium at a threshold given by a **closed formula**, and **what the display shows** changes both the thresholds and the direction in which more supply moves a rush.

---

## 1. The story in one page

A developer launches a project. There are fewer homes than interested buyers. On launch day each buyer chooses:

* **Apply now.** If you are allocated a home you sign a reservation and pay a deposit. You commit before you know everything about the home and about your own situation.
* **Wait.** You learn more (the mortgage decision, a site visit, a change at work) and you buy later only if it turns out to be a good idea. But **homes may be gone by then**, and **you may feel bad watching the crowd apply**.

There are two reasons to rush.

1. **Scarcity.** "If many people apply today, there may be nothing left for me later." This is a real, material risk. A perfectly cool-headed buyer responds to it.
2. **Social influence, or fear of missing out (FOMO).** "5,500 people have registered. If I don't, I will regret it." The number on the screen tells the buyer nothing about what the home is worth *to her*. It only makes not applying feel like a mistake.

Both reasons make a buyer more willing to apply **when others apply**. In sales data they look the same. But they call for different policies. Hiding the counter removes the second reason and leaves the first untouched, provided buyers' information about their chances of getting a home is unchanged.

**What the model finds, in five sentences.**

1. When a home at launch is worth less than waiting, scarcity alone never produces a rush by a majority of buyers (Proposition 3). A majority rush needs the social term.
2. The share of buyers who apply can have two stable levels, a **calm launch** and a **rush**. The rush becomes *possible* at a social weight $a^*$, and the calm launch *disappears* at a larger social weight $a^\dagger$. Both have simple formulas (Theorem 1). That the two come in this order, with nothing else in between, holds under a condition stated in Corollary 1; it holds in the worked example.
3. What the counter shows matters. A counter that stops at the number of homes ("120 units reserved") needs a stronger social pull to sustain a rush than a counter of applications ("5,500 registrations"). And under the first kind, **more supply makes a rush bigger**, while under the second kind more supply makes it smaller (Theorems 2 and 3; the comparison is between launches at a stable rush that differ in size, with cancelled homes withheld).
4. A rush lowers buyers' material surplus when a reservation is not worth more than waiting (Theorem 4). A lower deposit protects each buyer who reserves, but it also brings more applications and more cancellations (Proposition 4).
5. A real launch has a finite number of buyers and a closing date. Between $a^*$ and $a^\dagger$ the expected time for a calm launch to tip by chance grows exponentially with the number of buyers, so a calm launch in a large market stays calm unless early registrations push it over a tipping point. Past $a^\dagger$ it tips, but it needs time, so the threshold that matters in practice, $a_T$, lies above $a^\dagger$: a little above for a long launch, well above for a short one (Section 9).

So there are **three thresholds** to keep apart:

| Threshold | What happens there |
|---|---|
| $a^*$ | A rush becomes **possible**. |
| $a^\dagger$ | The calm launch **stops being an equilibrium**. |
| $a_T$ | A launch that starts calm actually **reaches a sell-out before it closes**. |

---

## 2. The mathematical toolkit

You need only these tools. Each is proven here or is a standard textbook fact.

### Tool T1: The logistic function $\sigma(x) = \dfrac{1}{1+e^{-x}}$

**(a)** $0<\sigma(x)<1$ for every $x$.

**(b)** $\sigma$ is increasing, and $\sigma(0)=\tfrac12$. So $\sigma(x)<\tfrac12$ exactly when $x<0$.

**(c)** $\sigma'(x) = \sigma(x)\,(1-\sigma(x)) \le \tfrac14$, with equality only at $x=0$.

**(d)** For any $m$ in $(0,1)$, the $x$ with $\sigma(x)=m$ is $x=\ln\dfrac{m}{1-m}$. This number is called the **log-odds** of $m$.

*Proof.* (a) $e^{-x}>0$, so the denominator is bigger than 1. (c) Differentiate: $\sigma' = \dfrac{e^{-x}}{(1+e^{-x})^2} = \sigma(1-\sigma)$. With $q=\sigma(x)$, $q(1-q)=\tfrac14-(q-\tfrac12)^2\le\tfrac14$. (b) follows from (c) and (a). (d) Solve $m=1/(1+e^{-x})$ for $x$. ∎

### Tool T2: Intermediate Value Theorem (IVT)

If $g$ is continuous on an interval and takes a negative value at one point and a positive value at another, then $g=0$ somewhere between them.

### Tool T3: Slopes and monotonicity

If $g$ is continuous and its slope is positive everywhere except at a few points, $g$ is strictly increasing. A strictly increasing function equals zero **at most once**.

### Tool T4: Implicit Function Theorem (IFT), in the form we use

Suppose $G(m,a)=0$ at a point $(m_0,a_0)$, $G$ is smooth near it, and its slope in $m$ is not zero there: $G_m \ne 0$. Then for $a$ near $a_0$ there is exactly one solution $m(a)$ near $m_0$, it moves smoothly, and

$$\frac{dm}{da} = -\,\frac{G_a}{G_m}.$$

Here $G_m$ and $G_a$ are the partial derivatives of $G$ with respect to $m$ and $a$.

> **In plain words.** Near a crossing, a smooth curve looks like a straight line. If you shift the line down by a little, the crossing point moves by (shift) ÷ (slope). That is all the formula says.

### Tool T5: The logit choice rule (McFadden 1974; stated without proof)

Suppose a buyer applies when (advantage of applying) + (a personal random taste) $>0$, and the taste has a logistic distribution with scale $1/\beta$. Then the probability of applying is $\sigma(\beta\cdot\text{advantage})$.

> **In plain words.** People mostly pick the better option, but not always. The bigger the advantage, the more likely they pick it. $\beta$ measures how sharply they respond. Large $\beta$ means almost no noise.

### Tool T6: Convex functions

A function is **convex** if its slope never decreases (its graph is bowl-shaped). Two facts:

**(a)** A sum of convex functions is convex.

**(b)** If a convex function is negative at the left end of an interval and positive at the right end, it crosses zero **exactly once**, and it is rising when it crosses.

### Tool T7: One-sided slopes at a kink

A function has a **kink** at a point when its graph is continuous but changes slope abruptly there, like the letter V. At a kink we use two slopes: the **left slope** (just before the point) and the **right slope** (just after). On each side of the kink the function is smooth and Tools T3 and T4 apply to that side.

---

## 3. The model, step by step

### 3.1 Buyers, homes and timing

* **Many small buyers.** There is a continuum of buyers of total size 1. Each buyer is tiny, so no single buyer changes the totals. (Section 9 replaces this with a finite number $N$ of buyers.)
* **Scarce homes.** There is a mass $k$ of identical homes, with $0<k<1$. So $k$ is **homes per buyer**. For example $k=0.6$ means 60 homes for 100 buyers.
* **A posted price.** The developer sets the launch price $p$ and does not change it.

![Timeline of a launch](figures/g1_timeline.png)

*Figure 1. The six steps of a launch.*

1. **Launch.** Each buyer applies or waits. Applying costs $c_0\ge 0$ whether or not it succeeds (queueing, paperwork, a non-refundable fee). Let $m$ be the **share of buyers who apply**.
2. **Allocation.** If $m\le k$ everyone who applied gets a home. If $m>k$ a fair lottery picks the winners.
3. **Reservation.** A winner pays a deposit $d$ and bears a commitment cost $c\ge 0$.
4. **Information.** Every buyer learns her own value of the home.
5. **Completion.** A reservation holder either completes the purchase, or cancels and loses the deposit.
6. **Spot market.** Homes that were not reserved, plus a fraction $\chi$ of the cancelled ones, are sold afterwards at price $p+g$, where $g\ge 0$ is a premium over the launch price. If more buyers want them than there are homes, they are rationed at random.

### 3.2 The buyer's uncertain value $X$

Buyer $i$ values a home at $V+\varepsilon_i$. The part $V$ is common and known. The part $\varepsilon_i$ is personal, has mean zero, and is **learned only after the launch**. Define

$$X = V + \varepsilon - p,$$

the **net value of a home bought at the launch price**. At launch $X$ is a random number. Later it is known.

> **In plain words.** $X$ is "how good a deal this home turns out to be for me". Positive: I am glad I bought. Negative: I wish I had not. On launch day I only know the odds.

Two features matter.

* The shocks $\varepsilon_i$ are **independent across buyers**. So what other buyers do tells me nothing about my own $X$. This is a deliberate design choice: it shuts down "learning from the crowd", so that any effect of the counter in this model is pure social influence.
* A buyer who waits can decide **after** seeing $X$. A buyer who reserves has to decide before, but keeps the right to cancel at the cost of the deposit.

### 3.3 Four numbers that summarise $X$

Everything the model needs to know about the distribution of $X$ is contained in four numbers:

$$u(d)=E\max\{X,-d\}-c,\qquad D=E(X-g)^+,\qquad q=\Pr(X>g),\qquad \pi=\Pr(X<-d).$$

Here $(z)^+$ means $\max\{z,0\}$. We assume that $X$ has a finite mean, so all four numbers are well defined. Tie-breaking: a reservation holder who is exactly indifferent completes; a waiting buyer who is exactly indifferent does not buy.

| Number | Name | How to read it |
|---|---|---|
| $u$ | value of an allocation | A reservation holder later gets the better of two things: complete (get $X$) or cancel (get $-d$). So she gets $\max\{X,-d\}$, and she pays the commitment cost $c$. |
| $D$ | option value of waiting | A buyer who waits buys on the spot market only if it is worth it, $X>g$, and then gains $X-g$. Otherwise she gains 0. $D$ is the average of that. |
| $q$ | chance of wanting to buy later | The share of waiting buyers who will want a home on the spot market. |
| $\pi$ | chance of cancelling | The share of reservations that get cancelled: the home turned out worse than losing the deposit. |

**Worked example (used in the whole document).** A home turns out to be worth **2 more** than the price or **2.6 less**, each with probability one half. The reservation is binding (no cancelling, which is the case $d=\infty$). There are no other costs ($c=c_0=0$), the spot price equals the launch price ($g=0$), and cancelled homes are not re-offered ($\chi=0$). Then

$$u = E X = \tfrac12(2)+\tfrac12(-2.6) = -0.3,\qquad D = E X^+ = \tfrac12(2)+\tfrac12(0)=1,\qquad q=\tfrac12,\qquad \pi = 0.$$

> **In plain words.** If you are forced to buy, you lose 0.3 on average. If you can look first and buy only in the good case, you gain 1 on average. The difference, 1.3, is the value of **keeping your options open**. This launch is a bad deal for anyone who can wait safely.

**Two words used throughout.**

* The launch is **overpriced** if $u<0$: a reservation loses money on average.
* A weaker notion, **negative net value**, is defined in Section 3.8.

### 3.4 The lottery: $Q(m)$

An applicant gets a home with probability

$$Q(m)=\min\Bigl\{1,\frac{k}{m}\Bigr\}\qquad(\text{and }Q(0)=1).$$

If $m\le k$ there are enough homes for all applicants. If $m>k$ the $k$ homes are shared among $m$ applicants.

We say the launch **sells out** when $m\ge k$: every home is reserved at launch. (Reserved is not the same as finally sold, because reservations can be cancelled.)

### 3.5 The spot market: $A(m)$

Let $A(m)$ be the probability that a buyer **who wants a home on the spot market can get one**. We compute it by counting.

* Homes reserved at launch: $\hat m=\min\{m,k\}$.
* **Spot supply.** Homes never reserved: $k-\hat m$. Cancelled homes: $\pi\hat m$, of which a fraction $\chi$ return. Total: $k-\hat m+\chi\pi\hat m = k-(1-\chi\pi)\hat m$.
* **Spot demand.** Buyers without a reservation: $1-\hat m$ (those who waited, and those who lost the lottery). A share $q$ of them want a home. Total: $q(1-\hat m)$. Buyers who cancelled do not come back: they cancelled because the home was a bad deal for them.

If supply covers demand everyone is served. Otherwise homes are rationed at random:

$$A(m)=\min\Bigl\{1,\ \frac{k-(1-\chi\pi)\,\hat m}{q\,(1-\hat m)}\Bigr\}.$$

Three regions follow. Look at the middle panel of Figure 2.

1. **Slack region.** For small $m$, supply exceeds demand and $A=1$. Waiting is completely safe. With $\chi=0$ this holds for $m\le \bar m$, where
$$\bar m=\frac{k-q}{1-q}.$$
   The number $\bar m$ is the **rationing boundary**. It exists only if $q<k$. If $q\ge k$, late demand alone would exhaust the homes and the spot market is rationed from the start.
2. **Rationed region**, $\bar m<m<k$. Each further application takes a home away from the spot market, and $A$ falls.
3. **Sold out**, $m\ge k$. $A$ is constant at $A_k$. With $\chi=0$, $A_k=0$: nothing is left. If some reservations are cancelled and some cancelled homes are re-offered ($\chi\pi>0$), then $A_k>0$.

In the worked example $\bar m=(0.6-0.5)/(1-0.5)=0.2$ and

$$A(m)=\begin{cases}1,& m\le0.2\\[2pt] \dfrac{0.6-m}{0.5\,(1-m)},&0.2<m<0.6\\[4pt] 0,& m\ge0.6.\end{cases}$$

(If $q=0$ nobody wants a home later, $D=0$, and the value of waiting $D\,A$ is simply zero.)

> **In plain words.** While few people apply, there are plenty of homes left for those who wait, so waiting carries no risk of finding nothing left. (The buyer is still uncertain about her own value; what is safe is the *availability* of a home.) Once applications pass $\bar m$, the leftover homes are not enough for everyone who will want one, and every extra application makes waiting riskier. This is the **scarcity channel**. It is switched **off** below $\bar m$, **on** between $\bar m$ and $k$, and **exhausted** above $k$.

**A simpler comparison case.** Version 0.2 used $A(m)=1-m/k$ for $m\le k$ ("linear availability"). The paper keeps it as a benchmark. The general results (Propositions 1 to 5, Theorem 1(a) to (c), Theorems 2 to 4) hold for both; they need only the following. The results about the rationing boundary $\bar m$ (Theorem 1(d), Corollary 1, Proposition 7) need the rationed spot market of this section with a slack region, because the linear rule has no such boundary.

> **Assumption 1 (availability).** $A$ is continuous, never increases with $m$, is constant on $[k,1]$ at a level $A_k<1$, and is smooth except at a few kinks, with a bounded slope. We write $-\ell$ for its slope just to the left of $k$, so $\ell\ge 0$ is **the rate at which waiting opportunities vanish just before the launch sells out**.

In the worked example $\ell=5$. (Formula: $\ell=(1-\chi\pi-k)/(q(1-k)^2)$; with $\chi=0$, $k=0.6$, $q=0.5$: $0.4/(0.5\times0.16)=5$.)

The assumption excludes one odd case: so many cancelled homes coming back that more applications would *improve* the chances of waiting.

![Q, A and the advantage of applying](figures/g2_pieces.png)

*Figure 2. The worked example. Left: the lottery. Middle: the spot market. Right: the advantage of applying, without the display ($a=0$) and with it ($a=1.5$). The dotted lines mark the two boundaries $\bar m=0.2$ and $k=0.6$.*

### 3.6 The display: $s(m;k)$

During the launch a statistic of demand is displayed. The paper compares four formats.

| Format | Example | $s(m;k)$ | value at $m=k$: $s_k$ | slope just below $k$: $s'_-$ | slope just above $k$: $s'_+$ |
|---|---|---|---|---|---|
| Application count | "5,500 registrations received" | $m$ | $k$ | 1 | 1 |
| Reserved-unit count | "120 units reserved" | $\min\{m,k\}$ | $k$ | 1 | 0 |
| Subscription ratio | "12 times subscribed" | $m/k$ | 1 | $1/k$ | $1/k$ |
| Share of units reserved | "87% reserved" | $\min\{m/k,1\}$ | 1 | $1/k$ | 0 |

Two distinctions organise the table.

* **Capped or uncapped.** A capped display stops growing once the launch has sold out (rows 2 and 4). An uncapped display keeps growing with oversubscription (rows 1 and 3).
* **Count or ratio.** A count is measured in buyers (rows 1 and 2). A ratio is measured relative to the number of homes (rows 3 and 4).

> **Assumption 2 (display).** $s\ge 0$, it never decreases with $m$, it is smooth below $k$ and above $k$ (a kink at $k$ is allowed), it is concave above $k$, its slopes are bounded, and $s_k>0$.

### 3.7 The social term: $a=\omega J$

The display enters the buyer's **decision** as an extra pull towards applying of size

$$a\cdot s(m;k),\qquad a=\omega J .$$

* $J\ge 0$ is the buyer's **sensitivity** to the displayed number.
* $\omega\in[0,1]$ is the **visibility** of the display. $\omega=1$: a live public counter. $\omega=0$: hidden.
* $a$ is the **social weight**. It is the one number through which the display acts.

> **In plain words.** The term stands for anticipated regret: "so many people are in, I do not want to be the one left out". It is not information about the home. The paper does not decide whether this regret is later really *felt*; Section 8 treats both cases.

### 3.8 Putting it together: the advantage of applying, $\Delta(m)$

Compare the two choices when a share $m$ of buyers apply.

**If you wait.** You go to the spot market. You want a home with probability $q$ and can get one with probability $A(m)$. Because rationing is random, your expected gain is

$$\text{payoff(wait)} = D\,A(m).$$

**If you apply.** You pay $c_0$. With probability $Q(m)$ you get an allocation worth $u$. With probability $1-Q(m)$ you lose the lottery and go to the spot market like a waiter. And the display pulls you:

$$\text{payoff(apply)} = -c_0 + Q(m)\,u + \bigl(1-Q(m)\bigr)\,D\,A(m) + a\,s(m;k).$$

**The difference.** Subtract:

$$\boxed{\ \Delta(m)=Q(m)\,\bigl[u-D\,A(m)\bigr]-c_0+a\,s(m;k)\ }$$

Read the bracket as "what an allocation gives me, minus what I give up by not waiting".

The same thing as a tree, with the algebra written out:

```
apply ── pay c0 ──┬─ win the lottery   (prob. Q)   →  u
                  └─ lose the lottery  (prob. 1-Q) →  D·A   (spot market, like a waiter)
                  plus the pull of the display: a·s

wait  ─────────────────────────────────────────────→  D·A
```

payoff(apply) − payoff(wait) $=-c_0+Qu+(1-Q)DA+as-DA=-c_0+Qu-Q\,DA+as=Q\,[u-DA]-c_0+as$.

Note that $\Delta$ is an **incremental** payoff: the gain from applying *instead of* waiting, not the total payoff of an applicant.

Now write it region by region.

* **Below capacity** ($m\le k$, so $Q=1$):
$$\Delta(m)=u-D\,A(m)-c_0+a\,s(m;k).$$
* **Above capacity** ($m>k$, so $Q=k/m$ and $A=A_k$):
$$\Delta(m)=\frac{k}{m}\,\tilde u-c_0+a\,s(m;k),\qquad \tilde u := u-D\,A_k .$$

The number $\tilde u$ is **the value of an allocation net of what the leftover spot market offers**. We say an allocation has **negative net value** if $\tilde u<0$, and we write

$$b:=-\tilde u>0$$

for the **shortfall**. With no re-offered cancellations $A_k=0$, so $\tilde u=u$ and "negative net value" is the same as "overpriced". In the worked example $\tilde u=u=-0.3$ and $b=0.3$.

**Check that the two pieces meet at $m=k$.** Below: $u-DA_k-c_0+as_k=\tilde u-c_0+as_k$. Above: $(k/k)\tilde u-c_0+as_k$. They match. So $\Delta$ is continuous. It has **kinks** at $\bar m$ and at $k$ (right panel of Figure 2).

> **In plain words: the three forces inside $\Delta$.**
> 1. **Scarcity** ($-D\,A(m)$). As more people apply, $A$ falls, waiting is worth less, and applying looks better. Active only between $\bar m$ and $k$.
> 2. **Lottery dilution** ($\tfrac{k}{m}\tilde u$). Above capacity, more applicants mean a smaller chance of winning. If the prize is bad ($\tilde u<0$), a smaller chance of winning it is *good news*, so this term also rises with $m$.
> 3. **Social pull** ($a\,s$). Grows with the displayed number. Present everywhere. Under a capped display it stops *growing* once the launch has sold out (the pull is still there, but one more applicant no longer adds to it).

### 3.9 Choice with noise, and equilibrium

By Tool T5, when a share $m$ applies, the share of buyers who *want* to apply is

$$F(m)=\sigma\bigl(\beta\,\Delta(m)\bigr).$$

> **Definition (equilibrium).** A share $m^*\in(0,1)$ is an equilibrium if $m^*=F(m^*)$: the share that applies is the share that wants to apply.

**A more convenient form.** By Tool T1(d), $m=\sigma(\beta\Delta)$ is the same as $\beta\Delta=\ln\frac{m}{1-m}$. Define

$$L(m):=\frac1\beta\ln\frac{m}{1-m},\qquad H(m):=L(m)-\Delta(m).$$

Then **$m^*$ is an equilibrium exactly when $H(m^*)=0$.**

> **In plain words: how to read $H$. This is the key to every proof.**
> * $L(m)$ is the **advantage that is needed** to make exactly a share $m$ apply. To get 50% you need advantage 0. To get 90% you need a clearly positive advantage. To get 99% you need a large one. $L$ rises from $-\infty$ to $+\infty$.
> * $\Delta(m)$ is the **advantage that is on offer** when a share $m$ applies.
> * $H=$ needed $-$ offered.
>   * $H(m)<0$: more is offered than needed, so **more than $m$ want to apply, and $m$ rises**.
>   * $H(m)>0$: less is offered than needed, so **$m$ falls**.
>   * $H(m)=0$: equilibrium.

**Try it at a point that is not an equilibrium.** Worked example, $a=1.5$, $m=0.30$. Availability: $A=(0.6-0.3)/(0.5\times0.7)=0.857$. Offered: $\Delta=-0.3-0.857+1.5(0.30)=-0.707$. Needed: $L=\tfrac12\ln(0.3/0.7)=-0.424$. So $H=-0.424-(-0.707)=+0.283>0$: less is offered than needed, and $m$ falls. Check directly: $F(0.30)=\sigma(2\times(-0.707))=0.196<0.30$. (It falls towards the calm equilibrium at 0.088; see Section 3.10.)

**Stable and unstable.** An equilibrium is **stable** if $H$ goes from negative to positive there. Just below it $m$ rises, just above it $m$ falls, so the market returns to it after a small disturbance. If $H$ goes from positive to negative the equilibrium is **unstable**: it is a tipping point that the market moves away from. An equilibrium is called **regular** if $H$ has a nonzero slope there.

The slope of $L$ is used constantly:

$$L'(m)=\frac{1}{\beta\,m(1-m)}\ \ge\ \frac4\beta,\qquad\text{with equality only at } m=\tfrac12 .$$

We write $B_m$ for $L'(m)$, and in particular $L_k=L(k)$, $B_k=L'(k)=\dfrac{1}{\beta k(1-k)}$.

> **In plain words.** $B_m$ measures **how much choice noise spreads buyers out**. It is the extra advantage needed to pull one more unit of buyers in. Feedback (scarcity, the display) pushes buyers to move together; noise holds them apart. Almost every condition in this document compares a feedback strength with a $B$.

![Equilibria in the worked example](figures/g3_equilibrium.png)

*Figure 3. Worked example. Left: equilibria are where the response curve $F$ crosses the diagonal. Right: the same equilibria are where $H$ crosses zero. Note the two kinks of $H$, at $\bar m=0.2$ and $k=0.6$. Raising the social weight $a$ pushes the whole curve $H$ down.*

### 3.10 The worked example by hand

Parameters: $u=-0.3$, $D=1$, $q=0.5$, $k=0.6$, $\beta=2$, application count ($s=m$), $c_0=0$.

**(i) Display hidden, $a=0$.** Guess that the equilibrium is in the slack region ($A=1$). Then $\Delta=u-D=-1.3$, and $m=\sigma(2\times(-1.3))=\sigma(-2.6)=1/(1+e^{2.6})=0.069$. Since $0.069<\bar m=0.2$, the guess was right. **About 7% apply**, purely out of noise.

**(ii) Display visible, $a=1.5$.** There are three equilibria. Check each by computing $\Delta$ and then $\sigma(2\Delta)$.

| Candidate $m$ | Region | $\Delta(m)$ | $\sigma(2\Delta)$ | Type |
|---|---|---|---|---|
| 0.088 | slack | $-1.3+1.5(0.088)=-1.168$ | $0.088$ ✓ | calm, stable |
| 0.4806 | rationed, $A=0.4597$ | $-0.3-0.4597+1.5(0.4806)=-0.039$ | $0.481$ ✓ | tipping point, unstable |
| 0.912 | sold out | $\frac{0.6}{0.912}(-0.3)+1.5(0.912)=1.171$ | $0.912$ ✓ | rush, stable |

> **In plain words.** With the counter on, the same market has two moods. In the calm mood 9% apply. In the rush 91% apply for 60 homes, although each home loses 0.3 on average and waiting would have been worth 1 had everyone waited. Which mood occurs depends on whether applications get past the tipping point at 48%. This is the FOMO trap.

---

## 4. Three basic results

### 4.1 Proposition 1 (existence and structure). Proven + checked.

**Statement.**
1. An equilibrium exists. There is a smallest one, $\underline m$, and a largest one, $\overline m$. Both are stable (when regular).
2. $\underline m$ and $\overline m$ rise (or stay put) when the social weight $a$ rises or when the value of an allocation $u$ rises. They fall (or stay put) when the application cost $c_0$ rises or the option value $D$ rises.
3. If buyers keep revising their choice, moving towards $F(m)$ over time, the share $m$ always settles at an equilibrium.

**Proof of 1.**
1. $\Delta$ is bounded: it is built from probabilities and fixed numbers.
2. $L(m)\to-\infty$ as $m\to0$ and $L(m)\to+\infty$ as $m\to1$. So $H=L-\Delta$ is very negative near 0 and very positive near 1.
3. $H$ is continuous. By the IVT (T2) it is zero somewhere. Because $H$ is negative near 0 and positive near 1, its zeros stay away from the two ends, and by continuity there is a smallest zero and a largest zero.
4. To the left of the smallest zero $H$ has no zero and is negative near 0, so it is negative all the way. So at the smallest zero $H$ goes from negative to positive: stable. The same argument from the right works for the largest zero. ∎

**Proof of 2.** How $\Delta=Q[u-DA]-c_0+as$ moves with each parameter, at a fixed $m$: by $s\ge0$ with $a$; by $Q>0$ with $u$; by $-QA\le0$ with $D$; by $-1$ with $c_0$. So $a$ and $u$ raise $\Delta$ at every $m$, and $D$ and $c_0$ lower it. Take $a$ (the others work the same way, with the direction reversed for $D$ and $c_0$).
1. A larger $a$ raises $\Delta(m)$ at every $m$, because $s\ge0$. So it **lowers $H$ everywhere**.
2. Before the change, $H<0$ on the whole stretch to the left of $\underline m$. After lowering it is still negative there. So the new smallest zero cannot lie to the left of the old one.
3. At the old $\overline m$, the new $H$ is $\le 0$, and $H\to+\infty$ near 1. By the IVT the new $H$ has a zero at or to the right of the old $\overline m$. ∎

**Proof of 3.** The revision dynamics is $\dot m=\lambda\,[F(m)-m]$. The share rises where $F(m)>m$ (that is $H<0$) and falls where $H>0$. On a line you can only move left or right, and you never reverse direction without first stopping at a point where $F(m)=m$. So $m$ moves in one direction. A share that keeps moving in one direction inside $[0,1]$ must converge, and it can only come to rest where the speed $F(m)-m$ is zero, that is at an equilibrium. ∎

> **In plain words.** There is always at least one consistent outcome. The calmest and the busiest outcome are both stable (when regular). And anything that makes applying more attractive at every level of the crowd pushes both of them up. This does not need applications to be "contagious" at every level; it only needs the incentive to shift up as a whole.

**Remark (the social multiplier).** At a regular stable equilibrium, Tool T4 applied to $H(m,a)=0$ gives

$$\frac{dm^*}{da}=\frac{s(m^*;k)}{H'(m^*)},\qquad H'(m^*)=B_{m^*}-\Delta'(m^*)>0 .$$

The numerator is the direct push of the display. The denominator is "noise minus feedback". When feedback is almost as strong as noise, $H'$ is close to zero and a small change in visibility has a large effect. This is the multiplier of version 0.2, in the new notation.

### 4.2 Proposition 2 (uniqueness). Proven + checked.

**Statement.** Let $B_A$ be the steepest downward slope of $A$ below capacity, and $\bar\sigma_-$, $\bar\sigma_+$ the steepest slopes of the display below and above capacity. Let $b^+=\max\{-\tilde u,0\}$ (the shortfall if the net value is negative, zero otherwise; this proposition does not need $\tilde u<0$). If

$$\beta\,\max\Bigl\{D\,B_A+a\,\bar\sigma_-,\ \ a\,\bar\sigma_++\frac{b^+}{k}\Bigr\}\le4,$$

there is exactly one equilibrium.

**Proof.**
1. Below capacity the slope of the incentive is $\Delta'(m)=D\cdot(-A'(m))+a\,s'(m)\le D\,B_A+a\,\bar\sigma_-$. (Scarcity feedback plus display feedback.)
2. Above capacity $\Delta'(m)=\dfrac{k\,(-\tilde u)}{m^2}+a\,s'(m)\le\dfrac{b^+}{k}+a\,\bar\sigma_+$, because $m>k$ gives $k/m^2<1/k$. (Dilution feedback plus display feedback.)
3. Under the condition, both bounds are at most $4/\beta$. And $L'(m)\ge4/\beta$, with equality only at $m=\tfrac12$.
4. So $H'=L'-\Delta'\ge0$, with equality at most at one point. By T3, $H$ is strictly increasing and has exactly one zero. ∎

> **In plain words.** Several moods need **feedback stronger than noise** somewhere. If the total feedback (scarcity + display below capacity; dilution + display above) is never stronger than the minimum noise $4/\beta$, there is one mood only. With the application count and linear availability the first term is $\beta(D/k+a)\le4$, which is the old condition "$\beta S\le4$" of version 0.2 and the classic threshold of Brock and Durlauf. The condition is **sufficient, not necessary**: when it fails there may or may not be several equilibria.

### 4.3 Proposition 3 (no majority rush without social influence). Proven + checked.

**Statement.** Suppose the display is hidden or ignored ($a=0$) and an allocation has negative net value ($\tilde u<0$). Then applying is the worse choice at every level of the crowd, $\Delta(m)<0$ for all $m$, and in every equilibrium **fewer than half** of the buyers apply. In particular, if $k\ge\tfrac12$ the launch does not sell out.

**Proof.**
1. Below capacity: $A(m)\ge A_k$ because $A$ never increases. So $\Delta(m)=u-DA(m)-c_0\le u-DA_k-c_0=\tilde u-c_0<0$.
2. Above capacity: $\Delta(m)=\frac km\tilde u-c_0<0$.
3. So $\Delta(m^*)<0$ at any equilibrium, and $m^*=\sigma(\beta\Delta(m^*))<\tfrac12$ by T1(b). ∎

> **In plain words.** Scarcity makes waiting *less good*, but it can never make a bad allocation *better than* what is left after a sell-out. So a cool-headed crowd never rushes, as a majority, into a launch whose homes are worth less than waiting. Those who apply do so out of noise. **A majority rush into such a launch needs the social term.** This is the precise sense in which the rush of the worked example is a FOMO trap.
>
> Two limits. First, if homes are very scarce ($k<\tfrac12$), a minority of noisy applicants can still exhaust them. Second, if an allocation has *positive* net value (a real launch discount, or a small deposit), a rush can be perfectly rational; the proposition says nothing about that case.

---

## 5. The two folds (the centre of the paper)

From here until Section 5.6 we study a launch in which **an allocation has negative net value**: $\tilde u=-b<0$. By Proposition 3 a majority rush then needs the social term, and the question is: **how much social weight $a$ is needed, and what happens as $a$ grows?**

The picture to keep in mind is the right panel of Figure 3. Raising $a$ pushes the curve $H$ down. $H$ has two corners. In the worked example, and whenever the slope conditions derived below hold:

* at $k$ it has a **V-shaped bottom** (a local minimum);
* at $\bar m$ it has an **inverted-V top** (a local maximum).

An equilibrium is a point where $H$ crosses zero. So:

* when the **bottom of the V** at $k$ is pushed below zero, **two new crossings appear**, one on each side of $k$;
* when the **top of the inverted V** at $\bar m$ is pushed below zero, **two crossings disappear**.

A point where two equilibria appear or disappear together is called a **fold**. When it happens at a corner it is called a **nonsmooth fold**. The rest of this section makes the two bullet points exact.

### 5.1 When is $m=k$ itself an equilibrium? The threshold $a^*$

At $m=k$ we computed $\Delta(k)=\tilde u-c_0+a\,s_k=-b-c_0+a\,s_k$. So

$$H(k)=L_k+b+c_0-a\,s_k,$$

and $H(k)=0$ exactly when

$$\boxed{\ a=a^*:=\frac{L_k+c_0+b}{s_k}\ }\qquad\text{with } L_k=\frac1\beta\ln\frac{k}{1-k}.$$

> **In plain words.** $a^*$ is the social weight at which **the pull of the display at the moment of sell-out exactly pays for three things**: the noise term $L_k$ (the advantage needed to bring a share $k$ in), the application cost $c_0$, and the shortfall $b$ of the prize. The numerator is "what holds buyers back", the denominator $s_k$ is "what the display shows at sell-out".
>
> One caution: $L_k$ is positive only when $k>\tfrac12$. When homes are scarce ($k<\tfrac12$), $L_k$ is negative: noise alone already brings in some applicants, which *helps* to reach a share $k$.

Worked example: $L_k=\tfrac12\ln(0.6/0.4)=0.2027$, so $a^*=(0.2027+0+0.3)/0.6=0.838$.

### 5.2 The slopes of $H$ on the two sides of $k$

**Just below $k$**, $H=L-u+DA+c_0-a\,s$. Its slope at $k$ (from the left), at $a=a^*$, is

$$B_k-D\,\ell-a^*s'_-=:-\rho_-,\qquad\text{so}\quad \rho_-=D\,\ell+a^*s'_--B_k .$$

**Just above $k$**, $H=L+\dfrac{kb}{m}+c_0-a\,s$. The slope of $kb/m$ at $m=k$ is $-b/k$. So the slope of $H$ at $k$ (from the right) is

$$\rho_+=B_k-\frac bk-a^*s'_+ .$$

| Quantity | Reads as | Positive means |
|---|---|---|
| $\rho_-=(D\ell+a^*s'_-)-B_k$ | feedback just below capacity, minus noise | Just below sell-out, **feedback beats noise**. Each application destroys waiting opportunities (rate $\ell$, worth $D$ each) and raises the display. $H$ slopes **down** towards $k$. |
| $\rho_+=B_k-(b/k+a^*s'_+)$ | noise, minus feedback just above capacity | Just above sell-out, **noise beats feedback**. The only feedback left is the dilution of a bad prize ($b/k$) and whatever the display still adds ($a^*s'_+$, zero if capped). $H$ slopes **up** from $k$. |

If both are positive, $H$ comes down into $k$ and goes up out of it: a **V with its bottom at $k$**.

Worked example: $B_k=1/(2\times0.6\times0.4)=2.083$. $\rho_-=1\times5+0.838\times1-2.083=3.755$. $\rho_+=2.083-0.3/0.6-0.838\times1=0.745$. Both positive.

### 5.3 Theorem 1 (two nonsmooth folds). Proven + checked.

Assume $\tilde u=-b<0$ and $a^*>0$.

**(a)** $m=k$ is an equilibrium if and only if $a=a^*$.

**(b) Capacity fold.** Suppose $\rho_->0$ and $\rho_+>0$, that is

$$\frac bk+a^*s'_+\;<\;B_k\;<\;D\,\ell+a^*s'_- .$$

Then, close to $k$: for $a$ slightly **below** $a^*$ there is **no** equilibrium near $k$. For $a$ slightly **above** $a^*$ there are **exactly two**: an unstable one $m_-(a)$ just below $k$ and a stable one $m_+(a)$ just above $k$, with

$$k-m_-(a)\approx\frac{s_k}{\rho_-}\,(a-a^*),\qquad m_+(a)-k\approx\frac{s_k}{\rho_+}\,(a-a^*).$$

**(c) Global threshold.** If $k\ge\tfrac12$ and $\rho_+>0$: a sold-out equilibrium ($m\ge k$) exists **if and only if** $a\ge a^*$. For $a>a^*$ there is exactly one, it is stable, and it grows with $a$.

**(d) Rationing fold.** Suppose the spot market is the rationed market of Section 3.5 with a slack region that ends at $\bar m\in(0,k)$ (this needs $0<q<k$), and that $\bar s>0$ and $a^\dagger>0$. Let $\bar s=s(\bar m;k)$, $\bar s'$ the slope of the display there, $B_{\bar m}=1/(\beta\bar m(1-\bar m))$, and $\bar\ell$ the rate at which availability starts to fall just after $\bar m$ (formula in the companion). Then $\bar m$ is an equilibrium if and only if

$$\boxed{\ a=a^\dagger:=\frac{L(\bar m)+c_0+D-u}{\bar s}\ }$$

and if $\tau_-:=B_{\bar m}-a^\dagger\bar s'>0$ and $\tau_+:=D\bar\ell+a^\dagger\bar s'-B_{\bar m}>0$, then close to $\bar m$: for $a$ slightly **below** $a^\dagger$ there are **exactly two** equilibria, a stable one just below $\bar m$ and an unstable one just above it, at distances

$$\approx\frac{\bar s}{\tau_-}(a^\dagger-a)\quad\text{and}\quad\approx\frac{\bar s}{\tau_+}(a^\dagger-a)$$

from $\bar m$. For $a$ slightly **above** $a^\dagger$ there is **none**.

#### Proof of (a)

Done in Section 5.1.

#### Proof of (b), first as a picture

**Warm-up with a toy function.** Take $f(x)=2|x|-c$. Its graph is a V with its bottom at $x=0$, at height $-c$. If $c<0$ the bottom is above zero and $f$ has no zero. If $c>0$ the bottom is below zero and $f$ has two zeros, at $x=\pm c/2$: their distance from the corner is (depth of the bottom) ÷ (slope of the arm), and it grows **in proportion** to $c$. Theorem 1(b) is this picture, with $c=s_k\,(a-a^*)$ and arms of slope $\rho_-$ and $\rho_+$.

Near the point $(m,a)=(k,a^*)$, replace each side of $H$ by its straight-line approximation (this is what "smooth" allows). $H$ is zero at $(k,a^*)$. Raising $a$ by one unit lowers $H$ by $s_k$. So:

* for $m$ slightly below $k$: $\;H\approx\rho_-\,(k-m)-s_k\,(a-a^*)$;
* for $m$ slightly above $k$: $\;H\approx\rho_+\,(m-k)-s_k\,(a-a^*)$.

This is a V whose bottom sits at height $-s_k(a-a^*)$.

* If $a<a^*$ the bottom is **above** zero. No crossing near $k$.
* If $a>a^*$ the bottom is **below** zero. The left arm crosses zero where $\rho_-(k-m)=s_k(a-a^*)$, that is at distance $\frac{s_k}{\rho_-}(a-a^*)$ to the left of $k$. The right arm crosses at distance $\frac{s_k}{\rho_+}(a-a^*)$ to the right.
* On the left arm $H$ is falling, so it goes from positive to negative: **unstable**. On the right arm $H$ is rising: **stable**.

#### Proof of (b), made exact

1. Extend the left piece of $H$ smoothly a little beyond $k$, and call it $H_-(m,a)$. Do the same for the right piece and call it $H_+(m,a)$. So the true $H$ equals $H_-$ for $m\le k$ and $H_+$ for $m\ge k$.
2. Both are zero at $(k,a^*)$. Their slopes in $m$ there are $-\rho_-\neq0$ and $\rho_+\neq0$. Their slope in $a$ is $-s_k$.
3. By the IFT (T4), near $(k,a^*)$ the equation $H_-=0$ has exactly one solution $m_-(a)$, with $\dfrac{dm_-}{da}=-\dfrac{-s_k}{-\rho_-}=-\dfrac{s_k}{\rho_-}<0$. Likewise $H_+=0$ has exactly one solution $m_+(a)$ with $\dfrac{dm_+}{da}=\dfrac{s_k}{\rho_+}>0$.
4. A zero of $H_-$ is a real equilibrium only if it lies at or below $k$. Since $m_-(a^*)=k$ and $m_-$ decreases, this holds exactly for $a\ge a^*$. A zero of $H_+$ is a real equilibrium only if it lies at or above $k$, which also holds exactly for $a\ge a^*$.
5. So for $a<a^*$ neither is real (no equilibrium near $k$), and for $a>a^*$ both are (exactly two). Their stability follows from the sign of the slope of $H$ at each, as in the picture. The two distance formulas are the first-order approximations of $m_-(a)$ and $m_+(a)$. ∎

#### Proof of (c)

1. Above $k$, $H(m)=L(m)+c_0+\dfrac{kb}{m}-a\,s(m;k)$.
2. Each part is convex on $[k,1)$ when $k\ge\tfrac12$: $L$ is convex for $m\ge\tfrac12$ (its slope $1/(\beta m(1-m))$ increases there); $kb/m$ is convex; and $-a\,s$ is convex because $s$ is concave above $k$ (Assumption 2). By T6(a), $H$ is convex on $[k,1)$.
3. At the left end, $H(k)=(a^*-a)\,s_k$. Near 1, $H\to+\infty$.
4. If $a>a^*$: $H(k)<0$. By T6(b) $H$ crosses zero exactly once on $(k,1)$, rising. So there is exactly one sold-out equilibrium and it is stable. By the multiplier remark its derivative in $a$ is $s/H'>0$.
5. If $a<a^*$: $H(k)>0$, and the right slope of $H$ at $k$ is $B_k-b/k-a\,s'_+\ge\rho_+>0$ (a smaller $a$ only makes it larger). A convex function that starts positive with a positive slope stays positive. No sold-out equilibrium.
6. If $a=a^*$, the same argument gives exactly the equilibrium $m=k$. ∎

#### Proof of (d)

The same two steps as in (b), at the other corner.

1. **Where is the corner at zero?** At $\bar m$ the spot market is still just slack, so $Q=1$, $A=1$, $\Delta(\bar m)=u-D-c_0+a\bar s$ and $H(\bar m)=L(\bar m)-u+D+c_0-a\bar s$. This is zero exactly when $a=a^\dagger$.
2. **Slopes.** Just below $\bar m$, $A$ is flat, so the slope of $H$ is $B_{\bar m}-a^\dagger\bar s'=\tau_-$. Just above $\bar m$, $A$ falls at rate $\bar\ell$, so the slope of $H$ is $B_{\bar m}-D\bar\ell-a^\dagger\bar s'=-\tau_+$.
3. If $\tau_->0$ and $\tau_+>0$, $H$ rises into $\bar m$ and falls out of it: an **inverted V** with its top at height $\bar s\,(a^\dagger-a)$.
4. If $a<a^\dagger$ the top is above zero and each arm crosses zero once: on the left arm $H$ is rising (stable equilibrium), on the right arm falling (unstable). The distances are (height of top) ÷ (slope of arm). If $a>a^\dagger$ the top is below zero and there is no crossing.
5. The exact version uses the IFT on each side, exactly as in (b). Extend the left piece and the right piece of $H$ smoothly across $\bar m$. The left piece has the solution $m_L(a)$ with $dm_L/da=\bar s/\tau_->0$, and it is a real equilibrium only while $m_L\le\bar m$, that is for $a\le a^\dagger$. The right piece has the solution $m_R(a)$ with $dm_R/da=-\bar s/\tau_+<0$, real only while $m_R\ge\bar m$, again for $a\le a^\dagger$. For $a>a^\dagger$ both solutions have crossed to the wrong side of $\bar m$, so neither is an equilibrium. ∎

Worked example: $L(0.2)=\tfrac12\ln(0.2/0.8)=-0.693$, so $a^\dagger=(-0.693+0+1+0.3)/0.2=3.034$. $B_{\bar m}=1/(2\times0.2\times0.8)=3.125$, $\bar s'=1$, $\bar\ell=1.25$. So $\tau_-=3.125-3.034=0.091$ and $\tau_+=1.25+3.034-3.125=1.159$. Both positive.

> **In plain words: what the theorem says about a launch.**
>
> **The capacity fold (b, c).** A rush becomes *possible* at the moment the display is strong enough to hold applications at the sell-out point. It is born **exactly at capacity**, with oversubscription zero, and it grows from there in proportion to $a-a^*$. At the same moment a **tipping point** is born just below capacity. Right after $a^*$ the tipping point is almost at capacity: to start a rush you would need nearly as many registrations as there are homes. As $a$ grows the tipping point moves down, and a rush gets easier to trigger.
>
> **The rationing fold (d).** The calm launch lives in the slack region, where waiting is safe and only the display pulls. As $a$ grows the calm equilibrium drifts upward. When it reaches the rationing boundary $\bar m$, scarcity switches on and adds its push. If that push is strong enough ($\tau_+>0$), no calm level can hold beyond that point: the calm equilibrium and the tipping point meet and vanish.
>
> **Two different economic causes.** A rush becomes **possible** when the display can hold the crowd at the point where **reservations run out**. The calm launch is **lost** when it is carried to the point where **those who wait start to be rationed**.
>
> **Why "linear" matters.** At an ordinary (smooth) fold two new equilibria separate like $\sqrt{a-a^*}$, which is fast. Here they separate like $a-a^*$, which is slower. (This is about **where** the equilibria are as $a$ changes, not about how fast the market moves in time.) So just after a rush becomes possible, the tipping point is still close to capacity and a rush is hard to trigger.

![The two folds](figures/p_t2_fold.png)

*Figure (paper, Fig. 1). Left: equilibria of the worked example as the social weight varies. Blue: calm. Red: rush. Grey: tipping point. Centre: the V-shaped bottom of $H$ at $k$ passing through zero. Right: the gap between the two new equilibria grows linearly at the capacity fold (slope 1 on log scales) and like a square root at a smooth fold (slope 1/2).*

### 5.4 From two local facts to the whole picture: the curve $h$

Theorem 1(b) and (d) are **local**: each describes what happens near one corner. They do not say how the two folds are arranged. They do not even say that $a^*<a^\dagger$.

> **A counterexample.** Take $X=+0.5$ with probability 0.8 and $-6.5$ with probability 0.2, binding reservations, $k=0.96$, $c_0=0.2$, $\beta=2$, application count. All four slope conditions hold, and yet $a^\dagger=2.74<a^*=2.80$. So the two folds exist but come in the opposite order.

To see the whole picture, solve $H=0$ for $a$. Since $H=L-Q[u-DA]+c_0-a\,s$,

$$H(m)=s(m;k)\,\bigl[h(m)-a\bigr],\qquad h(m):=\frac{L(m)-Q(m)\,[u-D\,A(m)]+c_0}{s(m;k)} .$$

So **$m$ is an equilibrium at social weight $a$ exactly when $h(m)=a$.**

> **In plain words.** $h(m)$ is **the social weight that would make the share $m$ an equilibrium**. Draw the curve $h$. To find the equilibria for a given $a$, draw a horizontal line at height $a$ and read off where it cuts the curve. Where the curve is **rising**, the equilibrium is **stable**; where it is **falling**, it is **unstable**. (Reason: $H=s\cdot(h-a)$ and $s>0$, so $H$ goes from negative to positive exactly where $h$ rises through the level $a$.)

![The h-curve](figures/g4_hcurve.png)

*Figure 4. The curve $h$ in the worked example. It rises up to $\bar m=0.2$, falls between $0.2$ and $k=0.6$, and rises again. Its local maximum is $a^\dagger$ and its local minimum is $a^*$. A horizontal line at height $a=1.5$ cuts it three times: calm, tipping point, rush.*

**Corollary 1 (the two-fold regime). Proven + checked.** Suppose the slack region ends at $\bar m\in(0,k)$, the display is positive for $m>0$, and $h$ is strictly increasing on $(0,\bar m]$, strictly decreasing on $[\bar m,k]$, and strictly increasing on $[k,1)$. Then $a^*<a^\dagger$, and:

* for $a<a^*$ there is **one** equilibrium, the calm one, below $\bar m$;
* for $a^*<a<a^\dagger$ there are **exactly three**: calm (stable, below $\bar m$), tipping point (unstable, between $\bar m$ and $k$), rush (stable, above $k$);
* for $a>a^\dagger$ there is **one** equilibrium, the rush, above $k$.

**Proof.**
1. $h(\bar m)=a^\dagger$ and $h(k)=a^*$ by the definitions of $a^\dagger$ and $a^*$ (compare the formulas). Since $h$ decreases from $\bar m$ to $k$, $a^*<a^\dagger$.
2. $h\to-\infty$ near 0 and $h\to+\infty$ near 1, because $L$ does.
3. On the first stretch $h$ rises from $-\infty$ to $a^\dagger$: the line at height $a$ cuts it once if $a\le a^\dagger$, never otherwise.
4. On the middle stretch $h$ falls from $a^\dagger$ to $a^*$: cut once if $a^*\le a\le a^\dagger$, never otherwise.
5. On the last stretch $h$ rises from $a^*$ to $+\infty$: cut once if $a\ge a^*$, never otherwise.
6. Count the cuts in each of the three cases. Stability follows from rising or falling. ∎

**The worked example satisfies the corollary.** Proof by hand. With the application count, $h=P/m$ where $P(m)=L(m)-Q[u-DA]+c_0$. The quotient rule gives

$$h'(m)=\frac{R(m)}{m^2},\qquad R:=m\,P'-P,\qquad R'=m\,P'' .$$

So the sign of $h'$ is the sign of $R$, and $R$ rises or falls according to the sign of $P''$. We use $L'=\dfrac{1}{2m(1-m)}$ and $L''=\dfrac{2m-1}{2m^2(1-m)^2}$ (negative below $\tfrac12$, positive above).

1. *Slack stretch, $0<m\le0.2$.* $P=L+1.3$, so $P''=L''<0$ and $R$ is decreasing. At the right end $R(0.2)=\dfrac{1}{2(0.8)}-L(0.2)-1.3=0.625+0.693-1.3=0.018>0$. A decreasing function that is still positive at the right end is positive all along. So $h$ rises.
2. *Rationed stretch, $0.2<m<0.6$.* Here $A=2-\dfrac{0.8}{1-m}$, so $P=L+2.3-\dfrac{0.8}{1-m}$ and $P''=L''-\dfrac{1.6}{(1-m)^3}$. For $m\le\tfrac12$ both terms are negative. For $\tfrac12\le m\le0.6$: $L''\le\dfrac{0.2}{2(0.25)(1-m)^2}=\dfrac{0.4}{(1-m)^2}$, while $\dfrac{1.6}{(1-m)^3}\ge\dfrac{3.2}{(1-m)^2}$. So $P''<0$ throughout and $R$ is decreasing. At the left end $R(0.2^+)=0.2\,(1.5625-1.25)-(-0.693+2.3-1)=0.0625-0.607=-0.232<0$. Decreasing and already negative at the left end: negative all along. So $h$ falls.
3. *Above capacity, $m\ge0.6$.* $P=L+\dfrac{0.18}{m}$, so $P''=L''+\dfrac{0.36}{m^3}>0$ and $R$ is increasing. At the left end $R(0.6)=\dfrac{1}{2(0.4)}-\dfrac{0.36}{0.6}-L(0.6)=1.25-0.6-0.203=0.447>0$. Increasing and positive at the left end: positive all along. So $h$ rises. ∎

(The three end values are $\bar m\,\tau_-$, $-\bar m\,\tau_+$ and $k\,\rho_+$: the fold slopes again.) So in the worked example the range of social weights with two stable moods is **exactly** $(a^*,a^\dagger)=(0.838,\ 3.034)$.

> **In plain words.** In this regime the life of a launch, as the social weight grows, has three chapters. Below $a^*$: only calm. Between $a^*$ and $a^\dagger$: calm or rush, depending on history. Above $a^\dagger$: only rush. Both chapter boundaries are closed formulas made of market primitives.

### 5.5 Remark (the other cases at $k$)

Theorem 1(b) needs $\rho_->0$ and $\rho_+>0$. The other sign combinations give different events at $a^*$:

| $\rho_-$ | $\rho_+$ | What happens at $k$ as $a$ rises through $a^*$ |
|---|---|---|
| $+$ | $+$ | a tipping point and a rush are **born** (Theorem 1(b)) |
| $-$ | $+$ | a stable equilibrium slides through $k$; nothing is created |
| $+$ | $-$ | an unstable equilibrium slides through $k$; nothing is created |
| $-$ | $-$ | a stable equilibrium below $k$ and an unstable one above it **collide and disappear** |

If one of the two slopes is exactly zero the case is degenerate and these rules do not decide it.

Whenever $\rho_+<0$, sold-out equilibria exist at social weights *below* $a^*$, so $a^*$ is no longer "the first social weight at which a sell-out is possible". If in addition $k\ge\tfrac12$ and the display is twice differentiable above capacity, $H$ is strictly convex above $k$ and positive there at $a=0$, so the rush is born strictly *above* capacity at a smooth tangency: an ordinary fold with square-root separation.

This happens, for instance, when many cancelled homes are re-offered (in the paper's example, once more than 36% of them return).

### 5.6 Corollary 2 (what moves the threshold $a^*$). Proven + checked.

Write $a^*=\Bigl[\tfrac1\beta\ln\tfrac{k}{1-k}+c_0+D A_k-u\Bigr]\big/ s_k$. Then:

| Change | Effect on $a^*$ | Why |
|---|---|---|
| Higher application cost $c_0$ | rises | applying is costlier |
| Worse allocation (lower $u$) | rises | the prize is worse |
| More re-offered homes (higher $A_k$) | rises | waiting is still worth something after a sell-out |
| Sharper choices (higher $\beta$) | falls if $k>\tfrac12$, rises if $k<\tfrac12$ | less noise makes it easier to reach a majority level and harder to reach a minority level |
| Less supply $k$ (no re-offers) | falls for the ratio displays; falls for the application count **when $\rho_+>0$** | a smaller crowd is enough to reach capacity |
| The counter is inflated by $\xi$ (buyers see $s+\xi$) | becomes $\dfrac{L_k+c_0+b}{s_k+\xi}$, so it falls | part of the needed pull is supplied by fake registrations |

**Proof.** Each line is a one-step differentiation of the formula. For supply with a ratio display, $s_k=1$ and $\partial a^*/\partial k=L'(k)=B_k>0$. For a count display, $s_k=k$ and $\partial a^*/\partial k=(B_k-a^*)/k$, which is positive when $\rho_+>0$ under the application count, because then $a^*<B_k-b/k<B_k$. ∎

> **In plain words.** Scarcer launches tip more easily. And registrations that do not correspond to real buyers lower the threshold in proportion to their share of the displayed figure. This is the model's version of the regulator's concern about how registration figures are reported.

### 5.7 Corollary 3 (the two channels are complements). Proven + checked.

**Statement.** Suppose cancelled homes are not re-offered, the fold condition of Theorem 1(b) holds, and each channel **alone** is too weak for multiplicity in the sense of Proposition 2:

$$\beta\max\Bigl\{D\,B_A,\ \frac bk\Bigr\}<4\qquad\text{and}\qquad \beta\max\Bigl\{a^*\bar\sigma_-,\ a^*\bar\sigma_++\frac bk\Bigr\}<4 .$$

Then for $a$ slightly above $a^*$:

* with **both** channels there are at least three equilibria, including a stable rush. If equilibria are isolated (true for both availability rules and all four formats), at least **two** of them are stable;
* with the social term removed ($a=0$) the equilibrium is unique;
* with the scarcity term removed ($D=0$, keeping $u$) the equilibrium is unique.

**Proof.**
1. With $a=0$ the uniqueness condition of Proposition 2 reads $\beta\max\{DB_A,b/k\}\le4$. It holds. One equilibrium.
2. With $D=0$ it reads $\beta\max\{a\bar\sigma_-,a\bar\sigma_++b/k\}\le4$. It holds at $a^*$ with room to spare, so also for $a$ slightly above. One equilibrium.
3. With both, Theorem 1(b) gives a tipping point $m_-(a)$ and a rush $m_+(a)$. Just to the left of the tipping point $H>0$, and near 0 $H<0$. By the IVT there is a third equilibrium further left. ∎

> **In plain words.** Scarcity alone: one mood. Social influence alone: one mood. Both together: (at least) two moods. Neither force is strong enough to split the market by itself; they do it jointly. Scarcity destabilises the calm launch from below (it makes the incentive steep just before sell-out), and the display sustains the rush from above. Note that "removing scarcity" here means deleting a term from the decision rule. It is a thought experiment, not a policy.
>
> The conditions are sufficient, not necessary. In the worked example they fail, and still: one equilibrium without the display, one equilibrium for every $a$ without scarcity, three with both for all $a$ between 0.84 and 3.03.

![Where multiplicity needs both channels](figures/p_t4_joint.png)

*Figure (paper, Fig. 2). Yellow: several stable moods with both channels although each channel alone gives one.*

---

## 6. What the display shows

The next two results compare the four display formats of Section 3.6. Throughout, an allocation has negative net value, $\tilde u=-b<0$.

### 6.1 Theorem 2 (display format and the social weight a rush needs). Proven + checked.

Fix a rush size $r$ with $r\ge k$ and $r\ge\tfrac12$ ("at least a sell-out, and at least a majority"). Above capacity the equilibrium condition $H=0$ reads

$$a\,s(m;k)=N(m),\qquad N(m):=L(m)+c_0+\frac{kb}{m}.$$

$N(m)$ is **what the display has to pay for** at crowd level $m$: noise, application cost, and the expected loss from the lottery ($k/m$ chance of a prize worth $-b$).

**Statement.**

1. An equilibrium with at least a share $r$ applying exists if and only if $a\ge a^c(r)$, where $a^c(r)$ is the smallest value of $N(m)/s(m;k)$ over $m\in[r,1)$.
2. Compare a capped display with its uncapped twin (reserved-unit count against application count, or share reserved against subscription ratio). Capping **raises** the threshold:
$$\frac rk\;\le\;\frac{a^c_{\text{capped}}(r)}{a^c_{\text{uncapped}}(r)}\;\le\;\frac1k .$$
3. When choices are sharp ($\beta\to\infty$), $a^c(r)\to\dfrac{c_0+kb}{s(1;k)}$, and the ratio in 2 tends to $1/k$.

**Proof of 1.** For $m\ge r$, $m$ is an equilibrium exactly when $a=N(m)/s(m;k)$. This function of $m$ is continuous, positive, and goes to $+\infty$ as $m\to1$ (because $L$ does). Because it blows up near 1, its smallest value cannot be approached near 1; it is attained on a closed stretch $[r,1-\eta]$, where a continuous function always attains its minimum. Call it $a^c(r)$. By the IVT the function takes every value from $a^c(r)$ upward. ∎

**Proof of 2 (count formats; the ratio formats are the same, multiplied by $k$).**
1. Uncapped: $s=m$, so the needed weight is $N(m)/m$. Capped: $s=k$, so it is $N(m)/k$. Hence **capped $=\dfrac mk\times$ uncapped**, at every $m$.
2. Lower bound. For every $m\ge r$: capped$(m)=\frac mk\,$uncapped$(m)\ge\frac rk\,$uncapped$(m)\ge\frac rk\,a^c_{\text{uncapped}}$. Take the smallest value on the left.
3. Upper bound. Let $m^\circ$ be the crowd level where the uncapped expression is smallest. Then $a^c_{\text{capped}}\le$ capped$(m^\circ)=\frac{m^\circ}{k}\,a^c_{\text{uncapped}}\le\frac1k\,a^c_{\text{uncapped}}$. ∎

**Proof of 3.** Two bounds that squeeze the threshold.
1. *From below, for every $\beta$.* For $m\ge r\ge\tfrac12$: $L(m)\ge0$, $kb/m\ge kb$, and $s(m;k)\le s(1;k)$ because the display never decreases. So $N(m)/s(m;k)\ge(c_0+kb)/s(1;k)$ at every $m$, hence $a^c(r)\ge(c_0+kb)/s(1;k)$.
2. *From above.* $a^c(r)$ is at most the value at any particular point. Take $m_\beta=1-1/\beta$. There $L=\frac1\beta\ln(\beta-1)\to0$, $kb/m_\beta\to kb$ and $s(m_\beta;k)\to s(1;k)$. So the value at $m_\beta$ tends to $(c_0+kb)/s(1;k)$.
3. Squeezed between the two, $a^c(r)\to(c_0+kb)/s(1;k)$. At full participation the four formats show $s(1;k)=1,\ k,\ 1/k,\ 1$. ∎

> **In plain words.** Think of the moment when everybody applies. An applicant then gains $a\times$(what the display shows), pays $c_0$, and loses $kb$ on average in the lottery. An **uncapped** counter shows the whole crowd. A **capped** counter shows only the homes. With one home for every five buyers ($k=0.2$) the capped counter shows a number five times smaller, so, when choices are sharp, it needs **five times the social weight** to sustain the same rush. (With noisier choices the factor lies between $r/k$ and $1/k$.)
>
> Numbers. Worked example, rush of at least 90%: the application count needs $a\ge1.44$, the reserved-unit count needs $a\ge2.16$. The ratio is $1.5=r/k$. With $k=0.2$, sharp choices ($\beta=50$) and a majority rush ($r=0.5$): $0.12$ against $0.51$.

**An important caveat.** The comparison holds buyers' sensitivity $J$ **per unit of the displayed statistic** fixed across formats. Nothing guarantees that. If buyers react more strongly to one format than to another, the visibility thresholds compare as

$$\frac{\omega^c_{\text{capped}}}{\omega^c_{\text{uncapped}}}=\frac{a^c_{\text{capped}}}{a^c_{\text{uncapped}}}\cdot\frac{J_{\text{uncapped}}}{J_{\text{capped}}},$$

so capping still raises the threshold as long as $J_{\text{capped}}/J_{\text{uncapped}}<r/k$. How $J$ depends on the format is an empirical question. Also, the result is about a display that carries **no information**. When buyers learn from the display, hiding the excess demand can itself steer beliefs (Parakhonyak and Vikander 2023), and the ranking need not hold.

**One more remark.** When $k\ge\tfrac12$ and $\rho_+>0$, the smallest rush ($r=k$) has the same threshold $a^*$ under a capped and an uncapped display, because only $s_k$ enters $a^*$. Capping then does not change **whether** a sell-out can happen. It changes **how far it overshoots**: oversubscription grows at rate $s_k/\rho_+$, and $\rho_+$ is larger under a cap.

### 6.2 Theorem 3 (how a rush responds to supply). Proven + checked.

**Question.** Hold the buyers fixed and compare two launches that differ slightly in supply $k$. Which one has more applications?

**Statement.** Suppose cancelled homes are not re-offered, and $m^*$ is a regular stable equilibrium that is not exactly at a kink ($m^*\ne\bar m$, $m^*\ne k$). Hold everything except $k$ fixed (in particular $u$, $D$, $q$, $a$).

1. **Below capacity** ($m^*<k$): $\dfrac{dm^*}{dk}\le0$ under all four formats. More supply calms the launch.
2. **Above capacity** ($m^*>k$):
$$\frac{dm^*}{dk}=\frac{1}{H'(m^*)}\Bigl[\frac{u}{m^*}+a\,\frac{\partial s}{\partial k}(m^*;k)\Bigr],\qquad H'(m^*)>0 .$$
   In an overpriced launch ($u<0$) with a majority rush ($m^*>\tfrac12$):

| Format | The bracket equals | Sign | More supply makes the rush... |
|---|---|---|---|
| Application count | $u/m^*$ | negative | **smaller** |
| Share of units reserved | $u/m^*$ | negative | **smaller** |
| Subscription ratio | $2u/m^*-(L(m^*)+c_0)/k$ | negative | **smaller** |
| Reserved-unit count | $(L(m^*)+c_0)/k$ | positive | **bigger** |

**Proof.**
0. *What is being differentiated.* $H$ depends on $k$ directly (through the lottery, availability and the display) and the equilibrium $m^*$ then adjusts. $\partial H/\partial k$ is the direct effect at a fixed $m$; $dm^*/dk$ is the total change of the equilibrium.
1. By the IFT (T4) applied to $H(m,k)=0$: $\dfrac{dm^*}{dk}=-\dfrac{\partial H/\partial k}{H'(m^*)}$, and $H'(m^*)>0$ at a stable equilibrium.
2. *Below capacity.* $H=L-u+D\,A+c_0-a\,s$. More supply raises availability $A$ (or leaves it at 1), and it lowers or leaves unchanged every display ($s=m$ does not depend on $k$; $s=m/k$ falls). So $\partial H/\partial k\ge0$ and $dm^*/dk\le0$.
3. *Above capacity.* $H=L+c_0-\dfrac{k\,u}{m}-a\,s(m;k)$. So $\dfrac{\partial H}{\partial k}=-\dfrac um-a\dfrac{\partial s}{\partial k}$, which gives the formula.
4. *Application count* ($s=m$) and *share reserved* ($s=1$): $\partial s/\partial k=0$. The bracket is $u/m^*<0$.
5. *Reserved-unit count* ($s=k$): $\partial s/\partial k=1$, bracket $=u/m^*+a$. The equilibrium condition is $L(m^*)+c_0=ku/m^*+ak$. Divide by $k$: $u/m^*+a=(L(m^*)+c_0)/k$, which is positive because $L(m^*)>0$ when $m^*>\tfrac12$.
6. *Subscription ratio* ($s=m/k$): $\partial s/\partial k=-m/k^2$. The equilibrium condition is $L(m^*)+c_0=ku/m^*+am^*/k$, so $am^*/k^2=(L(m^*)+c_0)/k-u/m^*$. The bracket is $u/m^*-am^*/k^2=2u/m^*-(L(m^*)+c_0)/k<0$. ∎

> **In plain words.** Above capacity, supply acts through two routes.
>
> * **The lottery.** More homes mean a better chance of being allocated. When the prize is bad, that makes applying *less* attractive. This is the term $u/m^*<0$. It is the same under every format.
> * **The display.** More homes change the number on the screen, and here the formats differ.
>   * An application count does not change. → Only the lottery route. Applications fall.
>   * "100% reserved" does not change. → Applications fall.
>   * "12 times subscribed" becomes "10 times subscribed": the display *falls*. → Applications fall even more.
>   * "120 units reserved" becomes "150 units reserved": the display *rises*. At a majority rush the equilibrium condition itself implies that this outweighs the lottery route (step 5 of the proof). → **Applications rise.**
>
> So if buyers watch **how many homes are taken**, adding supply to an overpriced, oversubscribed launch feeds the rush. If they watch **how many people applied**, adding supply cools it.
>
> Numbers (worked example, $a=2$). Application count: rush at $m^*=0.971$, $dm^*/dk=-0.02$. Reserved-unit count: rush at $m^*=0.880$, $dm^*/dk=+0.37$.

**The general rule behind the table.** Let $E_k$ be the **elasticity of the display with respect to supply**, at given applications: the percentage change of the displayed number when supply rises by one percent. It is $0$ for the application count and for the share reserved, $+1$ for the reserved-unit count, and $-1$ for the subscription ratio. Substituting the equilibrium condition $a\,s=L(m^*)+c_0+kb/m^*$ into the formula gives: **applications rise with supply if and only if**

$$E_k\;>\;\frac{kb/m^*}{L(m^*)+c_0+kb/m^*}.$$

The right-hand side is a number strictly between 0 and 1 at a majority rush. It is "the share of the display's pull that goes into paying for the bad lottery".

> **In plain words.** The display has a **scale effect** (a count grows when the launch is bigger) and a **dilution effect** (a statistic that measures oversubscription falls when the same crowd is spread over more homes). More supply feeds the rush when the scale effect is strong enough relative to the dilution effect. This is a comparison **across launches** that differ in size. It is not a statement about adding a batch of homes in the middle of a launch.

![Display formats](figures/p_t5_display.png)

*Figure (paper, Fig. 3). Left and centre: the minimum social weight for a majority sell-out under the four formats. Right: the rush as supply varies; it grows with supply only under the reserved-unit count.*

---

## 7. Deposits

### 7.1 Proposition 4 (cancellation terms). Proven + checked.

**Statement.**

1. $u(d)=E X^+-c-\displaystyle\int_0^d\Pr(X<-t)\,dt$. So $u$ never rises (and usually falls) as the deposit $d$ rises, from $u(0)=EX^+-c$ (free cancellation) to $u(\infty)=EX-c$ (binding).
2. If $EX<c<EX^+$ there is exactly one deposit $d^*>0$ with $u(d^*)=0$. An allocation has positive expected value if and only if $d<d^*$.
3. If cancelled homes are not re-offered, the smallest and the largest equilibrium **fall or stay the same** as $d$ rises, and so does the cancellation probability $\pi(d)$. Hence the **volume of cancellations**, $\pi(d)\times\min\{m^*(d),k\}$, falls as $d$ rises.

**Proof.**
1. Raise the deposit by a tiny amount. If you end up completing, nothing changes. If you end up cancelling, you lose that tiny amount. So the slope of $E\max\{X,-d\}$ in $d$ is $-\Pr(\text{cancel})=-\Pr(X<-d)$. (At the few deposit levels where $X$ has a probability mass exactly at $-d$ the function has a kink; that does not affect the sum.) Add these slopes up from 0 to $d$, starting from $E\max\{X,0\}=EX^+$.
2. $u$ is continuous, never increases, starts positive ($EX^+>c$) and ends negative ($EX<c$). By the IVT it is zero somewhere; it cannot be zero on a whole stretch: if $u$ were zero at two deposits, it would be flat between them, so nobody would cancel at those deposits, so nobody would cancel at higher ones either, and $u$ would stay at zero for ever. That contradicts $u(\infty)=EX-c<0$.
3. With $\chi=0$, the deposit enters $\Delta$ only through $u(d)$. A higher deposit lowers $u$, so by Proposition 1(2) both extreme equilibria fall. And $\pi(d)=\Pr(X<-d)$ falls because the event shrinks. ∎

**Hand example.** In the worked example with a deposit $d<2.6$: you cancel in the bad case (probability $\tfrac12$) and lose $d$ instead of 2.6. So $u(d)=\tfrac12(2)+\tfrac12(-d)=1-d/2$, and $d^*=2$. Check with the formula: $EX^+=1$ and $\int_0^d\tfrac12\,dt=d/2$. ✓

Now take $d=1$. Then $u=0.5>0$ and half of all reservations are cancelled.

| Contract | Display | Share applying | Cancellations per buyer | Material surplus per buyer |
|---|---|---|---|---|
| Binding | hidden | 0.07 | 0 | 0.91 |
| Binding | visible ($a=1.5$), rush | 0.91 | 0 | $-0.18$ |
| Deposit 1 | hidden | 0.70 (sold out) | 0.30 | 0.30 |
| Deposit 1 | visible ($a=1.5$) | 0.97 (sold out) | 0.30 | 0.30 |

> **In plain words.** A lower deposit turns the reservation into a cheap option. That protects each buyer **who holds a reservation**: her expected payoff goes from $-0.3$ to $+0.5$, and in the rush buyers' aggregate surplus goes from $-0.18$ to $+0.30$. But a cheap option is attractive to everyone, so the launch sells out **even with the counter hidden**, half of the reserved homes are cancelled, and (with cancelled homes withheld) the buyers who would have bought later find nothing. Surplus is far below the calm outcome of 0.91. **Protecting buyers contractually and keeping launches calm are different objectives.**
>
> The proposition also separates two things: at a given deposit, a more visible counter does **not** change the probability that a reservation is cancelled. It raises the **number** of cancellations only by raising the number of reservations, up to capacity.

![The forfeitable deposit](figures/p_t6_deposit.png)

*Figure (paper, Fig. 4). A different example with normally distributed values. From left: value of an allocation; largest stable equilibrium; cancellations; material surplus, all against the deposit.*

---

## 8. Buyer surplus

### 8.1 Which surplus?

The social term is part of how buyers **decide**. Is it part of how well off they **are**? The paper does not assume so. Its main yardstick is **material surplus**, which leaves the social term out:

$$W(m)=\hat m\,u+(1-\hat m)\,D\,A(m)-c_0\,m,\qquad \hat m=\min\{m,k\}.$$

Read it term by term: the $\hat m$ buyers who hold a reservation get $u$ each; the $1-\hat m$ buyers without one get the spot-market value $D\,A(m)$ each; and all $m$ applicants paid $c_0$.

Worked example: hidden display, $m=0.069$: $W=0.069(-0.3)+0.931(1)(1)=0.91$. Rush: $W=0.6(-0.3)+0.4(1)(0)=-0.18$.

### 8.2 Proposition 5 (private advantage against material surplus). Proven + checked.

**Statement.** Let $W'(m)$ be the change in material surplus from one more application. Then

$$\Delta(m)-W'(m)=\begin{cases}a\,s(m;k)+(1-m)\,D\,\bigl(-A'(m)\bigr), & m<k,\\[4pt] a\,s(m;k)+\dfrac km\,\tilde u, & m>k.\end{cases}$$

**Proof.** Below capacity $\hat m=m$, so $W=mu+(1-m)DA(m)-c_0m$ and $W'=u-DA(m)+(1-m)DA'(m)-c_0$. Subtract from $\Delta=u-DA(m)-c_0+as$. Above capacity $\hat m=k$ and $A=A_k$ are constant, so $W'=-c_0$; subtract from $\Delta=\frac km\tilde u-c_0+as$. (The formulas hold wherever $W$ is differentiable, that is away from $\bar m$ and $k$.) ∎

> **In plain words.** The left side is "what I gain by applying" minus "what buyers as a group gain when I apply". The difference is a **wedge**: the part of my incentive that is not a gain for the group.
>
> **Below capacity there are two wedges. Both add to the private incentive without adding to buyers' material surplus.**
> * The **social wedge** $a\,s$: the pull of the display, which is not material.
> * The **congestion wedge** $(1-m)D(-A')$: my application takes a home that some of the $1-m$ waiting buyers would have had the chance to buy. This wedge is zero while the spot market is slack, and switches on at $\bar m$.
>
> **Above capacity** one more application adds nothing to material surplus except its cost. The second term is then the share of the prize I take from other applicants. When the prize is bad it is *negative*: by diluting a bad lottery I do the other applicants a favour.
>
> **Hiding the display removes the first wedge and leaves the second.** That is the policy message in one line: suppressing the social signal removes the display-driven distortion, but not the underlying scarcity externality.
>
> A caution. A positive wedge says that the private incentive exceeds the marginal gain to buyers as a group. It does not by itself say by how much equilibrium applications are "too many": with noisy choices the equilibrium is where $\Delta=L(m)$, not where $\Delta=0$. The statement that surplus falls with applications is Theorem 4, which needs its own condition.

### 8.3 Theorem 4 (visibility and material surplus). Proven + checked.

**Statement.** Suppose an allocation has nonpositive net value, $\tilde u\le0$. Then:

1. $W$ never increases with $m$: more applications never raise material surplus.
2. At the smallest and at the largest equilibrium, material surplus never increases with the social weight $a$, hence with visibility $\omega$ or sensitivity $J$.
3. The comparison "visible against completely hidden" still holds if a fraction $\theta$ of the social term is really felt as regret by those who did not apply.

**Proof.**
1. Below capacity $W'=[u-DA(m)]+(1-m)DA'(m)-c_0$. The first bracket is at most $u-DA_k=\tilde u\le0$ (because $A\ge A_k$). The second term is $\le0$ (because $A'\le0$). So $W'\le0$. Above capacity $W'=-c_0\le0$. Since $W$ is continuous across $\bar m$ and $k$, never increasing on each stretch means never increasing overall.
2. By Proposition 1(2) both extreme equilibria rise with $a$. A function that never increases, evaluated at a point that moves up, never increases.
3. With felt regret the criterion is $W(m)-\theta(1-m)\,a\,s$. At $a=0$ the extra term is zero. At $a>0$ it only subtracts. So visible $\le W(m(a))\le W(m(0))=$ hidden. ∎

> **In plain words.** When a reservation is not worth more than waiting, every application moves a home from "someone who will know she wants it" to "someone who does not know yet". **What a rush destroys is option value.** What is left of it is paid in forfeited deposits and in homes held by buyers who would not have chosen them. And visibility pushes the market in exactly that direction.

**Three honest limits.**

* **Partly mechanical.** With equal prices ($g=0$), no re-offers and random rationing, $W$ falls with $m$ whatever the sign of $u$: in the slack region $W'=u-D-c_0$, in the rationed region $W'=u-D/q-c_0$, above capacity $W'=-c_0$, and $u\le D$ always. (In the rationed region each application takes a home from a buyer who would have gained $D/q$ on average and gives it to a buyer who gains $u$.) In the slack region the loss $u-D$ is pure loss of option value; there is no scarcity externality there, because nobody is rationed. So in that case surplus is highest when nobody commits early. The model is silent on what presales are *for* (financing, risk sharing for developers).
* **A launch discount changes it.** With $g>0$ and $\tilde u>0$, applications below capacity can raise surplus, and the comparison is ambiguous.
* **Leaving the social term out is an assumption, not a finding.** If non-applicants really feel regret, the comparison of a visible with a completely hidden display is reinforced (part 3); the comparison between two positive levels of visibility is not settled by this argument. If instead applicants *enjoy* taking part in a popular launch, surplus including that enjoyment can rise with visibility. Two models with identical choices can have different welfare (Bhattacharya et al. 2024).

![Visibility and surplus](figures/p_t7_welfare.png)

*Figure (paper, Fig. 5). Worked example with $J=3.2$. Left: the smallest and the largest stable equilibrium as visibility rises. Centre: material surplus at each. Right: three ways of counting the social term.*

---

## 9. From equilibria to what a real launch does

So far: a continuum of buyers and equilibria. A real launch has a finite number of buyers $N$, starts with nobody registered, and closes after some time $T$. **Which equilibrium does it reach?**

### 9.1 Proposition 6 (stability under adaptive forecasts). Proven + checked.

Stability was defined for buyers who react to the current display: $\dot m=\lambda[F(m)-m]$. Suppose instead buyers react to a **forecast** $e$ of the crowd, and the forecast adjusts gradually towards what is observed:

$$\dot m=\lambda\,[F(e)-m],\qquad \dot e=\nu\,(m-e),\qquad \lambda>0,\ \nu>0 .$$

**Statement.** The resting points are the same equilibria, and a regular equilibrium is stable under these dynamics if and only if $H'(m^*)>0$: the same condition as before.

**Proof.** At rest $e=m$ and $m=F(m)$. Near a resting point the system is approximately linear, with matrix $\begin{pmatrix}-\lambda&\lambda F'\\ \nu&-\nu\end{pmatrix}$. A two-by-two linear system is stable exactly when the sum of the diagonal entries (the trace) is negative and the determinant is positive. Here the trace is $-(\lambda+\nu)<0$ always, and the determinant is $\lambda\nu\,(1-F')$. So stability holds if and only if $F'(m^*)<1$. Since $F'=\beta m(1-m)\Delta'=\Delta'/L'$, this is $\Delta'<L'$, that is $H'>0$. ∎

> **In plain words.** Calm and rush are stable, and the tipping point is unstable, whether buyers look at the counter itself or at a smoothed expectation of it. The result is local: how *long* it takes to reach a rush can differ between the two.

### 9.2 A finite market as a chain

There are $N\ge2$ buyers. Each one, at random moments (independently of the others, on average once per unit of time; formally, a Poisson clock of rate 1), reconsiders: she registers with probability $F(x)$, where $x$ is the share of the **other** buyers currently registered. Let $n$ be the number registered. Then $n$ goes up or down by one at a time:

$$\text{up at rate } \lambda_n=(N-n)\,F\Bigl(\frac{n}{N-1}\Bigr),\qquad \text{down at rate } \mu_n=n\Bigl[1-F\Bigl(\frac{n-1}{N-1}\Bigr)\Bigr].$$

Read them: $N-n$ unregistered buyers each reconsider at rate 1 and register with probability $F$; $n$ registered buyers each reconsider at rate 1 and withdraw with probability $1-F$. (At the ends, $\lambda_N=0$ and $\mu_0=0$.)

**Four different questions. Keep them apart.**

| Question | Name | Where |
|---|---|---|
| In the very long run, what share of time is spent at each level? | stationary distribution | 9.3 |
| Starting calm, how long until capacity is reached **by chance**, against the drift? | expected first-passage (escape) time | 9.3 |
| Past $a^\dagger$, how long does the **drift itself** take to carry a calm launch to capacity? | deterministic passage time | 9.5 |
| Is the launch at capacity **when it closes**? | closing probability | 9.6 |

*A miniature to fix ideas.* Three states: 0, 1, 2. Up-rates $\lambda_0,\lambda_1$; down-rates $\mu_1,\mu_2$. In the long run the flow from 0 to 1 equals the flow back: $\pi_0\lambda_0=\pi_1\mu_1$. Likewise $\pi_1\lambda_1=\pi_2\mu_2$. So $\pi_1=\pi_0\lambda_0/\mu_1$ and $\pi_2=\pi_0\lambda_0\lambda_1/(\mu_1\mu_2)$: each step up multiplies the probability by (up-rate) ÷ (down-rate of the next state). The launch model is the same thing with $N+1$ states.

A process that moves one step up or down at a time is called a **birth–death chain**. For such chains there are exact textbook formulas for the long-run distribution, for the expected time to reach a level, and for the probability of reaching it before a deadline. Nothing is simulated in this subsection. In the numbers below, "capacity" is $n\ge kN$ and a launch lasts $T=40$ (each buyer reconsiders about 40 times).

Two remarks on what this is.

* When $N$ is large the share $n/N$ follows the smooth dynamics $\dot m=F(m)-m$ closely (a law of large numbers due to Kurtz 1970).
* The chain is exact **for this revision rule**, in which buyers evaluate the continuum formula $\Delta$. It is not the full solution of a finite allocation game.

### 9.3 Inside the bistable range a calm start stays calm. Computed.

At $a=1.5$, well inside $(a^*,a^\dagger)=(0.84,3.03)$, the expected time for a calm launch to reach capacity is:

| Buyers $N$ | 100 | 300 | 1,000 | 3,000 |
|---|---|---|---|---|
| Expected time (revision rounds) | $10^{8}$ | $10^{22}$ | $10^{71}$ | $10^{211}$ |

**Why so long? The barrier (a sketch; the exact formulas are in the paper's appendix).** For a birth–death chain the long-run probabilities $\pi_n$ of neighbouring states satisfy $\pi_{n+1}\,\mu_{n+1}=\pi_n\,\lambda_n$ (flows up and down balance). So one step up multiplies the probability by

$$\frac{\lambda_n}{\mu_{n+1}}=\frac{N-n}{n+1}\cdot\frac{F}{1-F}\approx\frac{1-m}{m}\,e^{\beta\Delta(m)}=e^{-\beta\,[L(m)-\Delta(m)]}=e^{-\beta H(m)} .$$

(We used $F/(1-F)=e^{\beta\Delta}$ and $\ln\frac{m}{1-m}=\beta L$.) Between the calm equilibrium $m_L$ and the tipping point $m_U$, $H>0$: every step up makes the state **less likely by the factor $e^{-\beta H}$**. Climbing from $m_L$ to $m_U$ takes about $N\,(m_U-m_L)$ steps, so the probability of being at the tipping point, relative to the calm state, is about

$$e^{-N\,\mathcal B},\qquad \mathcal B=\beta\int_{m_L}^{m_U}H(m)\,dm .$$

The expected waiting time is roughly one over that probability. The exact statement, obtained from the exact first-passage formula for birth–death chains, is

$$\lim_{N\to\infty}\frac1N\ln\bigl(\text{expected time to capacity}\bigr)=\mathcal B .$$

In the worked example at $a=1.5$, $\mathcal B=0.1615$, which is $0.0701$ per buyer in powers of ten. The exact values of $\log_{10}(\text{time})/N$ are $0.0801,\ 0.0734,\ 0.0711,\ 0.0705$ for $N=100,300,1000,3000$: they approach $0.0701$.

> **In plain words.** $\mathcal B$ is **the area under the curve $H$ between the calm equilibrium and the tipping point** (times $\beta$). It is a hill the market has to climb by luck alone: many buyers must happen to apply at the same time although each is being pulled back. The chance of that shrinks exponentially with the number of buyers. The hill is built from the same ingredients as everything else (scarcity, display, contract terms), so each of them changes the waiting time through this one integral.
>
> There is a twist. In the very long run the chain spends more than 99.8% of its time in the **rush**, because the rush is the deeper valley. So the usual "long-run" selection criterion picks the rush. But the expected time to get out of the calm state is $10^{71}$ rounds at $N=1{,}000$. **On the horizon of a launch, the outcome depends on where the launch starts.**

### 9.4 Early registrations matter. Computed.

At $a=1.5$ the tipping point is $m_-=0.481$. Probability of reaching capacity within $T=40$, by the share already registered when the launch opens:

| | 5% chance | 50% chance | 95% chance |
|---|---|---|---|
| $N=300$ | opens with 44% | 48% | 52% |
| $N=3{,}000$ | 46.7% | 48.1% | 49.4% |

> **In plain words.** Between $a^*$ and $a^\dagger$ the tipping point separates the two basins. What strongly influences the outcome is the **opening book**: priority rounds, agents' block registrations, numbers carried over from pre-marketing. The larger the market, the sharper the line. And by Theorem 1(b), the gap between capacity and the tipping point shrinks linearly as $a$ rises above $a^*$. The paper calls this *history-dependent selection*, not hysteresis, because each launch is a separate market.

### 9.5 Proposition 7 (beyond $a^\dagger$ a rush needs time). Proven + checked.

Past $a^\dagger$ the calm equilibrium is gone. But a launch that starts with nobody registered still has to **travel** from 0 to capacity, and it travels slowly near $\bar m$, where the calm equilibrium used to be. (A bottleneck.)

**Statement.** In the two-fold regime of Corollary 1, let $a>a^\dagger$.

1. The smooth dynamics $\dot m=F(m)-m$ starting from $m=0$ reaches capacity at the finite time
$$T_k(a)=\int_0^k\frac{dm}{F(m;a)-m},$$
   and $T_k$ falls as $a$ rises.
2. Close to the fold (if $\tau_\pm>0$ and the display is twice differentiable near $\bar m$),
$$T_k(a)=\frac{1}{\beta\,\bar m(1-\bar m)}\Bigl(\frac1{\tau_-}+\frac1{\tau_+}\Bigr)\ln\frac{1}{a-a^\dagger}+\text{(a bounded term)} .$$
3. For a launch of length $T>-\ln(1-k)$, let $a_T$ be the social weight with $T_k(a_T)=T$. (No social weight is enough for a shorter launch: even if every buyer who reconsiders registers, the share registered is $1-e^{-t}$, which needs time $-\ln(1-k)$ to reach $k$. In the worked example that is $0.92$.) Then $a_T>a^\dagger$, and as the market gets large the probability of reaching capacity by $T$ from a calm start tends to **0 if $a<a_T$** and to **1 if $a>a_T$**.

**Proof sketch, step by step.**
1. *Travel time.* Time = distance ÷ speed. The dynamics is $dm/dt=F(m)-m$, so a small step $dm$ takes the time $dt=dm/(F(m)-m)$. The speed at $m$ is $F(m)-m$. Past $a^\dagger$ the curve $h$ lies below $a$ on the whole way from 0 to $k$, so $H<0$ and the speed is positive everywhere. Adding up $dm/\text{speed}$ gives the integral, and it is finite. A larger $a$ raises $F$, hence the speed.
2. *The bottleneck.* Write $\epsilon=a-a^\dagger$ and $x$ for the distance from $\bar m$. Near $\bar m$, $H$ is the inverted V of Theorem 1(d), lowered by $\bar s\,\epsilon$. Speed and $H$ are linked: $F=\sigma(\beta\Delta)$ and $m=\sigma(\beta L)$, and $\sigma'=\sigma(1-\sigma)$, so for small $H$: $F-m\approx m(1-m)\,\beta\,(\Delta-L)=-\beta\,m(1-m)\,H$. So the speed is approximately
$$C\,\bigl[\bar s\,\epsilon+\tau_\pm\,x\bigr],\qquad C=\beta\,\bar m(1-\bar m),$$
   with $\tau_-$ on the left of $\bar m$ and $\tau_+$ on the right. The speed is smallest, about $C\bar s\epsilon$, exactly at $\bar m$.
3. *Integrate.* $\displaystyle\int_0^{\eta}\frac{dx}{\bar s\epsilon+\tau x}=\frac1\tau\ln\Bigl(1+\frac{\tau\eta}{\bar s\epsilon}\Bigr)\approx\frac1\tau\ln\frac1\epsilon$. Do this on both sides and divide by $C$. The straight-line approximation is off by terms of order $x^2$ (this is where the extra smoothness of the display is used), and these change the integral only by a bounded amount. The rest of the journey takes a bounded time.
4. *Large markets.* By the law of large numbers the finite market follows the smooth path. If $a>a_T$ the smooth path passes capacity before $T$; if $a<a_T$ it does not. (Exactly at $a=a_T$ the argument decides nothing.) $T_k$ is continuous and strictly falling in $a$, from $+\infty$ at $a^\dagger$ down towards $-\ln(1-k)$, so $a_T$ exists and is unique for every $T>-\ln(1-k)$. ∎

Worked example: the coefficient is $\frac{1}{2\times0.2\times0.8}\bigl(\frac{1}{0.091}+\frac{1}{1.159}\bigr)=37.1$. The travel time is 108 at $a=3.035$, 39 at $a=3.05$, 22 at $a=3.10$, 14 at $a=3.20$. The thresholds are $a_T=3.049$ for $T=40$, $3.114$ for $T=20$, $3.035$ for $T=100$, against $a^\dagger=3.034$.

![Passage time](figures/g5_passage.png)

*Figure 5. Time for a calm launch to reach capacity, just beyond $a^\dagger$. It is infinite at $a^\dagger$ and falls quickly. The dashed line is a launch of length 40.*

> **In plain words.** Just past the point where the calm launch stops being an equilibrium, the market is like a ball on an almost flat stretch of track: it will roll to the rush, but slowly. If the launch closes first, no rush is seen. So the threshold a large market actually shows is $a_T$, above $a^\dagger$, and it depends on **how long the launch stays open**: close to $a^\dagger$ for a long launch (3.049 against 3.034 for $T=40$), further away for a short one. The $\ln$ formula is accurate only close to $a^\dagger$. If the buyers' sensitivity $J$ is below $a_T$, even a fully visible counter does not turn a calm launch into a rush in time.
>
> The $\ln$ is a signature of the **kink**. At a smooth fold the bottleneck is shaped like a bowl and the delay grows like $1/\sqrt{a-a^\dagger}$, much faster. At a kink it is shaped like a V and the delay grows only like $\ln\frac{1}{a-a^\dagger}$.

**Finite markets have probabilities, not a cutoff. Computed.** Probability of reaching capacity within $T=40$ from a calm start:

| $a$ | 2.4 | 2.7 | 2.85 | 3.0 | 3.15 |
|---|---|---|---|---|---|
| $N=100$ | 0.11 | 0.54 | 0.79 | 0.93 | 0.99 |
| $N=1{,}000$ | 0.00 | 0.00 | 0.03 | 0.60 | 1.00 |
| $N=3{,}000$ | 0.00 | 0.00 | 0.00 | 0.27 | 1.00 |

In a small market noise carries some launches over the hill early. In a large market the transition is sharp and sits near $a_T=3.05$, **not** near $a^*=0.84$.

![Tipping in finite markets](figures/p_a2_selection.png)

*Figure (paper, Fig. 6). Left: probability of reaching capacity within 40 rounds. Centre: expected time to capacity (log scale). Right: probability of reaching capacity against the opening share, at $a=1.5$.*

### 9.6 Reaching capacity is not the same as closing at capacity. Computed.

Buyers can withdraw. So "capacity was reached at some moment" and "the launch was at capacity when it closed" are different events. From a calm start, in the worked example, the two probabilities are practically equal. They differ near the lower threshold. A market of 100 buyers that **opens** at capacity is still at or above it at the close with probability:

| $a$ | 0.9 | 1.0 | 1.2 |
|---|---|---|---|
| Application count | 0.005 | 0.25 | 0.93 |
| Reserved-unit count (capped) | 0.0001 | 0.03 | 0.82 |

> **In plain words.** Just above $a^*$ a rush is *possible* but fragile: it sits right next to the tipping point and noise knocks it back. And a capped counter makes it more fragile still, because once the launch is full the capped counter stops rewarding further applications.

### 9.7 The three thresholds, once more

| Threshold | Formula | Worked example | Meaning |
|---|---|---|---|
| $a^*$ | $\dfrac{L_k+c_0+b}{s_k}$ | 0.838 | A rush becomes possible. |
| $a^\dagger$ | $\dfrac{L(\bar m)+c_0+D-u}{\bar s}$ | 3.034 | The calm launch stops being an equilibrium. |
| $a_T$ | solves $T_k(a_T)=T$ | 3.049 for $T=40$ | A large market that starts calm sells out before it closes. |

---

## 10. A spatial illustration. Illustration.

In a real launch a buyer watches the units she wants, not the project as a whole. The paper places the launch in a small simulated city: 570 plots that differ in desirability, 800 buyers who differ in taste, and buyers who apply a **simplified** version of the decision rule to what they see around their preferred plot. This is an illustration with a heuristic rule. It is not a test of the theory and it is not calibrated to data.

Two findings, for the configurations examined.

* **Local observation speeds up tipping near the threshold.** With a weak social pull ($J=0.2$), the time until half the buyers are registered is about 127 periods when both scarcity and the display are judged city-wide, about 49 when only scarcity is judged locally, about 29 when only the display is local, and about 26 when both are local. With a strong pull ($J=0.8$) all four take 12 to 14 periods. A caveat: a local measure around a cluster can be several times the city-wide share, so "local" changes the strength of the feedback as well as its geometry.
* **The opposite supply responses of Theorem 3 reappear.** Releasing more plots to the same 800 buyers (supply per buyer from 0.21 to 0.71, $J=0.25$) lowers final registrations under the application count (0.87 → 0.72), the subscription ratio (1.00 → 0.93) and the share reserved (0.91 → 0.86), and **raises** them under the reserved-unit count (0.53 → 0.70).

![City experiments](figures/p_a3_decomposition.png)
![Supply in the city](figures/p_a7_capacity.png)

*Figures (paper, Fig. 7). Top: time to half registration under four observation rules. Bottom: final registrations against supply per buyer under the four display formats.*

---

## 11. What the model does not do (honest list)

| Item | Status |
|---|---|
| **Data on real buyers** | None. Nothing here is estimated. The sensitivity $J$ is not identified by anything in the paper. |
| **The developer** | Passive. Price, deposit, supply and display are taken as given. A developer who chooses them is a natural follow-up. |
| **Learning from the crowd** | Switched off on purpose (independent private shocks). If buyers infer quality from the counter, the display results can change. |
| **Welfare** | Buyers' material surplus only. Forfeited deposits go to the seller and are not tracked as a gain. The reasons presales exist are outside the model. |
| **Forward-looking buyers** | The dynamics are myopic revision, not the equilibrium path of a dynamic game. |
| **Heterogeneous homes and buyers** | Only in the simulation of Section 10, with a heuristic rule. |
| **The two-fold picture** | Proven under the monotonicity condition of Corollary 1. It is not true for every market (see the counterexample in Section 5.4). |
| **Repeated launches, prices that respond, resale** | Not covered. The old conjecture about boom and bust cycles (version 0.2, C1) is still open. |
| **Private regret** (regret that does not depend on others) | Not in the model. It would act like a constant added to $\Delta$. |

---

## 12. From theorems to testable predictions, and the link to the game

**The experiment the model is built for.** The treatment that corresponds to $\omega$ is the presence of the social cue **with buyers' information about their chances held fixed**. For example, every participant is told the current probability of an allocation and of finding a home later, and only the treatment group also sees the number of other applicants. Without that separation, hiding a counter also hides information about scarcity. Since a participant who knows the supply can work out applications from her chance of an allocation, the treatment varies the **salience** of popularity, not its availability. Participants must also know that others hold no information about their own value, or learning becomes an alternative explanation.

Randomising such a treatment identifies its **reduced-form effect** on applications. Recovering the structural sensitivity $J$ would also need control or measurement of material payoffs, beliefs and choice noise, and an account of which equilibrium is selected. The paper does not claim it. (This is why the old Proposition 6 was retired.)

| Prediction | Comes from |
|---|---|
| **H1** The effect of the cue on applications is strongly nonlinear: small away from the bistable range, large inside it when early registrations are high. | Theorem 1, Corollary 1, Section 9.4 |
| **H2** The cue raises the *number* of cancellations but not the probability that a given reservation is cancelled. | Proposition 4 |
| **H3** Under a reserved-unit counter, more supply goes with more applications when the launch is overpriced and oversubscribed; under the other formats, with fewer. | Theorem 3 |
| **H4** For a given sensitivity, capping the display raises the social weight needed for a majority rush, by more the scarcer the launch when choices are sharp. | Theorem 2 |
| **H5** Between the two thresholds the outcome depends on opening registrations, with a sharper transition in larger markets. | Section 9.4 |
| **H6** A lower deposit raises applications and the number of cancellations. | Proposition 4 |

H3 and H6 could also be examined in administrative data on launches that differ in disclosure practice or contract terms.

**How this becomes the game's buyers.** Each simulated buyer carries her own parameters. Every tick she (1) reads what she is allowed to see: the displayed statistic in the chosen format, and her chances; (2) computes $\Delta$ with the formula of Section 3.8; (3) applies with probability $\sigma(\beta\Delta)$. The same equations are proven here, simulated in `abm/`, and can run in the game. The game can switch the display format, the visibility, the deposit and the supply, which are exactly the levers of H1 to H6.

---

## 13. Computer verification

To reproduce every check, number and figure:

```bash
python3 abm/experiments/verify_theory.py 400      # random-draw checks of every statement
python3 abm/experiments/paper_theory.py           # figures and numbers of Sections 5 to 8
python3 abm/experiments/paper_abm.py              # finite-market chain and the city (Sections 9, 10)
python3 docs/theory/code/make_guide_figures.py    # the teaching figures and hand-check numbers of this document
```

Result of the current version of `verify_theory.py` (400 random markets per statement):

| Statement | Instances tested | Violations |
|---|---|---|
| Prop. 1: existence; smallest and largest equilibrium stable | 400 | 0 |
| Prop. 1: extreme equilibria rise with $a$ | 400 | 0 |
| Prop. 2: uniqueness under the bound | 400 | 0 |
| Prop. 3: $m^*<\tfrac12$ when $a=0$, $\tilde u<0$ | 400 | 0 |
| Thm. 1(b): none, then two equilibria at $k$; stability; linear separation | 400 + 400 | 0 |
| Remark 5.5: the other crossing types | 1,369 | 0 |
| Thm. 1(c): sold-out equilibrium if and only if $a\ge a^*$ | 400 | 0 |
| Thm. 1(d): two, then none at $\bar m$; stability; linear separation | 400 + 400 | 0 |
| Cor. 1: one, three, one equilibria and where they lie | 400 | 0 |
| Cor. 3: one mood with one channel, several with both | 400 | 0 |
| Thm. 2: threshold formula; ratio within $[r/k,1/k]$; sharp-choice limit | 640 + 160 + 160 | 0 |
| Thm. 3: sign below capacity; formula above capacity | 400 + 800 | 0 |
| Prop. 4: $u(d)$ falling, unique $d^*$; equilibria fall with $d$ | 800 | 0 |
| Prop. 5: the wedge identity | 1,596 | 0 |
| Thm. 4: $W$ falling in $m$ and in $a$ at the extreme equilibria | 204 | 0 |
| Prop. 6: stability under adaptive forecasts | 720 | 0 |
| Prop. 7: logarithmic growth of the travel time (within 1%) | 39 | 0 |

A numerical check is **not** a proof. It is a safety net that would very likely catch an algebra mistake. The older script `docs/theory/code/verify_propositions.py` belongs to version 0.2 and checks the old linear model only.

---

## 14. Revision log

**Version 0.2 → 0.3.** The model was rebuilt for the paper and then put through five rounds of hostile refereeing by an independent AI reviewer, which saw only the PDF. Each of its claims was checked numerically before anything was changed. The main corrections:

| Round | Finding | What changed |
|---|---|---|
| 1–2 | The old model's value of waiting and linear stock-out risk were ad hoc; welfare claims too strong | $X$, $u(d)$, $D$, $q$, $\pi$ and the rationed spot market introduced; material surplus separated from decision utility |
| 3 | "No rush without FOMO" was overstated; the simulation contradicted the theory about *where* a calm launch tips | Proposition 3 restated as "no *majority* rush"; the second fold at the rationing boundary added (Theorem 1(d)); exact finite-market analysis added |
| 3 | Display results rested on a common scale across formats | Theorem 3 restated through the elasticity of the display; the caveat about format-specific $J$ added |
| 4 | Two local folds do not imply one bistable range (counterexample found) | Corollary 1 with the curve $h$; the counterexample is quoted |
| 4 | A large market does not tip at $a^\dagger$ but at a horizon-dependent threshold | Proposition 7 and the third threshold $a_T$ |
| 4 | Reaching capacity is not closing at capacity | Section 9.6 |
| 5 | Regularity gap in Proposition 7; probabilistic wording for finite markets | Extra smoothness assumption; wording changed throughout |

**Review of this guide.** The same reviewer then audited this document and the companion as teaching material. It recomputed the worked-example numbers (thresholds, slopes, equilibria, surplus, deposit example, barrier, passage times) and found them all correct. It listed missing hypotheses, proof steps that skipped too much, and plain-language sentences that claimed more than the theorems. Those were checked against the paper and fixed: for example the full list of cases in Section 5.5, the condition $\rho_+>0$ in Corollary 2, the minimum launch length $-\ln(1-k)$ for $a_T$, the two-sided bound in the proof of Theorem 2(3), and the hand proof that the worked example satisfies Corollary 1.

The reviewer's last verdict on the paper was "minor revision, then submit". It never saw the code, so the simulation numbers of Section 10 are checked only by us. A co-author or journal referee should still re-check everything here.

---

## 15. References

Full bibliographic details are in `paper/refs.bib`. The ones used in this document:

- Bhattacharya, Dupas and Kanaya (2024). Demand and welfare analysis in discrete choice models with social interactions. *Review of Economic Studies*.
- Brock and Durlauf (2001). Discrete choice with social interactions. *Review of Economic Studies*, 68(2).
- di Bernardo, Budd, Champneys and Kowalczyk (2008). *Piecewise-smooth Dynamical Systems*. Springer.
- Kurtz (1970). Solutions of ordinary differential equations as limits of pure jump Markov processes. *Journal of Applied Probability*.
- McFadden (1974). Conditional logit analysis of qualitative choice behavior. In *Frontiers in Econometrics*.
- Nasiry and Popescu (2012). Advance selling when consumers regret. *Management Science*.
- Parakhonyak and Vikander (2023). Information design through scarcity and social learning. *Journal of Economic Theory*.
- Sandholm (2010). *Population Games and Evolutionary Dynamics*. MIT Press.
- Sandholm and Staudigl (2018). Sample path large deviations for stochastic evolutionary game dynamics. *Mathematics of Operations Research*, 43(4).
- Simpson (2025). Nonsmooth folds as tipping points. *Chaos*.
- Xie and Shugan (2001). Electronic tickets, smart cards, and online prepayments: when and how to advance sell. *Marketing Science*.
