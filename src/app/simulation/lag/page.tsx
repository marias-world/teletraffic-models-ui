import Link from "next/link";
import "katex/dist/katex.min.css";
import Overview from "./Overview";
import HuntingStrategies from "./HuntingStrategies";
import Orchestration from "./Orchestration";
import Calculator from "./Calculator";
import References from "./References";

export default function LagSimulationPage() {
  return (
    <div className="min-h-screen p-4 sm:p-10 bg-slate-100">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-white p-4 sm:p-8 rounded-xl shadow-md space-y-10">
          <div>
            <p className="text-sm text-slate-500 mb-2">
              <Link href="/" className="hover:underline">
                Home
              </Link>
              {" / "}
              <span>Simulation</span>
              {" / "}
              <span className="text-slate-700">LAG</span>
            </p>
            <h1 className="text-3xl font-bold text-slate-800">
              Discrete-event simulation: limited availability group (LAG)
            </h1>
            <p className="text-slate-500 text-sm mt-2">
              Several service classes sharing separate subgroups, with a choice
              of hunting strategy, compared with Stasiak&apos;s recursion.
            </p>
          </div>

          <Overview />
          <HuntingStrategies />
          <aside className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2">
            <p className="text-sm text-amber-900 font-medium">
              Local balance doesn&apos;t hold for a LAG
            </p>
            <p className="text-sm text-amber-800 leading-relaxed">
              Stasiak&apos;s recursion assumes local balance: between any two
              neighbouring states, the flow one way equals the flow back. In a
              LAG it doesn&apos;t. When a call fits in more than one subgroup,
              the hunting strategy decides where it goes, and on a loop of four
              states the flows no longer match. This is one reason the
              simulation and the recursion give different blocking.
            </p>
            <Link
              href="/theory/local-balance"
              className="inline-block text-sm text-sky-700 hover:underline font-medium"
            >
              Find out why local balance fails in a LAG →
            </Link>
          </aside>
          <Orchestration />
          <Calculator />
          <References />
        </div>
      </div>
    </div>
  );
}
