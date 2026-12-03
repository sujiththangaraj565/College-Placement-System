
import { useEffect, useState } from "react";
import axios from "axios";
import { FileText, CalendarDays, Building2 } from "lucide-react";

const API = "http://localhost:5000/api";

function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [withdrawingId, setWithdrawingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchApplications = async () => {
    try {
      const token = localStorage.getItem("studentToken");

      const response = await axios.get(
        `${API}/applications/my-applications`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setApplications(response.data.applications || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load applications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleWithdraw = async (applicationId) => {
    const confirmed = window.confirm(
      "Are you sure you want to withdraw this application?"
    );

    if (!confirmed) return;

    setWithdrawingId(applicationId);
    setMessage("");
    setError("");

    try {
      const token = localStorage.getItem("studentToken");

      const response = await axios.put(
        `${API}/applications/${applicationId}/withdraw`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setMessage(
        response.data.message || "Application withdrawn successfully."
      );

      await fetchApplications();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to withdraw application."
      );
    } finally {
      setWithdrawingId(null);
    }
  };

  if (loading) {
    return <p>Loading your applications...</p>;
  }

  return (
    <div className="applications-page">
      <h1>My Applications</h1>
      <p className="applications-subtitle">
        Track your job application progress.
      </p>

      {message && <p className="register-success">{message}</p>}
      {error && <p className="register-error">{error}</p>}

      {applications.length === 0 ? (
        <p>You haven't applied for any jobs yet.</p>
      ) : (
        <div className="applications-grid">
          {applications.map((application) => {
            const job = application.job || {};

            const canWithdraw = ![
              "Selected",
              "Rejected",
              "Withdrawn"
            ].includes(application.status);

            return (
              <div className="application-card" key={application._id}>
                <h2>
                  <Building2 size={19} />
                  {job.companyName || "Company"}
                </h2>

                <h3>{job.jobRole || "Job Position"}</h3>

                <p className="application-date">
                  <CalendarDays size={16} />
                  Applied on:{" "}
                  {application.appliedAt
                    ? new Date(application.appliedAt).toLocaleDateString("en-IN")
                    : "Date unavailable"}
                </p>

                <div className="application-status">
                  <FileText size={17} />
                  Status: <strong>{application.status}</strong>
                </div>

                {canWithdraw && (
                  <button
                    className="withdraw-button"
                    onClick={() => handleWithdraw(application._id)}
                    disabled={withdrawingId === application._id}
                  >
                    {withdrawingId === application._id
                      ? "Withdrawing..."
                      : "Withdraw Application"}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Applications;
