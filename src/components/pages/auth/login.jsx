import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import httpClient from "../../utils/HttpClients";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const noInitialSpace = (value) => {
    if (value && value.startsWith(" ")) {
      return false;
    }
    return true;
  };

  const noRepeatingPatterns = (value) => {
    if (!value) return true;

    if (/^(\d)\1{3,}$/.test(value)) {
      return false;
    }

    const isSequential = (str) => {
      let isAscending = true;
      let isDescending = true;

      for (let i = 1; i < str.length; i++) {
        if (parseInt(str[i]) !== parseInt(str[i - 1]) + 1) {
          isAscending = false;
        }
        if (parseInt(str[i]) !== parseInt(str[i - 1]) - 1) {
          isDescending = false;
        }
      }

      return isAscending || isDescending;
    };

    if (isSequential(value) && value.length >= 4) {
      return false;
    }

    return true;
  };

  const loginValidationSchema = Yup.object().shape({
    email: Yup.string()
      .email("Invalid email address")
      .required("Email is required")
      .test("no-initial-space", "Email cannot start with space", noInitialSpace)
      .trim("Email cannot have leading/trailing spaces"),
    password: Yup.string()
      .min(6, "Password must be at least 6 characters")
      .required("Password is required")
      .test(
        "no-initial-space",
        "Password cannot start with space",
        noInitialSpace,
      )
      .test(
        "no-repeating-patterns",
        "Password contains obvious patterns (like 0000, 1111, 1234)",
        noRepeatingPatterns,
      ),
  });

  // Login Initial Values
  const loginInitialValues = {
    email: "",
    password: "",
  };

  // Trim values before submission
  const trimValues = (values) => {
    const trimmedValues = {};
    Object.keys(values).forEach((key) => {
      if (typeof values[key] === "string") {
        trimmedValues[key] = values[key].trim();
      } else {
        trimmedValues[key] = values[key];
      }
    });
    return trimmedValues;
  };

  // Handle Login
  const handleLogin = async (values, { setSubmitting, setFieldError }) => {
    try {
      const trimmedValues = trimValues(values);

      const response = await httpClient.post("/auth/login", {
        email: trimmedValues.email,
        password: trimmedValues.password,
      });

      if (response.data?.success) {
        localStorage.setItem("login_email", trimmedValues.email);
        localStorage.setItem("webtoken", response.data.data.token);

        toast.success(response.data.message, {
          autoClose: 3000,
          position: "top-right",
        });

        // Wait for toast to show before navigating
        setTimeout(() => {
          navigate("/verify-login-otp", {
            state: {
              email: trimmedValues.email,
              flowType: "login",
            },
          });
        }, 1000);
        return;
      }
    } catch (error) {
      console.error("Login error:", error);
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Login failed. Please try again.";
      toast.error(errorMessage, {
        autoClose: 3000,
        position: "top-right",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleForget = () => {
    navigate("/forget");
  };

  return (
    <div
      className="main-wrapper auth-bg position-relative overflow-hidden"
      style={{ overflowX: "hidden" }}
    >
      {/* Toast Container */}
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

      {/* Start Content */}
      <div className="container-fuild position-relative z-1">
        <div className="w-100 overflow-hidden position-relative flex-wrap d-block vh-100 bg-white">
          {/* start row*/}
          <div className="row">
            <div className="col-lg-6 p-0">
              <div
                className="login-backgrounds login-covers bg-primarys d-lg-flex align-items-center justify-content-center d-none flex-wrap position-relative  z-0"
                style={{ height: "100vh" }}
              >
                <div className="authentication-card w-100">
                  <div className="authen-overlay-item w-100">
                    <div className="authen-head text-center">
                      <h1 className="text-white fs-32 fw-bold mb-2">
                        Welcome back to ERNET-Web Hosting
                      </h1>
                      <p className="text-light fw-normal text-light">
                        ERNET India is offering web hosting services to various
                        educational and research institutions across India.
                      </p>
                    </div>
                    <div className="img-log">
                      <div className="testi-contain text-center">
                        <img
                          src="https://webmobrilmedia.com/web-hosting/assets/images/webhosting.png"
                          width="100%"
                          alt="Login visual"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-6 col-md-12 col-sm-12">
              <div className="row justify-content-center align-items-center overflow-auto flex-wrap h-100">
                <div className="col-md-10 mx-auto h-100">
                  <div className="d-flex flex-column justify-content-lg-center p-4 p-lg-0 pb-0 flex-fill w-100 h-100">
                    <div className="mx-auto mb-4 text-center login-page">
                      <a href="/">
                        <img
                          src="https://fetch-delivery.s3.us-east-1.amazonaws.com/uploads/1762362340775-1761717148422-WhatsApp_Image_2025-10-14_at_10.54.04-removebg-preview.png"
                          className="img-fluid"
                          alt="Logo"
                        />
                      </a>
                    </div>

                    {/* Login Form */}
                    <Formik
                      initialValues={loginInitialValues}
                      validationSchema={loginValidationSchema}
                      onSubmit={handleLogin}
                      validateOnChange={true}
                      validateOnBlur={true}
                      enableReinitialize={true}
                    >
                      {({ isSubmitting, errors, touched }) => (
                        <Form>
                          <div className="card border-1 p-lg-3 shadow-md rounded-3 m-0">
                            <div className="card-body pb-1 pt-1">
                              <div className="text-center mb-3">
                                <h5 className="mb-1 fs-20 fw-bold">Sign In</h5>
                                <p className="mb-4" style={{ fontSize: 14 }}>
                                  Please enter below details to access the
                                  website
                                </p>
                              </div>

                              <div className="mb-3">
                                <label className="form-label">Email Id</label>
                                <div className="position-relative">
                                  <div className="pass-group input-group position-relative border rounded">
                                    <Field
                                      type="email"
                                      name="email"
                                      className="pass-input form-control ps-3 border-0"
                                      placeholder="Enter Email Id"
                                    />
                                  </div>
                                </div>
                                <ErrorMessage
                                  name="email"
                                  component="div"
                                  className="text-danger small mt-1"
                                />
                              </div>

                              <div className="mb-3">
                                <label className="form-label">Password</label>
                                <div className="position-relative borders">
                                  <div
                                    className="pass-group input-group position-relative border rounded "
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                    }}
                                  >
                                    <Field
                                      type={showPassword ? "text" : "password"}
                                      name="password"
                                      className="pass-input form-control ps-3 border-0"
                                      placeholder="Enter Password"
                                      style={{ width: "100%" }}
                                    />
                                    <div>
                                      <span
                                        className="input-group-text bg-white border-0 cursor-pointer"
                                        onClick={() =>
                                          setShowPassword(!showPassword)
                                        }
                                        style={{
                                          cursor: "pointer",
                                          top: "6px",
                                          right: "10px",
                                          position: "absolute",
                                          zIndex: 10,
                                        }}
                                      >
                                        <FontAwesomeIcon
                                          icon={
                                            showPassword ? faEyeSlash : faEye
                                          }
                                          className="text-dark fs-14"
                                        />
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                <ErrorMessage
                                  name="password"
                                  component="div"
                                  className="text-danger small mt-1"
                                />
                                <small className="text-muted">
                                  Password must be at least 6 characters with
                                  uppercase, lowercase, and number
                                </small>
                              </div>

                              <div
                                className="d-flex align-items-center mb-3"
                                style={{ justifyContent: "space-between" }}
                              >
                                <div
                                  className="rem-p d-flex align-items-center "
                                  style={{ gap: "5px" }}
                                >
                                  <input
                                    className="ux-checkbox-input"
                                    type="checkbox"
                                    id="remember-me"
                                  />
                                  <label htmlFor="remember-me">
                                    Keep me signed in on this device
                                  </label>
                                </div>
                                <div className="text-end forgot-p">
                                  <button
                                    type="button"
                                    onClick={handleForget}
                                    className="btn btn-link p-0"
                                    style={{ color: "#090979" }}
                                  >
                                    Forgot Password?
                                  </button>
                                </div>
                              </div>

                              <div className="primary-btn w-100 mt-3">
                                <button
                                  type="submit"
                                  className="w-100 btn btn-primary"
                                  disabled={isSubmitting}
                                >
                                  {isSubmitting ? "Signing In..." : "Sign In"}
                                </button>
                              </div>

                              <p className="text-center mt-4">
                                Don't have an account?{" "}
                                <button
                                  type="button"
                                  onClick={() => navigate("/register")}
                                  className="btn btn-link p-0"
                                  style={{ color: "#090979" }}
                                >
                                  Contact Administrator
                                </button>
                              </p>
                            </div>
                          </div>
                        </Form>
                      )}
                    </Formik>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
