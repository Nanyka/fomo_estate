# A Launch-Day Model of Rational and Behavioral FOMO

*The theoretical core of the FOMO Estate research project. Version 0.2 (revised after independent referee review; draft for co-author review).*

---

## 0. How to read this document

This document builds a small mathematical model of **launch day**: a developer opens sales on a limited number of plots, and each buyer decides whether to **buy now** or **wait**. We then **prove** what the model implies, one step at a time.

Every proof is written so that you can follow it with high-school algebra plus three or four facts from first-year calculus, all collected in Section 2. After each formal step there is a box called **"In plain words"** that explains what just happened.

Every result has a status label:

| Label | Meaning |
|---|---|
| **Proven** | Full mathematical proof in this document. |
| **Proven + checked** | Proven, and also confirmed by the computer in `code/verify_propositions.py`, including the boundary cases of the statement (Section 9). |
| **Conjecture** | We believe it, but it is not proven yet. The agent-based model (ABM) or the game must test it. |

**Honesty note on novelty.** Some building blocks here are classic, and we say so where they appear:

- the logit choice rule (McFadden 1974);
- the "unique versus multiple equilibria" argument (Brock & Durlauf 2001);
- the bank-run style coordination logic (Diamond & Dybvig 1983);
- peer-dependent regret (Cooper & Rege 2011; Kaddouhah 2024).

What we claim as new is how they are put together. The model has a **rational** FOMO channel and a **behavioral** FOMO channel that enter the same equation, and only the behavioral one reacts to *visibility*. That is what gives the results in Sections 5.3, 5.6 and 5.7.

### Symbols used (keep this table open while reading)

| Symbol | Name | Meaning in the story |
|---|---|---|
| $k$ | supply | Plots available per buyer, $0<k<1$. For example, $k=0.8$ means 80 plots for 100 buyers. |
| $p$ | price | Launch price posted by the developer. |
| $V$ | expected value | What a buyer expects the plot to be worth. |
| $c$ | commitment cost | Cost of committing early: locked deposit, risk the project is late. If negative, it is an early-bird discount. |
| $u = V-p-c$ | launch surplus | Net expected gain from buying at launch, if you get a plot. |
| $G$ | option value | Expected gain from buying *later*, after you know more and buy only if it is good. |
| $\delta$ | patience | Discount factor, $0<\delta\le 1$. |
| $D=\delta G$ | value of waiting | Discounted option value of waiting. |
| $m$ | crowd share | Share of buyers who buy at launch. This is what "the crowd" does. |
| $\omega$ | visibility | How visible other buyers' purchases are, $0\le\omega\le 1$. $\omega=1$ means a live "X people just bought" counter; $\omega=0$ means hidden. |
| $\lambda$ | regret strength | How much a buyer suffers from missing out. |
| $L$ | missed gain | Size of the gain a waiting buyer imagines she missed. |
| $\kappa$ | status concern | How much a buyer dislikes falling behind peers who own. |
| $J=\lambda L+\kappa$ | behavioral FOMO weight | Total psychological pull of peers. |
| $\beta$ | choice sharpness | Large $\beta$ means buyers act almost exactly on payoffs; small $\beta$ means choices are noisy. |
| $\Delta(m)$ | advantage of buying now | Payoff of buying now minus payoff of waiting, when a share $m$ of others buy now. |
| $\sigma(x)$ | logistic function | $\sigma(x)=1/(1+e^{-x})$, which turns an advantage into a probability. |
| $a = u-D$ | net appeal | The advantage of buying now when nobody else buys. |
| $S = D/k + \omega J$ | total FOMO slope | How fast the advantage grows as more people buy. This is the key quantity. |

---

## 1. The story in one page

A developer launches a new project. There are fewer good plots than interested buyers ($k<1$). On launch day each buyer must choose:

* **Buy now.** You lock in a plot at price $p$, but you commit before you know everything. You also pay the commitment cost $c$.
* **Wait.** You learn more, for example by seeing the finished show house or checking the neighbourhood, and you buy later only if it is really good. That flexibility is worth $G$. But **your plot may be gone**, and **you may feel bad watching others buy**.

There are two reasons a buyer might rush:

1. **Rational FOMO.** "If many people buy today, the plot I want will be taken." This is a real, material risk, and a perfectly rational person would respond to it.
2. **Behavioral FOMO.** "If many people buy today and I don't, I will regret it, and I will fall behind my friends." This is a psychological cost.

The central difficulty, and the reason this research matters, is that **both reasons make people buy faster when others buy**. From sales data alone, you cannot tell them apart. But they call for **opposite policies**. The model will show that they differ in one place: **only the behavioral channel depends on visibility $\omega$**. That difference is what lets the game separate them.

---

## 2. The mathematical toolkit

You need only these five tools. Each one is either proven here or is a standard textbook theorem.

### Tool T1: Facts about the logistic function $\sigma(x) = \dfrac{1}{1+e^{-x}}$

**(a)** $0<\sigma(x)<1$ for every $x$.

**(b)** $\sigma$ is increasing, and $\sigma(0)=\tfrac12$.

**(c)** $\sigma'(x) = \sigma(x)\,\bigl(1-\sigma(x)\bigr)$.

**(d)** $\sigma'(x) \le \tfrac14$, with equality only at $x=0$.

**(e)** For any $q$ in $(0,1)$, the $x$ with $\sigma(x)=q$ is $x=\ln\dfrac{q}{1-q}$.

*Proof.*
- (a) $e^{-x}>0$, so the denominator $1+e^{-x}$ is bigger than 1. Therefore $\sigma(x)$ is positive and less than 1.
- (c) Differentiate: $\sigma'(x) = \dfrac{e^{-x}}{(1+e^{-x})^2} = \dfrac{1}{1+e^{-x}}\cdot\dfrac{e^{-x}}{1+e^{-x}} = \sigma(x)\,(1-\sigma(x))$. The last step uses $\dfrac{e^{-x}}{1+e^{-x}} = 1-\dfrac{1}{1+e^{-x}}$.
- (b) By (c) and (a), $\sigma'>0$, so $\sigma$ is increasing. Also $\sigma(0)=1/(1+1)=1/2$.
- (d) Write $q=\sigma(x)$. Then $q(1-q) = \tfrac14-(q-\tfrac12)^2 \le \tfrac14$, with equality only when $q=\tfrac12$. By (b) that happens only at $x=0$.
- (e) Solve $q = 1/(1+e^{-x})$: this gives $e^{-x} = (1-q)/q$, so $x=\ln\bigl(q/(1-q)\bigr)$. ∎

> **In plain words.** $\sigma$ is an S-shaped curve from 0 to 1. Its slope is never more than 1/4, and it is steepest in the middle. That "1/4" is where the magic number **4** in our main theorem comes from.

### Tool T2: Intermediate Value Theorem (IVT)

If $g$ is continuous on $[x_1,x_2]$, and $g(x_1)$ and $g(x_2)$ have opposite signs, then $g(x)=0$ for some $x$ between them.

> **In plain words.** A continuous line that starts above zero and ends below zero must cross zero somewhere.

### Tool T3: Negative slope means strictly decreasing

If $g$ is continuous on an interval and $g'(x)<0$ everywhere except possibly at a few points, then $g$ is strictly decreasing there. A continuous function made of pieces that are each strictly decreasing is strictly decreasing overall. A strictly decreasing function can equal zero **at most once**.

### Tool T4: Implicit Function Theorem (IFT)

Suppose $H(m,\omega)=0$ at a point $(m^*,\omega^*)$, $H$ is smooth near it, and $\partial H/\partial m \ne 0$ there. Then, near that point, the solution $m$ moves smoothly with $\omega$, and
$$\frac{dm}{d\omega} = -\,\frac{\partial H/\partial \omega}{\partial H/\partial m}.$$

### Tool T5: The logit choice rule (McFadden 1974; a standard result, stated without proof)

Suppose each option's utility gets an independent random "taste shock" with an extreme-value (Gumbel) distribution with scale $1/\beta$. Then the probability of choosing option A over B is $\sigma\bigl(\beta\,(U_A-U_B)\bigr)$.

> **In plain words.** People mostly pick the better option, but not always. The bigger the advantage, the more likely they pick it, and $\beta$ measures how strongly they respond. When $\beta\to\infty$ they become perfectly "rational" and always pick the better option.

---

## 3. The model, step by step

### 3.1 Players, plots and timing

* **Assumption A1 (many small buyers).** There is a continuum of buyers of total size 1. Each buyer is tiny, so no single buyer changes the totals. *This is the "mean-field" simplification. The ABM later replaces it with a finite number of individual agents.*
* There is a mass $k$ of plots, with $0<k<1$: **scarcity**.
* There are two moments. **Launch** ($t=1$): everyone chooses *buy now* or *wait*. **Later** ($t=2$): those who waited may buy what is left.
* Let $m\in[0,1]$ be the share of buyers who buy at launch.

### 3.2 The payoff of buying now

If you buy at launch and you get a plot, your expected gain is
$$u = V - p - c.$$
If more people want to buy at launch than there are plots ($m>k$), the developer runs a **fair lottery**, as in real presale markets in China and Korea. Each launch buyer then gets a plot with probability $k/m$. So
$$\text{Payoff(buy now)} = \begin{cases} u & \text{if } m\le k,\\[2pt] \dfrac{k}{m}\,u & \text{if } m>k.\end{cases}$$

### 3.3 The payoff of waiting: the rational part

If you wait and your preferred plot is still free later, you get the discounted option value $D=\delta G$. What is the chance it is still free?

* **Assumption A2 (stock-out risk).** Launch buyers take plots without regard to *your* preferences. So the share of the stock taken, $m/k$, is also the chance that *your* plot is taken. Your plot is still free with probability $1-\dfrac{m}{k}$ when $m\le k$, and with probability $0$ when $m>k$ because everything is gone.

$$\text{Rational payoff(wait)} = \begin{cases} D\left(1-\dfrac{m}{k}\right) & \text{if } m\le k,\\[2pt] 0 & \text{if } m>k.\end{cases}$$

> **In plain words.** Every plot bought at launch is a plot you might have wanted. The scarcer the plots (small $k$), the faster your chances disappear as others buy. Each extra early buyer lowers your chance by $1/k$ per unit of crowd. This is **rational FOMO**: real, material fear of being preempted.

### 3.4 The payoff of waiting: the behavioral part

* **Assumption A3 (peer-dependent regret and status).** A buyer who waits suffers a psychological cost proportional to the share of peers she **sees** buying:
$$\text{Psychological cost(wait)} = \omega\, m\, (\lambda L + \kappa) = \omega\, m\, J.$$
  - $\lambda L$ is **social regret**. You imagine the gain $L$ you are missing, and the pain is bigger when more visible peers took it. This is the "misery loves company" idea formalized by Cooper & Rege (2011); Kaddouhah (2024) defines FOMO as peer-dependent anticipated regret.
  - $\kappa$ is **status concern**: you fall behind peers who now own. It is related to relative-wealth concerns in DeMarzo, Kaniel & Kremer (2008).
  - The cost is multiplied by $\omega$ because **you can only regret, or feel behind, about purchases you know of.** If the sales counter is hidden ($\omega=0$), this channel is switched off.

* **Assumption A4 (no private regret).** Waiting carries no regret that is independent of peers.

  Why make this explicit? A private regret $r>0$ (you would regret missing out even if nobody else bought) would add $+r$ to $\Delta$ in **both** regions below. That is *not* the same as shifting $a$, because in Region 2 the launch surplus $u$ is multiplied by $k/m$ but $r$ is not. Proposition 3(i) survives with $r>0$. Proposition 2 changes, however: an overpriced rush becomes possible **even with the counter hidden** whenever $r\ge k|u|$. So "hiding the counter removes the trap" is a statement about *social* FOMO only. Measuring $r$ is part of the experimental plan (Section 6).

### 3.5 Putting it together: the advantage of buying now

Define the **advantage of buying now** as payoff(buy now) − rational payoff(wait) + psychological cost(wait). The last term is added because waiting is what triggers it.

**Region 1, $m\le k$ (plots still left after launch):**
$$\Delta(m) = u - D\left(1-\frac{m}{k}\right) + \omega J m .$$
Expand it:
$$\Delta(m) = \underbrace{(u - D)}_{=\,a} + \Bigl(\underbrace{\tfrac{D}{k}}_{\text{rational}} + \underbrace{\omega J}_{\text{behavioral}}\Bigr) m = a + S\,m.$$

**Region 2, $m>k$ (sold out at launch, so a lottery is held):**
$$\Delta(m) = \frac{k}{m}u - 0 + \omega J m .$$

**Check that the two pieces meet at $m=k$.**
- Region 1 at $m=k$: $u - D(1-1) + \omega J k = u + \omega J k$.
- Region 2 at $m=k$: $\frac{k}{k}u + \omega J k = u+\omega J k$.

They match, so $\Delta$ is **continuous** on $[0,1]$. It is smooth everywhere except for a kink at $m=k$.

> **In plain words. This is the most important line in the document:**
> $$S = \underbrace{D/k}_{\text{rational FOMO}} + \underbrace{\omega J}_{\text{behavioral FOMO}}.$$
> $S$ measures how much **more attractive buying now becomes each time more people buy**. Both kinds of FOMO add to it, so in data they look alike. But the rational part does **not** contain $\omega$ and the behavioral part **does**. Everything we prove later rests on these two facts.

### 3.6 Choice with noise

By Tool T5, each buyer buys at launch with probability $\sigma\bigl(\beta\,\Delta(m)\bigr)$, given that a share $m$ of others buy. Define the **response function**
$$F(m) = \sigma\bigl(\beta\,\Delta(m)\bigr).$$

> **In plain words.** $F(m)$ answers: "If a share $m$ of people buy at launch, what share will *want* to buy?"

### 3.7 Equilibrium

* **Definition (launch equilibrium).** A share $m^*$ is an equilibrium if $m^* = F(m^*)$.

There are two ways to read this:
1. **Consistency.** Buyers correctly anticipate the crowd, and the crowd is made of those same buyers.
2. **Settling down.** Suppose buyers react each "tick" to the last share they saw: $m_{t+1}=F(m_t)$. This is exactly what the game engine will do. An equilibrium is a point where nothing changes any more.

Graphically, **equilibria are the points where the curve $F$ crosses the 45° line.**

![Equilibria are where F crosses the diagonal](figures/best_response.png)

*Figure 1. Same market, three values of $\beta S$. With $\beta S=2$ there is one crossing. With $\beta S=6$ there are three: a calm launch, a rush, and an unstable middle point.*

### 3.8 A worked example (numbers you can check by hand)

Take $k=0.8$ (80 plots per 100 buyers), $D=1.6$, $\omega=1$ (live counter), $J=1$. Then
$$S = \frac{1.6}{0.8} + 1\cdot 1 = 2 + 1 = 3.$$
The rational slope is 2 and the behavioral slope is 1. Choose the price so that $a=-1.5$, which means $u=a+D=0.1>0$: the launch is fairly priced.

* With $\beta = 1$ ($\beta S = 3$) there is **one** equilibrium, $m^*=0.5$.
* With $\beta = 2$ ($\beta S = 6$) there are **three** equilibria:
  - $m^*\approx 0.07$, a calm launch where 7% buy;
  - $m^*=0.5$, which is unstable;
  - $m^*\approx 0.87$, a rush that oversubscribes, so a lottery is needed.
* Same $\beta=2$ but with the counter **hidden** ($\omega=0$): $S=2$ and $\beta S = 4$, exactly at the threshold. Proposition 3(i) still covers this boundary case (see its Remark), and indeed only the calm equilibrium remains, $m^*\approx 0.06$.

Hiding the counter removed the rush. Sections 5.3–5.7 show this is not a coincidence.

---

## 4. Two small lemmas used everywhere

Define the **gap** $g(m) = F(m) - m$. Equilibria are exactly the zeros of $g$.

### Lemma 1 (the ends of the gap). Proven.
$g(0)>0$ and $g(1)<0$.

*Proof.* $g(0) = F(0) - 0 = \sigma(\cdot) > 0$ by T1(a). $g(1) = F(1) - 1 = \sigma(\cdot) - 1 < 0$, also by T1(a). ∎

> **In plain words.** Even if nobody else buys, a few people buy anyway because of noise. Even if everyone else buys, a few hold back. So the curve $F$ starts **above** the diagonal and ends **below** it.

### Lemma 2 (three-crossing lemma). Proven.
Suppose $m^\circ \in (0,1)$ is an equilibrium, $F$ is differentiable at $m^\circ$, and $F'(m^\circ) > 1$. Then there is at least one more equilibrium in $(0,m^\circ)$ and at least one more in $(m^\circ,1)$. So there are at least **three** equilibria.

*Proof.*
1. $g(m^\circ)=0$ and $g'(m^\circ) = F'(m^\circ)-1 > 0$. So $g$ is increasing as it passes through $m^\circ$.
2. Therefore there is a point $m_1$ slightly to the left of $m^\circ$ with $g(m_1)<0$, and a point $m_2$ slightly to the right with $g(m_2)>0$.
3. Left side: $g(0)>0$ by Lemma 1 and $g(m_1)<0$. By the IVT (T2), $g$ has a zero in $(0,m_1)$.
4. Right side: $g(m_2)>0$ and $g(1)<0$. By the IVT, $g$ has a zero in $(m_2,1)$. ∎

> **In plain words.** If the curve crosses the diagonal **steeply upward** somewhere, it must also cross back somewhere on each side, because it starts above and ends below. A steep middle crossing is the fingerprint of a market with two stable moods.

---

## 5. Results

### 5.1 Proposition 0 (an equilibrium always exists). Proven + checked.

For any parameter values there is at least one equilibrium $m^*\in(0,1)$.

*Proof.* $\Delta$ is continuous (Section 3.5) and $\sigma$ is continuous, so $g$ is continuous. By Lemma 1, $g(0)>0>g(1)$. By the IVT, $g$ has a zero. ∎

---

### 5.2 Proposition 1 (rational FOMO alone is a coordination game). Proven + checked.

Take **perfectly rational buyers with no psychology**: $J=0$ and $\beta\to\infty$. Now each buyer simply buys if $\Delta(m)>0$, waits if $\Delta(m)<0$, and is indifferent if $\Delta(m)=0$. The equilibrium condition becomes:

> **Sharp equilibrium.** If $\Delta(m)>0$ then $m=1$ (everyone buys). If $\Delta(m)<0$ then $m=0$ (nobody buys). If $0<m<1$ then $\Delta(m)=0$ (people are indifferent, so any split is consistent).

This is the "perfect rationality" version of our equilibrium. A technical remark: limits of logit equilibria as $\beta\to\infty$ are always sharp equilibria, in the spirit of McKelvey & Palfrey (1995), but the converse can fail in knife-edge cases (an example is noted under Proposition 2). Ignoring the knife-edge cases $u=0$ and $u=D$:

| Case | Equilibria |
|---|---|
| (a) $u<0$: launch overpriced | only $m^*=0$ (nobody rushes) |
| (b) $u>D\ge 0$: launch very cheap | only $m^*=1$ (everyone rushes) |
| (c) $0<u<D$: launch fairly priced but waiting is valuable | exactly three: $m^*=0$, $m^*=\hat m = k\left(1-\dfrac{u}{D}\right)$, and $m^*=1$ |

*Proof.* With $J=0$: $\Delta(m)=u-D+\frac{D}{k}m$ on $[0,k]$, and $\Delta(m)=\frac{k}{m}u$ on $(k,1]$.

**Case (a), $u<0$.**
- On $[0,k]$, $\Delta$ increases in $m$, so its largest value is at $m=k$: $\Delta(k)=u-D+D=u<0$. So $\Delta<0$ on all of $[0,k]$.
- On $(k,1]$, $\Delta=\frac{k}{m}u<0$ because $u<0$.
- So $\Delta(m)<0$ everywhere. The only consistent outcome is $m=0$: if $m>0$, buyers would want to wait, which contradicts $m>0$.

**Case (b), $u>D$.**
- On $[0,k]$, the smallest value is at $m=0$: $\Delta(0)=u-D>0$.
- On $(k,1]$, $\Delta=\frac{k}{m}u>0$.
- So $\Delta>0$ everywhere, and the only consistent outcome is $m=1$.

**Case (c), $0<u<D$.**
- $m=0$ is an equilibrium, since $\Delta(0)=u-D<0$ means waiting is best.
- $m=1$ is an equilibrium, since $\Delta(1)=k\,u>0$ means buying is best.
- An interior equilibrium needs $\Delta(m)=0$.
  - On $(k,1)$, $\Delta=\frac{k}{m}u>0$, so there is none there.
  - On $(0,k]$, solve $u-D+\frac{D}{k}m=0$. This gives $m=k\,(1-u/D)=\hat m$, and $0<\hat m<k$ because $0<u/D<1$.
- So there are exactly three equilibria. ∎

> **In plain words.**
> * **Rational FOMO can, on its own, cause a rush.** If everyone expects everyone to rush, rushing is right, because otherwise your plot is gone. If everyone expects calm, waiting is right. This is the same "self-fulfilling" logic as a **bank run** (Diamond & Dybvig 1983). Recent "rational scarcity rush" models (Schmidt et al. 2023; Noda & Teramoto 2024) **share this coordination logic**. Whether they are formally nested in our model must be checked once we have read their full texts.
> * **But rational buyers never rush into an overpriced launch** (case a).
> * **Visibility $\omega$ appears nowhere.** For a rational buyer who already knows how many plots are left, whether a live counter is shown is irrelevant.
>
> Rational and behavioral FOMO therefore leave **different fingerprints**. The next proposition shows the first one.

---

### 5.3 Proposition 2 (the FOMO trap: rushing into an overpriced launch). Proven + checked.

Keep sharp choices ($\beta\to\infty$), but now allow behavioral FOMO ($J>0$). Suppose the launch is **overpriced**: $u<0$. Then:

1. $m^*=0$ (calm) is always an equilibrium.
2. $m^*=1$ (everyone rushes) is **also** an equilibrium **if and only if** $\omega J \ge k\,|u|$. (With strict inequality, $\omega J>k|u|$, it is also the limit of noisy logit equilibria as $\beta\to\infty$. At exact equality it is a knife-edge sharp equilibrium only.)
3. If the counter is hidden ($\omega=0$), or if there is no psychological pull ($J=0$), the overpriced rush is **impossible**.
4. **Welfare.** Every buyer is strictly better off in the calm equilibrium than in the rush. This is measured in the buyers' own decision utility, psychological costs included.

*Proof.*
1. $\Delta(0)=u-D+0<0$ because $u<0\le D$. So waiting is best when nobody buys, and $m=0$ is consistent.
2. $m=1$ is consistent exactly when buying is (weakly) best at $m=1$, that is, when $\Delta(1)\ge 0$. With $m=1>k$ we are in Region 2:
   $$\Delta(1)=k\,u+\omega J\ge 0 \iff \omega J\ge -k\,u = k\,|u|.$$
3. If $\omega J=0$, the condition becomes $0\ge k|u|$. That is false because $k>0$ and $u\ne 0$.
4. **In the rush,** each buyer's expected payoff is $k\,u<0$: she wins the lottery with probability $k$ and then gets $u<0$, and lottery losers get $0$. Nobody waits, so nobody bears the psychological cost. **In calm,** each buyer waits. Nobody bought, so there is no psychological cost, and her preferred plot is free for sure. Her payoff is $D\ge 0$. Since $D\ge 0>k\,u$, calm is better for every buyer. ∎

> **In plain words.**
> * When people can **see** others buying, and they care enough (regret, status), a crowd can stampede into a project that is **overpriced for every one of them**. Nobody wants to be the one left out. Here all buyers have the same $u$; with different buyers, the statement applies to those for whom the launch is overpriced.
> * Rational FOMO **cannot** do this (Proposition 1a). So *"a rush into an overpriced launch"* is a **signature of behavioral FOMO**.
> * A developer *may* prefer a rush, since it sells out the launch at a high price. We have not modelled developer revenue: in the calm equilibrium plots are sold later instead. That gives developers a possible reason to show live counters ("only 3 plots left! 27 people bought today!").
> * The concrete **market-design and consumer-protection** result: **hiding live sales counters removes the *social* FOMO trap but leaves rational rushes intact.** Private regret that does not depend on peers is excluded by Assumption A4.

---

### 5.4 Proposition 3 (the tipping threshold $\beta S = 4$). Proven + checked.

Now return to realistic, noisy buyers (finite $\beta$).

**(i) Calm uniqueness.** Suppose the launch is **not grossly overpriced**: $u\ge -D$, equivalently $a\ge -2D$. If
$$\beta S < 4, \qquad\text{that is,}\qquad \beta\left(\frac{D}{k}+\omega J\right) < 4,$$
then there is **exactly one** equilibrium, for every such price.

**(ii) Tipping.** Suppose $k>\tfrac12$. If $\beta S>4$, then there is a range of net appeals $a$ (that is, of prices or early-bird discounts) for which there are **at least three** equilibria.

**(iii) General version of (ii), any $k$.** If $\beta S \cdot k(1-k) > 1$ (or $\beta S > 4$ when $k>\frac12$), the conclusion of (ii) holds.

*Proof of (i).*

**Step 1: the slope of $F$.** By the chain rule and T1(c), wherever $\Delta$ is differentiable,
$$F'(m) = \beta\,\Delta'(m)\;\sigma(1-\sigma) .$$

**Step 2: bound $\Delta'$ on each region.**
- On $[0,k)$: $\Delta(m)=a+Sm$, so $\Delta'(m)=S$.
- On $(k,1]$: $\Delta(m)=\frac{k}{m}u+\omega J m$, so $\Delta'(m) = -\frac{k u}{m^2} + \omega J$. There are two cases.
  - If $u\ge 0$, the first term is $\le 0$, so $\Delta'(m)\le\omega J\le S$.
  - If $-D\le u<0$, the first term is $\frac{k|u|}{m^2}$. Because $m>k$, we have $m^2>k^2$, so $\frac{k|u|}{m^2}<\frac{k|u|}{k^2}=\frac{|u|}{k}\le\frac{D}{k}$. Hence $\Delta'(m)<\frac Dk+\omega J=S$.
  - Either way, $\Delta'(m)\le S$ on Region 2.

**Step 3: bound $F'$.**
- If $\Delta'(m)\le 0$ at some point, then $F'(m)\le 0<1$.
- If $\Delta'(m)>0$, then by Step 2 and T1(d), $F'(m) \le \beta\cdot S\cdot\tfrac14 < 1$, because $\beta S<4$.
- So $F'(m)<1$ everywhere except at the kink $m=k$.

**Step 4: $g$ crosses zero once.** $g'(m)=F'(m)-1<0$ on $[0,k)$ and on $(k,1]$, and $g$ is continuous. By T3, $g$ is strictly decreasing on $[0,1]$, so it has **at most one** zero. By Proposition 0 it has **at least one**. So there is exactly one. ∎

**Remark 1 (the boundary $\beta S=4$).** If $D>0$, the conclusion also holds when $\beta S=4$ exactly. The bound in Step 3 becomes $F'\le 1$.
- In Region 1, $F'=1$ needs $\sigma=\frac12$, which happens at one point only, because $\Delta$ is strictly increasing there.
- In Region 2, $\Delta'<S$ strictly, so $F'<1$.
- A continuous $g$ whose derivative is $<0$ except at isolated points is still strictly decreasing (T3).

This covers the hidden-counter case of the worked example in Section 3.8.

**Remark 2 (the condition $u\ge-D$ cannot simply be dropped).** For grossly overpriced launches, the lottery region can be steep enough to create several equilibria even with $\beta S<4$. The referee found this counterexample: $k=0.1$, $D=0.01$, $\omega J=1$, $\beta=3$ (so $\beta S=3.3$), $u=-2.5$. It has equilibria at about $0.0005$, $0.5$ and $0.83$. The extra equilibria come from the behavioral term in the lottery region, the same force as the FOMO trap of Proposition 2. The general sufficient condition is $\beta\cdot\sup_m \Delta'(m) < 4$.

*Proof of (ii) and (iii).*

**Step 1: choose a target point.** Pick any $m^\circ$ with $0<m^\circ<k$ and $\beta S\, m^\circ(1-m^\circ) > 1$.
- If $k>\frac12$ and $\beta S>4$, take $m^\circ=\frac12$. Then $\beta S\cdot\frac14>1$.
- In general, $m(1-m)$ gets close to $k(1-k)$ as $m$ approaches $k$ from below (when $k\le\frac12$). So if $\beta S\,k(1-k)>1$, some $m^\circ$ just below $k$ works.

**Step 2: choose the price so that $m^\circ$ is an equilibrium.** Set
$$a^\circ = \frac{1}{\beta}\ln\frac{m^\circ}{1-m^\circ} - S\,m^\circ .$$
Then $\beta\,\Delta(m^\circ) = \beta(a^\circ+Sm^\circ) = \ln\frac{m^\circ}{1-m^\circ}$. By T1(e), $F(m^\circ)=m^\circ$, so $m^\circ$ is an equilibrium.

**Step 3: its slope is steep.** At an equilibrium, $\sigma = F(m^\circ) = m^\circ$, so by Step 1 of part (i),
$$F'(m^\circ)=\beta S\, m^\circ(1-m^\circ) > 1 .$$

**Step 4: apply Lemma 2.** There are at least three equilibria at $a=a^\circ$.

**Step 5: a whole range of prices, not just one.** Lemma 2's proof found points $m_1<m^\circ<m_2$ with $g(m_1)<0$ and $g(m_2)>0$.
- $g$ depends continuously on $a$, so these two **strict** inequalities still hold for all $a$ close enough to $a^\circ$.
- Lemma 1's inequalities $g(0)>0$ and $g(1)<0$ hold for every $a$.
- So for all $a$ near $a^\circ$, $g$ changes sign three times: $+$ at 0, $-$ at $m_1$, $+$ at $m_2$, $-$ at 1. By the IVT it has at least three zeros. ∎

**How do we move $a$ without moving $S$?** Recall $a=u-D=V-p-c-\delta G$ and $S=\frac{\delta G}{k}+\omega J$. Changing the **early-bird discount** $c$ moves $a$ one-for-one and leaves $S$ untouched. That is why the statement is phrased in terms of $a$.

The price $p$ also moves $a$. In a fully specified model, though, $G$ can depend on $p$, and then $p$ would also nudge $S$. See Section 6.

> **In plain words.**
> * The number $\beta S$ is a **"FOMO temperature"**. It multiplies how sharply buyers react ($\beta$) by how strongly the crowd pulls them ($S$).
> * **Below 4,** a launch that is not grossly overpriced has one mood, and prices change sales smoothly. Grossly overpriced launches are the exception: there the FOMO trap of Proposition 2 can still create a second mood (Remark 2).
> * **Above 4** (when supply covers more than half the buyers), there are prices at which the market has **two moods**, calm or rush. Which one happens depends on expectations, rumours and small shocks. Note that this is a sufficient condition: we prove multiplicity *exists* at some prices, not at all prices.
> * The "4" comes straight from Tool T1(d): the logistic curve's steepest slope is 1/4.
> * This uniqueness-versus-multiplicity argument is the classic one of Brock & Durlauf (2001). **What is new** is that the slope splits as $S=D/k+\omega J$. Scarcity (small $k$), patience and option value ($D$), visibility ($\omega$), and regret or status ($J$) all raise the temperature, and only one of these pieces depends on what buyers are *shown*.

---

### 5.5 Proposition 4 (sudden rushes and hysteresis). Proven + checked.

Assume $k>\frac12$, $D>0$ and $\beta S>4$. For each net appeal $a$, let
- $m_{\text{low}}(a)$ = the **smallest** equilibrium (the calm launch), and
- $m_{\text{high}}(a)$ = the **largest** equilibrium (the rush).

These exist, because the set of zeros of a continuous function on $[0,1]$ is closed and nonempty, so it has a smallest and a largest element. Let $a_0=-S/2$. Then there are two numbers $a_2<a_0<a_1\le 0$ such that:

1. **Calm branch.** For $a<a_1$ a calm equilibrium exists ($m_{\text{low}}(a)<\frac12$). For $a>a_1$ **every** equilibrium is above $\frac12$. At $a_1$ the calm branch **jumps** across $\frac12$.
2. **Rush branch.** For $a>a_2$ a rush equilibrium exists ($m_{\text{high}}(a)>\frac12$). For $a<a_2$ every equilibrium is below $\frac12$. At $a_2$ the rush branch **jumps** across $\frac12$.
3. **Bistable window.** For every $a$ in $(a_2,a_1)$, calm and rush equilibria **coexist**: $m_{\text{low}}(a)<\frac12<m_{\text{high}}(a)$.

Recall that $a$ rises when the launch gets cheaper (or the early-bird discount bigger).
- Coming from a calm market, the calm option survives until $a_1$.
- Coming from a rushing market, the rush survives down to $a_2<a_1$.
- Inside the window, which one we see depends on **history**.

*Proof.*

**Step 1 (monotonicity lemma): both branches can only move up as $a$ rises.**

*Why $\Delta$ rises with $a$.* Since $u=a+D$:
- in Region 1, $\Delta=a+Sm$, so $\partial\Delta/\partial a=1>0$;
- in Region 2, $\Delta=\frac km(a+D)+\omega Jm$, so $\partial\Delta/\partial a=\frac km>0$.

So for every fixed $m$, $\Delta$ and hence $F$ and $g$ are strictly increasing in $a$.

*The calm branch.* Take $a<a'$.
- On $[0,m_{\text{low}}(a))$, $g(\cdot;a)$ has no zero and $g(0;a)>0$, so $g(\cdot;a)>0$ there (IVT).
- Then $g(\cdot;a')>g(\cdot;a)>0$ on that interval too, so the first zero for $a'$ is not below $m_{\text{low}}(a)$.
- Hence $m_{\text{low}}(a')\ge m_{\text{low}}(a)$.

*The rush branch.* On $(m_{\text{high}}(a'),1]$, $g(\cdot;a')<0$, so $g(\cdot;a)<g(\cdot;a')<0$ there. Hence $m_{\text{high}}(a)\le m_{\text{high}}(a')$.

**Step 2: when is $\frac12$ an equilibrium?** Since $\frac12<k$, Region 1 applies at $m=\frac12$. There, $F(\frac12)=\frac12$ holds if and only if $\Delta(\frac12)=0$ (by T1(b)), that is, $a+\frac S2=0$, that is, $a=a_0$. So **$\frac12$ is an equilibrium only when $a=a_0$.**

**Step 3: near $a_0$ there are equilibria on both sides of $\frac12$.** At $a=a_0$, $F'(\frac12)=\beta S\cdot\frac14>1$. Lemma 2's proof gives points $m_1<\frac12<m_2$ with $g(m_1)<0$ and $g(m_2)>0$.

These are **strict** inequalities, and $g$ depends continuously on $a$. So they still hold for all $a$ in some interval $(a_0-\varepsilon,a_0+\varepsilon)$. Together with $g(0)>0$ and $g(1)<0$, the IVT gives equilibria in $(0,m_1)$ and in $(m_2,1)$. Hence, for those $a$:
$$m_{\text{low}}(a)<\tfrac12<m_{\text{high}}(a).$$

**Step 4: at $a=0$, every equilibrium is above $\frac12$.** At $a=0$, $u=D>0$.
- In Region 1, $\Delta(m)=Sm>0$ for every $m>0$. Every equilibrium has $m>0$ by Lemma 1, and $S\ge D/k>0$.
- In Region 2, $\Delta=\frac kmu+\omega Jm>0$.

So at any equilibrium $\Delta>0$, hence $m=F(m)>\frac12$. By Step 1 this stays true for all $a\ge0$.

**Step 5: if the launch is expensive enough, every equilibrium is below $\frac12$.** Suppose $a<A:=-D-\frac{\omega J}{k}$. Then $u=a+D<-\frac{\omega J}{k}\le0$.
- On $[0,k]$: $\Delta(m)\le a+Sk=a+D+\omega Jk<-\frac{\omega J}{k}+\omega J k\le 0$, using $k<1$.
- On $(k,1]$: $\frac{k}{m}\ge k$ and $u<0$ give $\frac{k}{m}u\le k u$. So $\Delta(m)\le ku+\omega J<0$.
- So $F<\frac12$ everywhere, and every equilibrium is below $\frac12$.

**Step 6: put it together.**

*The calm branch.* Let $a_1=\sup\{a:\ m_{\text{low}}(a)<\frac12\}$.
- By Step 3, $a_1\ge a_0+\varepsilon>a_0$.
- By Step 4, $a_1\le0$.
- Because $m_{\text{low}}$ is nondecreasing (Step 1), $m_{\text{low}}(a)<\frac12$ for all $a<a_1$, and $m_{\text{low}}(a)\ge\frac12$ for all $a>a_1$.
- For $a>a_1>a_0$, Step 2 rules out $m_{\text{low}}=\frac12$, so in fact $m_{\text{low}}(a)>\frac12$. The smallest equilibrium being above $\frac12$ means every equilibrium is.

$m_{\text{low}}$ never equals $\frac12$ near $a_1$ (since $a_1\neq a_0$), yet it is below $\frac12$ on the left of $a_1$ and above on the right. So it **jumps** at $a_1$, because a continuous function would have to pass through $\frac12$ (IVT). This proves claim 1.

*The rush branch.* Define $a_2=\inf\{a:\ m_{\text{high}}(a)>\frac12\}$. The mirror-image argument proves claim 2, using
- Step 3, which gives $a_2\le a_0-\varepsilon<a_0$, and
- Step 5, which gives $a_2\ge A$.

*The window.* For $a\in(a_2,a_1)$, claims 1 and 2 give $m_{\text{low}}(a)<\frac12<m_{\text{high}}(a)$. This proves claim 3. ∎

![Hysteresis](figures/hysteresis.png)

*Figure 2. Computer simulation of the tick-by-tick adjustment $m_{t+1}=F(m_t)$ as the launch price is slowly lowered (solid line) and then raised again (dashed line), with $\beta S=6$. The market jumps from calm (≈10%) to rush (≈90%) at $a\approx-0.86$. It only calms down again when $a$ falls to about $-1.12$. The checker separately computes the branches and finds $a_2\approx-1.11<a_0=-1<a_1\approx-0.86\le0$, matching the proposition.*

*The proposition is about which equilibria exist. That the tick-by-tick dynamics actually follow the calm branch up to $a_1$, as the figure shows, is a numerical observation, not part of the proof.*

> **In plain words.**
> * **Sudden rushes:** near $a_1$, a tiny price cut (or slightly bigger early-bird discount) can flip a sleepy launch into a rush where most buyers buy at once. Nothing "big" has to happen. Two cautions. "Rush" here means "more than half of buyers", which is not necessarily a sell-out. And the proposition varies the price, not hype: changing $\omega$ or $J$ also moves $S$ and $a_0$, which needs its own analysis.
> * **Hysteresis:** after the stampede starts, the developer can raise prices and the rush continues, because everyone is still rushing. Real launch-day behaviour often looks like this. In the game it creates exciting, learnable dynamics.
> * We proved the jumps **exist**. Their exact location (the "fold points", where $F$ just touches the diagonal) is easy to compute numerically for any parameters.

---

### 5.6 Proposition 5 (the social multiplier). Proven + checked.

Let $m^*$ be an equilibrium in Region 1 ($0<m^*<k$) that is **stable**, meaning
$$\beta S\, m^*(1-m^*) < 1 .$$
Then near this point the equilibrium changes smoothly with visibility $\omega$, and
$$\boxed{\;\frac{dm^*}{d\omega} \;=\; \frac{\beta J\, m^{*2}(1-m^*)}{1-\beta S\, m^*(1-m^*)} \;>\; 0\;}$$

**Corollary (complementarity at equal uptake).** Compare two launches with:
- the same $\beta, J, \omega, D$;
- different supply $k$;
- prices adjusted so that both have the **same** equilibrium share $m^*$;
- both equilibria stable and in Region 1 (so $m^*<k$ for the smaller $k$ too).

Then the **scarcer** launch (smaller $k$, so bigger $S$) has a **larger** response to visibility.

**Caveat (fixed price).** If instead the *price* is held fixed, the comparison can reverse. Changing $k$ then also moves $m^*$, and the numerator $m^{*2}(1-m^*)$ shrinks once $m^*>2/3$. The referee's example: with $D=0.589$, $J=1.628$, $\beta=1.409$, $a=-0.05$, $\omega=0.5$:
- $k=0.946$ gives $dm^*/d\omega\approx0.367$;
- $k=0.886$ gives $\approx0.351$.

The scarcer market responds *less* here.

*Proof.*

**Step 1: set up the equation.** Define $H(m,\omega)=F(m;\omega)-m$, where $F(m;\omega)=\sigma\bigl(\beta(a+\tfrac{D}{k}m+\omega Jm)\bigr)$. Equilibrium means $H=0$.

**Step 2: compute the two partial derivatives at $m^*$.** Use T1(c) and the fact that $\sigma=m^*$ at an equilibrium:
$$\frac{\partial H}{\partial m}=\beta S\,m^*(1-m^*)-1 \;<\;0 \quad\text{(by stability)},$$
$$\frac{\partial H}{\partial \omega}=\beta J m^*\cdot m^*(1-m^*).$$

**Step 3: apply the IFT (T4).**
$$\frac{dm^*}{d\omega} = -\frac{\partial H/\partial\omega}{\partial H/\partial m}=\frac{\beta J m^{*2}(1-m^*)}{1-\beta S m^*(1-m^*)}.$$
The numerator is $\ge0$ and the denominator is $>0$, so the effect is positive (strictly, when $J>0$).

**Corollary.** With $m^*$ fixed, the numerator does not depend on $k$. The denominator $1-\beta S m^*(1-m^*)$ decreases as $S=D/k+\omega J$ increases, that is, as $k$ decreases. A smaller positive denominator means a larger ratio. ∎

**Technical remarks.** Since $\omega\in[0,1]$, at $\omega=0$ or $\omega=1$ the derivative is one-sided.

**Stability remark.** Under the tick-by-tick adjustment $m_{t+1}=F(m_t)$, an equilibrium with $0\le F'(m^*)<1$ attracts nearby states. This is standard for one-dimensional maps, because $|F'|<1$ means deviations shrink each tick. In Region 1, $F'(m^*)=\beta Sm^*(1-m^*)$, which is exactly the stability condition used above.

> **In plain words.**
> * The fraction $\dfrac{1}{1-\beta S m^*(1-m^*)}$ is a **social multiplier**. One buyer's reaction to the counter changes the crowd, which changes the next buyer, and so on.
> * Scarcity makes this multiplier bigger. So, **comparing launches with the same uptake**, the live counter moves total sales more when plots are scarce. This is hypothesis **H4**.
> * Note what this does and does *not* say. For an **individual** buyer, the counter's effect on her log-odds is $\beta J m$, which does **not** depend on $k$ (Proposition 6). The amplification is a **crowd-level** effect: it comes from the multiplier, not from individuals reacting more strongly. So H4 must be tested on aggregate launch outcomes, not by adding a $k\times\omega$ interaction to an individual-level regression.
> * As the market approaches the tipping point, the denominator approaches 0 and the market becomes **hypersensitive**. Small changes in what buyers see cause large changes in sales. This is an early-warning sign of a coming rush.

---

### 5.7 Proposition 6 (the game can separate the two FOMOs). Proven + checked, under stated assumptions.

This is the result that turns the game into a **scientific instrument**. The design borrows its logic from Bursztyn et al. (2014): randomize whether people *see* peers' choices, separately from the information those choices carry.

**Experimental design (inside the game).** At a decision moment, a player sees a launch where **NPC buyers** have already bought. The screen shows the remaining stock, and the crowd share is $m$. Recall that $m$ is a **share of buyers**; the share of *plots* sold is $m/k$. The designer randomizes two things:
* $m$ itself, through the NPCs' purchase schedule. **The NPCs are ours, so we control the crowd.**
* $\omega\in\{0,1\}$: whether the live "X people just bought" feed is shown.

**Assumptions for identification.**
* **I1 (same stock information).** Remaining stock is displayed in **both** arms. A rational player's belief about availability is therefore the same whether or not the peer feed is shown.
* **I2 (no information in peer purchases).** Plot attributes (layout, location) are public, and the NPCs' purchase timing is random and independent of anything the player could learn. The option value $G$ comes from uncertainty that is resolved only by waiting, such as the player's own fit with the finished project or a later in-game event, and that NPC purchases say nothing about. This deliberately switches off a third channel, *social learning* or *information cascades* (Bikhchandani, Hirshleifer & Welch 1992), which can be studied separately.
* **I3 (exogenous crowd).** $m$ (taking values in $[0,k)$, so plots remain and Region 1 applies) and $\omega$ are randomized independently of each other and of player characteristics. Region 1 is genuinely needed: in Region 2 the index is not linear in $m$.
* **I4 (homogeneous model).** Every player's choice follows the logit rule of Section 3.6 with the **same** $\beta, J, D$.
* **I5 (exclusion: FOMO works through what is shown).** With the feed hidden, players feel no peer-based FOMO, even though they could work out $m$ from the stock display. In the model's terms, $J$ is multiplied by $\omega$. This is a substantive assumption: the feed manipulates **salience**, not information.

**Claim (under I1–I5).**
1. The probability that a player buys satisfies the **logistic regression**
$$\ln\frac{P(\text{buy})}{1-P(\text{buy})} = b_0 + b_1\, m + b_2\,(\omega\cdot m),$$
with $b_0=\beta a$, $b_1=\beta\frac{D}{k}$ (rational FOMO) and $b_2=\beta J$ (behavioral FOMO).
2. The **behavioral share of FOMO** at full visibility,
$$\Phi \;=\; \frac{J}{D/k+J} \;=\; \frac{b_2}{b_1+b_2},$$
is identified, **even though $\beta$ itself is not** (its scale cancels).
3. The null hypothesis **"all FOMO is rational"** is the testable restriction $b_2=0$.
4. **Over-identification check.** Across sessions that differ only in supply $k$ (same $\beta$, $D$ and $a$), the model predicts $b_1\propto 1/k$ while $b_2$ stays constant. If we used the plot share $m/k$ as the regressor instead, the prediction would flip: then the rational coefficient is $\beta D$ (constant), and the behavioral one is $\beta Jk$.

*Proof.*
1. By I4, $P(\text{buy})=\sigma\bigl(\beta\Delta(m)\bigr)$. By I3 we are in Region 1, so $\Delta(m)=a+\frac{D}{k}m+\omega J m$. By T1(e), the log-odds of $\sigma(x)$ is $x$ itself. So the log-odds equals $\beta a+\beta\frac{D}{k}m+\beta J\,\omega m$, which is the stated form.
2. That $\omega$ enters only through $J$ is not something we prove. It is exactly what I1, I2 and I5 *assume*: $\omega$ changes neither availability beliefs (I1), nor value beliefs (I2), and peer FOMO operates only when shown (I5).
3. By I3, the regressors $1$, $m$ and $\omega m$ are linearly independent in the data: $m$ takes many values, and $\omega$ is 0 for some players and 1 for others at the same $m$. Standard theory of logistic regression (maximum likelihood) then gives consistent estimates of $b_0,b_1,b_2$.
4. Finally, $\dfrac{b_2}{b_1+b_2}=\dfrac{\beta J}{\beta D/k+\beta J}=\dfrac{J}{D/k+J}=\Phi$, because $\beta$ cancels.
5. Points (3) and (4) of the claim follow directly from the formulas for $b_1$ and $b_2$. ∎

**What happens when the assumptions fail.** Each of these is checked numerically in Section 9.

* **If I5 fails.** Suppose players feel FOMO $J_0>0$ even with the feed hidden. Then $b_1=\beta(D/k+J_0)$, and $\hat\Phi$ measures only the **visibility-sensitive** part of FOMO, so it is a **lower bound**. Simulation: with $J_0=0.5$ and $J_1=1.5$, $\hat\Phi\approx0.41$.
  - Claim 4 offers a partial test: $b_1\propto1/k$ holds only if $J_0=0$.
  - A cleaner fix is a third arm in which remaining stock is also hidden.
* **If I4 fails.** Suppose players differ ($\beta_i$, $J_i$ heterogeneous, as the game's NPCs will). Then a pooled logit does not estimate any natural population average of $\Phi$. Simulation: with moderate heterogeneity, $\hat\Phi=0.58$ and $0.56$ against $0.60$. The fix is a mixed logit, or a within-player design where each player sees both arms. The target ("the share for the average player") must also be defined in advance.

> **In plain words.**
> * In real markets we can never switch the sales counter on and off for random buyers. **In our game we can.** And because the "crowd" is made of our NPCs, we decide how big the crowd is.
> * Under clearly stated assumptions, a simple regression then tells us **what fraction of FOMO is triggered by seeing others buy**.
> * In the computer check (Section 9), we simulated 200,000 decisions with a true $\Phi=0.60$. The regression recovered $\hat\Phi=0.595$.
> * **Limitation 1:** if people feel FOMO even when the feed is hidden, our number is a *lower bound* on psychological FOMO.
> * **Limitation 2:** with very different players we need a richer estimator (mixed logit).
> * **Limitation 3:** this separates *rational* from *behavioral* FOMO, but not *regret* ($\lambda L$) from *status* ($\kappa$) within the behavioral part. A second manipulation can split them, following the logic of Cooper & Rege (2011): show or hide information about **how much peers gained** afterwards. Regret needs that comparison; status does not. *This extension is designed but not yet proven.*

---

## 6. What is NOT proven yet (honest list)

| Item | Status | Plan |
|---|---|---|
| **Boom–bust across repeated launches.** Developer raises the price after a rush, buyers extrapolate past price growth, resale market. | **Conjecture C1.** Adding price adjustment $p_{t+1}=p_t+\mu(m_t-k)$ and extrapolative expectations $V_t=\bar V+\chi(p_t-p_{t-1})$ turns the model into a 2–3-dimensional dynamic system. We expect boom–bust cycles once the FOMO temperature $\beta S$ and extrapolation $\chi$ are high enough, as in Brock–Hommes-type models. | Analyse with numerical bifurcation methods, then in the ABM. |
| **Different plots** (layout, location, neighbours). | Not covered. All plots are identical here. | ABM. Each NPC values plots with a hedonic logit (layout, desirability field). Conjecture: FOMO concentrates on the best plots first. |
| **Finite number of buyers** | The mean-field limit is assumed (A1). | ABM with $N$ agents. Check that it converges to these results as $N$ grows ("docking"). |
| **$G$ depends on price** | We treat $G$ as a primitive and move $a$ via $c$. | Write $G=E[\max(\theta-p,0)]$ explicitly and check the results survive. Expected: yes, since only the sign structure of $S$ matters. |
| **Social learning channel** | Deliberately switched off (I2). | Possible third channel for a later paper. |
| **Equilibrium selection** (which mood happens when there are two) | Not addressed by the proofs. | Simulation with the adjustment dynamics; global-games methods are an option. |
| **Functional forms** (logit errors; linear stock-out risk A2) | Assumptions. | Robustness checks: other error distributions; availability $(k-m)/(1-m)$ instead of $1-m/k$. |
| **Private regret** $r$ (Assumption A4) | Excluded. With $r>0$, overpriced rushes can happen even with the counter hidden. | Measure it: an arm with **no** peer or stock information at all. |
| **Heterogeneous buyers in estimation** (I4) | The identification proof assumes homogeneity. | Mixed logit, or a within-player design. Define the target population quantity before collecting data. |
| **FOMO without the feed** (I5) | Assumed away. If it fails, $\hat\Phi$ is a lower bound. | Third arm with the stock display also hidden. Test $b_1\propto 1/k$. |
| **Developer behaviour** | Prices are exogenous. Developer revenue and the incentive to show counters are not modelled. | Add a developer who chooses $p$, the release schedule and $\omega$: a natural follow-up (mechanism design). |

---

## 7. From theorems to testable hypotheses

| Hypothesis | Comes from | Test in the game |
|---|---|---|
| **H1** Tipping: for launches that are not grossly overpriced, multiple moods (calm or rush) arise only when $\beta S$ is above 4 | Prop. 3, 4 | Fit $\beta, J, D/k$; check whether the sessions that show bimodal outcomes (some calm, some rushing) are those with estimated $\beta S>4$ |
| **H2** Behavioral FOMO exists: showing peer purchases speeds up buying at fixed stock information | Prop. 6 ($b_2>0$) | Randomize $\omega$ |
| **H3** Rational FOMO exists: less remaining stock speeds up buying even with the feed hidden | Prop. 1, 6 ($b_1>0$) | Randomize $m$ with $\omega=0$ |
| **H4** The two channels reinforce each other: **at equal launch uptake**, the counter moves total sales more when plots are scarce. A crowd-level effect, not an individual one. | Prop. 5 (corollary) | Randomize $k$ across sessions, recalibrate prices per $k$ to equalize uptake, compare aggregate effects of $\omega$ |
| **H5** FOMO trap: overpriced launches rush (much more often) when purchases are visible, and buyers lose. Some rushing with the counter hidden would measure private regret $r$. | Prop. 2, A4 | Overpriced-launch treatment, counter on vs off |
| **H6** Policy: hiding the counter removes rushes into overpriced launches but not rational rushes | Prop. 1 vs 2 | Same as H5, plus fairly priced launches |

---

## 8. How this becomes the game's buyers

Each NPC buyer $i$ carries its own parameters $(\beta_i, J_i, \delta_i, \ldots)$, drawn from distributions estimated from player data. Because players differ, the estimation uses a mixed logit (see the caveats under Proposition 6). Every game tick:

1. Read the visible state: the share sold $m$, the counter visibility $\omega$, and the plots left.
2. Compute $\Delta_i(m)$ with the formula from Section 3.5. For different plots, use one $\Delta$ per plot.
3. Buy with probability $\sigma(\beta_i\Delta_i)$.

This is a few multiplications per NPC per tick, so thousands of NPCs run in real time in a browser. The **same equations** are proven here, estimated from players, and run in the game. That consistency is what makes the game a credible research instrument.

---

## 9. Computer verification

`code/verify_propositions.py` checks every proposition numerically. To run it:

```bash
python3 docs/theory/code/verify_propositions.py
```

Output of the current version:

```
[PASS] P0 existence: every random market has >= 1 equilibrium
[PASS] P3(i) uniqueness: beta*S < 4 and u >= -D  =>  exactly 1 equilibrium (3000 random markets)
[PASS] P3(i) boundary: grossly overpriced (u < -D) can be multiple even with beta*S < 4: [0.001, 0.5, 0.83] and [0.393, 0.681, 0.761]
[PASS] P3(ii) multiplicity: beta*S > 4, k > 1/2  =>  >= 3 equilibria for a near -S/2 (500 markets x 3 prices)
[PASS] P1 rational coordination game: equilibria ~ (0, 0.36, 1); found [0.0, 0.359, 1.0]
[PASS] P1 rational buyers never rush an overpriced launch (u<0): equilibria [0.0]
[PASS] P2 overpriced rush exists with visible counter: equilibria [0.0, 0.45, 1.0]
[PASS] P2 hiding the counter (w=0) removes it: equilibria [0.0]
[PASS] P2 welfare: calm payoff D=1.0 > rush payoff k*u=-0.12
[PASS] P4 m_low(a) and m_high(a) are nondecreasing in a
[PASS] P4 bistable window: a2 ~ -1.11 < a0 = -1.00 < a1 ~ -0.86 <= 0
[PASS] P5 social multiplier dm*/dw: formula 0.52211 vs numeric 0.52211
[PASS] P5 corollary (equal uptake m*=0.4): effect k=0.9 -> 0.248 < k=0.6 -> 0.313
[PASS] P5 caveat (fixed price): k=0.946 -> 0.367 > k=0.886 -> 0.351
[PASS] P6 identification (assumptions I1-I5 hold): Phi true 0.600, estimated 0.595
[PASS] P6 caveat: if buyers feel FOMO with feed hidden (J0>0, violates I5), estimate 0.407 is only a lower bound on the visibility-free truth
[INFO] P6 caveat: heterogeneous buyers (log-sd 0.5): pooled logit gives Phi = 0.583 vs mean-J share 0.600 -> use mixed logit / within-player design
[INFO] P6 caveat: heterogeneous buyers (log-sd 1.0): pooled logit gives Phi = 0.555 vs mean-J share 0.600 -> use mixed logit / within-player design

ALL CHECKS PASSED
```

**What "checked" means.** Each check tests what the theorem actually states, including its boundaries:
- uniqueness is tested on random markets that include mildly overpriced launches ($-D\le u<0$);
- the referee's counterexamples for grossly overpriced launches are reproduced;
- multiplicity is tested on a *range* of prices around $a_0$;
- Proposition 4 is tested through the monotone branches and the bistable window, not only through the dynamics;
- the Proposition 5 corollary is tested at equal uptake, and its fixed-price reversal is reproduced;
- Proposition 6 is tested both when its assumptions hold and when they fail.

The `[INFO]` lines demonstrate a known estimation bias rather than test a theorem.

A numerical check is **not** a proof. It is a safety net that would very likely catch an algebra mistake.

---

## 11. Revision log: independent referee review

After the first draft, an independent reviewer audited every proof. It had no access to the authors' reasoning, only the document and the code. The verdict: **no fatal errors**. Every formal proof was correct or needed one small patch. But several statements claimed more than the proofs showed. All points were fixed in this version:

| # | Referee finding | Fix in this version |
|---|---|---|
| 1 | Prop 3(i) needs a condition on overpricing; "below 4, one mood" was false for grossly overpriced launches (counterexamples given) | Condition relaxed to $u\ge-D$ and proven; Remark 2 shows the counterexample; H1 restated |
| 2 | Prop 5 corollary holds only at equal uptake; at a fixed price it can reverse; it is a crowd-level effect, not an individual one | Corollary conditions stated; caveat with the example; H4 restated and test redesigned |
| 3 | Prop 6: units of $m$; an unstated exclusion assumption; homogeneity; Step 2 was an assumption, not a proof | Units clarified; I5 added; I4 made explicit; failure modes quantified |
| 4 | Prop 4: the supremum argument had a gap | Replaced by a monotonicity lemma (Step 1); added the bistable-window claim; sharpened $a_1\le0$ |
| 5 | "Private regret only shifts $a$" was false | Assumption A4 made explicit, consequences stated |
| 6–15 | Wording and overclaims: "contains as special case", developer revenue, "sell-out", "hype", the logit-limit remark, the D=0 case, one-sided derivatives, a citation missing in text, the checker testing less than claimed | All corrected |

Being refereed and correcting overclaims is part of the method. A co-author or journal referee should still re-check everything here.

## 10. References

Citations are from the project's literature reviews (`reports/`). Items not yet read in full text are marked †. Confirm their details before citing them in a submission.

- Bikhchandani, S., Hirshleifer, D. & Welch, I. (1992). A theory of fads, fashion, custom, and cultural change as informational cascades. *Journal of Political Economy*, 100(5).
- Brock, W. & Durlauf, S. (2001). Discrete choice with social interactions. *Review of Economic Studies*, 68(2).
- Bursztyn, L., Ederer, F., Ferman, B. & Yuchtman, N. (2014). Understanding mechanisms underlying peer effects: evidence from a field experiment on financial decisions. *Econometrica*, 82(4).
- Cooper, D. & Rege, M. (2011). Misery loves company: social regret and social interaction effects in choices under risk and uncertainty. *Games and Economic Behavior*, 73(1). †
- DeMarzo, P., Kaniel, R. & Kremer, I. (2008). Relative wealth concerns and financial bubbles. *Review of Financial Studies*, 21(1).
- Diamond, D. & Dybvig, P. (1983). Bank runs, deposit insurance, and liquidity. *Journal of Political Economy*, 91(3).
- Kaddouhah, M. (2024). Fear of missing out. *Finance Research Letters*, 63, 105344. †
- McFadden, D. (1974). Conditional logit analysis of qualitative choice behavior. In *Frontiers in Econometrics*.
- McKelvey, R. & Palfrey, T. (1995). Quantal response equilibria for normal form games. *Games and Economic Behavior*, 10(1).
- Noda, S. & Teramoto, K. (2024). *Quantitative Economics* (rational scarcity rushes). †
- Schmidt, Westbrock & Hoegen (2023). *Journal of Economic Behavior & Organization* (rational panic-buying cascades). †
- Evans, Glavatskiy, Harré & Prokopenko (2021). *Journal of Economic Interaction and Coordination*, seller-side "spatial FOMO" in a Sydney housing ABM.
- Bao, T. & Hommes, C. (2019). When speculators meet suppliers: positive versus negative feedback in experimental housing markets. *Journal of Economic Dynamics and Control*. †
