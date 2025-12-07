import express from "express";
import authAdmin from "../middleware/admin.middleware.js"
import authUser from "../middleware/user.middleware.js"
import { checkUserPOTDSubmissionHistory, createPOTD, getCurrentPOTD } from "../controllers/POTD.controller.js";

const potdRouter = express.Router();

potdRouter.post("/create/:id",authAdmin,createPOTD);
potdRouter.get("/check",authUser,getCurrentPOTD);
potdRouter.get("/submission-history",authUser,checkUserPOTDSubmissionHistory);

export default potdRouter;