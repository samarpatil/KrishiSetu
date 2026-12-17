const { MONGO_URI } = require("./src/config/env");
const mongoose = require("mongoose");
const User = require("./src/models/User");
async function promote() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!MONGO_URI || !email)
    throw Error(
      "Configure external MongoDB and supply a registered account email.",
    );
  await mongoose.connect(MONGO_URI);
  const user = await User.findOneAndUpdate({ email }, { role: "admin" });
  if (!user) throw Error("No account for that email");
  console.log("Updated role to admin. Sign in again.");
}
promote()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
