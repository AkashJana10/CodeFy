import { v2 as cloudinary } from "cloudinary";
import User from "../models/user.models.js";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const generateUploadSignature = async (req, res) => {
  try {
    const userId = req.user._id;
    const timestamp = Math.round(new Date().getTime() / 1000);
    
    const publicId = `codefy-profiles/${userId}/profile_${timestamp}`;
    
    const uploadParams = {
      timestamp: timestamp,
      public_id: publicId,
      folder: "codefy-profiles",
    };

    const signature = cloudinary.utils.api_sign_request(
      uploadParams,
      process.env.CLOUDINARY_API_SECRET
    );
    return res.status(200).json({
      success: true,
      signature,
      timestamp,
      publicId,
      api_key: process.env.CLOUDINARY_API_KEY,
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    });
  } catch (error) {
    console.error("Error generating upload signature:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to generate upload credentials",
    });
  }
};

export const saveProfileImage = async (req, res) => {
  try {
    const { cloudinaryPublicId, secureUrl } = req.body;
    const userId = req.user._id;

    if (!cloudinaryPublicId || !secureUrl) {
      return res.status(400).json({
        success: false,
        message: "Cloudinary public ID and secure URL are required",
      });
    }

    const cloudinaryResource = await cloudinary.api.resource(
      cloudinaryPublicId,
      { resource_type: "image" }
    );

    if (!cloudinaryResource) {
      return res.status(404).json({
        success: false,
        message: "Image not found on Cloudinary",
      });
    }

    const thumbnailUrl = cloudinary.url(cloudinaryPublicId, {
      transformation: [
        { width: 200, height: 200, crop: "fill", gravity: "face" },
        { quality: "auto" },
        { format: "jpg" },
      ],
    });

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        profileImage: {
          cloudinaryPublicId,
          secureUrl,
          thumbnailUrl,
        },
      },
      { new: true }
    ).select("-password"); // Exclude password from response

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user: {
        id: updatedUser._id,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        email: updatedUser.email,
        profileImage: updatedUser.profileImage,
      },
      message: "Profile image uploaded successfully",
    });
  } catch (error) {
    console.error("Error in saving profile image:", error);
    if (error.http_code === 404) {
      return res.status(404).json({
        success: false,
        message: "Image not found on Cloudinary",
      });
    }
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteProfileImage = async (req, res) => {
  try {
    const userId = req.user._id;

    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (!user.profileImage || !user.profileImage.cloudinaryPublicId) {
      return res.status(404).json({
        success: false,
        message: "Profile image not found",
      });
    }

    await cloudinary.uploader.destroy(user.profileImage.cloudinaryPublicId, {
      resource_type: "image",
      invalidate: true,
    });

    user.profileImage = undefined;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile image deleted successfully",
    });
  } catch (error) {
    console.error("Error in deleting profile image:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getProfileImage = async (req, res) => {
  try {
    const userId = req.user._id;

    const user = await User.findById(userId).select("profileImage firstName lastName email");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    console.error("Error fetching profile image:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};