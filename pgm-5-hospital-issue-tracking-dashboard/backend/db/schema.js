const mongoose = require("mongoose");

const MONGO_URL = "mongodb://127.0.0.1:27017/hospital";

async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}

const issueSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true, enum: ["Medical Equipment", "Software Systems", "Networking Devices"] },
    priority: { type: String, required: true, enum: ["Low", "Medium", "High"] },
    status: { type: String, default: "Open", enum: ["Open", "In Progress", "Resolved"] }
  },
  { timestamps: true }
);

const Issue = mongoose.model("Issue", issueSchema);

module.exports = { connectDB, Issue };
