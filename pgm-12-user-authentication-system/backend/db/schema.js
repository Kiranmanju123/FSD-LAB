const mongoose = require("mongoose");

const MONGO_URL = "mongodb://127.0.0.1:27017/employeeportal";

async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    salt: { type: String, required: true },
    role: { type: String, default: "employee", enum: ["employee", "admin"] },
    token: { type: String, default: "" }
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

module.exports = { connectDB, User };
