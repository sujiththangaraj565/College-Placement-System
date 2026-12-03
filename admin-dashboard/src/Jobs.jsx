
import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:5000/api/jobs";

const initialForm = {
  companyName: "",
  companyLogo: "",
  jobRole: "",
  jobDescription: "",
  salary: "",
  location: "",
  jobType: "Full-time",
  eligibleDepartments: [],
  minimumCGPA: "0",
  maximumArrears: "0",
  applicationDeadline: "",
  isActive: true
};

const departments = [
  "Computer Science",
  "Information Technology",
  "Artificial Intelligence and Data Science",
  "Electronics and Communication",
  "Electrical and Electronics",
  "Mechanical",
  "Civil",
  "Commerce",
  "Management"
];

function Jobs({ token }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const fetchJobs = async () => {
    try {
      const response = await axios.get(`${API}/admin/all`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setJobs(response.data.jobs || []);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Unable to load job postings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [token]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleDepartmentChange = (department) => {
    setForm((previous) => {
      const selected = previous.eligibleDepartments;

      return {
        ...previous,
        eligibleDepartments: selected.includes(department)
          ? selected.filter((item) => item !== department)
          : [...selected, department]
      };
    });
  };

  const openCreateForm = () => {
    setEditingId(null);
    setForm({ ...initialForm });
    setMessage("");
    setShowForm(true);
  };

  const openEditForm = (job) => {
    setEditingId(job._id);

    setForm({
      companyName: job.companyName || "",
      companyLogo: job.companyLogo || "",
      jobRole: job.jobRole || "",
      jobDescription: job.jobDescription || "",
      salary: job.salary ?? "",
      location: job.location || "",
      jobType: job.jobType || "Full-time",
      eligibleDepartments: job.eligibleDepartments || [],
      minimumCGPA: job.minimumCGPA ?? "0",
      maximumArrears: job.maximumArrears ?? "0",
      applicationDeadline: job.applicationDeadline
        ? new Date(job.applicationDeadline).toISOString().split("T")[0]
        : "",
      isActive: job.isActive
    });

    setMessage("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.eligibleDepartments.length === 0) {
      setMessage("Please select at least one eligible department.");
      return;
    }

    setSaving(true);
    setMessage("");

    const jobData = {
      ...form,
      salary: Number(form.salary) || 0,
      minimumCGPA: Number(form.minimumCGPA),
      maximumArrears: Number(form.maximumArrears)
    };

    try {
      if (editingId) {
        await axios.put(`${API}/${editingId}`, jobData, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        setMessage("Job updated successfully.");
      } else {
        await axios.post(API, jobData, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        setMessage("Job posted successfully.");
      }

      setForm({ ...initialForm });
      setEditingId(null);
      setShowForm(false);
      await fetchJobs();
    } catch (err) {
      console.error(err);
      setMessage(
        err.response?.data?.message || "Unable to save job details."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this job posting?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(`${API}/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setJobs((previous) =>
        previous.filter((job) => job._id !== id)
      );

      setMessage("Job deleted successfully.");
    } catch (err) {
      console.error(err);
      setMessage("Unable to delete this job.");
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm({ ...initialForm });
    setMessage("");
  };

  if (loading) {
    return <p>Loading job postings...</p>;
  }

  if (error) {
    return <p className="error">{error}</p>;
  }

  return (
    <div className="students-section">
      <div className="jobs-heading">
        <div>
          <h2>Job Opportunities</h2>
          <p>Manage company job postings and eligibility criteria.</p>
        </div>

        <button className="jobs-add-button" onClick={openCreateForm}>
          + Post New Job
        </button>
      </div>

      {message && (
        <p className="jobs-message">{message}</p>
      )}

      {showForm && (
        <div className="jobs-form-container">
          <div className="jobs-form-heading">
            <h3>{editingId ? "Edit Job Posting" : "Post New Job"}</h3>
            <button type="button" onClick={closeForm}>
              Cancel
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="jobs-form-grid">
              <label>
                Company Name *
                <input
                  name="companyName"
                  value={form.companyName}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Company Logo URL
                <input
                  name="companyLogo"
                  value={form.companyLogo}
                  onChange={handleChange}
                  placeholder="https://example.com/logo.png"
                />
              </label>

              <label>
                Job Role *
                <input
                  name="jobRole"
                  value={form.jobRole}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Location *
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Salary (LPA)
                <input
                  type="number"
                  name="salary"
                  value={form.salary}
                  onChange={handleChange}
                  min="0"
                  step="0.1"
                />
              </label>

              <label>
                Job Type *
                <select
                  name="jobType"
                  value={form.jobType}
                  onChange={handleChange}
                >
                  <option value="Full-time">Full-time</option>
                  <option value="Internship">Internship</option>
                  <option value="Part-time">Part-time</option>
                </select>
              </label>

              <label>
                Minimum CGPA *
                <input
                  type="number"
                  name="minimumCGPA"
                  value={form.minimumCGPA}
                  onChange={handleChange}
                  min="0"
                  max="10"
                  step="0.1"
                  required
                />
              </label>

              <label>
                Maximum Arrears *
                <input
                  type="number"
                  name="maximumArrears"
                  value={form.maximumArrears}
                  onChange={handleChange}
                  min="0"
                  required
                />
              </label>

              <label>
                Application Deadline *
                <input
                  type="date"
                  name="applicationDeadline"
                  value={form.applicationDeadline}
                  onChange={handleChange}
                  min={new Date().toLocaleDateString("en-CA")}
                  required
                />
              </label>
            </div>

            <label className="jobs-description-label">
              Job Description *
              <textarea
                name="jobDescription"
                value={form.jobDescription}
                onChange={handleChange}
                rows="4"
                required
              />
            </label>

            <div className="jobs-departments">
              <h4>Eligible Departments *</h4>

              <div className="jobs-department-grid">
                {departments.map((department) => (
                  <label key={department}>
                    <input
                      type="checkbox"
                      checked={form.eligibleDepartments.includes(department)}
                      onChange={() => handleDepartmentChange(department)}
                    />
                    {department}
                  </label>
                ))}
              </div>
            </div>

            <label className="jobs-active-toggle">
              <input
                type="checkbox"
                name="isActive"
                checked={form.isActive}
                onChange={handleChange}
              />
              Keep this job active
            </label>

            <button
              type="submit"
              className="jobs-save-button"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Job"
                  : "Publish Job"}
            </button>
          </form>
        </div>
      )}

      <div className="jobs-count">
        Total Job Postings: {jobs.length}
      </div>

      <div className="students-table-container">
        <table className="students-table">
          <thead>
            <tr>
              <th>Company</th>
              <th>Job Role</th>
              <th>Location</th>
              <th>Salary (LPA)</th>
              <th>Job Type</th>
              <th>Deadline</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {jobs.map((job) => (
              <tr key={job._id}>
                <td>{job.companyName}</td>
                <td>{job.jobRole}</td>
                <td>{job.location}</td>
                <td>{job.salary ? job.salary : "Not specified"}</td>
                <td>{job.jobType}</td>
                <td>
                  {job.applicationDeadline
                    ? new Date(job.applicationDeadline).toLocaleDateString("en-IN")
                    : "N/A"}
                </td>
                <td>
                  <span
                    className={`status-badge ${
                      job.isActive ? "approved" : "rejected"
                    }`}
                  >
                    {job.isActive ? "Active" : "Closed"}
                  </span>
                </td>
                <td>
                  <div className="jobs-actions">
                    <button
                      className="jobs-edit-button"
                      onClick={() => openEditForm(job)}
                    >
                      Edit
                    </button>

                    <button
                      className="jobs-delete-button"
                      onClick={() => handleDelete(job._id)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {jobs.length === 0 && (
              <tr>
                <td colSpan="8">No job postings found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Jobs;
