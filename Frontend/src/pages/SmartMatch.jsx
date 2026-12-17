import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { request, listing } from "../services";
import { Page, PageHeader, Button } from "../components/common/ui";
import ProductCard from "../components/marketplace/ProductCard";
export default function SmartMatch({ forecast = false }) {
  const [result, show] = useState(),
    [error, fail] = useState(""),
    [busy, set] = useState(false),
    nav = useNavigate();
  async function submit(e) {
    e.preventDefault();
    const q = new URLSearchParams(new FormData(e.currentTarget));
    set(true);
    fail("");
    show(null);
    try {
      const { data } = await request(
        (forecast ? "/forecast?" : "/matches?") + q,
      );
      show({ ...data, unit: q.get("unit") });
    } catch (e) {
      fail(e.message);
    } finally {
      set(false);
    }
  }
  return (
    <>
      <PageHeader
        title={forecast ? "Demand forecast" : "Smart Match"}
        sub={
          forecast
            ? "Estimate the next order size from recent orders, excluding cancellations."
            : "Find lots with sufficient stock and grade. Preferred locations come first, then lower prices."
        }
      />
      <Page>
        <form
          className="card grid gap-4 sm:grid-cols-2 lg:grid-cols-3 items-end"
          onSubmit={submit}
        >
          <label>
            Product name
            <input
              name="productName"
              defaultValue="Tomatoes"
              required
              className="inp"
            />
          </label>
          <label>
            Unit
            <select className="inp" name="unit">
              {["kg", "quintal", "ton", "piece"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          {forecast ? (
            <label>
              History (days)
              <select className="inp" name="days" defaultValue="30">
                <option>7</option>
                <option>30</option>
                <option>90</option>
              </select>
            </label>
          ) : (
            <>
              <label>
                Required quantity
                <input
                  className="inp"
                  type="number"
                  required
                  min="0.01"
                  step="0.01"
                  defaultValue="100"
                  name="quantity"
                />
              </label>
              <label>
                Minimum grade
                <select className="inp" name="quality">
                  <option>C</option>
                  <option>B</option>
                  <option>A</option>
                </select>
              </label>
              <label>
                Preferred city
                <input name="city" className="inp" placeholder="Optional" />
              </label>
            </>
          )}
          <Button loading={busy}>
            {forecast ? "Estimate demand" : "Find matches"}
          </Button>
        </form>
        {error && (
          <p role="alert" className="card mt-4">
            {error}
          </p>
        )}
        {result &&
          (forecast ? (
            <article className="card mt-5">
              <h2 className="font-display text-2xl">
                {result.productName} · last {result.days} days
              </h2>
              {result.recordCount ? (
                <>
                  <p className="text-field-700 text-3xl my-3">
                    {result.averageDemand} {result.unit} per order
                  </p>
                  <p>
                    {result.totalDemand} {result.unit} across{" "}
                    {result.recordCount} orders. The estimate uses the
                    arithmetic mean. A small sample can be unreliable.
                  </p>
                </>
              ) : (
                <p>
                  No matching orders yet. Use the exact listing name and unit.
                </p>
              )}
            </article>
          ) : (
            <div className="grid gap-4 mt-5 md:grid-cols-3">
              {!result.matches.length && (
                <p>No available lots meet these criteria.</p>
              )}
              {result.matches.map((p) => (
                <div key={p._id}>
                  <p className="text-field-700 mb-2">
                    {p.verified ? "Verified supplier" : "Marketplace listing"}{" "}
                    {p.nearby && "· Preferred city"}
                  </p>
                  <ProductCard
                    p={listing(p)}
                    onBuy={() => nav("/marketplace/" + p._id)}
                  />
                </div>
              ))}
            </div>
          ))}
      </Page>
    </>
  );
}
