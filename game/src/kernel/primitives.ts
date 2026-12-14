/**
 * The four numbers that summarise a buyer's value X (model Section 3.3), for X = x + eps, eps ~ N(0, sd^2):
 *
 *   u(d) = E max{X, -d} - c      value of an allocation (deposit d, commitment cost c)
 *   D    = E (X - g)^+           option value of waiting (spot price premium g)
 *   q    = Pr(X > g)             chance of wanting a unit later
 *   pi   = Pr(X < -d)            chance of cancelling
 *
 * Mirrors abm/fomo_abm/meanfield.py (allocated_surplus, option_value, want_prob, cancel_prob, primitives).
 * d = Infinity means a binding reservation (no cancellation).
 */
import erfc from "@stdlib/math-base-special-erfc";

const SQRT2 = Math.SQRT2;
const INV_SQRT_2PI = 1 / Math.sqrt(2 * Math.PI);

/** Standard normal CDF, accurate in both tails (same definition as scipy.special.ndtr). */
export function ndtr(x: number): number {
  return 0.5 * erfc(-x / SQRT2);
}

export function normPdf(z: number): number {
  return INV_SQRT_2PI * Math.exp(-0.5 * z * z);
}

/** u_d = E[max(x + eps, -d)] - c. */
export function allocatedSurplus(x: number, sd: number, d: number, c = 0): number {
  if (!(sd > 0)) throw new RangeError("sd must be > 0");
  if (d === Infinity) return x - c;
  const z = (x + d) / sd;
  return -d + sd * normPdf(z) + (x + d) * ndtr(z) - c;
}

/** G = E[(x + eps)^+]. */
export function optionValue(x: number, sd: number): number {
  return allocatedSurplus(x, sd, 0);
}

/** q = Pr(x + eps > 0). */
export function wantProb(x: number, sd: number): number {
  return ndtr(x / sd);
}

/** pi = Pr(x + eps < -d). */
export function cancelProb(x: number, sd: number, d: number): number {
  return d === Infinity ? 0 : ndtr(-(x + d) / sd);
}

export interface Primitives { u: number; D: number; q: number; pi: number }

/** (u, D, q, pi) from one valuation distribution, with launch-price premium g >= 0 on the spot market. */
export function primitives(x: number, sd: number, d: number, c = 0, g = 0): Primitives {
  return {
    u: allocatedSurplus(x, sd, d, c),
    D: optionValue(x - g, sd),
    q: wantProb(x - g, sd),
    pi: cancelProb(x, sd, d),
  };
}
