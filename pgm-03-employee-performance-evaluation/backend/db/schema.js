const mongoose = require("mongoose");

const MONGO_URL = "mongodb://127.0.0.1:27017/company";

async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}

const employeeSchema = new mongoose.Schema(
  {
    employeeId: { type: String, required: true },
    name: { type: String, required: true },
    department: { type: String, required: true },
    experience: { type: Number, required: true },
    rating: { type: Number, required: true },
    promotionEligible: Boolean
  },
  { timestamps: true }
);

const Employee = mongoose.model("Employee", employeeSchema);

module.exports = { connectDB, Employee };
