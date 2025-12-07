import express from "express";
import authUser from "../middleware/user.middleware.js";
import { chartWithAI } from "../controllers/chartAi.controller.js";
const chartRouter = express.Router();

chartRouter.post("/ai",authUser,chartWithAI);

export default chartRouter;