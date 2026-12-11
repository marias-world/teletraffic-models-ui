import { BlockMath, InlineMath } from "react-katex";

// Numbers on this page come from solving the 16-state Markov chain of the
// example below exactly (all rates 1, random hunting), not from simulation.

const FORWARD = "#7c3aed"; // violet-600: clockwise
const BACKWARD = "#ea580c"; // orange-600: anticlockwise
const INK = "#475569"; // slate-600
const MUTED = "#94a3b8"; // slate-400

type Cell = "1" | "2";

function Markers({ id }: { id: string }) {
  return (
    <defs>
      {[
        ["f", FORWARD],
        ["b", BACKWARD],
      ].map(([key, colour]) => (
        <marker
          key={key}
          id={`${id}-${key}`}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path
            d="M2 1L8 5L2 9"
            fill="none"
            stroke={colour}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </marker>
      ))}
    </defs>
  );
}

// One subgroup of 2 b.u., drawn as two cells.
function Subgroup({ x, y, cells }: { x: number; y: number; cells: Cell[] }) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width="50"
        height="26"
        rx="3"
        fill="none"
        stroke={MUTED}
      />
      {cells[0] !== "2" && (
        <line
          x1={x + 25}
          y1={y}
          x2={x + 25}
          y2={y + 26}
          stroke={MUTED}
          strokeDasharray="2 2"
        />
      )}
      {cells[0] === "2" ? (
        <g>
          <rect
            x={x + 2}
            y={y + 3}
            width="46"
            height="20"
            rx="3"
            fill="#e2e8f0"
            stroke={INK}
            strokeWidth="0.5"
          />
          <text
            x={x + 25}
            y={y + 13}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="12"
            fill={INK}
          >
            2
          </text>
        </g>
      ) : (
        cells.map((_, i) => (
          <g key={i}>
            <rect
              x={x + 2 + 25 * i}
              y={y + 3}
              width="21"
              height="20"
              rx="3"
              fill="#e2e8f0"
              stroke={INK}
              strokeWidth="0.5"
            />
            <text
              x={x + 12.5 + 25 * i}
              y={y + 13}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="12"
              fill={INK}
            >
              1
            </text>
          </g>
        ))
      )}
    </g>
  );
}

function StateCircle({
  cx,
  cy,
  name,
  a,
  b,
}: {
  cx: number;
  cy: number;
  name: string;
  a: Cell[];
  b: Cell[];
}) {
  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r="72"
        fill="white"
        stroke={INK}
        strokeWidth="0.75"
      />
      <text
        x={cx}
        y={cy - 38}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="14"
        fontWeight="600"
        fill="#334155"
      >
        {name}
      </text>
      <Subgroup x={cx - 56} y={cy - 12} cells={a} />
      <Subgroup x={cx + 6} y={cy - 12} cells={b} />
      <text
        x={cx - 31}
        y={cy + 30}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="12"
        fill={MUTED}
      >
        A
      </text>
      <text
        x={cx + 31}
        y={cy + 30}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="12"
        fill={MUTED}
      >
        B
      </text>
    </g>
  );
}

function Edge({
  x1,
  y1,
  x2,
  y2,
  forward,
  label,
  lx,
  ly,
  anchor = "middle",
  markerId,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  forward: boolean;
  label: string;
  lx: number;
  ly: number;
  anchor?: "start" | "middle" | "end";
  markerId: string;
}) {
  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={forward ? FORWARD : BACKWARD}
        strokeWidth="1.5"
        strokeDasharray={forward ? undefined : "6 3"}
        markerEnd={`url(#${markerId}-${forward ? "f" : "b"})`}
      />
      <text
        x={lx}
        y={ly}
        textAnchor={anchor}
        dominantBaseline="central"
        fontSize="13"
        fill="#334155"
      >
        {label}
      </text>
    </g>
  );
}

function CycleDiagram() {
  const m = "lb-cycle";
  return (
    <svg
      viewBox="0 0 680 470"
      className="w-full h-auto"
      role="img"
      aria-label="Four states of the LAG Markov chain. Going clockwise the rates multiply to lambda1 lambda2 mu1 mu2; going anticlockwise to twice that."
    >
      <Markers id={m} />
      <Edge
        markerId={m}
        forward
        x1={224}
        y1={96}
        x2={455}
        y2={96}
        label="λ₁/2"
        lx={340}
        ly={84}
      />
      <Edge
        markerId={m}
        forward={false}
        x1={456}
        y1={124}
        x2={225}
        y2={124}
        label="2μ₁"
        lx={340}
        ly={140}
      />
      <Edge
        markerId={m}
        forward
        x1={500}
        y1={179}
        x2={500}
        y2={301}
        label="λ₂"
        lx={490}
        ly={240}
        anchor="end"
      />
      <Edge
        markerId={m}
        forward={false}
        x1={560}
        y1={301}
        x2={560}
        y2={179}
        label="μ₂"
        lx={570}
        ly={240}
        anchor="start"
      />
      <Edge
        markerId={m}
        forward
        x1={456}
        y1={356}
        x2={225}
        y2={356}
        label="2μ₁"
        lx={340}
        ly={344}
      />
      <Edge
        markerId={m}
        forward={false}
        x1={224}
        y1={384}
        x2={455}
        y2={384}
        label="λ₁"
        lx={340}
        ly={400}
      />
      <Edge
        markerId={m}
        forward
        x1={120}
        y1={301}
        x2={120}
        y2={179}
        label="μ₂"
        lx={110}
        ly={240}
        anchor="end"
      />
      <Edge
        markerId={m}
        forward={false}
        x1={180}
        y1={179}
        x2={180}
        y2={301}
        label="λ₂"
        lx={190}
        ly={240}
        anchor="start"
      />
      <StateCircle cx={150} cy={110} name="X1" a={["1"]} b={[]} />
      <StateCircle cx={530} cy={110} name="X2" a={["1", "1"]} b={[]} />
      <StateCircle cx={530} cy={370} name="Y" a={["1", "1"]} b={["2"]} />
      <StateCircle cx={150} cy={370} name="Z" a={["1"]} b={["2"]} />
      <line
        x1="60"
        y1="456"
        x2="92"
        y2="456"
        stroke={FORWARD}
        strokeWidth="1.5"
      />
      <text x="100" y="456" dominantBaseline="central" fontSize="12" fill={INK}>
        clockwise
      </text>
      <line
        x1="200"
        y1="456"
        x2="232"
        y2="456"
        stroke={BACKWARD}
        strokeWidth="1.5"
        strokeDasharray="6 3"
      />
      <text x="240" y="456" dominantBaseline="central" fontSize="12" fill={INK}>
        anticlockwise
      </text>
      <text
        x="380"
        y="456"
        dominantBaseline="central"
        fontSize="12"
        fill={MUTED}
      >
        1 = class-1 call (1 b.u.), 2 = class-2 call (2 b.u.)
      </text>
    </svg>
  );
}

// Stasiak's coarse chain on (x1, x2), with exact probabilities and rates.
const COARSE_STATES: { x1: number; x2: number; p: string }[] = [
  { x1: 0, x2: 0, p: "0.177" },
  { x1: 1, x2: 0, p: "0.183" },
  { x1: 2, x2: 0, p: "0.103" },
  { x1: 3, x2: 0, p: "0.034" },
  { x1: 4, x2: 0, p: "0.009" },
  { x1: 0, x2: 1, p: "0.172" },
  { x1: 1, x2: 1, p: "0.166" },
  { x1: 2, x2: 1, p: "0.072" },
  { x1: 0, x2: 2, p: "0.086" },
];
// [from x1, x2, arrival label, departure label]
const CLASS1_EDGES: [number, number, string, string][] = [
  [0, 0, "λ₁", "μ₁"],
  [1, 0, "λ₁", "2μ₁"],
  [2, 0, "λ₁", "3μ₁"],
  [3, 0, "λ₁", "4μ₁"],
  [0, 1, "λ₁", "μ₁"],
  [1, 1, "λ₁", "2μ₁"],
];
const CLASS2_EDGES: [number, number, string, string][] = [
  [0, 0, "λ₂", "μ₂"],
  [0, 1, "λ₂", "2μ₂"],
  [1, 0, "λ₂", "μ₂"],
  [2, 0, "0.48 λ₂", "μ₂"],
];
const colX = (x1: number) => 100 + 130 * x1;
const rowY = (x2: number) => 360 - 130 * x2;

function CoarseChainDiagram() {
  const m = "lb-coarse";
  return (
    <svg
      viewBox="0 0 680 450"
      className="w-full h-auto"
      role="img"
      aria-label="Stasiak's chain on (x1, x2) with exact state probabilities, arrival rates lambda times sigma and departure rates x times mu. The only fractional sigma is 0.48 for a class-2 arrival in state (2,0)."
    >
      <Markers id={m} />
      {CLASS1_EDGES.map(([x1, x2, up, down]) => {
        const cx = colX(x1);
        const cy = rowY(x2);
        return (
          <g key={`h${x1}${x2}`}>
            <Edge
              markerId={m}
              forward
              x1={cx + 31}
              y1={cy - 8}
              x2={cx + 96}
              y2={cy - 8}
              label={up}
              lx={cx + 65}
              ly={cy - 21}
            />
            <Edge
              markerId={m}
              forward={false}
              x1={cx + 99}
              y1={cy + 8}
              x2={cx + 34}
              y2={cy + 8}
              label={down}
              lx={cx + 65}
              ly={cy + 23}
            />
          </g>
        );
      })}
      {CLASS2_EDGES.map(([x1, x2, up, down]) => {
        const cx = colX(x1);
        const cy = rowY(x2);
        return (
          <g key={`v${x1}${x2}`}>
            <Edge
              markerId={m}
              forward
              x1={cx - 8}
              y1={cy - 31}
              x2={cx - 8}
              y2={cy - 96}
              label={up}
              lx={cx - 15}
              ly={cy - 65}
              anchor="end"
            />
            <Edge
              markerId={m}
              forward={false}
              x1={cx + 8}
              y1={cy - 99}
              x2={cx + 8}
              y2={cy - 34}
              label={down}
              lx={cx + 15}
              ly={cy - 65}
              anchor="start"
            />
          </g>
        );
      })}
      {COARSE_STATES.map(({ x1, x2, p }) => (
        <g key={`s${x1}${x2}`}>
          <circle
            cx={colX(x1)}
            cy={rowY(x2)}
            r="30"
            fill="white"
            stroke={INK}
            strokeWidth={x1 === 2 && x2 === 0 ? 1.75 : 0.75}
          />
          <text
            x={colX(x1)}
            y={rowY(x2) - 8}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="12"
            fill="#334155"
          >
            ({x1},{x2})
          </text>
          <text
            x={colX(x1)}
            y={rowY(x2) + 9}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="12"
            fill={MUTED}
          >
            {p}
          </text>
        </g>
      ))}
      <text
        x="360"
        y="420"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="12"
        fill={INK}
      >
        x₁ = class-1 calls →
      </text>
      <text x="146" y="100" dominantBaseline="central" fontSize="12" fill={INK}>
        ↑ x₂ = class-2 calls
      </text>
    </svg>
  );
}

const RATIOS: { link: string; up: string; down: string; ratio: string }[] = [
  {
    link: "(1,0) ↔ (2,0)",
    up: "λ₁ × 0.183 = 0.183",
    down: "2μ₁ × 0.103 = 0.205",
    ratio: "0.89",
  },
  {
    link: "(2,0) ↔ (2,1)",
    up: "0.48 λ₂ × 0.103 = 0.049",
    down: "μ₂ × 0.072 = 0.072",
    ratio: "0.69",
  },
  {
    link: "(1,1) ↔ (2,1)",
    up: "λ₁ × 0.166 = 0.166",
    down: "2μ₁ × 0.072 = 0.143",
    ratio: "1.16",
  },
  {
    link: "(3,0) ↔ (4,0)",
    up: "λ₁ × 0.034 = 0.034",
    down: "4μ₁ × 0.009 = 0.034",
    ratio: "1.00",
  },
];

// Local balance walked round the X1 → X2 → Y → Z cycle, all rates 1.
const WALK = [
  {
    link: "X1 – X2",
    balance: "\\tfrac{\\lambda_1}{2} P(X_1) = 2\\mu_1 P(X_2)",
    gives: "P(X_2) = P(X_1)/4",
    breaks: false,
  },
  {
    link: "X2 – Y",
    balance: "\\lambda_2 P(X_2) = \\mu_2 P(Y)",
    gives: "P(Y) = P(X_1)/4",
    breaks: false,
  },
  {
    link: "Y – Z",
    balance: "2\\mu_1 P(Y) = \\lambda_1 P(Z)",
    gives: "P(Z) = P(X_1)/2",
    breaks: false,
  },
  {
    link: "Z – X1",
    balance: "\\mu_2 P(Z) = \\lambda_2 P(X_1)",
    gives: "P(Z) = P(X_1)",
    breaks: true,
  },
];

const CARD = "bg-slate-50 border border-slate-200 rounded-xl p-4";

export default function LocalBalance() {
  return (
    <section className="space-y-4">
      <h2 className="text-xl text-slate-700">
        Why local balance fails in a LAG
      </h2>

      <p className="text-slate-600 leading-relaxed text-sm">
        Stasiak&apos;s recursion is built on local balance (equation (3) in the
        paper). For every state <InlineMath math="x = (x_1, \dots, x_M)" /> and
        every class <InlineMath math="i" />, the flow into{" "}
        <InlineMath math="x" /> from one fewer class-
        <InlineMath math="i" /> call must equal the flow back out:
      </p>
      <div className="overflow-x-auto py-1">
        <BlockMath math="\lambda_i \, \sigma_i(x - 1_i) \, p(x - 1_i) \;=\; x_i \, \mu_i \, p(x)" />
      </div>
      <p className="text-slate-600 leading-relaxed text-sm">
        If that held for every state and class, the process would be{" "}
        <em>reversible</em>. So to show local balance fails, it is enough to
        show the LAG is not reversible.
      </p>

      <div className={`${CARD} space-y-2`}>
        <p className="text-sm text-slate-700">
          A small example: 2 subgroups of 2 b.u., class 1 needs 1 b.u., class 2
          needs 2 b.u., random hunting
        </p>
        <p className="text-xs text-slate-600 leading-relaxed">
          The state has to record what is in each subgroup, because that decides
          whether the next call fits. The rates follow two rules:
        </p>
        <ul className="text-xs text-slate-600 leading-relaxed space-y-1">
          <li>
            <span className="text-slate-700">Arrival</span>:{" "}
            <InlineMath math="\lambda_k" /> divided by the number of subgroups
            with room for the call, because random hunting splits the arrivals
            equally between them.
          </li>
          <li>
            <span className="text-slate-700">Departure</span>:{" "}
            <InlineMath math="\mu_k" /> times the number of class-
            <InlineMath math="k" /> calls that can end, because each call ends
            on its own clock.
          </li>
        </ul>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-3">
        <CycleDiagram />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className={CARD}>
          <p className="text-xs text-slate-500 mb-1">
            Clockwise X1 → X2 → Y → Z → X1
          </p>
          <InlineMath math="\tfrac{\lambda_1}{2} \cdot \lambda_2 \cdot 2\mu_1 \cdot \mu_2 = \lambda_1\lambda_2\mu_1\mu_2" />
        </div>
        <div className={CARD}>
          <p className="text-xs text-slate-500 mb-1">
            Anticlockwise X1 → Z → Y → X2 → X1
          </p>
          <InlineMath math="\lambda_2 \cdot \lambda_1 \cdot \mu_2 \cdot 2\mu_1 = 2\,\lambda_1\lambda_2\mu_1\mu_2" />
        </div>
      </div>

      <p className="text-slate-600 leading-relaxed text-sm">
        The two products are not equal, so the chain is not reversible and local
        balance fails. The only difference is how fast a class-1 call joins
        subgroup A: <InlineMath math="\lambda_1/2" /> from X1, where it could
        also go to B, but <InlineMath math="\lambda_1" /> from Z, where B is
        full.
      </p>

      <h3 className="text-base text-slate-700 pt-2">
        The same result, one link at a time
      </h3>
      <p className="text-slate-600 leading-relaxed text-sm">
        Local balance looks at one link between two states: the flow across it
        one way must equal the flow back. Set every rate to 1 and walk round the
        cycle from X1, writing each probability in terms of{" "}
        <InlineMath math="P(X_1)" />:
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-separate border-spacing-y-1">
          <thead>
            <tr className="text-xs text-slate-400 tracking-wider">
              <th className="text-left px-2">Link</th>
              <th className="text-left px-2">Flow one way = flow back</th>
              <th className="text-left px-2">Gives</th>
            </tr>
          </thead>
          <tbody>
            {WALK.map(({ link, balance, gives, breaks }) => (
              <tr key={link} className={breaks ? "bg-red-50" : "bg-slate-50"}>
                <td className="px-2 py-1.5 text-slate-600 whitespace-nowrap">
                  {link}
                </td>
                <td className="px-2 py-1.5 text-slate-600 whitespace-nowrap">
                  <InlineMath math={balance} />
                </td>
                <td
                  className={`px-2 py-1.5 whitespace-nowrap ${breaks ? "text-red-700" : "text-slate-700"}`}
                >
                  <InlineMath math={gives} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-slate-600 leading-relaxed text-sm">
        The first three links give <InlineMath math="P(Z) = P(X_1)/2" />, but
        the last link, Z–X1, needs <InlineMath math="P(Z) = P(X_1)" />. No set
        of probabilities satisfies all four, so local balance breaks. The
        contradiction shows on the last link, but any three of the equations
        hold together; it is the four as a set that can&apos;t. The cause is the{" "}
        <InlineMath math="\lambda_1/2" /> on the first link. With{" "}
        <InlineMath math="\lambda_1" /> there instead, the first link would give{" "}
        <InlineMath math="P(X_2) = P(X_1)/2" />, the walk would end at{" "}
        <InlineMath math="P(Z) = P(X_1)" />, and the loop would close.
      </p>
      <p className="text-slate-600 leading-relaxed text-sm">
        The global balance equations, one per state (all the flow into a state
        equals all the flow out), still have a solution: the exact
        probabilities. They balance in total at each state, but not link by
        link.
      </p>

      <p className="text-slate-600 leading-relaxed text-sm">
        Sequential hunting breaks it in a different way: some moves have no
        reverse. From A empty and one call in B, that call can end and leave the
        group empty, but an empty group never moves back there, because a new
        call always goes to A first. Local balance would need a positive flow to
        equal zero.
      </p>

      <h3 className="text-base text-slate-700 pt-2">
        What this does to Stasiak&apos;s equation
      </h3>
      <p className="text-slate-600 leading-relaxed text-sm">
        Stasiak&apos;s state only counts calls per class,{" "}
        <InlineMath math="(x_1, x_2)" />, not which subgroup holds them. Below
        is that coarser chain for the same example. Arrival arrows carry{" "}
        <InlineMath math="\lambda_i \sigma_i(x)" />, departure arrows{" "}
        <InlineMath math="x_i \mu_i" />, and the numbers in the circles are the
        exact probabilities. Only one state has a chance of fitting between 0
        and 1: in (2,0) the two class-1 calls are either packed into one
        subgroup (a class-2 call fits) or split one per subgroup (it
        doesn&apos;t), so <InlineMath math="\sigma_2(2,0) = 0.48" />.
      </p>

      <div className="bg-white border border-slate-200 rounded-xl p-3">
        <CoarseChainDiagram />
      </div>

      <p className="text-slate-600 leading-relaxed text-sm">
        Every arrow is right, yet the flows across a link don&apos;t match.
        Equation (3) needs the ratio of flow up to flow down to be 1:
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-separate border-spacing-y-1">
          <thead>
            <tr className="text-xs text-slate-400 tracking-wider">
              <th className="text-left px-2">Link</th>
              <th className="text-left px-2">Flow up</th>
              <th className="text-left px-2">Flow down</th>
              <th className="text-right px-2">Ratio</th>
            </tr>
          </thead>
          <tbody>
            {RATIOS.map(({ link, up, down, ratio }) => (
              <tr key={link} className="bg-slate-50">
                <td className="px-2 py-1.5 text-slate-600 whitespace-nowrap">
                  {link}
                </td>
                <td className="px-2 py-1.5 font-mono text-slate-600 whitespace-nowrap">
                  {up}
                </td>
                <td className="px-2 py-1.5 font-mono text-slate-600 whitespace-nowrap">
                  {down}
                </td>
                <td className="px-2 py-1.5 font-mono text-slate-700 text-right">
                  {ratio}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-slate-600 leading-relaxed text-sm">
        Across all ten links the ratio ranges from 0.69 to 1.16. It is exactly 1
        only where no hunting choice can arise on the way in. Stasiak&apos;s
        formula then goes one step coarser and gives{" "}
        <InlineMath math="\sigma" /> by the number of busy b.u. alone: (2,0) and
        (0,1) both have 2 busy b.u., so both get{" "}
        <InlineMath math="\sigma_2 = 2/3" />, where the exact values are 0.48
        and 1. In this example the recursion gives blocking of 0.1450 and 0.4504
        for the two classes, against exact values of 0.1660 (−12.6%) and 0.4194
        (+7.4%).
      </p>

      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3">
        <p className="text-sm text-emerald-900 leading-relaxed">
          With one subgroup (<InlineMath math="\ell = 1" />) a call never has a
          choice of where to go, so no rate depends on how earlier calls were
          placed. The chain is reversible, local balance holds exactly, and the
          recursion becomes the exact Kaufman-Roberts formula.
        </p>
      </div>
    </section>
  );
}
