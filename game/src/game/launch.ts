/**
 * FE-007: one complete finite launch, following the timing of model v0.3 (Sections 3.2-3.5):
 *
 *   1. Application window [0, T]: buyers revise (src/sim/revision.ts). Applying is reversible until T.
 *   2. Window closes: the applicant set is frozen.
 *   3. Lottery: if applicants > K, K winners are drawn uniformly without replacement; otherwise all are allocated.
 *   4. Information: every buyer learns her value X_i, drawn from the launch's value distribution.
 *   5. Completion: an allocation holder completes unless X_i < -d (then she cancels and forfeits d).
 *      Binding contract (d = Infinity): every allocation completes.
 *   6. Spot market: buyers without a unit (waiters and unsuccessful applicants, not cancellers) want one iff
 *      X_i > g. Units never allocated plus floor(chi * cancelled) are sold to them by uniform rationing.
 *
 * The buyers' decision parameters (u, D, q, pi) are DERIVED here from the same distribution and contract that
 * drive steps 4-6 (src/game/valuation.ts), so the anticipated payoff and the settlement are consistent by
 * construction. Step 6 is what the waiting value D * A(m) inside Delta prices in.
 */
import { MODEL_VERSION, validateParams, type Availability, type DisplaySignal, type ModelParams } from "../kernel/model.js";
import { Rng } from "../sim/rng.js";
import { simulateRevision, type RevisionResult } from "../sim/revision.js";
import {
  contractPrimitives, drawValue, validateContract, validateDistribution, type Contract, type ValueDistribution,
} from "./valuation.js";

/** Behavioural parameters of the buyers (structural; never exposed to the player). */
export interface Behaviour {
  beta: number;
  /** Sensitivity J to the displayed statistic. */
  J: number;
  /** Visibility omega in [0, 1]; a = omega * J. */
  omega: number;
  c0: number;
  avail: Availability;
  signal: DisplaySignal;
}

export interface LaunchConfig {
  behaviour: Behaviour;
  distribution: ValueDistribution;
  contract: Contract;
  N: number;
  /** Units released, 1 <= K < N; k = K / N. */
  K: number;
  /** Application window (expected revision opportunities per buyer). */
  T: number;
  /** Applicants when the window opens. */
  n0: number;
  seed: number;
}

export type BuyerOutcome =
  | "non_applicant_no_purchase" | "non_applicant_spot_purchase"
  | "unsuccessful_no_purchase" | "unsuccessful_spot_purchase"
  | "allocated_completed" | "allocated_cancelled";

export interface LaunchCounts {
  N: number; K: number; applicants: number; allocated: number; unsuccessful: number; nonApplicants: number;
  completed: number; cancelled: number; reoffered: number; spotSupply: number; spotDemand: number; spotSales: number;
  /** Released units still unsold after the spot market (never allocated and unsold, plus withheld cancellations). */
  unsold: number;
}

export interface LaunchResult {
  modelVersion: string;
  config: LaunchConfig;
  /** The exact parameters the buyers decided with. */
  params: ModelParams;
  window: RevisionResult;
  applicants: number[];
  allocated: number[];
  unsuccessful: number[];
  completed: number[];
  cancelled: number[];
  spotBuyers: number[];
  values: number[];
  outcome: BuyerOutcome[];
  counts: LaunchCounts;
}

/** Decision parameters implied by a launch configuration. */
export function launchParams(cfg: Pick<LaunchConfig, "behaviour" | "distribution" | "contract" | "N" | "K">): ModelParams {
  const prim = contractPrimitives(cfg.distribution, cfg.contract);
  const b = cfg.behaviour;
  return {
    u: prim.u, D: prim.D, q: prim.q, pi: prim.pi, chi: cfg.contract.chi,
    k: cfg.K / cfg.N, a: b.omega * b.J, beta: b.beta, c0: b.c0, avail: b.avail, signal: b.signal,
  };
}

export function validateLaunch(cfg: LaunchConfig): string[] {
  const err = [...validateDistribution(cfg.distribution), ...validateContract(cfg.contract)];
  const { N, K, T, n0, behaviour: b } = cfg;
  if (!(Number.isInteger(N) && N >= 2)) err.push("N must be an integer >= 2");
  if (!(Number.isInteger(K) && K >= 1 && K < N)) err.push("K must be an integer with 1 <= K < N");
  if (!(T >= 0 && Number.isFinite(T))) err.push("T must be finite and >= 0");
  if (!(Number.isInteger(n0) && n0 >= 0 && n0 <= N)) err.push("n0 must be an integer in [0, N]");
  if (!(b.omega >= 0 && b.omega <= 1)) err.push("omega must be in [0, 1]");
  if (!(b.J >= 0)) err.push("J must be >= 0");
  if (!Number.isInteger(cfg.seed)) err.push("seed must be an integer");
  if (err.length === 0) err.push(...validateParams(launchParams(cfg)));
  return err;
}

export function runLaunch(cfg: LaunchConfig): LaunchResult {
  const errs = validateLaunch(cfg);
  if (errs.length) throw new RangeError(`invalid launch: ${errs.join("; ")}`);
  const { N, K, T, n0, seed, contract: c } = cfg;
  const params = launchParams(cfg);

  // 1-2. Application window, then freeze.
  const win = simulateRevision({ params, N, n0, horizon: T, seed });
  const applicants: number[] = [];
  win.applying.forEach((a, i) => { if (a) applicants.push(i); });

  // Independent deterministic streams for the lottery and the valuation draws.
  const lotteryRng = new Rng((seed ^ 0x5bd1e995) >>> 0);
  const valueRng = new Rng((seed ^ 0x27d4eb2f) >>> 0);

  // 3. Lottery without replacement.
  const allocated = applicants.length <= K
    ? [...applicants]
    : lotteryRng.shuffle([...applicants]).slice(0, K).sort((x, y) => x - y);
  const isAllocated = new Uint8Array(N);
  for (const i of allocated) isAllocated[i] = 1;
  const unsuccessful = applicants.filter((i) => !isAllocated[i]);

  // 4. Every buyer learns her value.
  const values = Array.from({ length: N }, () => drawValue(cfg.distribution, valueRng));

  // 5. Completion or cancellation (indifferent holders complete).
  const completed: number[] = [], cancelled: number[] = [];
  for (const i of allocated) (values[i]! < -c.deposit ? cancelled : completed).push(i);
  const isCancelled = new Uint8Array(N);
  for (const i of cancelled) isCancelled[i] = 1;

  // 6. Spot market with uniform rationing (indifferent waiters do not buy).
  const reoffered = Math.floor(c.chi * cancelled.length + 1e-9);
  const spotSupply = K - allocated.length + reoffered;
  const wanting: number[] = [];
  for (let i = 0; i < N; i++) if (!isAllocated[i] && values[i]! > c.spotPremium) wanting.push(i);
  const spotBuyers = (wanting.length <= spotSupply ? [...wanting] : lotteryRng.shuffle([...wanting]).slice(0, spotSupply))
    .sort((x, y) => x - y);

  const isApplicant = new Uint8Array(N), isSpot = new Uint8Array(N);
  for (const i of applicants) isApplicant[i] = 1;
  for (const i of spotBuyers) isSpot[i] = 1;
  const outcome: BuyerOutcome[] = Array.from({ length: N }, (_, i) => {
    if (isAllocated[i]) return isCancelled[i] ? "allocated_cancelled" : "allocated_completed";
    if (isApplicant[i]) return isSpot[i] ? "unsuccessful_spot_purchase" : "unsuccessful_no_purchase";
    return isSpot[i] ? "non_applicant_spot_purchase" : "non_applicant_no_purchase";
  });

  return {
    modelVersion: MODEL_VERSION, config: cfg, params, window: win,
    applicants, allocated, unsuccessful, completed, cancelled, spotBuyers, values, outcome,
    counts: {
      N, K, applicants: applicants.length, allocated: allocated.length, unsuccessful: unsuccessful.length,
      nonApplicants: N - applicants.length, completed: completed.length, cancelled: cancelled.length, reoffered,
      spotSupply, spotDemand: wanting.length, spotSales: spotBuyers.length,
      unsold: K - completed.length - spotBuyers.length,
    },
  };
}
