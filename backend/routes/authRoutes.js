import userModel from "../models/userModel.js";
import { loginUser, registerUser } from "../controllers/authControllers.js";
import express from 'express'


const router =express.Router();

router.post('/register',registerUser);
router.post('/login',loginUser);


export default router;