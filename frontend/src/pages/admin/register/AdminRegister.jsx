import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { useNavigate } from "react-router";
import {
  User,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle,
  Shield,
  Mail,
  Lock,
  UserCircle,
  ArrowLeft,
} from "lucide-react";
import axiosClient from "../../../utils/axiosClient";

const signupSchema = z.object({
  firstName: z
    .string()
    .min(3, "First name should contain at least 3 characters")
    .max(20, "First name should contain at most 20 characters"),
  lastName: z
    .string()
    .min(3, "Last name should contain at least 3 characters")
    .max(20, "Last name should contain at most 20 characters"),
  email: z.string().email("Invalid Email"),
  password: z.string().min(6, "Password should contain at least 6 characters"),
  role: z.string().default("admin"),
});

const AdminRegister = () => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm({ resolver: zodResolver(signupSchema) });

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");
  const [serverSuccess, setServerSuccess] = useState("");
  const navigate = useNavigate();

  const submittedData = async (data) => {
    try {
      setServerError("");
      setServerSuccess("");
      const response = await axiosClient.post("/admin/register", data);

      if (response.data.success) {
        setServerSuccess("Admin account created successfully! Redirecting...");

        setTimeout(() => {
          navigate("/admin");
        }, 1000);
      } else {
        setServerError(response.data.message || "Registration failed");
      }
    } catch (error) {
      console.error("Registration error:", error);

      if (error.response) {
        const errorMessage =
          error.response.data.message || "Registration failed";
        setServerError(errorMessage);

        // Set field-specific errors if provided by backend
        if (error.response.data.errors) {
          error.response.data.errors.forEach((err) => {
            setError(err.field, {
              type: "server",
              message: err.message,
            });
          });
        }
      } else if (error.request) {
        setServerError("Network error. Please check your connection.");
      } else {
        setServerError("An unexpected error occurred.");
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10 flex items-center justify-center p-4">
      {/* Background Decorations */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary/20 rounded-full blur-3xl"></div>
      </div>

      <div className="relative w-full max-w-md top-10">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="absolute -top-16 left-0 btn btn-ghost btn-sm gap-2 text-base-content/70 hover:text-base-content"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <div className="card glass shadow-2xl border border-base-300/50 backdrop-blur-sm">
          <div className="card-body p-8">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                <Shield className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Admin Registration
              </h2>
              <p className="text-base-content/70 mt-2">
                Create admin account for platform management
              </p>
            </div>

            {/* Server Error/Success Messages */}
            {serverError && (
              <div className="alert alert-error shadow-lg animate-in slide-in-from-top duration-300">
                <AlertCircle className="w-5 h-5" />
                <span className="text-sm font-medium">{serverError}</span>
              </div>
            )}

            {serverSuccess && (
              <div className="alert alert-success shadow-lg animate-in slide-in-from-top duration-300">
                <CheckCircle className="w-5 h-5" />
                <span className="text-sm font-medium">{serverSuccess}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(submittedData)} className="space-y-6">
              {/* Name Fields - Side by Side */}
              <div className="grid grid-cols-2 gap-4">
                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold flex items-center gap-2">
                      <User className="w-4 h-4 text-primary" />
                      First Name
                    </span>
                  </label>
                  <input
                    type="text"
                    placeholder="John"
                    {...register("firstName")}
                    className={`input input-bordered w-full transition-all duration-200 ${
                      errors.firstName
                        ? "input-error animate-pulse"
                        : "focus:input-primary focus:ring-2 focus:ring-primary/20"
                    }`}
                  />
                  {errors.firstName && (
                    <label className="label">
                      <span className="label-text-alt text-error flex items-center gap-1 animate-in fade-in duration-300">
                        <AlertCircle className="w-3 h-3" />
                        {errors.firstName.message}
                      </span>
                    </label>
                  )}
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold flex items-center gap-2">
                      <User className="w-4 h-4 text-primary" />
                      Last Name
                    </span>
                  </label>
                  <input
                    type="text"
                    placeholder="Doe"
                    {...register("lastName")}
                    className={`input input-bordered w-full transition-all duration-200 ${
                      errors.lastName
                        ? "input-error animate-pulse"
                        : "focus:input-primary focus:ring-2 focus:ring-primary/20"
                    }`}
                  />
                  {errors.lastName && (
                    <label className="label">
                      <span className="label-text-alt text-error flex items-center gap-1 animate-in fade-in duration-300">
                        <AlertCircle className="w-3 h-3" />
                        {errors.lastName.message}
                      </span>
                    </label>
                  )}
                </div>
              </div>

              {/* Email */}
              <div className="form-control">
                <label className="label">
                  <span className="label-text font-semibold flex items-center gap-2">
                    <Mail className="w-4 h-4 text-primary" />
                    Email
                  </span>
                </label>
                <input
                  type="email"
                  placeholder="admin@example.com"
                  {...register("email")}
                  className={`input input-bordered w-full transition-all duration-200 ${
                    errors.email
                      ? "input-error animate-pulse"
                      : "focus:input-primary focus:ring-2 focus:ring-primary/20"
                  }`}
                />
                {errors.email && (
                  <label className="label">
                    <span className="label-text-alt text-error flex items-center gap-1 animate-in fade-in duration-300">
                      <AlertCircle className="w-3 h-3" />
                      {errors.email.message}
                    </span>
                  </label>
                )}
              </div>

              {/* Password */}
              <div className="form-control">
                <label className="label">
                  <span className="label-text font-semibold flex items-center gap-2">
                    <Lock className="w-4 h-4 text-primary" />
                    Password
                  </span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    {...register("password")}
                    className={`input input-bordered w-full pr-12 transition-all duration-200 ${
                      errors.password
                        ? "input-error animate-pulse"
                        : "focus:input-primary focus:ring-2 focus:ring-primary/20"
                    }`}
                  />
                  <button
                    type="button"
                    className="absolute right-4 top-1 btn btn-ghost btn-sm btn-square"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4 text-base-content/70" />
                    ) : (
                      <Eye className="w-4 h-4 text-base-content/70" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <label className="label">
                    <span className="label-text-alt text-error flex items-center gap-1 animate-in fade-in duration-300">
                      <AlertCircle className="w-3 h-3" />
                      {errors.password.message}
                    </span>
                  </label>
                )}
              </div>

              {/* Submit Button */}
              <div className="form-control mt-8">
                <button
                  type="submit"
                  className={`btn btn-primary w-full py-4 text-lg font-bold shadow-lg transition-all duration-300 ${
                    isSubmitting
                      ? "loading"
                      : "hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]"
                  }`}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <span className="loading loading-spinner"></span>
                      Creating Account...
                    </>
                  ) : (
                    <>
                      <UserCircle className="w-5 h-5" />
                      Create Admin Account
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Admin Notice */}
            <div className="mt-6 p-4 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-xl border border-primary/20">
              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-primary">
                    Admin Account Notice
                  </p>
                  <p className="text-xs text-base-content/70 mt-1">
                    This registration is for platform administrators only.
                    Regular users should use the public registration page.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminRegister;
