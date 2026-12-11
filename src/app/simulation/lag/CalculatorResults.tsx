"use client";

import { useRef, useState } from "react";
import { InlineMath } from "react-katex";
import QComparisonChart from "@/components/QComparisonChart";
import { downloadBlob, downloadSvgAsPng } from "@/lib/download";
import { LAG_HUNTING_STRATEGIES } from "@/lib/models/simulation/lag-simulation";
import { buildLagResultsCsv } from "./resultsCsv";
import { sigmaRowsForClass } from "./sigmaRows";
import type { LagOutput } from "./types";

const MAX_STATES_WITH_CHART_LABELS = 12;

const TABLE = "w-full text-sm border-separate border-spacing-y-1";
const HEAD = "text-xs text-slate-400 tracking-wider";

function classLabel(k: number, bu: number, load: number) {
  return `Class ${k + 1} (b=${bu}, a=${load})`;
}

function relativeDifference(analytical: number, simulated: number) {
  if (simulated === 0) return "n/a";
  const pct = ((analytical - simulated) / simulated) * 100;
  return `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%`;
}

export default function CalculatorResults({ output }: { output: LagOutput }) {
  const chartRef = useRef<SVGSVGElement>(null);
  const [pngError, setPngError] = useState("");

  const {
    summary,
    seeds,
    subgroups,
    subgroupCapacity,
    hunting,
    classes,
    analyticalQ,
    analyticalBlocking,
    elapsedMs,
  } = output;

  const totalCapacity = subgroups * subgroupCapacity;
  const showChartLabels = totalCapacity <= MAX_STATES_WITH_CHART_LABELS;
  const huntingLabel =
    LAG_HUNTING_STRATEGIES.find((h) => h.value === hunting)?.label ?? hunting;
  const analyticalUtilisation =
    analyticalQ.reduce((sum, qn, n) => sum + n * qn, 0) / totalCapacity;
  const wideClasses = classes
    .map((c, k) => ({ c, k }))
    .filter(({ c }) => c.bu > 1);

  const downloadChartAsPng = () => {
    const node = chartRef.current;
    if (!node) return;
    setPngError("");
    downloadSvgAsPng(node, "lag-q-comparison.png").catch((e: Error) =>
      setPngError(e.message),
    );
  };

  return (
    <div className="space-y-6 pt-2 border-t border-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-400">
          {subgroups} × {subgroupCapacity} b.u., {huntingLabel.toLowerCase()}{" "}
          hunting. Seeds used:{" "}
          <span className="font-mono">{seeds.join(", ")}</span>
        </p>
        <div className="flex gap-3">
          <button
            onClick={() =>
              downloadBlob(
                "lag-simulation-results.csv",
                buildLagResultsCsv(output),
                "text/csv;charset=utf-8;",
              )
            }
            className="text-xs font-medium text-sky-600 hover:text-sky-700 hover:underline"
          >
            Download results as CSV
          </button>
          <button
            onClick={downloadChartAsPng}
            className="text-xs font-medium text-sky-600 hover:text-sky-700 hover:underline"
          >
            Download chart as PNG
          </button>
        </div>
      </div>

      {pngError && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {pngError}
        </p>
      )}

      <div className="space-y-2">
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
          <QComparisonChart
            ref={chartRef}
            qMean={summary.qMean}
            analyticalQ={analyticalQ}
            qCi95={summary.qCi95}
            xAxisLabel="state n (busy b.u. in the whole group)"
            showValueLabels={showChartLabels}
          />
        </div>
        {!showChartLabels && (
          <p className="text-xs text-slate-400">
            Value labels are hidden above {MAX_STATES_WITH_CHART_LABELS} b.u. in
            total so they stay readable; the exact values are in the q(n) table
            below.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-center space-y-1">
          <p className="text-xs text-slate-400 uppercase tracking-wider">
            Utilisation
          </p>
          <p className="text-lg font-bold text-slate-600 font-mono">
            {summary.utilization.toFixed(7)}
          </p>
          <p className="text-xs text-slate-400">
            average busy b.u. / V; recursion:{" "}
            <span className="font-mono">
              {analyticalUtilisation.toFixed(7)}
            </span>
          </p>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-center space-y-1">
          <p className="text-xs text-slate-400 uppercase tracking-wider">
            Wall-clock time (this run)
          </p>
          <p className="text-lg font-bold text-slate-600 font-mono">
            {(elapsedMs / 1000).toFixed(3)}s
          </p>
          <p className="text-xs text-slate-400">
            real time the browser took to run all {summary.n} seeds in parallel
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-sm text-slate-700">
          Call blocking probability per service class
        </h3>
        <p className="text-xs text-slate-400">
          &ldquo;±&rdquo; is the standard deviation across the {summary.n}{" "}
          seeds. &ldquo;Difference&rdquo; is how far the recursion is from the
          simulation, relative to the simulated value; a * marks a recursion
          value outside the simulation&apos;s 95% confidence interval. Call
          counts are summed across all seeds, after warm-up.
        </p>
        <div className="overflow-x-auto">
          <table className={TABLE}>
            <thead>
              <tr className={HEAD}>
                <th className="text-left px-2">Class</th>
                <th className="text-left px-2">Simulated</th>
                <th className="text-left px-2">95% CI</th>
                <th className="text-left px-2">Recursion</th>
                <th className="text-right px-2">Difference</th>
                <th className="text-right px-2">Offered</th>
                <th className="text-right px-2">Blocked</th>
              </tr>
            </thead>
            <tbody>
              {classes.map((c, k) => {
                const mean = summary.classBlockingMean[k];
                const half = summary.classBlockingCi95[k];
                const analytical = analyticalBlocking[k];
                const outside =
                  analytical < mean - half || analytical > mean + half;
                return (
                  <tr key={k} className="bg-white">
                    <td className="px-2 py-1.5 text-slate-500 whitespace-nowrap">
                      {classLabel(k, c.bu, c.offeredLoad)}
                    </td>
                    <td className="px-2 py-1.5 font-mono text-slate-700 whitespace-nowrap">
                      {mean.toFixed(7)}{" "}
                      <span className="text-slate-400">
                        (± {summary.classBlockingStdev[k].toFixed(7)})
                      </span>
                    </td>
                    <td className="px-2 py-1.5 font-mono text-slate-500 whitespace-nowrap">
                      [{(mean - half).toFixed(7)}, {(mean + half).toFixed(7)}]
                    </td>
                    <td className="px-2 py-1.5 font-mono text-slate-500 whitespace-nowrap">
                      {analytical.toFixed(7)}
                      {outside ? " *" : ""}
                    </td>
                    <td className="px-2 py-1.5 font-mono text-slate-500 text-right">
                      {relativeDifference(analytical, mean)}
                    </td>
                    <td className="px-2 py-1.5 font-mono text-slate-500 text-right">
                      {summary.classOfferedTotal[k].toLocaleString()}
                    </td>
                    <td className="px-2 py-1.5 font-mono text-slate-500 text-right">
                      {summary.classBlockedTotal[k].toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm text-slate-700">
          <InlineMath math="\sigma_k(n)" />: chance a call fits when n b.u. are
          busy
        </h3>
        <p className="text-xs text-slate-400">
          Simulated: share of the time in state <InlineMath math="n" /> during
          which some subgroup had room for the call. Recursion: Stasiak&apos;s
          formula, which counts every arrangement of the free b.u. as equally
          likely. Only states where the arrangement matters are listed;
          elsewhere both are exactly 0 or 1. A dash means the simulation never
          reached that state.
        </p>
        {wideClasses.length === 0 && (
          <p className="text-sm text-slate-500">
            Every class needs 1 b.u., so a call fits whenever any b.u. is free
            and <InlineMath math="\sigma" /> is always 0 or 1. Add a class with{" "}
            <InlineMath math="b > 1" /> to see the difference.
          </p>
        )}
        {wideClasses.map(({ c, k }) => {
          const rows = sigmaRowsForClass(output, k);
          return (
            <div key={k} className="space-y-1">
              <p className="text-xs text-slate-500">
                {classLabel(k, c.bu, c.offeredLoad)}
              </p>
              <div className="max-h-72 overflow-auto">
                <table className={TABLE}>
                  <thead>
                    <tr className={HEAD}>
                      <th className="text-left px-2 sticky top-0 bg-white">
                        State n
                      </th>
                      <th className="text-left px-2 sticky top-0 bg-white">
                        Time in n
                      </th>
                      <th className="text-left px-2 sticky top-0 bg-white">
                        Simulated
                      </th>
                      <th className="text-left px-2 sticky top-0 bg-white">
                        Recursion
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map(({ n, timeShare, simulated, formula }) => (
                      <tr key={n} className="bg-white">
                        <td className="px-2 py-1.5 text-slate-500">{n}</td>
                        <td className="px-2 py-1.5 font-mono text-slate-500">
                          {timeShare.toFixed(6)}
                        </td>
                        <td className="px-2 py-1.5 font-mono text-slate-700">
                          {simulated === null ? "–" : simulated.toFixed(5)}
                        </td>
                        <td className="px-2 py-1.5 font-mono text-slate-500">
                          {formula.toFixed(5)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>

      <div className="space-y-2">
        <h3 className="text-sm text-slate-700">
          q(n): fraction of time with n b.u. busy in the whole group
        </h3>
        <p className="text-xs text-slate-400">
          &ldquo;±&rdquo; is the standard deviation of that state&apos;s
          estimate across the {summary.n} seeds.
        </p>
        <div className="max-h-96 overflow-auto">
          <table className={TABLE}>
            <thead>
              <tr className={HEAD}>
                <th className="text-left px-2 sticky top-0 bg-white">
                  State n
                </th>
                <th className="text-left px-2 sticky top-0 bg-white">
                  Simulated q(n)
                </th>
                <th className="text-left px-2 sticky top-0 bg-white">
                  Recursion q(n)
                </th>
              </tr>
            </thead>
            <tbody>
              {summary.qMean.map((qn, n) => (
                <tr key={n} className="bg-white">
                  <td className="px-2 py-1.5 text-slate-500">{n}</td>
                  <td className="px-2 py-1.5 font-mono text-slate-700 whitespace-nowrap">
                    {qn.toFixed(7)}{" "}
                    <span className="text-slate-400">
                      (± {summary.qStdev[n].toFixed(7)})
                    </span>
                  </td>
                  <td className="px-2 py-1.5 font-mono text-slate-500">
                    {analyticalQ[n].toFixed(7)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
