import express from "express";
import authAdmin from "../middleware/admin.middleware.js";
import authUser from "../middleware/user.middleware.js";
import {
  createProblem,
  deleteProblem,
  getAllProblem,
  getProblemById,
  allProblemSolvedByUser,
  updateProblem,
  getAllIndividualProblemSubmission,
  getAllAdminProblem,
} from "../controllers/problem.controller.js";

const problemRouter = express.Router();

problemRouter.post("/create", authAdmin, createProblem);
problemRouter.put("/update/:id", authAdmin, updateProblem);
problemRouter.delete("/delete/:id", authAdmin, deleteProblem);
problemRouter.get("/all-problem",authAdmin,getAllAdminProblem)

problemRouter.get("/get-by/:id", authUser, getProblemById);
problemRouter.get("/get-all", authUser, getAllProblem);
problemRouter.get("/solved-by-user", authUser, allProblemSolvedByUser);
problemRouter.get("/submission/:id", authUser, getAllIndividualProblemSubmission);

export default problemRouter;
