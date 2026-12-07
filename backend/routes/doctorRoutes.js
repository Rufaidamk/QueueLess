import express from 'express';
import authMiddleware from "../middlewares/authMiddleware.js";
import { addDoctor,updateAvailability ,getAllDoctors ,getDoctorById ,updateDoctorStatus } from '../controllers/doctorController.js';
import adminMiddleware from '../middlewares/adminMiddleware.js';
import  doctorMiddleware from '../middlewares/doctorMiddleware.js';


const doctorRouter = express.Router();

doctorRouter.post("/add", authMiddleware, adminMiddleware, addDoctor);

doctorRouter.patch("availability", authMiddleware, doctorMiddleware, updateAvailability);
doctorRouter.get("/all", getAllDoctors);
doctorRouter.get("/:id", getDoctorById);
doctorRouter.patch( "/status", authMiddleware, doctorMiddleware, updateDoctorStatus);

export default doctorRouter;