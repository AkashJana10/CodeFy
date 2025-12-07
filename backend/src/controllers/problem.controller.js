import Problem from "../models/problem.models.js";
import Submission from "../models/submission.models.js";
import User from "../models/user.models.js";
import { v2 as cloudinary } from "cloudinary";
import Video from "../models/videoSchema.models.js";
import {
  getLanguageById,
  submitCode,
  submitToken,
} from "../utils/problem.utils.js";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const createProblem = async (req, res) => {
  try {
    const {
      title,
      description,
      difficulty,
      tags,
      visibleTestCase,
      hiddenTestCase,
      startCode,
      refrenceSolution,
    } = req.body;

    if (!title?.trim() || !description?.trim() || !difficulty) {
      return res.status(422).json({
        success: false,
        message: "Title, description, and difficulty are required",
      });
    }

    if (
      !visibleTestCase ||
      !Array.isArray(visibleTestCase) ||
      visibleTestCase.length === 0
    ) {
      return res.status(422).json({
        success: false,
        message: "At least one visible test case is required",
      });
    }

    if (
      !refrenceSolution ||
      !Array.isArray(refrenceSolution) ||
      refrenceSolution.length === 0
    ) {
      return res.status(422).json({
        success: false,
        message: "At least one reference solution is required",
      });
    }

    if (!req.user?._id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    // Test reference solutions
    for (const solution of refrenceSolution) {
      const { language, completeCode } = solution;

      if (!language || !completeCode) {
        return res.status(422).json({
          success: false,
          message: "Each solution must have language and completeCode",
        });
      }

      const languageId = getLanguageById(language);
      if (!languageId) {
        return res.status(422).json({
          success: false,
          message: `Unsupported language: ${language}`,
        });
      }

      // Test with visible test cases
      const submissions = visibleTestCase.map((testCase) => ({
        source_code: completeCode,
        language_id: languageId,
        stdin: testCase.input,
        expected_output: testCase.output,
      }));

      const submitResult = await submitCode(submissions);
      const resultTokens = submitResult.map((result) => result.token);
      const testResults = await submitToken(resultTokens);
      console.log(testResults);

      for (const test of testResults) {
        if (test.status_id === 4) {
          return res.status(422).json({
            success: false,
            message: `Reference solution failed test case: Expected ${test.expected_output}, Got ${test.stdout}`,
          });
        } else if (test.status_id !== 3) {
          // Status 3 is success
          return res.status(422).json({
            success: false,
            message: `Reference solution error: Status ${test.status_id} - ${
              test.status?.description || "Unknown error"
            }`,
          });
        }
      }
    }

    // Create problem
    const userProblem = await Problem.create({
      title: title.trim(),
      description: description.trim(),
      difficulty,
      tags: tags || [],
      visibleTestCase,
      hiddenTestCase: hiddenTestCase || [],
      startCode: startCode || [],
      refrenceSolution,
      problemCreater: req.user._id,
    });

    return res.status(200).json({
      success: true,
      data: userProblem,
      message: "Problem created successfully",
    });
  } catch (error) {
    console.error("Error in createProblem:", error);

    // Mongoose validation error
    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((err) => err.message);
      return res.status(422).json({
        success: false,
        message: "Validation failed",
        errors,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const updateProblem = async (req, res) => {
  const { id } = req.params;
  const {
    title,
    description,
    difficulty,
    tags,
    visibleTestCase,
    hiddenTestCase,
    startCode,
    refrenceSolution,
    problemCreater,
  } = req.body;
  try {
    if (!id) return res.status(404).send("Id is missing !");
    const dsaProblem = await Problem.findById(id);
    // console.log(dsaProblem);
    if (!dsaProblem) return res.status(404).send("Problem cannot find !");
    for (const { language, completeCode } of refrenceSolution) {
      const languageId = getLanguageById(language);
      const submissions = visibleTestCase.map((element) => ({
        source_code: completeCode,
        language_id: languageId,
        stdin: element.input,
        expected_output: element.output,
      }));
      const submitResult = await submitCode(submissions);
      const resultToken = submitResult.map((value) => value.token);
      const testResult = await submitToken(resultToken);
      console.log(testResult);
      for (const test of testResult) {
        if (test.status_id == 4)
          return res
            .status(400)
            .json({ success: false, message: "Wrong Answer" });
        else if (test.status_id == 5)
          return res
            .status(400)
            .json({ success: false, message: "Time Limit Exceeded" });
        else if (test.status_id == 6)
          return res
            .status(400)
            .json({ success: false, message: "Compilation Error" });
        else if (test.status_id == 7)
          return res
            .status(400)
            .json({ success: false, message: "Runtime Error" });
        else if (test.status_id > 7)
          return res
            .status(400)
            .json({ success: false, message: "Runtime Error" });
      }
    }
    const updateRes = await Problem.findOneAndUpdate(
      { _id: id },
      { ...req.body, problemCreater: req.user._id },
      { runValidators: true, new: true }
    );
    if (!updateRes)
      return res
        .status(404)
        .json({ success: false, message: "problem updated error in db" });
    return res.status(200).json({
      success: true,
      data: updateRes,
      message: "Problem updated successfully",
    });
  } catch (error) {
    console.log("Error in update problem: ", error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteProblem = async (req, res) => {
  const problemId = req.params.id;
  try {
    if (!problemId)
      return res.status(400).json({
        success: false,
        message: "problem  id is messing",
      });
    const deleteProblem = await Problem.findByIdAndDelete({ _id: problemId });
    if (!deleteProblem)
      return res.status(400).json({
        success: false,
        message: "problem is messing",
      });
    const video = await Video.findOneAndDelete({ problemId });
    if (video) {
      await cloudinary.uploader.destroy(video.cloudinaryPublicId, {
        resource_type: "video",
        invalidate: true,
      });
    }
    const sub = await Submission.findOneAndDelete({ problemId });
    return res.status(200).json({
      success: true,
      message: "Delete problem successfully",
    });
  } catch (error) {
    console.log("Error in delete problem: ", error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getProblemById = async (req, res) => {
  const { id } = req.params;
  try {
    if (!id) return res.status(400).send("Id is missing !");
    const problem = await Problem.findById(id).select(
      "_id title description difficulty tags visibleTestCase startCode refrenceSolution"
    );
    if (!problem) return res.status(401).send("Problem cannot find");
    return res.status(200).json({
      success: true,
      message: "Get problem fetch seccessfully",
      problem: problem || [],
    });
  } catch (error) {
    console.log("Error in get problem by id : ", error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllProblem = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;

  try {
    const skip = (page - 1) * limit;
    const [totalProblems, problems] = await Promise.all([
      Problem.countDocuments(),
      Problem.find()
        .skip(skip)
        .limit(limit) 
        .select("_id title difficulty tags")
        .sort({ _id: 1 })
    ]);

    if (problems.length === 0 && page === 1) {
      return res.status(404).json({
        success: false,
        message: "No problems found",
      });
    }

    // Calculate pagination info
    const totalPages = Math.ceil(totalProblems / limit);
    const hasMore = page < totalPages;

    return res.status(200).json({
      success: true,
      message: "Problems fetched successfully",
      page,
      limit,
      totalProblems,
      totalPages,
      hasMore,
      problems: problems || [],
    });
  } catch (error) {
    console.error("Error in getAllProblem:", error.message);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getAllAdminProblem = async (req, res) => {
  try {
    const problems = await Problem.find();
    if (problems.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No problems found",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Problems fetched successfully",
      problems: problems || [],
    });
  } catch (error) {
    console.error("Error in getAllProblem:", error.message);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const allProblemSolvedByUser = async (req, res) => {
  try {
    const userId = req.user._id;
    const problems = await User.findById(userId).populate({
      path: "problemSolved",
      select: "_id title difficulty tags updatedAt",
    });
    return res.status(200).json({
      success: true,
      message: "user problems solved fetched successfully",
      problems: problems.problemSolved || [],
    });
  } catch (error) {
    console.log("Error in solved problem by user", error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllIndividualProblemSubmission = async (req, res) => {
  try {
    const userId = req.user._id;
    const problemId = req.params.id;
    const submissionProblem = await Submission.find({ userId, problemId });
    if (submissionProblem.length == 0)
      return res
        .status(200)
        .json({ success: true, message: "No submission is present" });
    return res.status(200).json({
      success: true,
      message: "problem solved fetched successfully",
      submissionProblem,
    });
  } catch (error) {
    console.log("Error in getAllIndividualProblemSubmission", error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

