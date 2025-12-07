import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router";
import axiosClient from "../../../utils/axiosClient";
import LoadingSpinner from "../components/LoadingSpinner";
import PersonalInfoForm from "../components/PersonalInfoForm";
import SocialLinksForm from "../components/SocialLinksForm";
import { ArrowLeft, Save, CheckCircle } from "lucide-react";

const UpdateProfile = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    bio: "",
    collegeName:"",
    userProfile: "developer",
    github: "",
    linkedin: ""
  });

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        setLoading(true);
        const response = await axiosClient.get("/user/profile");
        if (response.data.success) {
          const userData = response.data.user;
          setProfileData(userData);
          setFormData({
            firstName: userData.firstName || "",
            lastName: userData.lastName || "",
            bio: userData.bio || "",
            collegeName: userData.collegeName || "",
            userProfile: userData.userProfile || "developer",
            github: userData.github || "",
            linkedin: userData.linkedin || ""
          });
        }
      } catch (error) {
        console.error("Error fetching profile data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchProfileData();
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSaveProfile = async () => {
    try {
      setSaving(true);
      setSaveSuccess(false);

      const response = await axiosClient.put("/user/profile/update", formData);

      if (response.data.success) {
        setSaveSuccess(true);
        setProfileData(response.data.user);
        
        // Hide success message after 3 seconds
        setTimeout(() => {
          setSaveSuccess(false),
          navigate("/profile")
        },1000);
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Failed to update profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading profile..." />;
  }

  return (
    <div className="min-h-screen bg-black pt-20">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate("/profile")}
              className="flex items-center space-x-2 text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Profile</span>
            </button>
            <div className="h-6 w-px bg-gray-700"></div>
            <h1 className="text-3xl font-bold text-white">Update Profile</h1>
          </div>

          {/* Save Button */}
          <button
            onClick={handleSaveProfile}
            disabled={saving}
            className="flex items-center space-x-2 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {saving ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : saveSuccess ? (
              <CheckCircle className="w-4 h-4" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>
              {saving ? "Saving..." : saveSuccess ? "Saved!" : "Save Changes"}
            </span>
          </button>
        </div>

        {/* Success Message */}
        {saveSuccess && (
          <div className="mb-6 p-4 bg-green-500/20 border border-green-500 rounded-lg">
            <div className="flex items-center space-x-2 text-green-400">
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">Profile updated successfully!</span>
            </div>
          </div>
        )}

        <div className="max-w-4xl mx-auto space-y-6">
          <PersonalInfoForm
            formData={formData}
            onChange={handleInputChange}
          />
          
          <SocialLinksForm
            formData={formData}
            onChange={handleInputChange}
          />
        </div>
      </div>
    </div>
  );
};

export default UpdateProfile;