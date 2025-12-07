import express from "express";
import { adminRegister } from "../controllers/admin.controller.js";
import authAdmin from "../middleware/admin.middleware.js";

const adminRouter = express.Router();

adminRouter.post("/register",authAdmin,adminRegister);

export default adminRouter;