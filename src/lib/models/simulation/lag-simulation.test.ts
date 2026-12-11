import { describe, it, expect } from "vitest";
import {
  runLagSimulation,
  replicateLagSimulation,
  lagAnalytical,
  LagHuntingStrategy,
  LagServiceClassParams,
} from "./lag-simulation";
import { recursiveErlangB } from "../erlang-b";
import { kaufmanRoberts } from "../kaufman-roberts/kaufman-roberts-formula";
import { callBlockingProbability } from "../kaufman-roberts/call-blocking-probability";

const twoClasses: LagServiceClassParams[] = [
  { bu: 1, offeredLoad: 1, serviceRate: 1 },
  { bu: 2, offeredLoad: 1, serviceRate: 1 },
];
const base = {
  subgroups: 2,
  subgroupCapacity: 5,
  serviceClasses: twoClasses,
  numCallsToSimulate: 50_000,
};

// Stasiak (1993) Fig. 3 system at a = 1.0 erlang per channel:
// k = 4, f = 30, t = 1, 2, 6, a1 : a2 : a3 = 6 : 2 : 1.
const fig3: LagServiceClassParams[] = [
  { bu: 1, offeredLoad: 45, serviceRate: 1 },
  { bu: 2, offeredLoad: 15, serviceRate: 1 },
  { bu: 6, offeredLoad: 7.5, serviceRate: 1 },
];

describe("runLagSimulation", () => {
  it("is deterministic for a given seed", () => {
    expect(runLagSimulation({ ...base, seed: 42 })).toEqual(
      runLagSimulation({ ...base, seed: 42 }),
    );
  });

  it("q has one entry per state 0..V and sums to 1", () => {
    const { q } = runLagSimulation({ ...base, seed: 7 });
    expect(q).toHaveLength(11);
    expect(q.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 9);
  });

  it("counts add up per class", () => {
    const run = runLagSimulation({ ...base, seed: 7 });
    twoClasses.forEach((_, k) => {
      expect(run.classAccepted[k] + run.classBlocked[k]).toBe(
        run.classOffered[k],
      );
    });
  });

  it("rejects an unknown hunting strategy and a call wider than a subgroup", () => {
    expect(() =>
      runLagSimulation({
        ...base,
        seed: 1,
        hunting: "worst-fit" as LagHuntingStrategy,
      }),
    ).toThrow(/hunting/);
    expect(() =>
      runLagSimulation({
        ...base,
        seed: 1,
        serviceClasses: [{ bu: 6, offeredLoad: 1, serviceRate: 1 }],
      }),
    ).toThrow(/subgroup capacity/);
  });

  it("with one subgroup there is nothing to choose: strategies that don't draw a random number give the same run", () => {
    const params = { ...base, subgroups: 1, seed: 5 };
    const sequential = runLagSimulation({ ...params, hunting: "sequential" });
    for (const hunting of ["modified", "best-fit", "power-of-two"] as const) {
      expect(runLagSimulation({ ...params, hunting })).toEqual(sequential);
    }
  });

  it("with one subgroup it matches Kaufman-Roberts", () => {
    const summary = replicateLagSimulation([1, 2, 3, 4], {
      ...base,
      subgroups: 1,
      subgroupCapacity: 10,
      numCallsToSimulate: 200_000,
    });
    const model = twoClasses.map((c, i) => ({
      serviceClass: i + 1,
      bu: c.bu,
      incomingLoad_a: c.offeredLoad,
    }));
    const kr = callBlockingProbability(10, model);
    const q = kaufmanRoberts(10, model);
    twoClasses.forEach((_, k) => {
      expect(summary.classBlockingMean[k]).toBeCloseTo(kr[`B_class_${k + 1}`], 3);
    });
    expect(summary.qMean[10]).toBeCloseTo(q["q(10)"], 3);
  });

  it("with only 1-b.u. calls hunting can't matter: blocking is Erlang-B with V servers", () => {
    const summary = replicateLagSimulation([1, 2, 3, 4], {
      subgroups: 2,
      subgroupCapacity: 5,
      serviceClasses: [{ bu: 1, offeredLoad: 8, serviceRate: 1 }],
      numCallsToSimulate: 200_000,
    });
    expect(summary.classBlockingMean[0]).toBeCloseTo(
      recursiveErlangB(10, 8).result,
      2,
    );
  });

  it("random hunting on Stasiak's Fig. 3 system agrees with the Python simulation", () => {
    // Python (sim_lag.py, 20 seeds x 200k calls): B3 = 0.3340 random,
    // 0.2842 best fit. Different random number generators, so compare
    // within a tolerance rather than exactly.
    const params = {
      subgroups: 4,
      subgroupCapacity: 30,
      serviceClasses: fig3,
      numCallsToSimulate: 200_000,
    };
    const random = replicateLagSimulation([1, 2, 3], { ...params, hunting: "random" });
    const bestFit = replicateLagSimulation([1, 2, 3], { ...params, hunting: "best-fit" });
    expect(Math.abs(random.classBlockingMean[2] - 0.334)).toBeLessThan(0.012);
    expect(Math.abs(bestFit.classBlockingMean[2] - 0.284)).toBeLessThan(0.012);
    expect(bestFit.classBlockingMean[2]).toBeLessThan(random.classBlockingMean[2]);
    expect(bestFit.classBlockingMean[0]).toBeGreaterThan(random.classBlockingMean[0]);
  });

  it("measures sigma from the subgroups: random hunting fits a 2-b.u. call less often than the formula assumes", () => {
    // 2 subgroups x 5 b.u. with 2 b.u. free (n = 8): the formula counts
    // (2,0), (0,2), (1,1) as equally likely, so sigma = 2/3. The Python
    // simulation measured about 0.45 with random hunting.
    const summary = replicateLagSimulation([1, 2, 3, 4], {
      ...base,
      numCallsToSimulate: 200_000,
    });
    const sim = summary.sigmaSim[1][8] as number;
    expect(sim).toBeGreaterThan(0.35);
    expect(sim).toBeLessThan(0.55);
    // States where the arrangement can't matter are exactly 0 or 1.
    expect(summary.sigmaSim[1][5]).toBe(1);
    expect(summary.sigmaSim[1][9]).toBe(0);
    expect(summary.sigmaSim[0][10]).toBe(0);
  });
});

describe("lagAnalytical", () => {
  it("matches the LAG spec values (blocking-probability.spec.ts)", () => {
    const one = lagAnalytical(2, 5, [{ bu: 2, offeredLoad: 1, serviceRate: 1 }]);
    expect(one.blocking[0]).toBeCloseTo(0.0071648, 7);
    const two = lagAnalytical(2, 5, twoClasses);
    expect(two.blocking[0]).toBeCloseTo(0.0036756, 7);
    expect(two.blocking[1]).toBeCloseTo(0.0203967, 7);
  });

  it("gives sigma = 2/3 for a 2-b.u. call with 2 b.u. free in 2 x 5", () => {
    const { sigma, q } = lagAnalytical(2, 5, twoClasses);
    expect(sigma[1][8]).toBeCloseTo(2 / 3, 12);
    expect(q.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
  });
});
