import type { LagHuntingStrategy } from "@/lib/models/simulation/lag-simulation";

// The two validation systems in Stasiak (1993), section 5. The paper plots
// blocking against a, the traffic offered to a single b.u.:
//   a = sum(a_i * t_i) / V
// With the traffic mix given as ratios m_i, each class's offered load is
//   a_i = m_i * a * V / sum(m_i * t_i).
export interface StasiakExample {
  figure: 3 | 4;
  label: string;
  subgroups: number;
  subgroupCapacity: number;
  bu: number[];
  mix: number[];
  loads: number[];
  // Hunting strategies the paper simulated for this figure.
  strategies: LagHuntingStrategy[];
  note: string;
}

export const STASIAK_EXAMPLES: StasiakExample[] = [
  {
    figure: 3,
    label: "Fig. 3: 4 × 30 b.u., calls of 1, 2 and 6 b.u., mix 6 : 2 : 1",
    subgroups: 4,
    subgroupCapacity: 30,
    bu: [1, 2, 6],
    mix: [6, 2, 1],
    loads: [0.6, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.3, 1.4, 1.5],
    strategies: ["random", "sequential", "modified"],
    note: "C = 5 × the widest call, the paper's condition for accurate results. The paper simulated random (×), sequential (■) and modified sequential (+) hunting.",
  },
  {
    figure: 4,
    label:
      "Fig. 4: 5 × 30 b.u., calls of 1, 2, 6, 12 and 18 b.u., mix 36 : 18 : 6 : 3 : 2",
    subgroups: 5,
    subgroupCapacity: 30,
    bu: [1, 2, 6, 12, 18],
    mix: [36, 18, 6, 3, 2],
    loads: [0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.3, 1.4],
    strategies: ["random"],
    note: "C is less than 2 × the widest call, well outside the paper's condition. The paper reports at most 15% error for the three widest classes. It doesn't say which hunting strategy it simulated; random is closest to the recursion's assumptions.",
  },
];

export function stasiakClassLoads(
  example: StasiakExample,
  aPerBu: number,
): number[] {
  const totalCapacity = example.subgroups * example.subgroupCapacity;
  const weighted = example.mix.reduce((sum, m, i) => sum + m * example.bu[i], 0);
  const scale = (aPerBu * totalCapacity) / weighted;
  return example.mix.map((m) => Number((m * scale).toFixed(6)));
}
