import { useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function EyeIcon({ open }) {
  return open ? (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-5 w-5"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M10 3c-4.5 0-8.3 2.9-9.6 7 1.3 4.1 5.1 7 9.6 7s8.3-2.9 9.6-7C18.3 5.9 14.5 3 10 3zm0 11a4 4 0 110-8 4 4 0 010 8z" />
    </svg>
  ) : (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-5 w-5"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M3.172 3.172a.75.75 0 011.06 0l12.596 12.596a.75.75 0 11-1.06 1.06l-1.72-1.72A9.86 9.86 0 0110 17c-4.5 0-8.3-2.9-9.6-7a10.57 10.57 0 012.39-3.94L2.11 4.23a.75.75 0 010-1.06zM10 6a4 4 0 013.7 5.5l-1.6-1.6A2.5 2.5 0 007.1 7.3L5.86 6.06A9.04 9.04 0 0110 6z" />
      <path d="M12.454 13.515l-1.34-1.34A2.5 2.5 0 018.165 8.55l-1.68-1.68A4 4 0 0012.454 13.515z" />
    </svg>
  );
}

export default function Signup() {
  const { isAuthenticated, signup } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [touched, setTouched] = useState({
    email: false,
    password: false,
    confirmPassword: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const emailError =
    touched.email && !email
      ? "Email is required."
      : touched.email && !isValidEmail(email)
      ? "Enter a valid email address."
      : "";

  const passwordError =
    touched.password && !password
      ? "Password is required."
      : touched.password && password.length < 8
      ? "Password must be at least 8 characters."
      : "";

  const confirmError =
    touched.confirmPassword && !confirmPassword
      ? "Please confirm your password."
      : touched.confirmPassword && confirmPassword !== password
      ? "Passwords do not match."
      : "";

  const canSubmit = useMemo(() => {
    return (
      isValidEmail(email) &&
      password.length >= 8 &&
      confirmPassword === password &&
      !submitting
    );
  }, [email, password, confirmPassword, submitting]);

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    setTouched({ email: true, password: true, confirmPassword: true });
    setFormError("");
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      await signup({ email, password });
    } catch (err) {
      setFormError("Signup failed. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-5">
          <h1 className="text-2xl font-bold">Create your account</h1>
          <p className="text-sm text-blue-100 mt-1">
            Start building with your AI chatbot platform
          </p>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-5">
          {formError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, email: true }))}
              className={`mt-1 w-full rounded-xl border px-4 py-3 bg-gray-50 focus:outline-none focus:ring-2 ${
                emailError
                  ? "border-red-300 focus:ring-red-400"
                  : "border-gray-300 focus:ring-blue-500"
              }`}
              placeholder="you@company.com"
              autoComplete="email"
            />
            {emailError && (
              <p className="mt-1 text-xs text-red-600">{emailError}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <div className="mt-1 relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                className={`w-full rounded-xl border px-4 py-3 pr-12 bg-gray-50 focus:outline-none focus:ring-2 ${
                  passwordError
                    ? "border-red-300 focus:ring-red-400"
                    : "border-gray-300 focus:ring-blue-500"
                }`}
                placeholder="••••••••"
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute inset-y-0 right-0 px-3 text-gray-500 hover:text-gray-700"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                <EyeIcon open={showPassword} />
              </button>
            </div>
            {passwordError && (
              <p className="mt-1 text-xs text-red-600">{passwordError}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Confirm password
            </label>
            <div className="mt-1 relative">
              <input
                type={showConfirm ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                onBlur={() =>
                  setTouched((t) => ({ ...t, confirmPassword: true }))
                }
                className={`w-full rounded-xl border px-4 py-3 pr-12 bg-gray-50 focus:outline-none focus:ring-2 ${
                  confirmError
                    ? "border-red-300 focus:ring-red-400"
                    : "border-gray-300 focus:ring-blue-500"
                }`}
                placeholder="••••••••"
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((s) => !s)}
                className="absolute inset-y-0 right-0 px-3 text-gray-500 hover:text-gray-700"
                aria-label={showConfirm ? "Hide password" : "Show password"}
              >
                <EyeIcon open={showConfirm} />
              </button>
            </div>
            {confirmError && (
              <p className="mt-1 text-xs text-red-600">{confirmError}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full rounded-xl bg-blue-600 text-white py-3 font-semibold shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {submitting ? "Creating account..." : "Sign up"}
          </button>

          <p className="text-sm text-gray-600 text-center">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-blue-600 hover:text-blue-700"
            >
              Login
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

