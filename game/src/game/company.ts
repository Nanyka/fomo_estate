/**
 * FE-008 / FE-009: the developer's company. Integer-euro ledger, developments on plots, repeated launches.
 *
 * Accounting conventions (M1):
 *   - Developing a plot pays land and construction for all its units up front (cash out, capitalised as inventory).
 *   - Applications and allocations are not revenue. Revenue is recognised when a sale completes: at settlement for
 *     launch allocations (binding contract) and for spot-market purchases.
 *   - Cost of sales = unit cost of each unit sold. Realised profit = revenue - cost of sales.
 *   - Unsold units keep their cost as inventory until sold; re-releasing them costs nothing.
 *   - Invariants (checked by reconcile()):  cash = opening + sum(cash movements)
 *                                           cash + inventory at cost = opening + realised profit
 */
import { runLaunch, type LaunchResult } from "./launch.js";
import {
  eurToModel, fundamentalValue, LOCATION_OF, unitCostEur, type LocationId, type QualityId, type Scenario,
} from "./scenario.js";

export interface Development {
  id: number;
  plot: { x: number; y: number };
  location: LocationId;
  quality: QualityId;
  units: number;
  unitLandEur: number;
  unitBuildEur: number;
  /** Fundamental value V, euros. */
  valueEur: number;
  /** Units offered in at least one launch so far. */
  everReleased: number;
  sold: number;
}

export type EntryKind = "opening" | "land" | "construction" | "sale_launch" | "sale_spot";

export interface LedgerEntry {
  seq: number;
  kind: EntryKind;
  devId: number | null;
  launchNo: number | null;
  units: number;
  /** Signed cash movement, euros. */
  cashEur: number;
  /** Cost of the units sold (sales only), euros. */
  costOfSalesEur: number;
}

export interface LaunchDecision {
  devId: number;
  /** Units to release now, 1 <= K <= unsold units, K < N. */
  release: number;
  priceEur: number;
  /** Live application counter on (omega = 1) or hidden (omega = 0). */
  visible: boolean;
}

export interface LaunchRecord {
  launchNo: number;
  decision: LaunchDecision;
  seed: number;
  result: LaunchResult;
  revenueEur: number;
  costOfSalesEur: number;
}

export class CompanyError extends Error {}

export class Company {
  readonly scenario: Scenario;
  cashEur: number;
  readonly developments: Development[] = [];
  readonly ledger: LedgerEntry[] = [];
  readonly launches: LaunchRecord[] = [];

  constructor(scenario: Scenario) {
    if (scenario.family !== "gameplay_baseline" || !scenario.market) throw new CompanyError("Company needs a gameplay_baseline scenario");
    this.scenario = scenario;
    this.cashEur = scenario.market.openingCashEur;
    this.post({ kind: "opening", devId: null, launchNo: null, units: 0, cashEur: scenario.market.openingCashEur, costOfSalesEur: 0 });
  }

  private get market() { return this.scenario.market!; }

  private post(e: Omit<LedgerEntry, "seq">) {
    this.ledger.push({ seq: this.ledger.length, ...e });
  }

  /** Location of a map cell, or null when it is not buildable. */
  plotLocation(x: number, y: number): LocationId | null {
    return LOCATION_OF[this.market.map[y]?.[x] ?? ""] ?? null;
  }

  developmentAt(x: number, y: number): Development | undefined {
    return this.developments.find((d) => d.plot.x === x && d.plot.y === y);
  }

  /** Cost of developing a plot, shown to the player before committing. */
  quoteDevelopment(x: number, y: number, quality: QualityId) {
    const location = this.plotLocation(x, y);
    if (!location) throw new CompanyError("That cell is not a buildable plot.");
    const units = this.market.unitsPerDevelopment;
    const c = unitCostEur(this.market, location, quality);
    const landEur = c.land * units, buildEur = c.build * units;
    const valueEur = Math.round(fundamentalValue(this.market, location, quality) * this.market.modelUnitEur);
    return { location, quality, units, unitLandEur: c.land, unitBuildEur: c.build, landEur, buildEur, totalEur: landEur + buildEur, valueEur };
  }

  develop(x: number, y: number, quality: QualityId): Development {
    if (this.developmentAt(x, y)) throw new CompanyError("That plot is already developed.");
    const q = this.quoteDevelopment(x, y, quality);
    if (q.totalEur > this.cashEur) {
      throw new CompanyError(`Not enough cash: this development costs €${q.totalEur.toLocaleString("en")} and you have €${this.cashEur.toLocaleString("en")}.`);
    }
    const dev: Development = {
      id: this.developments.length, plot: { x, y }, location: q.location, quality, units: q.units,
      unitLandEur: q.unitLandEur, unitBuildEur: q.unitBuildEur, valueEur: q.valueEur, everReleased: 0, sold: 0,
    };
    this.developments.push(dev);
    this.cashEur -= q.totalEur;
    this.post({ kind: "land", devId: dev.id, launchNo: null, units: q.units, cashEur: -q.landEur, costOfSalesEur: 0 });
    this.post({ kind: "construction", devId: dev.id, launchNo: null, units: q.units, cashEur: -q.buildEur, costOfSalesEur: 0 });
    return dev;
  }

  unsold(dev: Development): number { return dev.units - dev.sold; }
  unreleased(dev: Development): number { return dev.units - dev.everReleased; }
  releasedUnsold(dev: Development): number { return dev.everReleased - dev.sold; }
  unitCost(dev: Development): number { return dev.unitLandEur + dev.unitBuildEur; }

  /** Reasons a launch decision is invalid (empty when valid). */
  checkLaunch(d: LaunchDecision): string[] {
    const dev = this.developments[d.devId];
    if (!dev) return ["Choose a development first."];
    const err: string[] = [];
    const max = Math.min(this.unsold(dev), this.scenario.N - 1);
    if (this.unsold(dev) === 0) err.push("Every unit in this development is sold.");
    else if (!(Number.isInteger(d.release) && d.release >= 1 && d.release <= max)) err.push(`Release between 1 and ${max} units.`);
    if (!(Number.isInteger(d.priceEur) && d.priceEur > 0)) err.push("Set a positive price.");
    else if (d.priceEur % this.market.priceStepEur !== 0) err.push(`Prices move in steps of €${this.market.priceStepEur.toLocaleString("en")}.`);
    return err;
  }

  /** The launch configuration a decision implies (exposed for the research view and for replays). */
  launchConfig(d: LaunchDecision, seed: number) {
    const dev = this.developments[d.devId]!;
    const s = this.scenario, m = this.market;
    return {
      behaviour: { ...s.behaviour, omega: d.visible ? 1 : 0 },
      distribution: { kind: "normal" as const, mean: eurToModel(dev.valueEur - d.priceEur, m), sd: m.sigma },
      contract: s.contract,
      N: s.N, K: d.release, T: s.T, n0: s.n0, seed,
    };
  }

  launch(d: LaunchDecision, seed?: number): LaunchRecord {
    const err = this.checkLaunch(d);
    if (err.length) throw new CompanyError(err.join(" "));
    const dev = this.developments[d.devId]!;
    const launchNo = this.launches.length + 1;
    const s = seed ?? (this.scenario.seed * 1000 + launchNo);
    const result = runLaunch(this.launchConfig(d, s));
    const spotPriceEur = d.priceEur + Math.round(this.scenario.contract.spotPremium * this.market.modelUnitEur);
    const unitCost = this.unitCost(dev);

    const nLaunch = result.counts.completed, nSpot = result.counts.spotSales;
    const revenueEur = nLaunch * d.priceEur + nSpot * spotPriceEur;
    const costOfSalesEur = (nLaunch + nSpot) * unitCost;
    if (nLaunch > 0) this.post({ kind: "sale_launch", devId: dev.id, launchNo, units: nLaunch, cashEur: nLaunch * d.priceEur, costOfSalesEur: nLaunch * unitCost });
    if (nSpot > 0) this.post({ kind: "sale_spot", devId: dev.id, launchNo, units: nSpot, cashEur: nSpot * spotPriceEur, costOfSalesEur: nSpot * unitCost });
    this.cashEur += revenueEur;
    dev.everReleased = Math.max(dev.everReleased, dev.sold + d.release);
    dev.sold += nLaunch + nSpot;

    const rec: LaunchRecord = { launchNo, decision: { ...d }, seed: s, result, revenueEur, costOfSalesEur };
    this.launches.push(rec);
    return rec;
  }

  totals() {
    let revenue = 0, cos = 0, land = 0, build = 0;
    for (const e of this.ledger) {
      if (e.kind === "sale_launch" || e.kind === "sale_spot") { revenue += e.cashEur; cos += e.costOfSalesEur; }
      if (e.kind === "land") land -= e.cashEur;
      if (e.kind === "construction") build -= e.cashEur;
    }
    const inventoryCost = this.developments.reduce((s, d) => s + this.unsold(d) * this.unitCost(d), 0);
    const units = this.developments.reduce((s, d) => s + d.units, 0);
    const sold = this.developments.reduce((s, d) => s + d.sold, 0);
    const released = this.developments.reduce((s, d) => s + d.everReleased, 0);
    return {
      cashEur: this.cashEur, landEur: land, constructionEur: build, revenueEur: revenue, costOfSalesEur: cos,
      realisedProfitEur: revenue - cos, inventoryCostEur: inventoryCost,
      units, sold, unreleased: units - released, releasedUnsold: released - sold,
    };
  }

  /** Throws if the books do not balance. */
  reconcile(): void {
    const opening = this.market.openingCashEur;
    const flow = this.ledger.reduce((s, e) => s + e.cashEur, 0);
    if (flow !== this.cashEur) throw new CompanyError(`cash ${this.cashEur} != ledger ${flow}`);
    const t = this.totals();
    if (t.cashEur + t.inventoryCostEur !== opening + t.realisedProfitEur) {
      throw new CompanyError(`cash + inventory ${t.cashEur + t.inventoryCostEur} != opening + profit ${opening + t.realisedProfitEur}`);
    }
    for (const d of this.developments) {
      if (!(d.sold >= 0 && d.sold <= d.everReleased && d.everReleased <= d.units)) throw new CompanyError(`inventory out of range in development ${d.id}`);
    }
  }

  /** Can the company still act? (Has unsold stock, or can afford the cheapest development on a free plot.) */
  canContinue(): boolean {
    if (this.developments.some((d) => this.unsold(d) > 0)) return true;
    const m = this.market;
    for (let y = 0; y < m.map.length; y++) {
      for (let x = 0; x < m.map[y]!.length; x++) {
        if (this.plotLocation(x, y) && !this.developmentAt(x, y) && this.quoteDevelopment(x, y, "basic").totalEur <= this.cashEur) return true;
      }
    }
    return false;
  }
}
