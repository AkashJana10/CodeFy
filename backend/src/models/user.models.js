import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      minLength: 3,
      maxLength: 20,
    },
    lastName: {
      type: String,
      required: true,
      minLength: 3,
      maxLength: 20,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      immutable: true,
    },
    authMethod: {
      type: String,
      enum: ["local", "google", "github"],
      default: "local",
    },
    password: {
      type: String,
      required: function () {
        return this.authMethod === "local";
      },
      minLength: 6,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    profileImage: {
      cloudinaryPublicId: String,
      secureUrl: String,
      thumbnailUrl: String,
    },
    bio: {
      type: String,
      maxLength: 200,
    },
    collegeName: {
      type: String,
    },
    github: {
      type: String,
      trim: true,
    },
    linkedin: {
      type: String,
      trim: true,
    },
    userProfile: {
      type: String,
      enum: ["developer", "student", "professional", "other"],
      default: "developer",
    },
    problemSolved: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "problem",
        },
      ],
      default: [],
    },
    potdSolved: {
      type: [
        {
          problemId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "problem",
          },
          solvedAt: {
            type: Date,
            default: Date.now,
          },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

const User = mongoose.model("user", userSchema);
export default User;
