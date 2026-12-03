
import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:5000/api/interviews";

function Interviews({ token }) {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchInterviews = async () => {
    try {
      const response = await axios.get(`${API}/admin/all`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setInterviews(response.data.interviews || []);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Unable to load interviews.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterviews();
  }, [token]);

  const updateStatus = async (id, status) => {
    try {
      await axios.put(
        `${API}/${id}/status`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setInterviews((previous) =>
        previous.map((interview) =>
          interview._id === id
            ? { ...interview, status }
            : interview
        )
      );
    } catch (err) {
      console.error(err);
      alert("Unable to update interview status.");
    }
  };

  if (loading) return <p>Loading interviews...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <div className="students-section">
      <div className="interviews-heading">
        <div>
          <h2>Interview Management</h2>
          <p>View scheduled interviews and update their status.</p>
        </div>
      </div>

      <div className="interviews-count">
        Total Interviews: {interviews.length}
      </div>

      <div className="students-table-container">
        <table className="students-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Company</th>
              <th>Job Role</th>
              <th>Date</th>
              <th>Time</th>
              <th>Mode</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {interviews.map((interview) => (
              <tr key={interview._id}>
                <td>
                  {interview.student?.fullName || "N/A"}
                  <br />
                  <small>
                    {interview.student?.registerNumber || ""}
                  </small>
                </td>

                <td>{interview.job?.companyName || "N/A"}</td>

                <td>{interview.job?.jobRole || "N/A"}</td>

                <td>
                  {interview.interviewDate
                    ? new Date(interview.interviewDate).toLocaleDateString("en-IN")
                    : "N/A"}
                </td>

                <td>{interview.interviewTime || "N/A"}</td>

                <td>{interview.mode || "N/A"}</td>

                <td>
                  <select
                    className="interview-status-select"
                    value={interview.status}
                    onChange={(e) =>
                      updateStatus(interview._id, e.target.value)
                    }
                  >
                    <option value="Scheduled">Scheduled</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </td>
              </tr>
            ))}

            {interviews.length === 0 && (
              <tr>
                <td colSpan="7">No interviews scheduled yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Interviews;
