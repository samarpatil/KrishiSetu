import { Select } from "../common/Field";
export const defaultFilters = {
  category: "All",
  location: "All",
  price: "All",
  quantity: "All",
  quality: "All",
};
const opts = {
  category: ["All", "Vegetables", "Grains", "Oilseeds"],
  location: ["All", "Sehore", "Indore", "Ujjain", "Vidisha"],
  price: ["All", "Under ₹30", "₹30 and above"],
  quantity: ["All", "Under 2,000 units", "2,000 units and above"],
  quality: ["All", "Grade A", "Grade B", "Grade C"],
};
export const applyFilters = (list, q, f) =>
  list.filter(
    (p) =>
      (p.name + p.seller).toLowerCase().includes(q.toLowerCase()) &&
      (f.category === "All" || p.category === f.category) &&
      (f.location === "All" || p.loc === f.location) &&
      (f.quality === "All" || p.quality === f.quality) &&
      (f.price === "All" ||
        (f.price === "Under ₹30" ? p.price < 30 : p.price >= 30)) &&
      (f.quantity === "All" ||
        (f.quantity === "Under 2,000 units" ? p.qty < 2000 : p.qty >= 2000)),
  );
export default function FilterPanel({ filters, onChange, products }) {
  const choices = {
    ...opts,
    category: ["All", ...new Set(products.map((p) => p.category))],
    location: ["All", ...new Set(products.map((p) => p.loc))],
  };
  return (
    <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
      {Object.keys(opts).map((k) => (
        <Select
          key={k}
          aria-label={k}
          value={filters[k]}
          onChange={(v) => onChange({ ...filters, [k]: v })}
          options={choices[k]}
        />
      ))}
    </div>
  );
}
