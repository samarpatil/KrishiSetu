import { useParams, Link, useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { request, listing } from "../services";
import { useAsync } from "../hooks/useAsync";
import {
  Page,
  Button,
  ErrorState,
  Skeleton,
  useApp,
} from "../components/common/ui";
export default function ProductDetails() {
  const { productId } = useParams(),
    nav = useNavigate(),
    { pathname } = useLocation(),
    { user } = useAuth(),
    { toast } = useApp();
  const {
    data: p,
    loading,
    error,
    reload,
  } = useAsync(
    async () => listing((await request("/products/" + productId)).data.product),
    [productId],
  );
  const [quantity, set] = useState(1),
    [busy, wait] = useState(false),
    [message, fail] = useState("");
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const f = Object.fromEntries(new FormData(e.currentTarget));
    wait(true);
    try {
      await request("/orders", {
        method: "POST",
        body: {
          product: productId,
          quantity: Number(quantity),
          deliveryAddress: {
            address: f.address,
            ...(f.lat && f.lng ? { lat: +f.lat, lng: +f.lng } : {}),
          },
          notes: f.notes,
        },
      });
      toast("Order placed");
      nav("/orders");
    } catch (err) {
      fail(err.message);
      wait(false);
    }
  }
  return (
    <Page>
      <Link to="/marketplace" className="text-field-700">
        ← Marketplace
      </Link>
      {loading ? (
        <Skeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 mt-5">
          <section className="card space-y-3">
            <div className="rounded-xl bg-field-100 text-7xl py-12 text-center">
              {p.emoji}
            </div>
            <h1 className="font-display text-3xl">{p.name}</h1>
            <p>
              {p.seller} · {p.loc}
            </p>
            <p>
              {p.category} · {p.quality} · {p.qty} {p.unit} available
            </p>
            <p>{p.description}</p>
            <b>
              ₹{p.price} / {p.unit}
            </b>
          </section>
          <section className="card">
            {p.status !== "available" ? (
              "This listing is unavailable."
            ) : !user ? (
              <Link to="/login" state={{ from: pathname }} className="btn-p">
                Sign in to order
              </Link>
            ) : user.role !== "buyer" ? (
              "Only buyer accounts can place orders."
            ) : (
              <form className="grid gap-4" onSubmit={submit}>
                <h2 className="font-display text-2xl">Order details</h2>
                <label>
                  Quantity ({p.unit})
                  <input
                    required
                    className="inp"
                    type="number"
                    min={0.01}
                    step="0.01"
                    max={p.qty}
                    value={quantity}
                    onChange={(e) => set(e.target.value)}
                  />
                </label>
                <label>
                  Delivery address
                  <input
                    required
                    className="inp"
                    name="address"
                    placeholder="Street, city and PIN code"
                  />
                </label>
                <details>
                  <summary>
                    Delivery coordinates for route planning (optional)
                  </summary>
                  <input
                    type="number"
                    name="lat"
                    min="-90"
                    max="90"
                    step="any"
                    className="inp"
                    placeholder="Latitude"
                  />
                  <input
                    name="lng"
                    type="number"
                    min="-180"
                    max="180"
                    step="any"
                    className="inp"
                    placeholder="Longitude"
                  />
                </details>
                <label>
                  Notes
                  <input className="inp" name="notes" />
                </label>
                <p>Pay on delivery · ₹{(quantity * p.price).toFixed(2)}</p>
                {message && (
                  <p role="alert" className="text-red-700">
                    {message}
                  </p>
                )}
                <Button loading={busy}>Place order</Button>
              </form>
            )}
          </section>
        </div>
      )}
    </Page>
  );
}
