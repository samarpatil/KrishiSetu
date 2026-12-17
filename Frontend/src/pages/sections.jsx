import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowDown,
  Store,
  ShoppingBasket,
  LineChart,
  Handshake,
  Route,
  PackageCheck,
  Scale,
  Layers,
  Truck,
  Tractor,
  Network,
} from "lucide-react";
import { Badge, Page } from "../components/common/ui";
import { tr } from "../i18n";
export const Hero = () => (
  <section className="bg-field-900 text-white">
    <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 lg:grid-cols-2 lg:py-20">
      <div>
        <h1 className="font-display text-4xl leading-tight sm:text-5xl">
          {tr("Connecting Farms to Markets, Smarter.")}
        </h1>
        <p className="mt-5 max-w-xl text-field-200">
          {tr(
            "KrishiSetu connects farmers and FPOs directly with consumers and bulk buyers while using demand intelligence and logistics optimization to make agricultural supply chains more efficient.",
          )}
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            to="/marketplace"
            className="btn bg-white text-field-900 hover:bg-field-100"
          >
            {tr("Explore Marketplace")}
          </Link>
          <Link
            to="/how-it-works"
            className="btn border border-field-500 text-white hover:bg-field-700"
          >
            {tr("See How It Works")}
          </Link>
        </div>
      </div>
      <div className="relative rounded-3xl border border-field-700 bg-field-700/30 p-6">
        <div className="grid gap-3 text-center">
          {[
            [Tractor, "Farmer / FPO"],
            [Network, "KrishiSetu"],
            [ShoppingBasket, "Buyer / Consumer"],
          ].map(([I, l], i) => (
            <div key={l}>
              {i > 0 && <ArrowDown className="mx-auto mb-3 text-field-200" />}
              <div
                className={`mx-auto flex max-w-xs items-center justify-center gap-2 rounded-xl px-4 py-3 font-medium ${i === 1 ? "bg-white text-field-900" : "bg-field-700 text-white"}`}
              >
                <I size={18} />
                {tr(l)}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 grid grid-cols-2 gap-2 text-sm">
          {[
            ["Demand Forecast", "/ai-insights"],
            ["Smart Match", "/smart-match"],
            ["Delivery planning", "/logistics"],
            ["Delivery Tracking", "/orders"],
          ].map(([l, to]) => (
            <Link
              key={l}
              to={to}
              className="rounded-lg border border-field-500/60 px-3 py-2 text-center text-field-100 hover:bg-field-700"
            >
              {tr(l)}
            </Link>
          ))}
        </div>
      </div>
    </div>
  </section>
);
const problems = [
  [
    Store,
    "Limited Direct Market Access",
    "Small farmers often depend on a few local trading channels.",
  ],
  [
    Scale,
    "Supply-Demand Mismatch",
    "Growers plant and sell without a clear view of what buyers will need.",
  ],
  [
    Layers,
    "Fragmented Supply",
    "Small lots are hard for bulk buyers to source consistently.",
  ],
  [
    Truck,
    "Logistics Inefficiency",
    "Unplanned pickups and routes raise cost and spoilage risk.",
  ],
];
export const Problem = () => (
  <Page>
    <h2 className="font-display text-3xl text-field-900">
      {tr("The Agricultural Supply Chain Has a Visibility Problem")}
    </h2>
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {problems.map(([I, h, d]) => (
        <div
          key={h}
          className="card transition hover:-translate-y-1 hover:shadow-md"
        >
          <I className="text-field-600" />
          <h3 className="mt-3 font-medium">{tr(h)}</h3>
          <p className="mt-1 text-sm text-gray-600">{tr(d)}</p>
        </div>
      ))}
    </div>
    <div className="mt-8 grid gap-4 md:grid-cols-2">
      {[
        [
          "Traditional flow",
          [
            "Farmer",
            "Trader",
            "Wholesaler",
            "Distributor",
            "Retailer",
            "Consumer",
          ],
          "gray",
        ],
        [
          "KrishiSetu flow",
          ["Farmer / FPO", "KrishiSetu", "Buyer / Consumer"],
          "green",
        ],
      ].map(([h, s, tone]) => (
        <div key={h} className="card">
          <Badge tone={tone}>{tr(h)}</Badge>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            {s.map((x, i) => (
              <span key={x} className="flex items-center gap-2">
                <span className="rounded-lg bg-field-50 px-3 py-1.5">
                  {tr(x)}
                </span>
                {i < s.length - 1 && <ArrowRight size={14} />}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
    <p className="mt-5 text-sm text-gray-600">
      {tr(
        "KrishiSetu reduces avoidable intermediaries and creates more direct connections between farmers/FPOs and buyers, while preserving useful aggregation and logistics services.",
      )}
    </p>
  </Page>
);
const feats = [
  [
    Tractor,
    "Farmer & FPO Marketplace",
    "List available produce and reach suitable buyers.",
  ],
  [Store, "Buyer Marketplace", "Discover suppliers and place requirements."],
  [
    LineChart,
    "AI Demand Forecasting",
    "Predict future demand based on historical patterns.",
  ],
  [
    Handshake,
    "Smart Matching",
    "Find suitable suppliers using multiple parameters.",
  ],
  [Route, "Logistics Optimization", "Generate efficient delivery routes."],
  [PackageCheck, "Order Tracking", "Track orders from placement to delivery."],
];
export const Solution = () => (
  <Page>
    <h2 className="font-display text-3xl text-field-900">
      {tr("One Platform. Complete Supply Chain.")}
    </h2>
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {feats.map(([I, h, d]) => (
        <div
          key={h}
          className="card transition hover:-translate-y-1 hover:shadow-md"
        >
          <I className="text-field-600" />
          <h3 className="mt-3 font-medium">{tr(h)}</h3>
          <p className="mt-1 text-sm text-gray-600">{tr(d)}</p>
        </div>
      ))}
    </div>
  </Page>
);
const flow = [
  ["Predict", "Forecast demand."],
  ["Match", "Connect suitable buyers and sellers."],
  ["Optimize", "Optimize logistics."],
  ["Deliver", "Track orders and deliveries."],
  ["Learn", "Use transaction history to improve future recommendations."],
];
export const Flow = () => (
  <section className="bg-field-100">
    <div className="mx-auto max-w-7xl px-4 py-14">
      <h2 className="font-display text-3xl text-field-900">
        {tr("Predict → Match → Optimize → Deliver → Learn")}
      </h2>
      <ol className="mt-8 grid gap-4 md:grid-cols-5">
        {flow.map(([h, d], i) => (
          <li key={h} className="relative rounded-2xl bg-white p-5 shadow-sm">
            <div className="font-display text-3xl text-field-500">0{i + 1}</div>
            <h3 className="mt-2 font-semibold text-field-900">{tr(h)}</h3>
            <p className="mt-1 text-sm text-gray-600">{tr(d)}</p>
          </li>
        ))}
      </ol>
    </div>
  </section>
);
const kpis = [
  [
    "Farmer Realization",
    "Potentially improves farmer realization and price transparency",
    "Target KPI",
  ],
  ["Market Access", "Buyers reachable per farmer/FPO", "Target KPI"],
  ["Forecast Accuracy", "Measured against actual orders", "To be measured"],
  ["Logistics Cost", "Cost per kg delivered", "To be measured"],
  ["Delivery Time", "Order placed to delivered", "To be measured"],
  ["Order Fulfillment", "Orders completed as requested", "Target KPI"],
  [
    "Produce Wastage",
    "Share of listed produce unsold or spoiled",
    "To be measured",
  ],
];
export const Impact = () => (
  <Page>
    <h2 className="font-display text-3xl text-field-900">
      {tr("Measuring What Matters")}
    </h2>
    <p className="mt-2 text-sm text-gray-600">
      {tr(
        "These are metrics KrishiSetu will track once it has live users. No results are claimed here.",
      )}
    </p>
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {kpis.map(([h, d, b]) => (
        <div key={h} className="card">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-medium">{tr(h)}</h3>
            <Badge tone="amber">{tr(b)}</Badge>
          </div>
          <p className="mt-2 text-sm text-gray-600">{tr(d)}</p>
        </div>
      ))}
    </div>
  </Page>
);
export const Tech = () => (
  <Page>
    <h2 className="font-display text-2xl text-field-900">{tr("Technology")}</h2>
    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {[
        ["Frontend", "React + Vite + Tailwind CSS", 1],
        ["Backend", "Node.js + Express", 1],
        ["Database", "MongoDB", 1],
        ["AI", "Python + Scikit-learn + XGBoost"],
        ["ML API", "FastAPI"],
        ["Logistics", "OR-Tools + Maps APIs"],
        ["Real-time", "Socket.IO"],
      ].map(([h, d, live]) => (
        <div key={h} className="card !p-4">
          <div className="text-sm text-gray-500">{tr(h)}</div>
          <div className="font-medium">{d}</div>
          <div className="mt-2">
            {live ? (
              <Badge>{tr("Built")}</Badge>
            ) : (
              <Badge tone="amber">{tr("Planned / Backend Integration")}</Badge>
            )}
          </div>
        </div>
      ))}
    </div>
  </Page>
);
