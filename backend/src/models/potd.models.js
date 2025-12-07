import mongoose from "mongoose";

const potdSchema = new mongoose.Schema(
  {
    problemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "problem",
      required: true,
    },
    submissionDate: {
      type: Date,
      default: Date.now,
      required: true,
    },
  },
  { timestamps: true }
);

const POTD = mongoose.model("potd", potdSchema);
export default POTD;
