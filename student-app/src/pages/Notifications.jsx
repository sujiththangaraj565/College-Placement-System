
import { useEffect, useState } from "react";
import axios from "axios";
import { Bell, CheckCheck } from "lucide-react";

const API = "http://localhost:5000/api";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem("studentToken");

      const response = await axios.get(
        `${API}/notifications/my-notifications`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setNotifications(response.data.notifications || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load notifications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      const token = localStorage.getItem("studentToken");

      await axios.put(
        `${API}/notifications/${id}/read`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === id ? { ...item, isRead: true } : item
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to mark notification as read."
      );
    }
  };

  if (loading) {
    return <p>Loading notifications...</p>;
  }

  return (
    <div className="notifications-page">
      <h1>
        <Bell size={25} />
        Notifications
      </h1>

      <p className="notifications-subtitle">
        Stay updated with your placement activities.
      </p>

      {error && <p className="register-error">{error}</p>}

      {notifications.length === 0 ? (
        <p className="empty-notifications">
          You're all caught up! No notifications yet.
        </p>
      ) : (
        <div className="notifications-list">
          {notifications.map((notification) => (
            <div
              className={`notification-card ${
                notification.isRead ? "read" : "unread"
              }`}
              key={notification._id}
            >
              <div className="notification-icon">
                <Bell size={19} />
              </div>

              <div className="notification-content">
                <p>{notification.message}</p>

                <span>
                  {notification.createdAt
                    ? new Date(notification.createdAt).toLocaleString("en-IN")
                    : ""}
                </span>
              </div>

              {!notification.isRead && (
                <button
                  className="mark-read-button"
                  onClick={() => handleMarkAsRead(notification._id)}
                  title="Mark as read"
                >
                  <CheckCheck size={18} />
                  Mark Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Notifications;
