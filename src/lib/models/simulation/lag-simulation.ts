import { exponential, mulberry32 } from "./random";
import { confidenceHalfWidth95, meanAndStdev } from "./stats";
import {
  makeServiceSampler,
  ServiceDistribution,
  ServiceDistributionParams,
} from "./service-time-distributions";
import { unnormalisedLARModel } from "../limited-availability-groups/limited-available-resources-model";
import { normaliseProbabilityValues } from "../normalise-probabilities";
import { conditionalTransitionProbability } from "../utils/conditional-transition-probability";

// Limited availability group (LAG): `subgroups` separate subgroups, each with
// `subgroupCapacity` b.u. A class-k call needs b_k b.u. and must fit inside
// ONE subgroup; it cannot be split across them.

export type LagHuntingStrategy =
  "random" | "sequential" | "modified" | "best-fit" | "power-of-two";

export const LAG_HUNTING_STRATEGIES: {
  value: LagHuntingStrategy;
  label: string;
  description: string;
}[] = [
  {
    value: "random",
    label: "Random",
    description: "Any subgroup with room, each equally likely.",
  },
  {
    value: "sequential",
    label: "Sequential",
    description: "Always the lowest-numbered subgroup with room.",
  },
  {
    value: "modified",
    label: "Modified sequential",
    description:
      "Lowest-numbered subgroup with room, except the widest class, which starts from the other end (Stasiak 1993, section 5.3).",
  },
  {
    value: "best-fit",
    label: "Best fit",
    description:
      "The subgroup with the fewest free b.u. that still fits the call; ties broken at random.",
  },
  {
    value: "power-of-two",
    label: "Power of two",
    description:
      "Two subgroups with room picked at random; the call goes into the one with fewer free b.u.",
  },
];

export interface LagServiceClassParams {
  bu: number;
  offeredLoad: number;
  serviceRate: number;
}

export interface LagSimulationParams {
  subgroups: number;
  subgroupCapacity: number;
  serviceClasses: LagServiceClassParams[];
  numCallsToSimulate: number;
  seed: number;
  hunting?: LagHuntingStrategy;
  warmupFraction?: number;
  serviceDist?: ServiceDistribution;
  serviceDistParams?: ServiceDistributionParams;
}

export interface LagSimulationResult {
  // q[n]: fraction of time with n b.u. busy in the whole group, n = 0..V.
  q: number[];
  classBlocking: number[];
  classOffered: number[];
  classAccepted: number[];
  classBlocked: number[];
  utilization: number;
  // fitFraction[k][n]: fraction of the total time spent in state n during
  // which some subgroup had at least b_k free b.u. Divided by q[n] this is
  // the simulated sigma_k(n), measured from the subgroups, not a formula.
  fitFraction: number[][];
}

const DEFAULT_WARMUP_FRACTION = 0.05;

function pickIndex(rng: () => number, n: number): number {
  return Math.floor(rng() * n);
}

export function runLagSimulation(
  params: LagSimulationParams,
): LagSimulationResult {
  const {
    subgroups,
    subgroupCapacity,
    serviceClasses,
    numCallsToSimulate,
    seed,
    hunting = "random",
    warmupFraction = DEFAULT_WARMUP_FRACTION,
    serviceDist = "exponential",
    serviceDistParams,
  } = params;

  if (
    !Number.isInteger(subgroups) ||
    subgroups <= 0 ||
    !Number.isInteger(subgroupCapacity) ||
    subgroupCapacity <= 0 ||
    numCallsToSimulate <= 0
  ) {
    throw new Error(
      "subgroups and subgroup capacity must be positive whole numbers and numCallsToSimulate must be positive.",
    );
  }
  if (serviceClasses.length === 0) {
    throw new Error("need at least one service class");
  }
  for (const sc of serviceClasses) {
    if (!Number.isInteger(sc.bu) || sc.bu <= 0 || sc.bu > subgroupCapacity) {
      throw new Error(
        "each class's bu must be a whole number between 1 and the subgroup capacity.",
      );
    }
    if (sc.offeredLoad <= 0 || sc.serviceRate <= 0) {
      throw new Error(
        "each class's offered load and service rate must be positive.",
      );
    }
  }
  if (!LAG_HUNTING_STRATEGIES.some((h) => h.value === hunting)) {
    throw new Error(`unknown hunting strategy "${hunting}"`);
  }

  const numClasses = serviceClasses.length;
  const totalCapacity = subgroups * subgroupCapacity;
  const rng = mulberry32(seed);

  const classBu = serviceClasses.map((sc) => sc.bu);
  const widest = Math.max(...classBu);
  const arrivalRates = serviceClasses.map(
    (sc) => sc.offeredLoad * sc.serviceRate,
  );
  const holdingTime = serviceClasses.map((sc) =>
    makeServiceSampler(serviceDist, rng, sc.serviceRate, serviceDistParams),
  );

  const warmupCalls = Math.floor(warmupFraction * numCallsToSimulate);
  const totalArrivalsNeeded = numCallsToSimulate + warmupCalls;

  const free = new Int32Array(subgroups).fill(subgroupCapacity);
  let busy = 0;

  const timeInState = new Float64Array(totalCapacity + 1);
  const timeFit = Array.from(
    { length: numClasses },
    () => new Float64Array(totalCapacity + 1),
  );
  let lastEventTime = 0;

  // Every call holds at least 1 b.u., so at most V calls are in progress.
  const departureTimes = new Float64Array(totalCapacity);
  const departureClass = new Int32Array(totalCapacity);
  const departureSubgroup = new Int32Array(totalCapacity);
  let activeCalls = 0;

  const candidates = new Int32Array(subgroups);
  const tied = new Int32Array(subgroups);

  let arrivalsGenerated = 0;
  const acceptedCount = new Array<number>(numClasses).fill(0);
  const blockedCount = new Array<number>(numClasses).fill(0);
  let warmedUp = warmupCalls === 0;

  const nextArrival = new Float64Array(numClasses);
  for (let k = 0; k < numClasses; k++) {
    nextArrival[k] = exponential(rng, arrivalRates[k]);
  }

  while (true) {
    let now = nextArrival[0];
    let arrivingClass = 0;
    for (let k = 1; k < numClasses; k++) {
      if (nextArrival[k] < now) {
        now = nextArrival[k];
        arrivingClass = k;
      }
    }
    let departingSlot = -1;
    for (let i = 0; i < activeCalls; i++) {
      if (departureTimes[i] < now) {
        now = departureTimes[i];
        departingSlot = i;
      }
    }

    if (warmedUp) {
      const dt = now - lastEventTime;
      timeInState[busy] += dt;
      // Simulated sigma: during this interval, was there room for a class-k
      // call in some subgroup?
      let largestFree = 0;
      for (let g = 0; g < subgroups; g++) {
        if (free[g] > largestFree) largestFree = free[g];
      }
      for (let k = 0; k < numClasses; k++) {
        if (largestFree >= classBu[k]) timeFit[k][busy] += dt;
      }
    }
    lastEventTime = now;

    if (departingSlot >= 0) {
      const bu = classBu[departureClass[departingSlot]];
      free[departureSubgroup[departingSlot]] += bu;
      busy -= bu;
      activeCalls -= 1;
      departureTimes[departingSlot] = departureTimes[activeCalls];
      departureClass[departingSlot] = departureClass[activeCalls];
      departureSubgroup[departingSlot] = departureSubgroup[activeCalls];
      continue;
    }

    arrivalsGenerated += 1;
    if (arrivalsGenerated > totalArrivalsNeeded) break;

    nextArrival[arrivingClass] =
      now + exponential(rng, arrivalRates[arrivingClass]);

    const bu = classBu[arrivingClass];
    let numCandidates = 0;
    for (let g = 0; g < subgroups; g++) {
      if (free[g] >= bu) candidates[numCandidates++] = g;
    }
    const accepted = numCandidates > 0;

    if (accepted) {
      let chosen: number;
      if (hunting === "random") {
        chosen = candidates[pickIndex(rng, numCandidates)];
      } else if (hunting === "best-fit") {
        let fewest = Infinity;
        let numTied = 0;
        for (let i = 0; i < numCandidates; i++) {
          const g = candidates[i];
          if (free[g] < fewest) {
            fewest = free[g];
            numTied = 0;
          }
          if (free[g] === fewest) tied[numTied++] = g;
        }
        chosen = numTied === 1 ? tied[0] : tied[pickIndex(rng, numTied)];
      } else if (hunting === "power-of-two") {
        if (numCandidates === 1) {
          chosen = candidates[0];
        } else {
          const i = pickIndex(rng, numCandidates);
          let j = pickIndex(rng, numCandidates - 1);
          if (j >= i) j += 1;
          const g1 = candidates[i];
          const g2 = candidates[j];
          chosen = free[g2] < free[g1] ? g2 : g1;
        }
      } else if (hunting === "modified" && bu === widest) {
        chosen = candidates[numCandidates - 1];
      } else {
        chosen = candidates[0];
      }

      free[chosen] -= bu;
      busy += bu;
      departureTimes[activeCalls] = now + holdingTime[arrivingClass]();
      departureClass[activeCalls] = arrivingClass;
      departureSubgroup[activeCalls] = chosen;
      activeCalls += 1;
    }

    if (!warmedUp && arrivalsGenerated > warmupCalls) {
      warmedUp = true;
    }

    if (warmedUp) {
      if (accepted) acceptedCount[arrivingClass] += 1;
      else blockedCount[arrivingClass] += 1;
    }
  }

  let totalTime = 0;
  for (let n = 0; n <= totalCapacity; n++) totalTime += timeInState[n];
  if (totalTime === 0) {
    throw new Error(
      "No time elapsed after warm-up; check warm-up vs total call settings.",
    );
  }
  const q = Array.from(timeInState, (t) => t / totalTime);
  const fitFraction = timeFit.map((row) =>
    Array.from(row, (t) => t / totalTime),
  );

  const classOffered: number[] = [];
  const classBlocking: number[] = [];
  for (let k = 0; k < numClasses; k++) {
    const offered = acceptedCount[k] + blockedCount[k];
    if (offered === 0) {
      throw new Error(
        `No calls of class ${k + 1} were counted; try more calls per seed or a larger offered load for that class.`,
      );
    }
    classOffered.push(offered);
    classBlocking.push(blockedCount[k] / offered);
  }

  const avgBusy = q.reduce((sum, qn, n) => sum + n * qn, 0);

  return {
    q,
    classBlocking,
    classOffered,
    classAccepted: acceptedCount,
    classBlocked: blockedCount,
    utilization: avgBusy / totalCapacity,
    fitFraction,
  };
}

export interface LagReplicationSummary {
  qMean: number[];
  qStdev: number[];
  qCi95: number[];
  utilization: number;
  classBlockingMean: number[];
  classBlockingStdev: number[];
  classBlockingCi95: number[];
  classOfferedTotal: number[];
  classAcceptedTotal: number[];
  classBlockedTotal: number[];
  // sigmaSim[k][n]: simulated sigma_k(n) pooled over all seeds, or null for
  // a state the simulation never visited.
  sigmaSim: (number | null)[][];
  n: number;
}

export function aggregateLagRuns(
  runs: LagSimulationResult[],
): LagReplicationSummary {
  const numClasses = runs[0].classBlocking.length;
  const numStates = runs[0].q.length;

  const qStats = runs[0].q.map((_, n) => meanAndStdev(runs.map((r) => r.q[n])));
  const blockingStats = Array.from({ length: numClasses }, (_, k) =>
    meanAndStdev(runs.map((r) => r.classBlocking[k])),
  );
  const totalFor = (pick: (r: LagSimulationResult) => number[]) =>
    Array.from({ length: numClasses }, (_, k) =>
      runs.reduce((sum, r) => sum + pick(r)[k], 0),
    );
  const sigmaSim = Array.from({ length: numClasses }, (_, k) =>
    Array.from({ length: numStates }, (_, n) => {
      const timeInN = runs.reduce((sum, r) => sum + r.q[n], 0);
      if (timeInN === 0) return null;
      const timeFit = runs.reduce((sum, r) => sum + r.fitFraction[k][n], 0);
      return timeFit / timeInN;
    }),
  );

  return {
    qMean: qStats.map((s) => s.mean),
    qStdev: qStats.map((s) => s.stdev),
    qCi95: qStats.map((s) => confidenceHalfWidth95(s.stdev, runs.length)),
    utilization: runs.reduce((sum, r) => sum + r.utilization, 0) / runs.length,
    classBlockingMean: blockingStats.map((s) => s.mean),
    classBlockingStdev: blockingStats.map((s) => s.stdev),
    classBlockingCi95: blockingStats.map((s) =>
      confidenceHalfWidth95(s.stdev, runs.length),
    ),
    classOfferedTotal: totalFor((r) => r.classOffered),
    classAcceptedTotal: totalFor((r) => r.classAccepted),
    classBlockedTotal: totalFor((r) => r.classBlocked),
    sigmaSim,
    n: runs.length,
  };
}

export function replicateLagSimulation(
  seeds: number[],
  params: Omit<LagSimulationParams, "seed">,
): LagReplicationSummary {
  const runs = seeds.map((seed) => runLagSimulation({ ...params, seed }));
  return aggregateLagRuns(runs);
}

export interface LagAnalytical {
  q: number[];
  blocking: number[];
  // sigma[k][n] from Stasiak's combinatorial formula.
  sigma: number[][];
}

// Stasiak's recursion, unrounded, for comparison with the simulation.
export function lagAnalytical(
  subgroups: number,
  subgroupCapacity: number,
  serviceClasses: LagServiceClassParams[],
): LagAnalytical {
  const model = serviceClasses.map((c, i) => ({
    serviceClass: i + 1,
    bu: c.bu,
    incomingLoad_a: c.offeredLoad,
  }));
  const q = normaliseProbabilityValues(
    unnormalisedLARModel(subgroups, subgroupCapacity, model),
  );
  const sigma = serviceClasses.map((c) =>
    q.map((_, n) =>
      conditionalTransitionProbability(n, c.bu, subgroups, subgroupCapacity),
    ),
  );
  const blocking = sigma.map((row) =>
    q.reduce((sum, qn, n) => sum + qn * (1 - row[n]), 0),
  );
  return { q, blocking, sigma };
}
