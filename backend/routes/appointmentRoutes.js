import express from "express";
import { bookAppointment ,getMyAppointments ,cancelAppointment } from "../controllers/appointmentController.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import patientMiddleware from "../middlewares/patientMiddleware.js";

const appointmentRouter = express.Router();

appointmentRouter.post("/book", authMiddleware, patientMiddleware,bookAppointment );  //authmiddleware -only logged in pts could book appointment
appointmentRouter.get("/my", authMiddleware, patientMiddleware, getMyAppointments);
appointmentRouter.patch("/cancel", authMiddleware, patientMiddleware, cancelAppointment);


export default appointmentRouter;