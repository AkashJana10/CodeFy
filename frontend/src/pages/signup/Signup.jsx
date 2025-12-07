import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import {
  loginGithub,
  loginGoogle,
  signupUser,
  clearError,
} from "../../slicer/authSlice";
import { useEffect, useState } from "react";
import { Github, Mail, Lock, User, Eye, EyeOff, Sparkles } from "lucide-react";
import { useGoogleLogin } from "@react-oauth/google";

const signupSchema = z
  .object({
    firstName: z
      .string()
      .min(3, "First name should contain at least 3 characters")
      .max(20, "First name should contain at most 20 characters"),
    lastName: z
      .string()
      .min(3, "Last name should contain at least 3 characters")
      .max(20, "Last name should contain at most 20 characters"),
    email: z.string().email("Invalid Email"),
    password: z
      .string()
      .min(6, "Password should contain at least 6 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

const Signup = () => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
  } = useForm({ resolver: zodResolver(signupSchema) });
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading, error } = useSelector(
    (state) => state.auth
  );

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Watch form fields to clear error when user starts typing
  const watchedFields = watch([
    "firstName",
    "lastName",
    "email",
    "password",
    "confirmPassword",
  ]);

  useEffect(() => {
    if (
      error &&
      (watchedFields[0] ||
        watchedFields[1] ||
        watchedFields[2] ||
        watchedFields[3] ||
        watchedFields[4])
    ) {
      dispatch(clearError());
    }
  }, [watchedFields, error, dispatch]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, navigate]);

  // Clear error when component unmounts
  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  const submittedData = (data) => {
    const { confirmPassword, ...userData } = data;
    dispatch(signupUser(userData));
  };

  const handleGoogleLogin = (authRes) => {
    dispatch(loginGoogle(authRes.code));
  };

  const googleLogin = useGoogleLogin({
    onSuccess: handleGoogleLogin,
    onError: handleGoogleLogin,
    flow: "auth-code",
  });

  const handleGithubLogin = () => {
    const GITHUB_CLIENT_ID = import.meta.env.VITE_GITHUB_CLIENT_ID;
    const GITHUB_REDIRECT_URI = import.meta.env.VITE_GITHUB_REDIRECT_URI;
    const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${GITHUB_CLIENT_ID}&redirect_uri=${encodeURIComponent(
      GITHUB_REDIRECT_URI
    )}&scope=user:email`;
    window.location.href = githubAuthUrl;
  };

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const githubCode = urlParams.get("code");
    if (githubCode) {
      const newUrl = window.location.pathname;
      window.history.replaceState({}, "", newUrl);
      dispatch(loginGithub(githubCode));
    }
  }, [dispatch]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl"></div>
      </div>

      <div className="card w-full max-w-md glass shadow-2xl border border-white/10 backdrop-blur-sm relative z-10">
        <div className="card-body p-8">
          {/* Header */}
          <div className="text-center mb-5">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Sparkles className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Join CodeFy
            </h2>
            <p className="text-gray-400 mt-1">
              Start your coding journey today
            </p>
          </div>

          <form onSubmit={handleSubmit(submittedData)} className="space-y-6">
            {/* Name Fields */}
            <div className="grid grid-cols-2 gap-4">
              <div className="form-control">
                <label className="label">
                  <span className="label-text text-gray-300 font-semibold flex items-center gap-2">
                    <User className="w-4 h-4" />
                    First Name
                  </span>
                </label>
                <input
                  type="text"
                  placeholder="John"
                  {...register("firstName")}
                  className={`input input-bordered bg-slate-800/50 border-slate-600 text-white placeholder-gray-400 w-full transition-all duration-300 ${
                    errors.firstName
                      ? "input-error border-red-500"
                      : "focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                  }`}
                />
                {errors.firstName && (
                  <div className="label">
                    <span className="label-text-alt text-red-400 flex items-center gap-1">
                      {errors.firstName.message}
                    </span>
                  </div>
                )}
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text text-gray-300 font-semibold flex items-center gap-2">
                    <User className="w-4 h-4" />
                    Last Name
                  </span>
                </label>
                <input
                  type="text"
                  placeholder="Doe"
                  {...register("lastName")}
                  className={`input input-bordered bg-slate-800/50 border-slate-600 text-white placeholder-gray-400 w-full transition-all duration-300 ${
                    errors.lastName
                      ? "input-error border-red-500"
                      : "focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                  }`}
                />
                {errors.lastName && (
                  <div className="label">
                    <span className="label-text-alt text-red-400 flex items-center gap-1">
                      {errors.lastName.message}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Email */}
            <div className="form-control">
              <label className="label">
                <span className="label-text text-gray-300 font-semibold flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Email
                </span>
              </label>
              <input
                type="email"
                placeholder="john.doe@example.com"
                {...register("email")}
                className={`input input-bordered bg-slate-800/50 border-slate-600 text-white placeholder-gray-400 w-full transition-all duration-300 ${
                  errors.email
                    ? "input-error border-red-500"
                    : "focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                }`}
              />
              {errors.email && (
                <div className="label">
                  <span className="label-text-alt text-red-400 flex items-center gap-1">
                    {errors.email.message}
                  </span>
                </div>
              )}
            </div>

            {/* Password */}
            <div className="form-control">
              <label className="label">
                <span className="label-text text-gray-300 font-semibold flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  Password
                </span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  {...register("password")}
                  className={`input input-bordered bg-slate-800/50 border-slate-600 text-white placeholder-gray-400 w-full pr-12 transition-all duration-300 ${
                    errors.password
                      ? "input-error border-red-500"
                      : "focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                  }`}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-purple-400 transition-colors duration-200"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
              {errors.password && (
                <div className="label">
                  <span className="label-text-alt text-red-400 flex items-center gap-1">
                    {errors.password.message}
                  </span>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div className="form-control">
              <label className="label">
                <span className="label-text text-gray-300 font-semibold flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  Confirm Password
                </span>
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="••••••••"
                  {...register("confirmPassword")}
                  className={`input input-bordered bg-slate-800/50 border-slate-600 text-white placeholder-gray-400 w-full pr-12 transition-all duration-300 ${
                    errors.confirmPassword
                      ? "input-error border-red-500"
                      : "focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                  }`}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-purple-400 transition-colors duration-200"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <div className="label">
                  <span className="label-text-alt text-red-400 flex items-center gap-1">
                    {errors.confirmPassword.message}
                  </span>
                </div>
              )}
            </div>

            {/* Error Display */}
            {error && (
              <div className="alert alert-error bg-red-900/50 border-red-700 text-red-200 py-3 px-4 rounded-lg">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="stroke-current shrink-0 h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span className="text-sm">{error}</span>
              </div>
            )}

            {/* Terms and Conditions */}
            <div className="form-control">
              <label className="label cursor-pointer justify-start bg-slate-800/30 p-4 rounded-xl border border-slate-600 hover:border-purple-500/50 transition-colors duration-200">
                <input
                  type="checkbox"
                  className="checkbox checkbox-primary bg-slate-800 border-slate-600"
                  required
                />
                <span className="label-text ml-4 text-gray-300">
                  I agree to the{" "}
                  <a
                    href="#"
                    className="link link-primary font-semibold text-purple-400 hover:text-purple-300"
                  >
                    Terms and Conditions
                  </a>
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <div className="form-control mt-8">
              <button
                type="submit"
                className={`btn btn-primary w-full py-4 text-lg font-bold bg-gradient-to-r from-purple-500 to-pink-500 border-none hover:from-purple-600 hover:to-pink-600 transform hover:scale-105 transition-all duration-300 ${
                  isSubmitting || loading ? "loading" : ""
                }`}
                disabled={isSubmitting || loading}
              >
                {isSubmitting || loading ? (
                  <>
                    <span className="loading loading-spinner"></span>
                    Creating Account...
                  </>
                ) : (
                  "Create Account"
                )}
              </button>
            </div>
          </form>

          {/* Divider */}
          <div className="divider divider-neutral my-8">OR CONTINUE WITH</div>

          {/* Social Login */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            {/* Google Login */}
            <button
              onClick={googleLogin}
              disabled={loading}
              className="btn btn-outline border-slate-600 hover:border-slate-500 bg-slate-800/50 hover:bg-slate-700/50 text-gray-300 hover:text-white transition-all duration-300 group disabled:opacity-50"
            >
              <div className="flex items-center gap-3">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                <span className="group-hover:scale-105 transition-transform duration-200">
                  Google
                </span>
              </div>
            </button>

            {/* GitHub Login */}
            <button
              onClick={handleGithubLogin}
              disabled={loading}
              className="btn btn-outline border-slate-600 hover:border-slate-500 bg-slate-800/50 hover:bg-slate-700/50 text-gray-300 hover:text-white transition-all duration-300 group disabled:opacity-50"
            >
              <div className="flex items-center gap-3">
                <Github className="w-5 h-5" />
                <span className="group-hover:scale-105 transition-transform duration-200">
                  GitHub
                </span>
              </div>
            </button>
          </div>

          {/* Login Link */}
          <div className="text-center">
            <p className="text-gray-400">
              Already have an account?{" "}
              <Link
                to="/login"
                className="link link-primary font-bold text-purple-400 hover:text-purple-300 transition-colors duration-200"
              >
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
