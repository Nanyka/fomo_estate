/**
 * Analytical equilibrium set: all m* in (0,1) with m* = F(m*), equivalently H(m*) = 0.
 *
 * This is equilibrium CONSISTENCY only. It says nothing about which equilibrium buyers reach;
 * that is the job of the buyer dynamics in src/sim/ (requirement FE-004).
 *
 * Method (same as meanfield.equilibria): scan H in log-odds z = logit(m) on a grid that is uniform in m,
 * refined around the kinks (k and the rationing boundary) and extended into both tails; bisect every sign change.
 * An equilibrium is stable under dm/dt = F(m) - m iff H crosses zero from below.
 */
import { delta, sigmoid, slackBoundary, type ModelParams } from "./model.js";

export interface Equilibrium { m: number; stable: boolean }

function Hz(z: number, p: ModelParams): number {
  return z / p.beta - delta(sigmoid(z), p);
}

function zGrid(p: ModelParams, n: number): Float64Array {
  const pts: number[] = [];
  for (let i = 1; i < n - 1; i++) pts.push(i / (n - 1));
  const kinks = [p.k];
  const mb = slackBoundary(p);
  if (mb !== null) kinks.push(mb);
  for (const x of kinks) {
    for (let j = 0; j < 201; j++) pts.push(x - 1e-3 + (2e-3 * j) / 200);
    pts.push(x);
  }
  const zs: number[] = [];
  for (const m of pts) if (m > 0 && m < 1) zs.push(Math.log(m) - Math.log1p(-m));
  const zmax = 50 + p.beta * (Math.abs(p.u) + p.D + p.c0 + Math.abs(p.a) * Math.max(1, 1 / p.k));
  for (let j = 0; j < 600; j++) {
    const t = 8 + ((zmax - 8) * j) / 599;
    zs.push(t, -t);
  }
  const g = Float64Array.from(zs).sort();
  // unique
  let w = 0;
  for (let i = 0; i < g.length; i++) if (i === 0 || g[i] !== g[w - 1]) g[w++] = g[i]!;
  return g.subarray(0, w);
}

export function equilibria(p: ModelParams, n = 40_001): Equilibrium[] {
  const g = zGrid(p, n);
  const h = new Float64Array(g.length);
  for (let i = 0; i < g.length; i++) h[i] = Hz(g[i]!, p);
  const sgn = (x: number) => (x > 0 ? 1 : x < 0 ? -1 : 0);
  const out: Equilibrium[] = [];
  for (let i = 0; i < g.length - 1; i++) {
    const s0 = sgn(h[i]!), s1 = sgn(h[i + 1]!);
    if (s0 * s1 < 0) {
      let lo = g[i]!, hi = g[i + 1]!;
      for (let it = 0; it < 80; it++) {
        const mid = 0.5 * (lo + hi);
        if (sgn(Hz(mid, p)) === s0) lo = mid; else hi = mid;
      }
      out.push({ m: sigmoid(0.5 * (lo + hi)), stable: s0 < 0 });
    }
  }
  for (let i = 0; i < g.length; i++) {
    if (h[i] === 0) {
      const st = i > 0 && i < g.length - 1 && sgn(h[i - 1]!) < 0 && sgn(h[i + 1]!) > 0;
      out.push({ m: sigmoid(g[i]!), stable: st });
    }
  }
  return out.sort((x, y) => x.m - y.m);
}

export function stableEquilibria(p: ModelParams): number[] {
  return equilibria(p).filter((e) => e.stable).map((e) => e.m);
}
