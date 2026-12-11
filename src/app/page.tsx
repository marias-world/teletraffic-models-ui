import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen p-4 sm:p-10 bg-slate-100">
      <div className="max-w-3xl mx-auto bg-white p-4 sm:p-8 rounded-xl shadow-md space-y-6">
        <h1 className="text-3xl font-bold">
          Mathematical Models for Capacity Planning
        </h1>
        <p>
          Welcome! This app allows you to explore several models used in network
          and system capacity planning, such as EMLM and Erlang formulas. Each
          model has its own dedicated page where you can input system parameters
          and calculate Call Blocking Propabilities (CBP).
        </p>

        <figure className="border-l-4 border-slate-300 pl-4 py-1 space-y-1">
          <blockquote className="text-slate-600 italic leading-relaxed">
            &ldquo;Essentially, all models are wrong, but some are
            useful.&rdquo;
          </blockquote>
          <figcaption className="text-sm text-slate-400 font-medium">
            Prof. George Box
          </figcaption>
        </figure>

        <h2 className="text-2xl">Simulation:</h2>
        <ul className="flex flex-col sm:flex-row sm:flex-wrap gap-2">
          <li>
            <Link
              href="/simulation/erlang-b"
              className="block sm:inline-block px-4 py-2 font-bold border border-blue-500 text-blue-500 rounded-md hover:bg-blue-50 hover:text-blue-700 transition-colors duration-200"
            >
              DES Simulation: Erlang-B
            </Link>
          </li>
          <li>
            <Link
              href="/simulation/emlm"
              className="block sm:inline-block px-4 py-2 font-bold border border-blue-500 text-blue-500 rounded-md hover:bg-blue-50 hover:text-blue-700 transition-colors duration-200"
            >
              DES Simulation: EMLM
            </Link>
          </li>
          <li>
            <Link
              href="/simulation/lag"
              className="block sm:inline-block px-4 py-2 font-bold border border-blue-500 text-blue-500 rounded-md hover:bg-blue-50 hover:text-blue-700 transition-colors duration-200"
            >
              DES Simulation: LAG
            </Link>
          </li>
        </ul>

        <h2 className="text-2xl">Analytical Models:</h2>
        <ul className="flex flex-col sm:flex-row sm:flex-wrap gap-2">
          <li>
            <Link
              href="/cloud-capacity-planning"
              className="block sm:inline-block px-4 py-2 font-bold border border-blue-500 text-blue-500 rounded-md hover:bg-blue-50 hover:text-blue-700 transition-colors duration-200"
            >
              Algorithm for Cloud Physical Infrastructure Capacity Planning
            </Link>
          </li>
          <li>
            <Link
              href="/erlang"
              className="block sm:inline-block px-4 py-2 font-bold border border-blue-500 text-blue-500 rounded-md hover:bg-blue-50 hover:text-blue-700 transition-colors duration-200"
            >
              Erlang-B
            </Link>
          </li>
          <li>
            <Link
              href="/kaufman-roberts"
              className="block sm:inline-block px-4 py-2 font-bold border border-blue-500 text-blue-500 rounded-md hover:bg-blue-50 hover:text-blue-700 transition-colors duration-200"
            >
              Kaufman-Roberts
            </Link>
          </li>
          <li>
            <Link
              href="/limited-availability-group"
              className="block sm:inline-block px-4 py-2 font-bold border border-blue-500 text-blue-500 rounded-md hover:bg-blue-50 hover:text-blue-700 transition-colors duration-200"
            >
              Limited Availability Group (LAG)
            </Link>
          </li>
          <li>
            <Link
              href="/reduced-load-approximation"
              className="block sm:inline-block px-4 py-2 font-bold border border-blue-500 text-blue-500 rounded-md hover:bg-blue-50 hover:text-blue-700 transition-colors duration-200"
            >
              Reduced Load Approximation (RLA)
            </Link>
          </li>
        </ul>

        <h2 className="text-2xl">Theory & Formulas</h2>
        <ul className="flex flex-col sm:flex-row sm:flex-wrap gap-2">
          <li>
            <Link
              href="/theory/probability-and-statistics"
              className="block sm:inline-block px-4 py-2 font-bold border border-blue-500 text-blue-500 rounded-md hover:bg-blue-50 hover:text-blue-700 transition-colors duration-200"
            >
              Probability &amp; Statistics
            </Link>
          </li>
          <li>
            <Link
              href="/theory/inclusion-exclusion"
              className="block sm:inline-block px-4 py-2 font-bold border border-blue-500 text-blue-500 rounded-md hover:bg-blue-50 hover:text-blue-700 transition-colors duration-200"
            >
              Inclusion-Exclusion Principle
            </Link>
          </li>
          <li>
            <Link
              href="/theory/conditional-transition-probability"
              className="block sm:inline-block px-4 py-2 font-bold border border-blue-500 text-blue-500 rounded-md hover:bg-blue-50 hover:text-blue-700 transition-colors duration-200"
            >
              Conditional Transition Probability
            </Link>
          </li>
          <li>
            <Link
              href="/theory/poisson-traffic"
              className="block sm:inline-block px-4 py-2 font-bold border border-blue-500 text-blue-500 rounded-md hover:bg-blue-50 hover:text-blue-700 transition-colors duration-200"
            >
              Poisson Traffic
            </Link>
          </li>
          <li>
            <Link
              href="/theory/traffic-load"
              className="block sm:inline-block px-4 py-2 font-bold border border-blue-500 text-blue-500 rounded-md hover:bg-blue-50 hover:text-blue-700 transition-colors duration-200"
            >
              Traffic Load
            </Link>
          </li>
          <li>
            <Link
              href="/theory/markov-chains"
              className="block sm:inline-block px-4 py-2 font-bold border border-blue-500 text-blue-500 rounded-md hover:bg-blue-50 hover:text-blue-700 transition-colors duration-200"
            >
              Markov Chains &amp; Birth-Death Process
            </Link>
          </li>
          <li>
            <Link
              href="/theory/local-balance"
              className="block sm:inline-block px-4 py-2 font-bold border border-blue-500 text-blue-500 rounded-md hover:bg-blue-50 hover:text-blue-700 transition-colors duration-200"
            >
              Local Balance &amp; Reversibility
            </Link>
          </li>
          <li>
            <Link
              href="/theory/insensitivity"
              className="block sm:inline-block px-4 py-2 font-bold border border-blue-500 text-blue-500 rounded-md hover:bg-blue-50 hover:text-blue-700 transition-colors duration-200"
            >
              Insensitivity Property
            </Link>
          </li>
          <li>
            <Link
              href="/theory/bandwidth-sharing-policies"
              className="block sm:inline-block px-4 py-2 font-bold border border-blue-500 text-blue-500 rounded-md hover:bg-blue-50 hover:text-blue-700 transition-colors duration-200"
            >
              Bandwidth Sharing Policies
            </Link>
          </li>
          <li>
            <Link
              href="/theory/grade-of-service"
              className="block sm:inline-block px-4 py-2 font-bold border border-blue-500 text-blue-500 rounded-md hover:bg-blue-50 hover:text-blue-700 transition-colors duration-200"
            >
              Grade of Service (GoS)
            </Link>
          </li>
          <li>
            <Link
              href="/theory/classification-of-loss-models"
              className="block sm:inline-block px-4 py-2 font-bold border border-blue-500 text-blue-500 rounded-md hover:bg-blue-50 hover:text-blue-700 transition-colors duration-200"
            >
              Classification of Teletraffic Loss Models
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
