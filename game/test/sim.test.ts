/**
 * FE-004: buyer dynamics are separate from the equilibrium solver, reproducible, and statistically
 * consistent with the exact finite chain of the Python reference.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { equilibria, logStationary, type ModelParams } from "../src/kernel/index.js";
import { Rng } from "../src/sim/rng.js";
import { applicantsAt, simulateRevision } from "../src/sim/revision.js";

const fx = JSON.parse(readFileSync(new URL("./fixtures/meanfield_v03.json", import.meta.url), "utf8"));
const worked: ModelParams = { u: -0.3, D: 1, k: 0.6, beta: 2, avail: "ration", q: 0.5, signal: "apps", c0: 0, chi: 0, pi: 0, a: 0 };

describe("seeded RNG", () => {
  it("is deterministic and roughly uniform", () => {
    const a = new Rng(42), b = new Rng(42), c = new Rng(43);
    const xs = Array.from({ length: 5 }, () => a.next());
    expect(Array.from({ length: 5 }, () => b.next())).toEqual(xs);
    expect(c.next()).not.toBe(xs[0]);
    const r = new Rng(7);
    let s = 0;
    const n = 200_000;
    for (let i = 0; i < n; i++) s += r.next();
    expect(Math.abs(s / n - 0.5)).toBeLessThan(0.005);
  });
});

describe("revision simulation", () => {
  it("same config and seed reproduce the same launch exactly", () => {
    const cfg = { params: { ...worked, a: 1.5 }, N: 100, n0: 30, horizon: 10, seed: 11 };
    expect(simulateRevision(cfg)).toEqual(simulateRevision(cfg));
    expect(simulateRevision({ ...cfg, seed: 12 }).events).not.toEqual(simulateRevision(cfg).events);
  });

  it("event log is consistent: counts, ordering, final state", () => {
    const res = simulateRevision({ params: { ...worked, a: 1.5 }, N: 100, n0: 20, horizon: 20, seed: 3 });
    let n = 20, t = 0;
    for (const e of res.events) {
      expect(e.t).toBeGreaterThanOrEqual(t);
      n += e.applies ? 1 : -1;
      expect(e.n).toBe(n);
      t = e.t;
    }
    expect(res.applying.filter(Boolean).length).toBe(n);
    expect(applicantsAt(res, 1e9)).toBe(n);
    const total = res.occupation.reduce((s, x) => s + x, 0);
    expect(total).toBeCloseTo(20, 9);
    expect(res.modelVersion).toBe("0.3");
  });

  type Chain = { name: string; params: ModelParams; N: number; equilibria: { m: number; stable: boolean }[] };
  const chains = fx.chains as Chain[];

  /** Total variation between the simulated occupation on n in [lo, hi] and the exact law restricted to it. */
  function tvOnBasin(ch: Chain, n0: number, lo: number, hi: number, horizon: number, seed: number): number {
    const exact = Array.from(logStationary(ch.params, ch.N), Math.exp);
    const res = simulateRevision({ params: ch.params, N: ch.N, n0, horizon, seed });
    let zE = 0, zS = 0;
    for (let n = lo; n <= hi; n++) { zE += exact[n]!; zS += res.occupation[n]!; }
    const outside = res.occupation.reduce((s, x) => s + x, 0) - zS;
    expect(outside / horizon).toBeLessThan(0.01); // the run stayed in its basin
    let tv = 0;
    for (let n = lo; n <= hi; n++) tv += Math.abs(res.occupation[n]! / zS - exact[n]! / zE);
    return tv / 2;
  }

  for (const ch of chains.filter((c) => c.equilibria.length === 1)) {
    it(`${ch.name}: long-run occupation matches the exact stationary law (TV < 0.03)`, () => {
      expect(tvOnBasin(ch, 0, 0, ch.N, 5000, 99)).toBeLessThan(0.03);
    });
  }

  // With several stable equilibria and N = 100 the chain is metastable: escape from a basin takes far longer than
  // any launch, so the right benchmark is the exact law restricted to the basin the run starts in.
  for (const ch of chains.filter((c) => c.equilibria.length === 3)) {
    it(`${ch.name}: metastable; occupation in each basin matches the exact law restricted to that basin (TV < 0.03)`, () => {
      const cut = Math.round(ch.equilibria[1]!.m * (ch.N - 1));
      expect(tvOnBasin(ch, 0, 0, cut, 5000, 7)).toBeLessThan(0.03);
      expect(tvOnBasin(ch, ch.N, cut + 1, ch.N, 5000, 8)).toBeLessThan(0.03);
    });
  }

  it("bistable launch: the starting point decides the outcome; nothing forces the rush", () => {
    const p = { ...worked, a: 1.5 };
    const [calm, , rush] = equilibria(p).map((e) => e.m);
    const N = 400, horizon = 30, runs = 20;
    let fromLow = 0, fromHigh = 0;
    for (let s = 0; s < runs; s++) {
      fromLow += simulateRevision({ params: p, N, n0: 0, horizon, seed: 1000 + s }).applying.filter(Boolean).length / N;
      fromHigh += simulateRevision({ params: p, N, n0: N, horizon, seed: 2000 + s }).applying.filter(Boolean).length / N;
    }
    expect(Math.abs(fromLow / runs - calm!)).toBeLessThan(0.03);
    expect(Math.abs(fromHigh / runs - rush!)).toBeLessThan(0.03);
  });

  it("rejects invalid configurations", () => {
    expect(() => simulateRevision({ params: worked, N: 1, n0: 0, horizon: 1, seed: 1 })).toThrow();
    expect(() => simulateRevision({ params: worked, N: 10, n0: 11, horizon: 1, seed: 1 })).toThrow();
    expect(() => simulateRevision({ params: { ...worked, k: 2 }, N: 10, n0: 0, horizon: 1, seed: 1 })).toThrow();
  });
});
