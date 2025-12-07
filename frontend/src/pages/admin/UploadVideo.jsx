import { useState, useRef } from "react";
import { useParams, useNavigate } from "react-router";
import {
  Upload,
  Video,
  X,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";
import axiosClient from "../../utils/axiosClient";

const UploadVideo = () => {
  const { problemId } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [uploading, setUploading] = useState(false);
  const [uploadStage, setUploadStage] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [videoFile, setVideoFile] = useState(null);

  const handleVideoSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      setError("Please select a valid video file (MP4, MOV, AVI, etc.)");
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      setError("Video file size must be less than 100MB");
      return;
    }

    setVideoFile(file);
    setError("");
    setUploadProgress(0);
  };

  // Remove selected video
  const removeVideo = () => {
    setVideoFile(null);
    setUploadProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Upload video to Cloudinary
  const uploadToCloudinary = async (file, uploadParams) => {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("timestamp", uploadParams.timestamp);
      formData.append("public_id", uploadParams.publicId);
      formData.append("signature", uploadParams.signature);
      formData.append("api_key", uploadParams.api_key);

      const xhr = new XMLHttpRequest();

      // Track upload progress
      xhr.upload.addEventListener("progress", (event) => {
        if (event.lengthComputable) {
          const percentComplete = (event.loaded / event.total) * 100;
          setUploadProgress(Math.round(percentComplete));
        }
      });

      xhr.onreadystatechange = () => {
        if (xhr.readyState === 4) {
          if (xhr.status === 200) {
            try {
              const result = JSON.parse(xhr.responseText);
              resolve(result);
            } catch (parseError) {
              reject(new Error("Failed to parse Cloudinary response"));
            }
          } else {
            reject(new Error(`Cloudinary upload failed: ${xhr.status}`));
          }
        }
      };

      xhr.onerror = () => {
        reject(new Error("Network error during upload"));
      };

      xhr.open("POST", uploadParams.upload_url);
      xhr.send(formData);
    });
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setUploadProgress(0);

    if (!videoFile) {
      setError("Please select a video file");
      return;
    }

    setUploading(true);

    try {
      // Step 1: Get upload credentials from backend
      setUploadStage("Getting upload credentials...");
      const credentialsResponse = await axiosClient.get(
        `/video/create/${problemId}`
      );

      if (
        !credentialsResponse.data ||
        credentialsResponse.data.success === false
      ) {
        throw new Error("Failed to get upload credentials");
      }

      const uploadParams = credentialsResponse.data;

      // Step 2: Upload to Cloudinary
      setUploadStage("Uploading video...");
      const cloudinaryResponse = await uploadToCloudinary(
        videoFile,
        uploadParams
      );

      if (!cloudinaryResponse.secure_url) {
        throw new Error("Cloudinary upload failed");
      }

      // Step 3: Save to database
      setUploadStage("Saving video...");
      setUploadProgress(100);

      const saveResponse = await axiosClient.post("/video/save", {
        problemId,
        cloudinaryPublicId: uploadParams.publicId,
        secureUrl: cloudinaryResponse.secure_url,
        duration: cloudinaryResponse.duration || 0,
      });

      if (saveResponse.data.success) {
        setSuccess("Video uploaded successfully!");
        setTimeout(() => navigate(-1), 2000);
      } else {
        throw new Error("Failed to save video");
      }
    } catch (err) {
      console.error("Upload error:", err);
      setUploadProgress(0);

      if (err.response?.status === 401) {
        setError("Unauthorized access");
      } else if (err.response?.status === 404) {
        setError("Problem not found");
      } else {
        setError(err.message || "Upload failed");
      }
    } finally {
      setUploading(false);
      setUploadStage("");
    }
  };

  // Format file size for display
  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return parseFloat((bytes / Math.pow(1024, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-8">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-white rounded-lg"
            type="button"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Upload Video Solution
            </h1>
            <p className="text-gray-600">Problem ID: {problemId}</p>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-3">
            <AlertCircle className="w-5 h-5 text-red-500" />
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center space-x-3">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <p className="text-green-700">{success}</p>
          </div>
        )}

        {/* Upload Form */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Video Upload Section */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-800 flex items-center space-x-2">
                <Video className="w-5 h-5" />
                <span>Select Video File</span>
              </h2>

              {!videoFile ? (
                // File selection area
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleVideoSelect}
                    accept="video/*"
                    className="hidden"
                    disabled={uploading}
                  />
                  <Video className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-2">
                    Click to select a video file
                  </p>
                  <p className="text-sm text-gray-500 mb-4">
                    MP4, MOV, AVI up to 100MB
                  </p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  >
                    Choose Video
                  </button>
                </div>
              ) : (
                // File details area
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-semibold text-gray-800">
                      Selected Video
                    </span>
                    <button
                      type="button"
                      onClick={removeVideo}
                      disabled={uploading}
                      className="p-1 hover:bg-gray-200 rounded disabled:opacity-50"
                    >
                      <X className="w-5 h-5 text-gray-500" />
                    </button>
                  </div>

                  <div className="space-y-3">
                    {/* File info */}
                    <div className="bg-white rounded-lg p-4 border border-gray-200">
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Name:</span>
                          <span className="font-medium">{videoFile.name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Size:</span>
                          <span className="font-medium">
                            {formatFileSize(videoFile.size)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Type:</span>
                          <span className="font-medium">{videoFile.type}</span>
                        </div>
                      </div>
                    </div>

                    {/* Progress bar */}
                    {uploading && uploadProgress > 0 && (
                      <div className="bg-white rounded-lg p-4 border border-gray-200">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-600">Upload Progress</span>
                          <span className="font-medium">{uploadProgress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                          <div
                            className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                            style={{ width: `${uploadProgress}%` }}
                          ></div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Upload status */}
            {uploading && (
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
                  <div>
                    <p className="font-medium text-blue-800">{uploadStage}</p>
                    <p className="text-sm text-blue-700">
                      {uploadProgress > 0
                        ? `${uploadProgress}% complete`
                        : "Starting upload..."}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={() => navigate(-1)}
                disabled={uploading}
                className="px-6 py-3 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={uploading || !videoFile}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center space-x-2"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Uploading...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-5 h-5" />
                    <span>Upload Video</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default UploadVideo;
