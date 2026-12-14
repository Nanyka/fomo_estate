/**
 * FE-015: developer strategy landscape (gameplay_baseline, central + standard).
 * Grid: price EUR 110k..180k step 5k x K in {10,20,30,40,50,60,80} x display {hidden, apps} x n0 in {0,20,50,80}; T = 5, N = 100.
 *
 * Method (exact, no Monte Carlo error):
 *   applicants at closing n ~ exact finite-time law of the birth-death chain (uniformisation, FE-004/FE-013);
 *   binding contract: launch completions c = min(n, K);
 *   spot sales s = min(B, K - c), B ~ Binomial(N - c, q), q = Pr(X > g), because each buyer's value is drawn
 *   independently of the application decision (runLaunch steps 4-6).
 * So the distribution of units sold, revenue and profit is exact. A sample of configurations is checked against
 * runLaunch (the code the game uses), REPS launches each.
 *
 * Writes docs/engineering/fe015/results.json and results.csv.  Run: npx tsx tools/fe015.ts
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { equilibria, transientDistribution, MODEL_VERSION } from "../src/kernel/index.js";
import { launchParams, runLaunch, type LaunchConfig } from "../src/game/launch.js";
import { eurToModel, fundamentalValue, parseScenario, unitCostEur } from "../src/game/scenario.js";

const sc = parseScenario(JSON.parse(readFileSync(new URL("../scenarios/gameplay_baseline.json", import.meta.url), "utf8")));
const m = sc.market!;
const LOC = "central" as const, QUAL = "standard" as const;
const V = Math.round(fundamentalValue(m, LOC, QUAL) * m.modelUnitEur);
const uc = unitCostEur(m, LOC, QUAL);
const UNIT_COST = uc.land + uc.build; // unitCostEur already returns euros
const G_EUR = Math.round(sc.contract.spotPremium * m.modelUnitEur);
const N = sc.N, T = sc.T;
const PRICES = Array.from({ length: 15 }, (_, i) => 110_000 + 5_000 * i);
const KS = [10, 20, 30, 40, 50, 60, 80];
const N0S = [0, 20, 50, 80];
const DISPLAYS = ["hidden", "apps"] as const;
const OPENING = m.openingCashEur;

function config(price: number, K: number, display: (typeof DISPLAYS)[number], n0: number, seed = 1): LaunchConfig {
  return {
    behaviour: { ...sc.behaviour, omega: display === "apps" ? 1 : 0 },
    distribution: { kind: "normal", mean: eurToModel(V - price, m), sd: m.sigma },
    contract: sc.contract, N, K, T, n0, seed,
  };
}

/** Binomial pmf, computed in log space. */
function binom(M: number, q: number): Float64Array {
  const out = new Float64Array(M + 1);
  if (q <= 0) { out[0] = 1; return out; }
  if (q >= 1) { out[M] = 1; return out; }
  let logC = 0;
  for (let j = 0; j <= M; j++) {
    if (j > 0) logC += Math.log(M - j + 1) - Math.log(j);
    out[j] = Math.exp(logC + j * Math.log(q) + (M - j) * Math.log1p(-q));
  }
  return out;
}

interface Cell {
  priceEur: number; K: number; display: string; n0: number; feasible: boolean; developmentCostEur: number;
  equilibria: { m: number; stable: boolean }[]; multiple: boolean;
  expApplications: number; sdApplications: number; expLaunchCompletions: number; expSpotSales: number; expSold: number;
  sdSold: number; expFinalInventory: number; sellThrough: number; pSellOut: number; pOversubscribed: number;
  pAboveTipping: number | null;
  expRevenueEur: number; expRealisedProfitEur: number; sdRealisedProfitEur: number; pNegativeRealisedProfit: number;
  expLaunchMarginEur: number; sdLaunchMarginEur: number; cashRecoveryRatio: number; pFailToRecoverCost: number;
}

function cell(price: number, K: number, display: (typeof DISPLAYS)[number], n0: number): Cell {
  const cfg = config(price, K, display, n0);
  const p = launchParams(cfg);
  const eq = equilibria(p);
  const tip = eq.length >= 3 ? eq.filter((e) => !e.stable).map((e) => e.m) : [];
  const dist = transientDistribution(p, N, n0, T);
  const binoms = new Map<number, Float64Array>();
  const soldPmf = new Float64Array(K + 1);
  let eA = 0, eA2 = 0, eC = 0, eS = 0, pOver = 0, pAbove = 0;
  for (let n = 0; n <= N; n++) {
    const w = dist[n]!;
    if (w === 0) continue;
    eA += w * n; eA2 += w * n * n;
    if (n > K) pOver += w;
    if (tip.length && n / N > tip[tip.length - 1]!) pAbove += w;
    const c = Math.min(n, K);
    eC += w * c;
    const supply = K - c, M = N - c;
    if (supply === 0) { soldPmf[K]! += w; continue; }
    let b = binoms.get(M);
    if (!b) { b = binom(M, p.q); binoms.set(M, b); }
    for (let j = 0; j <= M; j++) {
      const s = Math.min(j, supply);
      soldPmf[c + s]! += w * b[j]!;
      eS += w * b[j]! * s;
    }
  }
  // c and s enter revenue at different prices only if g != 0; for g = 0 revenue depends on sold alone.
  if (G_EUR !== 0) throw new Error("fe015 assumes spotPremium = 0 (gameplay_baseline); extend for g != 0");
  const devCost = K * UNIT_COST;
  let eSold = 0, eSold2 = 0, pFail = 0, pNeg = 0;
  for (let k = 0; k <= K; k++) {
    const w = soldPmf[k]!;
    eSold += w * k; eSold2 += w * k * k;
    if (k * price < devCost) pFail += w;
    if (k * (price - UNIT_COST) < 0) pNeg += w;
  }
  const sdSold = Math.sqrt(Math.max(0, eSold2 - eSold * eSold));
  const sdA = Math.sqrt(Math.max(0, eA2 - eA * eA));
  return {
    priceEur: price, K, display, n0, feasible: devCost <= OPENING, developmentCostEur: devCost,
    equilibria: eq.map((e) => ({ m: +e.m.toFixed(4), stable: e.stable })), multiple: eq.length > 1,
    expApplications: eA, sdApplications: sdA, expLaunchCompletions: eC, expSpotSales: eS, expSold: eSold,
    sdSold, expFinalInventory: K - eSold, sellThrough: eSold / K, pSellOut: soldPmf[K]!, pOversubscribed: pOver,
    pAboveTipping: tip.length ? pAbove : null,
    expRevenueEur: eSold * price,
    expRealisedProfitEur: eSold * (price - UNIT_COST), sdRealisedProfitEur: sdSold * Math.abs(price - UNIT_COST),
    pNegativeRealisedProfit: pNeg,
    expLaunchMarginEur: eSold * price - devCost, sdLaunchMarginEur: sdSold * price,
    cashRecoveryRatio: (eSold * price) / devCost, pFailToRecoverCost: pFail,
  };
}

const cells: Cell[] = [];
for (const n0 of N0S) for (const display of DISPLAYS) for (const K of KS) for (const price of PRICES) cells.push(cell(price, K, display, n0));

// ---- validation against the game's own launch code
const REPS = 400;
const checks = [
  [140_000, 20, "apps", 0], [150_000, 20, "apps", 0], [150_000, 20, "apps", 20], [170_000, 60, "apps", 50],
  [160_000, 40, "hidden", 0], [130_000, 80, "apps", 0], [180_000, 10, "apps", 80], [150_000, 30, "hidden", 20],
] as const;
const validation = checks.map(([price, K, display, n0]) => {
  const ex = cells.find((c) => c.priceEur === price && c.K === K && c.display === display && c.n0 === n0)!;
  let s = 0, s2 = 0, so = 0;
  for (let r = 0; r < REPS; r++) {
    const res = runLaunch(config(price, K, display, n0, 90_000 + r));
    const sold = res.counts.completed + res.counts.spotSales;
    s += sold; s2 += sold * sold; if (sold === K) so++;
  }
  const mean = s / REPS, sd = Math.sqrt(s2 / REPS - mean * mean);
  const se = Math.max(ex.sdSold, sd, 1e-3) / Math.sqrt(REPS); // exact SD; floor for (near-)degenerate cells
  const zSold = (mean - ex.expSold) / se;
  const pso = so / REPS, seSo = Math.sqrt(Math.max(ex.pSellOut * (1 - ex.pSellOut), 1e-12) / REPS);
  return { price, K, display, n0, exactSold: ex.expSold, simSold: mean, zSold, exactSellOut: ex.pSellOut, simSellOut: pso, zSellOut: (pso - ex.pSellOut) / seSo };
});

const out = {
  modelVersion: MODEL_VERSION, scenario: sc.id, location: LOC, quality: QUAL, valueEur: V, unitCostEur: UNIT_COST,
  N, T, openingCashEur: OPENING, prices: PRICES, Ks: KS, n0s: N0S, displays: DISPLAYS,
  method: "exact finite-time law (uniformisation) + exact binomial spot market; validated against runLaunch",
  validationReps: REPS, validation, cells,
};
const dir = new URL("../../docs/engineering/fe015/", import.meta.url);
mkdirSync(dir, { recursive: true });
writeFileSync(new URL("results.json", dir), JSON.stringify(out));
const cols = Object.keys(cells[0]!).filter((k) => k !== "equilibria");
writeFileSync(new URL("results.csv", dir), [
  [...cols, "equilibria"].join(","),
  ...cells.map((c) => [...cols.map((k) => String((c as unknown as Record<string, unknown>)[k])), `"${c.equilibria.map((e) => `${e.m}${e.stable ? "" : "u"}`).join(" ")}"`].join(",")),
].join("\n"));
console.log("cells", cells.length, "validation max |z|", Math.max(...validation.flatMap((v) => [Math.abs(v.zSold), Math.abs(v.zSellOut)])).toFixed(2));
console.table(validation.map((v) => ({ ...v, exactSold: v.exactSold.toFixed(2), simSold: v.simSold.toFixed(2), zSold: v.zSold.toFixed(2), exactSellOut: v.exactSellOut.toFixed(3), simSellOut: v.simSellOut.toFixed(3), zSellOut: v.zSellOut.toFixed(2) })));
