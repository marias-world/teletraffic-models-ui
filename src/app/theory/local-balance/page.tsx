import Link from "next/link";
import { BlockMath, InlineMath } from "react-katex";
import "katex/dist/katex.min.css";
import LocalBalance from "./LocalBalance";

const LINK = "text-sky-600 hover:underline font-medium";

export default function LocalBalancePage() {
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
              <span className="text-slate-400">Theory</span>
              {" / "}
              <span className="text-slate-700">Local balance</span>
            </p>
            <h1 className="text-3xl font-bold text-slate-800">
              Local balance and reversibility
            </h1>
          </div>

          <section className="space-y-4">
            <h2 className="text-xl text-slate-700">
              Global balance and local balance
            </h2>
            <p className="text-slate-600 leading-relaxed text-sm">
              In equilibrium every Markov chain satisfies{" "}
              <em>global balance</em>: draw a ring round one state, and the
              total flow into it equals the total flow out (see{" "}
              <Link href="/theory/markov-chains" className={LINK}>
                Markov chains
              </Link>
              ). With <InlineMath math="q(x,y)" /> the rate from state x to
              state y, that gives one equation per state:
            </p>
            <div className="overflow-x-auto py-1">
              <BlockMath math="\sum_{y \ne x} p(y)\, q(y,x) \;=\; p(x) \sum_{y \ne x} q(x,y)" />
            </div>
            <p className="text-slate-600 leading-relaxed text-sm">
              <em>Local balance</em> looks at one link between two neighbouring
              states at a time, and needs the flow across it one way to equal
              the flow back:
            </p>
            <div className="overflow-x-auto py-1">
              <BlockMath math="p(x)\, q(x,y) \;=\; p(y)\, q(y,x)" />
            </div>
            <p className="text-slate-600 leading-relaxed text-sm">
              If every link balances, adding up the links round a state gives
              that state&apos;s global balance equation, so local balance
              implies global balance. The reverse does not hold. A chain whose
              links all balance is called <em>reversible</em>: run backwards in
              time, it looks the same as run forwards. The Kaufman-Roberts
              recursion and Stasiak&apos;s{" "}
              <Link href="/limited-availability-group" className={LINK}>
                LAG recursion
              </Link>{" "}
              are both built on local balance. For the EMLM it holds exactly;
              for the LAG it does not, which is one reason the{" "}
              <Link href="/simulation/lag" className={LINK}>
                LAG simulation
              </Link>{" "}
              drifts from the recursion.
            </p>
          </section>

          <LocalBalance />

          <section className="space-y-4">
            <h2 className="text-xl text-slate-700">References</h2>
            <div className="space-y-3">
              <p className="text-sm text-slate-600 leading-relaxed">
                M. Stasiak.{" "}
                <em>
                  &quot;Blocking probability in a limited-availability group
                  carrying mixture of different multichannel traffic
                  streams.&quot;
                </em>{" "}
                Annales des Télécommunications, vol. 48, no. 1–2, pp. 71–76,
                1993. DOI:{" "}
                <a
                  href="https://doi.org/10.1007/BF03005233"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sky-600 hover:underline"
                >
                  10.1007/BF03005233
                </a>
              </p>
              <p className="text-xs text-slate-400 leading-relaxed">
                Equation (3), the local balance assumption behind the LAG
                recursion.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
