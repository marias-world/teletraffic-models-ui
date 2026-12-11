import type { LagOutput } from "./types";

export interface SigmaRow {
  n: number;
  timeShare: number;
  simulated: number | null;
  formula: number;
}

export function sigmaRowsForClass(output: LagOutput, k: number): SigmaRow[] {
  const { summary, analyticalSigma } = output;
  const rows: SigmaRow[] = [];
  analyticalSigma[k].forEach((formula, n) => {
    const simulated = summary.sigmaSim[k][n];
    const formulaCertain = formula === 0 || formula === 1;
    const simulatedAgrees = simulated === null || simulated === formula;
    if (formulaCertain && simulatedAgrees) return;
    rows.push({ n, timeShare: summary.qMean[n], simulated, formula });
  });
  return rows;
}
