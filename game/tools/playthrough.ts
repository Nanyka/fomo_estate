/**
 * Replays a playthrough headlessly from its decisions and prints the ledger. Because launches are seeded
 * (scenario.seed * 1000 + launchNo), this reproduces what the browser showed for the same decisions.
 * Run: npx tsx tools/playthrough.ts
 */
import { readFileSync } from "node:fs";
import { Company } from "../src/game/company.js";
import { parseScenario } from "../src/game/scenario.js";

const sc = parseScenario(JSON.parse(readFileSync(new URL("../scenarios/gameplay_baseline.json", import.meta.url), "utf8")));
const co = new Company(sc);
const dev = co.develop(1, 3, "standard");
const prices = [150_000, 145_000, 140_000, 135_000, 130_000];
const eur = (v: number) => `€${v.toLocaleString("en")}`;
console.log(`Develop: central standard at plot 2,4, ${dev.units} homes, cost ${eur(co.unitCost(dev) * dev.units)}`);
console.log("launch | released | price | applications | lottery losers | withdrawals | launch sales | later sales | revenue | profit | cash after");
for (const [i, p] of prices.entries()) {
  const r = co.launch({ devId: dev.id, release: Math.min(4, co.unsold(dev)), priceEur: p, visible: true });
  co.reconcile();
  const c = r.result.counts, wd = r.result.window.events.filter((e) => !e.applies).length;
  console.log(`#${i + 1} | ${c.K} | ${eur(p)} | ${c.applicants} | ${c.unsuccessful} | ${wd} | ${c.completed} | ${c.spotSales} | ${eur(r.revenueEur)} | ${eur(r.revenueEur - r.costOfSalesEur)} | ${eur(co.cashEur)}`);
}
const t = co.totals();
console.log(`Totals: cash ${eur(t.cashEur)}, revenue ${eur(t.revenueEur)}, realised profit ${eur(t.realisedProfitEur)}, inventory at cost ${eur(t.inventoryCostEur)}, sold ${t.sold}/${t.units}; reconcile OK`);
console.log("\nLedger:");
for (const e of co.ledger) console.log(`${e.kind.padEnd(12)} dev ${e.devId ?? "-"} launch ${e.launchNo ?? "-"} units ${e.units} cash ${eur(e.cashEur)} costOfSales ${eur(e.costOfSalesEur)}`);
