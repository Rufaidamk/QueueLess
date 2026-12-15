import appointmentModel from "../models/appointmentModel.js";
import doctorModel from "../models/doctorModel.js";

// BOOK APPOINTMENT
const bookAppointment = async (req, res) => {
  try {
    const { doctorId, appointmentDate } = req.body;

    if (!doctorId || !appointmentDate) {
      return res.status(400).json({
        message: "Doctor and appointment date are required",
      });
    }

    const date = new Date(appointmentDate);

    if (isNaN(date.getTime()) || date <= new Date()) {
      return res.status(400).json({
        message: "Please select a valid future appointment date",
      });
    }

    // Find doctor
    const doctor = await doctorModel.findById(doctorId);

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor not found",
      });
    }

    // Check doctor's live availability
    if (!doctor.available || doctor.currentStatus !== "available") {
      return res.status(400).json({
        message: "Doctor is currently unavailable for booking",
        currentStatus: doctor.currentStatus,
        statusMessage: doctor.statusMessage,
        expectedReturnTime: doctor.expectedReturnTime,
      });
    }

    // Check duplicate appointment for same doctor and exact time
    const duplicateAppointment = await appointmentModel.findOne({
      doctorId,
      appointmentDate: date,
      status: { $ne: "cancelled" },
    });

    if (duplicateAppointment) {
      return res.status(409).json({
        message: "This time slot is already booked. Please select another time.",
      });
    }

    // Find appointments on the same UTC calendar day
    const startOfDay = new Date(date);
    startOfDay.setUTCHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setUTCHours(23, 59, 59, 999);


    //  one booking per patient, per doctor, per day
    const alreadyBooked = await appointmentModel.findOne({
      patientId: req.user._id,
      doctorId,
      appointmentDate: { $gte: startOfDay, $lte: endOfDay },
      status: "booked",
    });

    if (alreadyBooked) {
      return res.status(409).json({
        message: "You already have an appointment with this doctor on this day.",
      });
    }
    

    // const existingAppointments = await appointmentModel.countDocuments({
    //   doctorId,
    //   appointmentDate: {
    //     $gte: startOfDay,
    //     $lte: endOfDay,
    //   },
    //   status: { $ne: "cancelled" },
    // });

    // const tokenNumber = existingAppointments + 1;

     const lastAppointment = await appointmentModel
      .findOne({
        doctorId,
        appointmentDate: { $gte: startOfDay, $lte: endOfDay },
      })
      .sort({ tokenNumber: -1 });

    const tokenNumber = (lastAppointment?.tokenNumber || 0) + 1;

    // Create appointment
    const appointment = await appointmentModel.create({
      patientId: req.user._id,
      doctorId,
      appointmentDate: date,
      tokenNumber,
    });

    // Emit live queue update
    const io = req.app.get("io");

    io.emit("queueUpdated", {
      doctorId: appointment.doctorId,
      appointmentDate: appointment.appointmentDate,
    });

    res.status(201).json({
      message: "Appointment booked successfully",
      appointment,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// GET PATIENT APPOINTMENTS
const getMyAppointments = async (req, res) => {
  try {
    const appointments = await appointmentModel
      .find({ patientId: req.user._id })
      .populate("doctorId", "name specialization consultationFee")
      .sort({ appointmentDate: 1 });

    res.status(200).json({
      message: "Appointments fetched successfully",
      appointments,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// CANCEL APPOINTMENT
const cancelAppointment = async (req, res) => {
  try {
    const { appointmentId } = req.body;

    const appointment = await appointmentModel.findOne({
      _id: appointmentId,
      patientId: req.user._id,
    });

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found",
      });
    }

    if (appointment.status !== "booked") {
      return res.status(400).json({
        message: "Only booked appointments can be cancelled",
      });
    }

    appointment.status = "cancelled";
    await appointment.save();

    const io = req.app.get("io");

    io.emit("queueUpdated", {
      doctorId: appointment.doctorId,
      appointmentDate: appointment.appointmentDate,
    });

    res.status(200).json({
      message: "Appointment cancelled successfully",
      appointment,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// GET ALL APPOINTMENTS (ADMIN)
const getAllAppointments = async (req, res) => {
  try {
    const appointments = await appointmentModel
      .find()
      .populate("patientId", "name email")
      .populate("doctorId", "name specialization consultationFee")
      .sort({ appointmentDate: 1 });

    res.status(200).json({
      message: "All appointments fetched successfully",
      appointments,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// GET DOCTOR APPOINTMENTS
const getDoctorAppointments = async (req, res) => {
  try {
    const doctor = await doctorModel.findOne({
      userId: req.user._id,
    });

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor profile not found",
      });
    }

    const appointments = await appointmentModel
      .find({ doctorId: doctor._id })
      .populate("patientId", "name email")
      .sort({ appointmentDate: 1 });

    res.status(200).json({
      message: "Doctor appointments fetched successfully",
      appointments,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// COMPLETE APPOINTMENT
const completeAppointment = async (req, res) => {
  try {
    const { appointmentId } = req.body;

    const doctor = await doctorModel.findOne({
      userId: req.user._id,
    });

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor profile not found",
      });
    }

    const appointment = await appointmentModel.findOne({
      _id: appointmentId,
      doctorId: doctor._id,
    });

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found",
      });
    }

    if (appointment.status !== "booked") {
      return res.status(400).json({
        message: "Only booked appointments can be completed",
      });
    }

    appointment.status = "completed";
    await appointment.save();

    const io = req.app.get("io");

    io.emit("queueUpdated", {
      doctorId: doctor._id,
      appointmentDate: appointment.appointmentDate,
    });

    res.status(200).json({
      message: "Appointment completed successfully",
      appointment,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// GET QUEUE POSITION
const getQueuePosition = async (req, res) => {
  try {
    const { appointmentId } = req.params;

    const appointment = await appointmentModel.findOne({
      _id: appointmentId,
      patientId: req.user._id,
    });

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found",
      });
    }

    if (appointment.status !== "booked") {
      return res.status(400).json({
        message: "Queue position is available only for booked appointments",
      });
    }

    const startOfDay = new Date(appointment.appointmentDate);
    startOfDay.setUTCHours(0, 0, 0, 0);

    const endOfDay = new Date(appointment.appointmentDate);
    endOfDay.setUTCHours(23, 59, 59, 999);

    const patientsAhead = await appointmentModel.countDocuments({
      doctorId: appointment.doctorId,
      appointmentDate: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
      tokenNumber: { $lt: appointment.tokenNumber },
      status: "booked",
    });

    const estimatedWaitingTime = patientsAhead * 15;

    res.status(200).json({
      message: "Queue position fetched successfully",
      tokenNumber: appointment.tokenNumber,
      patientsAhead,
      estimatedWaitingTime,
      estimatedWaitingTimeUnit: "minutes",
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
  getAllAppointments,
  getDoctorAppointments,
  completeAppointment,
  getQueuePosition,
};
