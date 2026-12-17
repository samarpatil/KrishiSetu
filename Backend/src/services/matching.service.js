const Supplier = require("../models/Supplier");

const calculateDistance = (lat1, lng1, lat2, lng2) => {
  if (
    lat1 === undefined ||
    lng1 === undefined ||
    lat2 === undefined ||
    lng2 === undefined
  ) {
    return null;
  }

  const toRadians = (degree) => (degree * Math.PI) / 180;

  const earthRadius = 6371;

  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return earthRadius * c;
};

const getQualityScore = (required, available) => {
  if (!required) return 1;

  const qualityRank = {
    A: 3,
    B: 2,
    C: 1,
  };

  return qualityRank[available] >= qualityRank[required] ? 1 : 0;
};

// Rank orderable lots using current stock, independent of supplier profile updates.
async function findMatches({
  productName,
  quantity,
  quality,
  unit,
  city,
  category,
  buyerLocation,
  maxDistance,
}) {
  const Product = require("../models/Product");
  const filter = { status: "available", unit, quantity: { $gte: quantity } };
  if (category) filter.category = String(category);
  const lots = await Product.find(filter).populate("seller", "name org").lean();
  const verified = new Set(
    (
      await Supplier.distinct("owner", { verified: true, status: "active" })
    ).map(String),
  );
  return lots
    .filter(
      (p) =>
        p.name.toLowerCase().includes(productName.trim().toLowerCase()) &&
        getQualityScore(quality, p.quality),
    )
    .map((p) => {
      const km = calculateDistance(
        buyerLocation?.lat,
        buyerLocation?.lng,
        p.location?.lat,
        p.location?.lng,
      );
      const nearby =
        !!city &&
        p.location?.address?.toLowerCase().includes(city.toLowerCase());
      return {
        ...p,
        verified: verified.has(String(p.seller?._id)),
        nearby,
        distanceKm: km,
      };
    })
    .filter(
      (p) =>
        maxDistance === undefined ||
        (p.distanceKm !== null && p.distanceKm <= maxDistance),
    )
    .sort(
      (a, b) =>
        Number(b.nearby) - Number(a.nearby) ||
        a.pricePerUnit - b.pricePerUnit ||
        Number(b.verified) - Number(a.verified),
    );
}
module.exports = { calculateDistance, findMatches };
