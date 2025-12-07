import mongoose from "mongoose";

const problemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      required: true,
    },
    tags: {
      type: [String],
      enum: [
        "array",
        "math",
        "string",
        "linkedList",
        "stack",
        "queue",
        "dp",
        "graph",
        "tree",
        "map",
        "heap",
        "trie",
        "segmentTree",
        "bitMagic",
        "hash-table",
        "two-pointers",
        "binary-search",
        "sorting",
        "recursion",
        "backtracking",
        "sliding-window",
        "greedy"
      ],
      required: true,
      validate: {
        validator: function (v) {
          return v.length > 0; // At least one tag is required
        },
        message: "At least one tag is required",
      },
    },
    visibleTestCase: [
      {
        input: {
          type: String,
          required: true,
        },
        output: {
          type: String,
          required: true,
        },
        explanation: {
          type: String,
          required: true,
        },
      },
    ],
    hiddenTestCase: [
      {
        input: {
          type: String,
        },
        output: {
          type: String,
        },
      },
    ],
    startCode: [
      {
        language: {
          type: String,
          required: true,
        },
        initialCode: {
          type: String,
          required: true,
        },
      },
    ],
    refrenceSolution: [
      {
        language: {
          type: String,
          required: true,
        },
        completeCode: {
          type: String,
          required: true,
        },
      },
    ],
    problemCreater: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
  },
  { timestamps: true }
);

const Problem = mongoose.model("problem", problemSchema);
export default Problem;
