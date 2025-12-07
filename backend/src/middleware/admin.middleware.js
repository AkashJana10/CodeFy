import jwt from "jsonwebtoken";
import User from "../models/user.models.js";
import redisClient from "../db/redisDb.js";
const authAdmin = async (req, res, next) => {
  try {
    const { token } = req.cookies;
    if (!token) throw new Error("Token is not present");
    const paylord = jwt.verify(token, process.env.JWT_SECRET);
    const { userId, role } = paylord;
    if (!userId) throw new Error("Invalid token");
    if (role != "admin") throw new Error("Invalid token");
    const user = await User.findById(userId);
    if (!user) throw new Error("User doesn't exist");
    const isBlocked = await redisClient.exists(`token:${token}`);
    if (isBlocked) throw new Error("Invalid token");
    req.user = user;
    next();
  } catch (error) {
    console.log(error);
    return res.status(401).json({ success: false, message: error.message });
  }
};
export default authAdmin;
