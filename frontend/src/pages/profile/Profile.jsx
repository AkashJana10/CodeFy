import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import axiosClient from "../../utils/axiosClient";
import ProfileHeader from "./components/ProfileHeader";
import UserActivityCalendar from "./components/UserActivityCalendar";
import RecentSubmissions from "./components/RecentSubmissions";
import LoadingSpinner from "./components/LoadingSpinner";
import { Sparkles, TrendingUp, Code2, UserCheck } from "lucide-react";

const Profile = () => {
  const { user } = useSelector((state) => state.auth);
  const [profileData, setProfileData] = useState(null);
  const [recentSubmissions, setRecentSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadError, setUploadError] = useState("");

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);

        // Fetch user profile data
        const statsResponse = await axiosClient.get("/user/profile");
        if (statsResponse.data.success) {
          const fetchedUserData = statsResponse?.data?.user;
          setProfileData(fetchedUserData);
        }

        // Fetch recent submissions
        const submissionResponse = await axiosClient.get(
          "/submission/recent-submission"
        );

        if (submissionResponse.data.success) {
          const submissions = submissionResponse?.data?.submissions || [];
          setRecentSubmissions(submissions);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchUserData();
    }
  }, [user]);

  const handleProfileUpdate = (updatedData) => {
    setProfileData(updatedData);
  };

  const handleUploadError = (error) => {
    setUploadError(error);
  };

  const clearUploadError = () => {
    setUploadError("");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
        <LoadingSpinner message="Loading your coding journey..." />
      </div>
    );
  }

  const displayUser = profileData || user;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-orange-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl"></div>
      </div>

      <div className="container mx-auto px-4 py-8 pt-20 relative z-10">
        {/* Profile Header Section */}
        <div className="mb-8">
          <ProfileHeader
            user={displayUser}
            onProfileUpdate={handleProfileUpdate}
            onUploadError={handleUploadError}
            uploadError={uploadError}
            onClearError={clearUploadError}
          />
        </div>

        {/* Activity Calendar - Pass submissions as prop */}
        <div className="mb-12">
          <UserActivityCalendar submissions={recentSubmissions} />
        </div>

        {/* Recent Submissions Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl">
              <Code2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Recent Activity</h2>
              <p className="text-gray-400 text-sm">
                Your latest coding submissions
              </p>
            </div>
          </div>
          {recentSubmissions.length > 0 && (
            <div className="hidden md:flex items-center space-x-2 text-green-400">
              <UserCheck className="w-5 h-5" />
              <span className="text-sm font-medium">
                {
                  recentSubmissions.filter((s) => s.status === "Accepted")
                    .length
                }{" "}
                Accepted
              </span>
            </div>
          )}
        </div>

        {/* Recent Submissions */}
        <div className="mb-8">
          <RecentSubmissions submissions={recentSubmissions} />
        </div>
      </div>
    </div>
  );
};

export default Profile;
