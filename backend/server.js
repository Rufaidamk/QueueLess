import express from "express"
import cors from 'cors';
import "dotenv/config";

import connectDB from "./config/mongodb.js";
import authRoutes from "./routes/authRoutes.js";
import userRouter from "./routes/userRouter.js";
import doctorRouter from "./routes/doctorRoutes.js";
import appointmentRouter from "./routes/appointmentRoutes.js";

import {createServer} from "http";
import { Server } from "socket.io";


//app config

const app=express()
const port=process.env.PORT ||5000

const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PATCH"]
  }
});
app.set("io", io);
io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("A user disconnected:", socket.id);
  });
});

//middleswares
app.use(express.json());
app.use(cors());

//API ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/user", userRouter);
app.use("/api/doctor", doctorRouter);
app.use("/api/appointment", appointmentRouter);

// Database connection
connectDB();

//test API
app.get('/',(req,res)=>{
    res.send("QueueLess Server is working ")
})

httpServer.listen(port, () => {
  console.log("server started on PORT:" + port);
});