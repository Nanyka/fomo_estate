/**
 * Canvas view of the neighbourhood (FE-005, FE-010). Draw-only: it reads the company state and a launch replay,
 * and never changes economic state. Presentation speed only changes how fast the replay is walked through.
 */
import type { Company, Development, LaunchRecord } from "../game/company.js";
import { Rng } from "../sim/rng.js";

export const TILE = 62;
const PAD = 14;

const C = {
  peripheral: "#e6f0dc", central: "#efe7d6", waterfront: "#dbedf3", road: "#dadada", water: "#8fc4e0",
  grid: "#ffffff", text: "#191919", text2: "#666666", blue: "#257de0", aqua: "#00b894", orange: "#f47230",
  grey: "#a8a8a8", violet: "#6a4ce2", lit: "#f2a600", dark: "#59616c", wall: { basic: "#c9c3b8", standard: "#b4bfcc", premium: "#9fb2a6" },
  roof: { basic: "#8d857a", standard: "#6f7f93", premium: "#5c7a68" }, office: "#6a4ce2", sel: "#257de0",
};

export type BuyerState = "idle" | "applying" | "withdrew" | "allocated" | "unsuccessful" | "spot";

interface Walker { x: number; y: number; hx: number; hy: number; tx: number; ty: number; state: BuyerState; since: number }

/** Presentation stages after the window closes, as fractions of the post-window sequence (2 s + 2 s + 4 s). */
export const STAGE = { allocationEnd: 0.25, settlementEnd: 0.5 };
export const POST_WINDOW_SECONDS = 8;
/** How long a withdrawing buyer stays marked before fading back into the crowd (real seconds). */
const WITHDREW_SHOW_MS = 1600;

export interface Replay {
  rec: LaunchRecord;
  /** Simulated time already shown, 0..T, then settlement progress 0..1. */
  simT: number;
  settle: number;
  eventIdx: number;
  applicants: number;
  withdrawals: number;
  allocated: boolean;
  walkers: Walker[];
  done: boolean;
}

export class MapView {
  readonly canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private co: Company;
  hover: { x: number; y: number } | null = null;
  selected: { x: number; y: number } | null = null;
  replay: Replay | null = null;
  /** Units shown as sold per development during a replay (so windows light up as settlement plays). */
  private shownSold = new Map<number, number>();
  private office: { x: number; y: number };

  constructor(canvas: HTMLCanvasElement, co: Company) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d")!;
    this.co = co;
    const map = co.scenario.market!.map;
    const dpr = window.devicePixelRatio || 1;
    const w = map[0]!.length * TILE + 2 * PAD, h = map.length * TILE + 2 * PAD;
    canvas.width = w * dpr; canvas.height = h * dpr;
    canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
    this.ctx.scale(dpr, dpr);
    let ox = 0, oy = 0;
    map.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === "S") { ox = x; oy = y; } }));
    this.office = { x: ox, y: oy };
  }

  setCompany(co: Company) { this.co = co; this.replay = null; this.shownSold.clear(); }

  cellAt(px: number, py: number): { x: number; y: number } | null {
    const x = Math.floor((px - PAD) / TILE), y = Math.floor((py - PAD) / TILE);
    const map = this.co.scenario.market!.map;
    return y >= 0 && y < map.length && x >= 0 && x < map[0]!.length ? { x, y } : null;
  }

  /** Begin replaying a launch. Positions are cosmetic and seeded from the launch seed. */
  startReplay(rec: LaunchRecord) {
    const rng = new Rng(rec.seed ^ 0x1234567);
    const map = this.co.scenario.market!.map;
    const open: { x: number; y: number }[] = [];
    map.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === ".") open.push({ x, y }); }));
    const N = rec.result.counts.N;
    const walkers: Walker[] = Array.from({ length: N }, () => {
      const c = open[rng.int(open.length)]!;
      const hx = PAD + (c.x + 0.15 + 0.7 * rng.next()) * TILE, hy = PAD + (c.y + 0.2 + 0.6 * rng.next()) * TILE;
      return { x: hx, y: hy, hx, hy, tx: hx, ty: hy, state: "idle" as BuyerState, since: 0 };
    });
    const isApp = new Set(rec.result.window.initial);
    walkers.forEach((w, i) => { if (isApp.has(i)) this.setState(w, i, "applying"); });
    const dev = this.co.developments[rec.decision.devId]!;
    this.shownSold.set(dev.id, dev.sold - rec.result.counts.completed - rec.result.counts.spotSales);
    this.replay = { rec, simT: 0, settle: 0, eventIdx: 0, applicants: rec.result.window.initial.length, withdrawals: 0, allocated: false, walkers, done: false };
  }

  private queueSpot(i: number): { x: number; y: number } {
    const ring = Math.floor(Math.sqrt(i));
    const ang = i * 2.399963;
    const r = 10 + ring * 5.2;
    return { x: PAD + (this.office.x + 0.5) * TILE + r * Math.cos(ang), y: PAD + (this.office.y + 0.5) * TILE + r * Math.sin(ang) * 0.8 };
  }

  private setState(w: Walker, i: number, s: BuyerState) {
    w.state = s;
    w.since = performance.now();
    if (s === "applying") { const q = this.queueSpot(i); w.tx = q.x; w.ty = q.y; }
    else if (s === "idle" || s === "unsuccessful" || s === "withdrew") { w.tx = w.hx; w.ty = w.hy; }
    else {
      const dev = this.co.developments[this.replay!.rec.decision.devId]!;
      w.tx = PAD + (dev.plot.x + 0.25 + 0.5 * ((i * 0.618) % 1)) * TILE;
      w.ty = PAD + (dev.plot.y + 0.75) * TILE;
    }
  }

  /** Advance the replay by dtSim simulated time units (window) or settlement seconds. */
  advance(dtWindow: number, dtSettle: number) {
    const r = this.replay;
    if (!r || r.done) return;
    const T = r.rec.result.config.T;
    const ev = r.rec.result.window.events;
    if (r.simT < T) {
      r.simT = Math.min(T, r.simT + dtWindow);
      while (r.eventIdx < ev.length && ev[r.eventIdx]!.t <= r.simT) {
        const e = ev[r.eventIdx++]!;
        const w = r.walkers[e.buyer]!;
        if (e.applies) this.setState(w, e.buyer, "applying");
        else if (w.state === "applying") { this.setState(w, e.buyer, "withdrew"); r.withdrawals++; }
        r.applicants = e.n;
      }
      return;
    }
    // Stage 1 (allocation): the queue holds, then the lottery splits it.
    // Stage 2 (settlement): allocated buyers move in, windows light.
    // Stage 3 (spot market): later buyers walk over and buy what is left.
    const before = r.settle;
    r.settle = Math.min(1, r.settle + dtSettle);
    const res = r.rec.result, dev = this.co.developments[r.rec.decision.devId]!;
    if (!r.allocated && r.settle >= STAGE.allocationEnd * 0.5) this.allocate();
    const base = dev.sold - res.counts.completed - res.counts.spotSales;
    const frac = (a: number, b: number) => Math.min(1, Math.max(0, (r.settle - a) / (b - a)));
    const shown = base + Math.round(frac(STAGE.allocationEnd, STAGE.settlementEnd) * res.counts.completed)
      + Math.round(frac(STAGE.settlementEnd, 1) * res.counts.spotSales);
    this.shownSold.set(dev.id, shown);
    if (before < STAGE.settlementEnd && r.settle >= STAGE.settlementEnd) for (const i of res.spotBuyers) this.setState(r.walkers[i]!, i, "spot");
    if (r.settle >= 1) { r.done = true; this.shownSold.delete(dev.id); }
  }

  /** Lottery result becomes visible: winners walk to the building, the others go home. */
  private allocate() {
    const r = this.replay!, res = r.rec.result;
    r.allocated = true;
    const won = new Set(res.allocated);
    res.applicants.forEach((i) => this.setState(r.walkers[i]!, i, won.has(i) ? "allocated" : "unsuccessful"));
  }

  /** Which presentation stage the replay is in. */
  stage(): "window" | "allocation" | "settlement" | "spot" | "done" {
    const r = this.replay;
    if (!r || r.done) return "done";
    if (r.simT < r.rec.result.config.T) return "window";
    return r.settle < STAGE.allocationEnd ? "allocation" : r.settle < STAGE.settlementEnd ? "settlement" : "spot";
  }

  skip() {
    const r = this.replay;
    if (!r) return;
    this.advance(Infinity, 0);
    this.advance(0, 1);
    for (const w of r.walkers) { w.x = w.tx; w.y = w.ty; }
  }

  draw(now: number) {
    const ctx = this.ctx, map = this.co.scenario.market!.map;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    map.forEach((row, y) => [...row].forEach((ch, x) => this.drawTile(ch, x, y)));
    for (const d of this.co.developments) this.drawBuilding(d);
    this.drawOffice();
    const mark = (cell: { x: number; y: number } | null, color: string, wdt: number) => {
      if (!cell) return;
      ctx.strokeStyle = color; ctx.lineWidth = wdt;
      ctx.strokeRect(PAD + cell.x * TILE + 2, PAD + cell.y * TILE + 2, TILE - 4, TILE - 4);
    };
    mark(this.hover, "rgba(37,125,224,.45)", 2);
    mark(this.selected, C.sel, 3);
    if (this.replay) this.drawWalkers(now);
  }

  private drawTile(ch: string, x: number, y: number) {
    const ctx = this.ctx, px = PAD + x * TILE, py = PAD + y * TILE;
    const fill = ch === "P" ? C.peripheral : ch === "C" ? C.central : ch === "W" ? C.waterfront : ch === "~" ? C.water : C.road;
    ctx.fillStyle = fill;
    ctx.fillRect(px, py, TILE, TILE);
    ctx.strokeStyle = C.grid; ctx.lineWidth = 2;
    ctx.strokeRect(px + 1, py + 1, TILE - 2, TILE - 2);
    if (ch === "~") {
      ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 1.5;
      for (let k = 0; k < 2; k++) {
        ctx.beginPath();
        const yy = py + 22 + k * 18;
        for (let i = 0; i <= 6; i++) { const xx = px + 8 + i * 8; i ? ctx.lineTo(xx, yy + (i % 2 ? -3 : 3)) : ctx.moveTo(xx, yy); }
        ctx.stroke();
      }
    }
  }

  private drawOffice() {
    const ctx = this.ctx, px = PAD + this.office.x * TILE, py = PAD + this.office.y * TILE;
    ctx.fillStyle = "#efe7d6"; ctx.fillRect(px + 1, py + 1, TILE - 2, TILE - 2);
    ctx.fillStyle = C.office; ctx.fillRect(px + 14, py + 18, TILE - 28, TILE - 30);
    ctx.fillStyle = "#4b33b8"; ctx.beginPath();
    ctx.moveTo(px + 10, py + 20); ctx.lineTo(px + TILE / 2, py + 6); ctx.lineTo(px + TILE - 10, py + 20); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "600 10px system-ui"; ctx.textAlign = "center";
    ctx.fillText("SALES", px + TILE / 2, py + 38);
  }

  private drawBuilding(d: Development) {
    const ctx = this.ctx, px = PAD + d.plot.x * TILE, py = PAD + d.plot.y * TILE;
    const h = { basic: 10, standard: 16, premium: 22 }[d.quality];
    const x0 = px + 8, w = TILE - 16, yb = py + TILE - 8, yt = yb - (TILE - 26) - h;
    ctx.fillStyle = "rgba(0,0,0,.12)"; ctx.fillRect(x0 + 4, yb - 4, w, 6);
    ctx.fillStyle = C.wall[d.quality]; ctx.fillRect(x0, yt + 6, w, yb - yt - 6);
    ctx.fillStyle = C.roof[d.quality]; ctx.fillRect(x0 - 2, yt, w + 4, 7);
    // 20 windows: 5 x 4, lit = sold
    const sold = this.shownSold.get(d.id) ?? d.sold;
    const cols = 5, rows = Math.ceil(d.units / cols);
    const gw = (w - 8) / cols, gh = (yb - yt - 16) / rows;
    for (let i = 0; i < d.units; i++) {
      const cx = x0 + 4 + (i % cols) * gw, cy = yb - 6 - (Math.floor(i / cols) + 1) * gh;
      ctx.fillStyle = i < sold ? C.lit : C.dark;
      ctx.fillRect(cx + 1.5, cy + 1.5, gw - 3, gh - 3);
    }
  }

  private drawWalkers(_now: number) {
    const ctx = this.ctx, r = this.replay!;
    const color: Record<BuyerState, string> = {
      idle: C.grey, applying: C.blue, withdrew: C.violet, allocated: C.aqua, spot: C.aqua, unsuccessful: C.orange,
    };
    const now = performance.now();
    for (const w of r.walkers) {
      if (w.state === "withdrew" && now - w.since > WITHDREW_SHOW_MS) w.state = "idle";
      w.x += (w.tx - w.x) * 0.12; w.y += (w.ty - w.y) * 0.12;
      ctx.beginPath(); ctx.arc(w.x, w.y, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = color[w.state]; ctx.fill();
      ctx.lineWidth = 1.2; ctx.strokeStyle = "#ffffff"; ctx.stroke();
    }
  }
}
