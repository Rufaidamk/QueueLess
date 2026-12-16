
import doctorModel from "../models/doctorModel.js";
import userModel from "../models/userModel.js";
import bcrypt from "bcryptjs";
import cloudinary from "../config/cloudinary.js";
import appointmentModel from "../models/appointmentModel.js";

const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "queueless/doctors",
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      }
    );

    uploadStream.end(fileBuffer);
  });
};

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
        "name specialization qualifications experience consultationFee hospitalName available currentStatus statusMessage expectedReturnTime statusUpdatedAt"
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
  } catch (error) {
    console.error("GET DOCTOR PROFILE ERROR:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};

// UPDATE DOCTOR PROFILE
const updateDoctorProfile = async (req, res) => {
  try {
    const {
      name,
      specialization,
      qualifications,
      experience,
      consultationFee,
      hospitalName,
      removeProfilePicture,
    } = req.body;

    console.log("REMOVE PROFILE PICTURE:", removeProfilePicture);

    const doctor = await doctorModel.findOne({
      userId: req.user._id,
    });

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor profile not found",
      });
    }

    const updates = {};

    if (name !== undefined) updates.name = name;
    if (specialization !== undefined) updates.specialization = specialization;

    if (qualifications !== undefined) {
      updates.qualifications = Array.isArray(qualifications)
        ? qualifications
        : qualifications
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean);
    }

    if (experience !== undefined) {
      updates.experience = Number(experience);
    }

    if (consultationFee !== undefined) {
      updates.consultationFee = Number(consultationFee);
    }

    if (hospitalName !== undefined) {
      updates.hospitalName = hospitalName;
    }

    // Remove existing profile picture
    if (
      removeProfilePicture === "true" ||
      removeProfilePicture === true
    ) {
      if (doctor.profilePicture?.publicId) {
        try {
          await cloudinary.uploader.destroy(
            doctor.profilePicture.publicId
          );
        } catch (cloudinaryError) {
          console.error("CLOUDINARY DELETE ERROR:", cloudinaryError);
        }
      }

      updates.profilePicture = {
        url: "",
        publicId: "",
      };
    }

    // Upload a new profile picture if selected
    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer);

      updates.profilePicture = {
        url: result.secure_url,
        publicId: result.public_id,
      };
    }

    const updatedDoctor = await doctorModel.findOneAndUpdate(
      { userId: req.user._id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    // Keep User name synchronised
    if (name !== undefined) {
      await userModel.findByIdAndUpdate(req.user._id, { name });
    }

    res.status(200).json({
      message: "Doctor profile updated successfully",
      doctor: updatedDoctor,
    });
  } catch (error) {
    console.error("UPDATE DOCTOR PROFILE ERROR:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};

// DELETE DOCTOR (ADMIN)
const deleteDoctor = async (req, res) => {
  try {
    const { id } = req.params;

    // Find doctor
    const doctor = await doctorModel.findById(id);

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor not found",
      });
    }

    // Check for active appointments
    const activeAppointment = await appointmentModel.findOne({
      doctorId: doctor._id,
      status: "booked",
    });

    if (activeAppointment) {
      return res.status(400).json({
        message:
          "Cannot delete this doctor because they have active appointments. Complete or cancel those appointments first.",
      });
    }

    // Delete profile picture from Cloudinary
    if (doctor.profilePicture?.publicId) {
      try {
        await cloudinary.uploader.destroy(
          doctor.profilePicture.publicId
        );
      } catch (cloudinaryError) {
        console.error("CLOUDINARY DELETE ERROR:", cloudinaryError);
      }
    }

    // Delete doctor profile
    await doctorModel.findByIdAndDelete(id);

    // Delete linked login account
    if (doctor.userId) {
      await userModel.findByIdAndDelete(doctor.userId);
    }

    res.status(200).json({
      message: "Doctor deleted successfully",
    });
  } catch (error) {
    console.error("DELETE DOCTOR ERROR:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};

// EXPORT CONTROLLERS
export {
  addDoctor,
  updateAvailability,
  getAllDoctors,
  getDoctorById,
  getMyDoctorProfile,
  updateDoctorStatus,
  updateDoctorProfile,
  deleteDoctor,
};
