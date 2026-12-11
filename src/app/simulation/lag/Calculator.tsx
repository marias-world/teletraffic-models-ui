"use client";

import { useRef, useState } from "react";
import { InlineMath } from "react-katex";
import {
  aggregateLagRuns,
  LAG_HUNTING_STRATEGIES,
  lagAnalytical,
  LagHuntingStrategy,
  LagServiceClassParams,
  LagSimulationParams,
  LagSimulationResult,
} from "@/lib/models/simulation/lag-simulation";
import {
  DEFAULT_SERVICE_DIST_PARAM_INPUTS,
  DEFAULT_SERVICE_DIST_PARAMS,
  parseServiceDistParams,
  SERVICE_DISTRIBUTIONS,
  ServiceDistribution,
  ServiceDistributionParamInputs,
  ServiceDistributionParams,
} from "@/lib/models/simulation/service-time-distributions";
import { DEFAULT_SEEDS } from "@/lib/models/simulation/seeds";
import {
  SelectedDistributionNote,
  ServiceDistributionParamControls,
} from "@/components/HoldingTimeDistributions";
import CalculatorResults from "./CalculatorResults";
import { STASIAK_EXAMPLES, stasiakClassLoads } from "./stasiakExamples";
import type { LagOutput } from "./types";

function runInWorker(
  params: LagSimulationParams,
): Promise<LagSimulationResult> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(
      new URL(
        "../../../lib/models/simulation/lag-simulation.worker.ts",
        import.meta.url,
      ),
    );
    worker.onmessage = (event: MessageEvent<LagSimulationResult>) => {
      resolve(event.data);
      worker.terminate();
    };
    worker.onerror = (event) => {
      const message = event.message?.replace(/^(Uncaught )?(\w*Error: )?/, "");
      reject(new Error(message || "Worker failed"));
      worker.terminate();
    };
    worker.postMessage(params);
  });
}

const MAX_SUBGROUPS = 10;
const MAX_SUBGROUP_CAPACITY = 50;
const MAX_CLASSES = 5;
const MAX_OFFERED_LOAD = 200;
const MAX_SERVICE_RATE = 50;
const MAX_CALLS_PER_SEED = 10_000_000;
const MAX_SEEDS = DEFAULT_SEEDS.length;

interface ClassRow {
  id: number;
  bu: string;
  load: string;
  rate: string;
}

const INPUT = "w-full border border-slate-300 rounded-lg px-2 py-1.5 text-sm";
const LABEL = "block text-xs font-medium text-slate-600 mb-1";

function arrivalRateLabel(row: ClassRow) {
  const load = Number(row.load);
  const rate = Number(row.rate);
  if (!row.load || !row.rate || isNaN(load) || isNaN(rate)) return "…";
  return (load * rate).toFixed(2);
}

const EXAMPLE_CALLS_PER_SEED = "300000";
const EXAMPLE_SEEDS = "10";

export default function Calculator() {
  const [subgroups, setSubgroups] = useState("2");
  const [subgroupCapacity, setSubgroupCapacity] = useState("5");
  const [hunting, setHunting] = useState<LagHuntingStrategy>("random");
  const [rows, setRows] = useState<ClassRow[]>([
    { id: 1, bu: "1", load: "1", rate: "1" },
    { id: 2, bu: "2", load: "1", rate: "1" },
  ]);
  const [callsPerSeed, setCallsPerSeed] = useState("500000");
  const [numSeeds, setNumSeeds] = useState(String(MAX_SEEDS));
  const [serviceDist, setServiceDist] =
    useState<ServiceDistribution>("exponential");
  const [distInputs, setDistInputs] = useState<ServiceDistributionParamInputs>(
    DEFAULT_SERVICE_DIST_PARAM_INPUTS,
  );
  const distParsed = parseServiceDistParams(distInputs, serviceDist);
  const shownDistParams = distParsed.error
    ? DEFAULT_SERVICE_DIST_PARAMS
    : distParsed.params;
  const updateDistParam = (
    field: keyof ServiceDistributionParams,
    value: string,
  ) => setDistInputs((current) => ({ ...current, [field]: value }));

  const [output, setOutput] = useState<LagOutput | null>(null);
  const [error, setError] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const nextRowId = useRef(3);
  const [exampleFigure, setExampleFigure] = useState<3 | 4>(3);
  const [exampleLoad, setExampleLoad] = useState("1");
  const [exampleHunting, setExampleHunting] =
    useState<LagHuntingStrategy>("random");
  const example =
    STASIAK_EXAMPLES.find((e) => e.figure === exampleFigure) ??
    STASIAK_EXAMPLES[0];

  const updateRow = (
    id: number,
    field: "bu" | "load" | "rate",
    value: string,
  ) =>
    setRows((current) =>
      current.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );

  const addRow = () => {
    if (rows.length >= MAX_CLASSES) return;
    const id = nextRowId.current++;
    setRows((current) => [...current, { id, bu: "1", load: "1", rate: "1" }]);
  };

  const removeRow = (id: number) =>
    setRows((current) =>
      current.length <= 1 ? current : current.filter((row) => row.id !== id),
    );

  const chooseExampleFigure = (figure: 3 | 4) => {
    const next = STASIAK_EXAMPLES.find((e) => e.figure === figure);
    if (!next) return;
    setExampleFigure(figure);
    setExampleLoad("1");
    setExampleHunting(next.strategies[0]);
  };

  const loadExample = () => {
    const loads = stasiakClassLoads(example, Number(exampleLoad));
    setSubgroups(String(example.subgroups));
    setSubgroupCapacity(String(example.subgroupCapacity));
    setRows(
      example.bu.map((bu, i) => ({
        id: i + 1,
        bu: String(bu),
        load: String(loads[i]),
        rate: "1",
      })),
    );
    nextRowId.current = example.bu.length + 1;
    setHunting(exampleHunting);
    setServiceDist("exponential");
    setCallsPerSeed(EXAMPLE_CALLS_PER_SEED);
    setNumSeeds(EXAMPLE_SEEDS);
    setOutput(null);
    setError("");
  };

  const seedsPreview = (() => {
    const n = Number(numSeeds);
    if (!numSeeds || isNaN(n) || n <= 0 || !Number.isInteger(n)) return null;
    return DEFAULT_SEEDS.slice(0, Math.min(n, MAX_SEEDS));
  })();

  const validateInputs = () => {
    const ell = Number(subgroups);
    const c = Number(subgroupCapacity);
    const calls = Number(callsPerSeed);
    const seeds = Number(numSeeds);

    if (
      !subgroups ||
      !Number.isInteger(ell) ||
      ell <= 0 ||
      ell > MAX_SUBGROUPS
    ) {
      setError(
        `Number of subgroups must be a whole number between 1 and ${MAX_SUBGROUPS}.`,
      );
      return null;
    }
    if (
      !subgroupCapacity ||
      !Number.isInteger(c) ||
      c <= 0 ||
      c > MAX_SUBGROUP_CAPACITY
    ) {
      setError(
        `Subgroup capacity must be a whole number between 1 and ${MAX_SUBGROUP_CAPACITY} b.u.`,
      );
      return null;
    }

    const classes: LagServiceClassParams[] = [];
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const label = `Class ${i + 1}`;
      const bu = Number(row.bu);
      const load = Number(row.load);
      const rate = Number(row.rate);

      if (!row.bu || !Number.isInteger(bu) || bu < 1 || bu > c) {
        setError(
          `${label}: b.u. per call must be a whole number between 1 and the subgroup capacity (${c}), because a call has to fit inside one subgroup.`,
        );
        return null;
      }
      if (!row.load || isNaN(load) || load <= 0 || load > MAX_OFFERED_LOAD) {
        setError(
          `${label}: offered load must be a positive number, up to ${MAX_OFFERED_LOAD}.`,
        );
        return null;
      }
      if (!row.rate || isNaN(rate) || rate <= 0 || rate > MAX_SERVICE_RATE) {
        setError(
          `${label}: service rate must be a positive number, up to ${MAX_SERVICE_RATE}.`,
        );
        return null;
      }
      classes.push({ bu, offeredLoad: load, serviceRate: rate });
    }

    if (
      !callsPerSeed ||
      isNaN(calls) ||
      calls <= 0 ||
      calls > MAX_CALLS_PER_SEED
    ) {
      setError(
        `Calls per seed must be a positive number, up to ${MAX_CALLS_PER_SEED.toLocaleString()}.`,
      );
      return null;
    }
    if (
      !numSeeds ||
      isNaN(seeds) ||
      seeds < 2 ||
      !Number.isInteger(seeds) ||
      seeds > MAX_SEEDS
    ) {
      setError(
        `Number of seeds must be a whole number between 2 and ${MAX_SEEDS}.`,
      );
      return null;
    }

    return { ell, c, classes, calls, seeds };
  };

  const runModel = async () => {
    setError("");
    setOutput(null);

    const inputs = validateInputs();
    if (!inputs) return;
    const { ell, c, classes, calls, seeds } = inputs;

    if (distParsed.error) {
      setError(distParsed.error);
      return;
    }

    setIsRunning(true);

    try {
      const seedList = DEFAULT_SEEDS.slice(0, seeds);
      const startTime = performance.now();
      const runs = await Promise.all(
        seedList.map((seed) =>
          runInWorker({
            subgroups: ell,
            subgroupCapacity: c,
            serviceClasses: classes,
            numCallsToSimulate: calls,
            seed,
            hunting,
            serviceDist,
            serviceDistParams: distParsed.params,
          }),
        ),
      );
      const elapsedMs = performance.now() - startTime;
      const analytical = lagAnalytical(ell, c, classes);

      setOutput({
        summary: aggregateLagRuns(runs),
        runs,
        seeds: seedList,
        subgroups: ell,
        subgroupCapacity: c,
        hunting,
        callsPerSeed: calls,
        serviceDist,
        serviceDistParams: distParsed.params,
        classes,
        analyticalQ: analytical.q,
        analyticalBlocking: analytical.blocking,
        analyticalSigma: analytical.sigma,
        elapsedMs,
      });
    } catch (e) {
      setError(`Simulation failed: ${e instanceof Error ? e.message : e}`);
    } finally {
      setIsRunning(false);
    }
  };

  const selectedHunting = LAG_HUNTING_STRATEGIES.find(
    (h) => h.value === hunting,
  );

  return (
    <section className="space-y-4">
      <h2 className="text-xl text-slate-700">
        4. Try it: run the simulation yourself
      </h2>
      <p className="text-slate-600 leading-relaxed text-sm">
        This runs the simulation described above in your browser and compares it
        with the LAG recursion. Set up the subgroups and service classes, choose
        a hunting strategy, and compare the simulated occupancy distribution,
        per-class blocking and <InlineMath math="\sigma_k(n)" /> with the
        recursion&apos;s values.
      </p>

      <div className="bg-sky-50 border border-sky-200 rounded-xl p-4 space-y-3">
        <p className="text-sm text-slate-700">
          Examples from Stasiak&apos;s paper
        </p>
        <p className="text-xs text-slate-600 leading-relaxed">
          Section 5 of the paper (see References) checks the recursion against
          simulation on two systems and plots blocking against{" "}
          <InlineMath math="a" />, the traffic offered to a single b.u. Pick a
          figure, a value of <InlineMath math="a" /> from its x-axis and a
          hunting strategy, load the example and run it. Then compare at that{" "}
          <InlineMath math="a" />: the Recursion column with the paper&apos;s
          solid lines, and the Simulated column with its markers for the same
          strategy.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className={LABEL}>Figure</label>
            <select
              value={exampleFigure}
              onChange={(e) =>
                chooseExampleFigure(Number(e.target.value) as 3 | 4)
              }
              className={INPUT}
            >
              {STASIAK_EXAMPLES.map((e) => (
                <option key={e.figure} value={e.figure}>
                  Fig. {e.figure}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={LABEL}>
              Traffic per b.u. <InlineMath math="a" /> (erlangs)
            </label>
            <select
              value={exampleLoad}
              onChange={(e) => setExampleLoad(e.target.value)}
              className={INPUT}
            >
              {example.loads.map((a) => (
                <option key={a} value={String(a)}>
                  {a.toFixed(1)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={LABEL}>Hunting strategy</label>
            <select
              value={exampleHunting}
              onChange={(e) =>
                setExampleHunting(e.target.value as LagHuntingStrategy)
              }
              className={INPUT}
            >
              {example.strategies.map((value) => (
                <option key={value} value={value}>
                  {LAG_HUNTING_STRATEGIES.find((h) => h.value === value)
                    ?.label ?? value}
                </option>
              ))}
            </select>
          </div>
        </div>
        <p className="text-xs text-slate-500">
          {example.label}. {example.note}
        </p>
        <p className="text-xs text-slate-500">
          Class loads for this <InlineMath math="a" />:{" "}
          <span className="font-mono">
            {stasiakClassLoads(example, Number(exampleLoad))
              .map((l, i) => `a${i + 1} = ${l}`)
              .join(", ")}
          </span>
          . The example uses {Number(EXAMPLE_CALLS_PER_SEED).toLocaleString()}{" "}
          calls per seed and {EXAMPLE_SEEDS} seeds; raise them for tighter
          confidence intervals.
        </p>
        <button
          onClick={loadExample}
          className="text-sm font-medium text-sky-600 hover:text-sky-700 hover:underline"
        >
          Load this example
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div>
          <label className={LABEL}>
            Subgroups <InlineMath math="\ell" />
          </label>
          <input
            type="number"
            value={subgroups}
            onChange={(e) => setSubgroups(e.target.value)}
            min={1}
            max={MAX_SUBGROUPS}
            className={INPUT}
          />
        </div>
        <div>
          <label className={LABEL}>
            Capacity per subgroup <InlineMath math="C" /> (b.u.)
          </label>
          <input
            type="number"
            value={subgroupCapacity}
            onChange={(e) => setSubgroupCapacity(e.target.value)}
            min={1}
            max={MAX_SUBGROUP_CAPACITY}
            className={INPUT}
          />
        </div>
        <div>
          <label className={LABEL}>Calls / seed</label>
          <input
            type="number"
            value={callsPerSeed}
            onChange={(e) => setCallsPerSeed(e.target.value)}
            max={MAX_CALLS_PER_SEED}
            className={INPUT}
          />
        </div>
        <div>
          <label className={LABEL}>Seeds</label>
          <input
            type="number"
            value={numSeeds}
            onChange={(e) => setNumSeeds(e.target.value)}
            max={MAX_SEEDS}
            className={INPUT}
          />
        </div>
      </div>

      <div>
        <label className={LABEL}>Hunting strategy</label>
        <select
          value={hunting}
          onChange={(e) => setHunting(e.target.value as LagHuntingStrategy)}
          className={INPUT}
        >
          {LAG_HUNTING_STRATEGIES.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {selectedHunting && (
          <p className="text-xs text-slate-500 mt-1">
            {selectedHunting.description}
          </p>
        )}
      </div>

      <div>
        <label className={LABEL}>Holding-time distribution</label>
        <select
          value={serviceDist}
          onChange={(e) =>
            setServiceDist(e.target.value as ServiceDistribution)
          }
          className={INPUT}
        >
          {SERVICE_DISTRIBUTIONS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <div className="mt-2 space-y-2">
          <ServiceDistributionParamControls
            dist={serviceDist}
            inputs={distInputs}
            onChange={updateDistParam}
          />
        </div>
        <SelectedDistributionNote
          value={serviceDist}
          params={shownDistParams}
        />
        <p className="text-xs text-slate-400 mt-1">
          Every option keeps the mean holding time at{" "}
          <InlineMath math="1/\mu_k" />, so each class&apos;s offered load is
          unchanged; only the shape of the distribution differs.
        </p>
      </div>

      <div className="space-y-3">
        <p className="text-sm text-slate-700">Service classes</p>
        {rows.map((row, i) => (
          <div
            key={row.id}
            className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-700">Class {i + 1}</p>
              {rows.length > 1 && (
                <button
                  onClick={() => removeRow(row.id)}
                  className="text-xs font-medium text-red-600 hover:text-red-700 hover:underline"
                >
                  Remove
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className={LABEL}>
                  Bandwidth <InlineMath math="b" /> (b.u./call)
                </label>
                <input
                  type="number"
                  value={row.bu}
                  onChange={(e) => updateRow(row.id, "bu", e.target.value)}
                  min={1}
                  max={MAX_SUBGROUP_CAPACITY}
                  className={INPUT}
                />
              </div>
              <div>
                <label className={LABEL}>
                  Offered load <InlineMath math="a" /> (erlangs)
                </label>
                <input
                  type="number"
                  value={row.load}
                  onChange={(e) => updateRow(row.id, "load", e.target.value)}
                  step="0.1"
                  max={MAX_OFFERED_LOAD}
                  className={INPUT}
                />
              </div>
              <div>
                <label className={LABEL}>
                  Service rate <InlineMath math="\mu" />
                </label>
                <input
                  type="number"
                  value={row.rate}
                  onChange={(e) => updateRow(row.id, "rate", e.target.value)}
                  step="0.1"
                  max={MAX_SERVICE_RATE}
                  className={INPUT}
                />
              </div>
              <div>
                <label className={LABEL}>
                  Arrival rate <InlineMath math="\lambda = a \cdot \mu" />
                </label>
                <div className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-sm font-mono text-slate-500">
                  {arrivalRateLabel(row)}
                </div>
              </div>
            </div>
          </div>
        ))}
        <button
          onClick={addRow}
          disabled={rows.length >= MAX_CLASSES}
          className="text-sm font-medium text-sky-600 hover:text-sky-700 hover:underline disabled:opacity-50 disabled:no-underline disabled:cursor-not-allowed"
        >
          + Add a service class
          {rows.length >= MAX_CLASSES ? ` (max ${MAX_CLASSES})` : ""}
        </button>
      </div>

      <p className="text-xs text-slate-400">
        The seeds are a fixed list, not new random numbers each run. With{" "}
        {numSeeds || "N"} seeds this uses{" "}
        <span className="font-mono">
          {seedsPreview ? seedsPreview.join(", ") : "…"}
        </span>
        , so results are reproducible.
      </p>

      <p className="text-xs text-slate-400">
        Up to {MAX_SUBGROUPS} subgroups of up to {MAX_SUBGROUP_CAPACITY} b.u.,
        up to {MAX_CLASSES} classes, calls/seed ≤{" "}
        {MAX_CALLS_PER_SEED.toLocaleString()}, seeds between 2 and {MAX_SEEDS}.
        Calls/seed are counted across all classes together, so a class with a
        small offered load gets fewer of them and a noisier blocking estimate.
      </p>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <button
        onClick={runModel}
        disabled={isRunning}
        className="w-full bg-sky-500 hover:bg-sky-600 disabled:opacity-60 disabled:cursor-not-allowed text-white py-2 rounded-lg transition-colors duration-150"
      >
        {isRunning ? "Simulating…" : "Run Simulation"}
      </button>

      {output && <CalculatorResults output={output} />}
    </section>
  );
}
