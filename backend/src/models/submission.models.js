import mongoose from "mongoose";

const submissionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    problemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "problem",
      required: true,
    },
    code: {
      type: String,
      required: true,
    },
    language: {
      type: String,
      enum: ["javascript", "python", "c++", "java"],
      required: true,
    },
    status: {
      type: String,
      enum: [
        "Pending",
        "Accepted",
        "Wrong Answer",
        "Error",
        "Compilation Error",
        "Runtime Error",
        "Time Limit Exceeded",
      ],
      default: "Pending", // Fixed: changed from "pending" to "Pending" to match enum
    },
    runtime: {
      type: String,
      default: "0",
    },
    memory: {
      type: String,
      default: "0",
    },
    errorMessage: {
      type: String,
      default: "",
    },
    passedTestCases: {
      type: String,
      default: "0",
    },
    totalTestCases: {
      type: String,
      default: "0",
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

submissionSchema.index({ userId: 1, problemId: 1 });
submissionSchema.index({ submittedAt: 1 }); 
submissionSchema.index({ userId: 1, submittedAt: 1 });

const Submission = mongoose.model("submission", submissionSchema);
export default Submission;