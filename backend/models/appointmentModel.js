import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: "User",required: true  },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor",required: true},
  appointmentDate: { type: Date, required: true  },
  tokenNumber: { type: Number,  required: true},
  status: { type: String, enum: ["booked", "completed", "cancelled"], default: "booked"}
  }, { timestamps: true });

const appointmentModel =
  mongoose.models.Appointment ||
  mongoose.model("Appointment", appointmentSchema);

export default appointmentModel;