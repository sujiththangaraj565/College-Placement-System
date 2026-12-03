
import { useState } from "react";
import axios from "axios";
import {
  GraduationCap,
  UserRound,
  Mail,
  Lock,
  Phone,
  BookOpen
} from "lucide-react";

const API = "http://localhost:5000/api/students";

function Register({ onBackToLogin }) {
  const [formData, setFormData] = useState({
    fullName: "",
    registerNumber: "",
    department: "",
    yearOfStudy: "",
    collegeEmail: "",
    password: "",
    phoneNumber: "",
    cgpa: "",
    arrears: "",
    tenthPercentage: "",
    twelfthPercentage: ""
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await axios.post(`${API}/register`, {
        ...formData,
        yearOfStudy: Number(formData.yearOfStudy),
        cgpa: Number(formData.cgpa),
        arrears: Number(formData.arrears),
        tenthPercentage: Number(formData.tenthPercentage),
        twelfthPercentage: Number(formData.twelfthPercentage)
      });

      setMessage(
        response.data.message || "Registration submitted successfully!"
      );

      setFormData({
        fullName: "",
        registerNumber: "",
        department: "",
        yearOfStudy: "",
        collegeEmail: "",
        password: "",
        phoneNumber: "",
        cgpa: "",
        arrears: "",
        tenthPercentage: "",
        twelfthPercentage: ""
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-card">
        <div className="register-logo">
          <GraduationCap size={30} />
        </div>

        <h1>Create Student Account</h1>
        <p className="register-subtitle">
          Register for your College Placement Portal
        </p>

        <form onSubmit={handleRegister}>
          <div className="register-grid">
            <div className="register-field">
              <label>Full Name</label>
              <div className="register-input">
                <UserRound size={17} />
                <input
                  name="fullName"
                  placeholder="Enter full name"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="register-field">
              <label>Register Number</label>
              <input
                name="registerNumber"
                placeholder="Enter register number"
                value={formData.registerNumber}
                onChange={handleChange}
                required
              />
            </div>

            <div className="register-field">
              <label>Department</label>
              <div className="register-input">
                <BookOpen size={17} />
                <select
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Department</option>
                  <option value="Computer Science">Computer Science</option>
                  <option value="Information Technology">Information Technology</option>
                  <option value="Computer Applications">Computer Applications</option>
                  <option value="Commerce">Commerce</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="register-field">
              <label>Year</label>
              <select
                name="yearOfStudy"
                value={formData.yearOfStudy}
                onChange={handleChange}
                required
              >
                <option value="">Select Year</option>
                <option value="1">First Year</option>
                <option value="2">Second Year</option>
                <option value="3">Third Year</option>
                <option value="4">Fourth Year</option>
              </select>
            </div>

            <div className="register-field">
              <label>College Email</label>
              <div className="register-input">
                <Mail size={17} />
                <input
                  type="email"
                  name="collegeEmail"
                  placeholder="Enter college email"
                  value={formData.collegeEmail}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="register-field">
              <label>Phone Number</label>
              <div className="register-input">
                <Phone size={17} />
                <input
                  type="tel"
                  name="phoneNumber"
                  placeholder="Enter phone number"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="register-field">
              <label>Password</label>
              <div className="register-input">
                <Lock size={17} />
                <input
                  type="password"
                  name="password"
                  placeholder="Create password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="register-field">
              <label>CGPA</label>
              <input
                type="number"
                name="cgpa"
                placeholder="Enter CGPA"
                min="0"
                max="10"
                step="0.01"
                value={formData.cgpa}
                onChange={handleChange}
                required
              />
            </div>

            <div className="register-field">
              <label>Number of Arrears</label>
              <input
                type="number"
                name="arrears"
                placeholder="Enter arrears"
                min="0"
                value={formData.arrears}
                onChange={handleChange}
                required
              />
            </div>

            <div className="register-field">
              <label>10th Percentage</label>
              <input
                type="number"
                name="tenthPercentage"
                placeholder="10th percentage"
                min="0"
                max="100"
                step="0.01"
                value={formData.tenthPercentage}
                onChange={handleChange}
                required
              />
            </div>

            <div className="register-field">
              <label>12th Percentage</label>
              <input
                type="number"
                name="twelfthPercentage"
                placeholder="12th percentage"
                min="0"
                max="100"
                step="0.01"
                value={formData.twelfthPercentage}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {error && <p className="register-error">{error}</p>}
          {message && <p className="register-success">{message}</p>}

          <button
            type="submit"
            className="register-button"
            disabled={loading}
          >
            {loading ? "Registering..." : "Create Account"}
          </button>
        </form>

        <p className="register-login-text">
          Already have an account?{" "}
          <button type="button" onClick={onBackToLogin}>
            Sign In
          </button>
        </p>
      </div>
    </div>
  );
}

export default Register;
