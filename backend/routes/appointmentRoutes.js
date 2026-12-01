import express from "express";
import { bookAppointment } from "../controllers/appointmentController.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import patientMiddleware from "../middlewares/patientMiddleware.js";

const appointmentRouter = express.Router();

appointmentRouter.post(
  "/book",
  authMiddleware,
  bookAppointment,patientMiddleware 
);  //authmiddleware -only logged in pts could book appointment

export default appointmentRouter;