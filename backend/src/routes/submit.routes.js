import express from "express";
import authUser from "../middleware/user.middleware.js";
import {
  submitCodeRateLimiter,
  runCodeRateLimiter,
} from "../middleware/rateLimiter.middleware.js";
import {
  postSubmitCode,
  postRunCode,
  allSubmissionByUser,
  getRecentSubmissionsByUser,
} from "../controllers/submit.controller.js";

const submitRouter = express.Router();

submitRouter.post("/run/:id", authUser, runCodeRateLimiter, postRunCode);
submitRouter.post("/submit/:id", authUser, submitCodeRateLimiter, postSubmitCode);
submitRouter.get("/recent-submission", authUser, getRecentSubmissionsByUser);
submitRouter.get("/all-submission", authUser, allSubmissionByUser);

export default submitRouter;
