const mongoose = require("mongoose");

const MONGO_URL = "mongodb://127.0.0.1:27017/bank";

async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}

const accountSchema = new mongoose.Schema(
  {
    accountNumber: { type: String, required: true },
    holderName: { type: String, required: true },
    balance: { type: Number, default: 0 }
  },
  { timestamps: true }
);

const Account = mongoose.model("Account", accountSchema);

module.exports = { connectDB, Account };
