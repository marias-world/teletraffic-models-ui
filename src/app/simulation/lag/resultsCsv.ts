import { describeServiceDistParams } from "@/lib/models/simulation/service-time-distributions";
import type { LagOutput } from "./types";

// Parameters, per-seed results, per-class summary, sigma and q(n) in one CSV,
// so the numbers can be charted in a spreadsheet.
export function buildLagResultsCsv(output: LagOutput): string {
  const {
    summary,
    runs,
    seeds,
    subgroups,
    subgroupCapacity,
    hunting,
    callsPerSeed,
    serviceDist,
    serviceDistParams,
    classes,
    analyticalQ,
    analyticalBlocking,
    analyticalSigma,
    elapsedMs,
  } = output;
  const totalCapacity = subgroups * subgroupCapacity;

  const lines: string[] = [];

  lines.push("Parameters");
  lines.push("parameter,value");
  lines.push(`subgroups,${subgroups}`);
  lines.push(`subgroupCapacity,${subgroupCapacity}`);
  lines.push(`totalCapacity,${totalCapacity}`);
  lines.push(`hunting,${hunting}`);
  lines.push(`callsPerSeed,${callsPerSeed}`);
  lines.push(`serviceDistribution,${serviceDist}`);
  for (const { name, value } of describeServiceDistParams(
    serviceDist,
    serviceDistParams,
  )) {
    lines.push(`${name},${value}`);
  }
  lines.push("");
  lines.push("class,bu,offeredLoad,serviceRate,arrivalRate");
  classes.forEach((c, k) => {
    lines.push(
      [
        k + 1,
        c.bu,
        c.offeredLoad,
        c.serviceRate,
        c.offeredLoad * c.serviceRate,
      ].join(","),
    );
  });

  lines.push("");
  lines.push("Per-seed results");
  lines.push(
    [
      "seed",
      "utilisation",
      ...classes.map((_, k) => `blocking(class ${k + 1})`),
      ...analyticalQ.map((_, n) => `q(${n})`),
    ].join(","),
  );
  seeds.forEach((seed, i) => {
    const run = runs[i];
    lines.push(
      [seed, run.utilization, ...run.classBlocking, ...run.q].join(","),
    );
  });

  lines.push("");
  lines.push("Per-class summary across seeds");
  lines.push(
    "class,bu,offeredLoad,blockingMean,blockingStdev,blockingCi95HalfWidth,recursionBlocking,offered,accepted,blocked",
  );
  classes.forEach((c, k) => {
    lines.push(
      [
        k + 1,
        c.bu,
        c.offeredLoad,
        summary.classBlockingMean[k],
        summary.classBlockingStdev[k],
        summary.classBlockingCi95[k],
        analyticalBlocking[k],
        summary.classOfferedTotal[k],
        summary.classAcceptedTotal[k],
        summary.classBlockedTotal[k],
      ].join(","),
    );
  });

  lines.push("");
  lines.push("Summary");
  lines.push("metric,value");
  lines.push(`n,${summary.n}`);
  lines.push(`utilisation,${summary.utilization}`);
  lines.push(`wallClockSeconds,${elapsedMs / 1000}`);

  lines.push("");
  lines.push("sigma_k(n): simulated vs recursion (empty = state never reached)");
  lines.push(
    [
      "state",
      ...classes.flatMap((_, k) => [
        `simulated(class ${k + 1})`,
        `recursion(class ${k + 1})`,
      ]),
    ].join(","),
  );
  for (let n = 0; n <= totalCapacity; n++) {
    lines.push(
      [
        n,
        ...classes.flatMap((_, k) => [
          summary.sigmaSim[k][n] ?? "",
          analyticalSigma[k][n],
        ]),
      ].join(","),
    );
  }

  lines.push("");
  lines.push("q(n): simulated (mean, stdev, 95% CI half-width) vs recursion");
  lines.push(
    "state,simulatedMean,simulatedStdev,simulatedCi95HalfWidth,recursion",
  );
  for (let n = 0; n <= totalCapacity; n++) {
    lines.push(
      [
        n,
        summary.qMean[n],
        summary.qStdev[n],
        summary.qCi95[n],
        analyticalQ[n],
      ].join(","),
    );
  }

  return lines.join("\n");
}
