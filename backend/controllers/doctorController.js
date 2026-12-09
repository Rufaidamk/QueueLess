import doctorModel from "../models/doctorModel.js";
import userModel from "../models/userModel.js";
import bcrypt from "bcryptjs";

// ADD DOCTOR
const addDoctor = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      specialization,
      experience,
      consultationFee,
      hospitalName,
    } = req.body;

    if (
      !name ||
      !email ||
      !password ||
      !specialization ||
      experience == null ||
      consultationFee == null ||
      !hospitalName
    ) {
      return res.status(400).json({
        message: "Please fill all required fields",
      });
    }

    const existingUser = await userModel.findOne({
      email: email.toLowerCase(),
    });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already registered",
      });
    }
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await userModel.create({
      name,
      email,
      password: hashedPassword,
      role: "doctor",
    });
    console.log("NEW DOCTOR USER ID:", newUser._id);

    const doctor = await doctorModel.create({
      userId: newUser._id,
      name,
      specialization,
      experience,
      consultationFee,
      hospitalName,
    });

    res.status(201).json({
      message: "Doctor added successfully",
      doctor,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// UPDATE DOCTOR AVAILABILITY
const updateAvailability = async (req, res) => {
  try {
    const { available } = req.body;

    if (typeof available !== "boolean") {
      return res.status(400).json({
        message: "Availability must be true or false",
      });
    }

    const doctor = await doctorModel.findOne({
      userId: req.user._id,
    });

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor profile not found",
      });
    }

    doctor.available = available;

    await doctor.save();

    res.status(200).json({
      message: "Availability updated successfully",
      available: doctor.available,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// GET ALL DOCTORS
const getAllDoctors = async (req, res) => {
  try {
    const doctors = await doctorModel
      .find()
      .select(
        "name specialization experience consultationFee hospitalName available currentStatus statusMessage expectedReturnTime statusUpdatedAt",
      );

    res.status(200).json({
      message: "Doctors fetched successfully",
      doctors,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// GET SINGLE DOCTOR
const getDoctorById = async (req, res) => {
  try {
    const doctor = await doctorModel.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor not found",
      });
    }

    res.status(200).json({
      message: "Doctor fetched successfully",
      doctor,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
// UPDATE DOCTOR LIVE STATUS
const updateDoctorStatus = async (req, res) => {
  try {
    const { currentStatus, statusMessage, expectedReturnTime } = req.body;

    const validStatuses = [
      "available",
      "in_ot",
      "in_labour_room",
      "emergency",
      "on_break",
      "unavailable",
    ];

    if (!validStatuses.includes(currentStatus)) {
      return res.status(400).json({
        message: "Invalid doctor status",
      });
    }

    const doctor = await doctorModel.findOne({
      userId: req.user._id,
    });

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor profile not found",
      });
    }

    doctor.currentStatus = currentStatus;
    doctor.statusMessage = statusMessage || "";
    doctor.expectedReturnTime = expectedReturnTime || null;
    doctor.statusUpdatedAt = new Date();

    doctor.available = currentStatus === "available";


    await doctor.save();

    // Notify connected patients about doctor status change
    req.app.get("io").emit("doctorStatusUpdated", {
      doctorId: doctor._id,
      currentStatus: doctor.currentStatus,
      statusMessage: doctor.statusMessage,
      expectedReturnTime: doctor.expectedReturnTime,
    });

    res.status(200).json({
      message: "Doctor status updated successfully",
      doctor,
    });


  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// GET LOGGED-IN DOCTOR PROFILE
const getMyDoctorProfile = async (req, res) => {
  try {
    const doctor = await doctorModel.findOne({
      userId: req.user._id,
    });

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor profile not found",
      });
    }

    res.status(200).json({
      message: "Doctor profile fetched successfully",
      doctor,
    });
  // } catch (error) {
  //   res.status(500).json({
  //     message: error.message,
  //   });
  // }
  } catch (error) {
  console.error("GET DOCTOR PROFILE ERROR:", error);

  res.status(500).json({
    message: error.message,
  });
}
};
export {
  addDoctor,
  updateAvailability,
  getAllDoctors,
  getDoctorById,
  getMyDoctorProfile,
  updateDoctorStatus,
};
