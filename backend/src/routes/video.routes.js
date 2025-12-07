import express from "express";
import authAdmin from "../middleware/admin.middleware.js";
import authUser from "../middleware/user.middleware.js";
import {
  createVideo,
  deleteVideo,
  saveVideo,
  showVideo,
} from "../controllers/video.controller.js";

const videoRouter = express.Router();

videoRouter.get("/create/:id", authAdmin, createVideo);
videoRouter.post("/save", authAdmin, saveVideo);
videoRouter.delete("/delete/:id", authAdmin, deleteVideo);
videoRouter.get("/show/:id", authUser, showVideo);


export default videoRouter;
