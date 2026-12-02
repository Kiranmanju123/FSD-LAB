const mongoose = require("mongoose");

const MONGO_URL = "mongodb://127.0.0.1:27017/gallery";

async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}

const photoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    imageUrl: { type: String, required: true },
    likes: { type: Number, default: 0 },
    views: { type: Number, default: 0 }
  },
  { timestamps: true }
);

const Photo = mongoose.model("Photo", photoSchema);

module.exports = { connectDB, Photo };
