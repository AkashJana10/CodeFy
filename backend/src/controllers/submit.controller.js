import POTD from "../models/potd.models.js";
import Problem from "../models/problem.models.js";
import Submission from "../models/submission.models.js";
import User from "../models/user.models.js";
import {
  getLanguageById,
  submitCode,
  submitToken,
} from "../utils/problem.utils.js";

export const postRunCode = async (req, res) => {
  try {
    const userId = req.user.id;
    const problemId = req.params.id;
    const { code, language } = req.body;
    if (!userId)
      return res
        .status(401)
        .json({ success: false, message: "Unauthorized user" });
    if (!code || !language || !problemId)
      return res
        .status(400)
        .json({ success: false, message: "Some fields are missing" });
    const problem = await Problem.findById(problemId);
    if (!problem)
      return res
        .status(404)
        .json({ success: false, message: "Problem not found" });
    // judge 0
    const languageId = getLanguageById(language);
    const submissions = problem.visibleTestCase.map((element) => ({
      source_code: code,
      language_id: languageId,
      stdin: element.input,
      expected_output: element.output,
    }));
    const submitResult = await submitCode(submissions);
    const resultToken = submitResult.map((value) => value.token);
    const testResult = await submitToken(resultToken);
    console.log(testResult);
    let runtime = 0;
    let memory = 0;
    let failed = 0;
    let wrongAnswer = 0;
    let compileError = 0;
    let runtimeError = 0;
    let passedTestCases = 0;
    let timeLimitExceded = 0;
    let errorMessage = null;

    for (const test of testResult) {
      if (test.status_id == 3) {
        passedTestCases++;
        runtime += parseFloat(test.time);
        memory = Math.max(memory, test.memory);
      } else if (test.status_id == 4) {
        wrongAnswer++;
        failed++;
        errorMessage = test.stderr;
      } else if (test.status_id == 5) {
        timeLimitExceded++;
        failed++;
        errorMessage = test.stderr;
      } else if (test.status_id == 6) {
        compileError++;
        failed++;
        errorMessage = test.stderr;
      } else if (test.status_id == 7) {
        runtimeError++;
        failed++;
        errorMessage = test.stderr;
      } else {
        failed++;
        errorMessage = test.stderr;
      }
    }

    let finalStatus = "Error";
    if (passedTestCases == problem.visibleTestCase.length) {
      finalStatus = "Accepted";
    } else if (compileError > 0) {
      finalStatus = "Compilation Error";
    } else if (runtimeError > 0) {
      finalStatus = "Runtime Error";
    } else if (timeLimitExceded > 0) {
      finalStatus = "Time Limit Exceeded";
    } else if (wrongAnswer > 0) {
      finalStatus = "Wrong Answer";
    } else {
      finalStatus = "Error";
    }
    return res.status(200).json({
      success: true,
      message: "runcode successfully",
      runResult: {
        status: finalStatus,
        runtime,
        memory,
        errorMessage,
        passedTestCases,
        totalTestCases: problem.visibleTestCase.length,
      },
    });
  } catch (error) {
    console.log("Error in runCode :- ", error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// export const postSubmitCode = async (req, res) => {
//   try {
//     const userId = req.user.id;
//     const problemId = req.params.id;
//     const { code, language } = req.body;

//     if (!userId)
//       return res
//         .status(401)
//         .json({ success: false, message: "Unauthorized user" });
//     if (!code || !language || !problemId)
//       return res
//         .status(400)
//         .json({ success: false, message: "Some fields are missing" });

//     const problem = await Problem.findById(problemId);
//     if (!problem)
//       return res
//         .status(404)
//         .json({ success: false, message: "Problem not found" });

//     // Create submission with initial data - INCLUDING submittedAt
//     const submissionData = {
//       userId,
//       problemId,
//       code,
//       language,
//       status: "Pending",
//       totalTestCases: problem.hiddenTestCase.length,
//       submittedAt: new Date(), // Set submission time when creating
//     };

//     const submittedResult = await Submission.create(submissionData);

//     // Judge the code
//     const languageId = getLanguageById(language);
//     const submissions = problem.hiddenTestCase.map((element) => ({
//       source_code: code,
//       language_id: languageId,
//       stdin: element.input,
//       expected_output: element.output,
//     }));

//     const submitResult = await submitCode(submissions);
//     const resultToken = submitResult.map((value) => value.token);
//     const testResult = await submitToken(resultToken);

//     let runtime = 0;
//     let memory = 0;
//     let failed = 0;
//     let wrongAnswer = 0;
//     let compileError = 0;
//     let runtimeError = 0;
//     let passedTestCases = 0;
//     let timeLimitExceded = 0;
//     let errorMessage = null;

//     for (const test of testResult) {
//       if (!test) continue;

//       if (test.status_id === 3) {
//         passedTestCases++;
//         runtime += parseFloat(test.time || 0);
//         memory = Math.max(memory, parseFloat(test.memory || 0));
//       } else if (test.status_id === 4) {
//         wrongAnswer++;
//         failed++;
//         errorMessage = test.stderr || "Wrong Answer";
//       } else if (test.status_id === 5) {
//         timeLimitExceded++;
//         failed++;
//         errorMessage = test.stderr || "Time Limit Exceeded";
//       } else if (test.status_id === 6) {
//         compileError++;
//         failed++;
//         errorMessage =
//           test.compile_output || test.stderr || "Compilation Error";
//       } else if (test.status_id === 7) {
//         runtimeError++;
//         failed++;
//         errorMessage = test.stderr || "Runtime Error";
//       } else {
//         failed++;
//         errorMessage = test.stderr || `Error: Status ${test.status_id}`;
//       }
//     }

//     // Calculate average runtime
//     if (passedTestCases > 0) {
//       runtime = runtime / passedTestCases;
//     }

//     let finalStatus = "Error";
//     if (passedTestCases === problem.hiddenTestCase.length) {
//       finalStatus = "Accepted";
//     } else if (compileError > 0) {
//       finalStatus = "Compilation Error";
//     } else if (runtimeError > 0) {
//       finalStatus = "Runtime Error";
//     } else if (timeLimitExceded > 0) {
//       finalStatus = "Time Limit Exceeded";
//     } else if (wrongAnswer > 0) {
//       finalStatus = "Wrong Answer";
//     } else {
//       finalStatus = "Error";
//     }

//     const updatedSubmission = await Submission.findByIdAndUpdate(
//       submittedResult._id,
//       {
//         status: finalStatus,
//         runtime: parseFloat(runtime.toFixed(3)),
//         memory,
//         errorMessage,
//         passedTestCases,
//         totalTestCases: problem.hiddenTestCase.length,
//       },
//       { new: true }
//     );

//     if (
//       finalStatus === "Accepted" &&
//       !req.user.problemSolved.includes(problemId)
//     ) {
//       req.user.problemSolved.push(problemId);
//       await req.user.save();
//     }
//     const today = new Date();
//     today.setHours(0, 0, 0, 0);
//     const tomorrow = new Date(today);
//     tomorrow.setDate(tomorrow.getDate() + 1);
//     const currentPOTD = await POTD.findOne({
//       submissionDate: {
//         $gte: today,
//         $lt: tomorrow,
//       },
//     });
//     if (
//       finalStatus === "Accepted" &&
//       currentPOTD.problemId === problemId &&
//       !req.user.potdSolved.includes(problemId)
//     ) {
//       req.user.potdSolved.push({ problemId, solvedAt: Date.now });
//       await req.user.save();
//     }
//     return res.status(200).json({
//       success: true,
//       message: "Submission evaluated successfully",
//       submittedResult: {
//         status: finalStatus,
//         runtime: parseFloat(runtime.toFixed(3)),
//         memory,
//         errorMessage,
//         passedTestCases,
//         totalTestCases: problem.hiddenTestCase.length,
//         submissionId: updatedSubmission._id,
//         submittedAt: updatedSubmission.submittedAt,
//       },
//     });
//   } catch (error) {
//     console.log("Error in submit code:", error.message);
//     return res
//       .status(500)
//       .json({ success: false, message: "Internal server error" });
//   }
// };

export const postSubmitCode = async (req, res) => {
  try {
    const userId = req.user.id;
    const problemId = req.params.id;
    const { code, language } = req.body;

    if (!userId)
      return res
        .status(401)
        .json({ success: false, message: "Unauthorized user" });
    if (!code || !language || !problemId)
      return res
        .status(400)
        .json({ success: false, message: "Some fields are missing" });

    const problem = await Problem.findById(problemId);
    if (!problem)
      return res
        .status(404)
        .json({ success: false, message: "Problem not found" });

    // Create submission with initial data - INCLUDING submittedAt
    const submissionData = {
      userId,
      problemId,
      code,
      language,
      status: "Pending",
      totalTestCases: problem.hiddenTestCase.length,
      submittedAt: new Date(), // Set submission time when creating
    };

    const submittedResult = await Submission.create(submissionData);

    // Judge the code
    const languageId = getLanguageById(language);
    const submissions = problem.hiddenTestCase.map((element) => ({
      source_code: code,
      language_id: languageId,
      stdin: element.input,
      expected_output: element.output,
    }));

    const submitResult = await submitCode(submissions);
    const resultToken = submitResult.map((value) => value.token);
    const testResult = await submitToken(resultToken);

    let runtime = 0;
    let memory = 0;
    let failed = 0;
    let wrongAnswer = 0;
    let compileError = 0;
    let runtimeError = 0;
    let passedTestCases = 0;
    let timeLimitExceded = 0;
    let errorMessage = null;

    for (const test of testResult) {
      if (!test) continue;

      if (test.status_id === 3) {
        passedTestCases++;
        runtime += parseFloat(test.time || 0);
        memory = Math.max(memory, parseFloat(test.memory || 0));
      } else if (test.status_id === 4) {
        wrongAnswer++;
        failed++;
        errorMessage = test.stderr || "Wrong Answer";
      } else if (test.status_id === 5) {
        timeLimitExceded++;
        failed++;
        errorMessage = test.stderr || "Time Limit Exceeded";
      } else if (test.status_id === 6) {
        compileError++;
        failed++;
        errorMessage =
          test.compile_output || test.stderr || "Compilation Error";
      } else if (test.status_id === 7) {
        runtimeError++;
        failed++;
        errorMessage = test.stderr || "Runtime Error";
      } else {
        failed++;
        errorMessage = test.stderr || `Error: Status ${test.status_id}`;
      }
    }

    // Calculate average runtime
    if (passedTestCases > 0) {
      runtime = runtime / passedTestCases;
    }

    let finalStatus = "Error";
    if (passedTestCases === problem.hiddenTestCase.length) {
      finalStatus = "Accepted";
    } else if (compileError > 0) {
      finalStatus = "Compilation Error";
    } else if (runtimeError > 0) {
      finalStatus = "Runtime Error";
    } else if (timeLimitExceded > 0) {
      finalStatus = "Time Limit Exceeded";
    } else if (wrongAnswer > 0) {
      finalStatus = "Wrong Answer";
    } else {
      finalStatus = "Error";
    }

    const updatedSubmission = await Submission.findByIdAndUpdate(
      submittedResult._id,
      {
        status: finalStatus,
        runtime: parseFloat(runtime.toFixed(3)),
        memory,
        errorMessage,
        passedTestCases,
        totalTestCases: problem.hiddenTestCase.length,
      },
      { new: true }
    );

    // Update user's solved problems and POTD
    const user = await User.findById(userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    let potdSolved = false;
    let problemAdded = false;

    // Check if problem should be added to problemSolved
    if (finalStatus === "Accepted" && !user.problemSolved.includes(problemId)) {
      user.problemSolved.push(problemId);
      problemAdded = true;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const currentPOTD = await POTD.findOne({
      submissionDate: {
        $gte: today,
        $lt: tomorrow,
      },
    });

    if (
      finalStatus === "Accepted" &&
      currentPOTD && 
      currentPOTD.problemId && 
      currentPOTD.problemId.toString() === problemId
    ) {
      const todayStart = new Date(today);
      const todayEnd = new Date(tomorrow);
      
      const alreadySolvedPOTD = user.potdSolved && Array.isArray(user.potdSolved) 
        ? user.potdSolved.some((potd) => {
            if (!potd || !potd.solvedAt) return false;
            
            const potdDate = new Date(potd.solvedAt);
            const isSameProblem = potd.problemId && potd.problemId.toString() === problemId;
            const isToday = potdDate >= todayStart && potdDate < todayEnd;
            return isSameProblem && isToday;
          })
        : false;

      if (!alreadySolvedPOTD) {
        if (!user.potdSolved) {
          user.potdSolved = [];
        }
        
        user.potdSolved.push({
          problemId: problemId,
          solvedAt: new Date(),
        });
        potdSolved = true;
      }
    }
    if (problemAdded || potdSolved) {
      await user.save();
    }

    return res.status(200).json({
      success: true,
      message: "Submission evaluated successfully",
      submittedResult: {
        status: finalStatus,
        runtime: parseFloat(runtime.toFixed(3)),
        memory,
        errorMessage,
        passedTestCases,
        totalTestCases: problem.hiddenTestCase.length,
        submissionId: updatedSubmission._id,
        submittedAt: updatedSubmission.submittedAt,
      },
    });
  } catch (error) {
    console.log("Error in submit code:", error.message);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

export const allSubmissionByUser = async (req, res) => {
  const userId = req.user._id;
  try {
    const userSubmission = await Submission.find({ userId });
    if (!userSubmission)
      return res
        .status(420)
        .json({ success: false, message: "No submission present" });
    return res.status(200).json({
      success: true,
      userSubmission,
      message: "user submission fetched successfully",
    });
  } catch (error) {
    console.error("Error in all submission", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getRecentSubmissionsByUser = async (req, res) => {
  try {
    const userId = req.user._id;
    const limit = parseInt(req.query.limit) || 10;
    const page = parseInt(req.query.page) || 1;
    const skip = (page - 1) * limit;

    // Query using submittedAt for accurate submission timing
    const submissions = await Submission.find({ userId })
      .sort({ submittedAt: -1 }) // Sort by submission time instead of creation time
      .skip(skip)
      .limit(limit)
      .populate("problemId", "title difficulty")
      .select(
        "_id problemId code language status runtime memory errorMessage passedTestCases totalTestCases submittedAt createdAt"
      )
      .lean();

    // Get total count for pagination
    const totalSubmissions = await Submission.countDocuments({ userId });

    return res.status(200).json({
      success: true,
      submissions,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalSubmissions / limit),
        totalSubmissions,
        hasNext: page < Math.ceil(totalSubmissions / limit),
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    console.error("Error fetching user submissions:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch submissions",
    });
  }
};

