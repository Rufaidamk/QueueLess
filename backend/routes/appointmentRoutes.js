import express from "express";
import { bookAppointment ,getMyAppointments ,cancelAppointment ,getAllAppointments,getDoctorAppointments ,completeAppointment} from "../controllers/appointmentController.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import patientMiddleware from "../middlewares/patientMiddleware.js"
import adminMiddleware from '../middlewares/adminMiddleware.js';
import doctorMiddleware from '../middlewares/doctorMiddleware.js';

const appointmentRouter = express.Router();

appointmentRouter.post("/book", authMiddleware, patientMiddleware,bookAppointment );  //authmiddleware -only logged in pts could book appointment
appointmentRouter.get("/my", authMiddleware, patientMiddleware, getMyAppointments);
appointmentRouter.patch("/cancel", authMiddleware, patientMiddleware, cancelAppointment);
appointmentRouter.get("/all", authMiddleware, adminMiddleware, getAllAppointments);
appointmentRouter.get("/doctor", authMiddleware, doctorMiddleware, getDoctorAppointments);
appointmentRouter.patch("/complete", authMiddleware,doctorMiddleware,  completeAppointment);



export default appointmentRouter;