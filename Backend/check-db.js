const { MONGO_URI } = require("./src/config/env");
const mongoose = require("mongoose");
async function check() {
  if (!MONGO_URI) throw Error("Set MONGO_URI in Backend/.env first");
  await mongoose.connect(MONGO_URI, {
    serverSelectionTimeoutMS: 12000,
    maxPoolSize: 2,
    autoIndex: false,
    autoCreate: false,
  });
  const db = mongoose.connection.db;
  await db.command({ ping: 1 });
  const info = await db.admin().command({ hello: 1 });
  if (!info.setName && info.msg !== "isdbgrid")
    throw Error("Transactions require Atlas or a replica set");
  await db.collection("products").findOne({}, { projection: { _id: 1 } });
  console.log(
    "Database ping and product read passed. Database:",
    db.databaseName,
  );
}
check()
  .catch((e) => {
    console.error(
      "Database check failed.",
      e.name,
      "Check the database user, password encoding, database name, DNS and Atlas IP access list.",
    );
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
