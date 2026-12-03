
import { useState } from "react";
import axios from "axios";
import {
  GraduationCap,
  Mail,
  Lock,
  Eye,
  EyeOff
} from "lucide-react";

const API = "http://localhost:5000/api/students";

function Login({ onLogin, onRegisterClick }) {
  const [collegeEmail, setCollegeEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await axios.post(`${API}/login`, {
        collegeEmail,
        password
      });

      onLogin(response.data.token);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Login failed. Check your details."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <GraduationCap size={32} />
        </div>

        <h1>Welcome Back</h1>
        <p className="login-subtitle">
          Sign in to your student account
        </p>

        <form onSubmit={handleLogin}>
          <label>College Email</label>

          <div className="input-group">
            <Mail size={19} />
            <input
              type="email"
              placeholder="Enter your college email"
              value={collegeEmail}
              onChange={(e) => setCollegeEmail(e.target.value)}
              required
            />
          </div>

          <label>Password</label>

          <div className="input-group">
            <Lock size={19} />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          {error && <p className="login-error">{error}</p>}

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <p className="register-text">
          Don't have an account?{" "}
          <button
            type="button"
            className="register-link"
            onClick={onRegisterClick}
          >
            Register here
          </button>
        </p>
      </div>
    </div>
  );
}

export default Login;
