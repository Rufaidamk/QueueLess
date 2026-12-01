import express from "express";
import { bookAppointment ,getMyAppointments } from "../controllers/appointmentController.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import patientMiddleware from "../middlewares/patientMiddleware.js";

const appointmentRouter = express.Router();

appointmentRouter.post("/book", authMiddleware,  bookAppointment,patientMiddleware );  //authmiddleware -only logged in pts could book appointment
appointmentRouter.get("/my", authMiddleware, patientMiddleware, getMyAppointments);

export default appointmentRouter;