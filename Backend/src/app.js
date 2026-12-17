const express = require("express");
const cors = require("cors");

const routes = require("./routes");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/error");

const app = express();

const production = process.env.NODE_ENV === "production";
const { rateLimit } = require("express-rate-limit");
const helmet = require("helmet");
const mongoose = require("mongoose");
app.disable("x-powered-by");
if (production) {
  if (process.env.RENDER === "true") app.set("trust proxy", 1);
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          "upgrade-insecure-requests":
            process.env.RENDER === "true" ? [] : null,
        },
      },
    }),
  );
} else
  app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.get("/api/health", async (req, res) => {
  res.set("Cache-Control", "no-store");
  try {
    if (mongoose.connection.readyState !== 1) throw new Error();
    await mongoose.connection.db.command({ ping: 1 }, { timeoutMS: 3000 });
    res.json({ success: true, local: require("./config/env").local });
  } catch {
    res.status(503).json({ success: false, message: "Database unavailable" });
  }
});
if (production) {
  const limit = (max) =>
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: max,
      standardHeaders: true,
      legacyHeaders: false,
      message: {
        success: false,
        message: "Too many requests. Try again later.",
      },
    });
  app.use("/api", limit(900));
  app.use(["/api/auth/login", "/api/auth/register"], limit(30));
}
app.use(express.json({ limit: "64kb" }));
app.use("/api", routes);

const dist = require("node:path").resolve(__dirname, "../../Frontend/dist");
app.use(express.static(dist));
app.get(/^(?!\/api(?:\/|$)).*/, (req, res) =>
  res.sendFile(dist + "/index.html"),
);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
