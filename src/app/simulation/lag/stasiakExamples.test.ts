import { describe, it, expect } from "vitest";
import { STASIAK_EXAMPLES, stasiakClassLoads } from "./stasiakExamples";
import { lagAnalytical } from "@/lib/models/simulation/lag-simulation";

const [fig3, fig4] = STASIAK_EXAMPLES;

describe("stasiakClassLoads", () => {
  it("gives the Fig. 3 loads used in the Python reproduction (a = 1.0)", () => {
    expect(stasiakClassLoads(fig3, 1.0)).toEqual([45, 15, 7.5]);
  });

  it("gives the Fig. 4 loads (a = 1.0): 30 erlangs of b.u. per class", () => {
    const loads = stasiakClassLoads(fig4, 1.0);
    expect(loads).toEqual([30, 15, 5, 2.5, 1.666667]);
  });

  it("keeps sum(a_i * t_i) / V equal to the chosen traffic per b.u.", () => {
    for (const ex of STASIAK_EXAMPLES) {
      for (const a of ex.loads) {
        const loads = stasiakClassLoads(ex, a);
        const perBu =
          loads.reduce((sum, l, i) => sum + l * ex.bu[i], 0) /
          (ex.subgroups * ex.subgroupCapacity);
        expect(perBu).toBeCloseTo(a, 5);
      }
    }
  });

  it("the recursion on these loads gives the paper's solid curves (values read from the Python reproduction)", () => {
    // math_lag.py on the same systems: Fig. 3 at a = 1.0 gives
    // B = 0.0086382, 0.0432620, 0.3284220; Fig. 4 at a = 1.4 gives
    // B1 = 0.0031, B2 = 0.0225, B5 = 0.898.
    const f3 = lagAnalytical(4, 30, stasiakClassLoads(fig3, 1.0).map((offeredLoad, i) => ({
      bu: fig3.bu[i], offeredLoad, serviceRate: 1,
    })));
    expect(f3.blocking[0]).toBeCloseTo(0.0086382, 6);
    expect(f3.blocking[1]).toBeCloseTo(0.043262, 6);
    expect(f3.blocking[2]).toBeCloseTo(0.328422, 6);

    const f4 = lagAnalytical(5, 30, stasiakClassLoads(fig4, 1.4).map((offeredLoad, i) => ({
      bu: fig4.bu[i], offeredLoad, serviceRate: 1,
    })));
    expect(f4.blocking[0]).toBeCloseTo(0.0031, 4);
    expect(f4.blocking[1]).toBeCloseTo(0.0225, 3);
    expect(f4.blocking[4]).toBeCloseTo(0.898, 3);
  });
});
