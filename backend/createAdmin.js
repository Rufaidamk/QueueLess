
import dotenv from "dotenv";
import connectDB from "./config/mongodb.js";
import userModel from "./models/userModel.js";
import bcrypt from "bcryptjs";

dotenv.config();

const createAdmin = async () => {
  try {
    await connectDB();

    const existingAdmin = await userModel.findOne({
      role: "admin"
    });

    if (existingAdmin) {
      console.log("Admin account already exists");
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash("Admin@123", 10);

    await userModel.create({
      name: "QueueLess Admin",
      email: "admin@queueless.com",
      password: hashedPassword,
      role: "admin"
    });

    console.log("Admin account created successfully!");
    process.exit(0);

  } catch (error) {
    console.log(error.message);
    process.exit(1);
  }
};

createAdmin();
