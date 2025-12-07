const ProfileImage = ({ user, onImageUpload, onRemovePicture, uploading }) => {
  const getInitials = (user) => {
    return `${user?.firstName?.charAt(0) || ""}${
      user?.lastName?.charAt(0) || ""
    }`;
  };

  const getProfileImageUrl = () => {
    return (
      user?.profileImage?.thumbnailUrl ||
      user?.profileImage?.secureUrl ||
      user?.profilePicture
    );
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert("Image size should be less than 5MB");
      return;
    }

    onImageUpload(file);
    event.target.value = ""; // Reset file input
  };

  const profileImageUrl = getProfileImageUrl();

  return (
    <div className="relative group">
      {profileImageUrl ? (
        <div className="relative">
          <img
            src={profileImageUrl}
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
          {getInitials(user)}
        </div>
      )}

      {/* Upload Input */}
      <input
        type="file"
        accept="image/*"
        onChange={handleFileChange}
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
      {profileImageUrl && (
        <button
          onClick={onRemovePicture}
          disabled={uploading}
          className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-red-500 hover:bg-red-600 text-white text-xs px-3 py-1 rounded transition-colors disabled:opacity-50"
        >
          Remove
        </button>
      )}
    </div>
  );
};

export default ProfileImage;
