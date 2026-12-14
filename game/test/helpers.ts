import { readFileSync } from "node:fs";
import { parseScenario, type Scenario } from "../src/game/scenario.js";

export function loadScenario(id: string): Scenario {
  return parseScenario(JSON.parse(readFileSync(new URL(`../scenarios/${id}.json`, import.meta.url), "utf8")));
}
