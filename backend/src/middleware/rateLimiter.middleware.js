import redisClient from "../db/redisDb.js";

export const submitCodeRateLimiter = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const redisKey = `submit_cooldown:${userId}`;
    const exists = await redisClient.exists(redisKey);
    if (exists)
      return res.status(429).json({
        success: false,
        message: "Please wait 10 seconds before submitting again",
      });
    await redisClient.set(redisKey, "cooldown_active", { EX: 10, NX: true });
    next();
  } catch (error) {
    console.log("Error in ratelimiter :- ", error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const runCodeRateLimiter = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const redisKey = `run_cooldown:${userId}`;
    const exists = await redisClient.exists(redisKey);
    if (exists)
      return res.status(429).json({
        success: false,
        message: "Please wait 10 seconds before running again",
      });
    await redisClient.set(redisKey, "cooldown_active", { EX: 10, NX: true });
    next();
  } catch (error) {
    console.log("Error in ratelimiter :- ", error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

