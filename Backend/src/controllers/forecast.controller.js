const { getForecast } = require("../services/forecast.service");

const ApiError = require("../utils/ApiError");

const forecast = async (req, res) => {
  const { productName, days = 30, unit = "kg" } = req.query;

  if (
    typeof productName !== "string" ||
    !productName.trim() ||
    !["kg", "piece", "quintal", "ton"].includes(unit) ||
    !Number.isInteger(+days) ||
    +days < 1 ||
    +days > 365
  ) {
    throw new ApiError(400, "productName is required");
  }

  const result = await getForecast(productName, Number(days), unit);

  res.status(200).json({
    success: true,
    data: result,
  });
};

module.exports = {
  forecast,
};
