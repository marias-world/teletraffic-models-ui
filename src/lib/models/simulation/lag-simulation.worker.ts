import { runLagSimulation, LagSimulationParams } from "./lag-simulation";

self.onmessage = (event: MessageEvent<LagSimulationParams>) => {
  const result = runLagSimulation(event.data);
  self.postMessage(result);
};
