import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { checkAuth, loginGithub } from "../src/slicer/authSlice";
import Signup from "./pages/signup/Signup";
import Home from "./pages/home/Home";
import Login from "./pages/login/Login";
import Logout from "./pages/logout/Logout";
import AdminPanel from "./pages/admin/AdminPanel";
import Header from "./components/Header";
import Problems from "./pages/problems/Problems";
import Profile from "./pages/profile/Profile";
import ProblemPage from "./pages/problem/ProblemPage";
import UploadVideo from "./pages/admin/uploadVideo";
import AdminRegister from "./pages/admin/register/AdminRegister";
import UpdateProfile from "./pages/profile/updateProfile/UpdateProfile";
import ContestPage from "./pages/Contest/ContestPage";
import NotFoundPage from "./components/NotFoundPage";

const App = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, loading } = useSelector((state) => state.auth);
  const [processingGithub, setProcessingGithub] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    const initializeAuth = async () => {
      await dispatch(checkAuth());
      setAuthChecked(true);
    };
    initializeAuth();
  }, [dispatch]);

  useEffect(() => {
    if (!authChecked) return;

    const urlParams = new URLSearchParams(location.search);
    const githubCode = urlParams.get("code");

    if (githubCode && !processingGithub) {
      setProcessingGithub(true);
      const cleanUrl = window.location.pathname;
      window.history.replaceState({}, "", cleanUrl);

      dispatch(loginGithub(githubCode))
        .unwrap()
        .then(() => {
          setProcessingGithub(false);
          navigate("/", { replace: true });
        })
        .catch((error) => {
          console.error("GitHub login failed:", error);
          setProcessingGithub(false);
          navigate("/login", { state: { error: "GitHub login failed" } });
        });
    }
  }, [location, dispatch, navigate, processingGithub, authChecked]);

  if (!authChecked || loading) {
    return (
      <div className="min-h-screen bg-black">
        <div className="pt-20 flex items-center justify-center min-h-screen">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-white text-lg font-medium">Loading CodeFy...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Header />
      <Routes>
        {/* Protected routes - only show after auth check */}
        <Route
          path="/"
          element={
            isAuthenticated ? <Home /> : <Navigate to="/login" replace />
          }
        />
        <Route
          path="/contest"
          element={
            isAuthenticated ? <ContestPage /> : <Navigate to="/login" replace />
          }
        />
        <Route
          path="/login"
          element={!isAuthenticated ? <Login /> : <Navigate to="/" replace />}
        />
        <Route
          path="/signup"
          element={!isAuthenticated ? <Signup /> : <Navigate to="/" replace />}
        />
        <Route
          path="/logout"
          element={
            isAuthenticated ? <Logout /> : <Navigate to="/login" replace />
          }
        />
        <Route
          path="/problem/:problemId"
          element={
            isAuthenticated ? <ProblemPage /> : <Navigate to="/login" replace />
          }
        />
        <Route
          path="/problems"
          element={
            isAuthenticated ? <Problems /> : <Navigate to="/login" replace />
          }
        />
        <Route
          path="/profile"
          element={
            isAuthenticated ? <Profile /> : <Navigate to="/login" replace />
          }
        />
        <Route
          path="/profile/update"
          element={
            isAuthenticated ? (
              <UpdateProfile />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/admin/video-upload/:problemId"
          element={
            isAuthenticated ? (
              user && user.role === "admin" ? (
                <UploadVideo />
              ) : (
                <Navigate to="/" replace />
              )
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/admin"
          element={
            isAuthenticated ? (
              user && user.role === "admin" ? (
                <AdminPanel />
              ) : (
                <Navigate to="/" replace />
              )
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/admin/register"
          element={
            isAuthenticated ? (
              user && user.role === "admin" ? (
                <AdminRegister />
              ) : (
                <Navigate to="/" replace />
              )
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
};

export default App;
