const path = require("node:path");
require("dotenv").config({
  path: path.resolve(__dirname, "../../.env"),
  quiet: true,
});
const local = !process.env.MONGO_URI && process.env.NODE_ENV !== "production";
if (
  !local &&
  (!process.env.MONGO_URI || !(process.env.JWT_SECRET?.length >= 32))
)
  throw Error(
    "Set MONGO_URI and a JWT_SECRET of at least 32 characters in Backend/.env",
  );
module.exports = {
  local,
  PORT: Number(process.env.PORT || 5000),
  MONGO_URI: process.env.MONGO_URI,
  JWT_SECRET:
    process.env.JWT_SECRET ||
    require("node:crypto").randomBytes(48).toString("hex"),
};
