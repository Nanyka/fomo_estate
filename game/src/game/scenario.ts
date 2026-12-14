/**
 * FE-012A: scenario configuration. Two families:
 *   research_reference  exact reproduction of manuscript examples (model units, direct distribution)
 *   gameplay_baseline   provisional prices, costs and controls (euros, location/quality -> value)
 * Every test and playtest loads its numbers from game/scenarios/*.json.
 */
import type { Behaviour } from "./launch.js";
import type { Contract, ValueDistribution } from "./valuation.js";

export type LocationId = "peripheral" | "central" | "waterfront";
export type QualityId = "basic" | "standard" | "premium";

export interface ResearchLaunchSpec {
  distribution: ValueDistribution;
  K: number;
}

/** Map legend: P peripheral, C central, W waterfront (buildable); ~ water, . road/open (not buildable); S sales office. */
export interface MarketSpec {
  /** Euros per model unit. */
  modelUnitEur: number;
  /** Baseline fundamental value V0, model units. */
  V0: number;
  locations: Record<LocationId, { valuePremium: number; landCostPerUnit: number }>;
  qualities: Record<QualityId, { valuePremium: number; buildCostPerUnit: number }>;
  /** Buyers' value uncertainty sigma, model units. */
  sigma: number;
  unitsPerDevelopment: number;
  openingCashEur: number;
  /** Price grid step for the player's price control, euros. */
  priceStepEur: number;
  map: string[];
}

export interface Scenario {
  id: string;
  family: "research_reference" | "gameplay_baseline";
  description: string;
  N: number;
  T: number;
  n0: number;
  seed: number;
  behaviour: Behaviour;
  contract: Contract;
  /** research_reference only. */
  research?: ResearchLaunchSpec;
  /** gameplay_baseline only. */
  market?: MarketSpec;
}

/** JSON cannot hold Infinity: a deposit of null means a binding contract. */
type JsonContract = Omit<Contract, "deposit"> & { deposit: number | null };
type JsonScenario = Omit<Scenario, "contract"> & { contract: JsonContract };

export function parseScenario(json: unknown): Scenario {
  const s = json as JsonScenario;
  const sc: Scenario = { ...s, contract: { ...s.contract, deposit: s.contract.deposit === null ? Infinity : s.contract.deposit } };
  const err = validateScenario(sc);
  if (err.length) throw new RangeError(`scenario ${s.id ?? "?"}: ${err.join("; ")}`);
  return sc;
}

export function validateScenario(s: Scenario): string[] {
  const err: string[] = [];
  if (!s.id) err.push("id is required");
  if (s.family === "research_reference" && !s.research) err.push("research_reference needs a research block");
  if (s.family === "gameplay_baseline") {
    const m = s.market;
    if (!m) err.push("gameplay_baseline needs a market block");
    else {
      if (!(m.modelUnitEur > 0 && Number.isInteger(m.modelUnitEur))) err.push("modelUnitEur must be a positive integer");
      if (!(m.sigma > 0)) err.push("sigma must be > 0");
      if (!(Number.isInteger(m.unitsPerDevelopment) && m.unitsPerDevelopment >= 1)) err.push("unitsPerDevelopment must be a positive integer");
      if (!(Number.isInteger(m.openingCashEur) && m.openingCashEur >= 0)) err.push("openingCashEur must be a non-negative integer");
      if (!(Number.isInteger(m.priceStepEur) && m.priceStepEur > 0)) err.push("priceStepEur must be a positive integer");
      const width = m.map[0]?.length ?? 0;
      if (!m.map.length || m.map.some((r) => r.length !== width)) err.push("map rows must be non-empty and equal length");
      if (!m.map.some((r) => /[PCW]/.test(r))) err.push("map needs at least one buildable plot");
    }
  }
  if (!(Number.isInteger(s.N) && s.N >= 2)) err.push("N must be an integer >= 2");
  if (!(s.T >= 0)) err.push("T must be >= 0");
  if (!(Number.isInteger(s.n0) && s.n0 >= 0 && s.n0 <= s.N)) err.push("n0 must be in [0, N]");
  return err;
}

/** Euros <-> model units. Money is held as integer euros; the kernel sees model units only. */
export function eurToModel(eur: number, m: MarketSpec): number {
  return eur / m.modelUnitEur;
}

/** Rounding policy: half away from zero, to whole euros. */
export function modelToEur(model: number, m: MarketSpec): number {
  const v = model * m.modelUnitEur;
  return Math.sign(v) * Math.round(Math.abs(v));
}

export function fundamentalValue(m: MarketSpec, loc: LocationId, q: QualityId): number {
  return m.V0 + m.locations[loc].valuePremium + m.qualities[q].valuePremium;
}

export function unitCostEur(m: MarketSpec, loc: LocationId, q: QualityId): { land: number; build: number } {
  return { land: modelToEur(m.locations[loc].landCostPerUnit, m), build: modelToEur(m.qualities[q].buildCostPerUnit, m) };
}

export const LOCATION_OF: Record<string, LocationId> = { P: "peripheral", C: "central", W: "waterfront" };

/** Launch configuration of a research_reference scenario (optionally overriding n0, T or seed). */
export function researchLaunchConfig(s: Scenario, o: { n0?: number; T?: number; seed?: number } = {}) {
  if (s.family !== "research_reference" || !s.research) throw new RangeError("not a research_reference scenario");
  return {
    behaviour: s.behaviour, distribution: s.research.distribution, contract: s.contract,
    N: s.N, K: s.research.K, T: o.T ?? s.T, n0: o.n0 ?? s.n0, seed: o.seed ?? s.seed,
  };
}
