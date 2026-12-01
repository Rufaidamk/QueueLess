import express from "express"
import cors from 'cors';
import 'dotenv/config'
import connectDB from "./config/mongodb.js";
import authRoutes from "./routes/authRoutes.js";
import dotenv  from "dotenv";
import userRouter from "./routes/userRouter.js";
import doctorRouter from "./routes/doctorRoutes.js";
import appointmentRouter from "./routes/appointmentRoutes.js";



dotenv.config();

//app config

const app=express()
const port=process.env.PORT ||5000

//middleswares

app.use(express.json());
app.use(cors());
app.use("/api/auth", authRoutes);
app.use("/api/user", userRouter);
app.use("/api/doctor", doctorRouter);
app.use("/api/appointment", appointmentRouter);
connectDB();

//test API

app.get('/',(req,res)=>{
    res.send("QueueLess Server is working ")
})

app.listen(port ,() => console.log('server started on PORT:'+port))