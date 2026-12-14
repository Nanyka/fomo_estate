/** Architecture rules: the economic layers never touch the browser, and no Zeus/eZeus material enters the game. */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = new URL("..", import.meta.url).pathname;
function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}

describe("architecture", () => {
  it("kernel, sim and game logic have no browser, DOM or UI dependency", () => {
    for (const dir of ["src/kernel", "src/sim", "src/game"]) {
      for (const f of files(join(root, dir))) {
        const src = readFileSync(f, "utf8");
        expect(src, f).not.toMatch(/(?<![.\w])(window|document)\s*\.|\b(HTMLElement|HTMLCanvasElement|requestAnimationFrame|localStorage|navigator)\b/);
        expect(src, f).not.toMatch(/from ["']\.\.\/ui\//);
      }
    }
  });

  it("the kernel has no randomness", () => {
    for (const f of files(join(root, "src/kernel"))) expect(readFileSync(f, "utf8"), f).not.toMatch(/Math\.random|Rng\b/);
  });

  it("no Zeus / eZeus code, names or assets in the browser project", () => {
    for (const f of [...files(join(root, "src")), ...files(join(root, "scenarios")), join(root, "index.html")]) {
      expect(readFileSync(f, "utf8"), f).not.toMatch(/zeus|poseidon|olympus/i);
    }
  });

  it("the replay view only reads economic state (animation speed cannot change outcomes)", () => {
    const src = readFileSync(join(root, "src/ui/view.ts"), "utf8");
    expect(src).not.toMatch(/\.(develop|launch|reconcile)\s*\(/);
    expect(src).not.toMatch(/from ["']\.\.\/(game\/launch|sim\/revision)/);
    // the UI resolves a launch exactly once, before the replay starts
    const main = readFileSync(join(root, "src/ui/main.ts"), "utf8");
    expect(main.match(/co\.launch\(/g)?.length).toBe(1);
  });
});
