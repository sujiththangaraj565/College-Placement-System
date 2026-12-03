
import { useEffect, useState } from "react";
import axios from "axios";

import {
  LayoutDashboard,
  BriefcaseBusiness,
  FileText,
  CalendarDays,
  UserRound,
  LogOut,
  GraduationCap,
  Bell
} from "lucide-react";

import Profile from "./Profile";
import Jobs from "./Jobs";
import Applications from "./Applications";
import Interviews from "./Interviews";
import Notifications from "./Notifications";

function Dashboard({ onLogout }) {
  const [activePage, setActivePage] = useState("Dashboard");
  const [student, setStudent] = useState(null);
  const [statistics, setStatistics] = useState({
    jobs: 0,
    applications: 0,
    interviews: 0
  });
  const [loading, setLoading] = useState(true);

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Jobs", icon: BriefcaseBusiness },
    { name: "My Applications", icon: FileText },
    { name: "Interviews", icon: CalendarDays },
    { name: "Notifications", icon: Bell },
    { name: "My Profile", icon: UserRound }
  ];

  useEffect(() => {
    const fetchDashboardData = async () => {
      const token = localStorage.getItem("studentToken");

      const config = {
        headers: {
          Authorization: `Bearer ${token}`
        }
      };

      try {
        const results = await Promise.allSettled([
          axios.get("http://localhost:5000/api/profile", config),
          axios.get("http://localhost:5000/api/jobs", config),
          axios.get("http://localhost:5000/api/applications/my-applications", config),
          axios.get("http://localhost:5000/api/interviews/my-interviews", config)
        ]);

        if (results[0].status === "fulfilled") {
          setStudent(results[0].value.data.student);
        }

        const getList = (result, key) => {
          if (result.status !== "fulfilled") return [];

          const data = result.value.data;

          if (Array.isArray(data)) return data;
          if (Array.isArray(data[key])) return data[key];

          return [];
        };

        const jobs = getList(results[1], "jobs");
        const applications = getList(results[2], "applications");
        const interviews = getList(results[3], "interviews");

        setStatistics({
          jobs: jobs.length,
          applications: applications.length,
          interviews: interviews.filter(
            (item) => item.status === "Scheduled"
          ).length
        });
      } catch (error) {
        console.error("Dashboard loading error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="student-dashboard">
      <aside className="student-sidebar">
        <div className="student-brand">
          <GraduationCap size={28} />
          <span>Placement Portal</span>
        </div>

        <nav>
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={activePage === item.name ? "active" : ""}
                onClick={() => setActivePage(item.name)}
              >
                <Icon size={19} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <button className="student-logout" onClick={onLogout}>
          <LogOut size={19} />
          Logout
        </button>
      </aside>

      <main className="student-main">
        <header className="student-topbar">
          <h2>{activePage}</h2>
          <span>Student Portal</span>
        </header>

        {activePage === "Dashboard" ? (
          <section>
            <h1>
              {loading
                ? "Loading..."
                : `Welcome Back, ${student?.fullName || "Student"}!`}
            </h1>

            <p className="student-welcome">
              Here's an overview of your placement activities.
            </p>

            <div className="student-stats">
              <div className="student-stat-card">
                <BriefcaseBusiness />
                <h3>Available Jobs</h3>
                <p>{loading ? "Loading..." : statistics.jobs}</p>
              </div>

              <div className="student-stat-card">
                <FileText />
                <h3>My Applications</h3>
                <p>{loading ? "Loading..." : statistics.applications}</p>
              </div>

              <div className="student-stat-card">
                <CalendarDays />
                <h3>Scheduled Interviews</h3>
                <p>{loading ? "Loading..." : statistics.interviews}</p>
              </div>
            </div>
          </section>
        ) : activePage === "Jobs" ? (
          <Jobs />
        ) : activePage === "My Applications" ? (
          <Applications />
        ) : activePage === "Interviews" ? (
          <Interviews />
        ) : activePage === "Notifications" ? (
          <Notifications />
        ) : activePage === "My Profile" ? (
          <Profile />
        ) : null}
      </main>
    </div>
  );
}

export default Dashboard;
