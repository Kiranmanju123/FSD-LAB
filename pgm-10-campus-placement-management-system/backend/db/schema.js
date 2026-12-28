const mongoose = require("mongoose");

const MONGO_URL = "mongodb://127.0.0.1:27017/placement";

async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}

const companySchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true },
    jobRole: { type: String, required: true },
    salary: { type: Number, required: true }
  },
  { timestamps: true }
);

const studentSchema = new mongoose.Schema(
  {
    studentName: { type: String, required: true },
    registrationNumber: { type: String, required: true },
    branch: { type: String, required: true },
    companyName: { type: String, required: true },
    status: { type: String, default: "Applied", enum: ["Applied", "Selected", "Rejected"] }
  },
  { timestamps: true }
);

const Company = mongoose.model("Company", companySchema);
const Student = mongoose.model("Student", studentSchema);

module.exports = { connectDB, Company, Student };
