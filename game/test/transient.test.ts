/** FE-013 foundation: exact finite-horizon law of the applicant count, docked to Python and to simulation. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { transientDistribution, logStationary, type ModelParams } from "../src/kernel/index.js";
import { simulateRevision } from "../src/sim/revision.js";

const fx = JSON.parse(readFileSync(new URL("./fixtures/meanfield_v03.json", import.meta.url), "utf8"));
const vis: ModelParams = { u: -0.3, D: 1, k: 0.6, beta: 2, avail: "ration", q: 0.5, signal: "apps", c0: 0, chi: 0, pi: 0, a: 1.5 };

describe("transientDistribution", () => {
  it("is a probability distribution", () => {
    for (const T of [0, 0.5, 5, 20]) for (const n0 of [0, 50, 100]) {
      const d = transientDistribution(vis, 100, n0, T);
      expect(Math.abs(d.reduce((s, x) => s + x, 0) - 1)).toBeLessThan(1e-12);
      expect(Math.min(...d)).toBeGreaterThanOrEqual(-1e-15);
    }
  });

  it("matches the Python reference (meanfield.close_probability) within 1e-5", () => {
    expect(fx.transient.length).toBe(36);
    for (const r of fx.transient as { params: ModelParams; N: number; T: number; n0: number; target: number; prob: number }[]) {
      const d = transientDistribution(r.params, r.N, r.n0, r.T);
      let tail = 0;
      for (let n = r.target; n <= r.N; n++) tail += d[n]!;
      expect(Math.abs(tail - r.prob)).toBeLessThan(1e-5);
    }
  });

  it("converges to the stationary law for a long horizon (monostable case)", () => {
    const hid = { ...vis, a: 0 };
    const d = transientDistribution(hid, 100, 100, 200);
    const s = Array.from(logStationary(hid, 100), Math.exp);
    let tv = 0;
    for (let n = 0; n <= 100; n++) tv += Math.abs(d[n]! - s[n]!);
    expect(tv / 2).toBeLessThan(1e-8);
  });

  it("agrees with 600 simulated launches: P(end >= 49) and mean, within sampling error", () => {
    for (const [n0, T] of [[45, 5], [55, 5], [50, 2]] as const) {
      const d = transientDistribution(vis, 100, n0, T);
      let pHi = 0, mean = 0;
      for (let n = 0; n <= 100; n++) { mean += n * d[n]!; if (n >= 49) pHi += d[n]!; }
      let hits = 0, m = 0;
      const R = 600;
      for (let s = 0; s < R; s++) {
        const n = simulateRevision({ params: vis, N: 100, n0, horizon: T, seed: 50_000 + s + 1000 * n0 }).applying.filter(Boolean).length;
        if (n >= 49) hits++;
        m += n;
      }
      const se = Math.sqrt(pHi * (1 - pHi) / R);
      expect(Math.abs(hits / R - pHi)).toBeLessThan(4 * se + 1e-3);
      expect(Math.abs(m / R - mean)).toBeLessThan(2.5);
    }
  });
});
