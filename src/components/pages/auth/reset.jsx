import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
import httpClient from "../../utils/HttpClients";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash, faCheckCircle, faTimesCircle } from "@fortawesome/free-solid-svg-icons";

function ResetPassword() {
  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: ""
  });
  const [errors, setErrors] = useState({
    password: "",
    confirmPassword: ""
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [passwordValidation, setPasswordValidation] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    specialChar: false
  });

  const navigate = useNavigate();
  const location = useLocation();

  // Password validation rules
  const validationRules = {
    length: /^.{8,16}$/, // 8 to 16 characters
    uppercase: /[A-Z]/,
    lowercase: /[a-z]/,
    number: /[0-9]/,
    specialChar: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/
  };

  // Validate password in real-time
  useEffect(() => {
    if (formData.password) {
      const newValidation = {
        length: validationRules.length.test(formData.password),
        uppercase: validationRules.uppercase.test(formData.password),
        lowercase: validationRules.lowercase.test(formData.password),
        number: validationRules.number.test(formData.password),
        specialChar: validationRules.specialChar.test(formData.password)
      };
      setPasswordValidation(newValidation);
    } else {
      setPasswordValidation({
        length: false,
        uppercase: false,
        lowercase: false,
        number: false,
        specialChar: false
      });
    }
  }, [formData.password]);

  const togglePasswordVisibility = () => setShowPassword(!showPassword);
  const toggleConfirmPasswordVisibility = () =>
    setShowConfirmPassword(!showConfirmPassword);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Limit password length to 16 characters
    if (name === "password" && value.length > 16) {
      return;
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    let isValid = true;

    // Password validation
    if (!formData.password) {
      newErrors.password = "Password is required";
      isValid = false;
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
      isValid = false;
    } else if (formData.password.length > 16) {
      newErrors.password = "Password cannot exceed 16 characters";
      isValid = false;
    } else if (!passwordValidation.uppercase) {
      newErrors.password = "Password must contain at least one uppercase letter";
      isValid = false;
    } else if (!passwordValidation.lowercase) {
      newErrors.password = "Password must contain at least one lowercase letter";
      isValid = false;
    } else if (!passwordValidation.number) {
      newErrors.password = "Password must contain at least one number";
      isValid = false;
    } else if (!passwordValidation.specialChar) {
      newErrors.password = "Password must contain at least one special character";
      isValid = false;
    }

    // Confirm password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
      isValid = false;
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      // Highlight first error field
      const firstErrorField = Object.keys(errors).find(key => errors[key]);
      if (firstErrorField) {
        const element = document.getElementsByName(firstErrorField)[0];
        if (element) {
          element.focus();
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
      return;
    }

    setIsLoading(true);

    try {
      const resetToken =
        localStorage.getItem("reset-token") || location.state?.token;

      if (!resetToken) {
        throw new Error("Reset token missing. Please restart the process.");
      }

      console.log("Using Reset Token:", resetToken);

      const response = await httpClient.post(
        "/auth/reset-password",
        {
          newPassword: formData.password,
          confirmPassword: formData.confirmPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${resetToken}`,
          },
          skipErrorToast: true,
        }
      );

      if (response.data?.success) {
        localStorage.removeItem("reset-token");
        toast.success("Password reset successful!", {
          autoClose: 2000,
          position: "top-right",
        });
        setTimeout(() => navigate("/login"), 1500);
      } else {
        throw new Error(response.data?.message || "Reset failed");
      }
    } catch (error) {
      console.error("Reset password error:", error);
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Could not reset password",
        {
          autoClose: 3000,
          position: "top-right",
        }
      );
    } finally {
      setIsLoading(false);
    }
  };

  const isPasswordValid = Object.values(passwordValidation).every(v => v);

  return (
    <div className="main-wrapper auth-bg position-relative overflow-hidden">
      <ToastContainer 
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
      
      <div className="container-fuild position-relative z-1">
        <div className="w-100 overflow-hidden position-relative flex-wrap d-block vh-100 bg-white">
          <div className="row">
            <div className="col-lg-6 p-0">
              <div className="login-backgrounds login-covers bg-primarys d-lg-flex align-items-center justify-content-center d-none flex-wrap py-4 position-relative h-100 z-0">
                <div className="authentication-card w-100">
                  <div className="authen-overlay-item w-100">
                    <div className="authen-head text-center">
                      <h1 className="text-white fs-32 fw-bold mb-2">
                        Welcome back to Webhosting
                      </h1>
                      <p className="text-light fw-normal">
                        Secure Your Account with a New Password
                      </p>
                    </div>
                    <div className="img-log">
                      <div className="testi-contain text-center">
                        <img
                          src="/images/about-banner-img.png"
                          width="100%"
                          alt="Authentication visual"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT SIDE */}
            <div className="col-lg-6 col-md-12 col-sm-12">
              <div className="row justify-content-center align-items-center overflow-auto flex-wrap vh-100">
                <div className="col-md-10 mx-auto">
                  <form
                    onSubmit={handleSubmit}
                    className="d-flex justify-content-center align-items-center"
                    noValidate
                  >
                    <div className="d-flex flex-column justify-content-lg-center p-4 p-lg-0 pb-0 flex-fill w-100">
                      <div className="mx-auto mb-4 text-center login-page">
                        <a href="/">
                          <img
                            src="https://fetch-delivery.s3.us-east-1.amazonaws.com/uploads/1762362340775-1761717148422-WhatsApp_Image_2025-10-14_at_10.54.04-removebg-preview.png"
                            className="img-fluid"
                            alt="Logo"
                          />
                        </a>
                      </div>

                      <div className="card border-1 p-lg-3 shadow-md rounded-3 m-0">
                        <div className="card-body pb-1 pt-1">
                          <div className="text-center mb-3">
                            <h5 className="mb-1 fs-20 fw-bold">
                              Create new password
                            </h5>
                            <p className="mb-4" style={{ fontSize: 14 }}>
                              Set a unique password to regain access.
                            </p>
                          </div>

                          {/* PASSWORD */}
                          <div className="mb-3">
                            <label className="form-label">Password</label>
                            <div className="position-relative">
                              <div className={`pass-group input-group position-relative border rounded ${errors.password ? 'border-danger' : ''}`}>
                                <input
                                  type={showPassword ? "text" : "password"}
                                  name="password"
                                  value={formData.password}
                                  onChange={handleChange}
                                  maxLength={16}
                                  className={`pass-input form-control ps-0 ${errors.password ? 'border-0 is-invalid' : 'border-0'}`}
                                  placeholder="Enter Password (8-16 characters)"
                                  required
                                />
                                <span
                                  className="input-group-text bg-white border-0 cursor-pointer"
                                  onClick={togglePasswordVisibility}
                                  style={{
                                    cursor: "pointer",
                                    position: "absolute",
                                    right: "10px",
                                    top: "50%",
                                    transform: "translateY(-50%)",
                                    zIndex: 10,
                                    background: "transparent",
                                    border: "none"
                                  }}
                                >
                                  <FontAwesomeIcon
                                    icon={showPassword ? faEyeSlash : faEye}
                                    className="text-dark fs-14"
                                  />
                                </span>
                              </div>
                              {errors.password && (
                                <div className="text-danger small mt-1">
                                  {errors.password}
                                </div>
                              )}
                              
                              {/* Character count indicator */}
                              {formData.password && (
                                <div className="text-end mt-1">
                                  <small className={`fw-medium ${formData.password.length >= 8 && formData.password.length <= 16 ? 'text-success' : 'text-danger'}`}>
                                    {formData.password.length}/16 characters
                                  </small>
                                </div>
                              )}
                            </div>

                            {/* Password Strength Indicator */}
                            {formData.password && (
                              <div className="mt-3">
                                <div className="d-flex align-items-center mb-2">
                                  <small className="text-muted">Password must contain:</small>
                                  {isPasswordValid && (
                                    <span className="ms-2 text-success small">
                                      <FontAwesomeIcon icon={faCheckCircle} className="me-1" />
                                      Strong password
                                    </span>
                                  )}
                                </div>
                                <div className="row g-2">
                                  <div className="col-6">
                                    <div className={`d-flex align-items-center ${passwordValidation.length ? 'text-success' : 'text-muted'}`}>
                                      <FontAwesomeIcon 
                                        icon={passwordValidation.length ? faCheckCircle : faTimesCircle} 
                                        className="me-2 fs-12" 
                                      />
                                      <small>8-16 characters</small>
                                    </div>
                                  </div>
                                  <div className="col-6">
                                    <div className={`d-flex align-items-center ${passwordValidation.uppercase ? 'text-success' : 'text-muted'}`}>
                                      <FontAwesomeIcon 
                                        icon={passwordValidation.uppercase ? faCheckCircle : faTimesCircle} 
                                        className="me-2 fs-12" 
                                      />
                                      <small>Uppercase letter</small>
                                    </div>
                                  </div>
                                  <div className="col-6">
                                    <div className={`d-flex align-items-center ${passwordValidation.lowercase ? 'text-success' : 'text-muted'}`}>
                                      <FontAwesomeIcon 
                                        icon={passwordValidation.lowercase ? faCheckCircle : faTimesCircle} 
                                        className="me-2 fs-12" 
                                      />
                                      <small>Lowercase letter</small>
                                    </div>
                                  </div>
                                  <div className="col-6">
                                    <div className={`d-flex align-items-center ${passwordValidation.number ? 'text-success' : 'text-muted'}`}>
                                      <FontAwesomeIcon 
                                        icon={passwordValidation.number ? faCheckCircle : faTimesCircle} 
                                        className="me-2 fs-12" 
                                      />
                                      <small>Number</small>
                                    </div>
                                  </div>
                                  <div className="col-6">
                                    <div className={`d-flex align-items-center ${passwordValidation.specialChar ? 'text-success' : 'text-muted'}`}>
                                      <FontAwesomeIcon 
                                        icon={passwordValidation.specialChar ? faCheckCircle : faTimesCircle} 
                                        className="me-2 fs-12" 
                                      />
                                      <small>Special character</small>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* CONFIRM PASSWORD */}
                          <div className="mb-4">
                            <label className="form-label">
                              Confirm Password
                            </label>
                            <div className="position-relative">
                              <div className={`pass-group input-group position-relative border rounded ${errors.confirmPassword ? 'border-danger' : ''}`}>
                                <input
                                  type={showConfirmPassword ? "text" : "password"}
                                  name="confirmPassword"
                                  value={formData.confirmPassword}
                                  onChange={handleChange}
                                  maxLength={16}
                                  className={`pass-input form-control ps-0 ${errors.confirmPassword ? 'border-0 is-invalid' : 'border-0'}`}
                                  placeholder="Confirm Password"
                                  required
                                />
                                <span
                                  className="input-group-text bg-white border-0 cursor-pointer"
                                  onClick={toggleConfirmPasswordVisibility}
                                  style={{
                                    cursor: "pointer",
                                    position: "absolute",
                                    right: "10px",
                                    top: "50%",
                                    transform: "translateY(-50%)",
                                    zIndex: 10,
                                    background: "transparent",
                                    border: "none"
                                  }}
                                >
                                  <FontAwesomeIcon
                                    icon={showConfirmPassword ? faEyeSlash : faEye}
                                    className="text-dark fs-14"
                                  />
                                </span>
                              </div>
                              {errors.confirmPassword && (
                                <div className="text-danger small mt-1">
                                  {errors.confirmPassword}
                                </div>
                              )}
                            </div>
                            {/* Password match indicator */}
                            {formData.password && formData.confirmPassword && !errors.confirmPassword && (
                              <div className="text-success small mt-2">
                                <FontAwesomeIcon icon={faCheckCircle} className="me-1" />
                                Passwords match
                              </div>
                            )}
                          </div>

                          <div className="primary-btn w-100 mt-4">
                            <button
                              type="submit"
                              className="w-100 btn btn-primary"
                              disabled={isLoading || !isPasswordValid}
                            >
                              {isLoading ? (
                                <>
                                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                  Updating...
                                </>
                              ) : (
                                "Continue"
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;