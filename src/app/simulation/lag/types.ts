import type {
  LagHuntingStrategy,
  LagReplicationSummary,
  LagServiceClassParams,
  LagSimulationResult,
} from "@/lib/models/simulation/lag-simulation";
import type {
  ServiceDistribution,
  ServiceDistributionParams,
} from "@/lib/models/simulation/service-time-distributions";

export interface LagOutput {
  summary: LagReplicationSummary;
  runs: LagSimulationResult[];
  seeds: number[];
  subgroups: number;
  subgroupCapacity: number;
  hunting: LagHuntingStrategy;
  callsPerSeed: number;
  serviceDist: ServiceDistribution;
  serviceDistParams: ServiceDistributionParams;
  classes: LagServiceClassParams[];
  analyticalQ: number[];
  analyticalBlocking: number[];
  analyticalSigma: number[][];
  elapsedMs: number;
}
