/**
 * FOMO launch model v0.3: the theoretical kernel.
 *
 * Source of truth: docs/theory/fomo_launch_model.md (Sections 3.3-3.9).
 * Reference implementation: abm/fomo_abm/meanfield.py (docked by test/kernel.test.ts).
 * Symbol-to-code mapping: docs/engineering/model_contract.md.
 *
 * Pure functions only: no rendering, browser, interface state or randomness.
 *
 *   Delta(m) = Q(m) [u - D A(m)] - c0 + a s(m; k)        advantage of applying over waiting
 *   F(m)     = sigma(beta Delta(m))                       share that wants to apply
 *   H(m)     = logit(m)/beta - Delta(m)                   equilibrium iff H(m) = 0
 */

export const MODEL_VERSION = "0.3";

export type Availability = "linear" | "ration";
export type DisplaySignal = "apps" | "sales" | "ratio" | "ratio_capped";
export const SIGNALS: readonly DisplaySignal[] = ["apps", "sales", "ratio", "ratio_capped"];

/** Structural parameters of one launch, in model units (see the model contract). */
export interface ModelParams {
  /** Value of an allocation to an applicant, net of commitment cost and after the cancel option. */
  u: number;
  /** Option value of waiting, conditional on a unit being available on the spot market. */
  D: number;
  /** Units per buyer (supply ratio), 0 < k < 1. */
  k: number;
  /** Social weight a = omega * J. */
  a: number;
  /** Logit choice precision, beta > 0. */
  beta: number;
  /** Spot-market availability rule. "ration" is the v0.3 paper rule; "linear" is the v0.2 benchmark. */
  avail: Availability;
  /** Probability that a buyer wants a unit after learning her value (used by "ration"). */
  q: number;
  /** Displayed demand statistic. */
  signal: DisplaySignal;
  /** Unconditional application cost. */
  c0: number;
  /** Share of cancelled units re-offered on the spot market (used by "ration"). */
  chi: number;
  /** Probability that an allocated applicant cancels (used by "ration"). */
  pi: number;
}

export const DEFAULT_PARAMS: ModelParams = {
  u: 0.1, D: 1.6, k: 0.8, a: 1.0, beta: 2.0, avail: "linear", q: 0.6, signal: "apps", c0: 0, chi: 0, pi: 0,
};

/** Returns a list of violated parameter constraints (empty when valid). */
export function validateParams(p: ModelParams): string[] {
  const err: string[] = [];
  const finite = (name: keyof ModelParams) => {
    const v = p[name];
    if (typeof v !== "number" || !Number.isFinite(v)) err.push(`${name} must be a finite number`);
  };
  (["u", "D", "k", "a", "beta", "q", "c0", "chi", "pi"] as const).forEach(finite);
  if (!(p.k > 0 && p.k < 1)) err.push("k must satisfy 0 < k < 1");
  if (!(p.beta > 0)) err.push("beta must be > 0");
  if (!(p.D >= 0)) err.push("D must be >= 0");
  if (!(p.a >= 0)) err.push("a = omega*J must be >= 0");
  if (!(p.q >= 0 && p.q <= 1)) err.push("q must be in [0, 1]");
  if (!(p.chi >= 0 && p.chi <= 1)) err.push("chi must be in [0, 1]");
  if (!(p.pi >= 0 && p.pi <= 1)) err.push("pi must be in [0, 1]");
  if (p.avail !== "linear" && p.avail !== "ration") err.push("avail must be 'linear' or 'ration'");
  if (!SIGNALS.includes(p.signal)) err.push(`signal must be one of ${SIGNALS.join(", ")}`);
  return err;
}

const clip01 = (x: number) => Math.min(1, Math.max(0, x));

/** Overflow-safe logistic function, identical in form to the Python reference. */
export function sigmoid(x: number): number {
  return 0.5 * (1 + Math.tanh(0.5 * x));
}

/** A(m): probability that a buyer who wants a unit on the spot market gets one. */
export function availability(m: number, p: ModelParams): number {
  const mm = Math.min(m, p.k);
  if (p.avail === "linear") return clip01(1 - mm / p.k);
  const den = Math.max(p.q * (1 - mm), 1e-300);
  return clip01((p.k - (1 - p.chi * p.pi) * mm) / den);
}

/** Q(m) = min{1, k/m}, with Q(0) = 1: probability that an applicant is allocated a unit. */
export function allocProb(m: number, p: ModelParams): number {
  return Math.min(1, p.k / Math.max(m, 1e-300));
}

/** s(m; k): the displayed demand statistic. */
export function displaySignal(m: number, p: ModelParams): number {
  switch (p.signal) {
    case "apps": return m;
    case "sales": return Math.min(m, p.k);
    case "ratio": return m / p.k;
    case "ratio_capped": return Math.min(m / p.k, 1);
  }
}

/** Delta(m) = Q(m)[u - D A(m)] - c0 + a s(m;k): incremental payoff of applying instead of waiting. */
export function delta(m: number, p: ModelParams): number {
  return allocProb(m, p) * (p.u - p.D * availability(m, p)) - p.c0 + p.a * displaySignal(m, p);
}

/** F(m) = sigma(beta Delta(m)): probability that a buyer applies when a share m applies. */
export function applyProb(m: number, p: ModelParams): number {
  return sigmoid(p.beta * delta(m, p));
}

/** H(m) = logit(m)/beta - Delta(m), defined for 0 < m < 1. */
export function H(m: number, p: ModelParams): number {
  return (Math.log(m) - Math.log1p(-m)) / p.beta - delta(m, p);
}

/** Rationing boundary m_bar = (k - q)/(1 - chi pi - q): A = 1 below it. Null if there is no slack region. */
export function slackBoundary(p: ModelParams): number | null {
  if (p.avail !== "ration") return null;
  const den = 1 - p.chi * p.pi - p.q;
  if (den <= 0) return null;
  const ms = (p.k - p.q) / den;
  return ms > 0 && ms < p.k ? ms : null;
}

/** (A_k, ell): availability at m = k and ell = -A'(k-), the rate at which waiting options vanish. */
export function availabilityAtCapacity(p: ModelParams): { A_k: number; ell: number } {
  if (p.avail === "linear") return { A_k: 0, ell: 1 / p.k };
  const Ak = (p.chi * p.pi * p.k) / (p.q * (1 - p.k));
  if (Ak >= 1) return { A_k: 1, ell: 0 };
  return { A_k: Ak, ell: (1 - p.chi * p.pi - p.k) / (p.q * (1 - p.k) ** 2) };
}

/** All intermediate quantities at one m, for diagnostics and the research view. */
export function evaluate(m: number, p: ModelParams) {
  const A = availability(m, p);
  const Q = allocProb(m, p);
  const s = displaySignal(m, p);
  const d = Q * (p.u - p.D * A) - p.c0 + p.a * s;
  return { m, A, Q, s, delta: d, F: sigmoid(p.beta * d) };
}
