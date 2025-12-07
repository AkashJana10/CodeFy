import Problem from "../models/problem.models.js";
import POTD from "../models/potd.models.js";
import Submission from "../models/submission.models.js";
import User from "../models/user.models.js";

export const createPOTD = async (req, res) => {
  try {
    const problemId = req.params.id;
    if (!problemId) {
      return res
        .status(400)
        .json({ success: false, message: "Problem ID is required" });
    }

    const problem = await Problem.findById(problemId);
    if (!problem) {
      return res
        .status(404)
        .json({ success: false, message: "Problem not found" });
    }

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);

    const currentPOTD = await POTD.findOne({
      submissionDate: {
        $gte: today,
        $lt: tomorrow,
      },
    });

    if (currentPOTD) {
      return res.status(400).json({
        success: false,
        message: "Problem of the Day has already been created for today",
      });
    }
    const potd = await POTD.create({
      problemId: problemId,
      submissionDate: new Date(),
    });

    return res.status(201).json({
      success: true,
      potd,
      message: "Problem of the Day created successfully",
    });
  } catch (error) {
    console.error("Error in createPOTD:", error.message);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getCurrentPOTD = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const currentPOTD = await POTD.findOne({
      submissionDate: {
        $gte: today,
        $lt: tomorrow,
      },
    }).populate("problemId", "title description difficulty tags");

    if (!currentPOTD) {
      return res.status(404).json({
        success: false,
        message: "No POTD found for today",
      });
    }

    return res.status(200).json({
      success: true,
      potd: currentPOTD,
      message: "potd fetch successfully",
    });
  } catch (error) {
    console.error("Error getting current POTD:", error.message);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const checkUserPOTDSubmissionHistory = async (req, res) => {
  try {
    const userId = req.user._id;
    if (!userId)
      return res
        .status(404)
        .json({ success: false, message: "Unothorized user" });
    const user = await User.findById(userId);
    return res
      .status(201)
      .json({
        success: true,
        potdSolved: user.potdSolved || [],
        message: "POTD submission history fetched successfully",
      });
  } catch (error) {
    console.error("Error checking user POTD submission History:", error.message);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const deletePOTD = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedPOTD = await POTD.findByIdAndDelete(id);

    if (!deletedPOTD) {
      return res.status(404).json({
        success: false,
        message: "POTD not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "POTD deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting POTD:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
