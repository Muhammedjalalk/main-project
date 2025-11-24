import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setTimeout(() => setVisible(true), 150);
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await axios.post("http://127.0.0.1:8000/api/login/", {
        username,
        password,
      });

      const { access, refresh, role, username: user } = res.data;
      localStorage.setItem("access", access);
      localStorage.setItem("refresh", refresh);
      localStorage.setItem("username", user);
      localStorage.setItem("role", role);
      axios.defaults.headers.common["Authorization"] = `Bearer ${access}`;

      if (role === "admin") navigate("/admin/dashboard");
      else if (role === "picker") navigate("/picker/dashboard");
      else if (role === "user") navigate("/user/dashboard");
      else navigate("/");
    } catch (err) {
      console.error("Login error:", err);
      if (err.response?.status === 401)
        setError("Invalid username or password.");
      else if (err.response?.status === 403)
        setError("Your account is pending admin approval.");
      else setError("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="d-flex justify-content-center align-items-center vh-100"
      style={{
        backgroundImage:
          "linear-gradient(rgba(180,255,180,0.2), rgba(200,255,200,0.2)), url('https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=1920&q=80')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      <div
        className={`card border-0 shadow-lg p-4 text-center ${
          visible ? "fade-in" : "opacity-0"
        }`}
        style={{
          width: "380px",
          borderRadius: "20px",
          background: "rgba(255, 255, 255, 0.75)",
          backdropFilter: "blur(12px)",
          transition: "all 0.8s ease",
        }}
      >
        <h3 className="fw-bold text-success mb-4 login-title">
          🌱 Smart Waste Login
        </h3>

        <form onSubmit={handleLogin}>
          <div className="mb-3 text-start">
            <label className="form-label fw-semibold">Username</label>
            <input
              type="text"
              className="form-control form-control-lg rounded-pill shadow-sm"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="mb-3 text-start">
            <label className="form-label fw-semibold">Password</label>
            <input
              type="password"
              className="form-control form-control-lg rounded-pill shadow-sm"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <div className="alert alert-danger py-2">{error}</div>}

          <button
            type="submit"
            className={`btn w-100 fw-bold py-2 rounded-pill login-btn ${
              loading ? "btn-secondary" : ""
            }`}
            disabled={loading}
          >
            {loading ? (
              <>
                <span
                  className="spinner-border spinner-border-sm me-2"
                  role="status"
                ></span>
                Logging in...
              </>
            ) : (
              "Login"
            )}
          </button>
        </form>

        <div className="text-center mt-3">
          <Link to="/forgot-password" className="text-success small link-animate">
            Forgot Password?
          </Link>
        </div>

        <p className="text-center mt-2 mb-0 small">
          Don’t have an account?{" "}
          <Link to="/register" className="text-success fw-semibold link-animate">
            Register here
          </Link>
        </p>
      </div>

      <style>{`
        .fade-in {
          opacity: 1 !important;
          transform: translateY(0);
        }
        .opacity-0 {
          opacity: 0;
          transform: translateY(25px);
        }

        .login-btn {
          background: linear-gradient(90deg, #66bb6a, #a5d6a7);
          color: white;
          border: none;
          transition: all 0.4s ease;
          box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
        }
        .login-btn:hover {
          background: linear-gradient(90deg, #57a05b, #93d18b);
          box-shadow: 0 0 15px rgba(72,239,128,0.6);
          transform: translateY(-2px) scale(1.02);
        }

        .link-animate {
          transition: color 0.3s ease, text-shadow 0.3s ease;
        }
        .link-animate:hover {
          color: #2e7d32;
          text-shadow: 0 0 6px rgba(76,175,80,0.5);
        }

        .login-title {
          letter-spacing: 0.5px;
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
