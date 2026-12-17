const router = require("express").Router();
const protect = require("../middleware/auth");
const role = require("../middleware/role");
const Order = require("../models/Order");
const Product = require("../models/Product");
const Supplier = require("../models/Supplier");
router.get("/inventory", protect, role("farmer"), async (req, res) => {
  const products = await Product.find({
    seller: req.user._id,
    status: { $ne: "inactive" },
  }).sort({ createdAt: -1 });
  const supplier = await Supplier.findOne({ owner: req.user._id });
  res.json({ data: { products, supplier } });
});
router.get("/platform-orders", protect, role("admin"), async (req, res) => {
  const orders = await Order.find()
    .populate("buyer seller product", "name org")
    .sort({ createdAt: -1 });
  res.json({ data: { orders } });
});
module.exports = router;
