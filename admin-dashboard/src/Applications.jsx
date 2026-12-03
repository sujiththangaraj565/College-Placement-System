
import { useEffect, useState } from "react";
import axios from "axios";

function Applications({ token }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const fetchApplications = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/applications/admin/all",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setApplications(response.data.applications || []);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Unable to load applications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [token]);

  const updateStatus = async (id, status) => {
    try {
      const response = await axios.put(
        `http://localhost:5000/api/applications/${id}/status`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert(response.data.message);
      fetchApplications();
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to update application status."
      );
    }
  };

  const statuses = [
    "Under Review",
    "Shortlisted",
    "Interview Scheduled",
    "Selected",
    "Rejected"
  ];

  const filteredApplications = applications.filter((application) => {
    const studentName = application.student?.fullName || "";
    const registerNumber = application.student?.registerNumber || "";

    const matchesSearch =
      studentName.toLowerCase().includes(search.toLowerCase()) ||
      registerNumber.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" ||
      application.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  if (loading) return <p>Loading applications...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <div className="students-section">
      <h2>Student Applications</h2>
      <p>View and manage student job applications.</p>

      <div className="application-toolbar">
        <input
          type="text"
          placeholder="Search student name or register number..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="application-search"
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="application-filter"
        >
          <option value="All">All Statuses</option>
          <option value="Applied">Applied</option>
          <option value="Under Review">Under Review</option>
          <option value="Shortlisted">Shortlisted</option>
          <option value="Interview Scheduled">Interview Scheduled</option>
          <option value="Selected">Selected</option>
          <option value="Rejected">Rejected</option>
          <option value="Withdrawn">Withdrawn</option>
        </select>
      </div>

      <p className="application-count">
        Showing {filteredApplications.length} of {applications.length} applications
      </p>

      <div className="students-table-container">
        <table className="students-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Register Number</th>
              <th>Company</th>
              <th>Job Role</th>
              <th>Applied Date</th>
              <th>Status</th>
              <th>Update Status</th>
            </tr>
          </thead>

          <tbody>
            {filteredApplications.map((application) => (
              <tr key={application._id}>
                <td>{application.student?.fullName || "N/A"}</td>

                <td>{application.student?.registerNumber || "N/A"}</td>

                <td>{application.job?.companyName || "N/A"}</td>

                <td>{application.job?.jobRole || "N/A"}</td>

                <td>
                  {application.appliedAt || application.createdAt
                    ? new Date(
                        application.appliedAt || application.createdAt
                      ).toLocaleDateString("en-IN")
                    : "N/A"}
                </td>

                <td>
                  <span
                    className={`status-badge application-status ${
                      application.status?.toLowerCase().replaceAll(" ", "-")
                    }`}
                  >
                    {application.status}
                  </span>
                </td>

                <td>
                  {application.status === "Withdrawn" ? (
                    <span>Not editable</span>
                  ) : (
                    <select
                      className="application-status-select"
                      value={application.status}
                      onChange={(e) =>
                        updateStatus(application._id, e.target.value)
                      }
                    >
                      <option value={application.status} disabled>
                        {application.status}
                      </option>

                      {statuses
                        .filter((status) => status !== application.status)
                        .map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                    </select>
                  )}
                </td>
              </tr>
            ))}

            {filteredApplications.length === 0 && (
              <tr>
                <td colSpan="7" className="empty-applications">
                  No matching applications found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Applications;
