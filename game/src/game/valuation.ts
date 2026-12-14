/**
 * Valuation distributions and contracts, and the v0.3 primitives they imply (model Section 3.3).
 *
 * A launch is specified by ONE distribution of X (a buyer's value relative to the launch price, model units) and
 * ONE contract. The buyers' anticipated payoff (u, D, q, pi) and the settlement draws both come from them, so the
 * decision rule and the realised outcomes can never disagree.
 */
import { primitives as normalPrimitives, type Primitives } from "../kernel/primitives.js";
import type { Rng } from "../sim/rng.js";

export type ValueDistribution =
  | { kind: "normal"; mean: number; sd: number }
  | { kind: "discrete"; values: number[]; probs: number[] };

export interface Contract {
  /** Deposit forfeited on cancellation, model units. Infinity = binding (no cancellation). */
  deposit: number;
  /** Commitment cost c paid by an allocated applicant (inside u). */
  commitCost: number;
  /** Spot-market price premium g >= 0 over the launch price. */
  spotPremium: number;
  /** Share chi of cancelled units re-offered on the spot market. */
  chi: number;
}

export const BINDING: Contract = { deposit: Infinity, commitCost: 0, spotPremium: 0, chi: 0 };

export function validateDistribution(d: ValueDistribution): string[] {
  if (d.kind === "normal") {
    return [!Number.isFinite(d.mean) && "mean must be finite", !(d.sd > 0 && Number.isFinite(d.sd)) && "sd must be > 0"]
      .filter((x): x is string => !!x);
  }
  const err: string[] = [];
  if (d.values.length === 0 || d.values.length !== d.probs.length) err.push("values and probs must be non-empty and equal length");
  if (d.values.some((x) => !Number.isFinite(x))) err.push("values must be finite");
  if (d.probs.some((p) => !(p >= 0))) err.push("probs must be >= 0");
  if (Math.abs(d.probs.reduce((s, p) => s + p, 0) - 1) > 1e-12) err.push("probs must sum to 1");
  return err;
}

export function validateContract(c: Contract): string[] {
  const err: string[] = [];
  if (!(c.deposit >= 0)) err.push("deposit must be >= 0 (Infinity = binding)");
  if (!Number.isFinite(c.commitCost)) err.push("commitCost must be finite");
  if (!(c.spotPremium >= 0 && Number.isFinite(c.spotPremium))) err.push("spotPremium must be >= 0");
  if (!(c.chi >= 0 && c.chi <= 1)) err.push("chi must be in [0, 1]");
  return err;
}

/** (u, D, q, pi) implied by a distribution and a contract. */
export function contractPrimitives(dist: ValueDistribution, c: Contract): Primitives {
  if (dist.kind === "normal") return normalPrimitives(dist.mean, dist.sd, c.deposit, c.commitCost, c.spotPremium);
  let u = 0, D = 0, q = 0, pi = 0;
  dist.values.forEach((x, i) => {
    const p = dist.probs[i]!;
    u += p * Math.max(x, -c.deposit);
    D += p * Math.max(x - c.spotPremium, 0);
    if (x > c.spotPremium) q += p;
    if (x < -c.deposit) pi += p;
  });
  return { u: u - c.commitCost, D, q, pi };
}

/** One draw of X. */
export function drawValue(dist: ValueDistribution, rng: Rng): number {
  if (dist.kind === "normal") {
    const u1 = 1 - rng.next(), u2 = rng.next();
    return dist.mean + dist.sd * Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  }
  let r = rng.next(), i = 0;
  for (; i < dist.probs.length - 1; i++) {
    r -= dist.probs[i]!;
    if (r < 0) break;
  }
  return dist.values[i]!;
}
