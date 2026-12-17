import { Link } from "react-router-dom";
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
export default function Dashboard() {
  const { user } = useAuth(),
    role = user.role,
    farmer = role === "farmer",
    admin = role === "admin";
  const { toast } = useApp();
  const [edit, select] = useState(null),
    [busy, set] = useState(false);
  const { data, loading, error, reload } = useAsync(async () => {
    const stats = (await request("/dashboard/" + role)).data;
    if (farmer) return { stats, ...(await request("/inventory")).data };
    if (admin)
      return {
        stats,
        users: await all("/admin/users", "users"),
        ...(await request("/admin/suppliers/pending")).data,
      };
    return { stats };
  }, [user.email]);
  async function save(path, method, body) {
    set(true);
    try {
      await request(path, { method, body });
      select(null);
      reload();
      toast("Changes saved");
    } catch (e) {
      toast(e.message);
    } finally {
      set(false);
    }
  }
  function submit(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const { address, ...rest } = f;
    save(
      edit ? "/products/" + edit._id : "/products",
      edit ? "PATCH" : "POST",
      {
        ...rest,
        updatedAt: edit?.updatedAt,
        quantity: +f.quantity,
        pricePerUnit: +f.pricePerUnit,
        location: { address },
      },
    );
  }
  const s = data?.stats;
  const metrics = s
    ? [
        [admin ? "Platform orders" : "Orders", s.orders.total],
        ["Completed", s.orders.completed],
        [
          farmer
            ? "Completed sales"
            : admin
              ? "Order value"
              : "Committed spend",
          "₹" + (s.sales ?? s.revenue ?? s.spending).toLocaleString("en-IN"),
        ],
        farmer
          ? ["Available listings", s.listings.available]
          : admin
            ? ["Members", s.users.total]
            : ["Pending", s.orders.pending],
      ]
    : [];
  return (
    <>
      <PageHeader title={user.name} sub={role.toUpperCase() + "  /  Dashboard"}>
        <Link className="btn bg-white text-field-900" to="/orders">
          Manage orders →
        </Link>
      </PageHeader>
      <Page>
        {loading ? (
          <Skeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {metrics.map(([label, n]) => (
                <div className="card" key={label}>
                  <p className="text-gray-600 text-sm">{label}</p>
                  <p className="font-display text-2xl mt-2">{n}</p>
                </div>
              ))}
            </div>
            <div className="my-6 flex gap-2 flex-wrap">
              {[
                ["Marketplace", "marketplace"],
                ["Demand forecast", "ai-insights"],
                ["Smart Match", "smart-match"],
                ["Deliveries", "logistics"],
              ].map(([label, to]) => (
                <Link className="btn-o" key={to} to={"/" + to}>
                  {label}
                </Link>
              ))}
            </div>
            {farmer && (
              <div className="grid gap-5 lg:grid-cols-3">
                <div>
                  <form
                    key={edit?._id || "new"}
                    onSubmit={submit}
                    className="card grid gap-3"
                  >
                    <h2 className="font-display text-2xl">
                      {edit ? "Update listing" : "Add produce"}
                    </h2>
                    <label>
                      Product name
                      <input
                        required
                        name="name"
                        defaultValue={edit?.name}
                        className="inp"
                      />
                    </label>
                    <label>
                      Category
                      <input
                        required
                        name="category"
                        defaultValue={edit?.category || "Vegetables"}
                        className="inp"
                      />
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <label>
                        Stock
                        <input
                          required
                          name="quantity"
                          type="number"
                          min="0.01"
                          step="0.01"
                          defaultValue={edit?.quantity}
                          className="inp"
                        />
                      </label>
                      <label>
                        Unit
                        <select
                          name="unit"
                          disabled={!!edit}
                          defaultValue={edit?.unit}
                          className="inp"
                        >
                          {["kg", "piece", "quintal", "ton"].map((x) => (
                            <option key={x}>{x}</option>
                          ))}
                        </select>
                      </label>
                      <label>
                        ₹ per unit
                        <input
                          required
                          name="pricePerUnit"
                          type="number"
                          min="0.01"
                          step="0.01"
                          defaultValue={edit?.pricePerUnit}
                          className="inp"
                        />
                      </label>
                      <label>
                        Grade
                        <select
                          name="quality"
                          defaultValue={edit?.quality}
                          className="inp"
                        >
                          {["A", "B", "C"].map((x) => (
                            <option key={x}>{x}</option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <label>
                      Location
                      <input
                        required
                        name="address"
                        defaultValue={edit?.location?.address}
                        className="inp"
                      />
                    </label>
                    <label>
                      Description
                      <textarea
                        name="description"
                        defaultValue={edit?.description}
                        className="inp"
                      />
                    </label>
                    <Button loading={busy}>
                      {edit ? "Save changes" : "Publish listing"}
                    </Button>
                    {edit && (
                      <Button
                        variant="outline"
                        type="button"
                        onClick={() => select(null)}
                      >
                        Discard
                      </Button>
                    )}
                  </form>
                  <section className="card mt-4">
                    <h3 className="font-medium mb-2">Supplier profile</h3>
                    {data.supplier ? (
                      data.supplier.name +
                      " · " +
                      (data.supplier.verified ? "Verified" : "Awaiting review")
                    ) : (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          save("/suppliers", "POST", {
                            name: e.currentTarget.elements.company.value,
                          });
                        }}
                      >
                        <input
                          required
                          name="company"
                          placeholder="Farm or FPO name"
                          className="inp mb-2"
                        />
                        <Button loading={busy} variant="outline">
                          Request verification
                        </Button>
                      </form>
                    )}
                  </section>
                </div>
                <div className="lg:col-span-2 space-y-3">
                  <h2 className="font-display text-2xl">Your inventory</h2>
                  {!data.products.length && (
                    <p>Publish your first listing to reach buyers.</p>
                  )}
                  {data.products.map((p) => (
                    <article
                      className="card flex flex-wrap gap-3 items-center"
                      key={p._id}
                    >
                      <div className="flex-1">
                        <b>{p.name}</b>
                        <p>
                          {p.quantity} {p.unit} · ₹{p.pricePerUnit}/{p.unit} ·{" "}
                          {p.status}
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        onClick={() => {
                          select(p);
                          window.scrollTo(0, 260);
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        disabled={busy}
                        variant="outline"
                        onClick={() =>
                          confirm(
                            "Remove " + p.name + " from the marketplace?",
                          ) && save("/products/" + p._id, "DELETE")
                        }
                      >
                        Remove
                      </Button>
                    </article>
                  ))}
                </div>
              </div>
            )}
            {admin && (
              <div className="grid gap-4 md:grid-cols-2">
                <section className="card">
                  <h2 className="font-display text-xl">Supplier requests</h2>
                  {!data.suppliers.length && "No pending requests."}
                  {data.suppliers.map((p) => (
                    <div key={p._id} className="border-t py-3">
                      <p>
                        {p.name} · {p.owner?.email}
                      </p>
                      <Button
                        disabled={busy}
                        onClick={() =>
                          save("/admin/suppliers/" + p._id + "/verify", "PATCH")
                        }
                      >
                        Verify
                      </Button>
                    </div>
                  ))}
                </section>
                <section className="card">
                  <h2 className="font-display text-xl">Members</h2>
                  {data.users.map((u) => (
                    <p key={u._id} className="py-2 border-b break-words">
                      {u.name} · {u.role}
                      <br />
                      {u.email}
                    </p>
                  ))}
                </section>
              </div>
            )}
            {role === "buyer" && (
              <section className="card">
                <h2 className="font-display text-2xl mb-2">
                  Source your next order
                </h2>
                <p className="mb-4">
                  Compare available lots by quantity, location and grade.
                </p>
                <Link to="/smart-match" className="btn-p">
                  Find suppliers
                </Link>
              </section>
            )}
          </>
        )}
      </Page>
    </>
  );
}
