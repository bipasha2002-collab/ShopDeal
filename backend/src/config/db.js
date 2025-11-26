import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI;

    if (!uri) {
      console.error("❌ MONGO_URI is missing in .env file");
      process.exit(1);
    }

    await mongoose.connect(uri); // ⬅ NO OPTIONS IN MONGOOSE v8

    console.log("✅ MongoDB Connected Successfully");
  } catch (error) {
    console.error("❌ Mongo connection failed ::", error.message);
    process.exit(1);
  }
};

export default connectDB;
