import validator from "validator";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.models.js";
import redisClient from "../db/redisDb.js";
import Submission from "../models/submission.models.js";
import { oauth2client } from "../utils/googleConfig.js";
import { getGitHubUser } from "../utils/githubConfig.js";
import axios from "axios";

export const postSignup = async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required!",
      });
    }
    if (!validator.isEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email format!",
      });
    }
    if (!validator.isStrongPassword(password)) {
      return res.status(400).json({
        success: false,
        message: "Weak password!",
      });
    }
    if (firstName.length < 3 || firstName.length > 20) {
      return res.status(400).json({
        success: false,
        message: "First name must be between 3 and 20 characters!",
      });
    }
    if (lastName.length < 3 || lastName.length > 20) {
      return res.status(400).json({
        success: false,
        message: "Last name must be between 3 and 20 characters!",
      });
    }
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }
    const existingUser = await User.findOne({ email: email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }
    const hashPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      firstName,
      lastName,
      email,
      password: hashPassword,
      role: "user",
    });
    const token = jwt.sign(
      { userId: user._id, email: email, role: "user" },
      process.env.JWT_SECRET,
      {
        expiresIn: "2h",
      }
    );
    res.cookie("token", token, { maxAge: 60 * 60 * 1000 });
    return res.status(201).json({
      success: true,
      message: "User signed up successfully",
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
      },
    });
  } catch (error) {
    console.log("Error in signup", error);
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const postLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      throw new Error("Email and Password is required !");
    }
    const user = await User.findOne({ email });
    if (!user) {
      throw new Error("Invalid email or password !");
    }
    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      throw new Error("Invalid email or password !");
    }
    const token = jwt.sign(
      { userId: user._id, email: email, role: user.role },
      process.env.JWT_SECRET,
      {
        expiresIn: "2h",
      }
    );
    res.cookie("token", token, { maxAge: 60 * 60 * 1000 });
    return res.status(201).json({
      success: true,
      message: "user Login successfully",
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    console.log("Error in login", error);
    return res.status(401).json({ success: false, message: error.message });
  }
};

export const postLogout = async (req, res) => {
  try {
    const { token } = req.cookies;
    const paylord = jwt.decode(token);
    await redisClient.set(`token:${token}`, "Blocked");
    await redisClient.expireAt(`token:${token}`, paylord.exp);
    res.cookie("token", null, new Date(Date.now()));
    return res
      .status(201)
      .json({ success: true, message: "User logout successful" });
  } catch (error) {
    console.log("Error in signup", error);
    return res.status(503).json({ success: false, message: error });
  }
};

export const validUser = async (req, res) => {
  try {
    const user = {
      _id: req.user._id,
      firstName: req.user.firstName,
      lastName: req.user.lastName,
      email: req.user.email,
      role: req.user.role,
      profileImage: req.user.profileImage,
    };
    return res.status(200).json({ success: true, message: "valid user", user });
  } catch (error) {
    console.log("Error valid user", error);
    return res.status(503).json({ success: false, message: error });
  }
};

export const deleteProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    await User.findByIdAndDelete(userId);
    await Submission.deleteMany({ userId });
    return res
      .status(200)
      .json({ success: true, message: "User delete successfully" });
  } catch (error) {
    console.log("Error in delete profile", error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const userDetails = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId).select("-password");
    if (!user)
      return res.status(404).json({ success: false, message: "user not find" });
    return res.status(200).json({
      success: true,
      message: "user profile fetched successfully",
      user,
    });
  } catch (error) {
    console.log("Error in user details ", error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const {
      firstName,
      lastName,
      bio,
      collegeName,
      userProfile,
      github,
      linkedin,
    } = req.body;
    const user = await User.findByIdAndUpdate(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Update fields
    user.firstName = firstName;
    user.lastName = lastName;
    user.collegeName = collegeName;
    user.bio = bio;
    user.github = github;
    user.linkedin = linkedin;
    user.userProfile = userProfile;

    const updatedUser = await user.save();
    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: {
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        collegeName: updatedUser.collegeName,
        bio: updatedUser.bio,
        github: updatedUser.github,
        linkedin: updatedUser.linkedin,
        userProfile: updatedUser.userProfile,
      },
    });
  } catch (error) {
    console.error("Error updating profile:", error);

    // Handle validation errors
    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update profile",
    });
  }
};

export const googleLogin = async (req, res) => {
  try {
    const { code } = req.query;
    if (!code)
      return res.status(400).json({
        success: false,
        message: "Authorization code missing.",
      });

    const googleRes = await oauth2client.getToken(code);
    oauth2client.setCredentials(googleRes.tokens);

    const userRes = await axios.get(
      `https://www.googleapis.com/oauth2/v1/userinfo?alt=json&access_token=${googleRes.tokens.access_token}`
    );

    const { email, name, picture } = userRes.data;

    // Extract first name and last name
    const nameParts = name.split(" ");
    const firstName = nameParts[0] || "";
    const lastName = nameParts.slice(1).join(" ") || "";

    let user = await User.findOne({ email });
    if (user) {
      if (user.authMethod !== "google") {
        return res.status(400).json({
          success: false,
          message:
            "This email is already registered with local authentication. Please use email/password login.",
        });
      }

      // Existing Google OAuth user - login
      const token = jwt.sign(
        { userId: user._id, email: email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "2h" }
      );

      res.cookie("token", token, { maxAge: 12 * 60 * 60 * 1000 });
      return res.status(200).json({
        success: true,
        message: "User login successfully",
        user: {
          _id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          profileImage: user.profileImage,
          role: user.role,
        },
      });
    }

    // New user - create with Google auth method (no password needed)
    user = await User.create({
      firstName,
      lastName,
      email,
      authMethod: "google",
      profileImage: { secureUrl: picture },
      role: "user",
    });

    const token = jwt.sign(
      { userId: user._id, email: email, role: "user" },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );

    res.cookie("token", token, { maxAge: 12 * 60 * 60 * 1000 });
    return res.status(201).json({
      success: true,
      message: "User registered via Google successfully",
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        profileImage: user.profileImage,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Error in google login", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const githubLogin = async (req, res) => {
  try {
    const { code } = req.query;

    if (!code) {
      return res.status(400).json({
        success: false,
        message: "Authorization code missing.",
      });
    }

    // Get GitHub user data
    const githubUser = await getGitHubUser(code);

    if (!githubUser.email) {
      return res.status(400).json({
        success: false,
        message:
          "Unable to get email from GitHub account. Please ensure your email is public on GitHub or add an email to your GitHub account.",
      });
    }

    const { email, name, avatar, login } = githubUser;

    // Extract first name and last name
    const nameParts = name ? name.split(" ") : [login, ""];
    const firstName = nameParts[0] || login;
    const lastName = nameParts.slice(1).join(" ") || "";

    let user = await User.findOne({ email });

    if (user) {
      // Check if existing user is trying to use different auth method
      if (user.authMethod !== "github") {
        return res.status(400).json({
          success: false,
          message: `This email is already registered with ${user.authMethod} authentication. Please use ${user.authMethod} login.`,
        });
      }

      // Existing GitHub user - login
      const token = jwt.sign(
        { userId: user._id, email: email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "2h" }
      );

      res.cookie("token", token, { maxAge: 12 * 60 * 60 * 1000 });
      return res.status(200).json({
        success: true,
        message: "User login successfully via GitHub",
        user: {
          _id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          profileImage: user.profileImage,
          role: user.role,
        },
      });
    }

    // New user - create with GitHub auth method
    user = await User.create({
      firstName,
      lastName,
      email,
      authMethod: "github",
      profileImage: { secureUrl: avatar },
      role: "user",
    });

    const token = jwt.sign(
      { userId: user._id, email: email, role: "user" },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );

    res.cookie("token", token, { maxAge: 12 * 60 * 60 * 1000 });
    return res.status(201).json({
      success: true,
      message: "User registered via GitHub successfully",
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        profileImage: user.profileImage,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Error in GitHub login:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "GitHub authentication failed",
    });
  }
};
