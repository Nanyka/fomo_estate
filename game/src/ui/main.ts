/**
 * M1 browser prototype: Acquire -> Prepare -> Sell and deliver -> Complete, repeated (FE-005/006/009/010/011).
 * All economics live in src/game and src/kernel; this file only reads state, collects decisions and replays launches.
 */
import gameplayJson from "../../scenarios/gameplay_baseline.json";
import { Company, CompanyError, type Development, type LaunchRecord } from "../game/company.js";
import { parseScenario, type QualityId, type Scenario } from "../game/scenario.js";
import { equilibria, evaluate, MODEL_VERSION } from "../kernel/index.js";
import { MapView, POST_WINDOW_SECONDS } from "./view.js";

const scenario: Scenario = parseScenario(gameplayJson);
const market = scenario.market!;
const WINDOW_SECONDS = 15;   // T is shown in about 15 s at 1x (product decision C)

type Phase = "acquire" | "develop" | "prepare" | "selling" | "results" | "gameover";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const eur = (v: number) => `€${Math.round(v).toLocaleString("en")}`;
const QUALITIES: QualityId[] = ["basic", "standard", "premium"];
const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);

let co = new Company(scenario);
const view = new MapView($<HTMLCanvasElement>("map"), co);
let phase: Phase = "acquire";
let cell: { x: number; y: number } | null = null;
let quality: QualityId = "standard";
let form = { release: 10, priceEur: 140_000, visible: true };
let speed = 1;
let lastRec: LaunchRecord | null = null;
let message = "";

// ---------------------------------------------------------------- top bar & legend
/** Totals as the player is allowed to see them: while a launch is replaying, show the books from before it. */
let shownTotals: ReturnType<Company["totals"]> | null = null;
function renderTop() {
  const t = phase === "selling" && shownTotals ? shownTotals : co.totals();
  $("s-cash").textContent = eur(t.cashEur);
  $("s-inv").textContent = `${t.units - t.sold} (${eur(t.inventoryCostEur)} at cost)`;
  $("s-sold").textContent = String(t.sold);
  const p = $("s-profit");
  p.textContent = eur(t.realisedProfitEur);
  p.style.color = t.realisedProfitEur < 0 ? "#b3261e" : "";
}
$("legend").innerHTML = [
  ["#a8a8a8", "Buyer waiting"], ["#257de0", "Applied"], ["#6a4ce2", "Withdrew application"], ["#00b894", "Bought a home"], ["#f47230", "Applied, lost the lottery"],
  ["#f2a600", "Window lit = home sold"],
].map(([c, l]) => `<span><i style="background:${c}"></i>${l}</span>`).join("");

// ---------------------------------------------------------------- side panel
function devTitle(d: Development) {
  return `${cap(d.location)} · ${cap(d.quality)} · plot ${d.plot.x + 1},${d.plot.y + 1}`;
}

function renderPanel() {
  const el = $("panel");
  if (phase === "gameover") {
    el.innerHTML = `<h2>Out of moves</h2><p>No unsold homes left and not enough cash for another development.</p>
      <p class="muted">Final cash ${eur(co.cashEur)}, realised profit ${eur(co.totals().realisedProfitEur)}.</p>
      <div class="actions"><button class="primary" id="b-restart2">Start again</button></div>`;
    $("b-restart2").onclick = restart;
    return;
  }
  if (phase === "selling") {
    el.innerHTML = `<h2>Launch day</h2><p>Buyers are deciding. Applying is free to undo until the window closes; then a lottery decides who gets a home.</p>
      <p class="muted">Use the controls below the map to pause, speed up or skip. Speed never changes the result.</p>`;
    return;
  }
  if (phase === "results" && lastRec) { renderResults(el, lastRec); return; }

  if (phase === "develop" && cell) {
    const loc = co.plotLocation(cell.x, cell.y)!;
    const q = co.quoteDevelopment(cell.x, cell.y, quality);
    const afford = q.totalEur <= co.cashEur;
    el.innerHTML = `<h2>New development</h2><p class="muted">${cap(loc)} plot · ${q.units} homes</p>
      <label>Construction quality</label>
      <div class="seg">${QUALITIES.map((k) => `<button data-q="${k}" class="${k === quality ? "on" : ""}">${cap(k)}</button>`).join("")}</div>
      <h3>Before you commit</h3>
      <table class="kv">
        <tr><td>Land (${eur(q.unitLandEur)} per home)</td><td>${eur(q.landEur)}</td></tr>
        <tr><td>Construction (${eur(q.unitBuildEur)} per home)</td><td>${eur(q.buildEur)}</td></tr>
        <tr><td>Total cost</td><td>${eur(q.totalEur)}</td></tr>
        <tr><td>Typical buyer's value of one home</td><td>${eur(q.valueEur)}</td></tr>
        <tr><td>Cash after building</td><td>${eur(co.cashEur - q.totalEur)}</td></tr>
      </table>
      ${afford ? "" : `<p class="err">Not enough cash: you have ${eur(co.cashEur)}.</p>`}
      <div class="actions"><button id="b-cancel">Cancel</button><button class="primary" id="b-build" ${afford ? "" : "disabled"}>Build</button></div>`;
    el.querySelectorAll<HTMLButtonElement>("[data-q]").forEach((b) => (b.onclick = () => { quality = b.dataset.q as QualityId; renderPanel(); }));
    $("b-cancel").onclick = () => { phase = "acquire"; cell = null; view.selected = null; renderAll(); };
    $("b-build").onclick = () => {
      try {
        const d = co.develop(cell!.x, cell!.y, quality);
        co.reconcile();
        form = { release: Math.min(10, co.unsold(d)), priceEur: d.valueEur, visible: true };
        phase = "prepare"; message = "";
      } catch (e) { message = (e as Error).message; }
      renderAll();
    };
    return;
  }

  if (phase === "prepare" && cell) {
    const d = co.developmentAt(cell.x, cell.y)!;
    const max = Math.min(co.unsold(d), scenario.N - 1);
    form.release = Math.min(Math.max(1, form.release), max);
    const errs = co.checkLaunch({ devId: d.id, ...form });
    const margin = form.priceEur - co.unitCost(d);
    el.innerHTML = `<h2>Prepare the launch</h2><p class="muted">${devTitle(d)}</p>
      <table class="kv">
        <tr><td>Homes unsold</td><td>${co.unsold(d)} of ${d.units}</td></tr>
        <tr><td>Never offered yet</td><td>${co.unreleased(d)}</td></tr>
        <tr><td>Cost per home (already paid)</td><td>${eur(co.unitCost(d))}</td></tr>
        <tr><td>Typical buyer's value</td><td>${eur(d.valueEur)}</td></tr>
      </table>
      <label>Homes to release now: <span id="v-rel">${form.release}</span></label>
      <input type="range" id="i-rel" min="1" max="${max}" step="1" value="${form.release}">
      <label>Price per home (€)</label>
      <input type="number" id="i-price" step="${market.priceStepEur}" min="${market.priceStepEur}" value="${form.priceEur}">
      <p class="muted">Margin over cost: <b style="color:${margin < 0 ? "#b3261e" : "inherit"}">${eur(margin)}</b> per home. ${scenario.N} buyers will look at this launch.</p>
      <label>Live application counter</label>
      <div class="seg"><button data-v="1" class="${form.visible ? "on" : ""}">Show it</button><button data-v="0" class="${form.visible ? "" : "on"}">Hide it</button></div>
      <p class="muted">Showing how many people have applied lets buyers react to each other.</p>
      ${errs.map((e) => `<p class="err">${e}</p>`).join("")}${message ? `<p class="err">${message}</p>` : ""}
      <div class="actions"><button id="b-back">Back to map</button><button class="primary" id="b-launch" ${errs.length ? "disabled" : ""}>Launch</button></div>`;
    const rel = $<HTMLInputElement>("i-rel");
    rel.oninput = () => { form.release = +rel.value; $("v-rel").textContent = rel.value; };
    rel.onchange = () => renderPanel();
    const price = $<HTMLInputElement>("i-price");
    price.onchange = () => { form.priceEur = Math.round(+price.value / market.priceStepEur) * market.priceStepEur; renderPanel(); };
    el.querySelectorAll<HTMLButtonElement>("[data-v]").forEach((b) => (b.onclick = () => { form.visible = b.dataset.v === "1"; renderPanel(); }));
    $("b-back").onclick = () => { phase = "acquire"; cell = null; view.selected = null; renderAll(); };
    $("b-launch").onclick = () => startLaunch(d);
    return;
  }

  // acquire
  const owned = co.developments.filter((d) => co.unsold(d) > 0);
  el.innerHTML = `<h2>Your town</h2>
    <p>Click an empty plot to build 20 homes. Waterfront is worth most and costs most; peripheral is cheapest.</p>
    ${owned.length ? `<h3>Homes still to sell</h3>${owned.map((d) => `<p><a href="#" data-dev="${d.id}">${devTitle(d)}</a>: ${co.unsold(d)} unsold</p>`).join("")}` : ""}
    <h3>Launches so far</h3>
    ${co.launches.length ? `<table class="kv">${co.launches.map((l) => `<tr><td>#${l.launchNo} · ${l.decision.release} homes at ${eur(l.decision.priceEur)}${l.decision.visible ? " · counter on" : ""}</td><td>${l.result.counts.completed + l.result.counts.spotSales} sold</td></tr>`).join("")}</table>` : `<p class="muted">None yet.</p>`}
    ${message ? `<p class="err">${message}</p>` : ""}`;
  el.querySelectorAll<HTMLAnchorElement>("[data-dev]").forEach((a) => (a.onclick = (ev) => {
    ev.preventDefault();
    const d = co.developments[+a.dataset.dev!]!;
    cell = { ...d.plot }; view.selected = cell; phase = "prepare";
    form = { release: Math.min(form.release, co.unsold(d)), priceEur: form.priceEur, visible: form.visible };
    renderAll();
  }));
}

function renderResults(el: HTMLElement, rec: LaunchRecord) {
  const c = rec.result.counts, d = co.developments[rec.decision.devId]!;
  const sold = c.completed + c.spotSales;
  const withdrawals = rec.result.window.events.filter((e) => !e.applies).length;
  const pct = (a: number, b: number) => `${Math.round((100 * a) / b)}%`;
  // Evidence-based explanation: only what the launch record shows, never claims about buyers' feelings.
  const lines: string[] = [];
  if (c.applicants > c.K) lines.push(`${c.applicants} buyers applied for ${c.K} homes, so a lottery decided; ${c.unsuccessful} applicants went away without a home.`);
  else if (c.applicants === c.K) lines.push(`Exactly ${c.K} buyers applied, one for each home.`);
  else lines.push(`Fewer buyers applied (${c.applicants}) than homes were released (${c.K}).`);
  if (c.spotSales > 0 && sold > 0) lines.push(`Later purchases, by buyers who waited to see the homes, made up ${pct(c.spotSales, sold)} of sales.`);
  if (c.spotSupply > c.spotSales) lines.push(`${c.spotSupply - c.spotSales} ${c.spotSupply - c.spotSales === 1 ? "home was" : "homes were"} left after the later buyers had looked.`);
  if (c.cancelled > 0) lines.push(`${c.cancelled} winning applicants cancelled and lost their deposit.`);
  if (withdrawals > 0) lines.push(`${withdrawals} ${withdrawals === 1 ? "application was" : "applications were"} withdrawn before the window closed.`);
  const profit = rec.revenueEur - rec.costOfSalesEur;
  el.innerHTML = `<h2>${devTitle(d)}</h2><p class="muted">Launch #${rec.launchNo} completed · ${eur(rec.decision.priceEur)} per home · counter ${rec.decision.visible ? "shown" : "hidden"}</p>
    <table class="kv">
      <tr><td>Homes released</td><td>${c.K}</td></tr>
      <tr><td>Applications at closing</td><td>${c.applicants}</td></tr>
      <tr><td>Launch purchases</td><td>${c.completed}</td></tr>
      <tr><td>Later purchases</td><td>${c.spotSales}</td></tr>
      <tr><td><b>Total homes sold</b></td><td>${sold} / ${c.K}</td></tr>
      <tr><td>Still unsold from this release</td><td>${c.unsold}</td></tr>
      <tr><td>Revenue</td><td>${eur(rec.revenueEur)}</td></tr>
      <tr><td>Realised profit</td><td style="color:${profit < 0 ? "#b3261e" : "inherit"}">${eur(profit)}</td></tr>
    </table>
    ${lines.map((l) => `<p>${l}</p>`).join("")}
    <p class="muted">${co.unsold(d) > 0 ? `This development has ${co.unsold(d)} unsold ${co.unsold(d) === 1 ? "home" : "homes"}; you can release ${co.unsold(d) === 1 ? "it" : "them"} again without building again.` : "Every home in this development is sold."}</p>
    <div class="actions"><button class="primary" id="b-cont">Continue</button></div>`;
  $("b-cont").onclick = () => {
    phase = co.canContinue() ? "acquire" : "gameover";
    cell = null; view.selected = null; view.replay = null;
    renderAll();
  };
}

// ---------------------------------------------------------------- launch & replay
function startLaunch(d: Development) {
  shownTotals = co.totals();
  try {
    lastRec = co.launch({ devId: d.id, ...form });
    co.reconcile();
  } catch (e) {
    message = e instanceof CompanyError ? e.message : String(e);
    renderAll();
    return;
  }
  message = "";
  phase = "selling";
  view.startReplay(lastRec);
  renderAll();
}

function renderProgress() {
  const r = view.replay, txt = $("progress-text"), fill = $("bar-fill"), capEl = $("bar-cap");
  if (!r) {
    txt.textContent = phase === "prepare" ? "Choose how many homes to release, the price and whether to show the counter."
      : phase === "develop" ? "Pick a construction quality and build." : "Click an empty plot to start a development, or a building to sell more homes.";
    fill.style.width = "0"; capEl.style.display = "none";
    return;
  }
  const c = r.rec.result.counts, T = r.rec.result.config.T;
  const wd = r.withdrawals ? ` · ${r.withdrawals} withdrawn` : "";
  switch (view.stage()) {
    case "window":
      txt.innerHTML = `<b>${r.applicants}</b> applications received · <b>${c.K}</b> homes available${wd} · window ${Math.round((100 * r.simT) / T)}% elapsed`;
      break;
    case "allocation":
      txt.innerHTML = `Window closed with <b>${c.applicants}</b> applications for ${c.K} homes. ${c.applicants > c.K ? "Drawing the lottery…" : "Every applicant gets a home."}`;
      break;
    case "settlement":
      txt.innerHTML = `<b>${c.completed}</b> ${c.completed === 1 ? "buyer is" : "buyers are"} completing their purchase…`;
      break;
    case "spot":
      txt.innerHTML = c.spotSupply > 0
        ? `${c.spotSupply} ${c.spotSupply === 1 ? "home is" : "homes are"} still for sale. Buyers who waited are taking a look… <b>${c.spotSales}</b> sold.`
        : "Nothing left for later buyers.";
      break;
    default:
      txt.innerHTML = `Done: <b>${c.completed + c.spotSales}</b> of ${c.K} released homes sold.`;
  }
  fill.style.width = `${Math.min(100, (100 * r.applicants) / c.N)}%`;
  capEl.style.display = "block";
  capEl.style.left = `${(100 * c.K) / c.N}%`;
}

let last = performance.now();
function frame(now: number) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  const r = view.replay;
  if (r && !r.done && speed > 0) {
    const T = r.rec.result.config.T;
    view.advance((dt * speed * T) / WINDOW_SECONDS, r.simT >= T ? (dt * speed) / POST_WINDOW_SECONDS : 0);
    if (r.done && phase === "selling") { phase = "results"; renderAll(); }
  }
  view.draw(now);
  renderProgress();
  if (researchOpen) renderResearch();
  requestAnimationFrame(frame);
}

document.querySelectorAll<HTMLButtonElement>("#speed button").forEach((b) => (b.onclick = () => {
  if (b.dataset.speed === "skip") {
    view.skip();
    if (phase === "selling") { phase = "results"; renderAll(); }
    return;
  }
  speed = +b.dataset.speed!;
  document.querySelectorAll("#speed button").forEach((x) => x.classList.toggle("on", x === b));
}));

// ---------------------------------------------------------------- map input
const canvas = view.canvas;
canvas.onmousemove = (e) => {
  const r = canvas.getBoundingClientRect();
  const c = view.cellAt(e.clientX - r.left, e.clientY - r.top);
  view.hover = c && (co.plotLocation(c.x, c.y) ? c : null);
  canvas.style.cursor = view.hover && (phase === "acquire" || phase === "develop" || phase === "prepare") ? "pointer" : "default";
};
canvas.onmouseleave = () => (view.hover = null);
canvas.onclick = (e) => {
  if (!(phase === "acquire" || phase === "develop" || phase === "prepare")) return;
  const r = canvas.getBoundingClientRect();
  const c = view.cellAt(e.clientX - r.left, e.clientY - r.top);
  if (!c || !co.plotLocation(c.x, c.y)) return;
  cell = c; view.selected = c; message = "";
  const d = co.developmentAt(c.x, c.y);
  if (!d) phase = "develop";
  else if (co.unsold(d) > 0) {
    phase = "prepare";
    form = { release: Math.min(form.release, co.unsold(d)), priceEur: form.priceEur || d.valueEur, visible: form.visible };
  } else { phase = "acquire"; message = "Every home in that development is sold."; }
  renderAll();
};

// ---------------------------------------------------------------- research view (FE-011)
let researchOpen = false;
$("btn-research").onclick = () => { researchOpen = !researchOpen; $("research").hidden = !researchOpen; renderResearch(); };

function chart(cv: HTMLCanvasElement, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) {
  const dpr = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
  if (cv.width !== w * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
  const ctx = cv.getContext("2d")!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  draw(ctx, w, h);
}

let researchKey = "";
function renderResearch() {
  const box = $("research");
  if (!researchOpen) return;
  const rec = view.replay?.rec ?? lastRec;
  const key = `${rec?.launchNo}-${view.replay?.eventIdx}-${view.replay?.done}`;
  if (key === researchKey && box.innerHTML) { drawResearchCharts(rec); return; }
  researchKey = key;
  if (!rec) {
    box.innerHTML = `<h3>Research view</h3><p class="note">Run a launch to see its model quantities. Model v${MODEL_VERSION}. Scenario <b>${scenario.id}</b>.</p>
      <table class="kv"><tr><td>Buyers N</td><td>${scenario.N}</td></tr><tr><td>Window T</td><td>${scenario.T}</td></tr><tr><td>Initial applicants n0</td><td>${scenario.n0}</td></tr>
      <tr><td>beta</td><td>${scenario.behaviour.beta}</td></tr><tr><td>J</td><td>${scenario.behaviour.J}</td></tr><tr><td>sigma (model units)</td><td>${market.sigma}</td></tr>
      <tr><td>Display format</td><td>${scenario.behaviour.signal}</td></tr><tr><td>Contract</td><td>${scenario.contract.deposit === Infinity ? "binding" : `deposit ${scenario.contract.deposit}`}</td></tr></table>`;
    return;
  }
  const p = rec.result.params, N = rec.result.counts.N;
  const m = (view.replay && view.replay.rec === rec ? view.replay.applicants : rec.result.counts.applicants) / N;
  const v = evaluate(m, p);
  const eq = equilibria(p);
  const f = (x: number, d = 4) => (Number.isFinite(x) ? x.toFixed(d) : String(x));
  box.innerHTML = `<h3>Research view · launch #${rec.launchNo}</h3>
    <p class="note">Model v${rec.result.modelVersion} · scenario ${scenario.id} · seed ${rec.seed} · the buyers never see this panel.</p>
    <table class="kv">
      <tr><td>u (value of an allocation)</td><td>${f(p.u)}</td></tr><tr><td>D (value of waiting)</td><td>${f(p.D)}</td></tr>
      <tr><td>q (wants a home later)</td><td>${f(p.q)}</td></tr><tr><td>k = K/N</td><td>${f(p.k)}</td></tr>
      <tr><td>a = ωJ</td><td>${f(p.a)}</td></tr><tr><td>β</td><td>${f(p.beta)}</td></tr><tr><td>display s</td><td>${p.signal}</td></tr>
      <tr><td><b>Application share m</b></td><td>${f(m, 3)}</td></tr>
      <tr><td>A(m) spot availability</td><td>${f(v.A)}</td></tr><tr><td>Q(m) allocation probability</td><td>${f(v.Q)}</td></tr>
      <tr><td>s(m;k) displayed</td><td>${f(v.s)}</td></tr><tr><td>Δ(m) advantage of applying</td><td>${f(v.delta)}</td></tr>
      <tr><td>F(m) apply probability</td><td>${f(v.F)}</td></tr>
      <tr><td>Equilibria</td><td>${eq.map((e) => `${e.m.toFixed(3)}${e.stable ? "" : " (unstable)"}`).join(" · ")}</td></tr>
    </table>
    <p class="note">F(m) against the diagonal: equilibria are where they cross. Dot = current share.</p>
    <canvas id="rc-f"></canvas>
    <p class="note">Applications over the window (simulated).</p>
    <canvas id="rc-t"></canvas>
    <div class="actions"><button id="b-export">Export launch record (JSON)</button></div>`;
  $("b-export").onclick = () => exportRecord(rec);
  drawResearchCharts(rec);
}

function drawResearchCharts(rec: LaunchRecord | null) {
  if (!rec) return;
  const p = rec.result.params, N = rec.result.counts.N;
  const m = (view.replay && view.replay.rec === rec ? view.replay.applicants : rec.result.counts.applicants) / N;
  const fc = document.getElementById("rc-f") as HTMLCanvasElement | null;
  const tc = document.getElementById("rc-t") as HTMLCanvasElement | null;
  if (fc) chart(fc, (ctx, w, h) => {
    const X = (x: number) => 30 + x * (w - 40), Y = (y: number) => h - 20 - y * (h - 30);
    ctx.strokeStyle = "#e4e4e4"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(1), Y(0)); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(0), Y(1)); ctx.stroke();
    ctx.setLineDash([4, 4]); ctx.strokeStyle = "#9c9c9c"; ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(1), Y(1)); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = "#257de0"; ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 0; i <= 200; i++) { const x = i / 200, y = evaluate(x, p).F; i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)); }
    ctx.stroke();
    ctx.beginPath(); ctx.arc(X(m), Y(evaluate(m, p).F), 5, 0, 7); ctx.fillStyle = "#f47230"; ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#666"; ctx.font = "11px system-ui"; ctx.fillText("m", X(1) - 8, Y(0) + 14); ctx.fillText("F(m)", X(0) + 4, Y(1) + 4);
  });
  if (tc) chart(tc, (ctx, w, h) => {
    const T = rec.result.config.T, ev = rec.result.window.events, K = rec.result.counts.K;
    const X = (t: number) => 30 + (t / T) * (w - 40), Y = (n: number) => h - 20 - (n / N) * (h - 30);
    ctx.strokeStyle = "#e4e4e4"; ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(T), Y(0)); ctx.stroke();
    ctx.setLineDash([4, 4]); ctx.strokeStyle = "#9c9c9c"; ctx.beginPath(); ctx.moveTo(X(0), Y(K)); ctx.lineTo(X(T), Y(K)); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "#666"; ctx.font = "11px system-ui"; ctx.fillText(`K = ${K}`, X(T) - 40, Y(K) - 4);
    const upTo = view.replay && view.replay.rec === rec ? view.replay.simT : T;
    ctx.strokeStyle = "#257de0"; ctx.lineWidth = 2; ctx.beginPath();
    let n = rec.result.window.initial.length; ctx.moveTo(X(0), Y(n));
    for (const e of ev) { if (e.t > upTo) break; ctx.lineTo(X(e.t), Y(n)); n = e.n; ctx.lineTo(X(e.t), Y(n)); }
    ctx.lineTo(X(upTo), Y(n)); ctx.stroke();
  });
}

function exportRecord(rec: LaunchRecord) {
  const data = {
    modelVersion: rec.result.modelVersion, scenario: scenario.id, launchNo: rec.launchNo, seed: rec.seed,
    decision: rec.decision, config: { ...rec.result.config, contract: { ...rec.result.config.contract, deposit: String(rec.result.config.contract.deposit) } },
    params: rec.result.params, counts: rec.result.counts, revenueEur: rec.revenueEur, costOfSalesEur: rec.costOfSalesEur,
    applicants: rec.result.applicants, allocated: rec.result.allocated, unsuccessful: rec.result.unsuccessful,
    spotBuyers: rec.result.spotBuyers, outcome: rec.result.outcome, values: rec.result.values,
    initial: rec.result.window.initial, events: rec.result.window.events, revisions: rec.result.window.revisions,
    equilibria: equilibria(rec.result.params),
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: "application/json" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: `launch_${rec.launchNo}_seed${rec.seed}.json` });
  a.click();
  URL.revokeObjectURL(url);
}

// ---------------------------------------------------------------- lifecycle
function restart() {
  co = new Company(scenario);
  view.setCompany(co);
  phase = "acquire"; cell = null; view.selected = null; lastRec = null; message = "";
  form = { release: 10, priceEur: 140_000, visible: true };
  renderAll();
}
$("btn-restart").onclick = restart;

function renderAll() { renderTop(); renderPanel(); renderProgress(); researchKey = ""; }
renderAll();
requestAnimationFrame(frame);
