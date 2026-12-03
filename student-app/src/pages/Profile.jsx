
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Save,
  UserRound,
  GraduationCap,
  BriefcaseBusiness,
  Upload,
  FileText,
  ExternalLink
} from "lucide-react";

const API = "http://localhost:5000/api/profile";

function Profile() {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    phoneNumber: "",
    address: "",
    technicalSkills: "",
    projects: "",
    certifications: "",
    linkedInUrl: "",
    githubUrl: ""
  });

  const token = localStorage.getItem("studentToken");

  const config = {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axios.get(API, config);
        const data = response.data.student;

        setStudent(data);

        setFormData({
          phoneNumber: data.phoneNumber || "",
          address: data.address || "",
          technicalSkills: (data.technicalSkills || []).join(", "),
          projects: (data.projects || []).join("\n"),
          certifications: (data.certifications || []).join("\n"),
          linkedInUrl: data.linkedInUrl || "",
          githubUrl: data.githubUrl || ""
        });
      } catch (err) {
        setError("Unable to load profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const payload = {
        phoneNumber: formData.phoneNumber,
        address: formData.address,
        technicalSkills: formData.technicalSkills
          .split(",").map(item => item.trim()).filter(Boolean),
        projects: formData.projects
          .split("\n").map(item => item.trim()).filter(Boolean),
        certifications: formData.certifications
          .split("\n").map(item => item.trim()).filter(Boolean),
        linkedInUrl: formData.linkedInUrl,
        githubUrl: formData.githubUrl
      };

      const response = await axios.put(API, payload, config);

      setStudent(response.data.student);
      setMessage("Profile updated successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async () => {
    if (!selectedFile) {
      setError("Please select a PDF resume first.");
      return;
    }

    if (selectedFile.type !== "application/pdf") {
      setError("Only PDF files are allowed.");
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("Resume must be smaller than 5 MB.");
      return;
    }

    setUploading(true);
    setMessage("");
    setError("");

    try {
      const data = new FormData();
      data.append("resume", selectedFile);

      const response = await axios.post(
        `${API}/upload-resume`,
        data,
        config
      );

      setStudent(response.data.student);
      setSelectedFile(null);
      setMessage("Resume uploaded successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message || "Resume upload failed."
      );
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <p>Loading profile...</p>;
  if (!student) return <p>{error || "Profile not available."}</p>;

  const Field = ({ label, value }) => (
    <div className="profile-field">
      <label>{label}</label>
      <p>{value || "Not provided"}</p>
    </div>
  );

  return (
    <div className="profile-page">
      <div className="profile-heading">
        <div>
          <h2>My Profile</h2>
          <p>View and update your personal and professional details.</p>
        </div>
      </div>

      <form onSubmit={handleUpdate}>
        <section className="profile-section">
          <h3><UserRound size={20} /> Personal Information</h3>

          <div className="profile-grid">
            <Field label="Full Name" value={student.fullName} />
            <Field label="Register Number" value={student.registerNumber} />
            <Field label="College Email" value={student.collegeEmail} />

            <div className="profile-field">
              <label>Phone Number</label>
              <input name="phoneNumber" value={formData.phoneNumber}
                onChange={handleChange} placeholder="Enter phone number" />
            </div>

            <div className="profile-field full-width">
              <label>Address</label>
              <textarea name="address" value={formData.address}
                onChange={handleChange} placeholder="Enter your address" rows="3" />
            </div>
          </div>
        </section>

        <section className="profile-section">
          <h3><GraduationCap size={20} /> Academic Information</h3>

          <div className="profile-grid">
            <Field label="Department" value={student.department} />
            <Field label="Year of Study" value={student.yearOfStudy} />
            <Field label="CGPA" value={student.cgpa} />
            <Field label="10th Percentage" value={`${student.tenthPercentage || 0}%`} />
            <Field label="12th Percentage" value={`${student.twelfthPercentage || 0}%`} />
            <Field label="Arrears" value={student.arrears} />
          </div>

          <p className="profile-note">
            Academic information is managed by the college administrator.
          </p>
        </section>

        <section className="profile-section">
          <h3><BriefcaseBusiness size={20} /> Professional Information</h3>

          <div className="profile-grid">
            <div className="profile-field full-width">
              <label>Technical Skills</label>
              <input name="technicalSkills" value={formData.technicalSkills}
                onChange={handleChange} placeholder="React, Node.js, MongoDB" />
              <small>Separate skills using commas.</small>
            </div>

            <div className="profile-field full-width">
              <label>Projects</label>
              <textarea name="projects" value={formData.projects}
                onChange={handleChange} placeholder="Enter each project on a new line" rows="4" />
            </div>

            <div className="profile-field full-width">
              <label>Certifications</label>
              <textarea name="certifications" value={formData.certifications}
                onChange={handleChange} placeholder="Enter each certification on a new line" rows="4" />
            </div>

            <div className="profile-field">
              <label>LinkedIn URL</label>
              <input name="linkedInUrl" value={formData.linkedInUrl}
                onChange={handleChange} placeholder="https://linkedin.com/in/..." />
            </div>

            <div className="profile-field">
              <label>GitHub URL</label>
              <input name="githubUrl" value={formData.githubUrl}
                onChange={handleChange} placeholder="https://github.com/..." />
            </div>
          </div>
        </section>

        <section className="profile-section">
          <h3><FileText size={20} /> Resume</h3>

          <div className="profile-field full-width">
            <label>Upload Your Resume (PDF only, maximum 5 MB)</label>

            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={(e) => {
                setSelectedFile(e.target.files[0] || null);
                setMessage("");
                setError("");
              }}
            />

            {selectedFile && (
              <p className="profile-note">
                Selected: {selectedFile.name}
              </p>
            )}

            <button
              type="button"
              className="profile-save-button"
              onClick={handleResumeUpload}
              disabled={uploading || !selectedFile}
            >
              <Upload size={18} />
              {uploading ? "Uploading..." : "Upload Resume"}
            </button>

            {student.resume && (
              <p className="profile-note">
                <FileText size={16} /> Resume uploaded.{" "}
                <a
                  href={`http://localhost:5000${student.resume}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  View Resume <ExternalLink size={14} />
                </a>
              </p>
            )}
          </div>
        </section>

        {message && <p className="profile-success">{message}</p>}
        {error && <p className="profile-error">{error}</p>}

        <button type="submit" className="profile-save-button" disabled={saving}>
          <Save size={18} />
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}

export default Profile;
