import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaPhone,
  FaMapMarkerAlt,
  FaUserShield,
  FaArrowRight,
  FaIdBadge,
  FaEye,
  FaEyeSlash
} from "react-icons/fa";
import "../style/Register.css";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    phone: "",
    location: "",
    role: "resident",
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

  const username = form.username.trim();
  const email = form.email.trim();
  const password = form.password.trim();
  const phone = form.phone.trim();
  const location = form.location.trim();

  // Username
  if (username.length < 3) {
    Swal.fire({
      icon: "warning",
      title: "Invalid Username",
      text: "Username must contain at least 3 characters.",
    });
    return;
  }

  // Username format
  const usernameRegex = /^[a-zA-Z0-9_]+$/;

  if (!usernameRegex.test(username)) {
    Swal.fire({
      icon: "warning",
      title: "Invalid Username",
      text: "Username can only contain letters, numbers and underscore (_).",
    });
    return;
  }

  // Email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email)) {
    Swal.fire({
      icon: "warning",
      title: "Invalid Email",
      text: "Please enter a valid email address.",
    });
    return;
  }

  // Password
  if (password.length < 8) {
    Swal.fire({
      icon: "warning",
      title: "Weak Password",
      text: "Password must be at least 8 characters long.",
    });
    return;
  }

  // Password must contain uppercase, lowercase, number
  const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

  if (!passwordRegex.test(password)) {
    Swal.fire({
      icon: "warning",
      title: "Weak Password",
      text: "Password must contain uppercase, lowercase and a number.",
    });
    return;
  }

  // Phone (Tanzania)
  const phoneRegex = /^0[67][0-9]{8}$/;

  if (!phoneRegex.test(phone)) {
    Swal.fire({
      icon: "warning",
      title: "Invalid Phone Number",
      text: "Enter a valid Tanzanian phone number (e.g. 0712345678).",
    });
    return;
  }

  if (!location) {
    Swal.fire({
      icon: "warning",
      title: "Location Required",
      text: "Please enter your location.",
    });
    return;
  }

  setLoading(true);

  try {

    await axios.post(
      "http://127.0.0.1:8000/water_quality/register/",
      {
        username,
        email,
        password,
        phone,
        location,
        role: "resident",
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    await Swal.fire({
      icon: "success",
      title: "Registration Successful",
      text: "Account created successfully.",
      timer: 1500,
      showConfirmButton: false,
      timerProgressBar: true,
    });

    navigate("/");

  } catch (error) {

    Swal.fire({
      icon: "error",
      title: "Registration Failed",
      text:
        error.response?.data?.error ||
        JSON.stringify(error.response?.data) ||
        "Something went wrong.",
    });

  } finally {

    setLoading(false);

  }
};

  return (
    <div className="register-container">

      <div className="animated-bg">
        <div className="bg-blur-1"></div>
        <div className="bg-blur-2"></div>
        <div className="bg-blur-3"></div>
      </div>

      <div className="register-card">
        <div className="register-content">

          <div className="register-header">
            <div className="register-icon">
              <FaUserShield className="register-icon-svg" />
            </div>
            <h1 className="register-title">SIGN UP</h1>
          </div>

          <form onSubmit={handleSubmit} className="register-form">

            {/* USERNAME */}
            <div className="form-group">
              <label className="form-label">Username</label>
              <div className="input-container">
                <div className="input-icon cyan-text">
                  <FaUser />
                </div>
                <input
                  type="text"
                  name="username"
                  value={form.username}
                  onChange={handleChange}
                  placeholder="Enter username"
                  className="form-input"
                  required
                />
              </div>
            </div>

            {/* EMAIL */}
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div className="input-container">
                <div className="input-icon cyan-text">
                  <FaEnvelope />
                </div>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter email"
                  className="form-input"
                  required
                />
              </div>
            </div>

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

            {/* PHONE */}
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <div className="input-container">
                <div className="input-icon cyan-text">
                  <FaPhone />
                </div>
                <input
                  type="text"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  className="form-input"
                />
              </div>
            </div>

            {/* LOCATION */}
            <div className="form-group">
              <label className="form-label">Location</label>
              <div className="input-container">
                <div className="input-icon cyan-text">
                  <FaMapMarkerAlt />
                </div>
                <input
                  type="text"
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="Enter your location"
                  className="form-input"
                  required
                />
              </div>
            </div>

            {/* ROLE
            <div className="form-group">
              <label className="form-label">Account Role</label>
              <div className="input-container">
                <div className="input-icon cyan-text">
                  <FaUserShield />
                </div>
                <select
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  className="form-select"
                >
                  <option value="resident">Resident</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div> */}

            {/* BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="register-button"
            >
              {loading ? "Creating Account..." : (
                <>
                  CREATE ACCOUNT
                  <FaArrowRight />
                </>
              )}
            </button>

          </form>

          <p className="login-link">
            Already have account?{" "}
            <Link to="/" className="login-link-highlight">
              Login
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
}
