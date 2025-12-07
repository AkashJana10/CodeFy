import { v2 as cloudinary } from "cloudinary";
import Problem from "../models/problem.models.js";
import Video from "../models/videoSchema.models.js";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const createVideo = async (req, res) => {
  try {
    const problemId = req.params.id;
    const userId = req.user._id;
    const problem = await Problem.findById(problemId);
    if (!problem)
      return res
        .status(401)
        .json({ success: false, message: "Problem cannot find !" });

    const timestamp = Math.round(new Date().getTime() / 1000);

    const publicId = `codefy-solution/${problemId}/${userId}_${timestamp}`;
    const uploadParams = {
      timestamp: timestamp,
      public_id: publicId,
    };

    const signature = cloudinary.utils.api_sign_request(
      uploadParams,
      process.env.CLOUDINARY_API_SECRET
    );

    return res.status(200).json({
      success:true,
      signature,
      timestamp,
      publicId,
      api_key: process.env.CLOUDINARY_API_KEY,
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      upload_url: `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/video/upload`,
    });
  } catch (error) {
    console.error("Error create video :- ", error);
    return res.status(500).json({
      success: false,
      message: "Failed in genarating upload credentials",
    });
  }
};

export const saveVideo = async (req, res) => {
  try {
    const { problemId, cloudinaryPublicId, secureUrl, duration } = req.body;
    const userId = req.user._id;
    const cloudinaryResource = await cloudinary.api.resource(
      cloudinaryPublicId,
      { resource_type: "video" }
    );

    if (!cloudinaryResource)
      return res
        .status(430)
        .json({ success: false, message: "Video not found on cloudinary" });

    const existingVideo = await Video.findOne({
      problemId,
      userId,
      cloudinaryPublicId,
    });

    if (existingVideo)
      return res
        .status(401)
        .json({ success: false, message: "Video already exists " });
    const thumbnailUrl = cloudinary.url(cloudinaryResource.public_id, {
      resource_type: "image",
      transformation: [
        { width: 400, height: 225, crop: "fill" },
        { quality: "auto" },
        { start_offset: "auto" },
      ],
      format: "jpg",
    });

    const solutionVideo = await Video.create({
      problemId,
      userId,
      cloudinaryPublicId,
      secureUrl,
      duration: cloudinaryResource.duration || duration,
      thumbnailUrl,
    });

    return res.status(200).json({
      success: true,
      videoSolution: {
        id: solutionVideo._id,
        thumbnailUrl: solutionVideo.thumbnailUrl,
        duration: solutionVideo.duration,
        uploadedAt: solutionVideo.createdAt,
      },
      message: "Uploded video successfully",
    });
  } catch (error) {
    console.error("Error in saving video", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteVideo = async (req, res) => {
  try {
    const problemId = req.params.id;
    const video = await Video.findOneAndDelete({problemId});
    if (!video)
      return res
        .status(401)
        .json({ success: false, message: "Video not find" });
    await cloudinary.uploader.destroy(video.cloudinaryPublicId, {
      resource_type: "video",
      invalidate: true,
    });
    return res
      .status(200)
      .json({ success: true, message: "Video deleted successfully" });
  } catch (error) {
    console.error("Error in video deleting", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const showVideo = async (req, res) => {
  try {
    const problemId = req.params.id;
    const video = await Video.findOne({ problemId });
    if (!video)
      return res
        .status(201)
        .json({ success: false, message: "Video not found" });
    return res
      .status(200)
      .json({ success: true, video, message: "video fetched successfully" });
  } catch (error) {
    console.error("Error in show video", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
