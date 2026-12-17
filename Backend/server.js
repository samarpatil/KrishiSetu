const { local, PORT, MONGO_URI } = require("./src/config/env");
const mongoose = require("mongoose");
const fs = require("node:fs");
const path = require("node:path");
const net = require("node:net");
const { StringDecoder } = require("node:string_decoder");
let replica, server;

async function checkPort(port, label) {
  await new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.once("error", (err) => {
      if (err.code === "EADDRINUSE") {
        reject(
          new Error(
            label +
              " port " +
              port +
              " is already in use. Stop the separate KrishiSetu server with Ctrl+C, then retry npm start.",
          ),
        );
      } else reject(err);
    });
    probe.listen(port, "127.0.0.1", () => probe.close(resolve));
  });
}

// mongodb-memory-server-core 10.4.3 treats a whole pipe chunk as one
// JSON record on DBException. Frame stdout/stderr before its handlers.
function frameMongoLogs(MongoInstance) {
  for (const method of ["stdoutHandler", "stderrHandler"]) {
    const original = MongoInstance.prototype[method];
    const streams = new WeakMap();
    MongoInstance.prototype[method] = function (chunk) {
      let state = streams.get(this);
      if (!state) {
        state = { decoder: new StringDecoder("utf8"), pending: "" };
        streams.set(this, state);
      }
      const text = state.pending + state.decoder.write(Buffer.from(chunk));
      const records = text.split(/\r?\n/);
      state.pending = records.pop();
      for (const record of records) {
        if (!record.trim()) continue;
        try {
          original.call(this, record);
        } catch (err) {
          if (
            !(err instanceof SyntaxError) ||
            !/DBException in initAndListen/i.test(record)
          )
            throw err;
          this.emit(
            "instanceError",
            new Error("MongoDB startup failed: " + record),
          );
        }
      }
    };
  }
}
async function stop() {
  server?.close();
  await mongoose.disconnect();
  await replica?.stop({ doCleanup: false });
}
async function start() {
  let uri = MONGO_URI;
  if (local) {
    await checkPort(PORT, "KrishiSetu");
    await checkPort(27187, "Local MongoDB");
    const {
      MongoMemoryReplSet,
      MongoInstance,
    } = require("mongodb-memory-server-core");
    frameMongoLogs(MongoInstance);
    const dbPath =
      process.env.KS_DATA_DIR || path.resolve(__dirname, "../.local/mongo");
    fs.mkdirSync(dbPath, { recursive: true });
    fs.accessSync(dbPath, fs.constants.R_OK | fs.constants.W_OK);
    console.log("Local database folder:", dbPath);
    console.log(
      "Starting local MongoDB. First launch downloads MongoDB 7.0.24.",
    );
    replica = await MongoMemoryReplSet.create({
      binary: { version: "7.0.24" },
      instanceOpts: [
        {
          dbPath,
          port: 27187,
          args: process.platform === "win32" ? [] : ["--nounixsocket"],
        },
      ],
      replSet: { count: 1, storageEngine: "wiredTiger" },
    });
    uri = replica.getUri("krishisetu");
  }
  await mongoose.connect(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 15000,
  });
  const hello = await mongoose.connection.db.admin().command({ hello: 1 });
  if (!hello.setName && hello.msg !== "isdbgrid")
    throw Error("Order transactions require a MongoDB replica set or Atlas.");
  if (local) await require("./src/seed/seed")();
  const app = require("./src/app");
  server = app.listen(
    PORT,
    process.env.NODE_ENV !== "production" ? "127.0.0.1" : "0.0.0.0",
    () =>
      console.log(
        process.env.NODE_ENV === "production"
          ? "KrishiSetu listening on port " + PORT
          : "KrishiSetu ready at http://127.0.0.1:" + PORT,
      ),
  );
  server.on("error", fail);
}
async function fail(err) {
  console.error(
    local
      ? err.message
      : "Startup failed (" +
          err.name +
          "). Check Atlas credentials, IP access, replica set and port.",
  );
  await stop();
  process.exit(1);
}
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, () => stop().then(() => process.exit(0)));
if (require.main === module) start().catch(fail);
module.exports = { frameMongoLogs, checkPort };
