import { useState } from "react";
import axiosClient from "../../../utils/axiosClient";
import { NavLink } from "react-router";

const ProfileHeader = ({
  user,
  onProfileUpdate,
  onUploadError,
  uploadError,
  onClearError,
}) => {
  const [uploading, setUploading] = useState(false);

  const validateFile = (file) => {
    // Validate file type
    const validTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
      "image/gif",
    ];
    if (!validTypes.includes(file.type)) {
      throw new Error(
        "Please select a valid image file (JPEG, PNG, WebP, GIF)"
      );
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      throw new Error("Image size should be less than 5MB");
    }

    return true;
  };

  const handleImageUpload = async (file) => {
    try {
      setUploading(true);
      onClearError();

      // Validate file before upload
      validateFile(file);

      // Step 1: Get upload signature from backend
      const signatureResponse = await axiosClient.get(
        "/user/profilePicture/create"
      );

      if (!signatureResponse.data.success) {
        throw new Error("Failed to get upload credentials");
      }

      const { signature, timestamp, publicId, api_key, cloud_name } =
        signatureResponse.data;

      console.log("Upload params:", {
        signature,
        timestamp,
        publicId,
        api_key,
        cloud_name,
      });

      // Step 2: Upload directly to Cloudinary
      const cloudinaryFormData = new FormData();
      cloudinaryFormData.append("file", file);
      cloudinaryFormData.append("api_key", api_key);
      cloudinaryFormData.append("timestamp", timestamp);
      cloudinaryFormData.append("signature", signature);
      cloudinaryFormData.append("public_id", publicId);

      cloudinaryFormData.append("folder", "codefy-profiles");

      const cloudinaryResponse = await fetch(
        `https://api.cloudinary.com/v1_1/${cloud_name}/image/upload`,
        {
          method: "POST",
          body: cloudinaryFormData,
        }
      );
      const cloudinaryData = await cloudinaryResponse.json();

      if (cloudinaryData.error) {
        throw new Error(cloudinaryData.error.message);
      }

      // Step 3: Save profile image info to our database
      const saveResponse = await axiosClient.post("/user/profilePicture/save", {
        cloudinaryPublicId: cloudinaryData.public_id,
        secureUrl: cloudinaryData.secure_url,
      });

      if (saveResponse.data.success) {
        onProfileUpdate(saveResponse.data.user);
      }
    } catch (error) {
      console.error("Error uploading profile picture:", error);
      onUploadError(
        error.message || "Failed to upload profile picture. Please try again."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleRemovePicture = async () => {
    try {
      setUploading(true);
      const response = await axiosClient.delete("/user/profilePicture/delete");

      if (response.data.success) {
        onProfileUpdate({
          ...user,
          profileImage: null,
        });
      }
    } catch (error) {
      console.error("Error removing profile picture:", error);
      onUploadError("Failed to remove profile picture.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-gray-900 rounded-2xl border border-gray-800 p-8 mb-8">
      <div className="flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0 md:space-x-6">
        {/* Profile Image Component */}
        <div className="relative group">
          {user?.profileImage?.secureUrl ? (
            <div className="relative">
              <img
                src={user.profileImage.secureUrl}
                alt="Profile"
                className="w-24 h-24 rounded-full object-cover border-2 border-orange-500"
              />
              <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <label className="cursor-pointer text-white text-xs text-center p-2">
                  Change
                </label>
              </div>
            </div>
          ) : (
            <div className="w-24 h-24 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
              {`${user?.firstName?.charAt(0) || ""}${
                user?.lastName?.charAt(0) || ""
              }`}
            </div>
          )}

          {/* Upload Input */}
          <input
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
            onChange={(e) => {
              const file = e.target.files[0];
              if (file) handleImageUpload(file);
              e.target.value = "";
            }}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            disabled={uploading}
          />

          {/* Uploading Overlay */}
          {uploading && (
            <div className="absolute inset-0 bg-black bg-opacity-70 rounded-full flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}

          {/* Remove Picture Button */}
          {user?.profileImage?.secureUrl && (
            <button
              onClick={handleRemovePicture}
              disabled={uploading}
              className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-red-400 hover:bg-red-600 text-white text-xs px-3 py-1.5 rounded transition-colors disabled:opacity-50"
            >
              Delete
            </button>
          )}
        </div>

        {/* User Info */}
        <div className="flex-1 text-center md:text-left">
          <h1 className="text-4xl font-bold text-white ">
            {user?.firstName} {user?.lastName}
          </h1>
          <p className="text-gray-400 text-lg mt-1">{user?.email}</p>

          {user?.userProfile && (
            <span className="inline-block mt-2 px-3 py-1 bg-orange-500 text-white text-sm rounded-full">
              {user.userProfile.charAt(0).toUpperCase() +
                user.userProfile.slice(1)}
            </span>
          )}
          <p className="text-blue-400 mt-4 max-w-2xl font-bold text-2xl">
            {user?.collegeName || "No college yet. Add your college name"}
          </p>
          <p className="text-gray-300 mt-4 max-w-2xl">
            {user?.bio ||
              "No bio yet. Add a bio to tell others about yourself!"}
          </p>

          {(user?.github || user?.linkedin) && (
            <div className="flex space-x-4 mt-4 justify-center md:justify-start">
              {user?.github && (
                <a
                  href={user.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  GitHub
                </a>
              )}
              {user?.linkedin && (
                <a
                  href={user.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  LinkedIn
                </a>
              )}
            </div>
          )}

          {uploadError && (
            <p className="text-red-400 text-sm mt-3">{uploadError}</p>
          )}
        </div>
        <NavLink
          to={"/profile/update"}
          className="bg-gradient-to-r from-blue-500 to-geeen-500 hover:from-blue-600 hover:to-green-600 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl cursor-pointer"
        >
          Update Profile
        </NavLink>
      </div>
    </div>
  );
};

export default ProfileHeader;
