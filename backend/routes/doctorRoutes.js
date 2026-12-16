import express from 'express';
import authMiddleware from "../middlewares/authMiddleware.js";
import { addDoctor,updateAvailability ,getMyDoctorProfile,getAllDoctors ,getDoctorById ,updateDoctorStatus ,updateDoctorProfile ,deleteDoctor} from '../controllers/doctorController.js';
import adminMiddleware from '../middlewares/adminMiddleware.js';
import  doctorMiddleware from '../middlewares/doctorMiddleware.js';
import upload from "../middlewares/uploadMiddleware.js";


const doctorRouter = express.Router();

doctorRouter.post("/add", authMiddleware, adminMiddleware, addDoctor);

doctorRouter.patch("/availability", authMiddleware, doctorMiddleware, updateAvailability);
doctorRouter.get("/all", getAllDoctors);
doctorRouter.patch( "/status", authMiddleware, doctorMiddleware, updateDoctorStatus);
doctorRouter.get("/me", authMiddleware,doctorMiddleware, getMyDoctorProfile);
doctorRouter.patch( "/profile", authMiddleware, doctorMiddleware, upload.single("profilePicture"), updateDoctorProfile);
doctorRouter.delete("/:id", authMiddleware,  adminMiddleware, deleteDoctor);


// Dynamic route LAST
doctorRouter.get("/:id", getDoctorById);

export default doctorRouter;