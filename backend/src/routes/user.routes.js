import express from "express";
import authUser from "../middleware/user.middleware.js";
import {
  postLogin,
  postLogout,
  postSignup,
  userDetails,
  deleteProfile,
  validUser,
  updateProfile,
  googleLogin,
  githubLogin,
} from "../controllers/user.controller.js";

import {
  deleteProfileImage,
  generateUploadSignature,
  saveProfileImage,
} from "../controllers/userprofile.controller.js";

const userRouter = express.Router();

userRouter.post("/signup", postSignup);
userRouter.post("/login", postLogin);
userRouter.get("/google",googleLogin);
userRouter.get("/github",githubLogin)
userRouter.post("/logout", authUser, postLogout);
userRouter.get("/check", authUser, validUser);
userRouter.get("/profile", authUser, userDetails);
userRouter.get("/profilePicture/create", authUser, generateUploadSignature);
userRouter.post("/profilePicture/save", authUser, saveProfileImage);
userRouter.delete("/profilePicture/delete", authUser, deleteProfileImage);
userRouter.put("/profile/update", authUser, updateProfile);
userRouter.delete("/profile/delete", authUser, deleteProfile);

export default userRouter;
