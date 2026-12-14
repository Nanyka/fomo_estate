/**
 * Exact finite-population buyer dynamics (model: asynchronous revision; reference: meanfield.birth_death).
 *
 * N buyers. Each buyer gets revision opportunities at Poisson rate 1. At a revision she applies with
 * probability F(share of the OTHER buyers who currently apply) = sigma(beta * Delta((n - [she applies]) / (N - 1))).
 * The number of applicants n is then a birth-death chain with rates
 *
 *   up[n]   = (N - n) F(n / (N - 1)),      down[n] = n (1 - F((n - 1) / (N - 1))).
 *
 * src/sim/revision.ts simulates exactly this process agent by agent; these closed forms let tests check it.
 */
import { applyProb, type ModelParams } from "./model.js";

const clip01 = (x: number) => Math.min(1, Math.max(0, x));

export function birthDeath(p: ModelParams, N: number): { up: Float64Array; down: Float64Array } {
  if (!(Number.isInteger(N) && N >= 2)) throw new RangeError("N must be an integer >= 2");
  const up = new Float64Array(N + 1), down = new Float64Array(N + 1);
  for (let n = 0; n <= N; n++) {
    up[n] = (N - n) * applyProb(clip01(n / (N - 1)), p);
    down[n] = n * (1 - applyProb(clip01((n - 1) / (N - 1)), p));
  }
  return { up, down };
}

/** log of the stationary distribution of the chain (normalised). */
export function logStationary(p: ModelParams, N: number): Float64Array {
  const { up, down } = birthDeath(p, N);
  const lp = new Float64Array(N + 1);
  for (let n = 1; n <= N; n++) lp[n] = lp[n - 1]! + Math.log(up[n - 1]!) - Math.log(down[n]!);
  let mx = -Infinity;
  for (const v of lp) mx = Math.max(mx, v);
  let s = 0;
  for (const v of lp) s += Math.exp(v - mx);
  const lz = mx + Math.log(s);
  for (let n = 0; n <= N; n++) lp[n] = lp[n]! - lz;
  return lp;
}

/**
 * Exact distribution of the number of applicants at time T, starting from n0 (uniformisation):
 *   p(T) = sum_j Poisson(j; Lambda T) * P^j p0,   P = I + G / Lambda,   Lambda = max_n (up_n + down_n).
 * Truncated where the remaining Poisson mass is below ~1e-15.
 */
export function transientDistribution(p: ModelParams, N: number, n0: number, T: number): Float64Array {
  if (!(Number.isInteger(n0) && n0 >= 0 && n0 <= N)) throw new RangeError("n0 must be an integer in [0, N]");
  if (!(T >= 0 && Number.isFinite(T))) throw new RangeError("T must be finite and >= 0");
  const { up, down } = birthDeath(p, N);
  let lam = 0;
  for (let n = 0; n <= N; n++) lam = Math.max(lam, up[n]! + down[n]!);
  let v = new Float64Array(N + 1);
  v[n0] = 1;
  const out = new Float64Array(N + 1);
  if (T === 0 || lam === 0) return v;
  const lt = lam * T;
  const jmax = Math.ceil(lt + 40 * Math.sqrt(lt) + 100);
  let logw = -lt;
  for (let j = 0; j <= jmax; j++) {
    if (j > 0) {
      logw += Math.log(lt) - Math.log(j);
      const nv = new Float64Array(N + 1);
      for (let n = 0; n <= N; n++) {
        const stay = 1 - (up[n]! + down[n]!) / lam;
        nv[n]! += stay * v[n]!;
        if (n < N) nv[n + 1]! += (up[n]! / lam) * v[n]!;
        if (n > 0) nv[n - 1]! += (down[n]! / lam) * v[n]!;
      }
      v = nv;
    }
    const w = Math.exp(logw);
    if (w > 0) for (let n = 0; n <= N; n++) out[n]! += w * v[n]!;
  }
  return out;
}
