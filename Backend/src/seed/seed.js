const User = require("../models/User");
const Product = require("../models/Product");
module.exports = async function seed() {
  if (await User.exists({})) return;
  const passwordHash = await require("bcryptjs").hash("Harvest123!", 12);
  const [farmer] = await User.create(
    ["farmer", "buyer", "admin"].map((role) => ({
      name: "Demo " + role,
      role,
      email: role + "@example.test",
      passwordHash,
    })),
  );
  const { products } = await import("../../../Frontend/src/data/products.js");
  await Product.insertMany(
    products.map((p) => ({
      seller: farmer._id,
      name: p.name,
      category: p.category,
      location: { address: p.loc },
      quantity: p.qty,
      unit: "kg",
      pricePerUnit: p.price,
      quality: p.quality.slice(-1),
    })),
  );
};
