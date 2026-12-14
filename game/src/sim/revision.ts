/**
 * Finite-agent launch-day buyer dynamics (requirement FE-004), separate from the equilibrium solver.
 *
 * Adjustment process (the one specified by the reference, meanfield.birth_death):
 *   - N individual buyers, each either "applying" or "waiting".
 *   - Each buyer receives revision opportunities at Poisson rate 1 (continuous time; time unit = one expected
 *     revision per buyer). Simulated exactly (Gillespie): the next event comes after Exp(N) time and goes to a
 *     uniformly chosen buyer.
 *   - At a revision the buyer applies with probability F(m_others) = sigma(beta * Delta(m_others)), where
 *     m_others = (applicants other than her) / (N - 1). Applying is reversible until the launch closes.
 *   - The initial state is set by the caller (n0 applicants, chosen at random). Nothing selects an equilibrium:
 *     where the process ends up depends only on parameters, initial state, horizon and the random draws.
 *
 * Economic results depend only on (params, N, n0, horizon, seed). Presentation speed never enters: a renderer
 * samples the returned event log by simulated time.
 */
import { applyProb, validateParams, type ModelParams, MODEL_VERSION } from "../kernel/model.js";
import { Rng } from "./rng.js";

export interface RevisionConfig {
  params: ModelParams;
  /** Number of buyers, N >= 2. */
  N: number;
  /** Initial number of applicants, 0 <= n0 <= N. */
  n0: number;
  /** Simulated duration of the application window (revisions per buyer). */
  horizon: number;
  seed: number;
}

/** One revision that changed a buyer's state. */
export interface RevisionEvent {
  t: number;
  buyer: number;
  applies: boolean;
  /** Applicants after the event. */
  n: number;
}

export interface RevisionResult {
  modelVersion: string;
  config: RevisionConfig;
  /** Applicants at t = 0 (buyer ids). */
  initial: number[];
  /** State changes in time order (revisions that left the state unchanged are counted but not logged). */
  events: RevisionEvent[];
  /** Total revision opportunities, including those that did not change the state. */
  revisions: number;
  /** Final state per buyer: true = applying when the window closed. */
  applying: boolean[];
  /** Time-weighted occupation of n over [0, horizon]: occupation[n] = time spent with n applicants. */
  occupation: Float64Array;
}

export function simulateRevision(cfg: RevisionConfig): RevisionResult {
  const errs = validateParams(cfg.params);
  if (errs.length) throw new RangeError(`invalid params: ${errs.join("; ")}`);
  const { N, n0, horizon, params } = cfg;
  if (!(Number.isInteger(N) && N >= 2)) throw new RangeError("N must be an integer >= 2");
  if (!(Number.isInteger(n0) && n0 >= 0 && n0 <= N)) throw new RangeError("n0 must be an integer in [0, N]");
  if (!(horizon >= 0 && Number.isFinite(horizon))) throw new RangeError("horizon must be finite and >= 0");

  const rng = new Rng(cfg.seed);
  const applying = new Array<boolean>(N).fill(false);
  const ids = rng.shuffle(Array.from({ length: N }, (_, i) => i));
  const initial = ids.slice(0, n0).sort((x, y) => x - y);
  for (const i of initial) applying[i] = true;

  // Precompute F at every possible m_others = j / (N - 1).
  const F = new Float64Array(N);
  for (let j = 0; j < N; j++) F[j] = applyProb(j / (N - 1), params);

  const occupation = new Float64Array(N + 1);
  const events: RevisionEvent[] = [];
  let n = n0, t = 0, revisions = 0;
  for (;;) {
    const dt = rng.exp(N);
    if (t + dt >= horizon) { occupation[n]! += horizon - t; break; }
    occupation[n]! += dt;
    t += dt;
    revisions++;
    const b = rng.int(N);
    const others = n - (applying[b] ? 1 : 0);
    const wants = rng.next() < F[others]!;
    if (wants !== applying[b]) {
      applying[b] = wants;
      n += wants ? 1 : -1;
      events.push({ t, buyer: b, applies: wants, n });
    }
  }
  return { modelVersion: MODEL_VERSION, config: cfg, initial, events, revisions, applying, occupation };
}

/** Number of applicants at simulated time t, read from the event log. */
export function applicantsAt(res: RevisionResult, t: number): number {
  let n = res.initial.length;
  for (const e of res.events) {
    if (e.t > t) break;
    n = e.n;
  }
  return n;
}
