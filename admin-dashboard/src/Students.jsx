
import { useEffect, useState } from "react";
import axios from "axios";

function Students({ token }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStudents = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/admin/students",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setStudents(response.data.students || []);
      setError("");
    } catch (err) {
      setError("Unable to load students.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [token]);

  const updateApproval = async (id, status) => {
    try {
      const response = await axios.put(
        `http://localhost:5000/api/admin/students/${id}/approval`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert(response.data.message);
      fetchStudents();

    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to update student."
      );
    }
  };

  if (loading) {
    return <p>Loading students...</p>;
  }

  if (error) {
    return <p className="error">{error}</p>;
  }

  return (
    <div className="students-section">
      <h2>Registered Students</h2>
      <p>Manage student registrations and account status.</p>

      <div className="students-table-container">
        <table className="students-table">
          <thead>
            <tr>
              <th>Student Name</th>
              <th>Register Number</th>
              <th>Department</th>
              <th>Email Address</th>
              <th>Account Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {students.map((student) => (
              <tr key={student._id}>
                <td>{student.fullName}</td>
                <td>{student.registerNumber}</td>
                <td>{student.department}</td>
                <td>{student.email || student.collegeEmail}</td>

                <td>
                  <span
                    className={`status-badge ${student.accountStatus?.toLowerCase()}`}
                  >
                    {student.accountStatus || "Unknown"}
                  </span>
                </td>

                <td>
                  {student.accountStatus === "Pending" ? (
                    <div className="student-actions">
                      <button
                        className="approve-button"
                        onClick={() =>
                          updateApproval(student._id, "Approved")
                        }
                      >
                        Approve
                      </button>

                      <button
                        className="reject-button"
                        onClick={() =>
                          updateApproval(student._id, "Rejected")
                        }
                      >
                        Reject
                      </button>
                    </div>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}

            {students.length === 0 && (
              <tr>
                <td colSpan="6">
                  No students registered yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Students;
