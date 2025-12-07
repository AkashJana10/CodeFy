import express from "express";
import cookieParser from "cookie-parser";
import "dotenv/config";
import connectMDB from "./src/db/connectMongoose.js";
import redisClient from "./src/db/redisDb.js";
import userRouter from "./src/routes/user.routes.js";
import adminRouter from "./src/routes/admin.routes.js";
import problemRouter from "./src/routes/problem.routes.js";
import submitRouter from "./src/routes/submit.routes.js";
import chartRouter from "./src/routes/chartAi.routes.js";
import videoRouter from "./src/routes/video.routes.js";
import paymentRouter from "./src/routes/payment.routes.js";
import potdRouter from "./src/routes/potd.routes.js";
import cors from "cors";
import path from "path";
connectALL();

const app = express();
const port = process.env.PORT || 8000;
const __dirname = path.resolve();

app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());
app.use(cookieParser());

app.use("/user", userRouter);
app.use("/admin", adminRouter);
app.use("/problem", problemRouter);
app.use("/submission", submitRouter);
app.use("/chart", chartRouter);
app.use("/video", videoRouter);
app.use("/payment", paymentRouter);
app.use("/potd", potdRouter);

// Serve static files
app.use(express.static(path.join(__dirname, "/frontend/dist")));

// Catch-all route - FIXED VERSION
app.get("*", (req, res) => {
  res.sendFile(path.resolve(__dirname, "frontend", "dist", "index.html"));
});


async function connectALL() {
  try {
    await Promise.all([connectMDB(), redisClient.connect()]);
    console.log("All db is connected");
    app.listen(port, () => {
      console.log(`The server is running on :-  http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Error", error);
  }
}