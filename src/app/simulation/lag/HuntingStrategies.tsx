import { LAG_HUNTING_STRATEGIES } from "@/lib/models/simulation/lag-simulation";

const EXAMPLE: { subgroup: number; busy: number; free: number }[] = [
  { subgroup: 1, busy: 3, free: 1 },
  { subgroup: 2, busy: 1, free: 3 },
  { subgroup: 3, busy: 0, free: 4 },
  { subgroup: 4, busy: 2, free: 2 },
];

const PICKS: { strategy: string; pick: string }[] = [
  { strategy: "Random", pick: "2, 3 or 4, each with probability 1/3" },
  { strategy: "Sequential", pick: "2, the lowest-numbered with room" },
  { strategy: "Best fit", pick: "4, the fewest free b.u. that still fit" },
  {
    strategy: "Power of two",
    pick: "two of 2, 3 and 4 at random, then the fuller of the two",
  },
];

export default function HuntingStrategies() {
  return (
    <section className="space-y-4">
      <h2 className="text-xl text-slate-700">2. Hunting strategies</h2>
      <p className="text-slate-600 leading-relaxed text-sm">
        Whenever several subgroups have room for a call, the simulation needs a
        rule for picking one. That rule is the hunting strategy. It doesn&apos;t
        change whether a call is accepted at the moment it arrives, but it
        changes how the free b.u. end up spread across subgroups, and so which
        later calls fit.
      </p>

      <div className="overflow-x-auto">
        <table className="w-full text-sm border-separate border-spacing-y-1">
          <thead>
            <tr className="text-xs text-slate-400 tracking-wider">
              <th className="text-left px-2">Strategy</th>
              <th className="text-left px-2">Which subgroup with room</th>
            </tr>
          </thead>
          <tbody>
            {LAG_HUNTING_STRATEGIES.map(({ value, label, description }) => (
              <tr key={value} className="bg-slate-50">
                <td className="px-2 py-1.5 text-slate-700 whitespace-nowrap">
                  {label}
                </td>
                <td className="px-2 py-1.5 text-slate-600">{description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
        <p className="text-sm text-slate-700">
          Example: 4 subgroups of 4 b.u., a call needing 2 b.u. arrives
        </p>
        <div className="space-y-1.5">
          {EXAMPLE.map(({ subgroup, busy, free }) => (
            <div key={subgroup} className="flex items-center gap-3 text-sm">
              <span className="w-24 text-slate-500">Subgroup {subgroup}</span>
              <span className="flex gap-1" aria-hidden="true">
                {Array.from({ length: busy + free }, (_, i) => (
                  <span
                    key={i}
                    className={`w-5 h-5 rounded border ${
                      i < busy
                        ? "bg-slate-500 border-slate-500"
                        : "bg-white border-slate-300"
                    }`}
                  />
                ))}
              </span>
              <span className="text-slate-500">
                {free} free{free >= 2 ? ", has room" : ", too few"}
              </span>
            </div>
          ))}
        </div>
        <ul className="text-sm text-slate-600 space-y-1">
          {PICKS.map(({ strategy, pick }) => (
            <li key={strategy}>
              <span className="text-slate-700">{strategy}</span>: {pick}
            </li>
          ))}
        </ul>
      </div>

      <p className="text-slate-600 leading-relaxed text-sm">
        Random hunting spreads calls around, so the free b.u. are often split
        into small gaps. It is the strategy closest to the recursion&apos;s
        assumption that every arrangement of free b.u. is equally likely, and
        the recursion fits it best. Sequential, modified sequential, best fit
        and power of two pack calls together and keep whole subgroups free for
        wide calls: wide calls are blocked less, and narrow calls more, because
        the group is full more often. On Stasiak&apos;s Fig. 3 system (
        <span className="font-mono">ℓ = 4</span>,{" "}
        <span className="font-mono">C = 30</span>, calls of 1, 2 and 6 b.u., 1
        erlang per b.u.), blocking of the 6-b.u. class went from 0.331 with
        random hunting to 0.309 with sequential and 0.283 with best fit.
      </p>
    </section>
  );
}
