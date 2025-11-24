import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";

export default function Register() {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    role: "user",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    const { username, email, phone, password, confirmPassword } = formData;
    if (!username || !email || !phone || !password || !confirmPassword)
      return "All fields are required.";

    const emailRegex = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
    if (!emailRegex.test(email)) return "Invalid email format.";

    if (!/^[0-9]{10,15}$/.test(phone))
      return "Phone number must be 10–15 digits.";

    if (password.length < 6)
      return "Password must be at least 6 characters long.";

    if (password !== confirmPassword) return "Passwords do not match.";

    return null;
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post("http://127.0.0.1:8000/api/register/", {
        username: formData.username.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        password: formData.password,
        confirm_password: formData.confirmPassword,
        role: formData.role,
      });

      if (res.status === 201) {
        setSuccess("✅ Registration successful! Pending admin approval.");
        setFormData({
          username: "",
          email: "",
          phone: "",
          password: "",
          confirmPassword: "",
          role: "user",
        });

        setTimeout(() => navigate("/login"), 3000);
      }
    } catch (err) {
      console.error("Registration error:", err);
      if (err.response?.data?.error) {
        setError(`❌ ${err.response.data.error}`);
      } else {
        setError("❌ Something went wrong during registration.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="d-flex justify-content-center align-items-center vh-100"
      style={{
        backgroundImage:
          "linear-gradient(rgba(180,255,180,0.25), rgba(200,255,200,0.25)), url('https://images.unsplash.com/photo-1523978591478-c753949ff840?auto=format&fit=crop&w=1920&q=80')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      <div
        className="card border-0 shadow-lg p-4 text-center animate-card"
        style={{
          width: "400px",
          borderRadius: "20px",
          backgroundColor: "rgba(255, 255, 255, 0.75)",
          backdropFilter: "blur(12px)",
          transition: "all 0.6s ease",
        }}
      >
        <h3 className="fw-bold text-success mb-3">🌿 Create Your Account</h3>

        <form onSubmit={handleRegister}>
          <div className="mb-3 text-start">
            <label className="form-label fw-semibold">Username</label>
            <input
              type="text"
              name="username"
              className="form-control form-control-lg rounded-pill shadow-sm"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3 text-start">
            <label className="form-label fw-semibold">Email</label>
            <input
              type="email"
              name="email"
              className="form-control form-control-lg rounded-pill shadow-sm"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3 text-start">
            <label className="form-label fw-semibold">Phone</label>
            <input
              type="text"
              name="phone"
              className="form-control form-control-lg rounded-pill shadow-sm"
              value={formData.phone}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3 text-start">
            <label className="form-label fw-semibold">Password</label>
            <input
              type="password"
              name="password"
              className="form-control form-control-lg rounded-pill shadow-sm"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3 text-start">
            <label className="form-label fw-semibold">Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              className="form-control form-control-lg rounded-pill shadow-sm"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-4 text-start">
            <label className="form-label fw-semibold">Role</label>
            <select
              name="role"
              className="form-select form-select-lg rounded-pill shadow-sm"
              value={formData.role}
              onChange={handleChange}
            >
              <option value="user">User</option>
              <option value="picker">Picker</option>
            </select>
          </div>

          {error && <div className="alert alert-danger py-2">{error}</div>}
          {success && <div className="alert alert-success py-2">{success}</div>}

          <button
            type="submit"
            className={`btn w-100 text-white fw-bold py-2 rounded-pill register-btn ${
              loading ? "btn-secondary" : ""
            }`}
            disabled={loading}
          >
            {loading ? "Registering..." : "Register"}
          </button>
        </form>

        <p className="text-center mt-3 mb-0 small">
          Already have an account?{" "}
          <Link to="/login" className="text-success fw-semibold link-animate">
            Login here
          </Link>
        </p>
      </div>

      <style>{`
        .register-btn {
          background: linear-gradient(90deg, #66bb6a, #a5d6a7);
          border: none;
          transition: all 0.4s ease;
          box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
        }
        .register-btn:hover {
          background: linear-gradient(90deg, #57a05b, #93d18b);
          box-shadow: 0 0 18px rgba(72,239,128,0.6);
          transform: translateY(-2px) scale(1.02);
        }

        .link-animate {
          transition: color 0.3s ease, text-shadow 0.3s ease;
        }
        .link-animate:hover {
          color: #2e7d32;
          text-shadow: 0 0 6px rgba(76,175,80,0.5);
        }

        .animate-card {
          animation: fadeSlide 0.8s ease-out;
        }
        @keyframes fadeSlide {
          from { transform: translateY(-15px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
