
import { useEffect, useState } from "react";
import axios from "axios";
import { MapPin, BriefcaseBusiness, CalendarDays, IndianRupee } from "lucide-react";

const API = "http://localhost:5000/api";

function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applyingId, setApplyingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchJobs = async () => {
    try {
      const token = localStorage.getItem("studentToken");

      const response = await axios.get(`${API}/jobs`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setJobs(
        Array.isArray(response.data)
          ? response.data
          : response.data.jobs || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load jobs."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleApply = async (jobId) => {
    setApplyingId(jobId);
    setMessage("");
    setError("");

    try {
      const token = localStorage.getItem("studentToken");

      const response = await axios.post(
        `${API}/applications/apply`,
        { jobId },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setMessage(response.data.message || "Application submitted successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to apply for this job."
      );
    } finally {
      setApplyingId(null);
    }
  };

  if (loading) {
    return <p>Loading available jobs...</p>;
  }

  return (
    <div className="jobs-page">
      <h1>Available Job Opportunities</h1>
      <p className="jobs-subtitle">
        Explore opportunities and apply for suitable positions.
      </p>

      {message && <p className="register-success">{message}</p>}
      {error && <p className="register-error">{error}</p>}

      {jobs.length === 0 ? (
        <p>No active jobs available currently.</p>
      ) : (
        <div className="jobs-grid">
          {jobs.map((job) => (
            <div className="job-card" key={job._id}>
              <h2>{job.companyName}</h2>
              <h3>{job.jobRole}</h3>

              <p className="job-detail">
                <MapPin size={16} />
                {job.location || "Location not specified"}
              </p>

              <p className="job-detail">
                <BriefcaseBusiness size={16} />
                {job.jobType || "Full-time"}
              </p>

              <p className="job-detail">
                <IndianRupee size={16} />
                {job.salary ? `${job.salary} LPA` : "Salary not specified"}
              </p>

              <p className="job-detail">
                <CalendarDays size={16} />
                Deadline:{" "}
                {job.applicationDeadline
                  ? new Date(job.applicationDeadline).toLocaleDateString("en-IN")
                  : "Not specified"}
              </p>

              {job.minimumCGPA !== undefined && (
                <p>Minimum CGPA: {job.minimumCGPA}</p>
              )}

              {job.maximumArrears !== undefined && (
                <p>Maximum Arrears: {job.maximumArrears}</p>
              )}

              <button
                className="login-button"
                onClick={() => handleApply(job._id)}
                disabled={applyingId === job._id}
              >
                {applyingId === job._id ? "Applying..." : "Apply Now"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Jobs;
