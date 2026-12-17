const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const { MongoMemoryReplSet } = require("mongodb-memory-server-core");
test("marketplace transaction and access controls", async (t) => {
  require("../server").frameMongoLogs(
    require("mongodb-memory-server-core").MongoInstance,
  );
  const db = await MongoMemoryReplSet.create({
    binary: { version: "7.0.24" },
    instanceOpts: [
      { args: process.platform === "win32" ? [] : ["--nounixsocket"] },
    ],
    replSet: { count: 1, storageEngine: "wiredTiger" },
  });
  t.after(async () => {
    await mongoose.disconnect();
    await db.stop();
  });
  await mongoose.connect(db.getUri("integration"));
  const server = require("../src/app").listen(0, "127.0.0.1");
  await require("events").once(server, "listening");
  t.after(() => server.close());
  async function api(
    path,
    token,
    body,
    status = 200,
    method = body ? "POST" : "GET",
  ) {
    const r = await fetch(
      "http://127.0.0.1:" + server.address().port + "/api/" + path,
      {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify(body),
      },
    );
    const result = await r.json();
    assert.equal(r.status, status, path + ": " + result.message);
    return result.data;
  }
  const account = (role) => ({
    role,
    name: role,
    email: role + "@sample.test",
    password: "Example1234",
  });
  await api("auth/register", null, account("admin"), 400);
  await api("orders/my", null, undefined, 401);
  const { token: f } = await api("auth/register", null, account("farmer"), 201);
  const { token: b } = await api("auth/register", null, account("buyer"), 201);
  await api("auth/login", null, account("buyer"));
  await api("admin/users", b, undefined, 403);
  await api("dashboard/farmer", f);
  await api("dashboard/buyer", b);
  const { product } = await api(
    "products",
    f,
    {
      name: "Tomatoes",
      category: "Vegetables",
      quality: "A",
      unit: "kg",
      pricePerUnit: 24,
      quantity: 10,
      location: { address: "Bhopal" },
    },
    201,
  );
  await api("products/" + product._id, b, { quantity: 40 }, 403, "PATCH");
  await api("products/" + product._id, f, { pricePerUnit: 24 }, 200, "PATCH");
  await api("suppliers", f, { name: "Test Farm" }, 201);
  assert.equal((await api("inventory", f)).supplier.verified, false);
  const stock = async () =>
    (await api("products/" + product._id)).product.quantity;
  assert.equal(
    (await api("matches?productName=Tomatoes&quantity=10", b)).matches.length,
    1,
  );
  const order = {
    product: product._id,
    quantity: 10,
    deliveryAddress: { address: "Bhopal" },
  };
  const { order: first } = await api("orders", b, order, 201);
  assert.equal(first.totalAmount, 240);
  assert.equal(await stock(), 0);
  const change = (id, token, status, code) =>
    api("orders/" + id + "/status", token, { status }, code, "PATCH");
  await change(first._id, b, "accepted", 403);
  await change(first._id, b, "cancelled");
  assert.equal(await stock(), 10);
  const demand = async () =>
    (await api("forecast?productName=Tomatoes", f)).totalDemand;
  assert.equal(await demand(), 0);
  const { token: other } = await api(
    "auth/register",
    null,
    { ...account("buyer"), email: "second@sample.test" },
    201,
  );
  const results = await Promise.allSettled(
    [b, other].map((token) => api("orders", token, order, 201)),
  );
  const winner = results[0].status === "fulfilled" ? b : other;
  assert.match(
    results.find((r) => r.status === "rejected")?.reason.message || "",
    /not available|stock changed|available/i,
  );
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  assert.equal(await stock(), 0);
  const id = results.find((r) => r.status === "fulfilled").value.order._id;
  for (const status of ["accepted", "processing", "completed"])
    await change(id, f, status);
  assert.equal(await demand(), 10);
  assert.equal((await api("dashboard/buyer", winner)).spending, 240);
  assert.ok((await api("notifications", f)).notifications.length);
  assert.equal((await api("orders/received", f)).orders.length, 2);
});
