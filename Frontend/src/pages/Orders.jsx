import { Link, useLocation } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { request, all } from "../services";
import { useAsync } from "../hooks/useAsync";
import {
  Page,
  PageHeader,
  Button,
  ErrorState,
  Skeleton,
  useApp,
} from "../components/common/ui";
const next = {
  pending: "accepted",
  accepted: "processing",
  processing: "completed",
};
const labels = {
  accepted: "Accept order",
  processing: "Start delivery",
  completed: "Mark delivered",
  cancelled: "Cancel order",
};
function distance(a, b) {
  const r = Math.PI / 180;
  const h =
    Math.sin(((a.lat - b.lat) * r) / 2) ** 2 +
    Math.cos(a.lat * r) *
      Math.cos(b.lat * r) *
      Math.sin(((a.lng - b.lng) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(Math.min(1, h)));
}
function plan(rows, start) {
  if (!start) return rows;
  const remaining = rows.filter(
      (o) =>
        Number.isFinite(o.deliveryAddress.lat) &&
        Number.isFinite(o.deliveryAddress.lng),
    ),
    result = [];
  let here = start;
  while (remaining.length) {
    remaining.sort(
      (a, b) =>
        distance(here, a.deliveryAddress) - distance(here, b.deliveryAddress),
    );
    const o = remaining.shift();
    result.push({ ...o, leg: distance(here, o.deliveryAddress).toFixed(1) });
    here = o.deliveryAddress;
  }
  return [
    ...result,
    ...rows.filter((o) => !result.some((p) => p._id === o._id)),
  ];
}
export default function Orders() {
  const {
      user: { role },
    } = useAuth(),
    { toast } = useApp(),
    logistics = useLocation().pathname === "/logistics";
  const [busy, set] = useState(false),
    [origin, locate] = useState(null),
    [filter, choose] = useState("");
  const { data, loading, error, reload } = useAsync(
    () =>
      all(
        {
          admin: "/platform-orders",
          buyer: "/orders/my",
          farmer: "/orders/received",
        }[role],
        "orders",
      ),
    [role],
  );
  async function change(id, status) {
    if (
      status === "cancelled" &&
      !confirm("Cancel this order and return the stock?")
    )
      return;
    set(true);
    try {
      await request("/orders/" + id + "/status", {
        method: "PATCH",
        body: { status },
      });
      reload();
      toast("Order " + status);
    } catch (e) {
      toast(e.message);
    } finally {
      set(false);
    }
  }
  const rows = logistics
    ? plan(
        (data || []).filter((o) =>
          ["accepted", "processing"].includes(o.status),
        ),
        origin,
      )
    : (data || []).filter((o) => !filter || o.status === filter);
  return (
    <>
      <PageHeader
        title={logistics ? "Delivery planning" : "Orders"}
        sub={
          logistics
            ? "Accepted orders and deliveries in progress"
            : "Review quantities, destinations and status."
        }
      >
        <Link to={"/dashboard/" + role} className="btn bg-white text-field-900">
          My dashboard
        </Link>
      </PageHeader>
      <Page>
        {logistics && role !== "buyer" && (
          <form
            className="card mb-5"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              locate({ lat: +f.get("lat"), lng: +f.get("lng") });
            }}
          >
            <h2 className="font-display text-xl">Plan from a starting point</h2>
            <p className="text-sm text-gray-600 mb-3">
              Nearest stop first using straight-line distances. Addresses
              without coordinates appear last.
            </p>
            <div className="flex flex-wrap gap-2">
              <input
                required
                name="lat"
                type="number"
                step="any"
                min="-90"
                max="90"
                className="inp max-w-xs"
                placeholder="Starting latitude"
              />
              <input
                required
                name="lng"
                type="number"
                step="any"
                min="-180"
                max="180"
                className="inp max-w-xs"
                placeholder="Starting longitude"
              />
              <Button>Plan route</Button>
            </div>
          </form>
        )}
        <div className="flex mb-4 gap-3">
          {!logistics && (
            <select
              className="inp max-w-xs"
              aria-label="Filter orders"
              value={filter}
              onChange={(e) => choose(e.target.value)}
            >
              <option value="">All statuses</option>
              {[...Object.keys(next), "completed", "cancelled"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          )}
          <Button variant="outline" onClick={reload}>
            Refresh
          </Button>
        </div>
        {loading ? (
          <Skeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : !rows.length ? (
          <p className="card">
            No {logistics ? "active deliveries" : "orders to show"}.{" "}
            <Link className="underline" to="/marketplace">
              Explore marketplace
            </Link>
          </p>
        ) : (
          <div className="grid gap-3">
            {rows.map((o, i) => (
              <article
                className="card flex flex-wrap gap-4 items-center"
                key={o._id}
              >
                <div className="flex-1 min-w-48 break-words">
                  <p className="text-sm text-gray-600">
                    #{o._id.slice(-8)} ·{" "}
                    {new Date(o.createdAt).toLocaleDateString("en-IN")}
                  </p>
                  <h2 className="font-display text-xl">
                    {o.productName || o.product?.name} · {o.quantity} {o.unit} ·
                    ₹{o.totalAmount.toFixed(2)}
                  </h2>
                  <p>
                    {[o.buyer?.name, o.seller?.name]
                      .filter(Boolean)
                      .join(" / ")}{" "}
                    · {o.deliveryAddress.address}
                  </p>
                  {o.leg && (
                    <b>
                      Stop {i + 1} · {o.leg} km from previous point
                    </b>
                  )}
                  <p>{o.notes}</p>
                </div>
                <b className="bg-field-100 text-field-900 rounded-full px-3 py-1 capitalize">
                  {o.status}
                </b>
                {role !== "buyer" && next[o.status] && (
                  <Button
                    disabled={busy}
                    onClick={() => change(o._id, next[o.status])}
                  >
                    {labels[next[o.status]]}
                  </Button>
                )}
                {role !== "farmer" && o.status === "pending" && (
                  <Button
                    disabled={busy}
                    variant="outline"
                    onClick={() => change(o._id, "cancelled")}
                  >
                    Cancel order
                  </Button>
                )}
              </article>
            ))}
          </div>
        )}
      </Page>
    </>
  );
}
