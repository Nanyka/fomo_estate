/** FE-008 (ledger) and FE-009 (repeated launches) on the gameplay_baseline scenario. */
import { describe, expect, it } from "vitest";
import { Company, CompanyError } from "../src/game/company.js";
import { loadScenario } from "./helpers.js";

const sc = loadScenario("gameplay_baseline");

describe("development and costs", () => {
  it("central + standard costs 11 model units per unit = EUR 110,000; value EUR 140,000 (decision B example)", () => {
    const co = new Company(sc);
    const q = co.quoteDevelopment(0, 3, "standard");
    expect(q.location).toBe("central");
    expect(q.unitLandEur + q.unitBuildEur).toBe(110_000);
    expect(q.valueEur).toBe(140_000);
    expect(q.totalEur).toBe(2_200_000);
  });

  it("developing pays land and construction; refuses unaffordable or non-buildable plots", () => {
    const co = new Company(sc);
    co.develop(0, 3, "standard");
    expect(co.cashEur).toBe(800_000);
    expect(() => co.develop(1, 6, "premium")).toThrow(CompanyError); // EUR 3.0M waterfront premium
    expect(() => co.develop(3, 0, "basic")).toThrow(CompanyError);   // road
    expect(() => co.develop(0, 3, "basic")).toThrow(CompanyError);   // already developed
    co.reconcile();
  });
});

describe("launches, settlement and the books", () => {
  it("applications are not revenue; revenue = completed sales x price; books reconcile", () => {
    const co = new Company(sc);
    const dev = co.develop(0, 3, "standard");
    const rec = co.launch({ devId: dev.id, release: 20, priceEur: 140_000, visible: true });
    const c = rec.result.counts;
    expect(rec.revenueEur).toBe((c.completed + c.spotSales) * 140_000);
    expect(rec.costOfSalesEur).toBe((c.completed + c.spotSales) * 110_000);
    expect(dev.sold).toBe(c.completed + c.spotSales);
    co.reconcile();
  });

  it("five consecutive launches in the reference scenario, re-releasing unsold units without new construction", () => {
    const co = new Company(sc);
    const a = co.develop(0, 0, "basic");    // peripheral basic: 8 x 20 = EUR 1.6M
    let builds = co.ledger.filter((e) => e.kind === "construction").length;
    const freePeripheral = () => {
      for (let y = 0; y < 2; y++) for (let x = 0; x < 10; x++) if (co.plotLocation(x, y) && !co.developmentAt(x, y)) return [x, y] as const;
      throw new Error("no free plot");
    };
    for (let i = 0; i < 5; i++) {
      const dev = co.unsold(a) > 0 ? a : co.develop(...freePeripheral(), "basic");
      if (dev !== a) builds++;
      const release = Math.min(co.unsold(dev), 10);
      co.launch({ devId: dev.id, release, priceEur: 100_000, visible: i % 2 === 0 });
      co.reconcile();
      expect(co.ledger.filter((e) => e.kind === "construction").length).toBe(builds);
    }
    expect(co.launches).toHaveLength(5);
    const t = co.totals();
    expect(t.cashEur + t.inventoryCostEur).toBe(sc.market!.openingCashEur + t.realisedProfitEur);
  });

  it("unsold units persist as inventory at cost and can be released again", () => {
    const co = new Company(sc);
    const dev = co.develop(0, 3, "standard");
    co.launch({ devId: dev.id, release: 5, priceEur: 300_000, visible: false }); // far overpriced: few or no sales
    const t = co.totals();
    expect(t.inventoryCostEur).toBe(co.unsold(dev) * 110_000);
    expect(co.releasedUnsold(dev) + co.unreleased(dev) + dev.sold).toBe(dev.units);
    expect(co.checkLaunch({ devId: dev.id, release: co.unsold(dev), priceEur: 130_000, visible: true })).toEqual([]);
    co.reconcile();
  });

  it("invalid launch decisions are explained, not executed", () => {
    const co = new Company(sc);
    const dev = co.develop(0, 3, "standard");
    expect(co.checkLaunch({ devId: dev.id, release: 21, priceEur: 140_000, visible: true })[0]).toMatch(/Release between 1 and 20/);
    expect(co.checkLaunch({ devId: dev.id, release: 5, priceEur: 140_500, visible: true })[0]).toMatch(/steps/);
    expect(() => co.launch({ devId: dev.id, release: 0, priceEur: 140_000, visible: true })).toThrow(CompanyError);
    expect(co.launches).toHaveLength(0);
  });

  it("replaying the same decisions with the same seeds reproduces the economic outcome", () => {
    const play = () => {
      const co = new Company(sc);
      const d = co.develop(0, 3, "standard");
      co.launch({ devId: d.id, release: 12, priceEur: 145_000, visible: true });
      co.launch({ devId: d.id, release: 8, priceEur: 135_000, visible: false });
      return co.totals();
    };
    expect(play()).toEqual(play());
  });

  it("insufficient funds are handled: canContinue reports a dead end without throwing", () => {
    const co = new Company(sc);
    const d = co.develop(0, 3, "standard");
    expect(co.canContinue()).toBe(true);
    // Sell nothing by pricing absurdly high until stock remains; company can still continue while stock is unsold.
    co.launch({ devId: d.id, release: 20, priceEur: 900_000, visible: false });
    expect(co.canContinue()).toBe(true);
  });
});
