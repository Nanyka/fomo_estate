/**
 * FE-013: metastability and initial demand. Bistable reference calibration (research_reference_visible), N = 100.
 * Exact finite-horizon law of the applicant count for T in {1,2,5,10,20}, n0 in {0,10,...,100}, plus the
 * finer n0 grid 40..60, validated against 500 simulated launches per configuration. Writes
 * docs/engineering/fe013/results.json and trajectories.json.  Run: npx tsx tools/fe013.ts
 */
import { readFileSync, writeFileSync } from "node:fs";
import { equilibria, transientDistribution, MODEL_VERSION } from "../src/kernel/index.js";
import { launchParams } from "../src/game/launch.js";
import { parseScenario, researchLaunchConfig } from "../src/game/scenario.js";
import { simulateRevision } from "../src/sim/revision.js";

const sc = parseScenario(JSON.parse(readFileSync(new URL("../scenarios/research_reference_visible.json", import.meta.url), "utf8")));
const cfg = researchLaunchConfig(sc);
const p = launchParams(cfg);
const N = cfg.N, K = cfg.K;
const eq = equilibria(p);
const [calm, tip, rush] = eq.map((e) => e.m) as [number, number, number];
const q = p.q;

/** "High-demand regime" definitions, for the sensitivity check. */
const regimes: Record<string, (n: number) => boolean> = {
  above_tipping: (n) => n / N > tip,                       // beyond the unstable equilibrium
  apps_at_least_K: (n) => n >= K,                          // applications >= units (m >= k)
  oversubscribed: (n) => n > K,                            // more applications than units: a lottery is needed
  near_rush_10: (n) => Math.abs(n / N - rush) <= 0.10,     // within 10 points of the rush equilibrium
  near_rush_05: (n) => Math.abs(n / N - rush) <= 0.05,
};
const PRIMARY = "near_rush_10";

/** P(final sell-out | n applicants): every unit sold after the spot market, i.e. Binomial(N - c, q) >= K - c. */
function pSellOutGiven(n: number): number {
  const c = Math.min(n, K), need = K - c, M = N - c;
  if (need === 0) return 1;
  let pr = 0, logC = 0;
  for (let j = 0; j <= M; j++) {
    if (j > 0) logC += Math.log(M - j + 1) - Math.log(j);
    if (j >= need) pr += Math.exp(logC + j * Math.log(q) + (M - j) * Math.log1p(-q));
  }
  return pr;
}

/** E[spot sales | n applicants]: leftover units K - min(n,K) rationed to Binomial(N - min(n,K), q) wanting buyers. */
function expectedSpotSales(n: number): number {
  const alloc = Math.min(n, K), supply = K - alloc, M = N - alloc;
  if (supply === 0) return 0;
  let e = 0, logC = 0;
  for (let j = 0; j <= M; j++) {
    if (j > 0) logC += Math.log(M - j + 1) - Math.log(j);
    const pj = Math.exp(logC + j * Math.log(q) + (M - j) * Math.log1p(-q));
    e += pj * Math.min(j, supply);
  }
  return e;
}

const Ts = [1, 2, 5, 10, 20];
const n0s = Array.from(new Set([...Array.from({ length: 11 }, (_, i) => i * 10), 40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60])).sort((a, b) => a - b);
const REPS = 500;

const cells: unknown[] = [];
let worstSimGap = 0;
for (const T of Ts) {
  for (const n0 of n0s) {
    const d = transientDistribution(p, N, n0, T);
    let mean = 0, sq = 0, alloc = 0, spot = 0, sellOut = 0;
    const probs: Record<string, number> = {};
    for (const r of Object.keys(regimes)) probs[r] = 0;
    for (let n = 0; n <= N; n++) {
      const w = d[n]!;
      mean += w * n; sq += w * n * n;
      alloc += w * Math.min(n, K);
      spot += w * expectedSpotSales(n);
      sellOut += w * pSellOutGiven(n);
      for (const [r, f] of Object.entries(regimes)) if (f(n)) probs[r]! += w;
    }
    // Validation: 500 simulated launches.
    let hits = 0, simMean = 0;
    for (let s = 0; s < REPS; s++) {
      const n = simulateRevision({ params: p, N, n0, horizon: T, seed: 1_000_000 + 10_000 * T + 100 * n0 + s }).applying.filter(Boolean).length;
      if (regimes[PRIMARY]!(n)) hits++;
      simMean += n;
    }
    const pPrim = probs[PRIMARY]!;
    const se = Math.sqrt(Math.max(pPrim * (1 - pPrim), 1e-6) / REPS);
    worstSimGap = Math.max(worstSimGap, Math.abs(hits / REPS - pPrim) / se);
    cells.push({
      T, n0, meanShare: mean / N, sdShare: Math.sqrt(Math.max(sq - mean * mean, 0)) / N,
      probs, pFinalSellOut: sellOut, expectedAllocations: alloc, expectedSpotSales: spot, expectedUnitsSold: alloc + spot,
      distribution: Array.from(d),
      simulation: { reps: REPS, probPrimary: hits / REPS, meanShare: simMean / REPS / N },
    });
  }
}

// Threshold n0*: smallest n0 (fine grid) where P(primary regime) >= 0.5, per T.
const threshold: Record<number, number | null> = {};
for (const T of Ts) {
  const row = (cells as { T: number; n0: number; probs: Record<string, number> }[]).filter((c) => c.T === T);
  threshold[T] = row.find((c) => c.probs[PRIMARY]! >= 0.5)?.n0 ?? null;
}

writeFileSync(new URL("../../docs/engineering/fe013/results.json", import.meta.url), JSON.stringify({
  modelVersion: MODEL_VERSION, scenario: sc.id, N, K, params: p,
  equilibria: eq, regimes: Object.keys(regimes), primaryRegime: PRIMARY,
  zeroNote: "Probabilities are exact (uniformisation in double precision). The chain is irreducible, so every event has strictly positive probability for T > 0: a value printed as 0 is positive but below the stated precision; an exact 0 in the JSON means below double-precision underflow (< 1e-300), never a structural zero. Simulated frequencies of 0 are reported separately as 0 of REPS.",
  revenueNote: "research_reference has no euro price; revenue is reported as units sold (launch allocations + spot sales) times the launch price p.",
  Ts, n0s, threshold, worstSimGapInSE: worstSimGap, cells,
}, null, 1));

// Representative trajectories (applicant share over time), 4 seeds per start.
const trajectories: unknown[] = [];
for (const n0 of [0, 30, 45, 50, 55, 70, 100]) {
  for (let s = 0; s < 4; s++) {
    const r = simulateRevision({ params: p, N, n0, horizon: 20, seed: 777 + 31 * n0 + s });
    trajectories.push({ n0, seed: 777 + 31 * n0 + s, t: [0, ...r.events.map((e) => e.t), 20], n: [n0, ...r.events.map((e) => e.n), r.events.at(-1)?.n ?? n0] });
  }
}
writeFileSync(new URL("../../docs/engineering/fe013/trajectories.json", import.meta.url), JSON.stringify({ equilibria: eq, N, trajectories }));

console.log(JSON.stringify({ equilibria: eq.map((e) => +e.m.toFixed(4)), threshold, worstSimGapInSE: +worstSimGap.toFixed(2) }));
for (const T of Ts) {
  const row = (cells as { T: number; n0: number; probs: Record<string, number>; meanShare: number; expectedUnitsSold: number }[]).filter((c) => c.T === T && c.n0 % 10 === 0);
  console.log(`T=${String(T).padStart(2)} ` + row.map((c) => `${c.n0}:${(100 * c.probs[PRIMARY]!).toFixed(0)}%`).join(" "));
}
