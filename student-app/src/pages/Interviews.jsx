
import { useEffect, useState } from "react";
import axios from "axios";
import {
  CalendarDays,
  Building2,
  Clock,
  MapPin,
  Video
} from "lucide-react";

function Interviews() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchInterviews = async () => {
      try {
        const token = localStorage.getItem("studentToken");

        const response = await axios.get(
          "http://localhost:5000/api/interviews/my-interviews",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        setInterviews(
          Array.isArray(response.data)
            ? response.data
            : response.data.interviews || []
        );
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load interview schedules."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchInterviews();
  }, []);

  if (loading) return <p>Loading interview schedules...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div className="student-interviews-page">
      <div className="interviews-page-heading">
        <div>
          <h2>My Interviews</h2>
          <p>View your upcoming and previous interviews.</p>
        </div>

        <span>{interviews.length} Interviews</span>
      </div>

      {interviews.length === 0 ? (
        <div className="student-empty-page">
          <CalendarDays size={35} />
          <h3>No interviews scheduled</h3>
          <p>Your interview schedules will appear here.</p>
        </div>
      ) : (
        <div className="student-interviews-list">
          {interviews.map((interview) => {
            const job = interview.job || {};

            return (
              <div className="student-interview-card" key={interview._id}>
                <div className="student-interview-header">
                  <div className="interview-company-icon">
                    <Building2 size={22} />
                  </div>

                  <div className="interview-company-info">
                    <h3>{job.companyName || "Company"}</h3>
                    <p>{job.jobRole || "Job Role"}</p>
                  </div>

                  <span className={`interview-status ${(
                    interview.status || "Scheduled"
                  ).toLowerCase()}`}>
                    {interview.status || "Scheduled"}
                  </span>
                </div>

                <div className="student-interview-details">
                  <p>
                    <CalendarDays size={16} />
                    {interview.interviewDate
                      ? new Date(interview.interviewDate).toLocaleDateString("en-IN")
                      : "Date unavailable"}
                  </p>

                  <p>
                    <Clock size={16} />
                    {interview.interviewTime || "Time unavailable"}
                  </p>

                  <p>
                    {interview.mode === "Online" ? (
                      <Video size={16} />
                    ) : (
                      <MapPin size={16} />
                    )}
                    {interview.mode || "Mode unavailable"}
                  </p>

                  <p>
                    <strong>Round:</strong> {interview.round || "Not specified"}
                  </p>
                </div>

                {interview.mode === "Online" && interview.meetingLink && (
                  <a
                    className="interview-meeting-link"
                    href={interview.meetingLink}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Join Interview
                  </a>
                )}

                {interview.mode === "Offline" && interview.venue && (
                  <p className="interview-venue">
                    <MapPin size={15} />
                    Venue: {interview.venue}
                  </p>
                )}

                {interview.instructions && (
                  <p className="interview-instructions">
                    <strong>Instructions:</strong> {interview.instructions}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Interviews;
