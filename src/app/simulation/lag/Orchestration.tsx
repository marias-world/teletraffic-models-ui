import { InlineMath } from "react-katex";

const POINTS: { title: string; body: React.ReactNode }[] = [
  {
    title: "Free b.u. are tracked per subgroup",
    body: (
      <>
        The simulation keeps the number of free b.u. in each of the{" "}
        <InlineMath math="\ell" /> subgroups. The state reported in the results
        is still <InlineMath math="n" />, the total number of busy b.u. (
        <InlineMath math="0 \le n \le V" />
        ), so it can be compared with the recursion.
      </>
    ),
  },
  {
    title: "Arrival: find the subgroups with room, then hunt",
    body: (
      <>
        A class-
        <InlineMath math="k" /> arrival lists every subgroup with at least{" "}
        <InlineMath math="b_k" /> free b.u. If the list is empty the call is
        blocked. Otherwise the hunting strategy picks one, and the call takes{" "}
        <InlineMath math="b_k" /> b.u. there.
      </>
    ),
  },
  {
    title: "Departure: free the b.u. in the same subgroup",
    body: (
      <>
        Each call remembers its subgroup, so when it ends its{" "}
        <InlineMath math="b_k" /> b.u. go back to that subgroup and nowhere
        else.
      </>
    ),
  },
  {
    title: "Measuring σ from the subgroups",
    body: (
      <>
        Between two events the simulation adds the elapsed time to state{" "}
        <InlineMath math="n" />, and, for each class, also to a second counter
        if some subgroup has room for that class. Dividing the two gives the
        simulated <InlineMath math="\sigma_k(n)" />: the share of time in state{" "}
        <InlineMath math="n" /> during which a class-
        <InlineMath math="k" /> call would have fitted. No formula is involved,
        so it can be set against the recursion&apos;s{" "}
        <InlineMath math="\sigma_k(n)" /> state by state.
      </>
    ),
  },
  {
    title: "Warm-up, seeds and parallel runs as before",
    body: (
      <>
        The first 5% of arrivals are left out of every statistic, each seed is
        an independent run, and the seeds run in parallel in your browser.
      </>
    ),
  },
];

export default function Orchestration() {
  return (
    <section className="space-y-4">
      <h2 className="text-xl text-slate-700">
        3. How the simulation is orchestrated
      </h2>
      <p className="text-slate-600 leading-relaxed text-sm">
        The event loop is the EMLM one: take the earliest event, record the time
        spent in the current state, update the state. These are the parts that
        change for subgroups.
      </p>

      <div className="space-y-4">
        {POINTS.map(({ title, body }) => (
          <div
            key={title}
            className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2"
          >
            <p className="text-sm text-slate-700">{title}</p>
            <div className="text-slate-600 leading-relaxed text-sm">{body}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
