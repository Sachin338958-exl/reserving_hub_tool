import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import "./Login.scss";

import Pro_LOGO from "../../assets/images/logo/logo.png"; // relative path from Login.jsx

export default function Login() {
  const { login } = useAuth();
  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Validation errors
  const [errors, setErrors] = useState({ email: "", password: "" });

  // Loading states
  const [loadingEmail, setLoadingEmail] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Validation functions
  const validateEmail = (value) => {
    if (!value) return "Email is required";
    // Simple email regex
    const regex = /^\S+@\S+\.\S+$/;
    if (!regex.test(value)) return "Enter a valid email";
    return "";
  };

  const validatePassword = (value) => {
    if (!value) return "Password is required";
    // Password must contain uppercase, lowercase, number, special char, no spaces
    const regex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,}$/;
    if (!regex.test(value))
      return "Password must contain uppercase, lowercase, number, special char, min 6 chars";
    return "";
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Run validations
    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);

    setErrors({ email: emailError, password: passwordError });

    if (emailError || passwordError) return;

    setSubmitting(true);
    setLoadingEmail(true);
    setLoadingPassword(true);

    try {
      // Call your AuthContext login function
      await login(email, password);
      // login function should handle role-based routing
    } catch (error) {
      console.error("Login failed:", error);
      // Optionally show error toast/message
    } finally {
      setSubmitting(false);
      setLoadingEmail(false);
      setLoadingPassword(false);
    }
  };
  return (
    <div className="login-container">
      <div className="login-card">
        <div className="exl-img-container">
          <img src={Pro_LOGO} alt="Logo" className="logo" />
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit} className="login-form">
            {/* Email */}
            <div className="p-field">
              <div className="icon-input-container">
                <i className="pi pi-user prefix-icon password-icon"></i>
                <input
                  id="email"
                  type="email"
                  placeholder="Email Id"
                  className="large-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                {loadingEmail && (
                  <i className="pi pi-spin pi-spinner suffix-icon spinner-icon"></i>
                )}
              </div>
              {errors.email && (
                <div className="valid-email">
                  <small className="p-error">{errors.email}</small>
                </div>
              )}
            </div>

            {/* Password */}
            <div className="p-field">
              <div className="icon-input-container">
                <i className="pi pi-lock prefix-icon password-icon"></i>
                <input
                  id="password"
                  type="password"
                  placeholder="Password"
                  className="large-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                {loadingPassword && (
                  <i className="pi pi-spin pi-spinner suffix-icon spinner-icon"></i>
                )}
              </div>
              {errors.password && (
                <div className="valid-password">
                  <small className="p-error">{errors.password}</small>
                </div>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="login-btn"
              disabled={submitting || loadingEmail || loadingPassword}
            >
              LOGIN
              {submitting && <i className="pi pi-spin pi-spinner"></i>}
            </button>

            {/* Options */}
            <div className="flex justify-content-between flex-wrap options">
              <div className="flex align-items-center justify-content-center">
                <input type="checkbox" id="rememberMe" />
                <label htmlFor="rememberMe" className="m-1">
                  Remember me
                </label>
              </div>
              <div className="flex align-items-center justify-content-center">
                <a href="#" className="forgot-link">
                  Forgot Password?
                </a>
              </div>
            </div>

            {/* Divider */}
            <div className="flex justify-content-between flex-wrap divider">
              <div className="flex align-items-center justify-content-center cust_divider"></div>
              OR
              <div className="flex align-items-center justify-content-center cust_divider"></div>
            </div>

            {/* SSO Button */}
            <button type="button" className="sso-btn">
              SIGN IN WITH SSO
              {submitting && <i className="pi pi-spin pi-spinner"></i>}
            </button>

            {/* Signup */}
            <div className="flex justify-content-between flex-wrap signup">
              <div className="flex align-items-center justify-content-center">
                <span>Don't have an account?</span>
              </div>
              <div className="flex align-items-center justify-content-center">
                <a href="#" className="signup-link">
                  Sign up
                </a>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
