/** FE-007 (finite launch) and FE-012A (scenario files reproduce the research benchmarks). */
import { describe, expect, it } from "vitest";
import { equilibria } from "../src/kernel/index.js";
import { launchParams, runLaunch, validateLaunch, type LaunchConfig } from "../src/game/launch.js";
import { contractPrimitives } from "../src/game/valuation.js";
import { researchLaunchConfig } from "../src/game/scenario.js";
import { loadScenario } from "./helpers.js";

const hidden = loadScenario("research_reference_hidden");
const visible = loadScenario("research_reference_visible");

describe("research_reference scenarios reproduce the manuscript", () => {
  it("derived parameters are exactly the worked example (u = -0.3, D = 1, q = 0.5, k = 0.6)", () => {
    const p = launchParams(researchLaunchConfig(hidden));
    expect(p.u).toBeCloseTo(-0.3, 14);
    expect(p.D).toBeCloseTo(1, 14);
    expect(p.q).toBe(0.5);
    expect(p.k).toBe(0.6);
    expect(p.a).toBe(0);
    expect(launchParams(researchLaunchConfig(visible)).a).toBe(1.5);
  });

  it("hidden: one equilibrium at 0.0691; visible: 0.088 / 0.4806 / 0.912", () => {
    const eh = equilibria(launchParams(researchLaunchConfig(hidden)));
    expect(eh.map((e) => +e.m.toFixed(4))).toEqual([0.0691]);
    const ev = equilibria(launchParams(researchLaunchConfig(visible)));
    expect(ev.map((e) => +e.m.toFixed(4))).toEqual([0.0882, 0.4806, 0.9123]);
    expect(ev.map((e) => e.stable)).toEqual([true, false, true]);
  });

  it("hidden launch: mean applicant share over 300 launches is close to 6.9%", () => {
    let s = 0;
    for (let i = 0; i < 300; i++) s += runLaunch(researchLaunchConfig(hidden, { seed: i + 1, T: 20 })).counts.applicants;
    expect(Math.abs(s / 300 / 100 - 0.0691)).toBeLessThan(0.01);
  });
});

describe("finite launch invariants (FE-007)", () => {
  const base = researchLaunchConfig(visible, { n0: 100 }) as LaunchConfig;

  it("100 buyers, 20 released units: never more than 20 allocated even when everyone applies", () => {
    for (let seed = 1; seed <= 50; seed++) {
      const r = runLaunch({ ...base, K: 20, n0: 100, T: 0, seed });
      expect(r.counts.applicants).toBe(100);
      expect(r.counts.allocated).toBe(20);
      expect(r.counts.unsuccessful).toBe(80);
    }
  });

  it("counts partition the buyers and the units, for many random launches", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const r = runLaunch({ ...base, K: 1 + (seed % 60), n0: seed % 101, T: (seed % 7) / 2, seed });
      const c = r.counts;
      expect(c.applicants + c.nonApplicants).toBe(c.N);
      expect(c.allocated).toBe(Math.min(c.applicants, c.K));
      expect(c.allocated + c.unsuccessful).toBe(c.applicants);
      expect(c.completed + c.cancelled).toBe(c.allocated);
      expect(c.completed + c.spotSales + c.unsold).toBe(c.K);
      expect(c.spotSales).toBeLessThanOrEqual(c.spotSupply);
      expect(c.unsold).toBeGreaterThanOrEqual(0);
      // identities are preserved: allocated are applicants, unsuccessful are applicants, spot buyers had no allocation
      const app = new Set(r.applicants);
      expect(r.allocated.every((i) => app.has(i))).toBe(true);
      expect(r.unsuccessful.every((i) => app.has(i))).toBe(true);
      const alloc = new Set(r.allocated);
      expect(r.spotBuyers.every((i) => !alloc.has(i))).toBe(true);
      expect(r.outcome.filter((o) => o === "allocated_completed").length).toBe(c.completed);
      expect(r.outcome.filter((o) => o.endsWith("spot_purchase")).length).toBe(c.spotSales);
    }
  });

  it("binding contract: every allocation completes (completed = allocated = min(applicants, K))", () => {
    for (let seed = 1; seed <= 50; seed++) {
      const c = runLaunch({ ...base, K: 30, n0: seed, seed }).counts;
      expect(c.cancelled).toBe(0);
      expect(c.completed).toBe(c.allocated);
    }
  });

  it("cancellable contract: holders with X < -d cancel; chi governs re-offers", () => {
    const cfg: LaunchConfig = { ...base, contract: { deposit: 1, commitCost: 0, spotPremium: 0, chi: 1 }, K: 60, n0: 100, T: 0, seed: 5 };
    const r = runLaunch(cfg);
    for (const i of r.cancelled) expect(r.values[i]!).toBeLessThan(-1);
    for (const i of r.completed) expect(r.values[i]!).toBeGreaterThanOrEqual(-1);
    expect(r.counts.reoffered).toBe(r.counts.cancelled);
    // derived pi matches the distribution: X = -2.6 w.p. 0.5 < -1
    expect(contractPrimitives(cfg.distribution, cfg.contract).pi).toBe(0.5);
  });

  it("the decision parameters are derived from the same distribution and contract used to settle", () => {
    const r = runLaunch({ ...base, seed: 9 });
    const prim = contractPrimitives(base.distribution, base.contract);
    expect(r.params.u).toBe(prim.u);
    expect(r.params.D).toBe(prim.D);
    expect(r.params.q).toBe(prim.q);
  });

  it("same configuration and seed reproduce the launch exactly; another seed differs", () => {
    expect(runLaunch({ ...base, n0: 40, seed: 77 })).toEqual(runLaunch({ ...base, n0: 40, seed: 77 }));
    expect(runLaunch({ ...base, n0: 40, seed: 78 }).values).not.toEqual(runLaunch({ ...base, n0: 40, seed: 77 }).values);
  });

  it("invalid launches are rejected with reasons", () => {
    expect(validateLaunch({ ...base, K: 100 })).not.toEqual([]);
    expect(validateLaunch({ ...base, K: 0 })).not.toEqual([]);
    expect(validateLaunch({ ...base, behaviour: { ...base.behaviour, omega: 2 } })).not.toEqual([]);
    expect(() => runLaunch({ ...base, n0: 101 })).toThrow();
  });
});
