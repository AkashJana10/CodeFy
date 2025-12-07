const UserInfo = ({ user, uploadError }) => {
  return (
    <div className="flex-1 text-center md:text-left">
      <h1 className="text-3xl font-bold text-white">
        {user?.firstName} {user?.lastName}
      </h1>
      <p className="text-gray-400 text-lg mt-1">{user?.email}</p>
      
      {/* User Profile Type */}
      {user?.userProfile && (
        <span className="inline-block mt-2 px-3 py-1 bg-orange-500 text-white text-sm rounded-full">
          {user.userProfile.charAt(0).toUpperCase() + user.userProfile.slice(1)}
        </span>
      )}

      {/* Bio */}
      <p className="text-gray-300 mt-4 max-w-2xl">
        {user?.bio || "No bio yet. Add a bio to tell others about yourself!"}
      </p>

      {/* Social Links */}
      {(user?.github || user?.linkedin) && (
        <div className="flex space-x-4 mt-4 justify-center md:justify-start">
          {user?.github && (
            <a 
              href={user.github} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-white transition-colors flex items-center space-x-1"
            >
              <span>GitHub</span>
            </a>
          )}
          {user?.linkedin && (
            <a 
              href={user.linkedin} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-white transition-colors flex items-center space-x-1"
            >
              <span>LinkedIn</span>
            </a>
          )}
        </div>
      )}
      
      {/* Upload Error Message */}
      {uploadError && (
        <p className="text-red-400 text-sm mt-3">{uploadError}</p>
      )}
    </div>
  );
};

export default UserInfo;