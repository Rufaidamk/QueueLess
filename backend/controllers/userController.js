import userModel from "../models/userModel.js";
import authMiddleware from "../middlewares/authMiddleware.js";


const getUserProfile = async (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json(user);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export   { getUserProfile };