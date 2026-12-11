import Link from "next/link";
import { InlineMath } from "react-katex";

export default function Overview() {
  return (
    <section className="space-y-4">
      <h2 className="text-xl text-slate-700">1. From EMLM to the LAG</h2>

      <p className="text-slate-600 leading-relaxed">
        In the{" "}
        <Link
          href="/simulation/emlm"
          className="text-sky-600 hover:underline font-medium"
        >
          EMLM simulation
        </Link>{" "}
        every call shares one link: a class-
        <InlineMath math="k" /> call is accepted if <InlineMath math="b_k" />{" "}
        b.u. are free anywhere on it. In a limited availability group (LAG) the
        capacity is split into <InlineMath math="\ell" /> separate subgroups of{" "}
        <InlineMath math="C" /> b.u. each, for example servers in a cluster or
        links in a bundle. A call has to fit inside <em>one</em> subgroup; it
        can&apos;t be split across two.
      </p>

      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
        <ul className="space-y-2 text-sm text-slate-600 leading-relaxed">
          <li>
            <span className="font-mono text-slate-700">Capacity</span>:{" "}
            <InlineMath math="\ell" /> subgroups of <InlineMath math="C" />{" "}
            b.u., so <InlineMath math="V = \ell \cdot C" /> b.u. in total.
          </li>
          <li>
            <span className="font-mono text-slate-700">Arrivals</span> and{" "}
            <span className="font-mono text-slate-700">holding times</span>: as
            in the EMLM, Poisson arrivals with rate{" "}
            <InlineMath math="\lambda_k" /> and mean holding time{" "}
            <InlineMath math="1/\mu_k" /> per class.
          </li>
          <li>
            <span className="font-mono text-slate-700">Admission</span>: a
            class-
            <InlineMath math="k" /> call is accepted if at least one subgroup
            has <InlineMath math="b_k" /> free b.u. Otherwise it is blocked,
            even when <InlineMath math="b_k" /> or more b.u. are free in total
            but scattered across subgroups.
          </li>
          <li>
            <span className="font-mono text-slate-700">Placement</span>: when
            more than one subgroup has room, a hunting strategy decides which
            one the call goes into (section 2).
          </li>
        </ul>
      </div>

      <p className="text-slate-600 leading-relaxed text-sm">
        The analytical formula is the{" "}
        <Link
          href="/limited-availability-group"
          className="text-sky-600 hover:underline font-medium"
        >
          LAG recursion
        </Link>{" "}
        (Stasiak, 1993; see the references at the end). It is an approximation:
        it assumes local balance holds, which it doesn&apos;t for a LAG (see{" "}
        <Link
          href="/theory/local-balance"
          className="text-sky-600 hover:underline font-medium"
        >
          why local balance fails
        </Link>
        ), and it gives the chance <InlineMath math="\sigma_k(n)" /> that a call
        fits by counting the ways the free b.u. can be spread across subgroups,
        as if each way were equally likely. It also has no notion of a hunting
        strategy. The simulation measures what actually happens, so you can see
        where the recursion holds and where it drifts. With one subgroup (
        <InlineMath math="\ell = 1" />) the LAG is the EMLM and both agree.
      </p>
    </section>
  );
}
