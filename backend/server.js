import express from "express";
import cors from "cors";
import "dotenv/config";

import connectDB from "./config/mongodb.js";
import authRoutes from "./routes/authRoutes.js";
import userRouter from "./routes/userRouter.js";
import doctorRouter from "./routes/doctorRoutes.js";
import appointmentRouter from "./routes/appointmentRoutes.js";

import { createServer } from "http";
import { Server } from "socket.io";

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || "*",
    methods: ["GET", "POST", "PATCH", "DELETE"],
  },
});

app.set("io", io);

io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("A user disconnected:", socket.id);
  });
});

app.use(express.json());

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "*",
  }),
);

let dbPromise;

app.use(async (req, res, next) => {
  try {
    if (!dbPromise) {
      dbPromise = connectDB();
    }

    await dbPromise;
    next();
  } catch (error) {
    dbPromise = null;
    next(error);
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/user", userRouter);
app.use("/api/doctor", doctorRouter);
app.use("/api/appointment", appointmentRouter);


app.get("/", (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>QueueLess</title>
        <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' rx='22' fill='%23EAF7F4'/%3E%3Ctext x='50' y='73' text-anchor='middle' font-family='Arial' font-size='76' font-weight='bold' fill='%2317474B'%3EQ%3C/text%3E%3C/svg%3E">
      </head>
      <body>
        <h1>QueueLess</h1>
        <p>Server is working successfully.</p>
      </body>
    </html>
  `);
});

app.get("/favicon.svg", (req, res) => {
  res.type("image/svg+xml").send(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <rect width="100" height="100" rx="22" fill="#EAF7F4"/>
      <text
        x="50"
        y="73"
        text-anchor="middle"
        font-family="Arial, sans-serif"
        font-size="76"
        font-weight="bold"
        fill="#17474B"
      >Q</text>
    </svg>
  `);
});

if (!process.env.VERCEL) {
  httpServer.listen(process.env.PORT || 5000, () => {
    console.log("QueueLess server started");
  });
}

export default httpServer;
