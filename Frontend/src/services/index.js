export * from "./authService";
import { request } from "./api";
export { request };
export async function all(path, key) {
  const rows = [];
  for (let page = 1; ; page++) {
    const { data } = await request(path + "?limit=50&page=" + page);
    rows.push(...data[key]);
    if (page >= (data.pagination?.pages ?? data.pagination?.totalPages ?? 1))
      return rows;
  }
}
export function listing(p) {
  return {
    ...p,
    id: p._id,
    seller: p.seller?.org || p.seller?.name,
    price: p.pricePerUnit,
    qty: p.quantity,
    loc: p.location?.address || "Location unspecified",
    quality: "Grade " + p.quality,
    emoji:
      { Tomatoes: "🍅", Onions: "🧅", Potatoes: "🥔", "Green Chilli": "🌶️" }[
        p.name
      ] || "🌾",
  };
}
export const getProducts = async () =>
  (await all("/products", "products")).map(listing);
export const getNotifications = async () =>
  (await request("/notifications")).data.notifications;
