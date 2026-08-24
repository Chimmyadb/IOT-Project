import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaTint,
  FaArrowRight,
  FaEye,
  FaEyeSlash
} from "react-icons/fa";
import "../style/Login.css";
import api from "../services/axios"
export default function Login() {

  const navigate = useNavigate();

  const [form, setForm] = useState({
    login: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);


  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  // Remove spaces
  const login = form.login.trim();
  const password = form.password.trim();

  // Email/Username validation
  if (login === "") {
    Swal.fire({
      icon: "warning",
      title: "Validation Error",
      text: "Email or Username is required.",
    });
    return;
  }

  // Password validation
  if (password === "") {
    Swal.fire({
      icon: "warning",
      title: "Validation Error",
      text: "Password is required.",
    });
    return;
  }

  if (password.length < 8) {
    Swal.fire({
      icon: "warning",
      title: "Validation Error",
      text: "Password must be at least 8 characters.",
    });
    return;
  }

  setLoading(true);

  try {

    const response = await api.post(
      "/water_quality/login/",
      {
        email: login,
        password: password,
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    localStorage.setItem("access", response.data.access);
    localStorage.setItem("refresh", response.data.refresh);
    localStorage.setItem("user", JSON.stringify(response.data.user));

    await Swal.fire({
      icon: "success",
      title: "Login Successful",
      text: `Welcome ${response.data.user.username}`,
      timer: 1500,
      showConfirmButton: false,
      timerProgressBar: true,
    });

    if (response.data.user.role === "admin") {
      navigate("/admin");
    } else {
      navigate("/resident");
    }

  } catch (error) {

    Swal.fire({
      icon: "error",
      title: "Login Failed",
      text:
        error.response?.data?.error ||
        "Invalid email/username or password",
    });

  } finally {

    setLoading(false);

  }
};

  return (
    <div className="login-container">
      {/* ANIMATED BACKGROUND */}
      <div className="animated-bg">
        <div className="bg-blur-1"></div>
        <div className="bg-blur-2"></div>
        <div className="bg-blur-3"></div>
      </div>

      {/* FLOATING WATER DROPS */}
      <div className="water-drops">
        <div className="drop-1"></div>
        <div className="drop-2"></div>
        <div className="drop-3"></div>
      </div>

      {/* LOGIN CARD */}
      <div className="login-card-wrapper">
        <div className="login-card">
          {/* LOGO */}
          <div className="logo-section">
            <div className="logo-circle">
              <FaTint className="logo-icon" />
            </div>
            <h1 className="login-title">LOGIN</h1>
          </div>

          {/* FORM */}
          <form onSubmit={handleSubmit} className="login-form">
            {/* LOGIN */}
            <div className="form-group">
              <label className="form-label">Email or Username</label>
              <div className="input-wrapper">
                <FaUser className="input-icon" />
                <input
                  type="text"
                  name="login"
                  value={form.login}
                  onChange={handleChange}
                  placeholder="Enter your email or username"
                  className="form-input"
                  required
                  minilength={3}
                />
              </div>
            </div>

            {/* PASSWORD */}
            {/* <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-wrapper">
                <FaLock className="input-icon" />
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className="form-input"
                  required
                  minilength={8}
                />
              </div>
            </div> */}

             {/* PASSWORD */}
          <div className="form-group">

            <label className="form-label">
              Password
            </label>

            <div className="input-container">

              <div className="input-icon cyan-text">
                <FaLock />
              </div>

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter password"
                className="form-input"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowPassword(!showPassword)
                }
              >

                {
                  showPassword
                    ? <FaEyeSlash />
                    : <FaEye />
                }

              </button>

            </div>

          </div>

            {/* BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="login-button"
            >
              {loading ? "Logging in..." : (
                <>
                  Access Dashboard
                  <FaArrowRight />
                </>
              )}
            </button>
          </form>

          {/* FOOTER */}
          <div className="login-footer">
            <p className="footer-text">Don't have an account?</p>
            <Link to="/register" className="register-link">
              Create Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}