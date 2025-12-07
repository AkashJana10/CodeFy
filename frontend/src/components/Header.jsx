import { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { logoutUser } from "../slicer/authSlice";
import { checkSubscription, setSubscriptionStatus } from "../slicer/paymentSlice";
import {
  Home,
  Code,
  Calendar,
  MessageSquare,
  Trophy,
  Search,
  Crown,
  Settings,
  LogOut,
  Sparkles,
  UserPlus,
} from "lucide-react";
import PaymentPage from "../pages/payment/PaymentPage";

const Header = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const { isAuthenticated, user, loading } = useSelector((state) => state.auth);
  const { subscription, loading: subscriptionLoading } = useSelector((state) => state.payment); // Get from Redux payment slice
  const [activeTab, setActiveTab] = useState("problems");
  const [showAdminMenu, setShowAdminMenu] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    dispatch(checkSubscription());
  }, [dispatch]);

  useEffect(() => {
    const path = location.pathname;
    if (path === "/") {
      setActiveTab("Home");
    } else if (path.startsWith("/problems")) {
      setActiveTab("problems");
    } else if (path.startsWith("/study-plan")) {
      setActiveTab("study-plan");
    } else if (path.startsWith("/discuss")) {
      setActiveTab("discuss");
    } else if (path.startsWith("/contest")) {
      setActiveTab("contest");
    }
  }, [location.pathname]);

  useEffect(() => {
    if (user?.profileImage) {
      setProfileImage(
        user.profileImage.thumbnailUrl || user.profileImage.secureUrl
      );
    } else {
      setProfileImage(null);
    }
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowAdminMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleAdminClick = () => {
    setShowAdminMenu((prev) => !prev);
  };

  const handleProfileClick = () => {
    navigate("/profile");
    setShowAdminMenu(false);
  };

  const handleLogout = async () => {
    try {
      dispatch(logoutUser());
      setShowAdminMenu(false);
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed", error);
      setShowAdminMenu(false);
      navigate("/login", { replace: true });
    }
  };

  const handleNavigation = (tab) => {
    setActiveTab(tab);
    switch (tab) {
      case "Home":
        navigate("/");
        break;
      case "problems":
        navigate("/problems");
        break;
      case "study-plan":
        navigate("/study-plan");
        break;
      case "discuss":
        navigate("/discuss");
        break;
      case "contest":
        navigate("/contest");
        break;
      default:
        navigate("/");
    }
  };

  const handlePremiumClick = () => {
    if (subscription?.isActive) {
      navigate("/problems");
    } else {
      setShowPaymentModal(true);
    }
  };

  const handlePaymentSuccess = async () => {
    console.log("Payment successful, refreshing subscription status...");
    dispatch(setSubscriptionStatus(true));
    
    setTimeout(async () => {
      await dispatch(checkSubscription());
      setShowPaymentModal(false);
    }, 1000);
  };

  const getInitials = (user) => {
    return `${user?.firstName?.charAt(0) || ""}${
      user?.lastName?.charAt(0) || ""
    }`;
  };

  const getProfileImageUrl = () => {
    return profileImage || user?.profilePicture;
  };

  const tabs = [
    { id: "Home", name: "Home", icon: Home, path: "/" },
    { id: "problems", name: "Problems", icon: Code, path: "/problems" },
    {
      id: "study-plan",
      name: "Study Plan",
      icon: Calendar,
      path: "/study-plan",
    },
    { id: "discuss", name: "Discuss", icon: MessageSquare, path: "/discuss" },
    { id: "contest", name: "Contest", icon: Trophy, path: "/contest" },
  ];

  const userRole = user?.role;
  const userName = user?.firstName || "Guest";
  const userEmail =
    user?.email ||
    (userRole === "admin" ? "admin@codefy.com" : "user@codefy.com");
  const notExcludedRoutes = ["/login", "/logout", "/signup", "/admin"];
  const shouldShowHeader = !notExcludedRoutes.some((route) =>
    location.pathname.startsWith(route)
  );

  if (!shouldShowHeader) return null;

  return (
    <>
      <header className="fixed top-0 left-0 w-full bg-black border-b border-gray-700 z-40">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-2">
          <div className="flex items-center justify-between min-h-[3rem]">
            {/* Left Section */}
            <div className="flex items-center space-x-4 sm:space-x-6 lg:space-x-8">
              <div className="flex items-center space-x-2 flex-shrink-0">
                <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <span
                  className="text-xl font-bold text-white whitespace-nowrap cursor-pointer"
                  onClick={() => navigate("/")}
                >
                  CodeFy
                </span>
              </div>

              {/* Navigation */}
              <nav className="hidden md:flex space-x-1 lg:space-x-2">
                {tabs.map((tab) => {
                  const IconComponent = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      className={`flex items-center gap-2 py-2 px-3 rounded-lg cursor-pointer transition-all whitespace-nowrap text-sm lg:text-base ${
                        activeTab === tab.id
                          ? "bg-gray-700 text-orange-400"
                          : "text-gray-300 hover:bg-gray-700 hover:text-white"
                      }`}
                      onClick={() => handleNavigation(tab.id)}
                    >
                      <IconComponent className="w-4 h-4" />
                      <span>{tab.name}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Right Section */}
            <div className="flex items-center space-x-2 sm:space-x-3 lg:space-x-4">
              {/* Search Bar - Hidden on small screens */}
              <div className="hidden sm:flex items-center space-x-2 bg-gray-700 px-3 py-2 rounded-lg min-w-[120px] lg:min-w-[200px]">
                <Search className="w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search problems..."
                  className="bg-transparent border-none outline-none text-white placeholder-gray-400 w-full text-sm"
                />
              </div>

              {/* Premium Button */}
              <button
                onClick={handlePremiumClick}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg cursor-pointer transition-colors whitespace-nowrap flex-shrink-0 ${
                  subscription?.isActive
                    ? "bg-green-600 hover:bg-green-700 cursor-default"
                    : "bg-orange-500 hover:bg-orange-600"
                }`}
              >
                <Crown className="w-4 h-4 text-white" />
                <span className="font-medium text-white text-sm hidden sm:inline">
                  {subscription?.isActive ? "Premium ✓" : "Go Premium"}
                </span>
              </button>

              {/* Profile Dropdown */}
              {isAuthenticated && user && (
                <div className="relative flex-shrink-0" ref={dropdownRef}>
                  <button
                    onClick={handleAdminClick}
                    className="w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center cursor-pointer hover:bg-gray-500 transition-colors border-2 border-transparent hover:border-orange-400 flex-shrink-0 overflow-hidden"
                  >
                    {getProfileImageUrl() ? (
                      <img
                        src={getProfileImageUrl()}
                        alt="Profile"
                        className="w-full h-full object-cover rounded-full"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                        {getInitials(user)}
                      </div>
                    )}
                  </button>

                  {showAdminMenu && (
                    <div className="absolute right-0 mt-2 w-64 bg-gray-800 border border-gray-700 rounded-lg shadow-xl z-50 overflow-hidden">
                      <div className="px-4 py-3 border-b border-gray-700 bg-gray-750">
                        <div
                          className="flex items-center space-x-3 cursor-pointer"
                          onClick={handleProfileClick}
                        >
                          <div className="relative">
                            {getProfileImageUrl() ? (
                              <img
                                src={getProfileImageUrl()}
                                alt="Profile"
                                className="w-10 h-10 rounded-full object-cover border border-gray-600"
                              />
                            ) : (
                              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                                {getInitials(user)}
                              </div>
                            )}
                            {subscription?.isActive && (
                              <div className="absolute -top-1 -right-1 bg-green-500 rounded-full p-1">
                                <Crown className="w-3 h-3 text-white" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-white font-medium text-sm truncate">
                              {userName}
                              {subscription?.isActive && (
                                <span className="ml-2 text-xs bg-green-500 text-white px-1.5 py-0.5 rounded-full">
                                  PRO
                                </span>
                              )}
                            </p>
                            <p className="text-gray-400 text-xs truncate">
                              {userEmail}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Menu Items */}
                      <div className="py-2">
                        {userRole === "admin" && (
                          <>
                            <button
                              onClick={() => {
                                navigate("/admin");
                                setShowAdminMenu(false);
                              }}
                              className="w-full flex items-center space-x-3 px-4 py-3 text-left text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                            >
                              <Settings className="w-4 h-4" />
                              <span className="text-sm">Admin Dashboard</span>
                            </button>
                            <button
                              onClick={() => {
                                navigate("/admin/register");
                                setShowAdminMenu(false);
                              }}
                              className="w-full flex items-center space-x-3 px-4 py-3 text-left text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                            >
                              <UserPlus className="w-4 h-4" />
                              <span className="text-sm">Admin Register</span>
                            </button>
                          </>
                        )}
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center space-x-3 px-4 py-3 text-left text-red-400 hover:bg-red-900 hover:text-red-300 transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          <span className="text-sm">Logout</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Mobile Navigation - Show on small screens */}
          <nav className="md:hidden flex space-x-2 mt-3 overflow-x-auto pb-1">
            {tabs.map((tab) => {
              const IconComponent = tab.icon;
              return (
                <button
                  key={tab.id}
                  className={`flex items-center gap-1 py-2 px-3 rounded-lg transition-all whitespace-nowrap text-xs flex-shrink-0 ${
                    activeTab === tab.id
                      ? "bg-gray-700 text-orange-400"
                      : "text-gray-300 hover:bg-gray-700 hover:text-white"
                  }`}
                  onClick={() => handleNavigation(tab.id)}
                >
                  <IconComponent className="w-3 h-3" />
                  <span>{tab.id === "Home" ? "Home" : tab.name}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Payment Modal */}
      <PaymentPage
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        onSuccess={handlePaymentSuccess}
      />
    </>
  );
};

export default Header;