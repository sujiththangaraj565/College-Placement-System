
import { useEffect, useState } from "react";
import axios from "axios";

import {
  LayoutDashboard,
  Users,
  BriefcaseBusiness,
  FileText,
  CalendarDays,
  GraduationCap,
  LogOut
} from "lucide-react";

import Students from "./Students";
import Applications from "./Applications";
import Jobs from "./Jobs";
import Interviews from "./Interviews";
import "./App.css";

const API = "http://localhost:5000/api";

function App() {
  const [token, setToken] = useState(
    localStorage.getItem("adminToken")
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activePage, setActivePage] = useState("Dashboard");

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Students", icon: Users },
    { name: "Jobs", icon: BriefcaseBusiness },
    { name: "Applications", icon: FileText },
    { name: "Interviews", icon: CalendarDays }
  ];

  const login = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await axios.post(`${API}/admin/login`, {
        email,
        password
      });

      const adminToken = response.data.token;
      localStorage.setItem("adminToken", adminToken);
      setToken(adminToken);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Login failed. Check your details."
      );
    }
  };

  useEffect(() => {
    if (!token) return;

    const fetchStats = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await axios.get(
          `${API}/admin/dashboard-stats`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        setStats(response.data.statistics);
      } catch (err) {
        console.error("Dashboard Error:", err);

        if (
          err.response?.status === 401 ||
          err.response?.status === 403
        ) {
          localStorage.removeItem("adminToken");
          setToken(null);
          setStats(null);
          setError("Session expired. Please log in again.");
        } else {
          setError("Unable to load dashboard statistics.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [token]);

  const logout = () => {
    localStorage.removeItem("adminToken");
    setToken(null);
    setStats(null);
    setEmail("");
    setPassword("");
    setError("");
    setActivePage("Dashboard");
  };

  if (!token) {
    return (
      <div className="login-page">
        <form className="login-card" onSubmit={login}>
          <GraduationCap size={40} />
          <h1>Admin Login</h1>
          <p>College Placement Management System</p>

          <input
            type="email"
            placeholder="Admin email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && <p className="error">{error}</p>}

          <button type="submit">Login</button>
        </form>
      </div>
    );
  }

  const cards = [
    { label: "Total Students", value: stats?.totalStudents, icon: Users },
    { label: "Pending Approvals", value: stats?.pendingApprovals, icon: GraduationCap },
    { label: "Active Jobs", value: stats?.activeJobs, icon: BriefcaseBusiness },
    { label: "Applications", value: stats?.totalApplications, icon: FileText },
    { label: "Companies", value: stats?.totalCompanies, icon: BriefcaseBusiness },
    { label: "Upcoming Interviews", value: stats?.upcomingInterviews, icon: CalendarDays },
    { label: "Selected", value: stats?.selectedStudents, icon: Users },
    { label: "Rejected", value: stats?.rejectedStudents, icon: Users }
  ];

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="brand">
          <GraduationCap size={28} />
          <h2>Placement Portal</h2>
        </div>

        <p className="menu-heading">MAIN MENU</p>

        <nav>
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`menu-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => setActivePage(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <button className="logout-button" onClick={logout}>
          <LogOut size={18} />
          Logout
        </button>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <h2>{activePage}</h2>
          <span>Administrator</span>
        </header>

        <section className="page-content">
          {activePage === "Dashboard" ? (
            <>
              <h1>Dashboard</h1>
              <p>College Placement Management System</p>

              {loading && <p>Loading dashboard statistics...</p>}
              {error && <p className="error">{error}</p>}

              <div className="stats-grid">
                {cards.map((card) => {
                  const Icon = card.icon;

                  return (
                    <div className="stat-card" key={card.label}>
                      <Icon size={23} />
                      <p>{card.label}</p>

                      <h2 style={{
                        color: "#252b42",
                        fontSize: "28px",
                        fontWeight: "bold",
                        display: "block",
                        visibility: "visible",
                        marginTop: "10px"
                      }}>
                        {stats === null ? "—" : Number(card.value ?? 0)}
                      </h2>
                    </div>
                  );
                })}
              </div>
            </>
          ) : activePage === "Students" ? (
            <>
              <h1>Students</h1>
              <p>View and manage student registrations.</p>
              <Students token={token} />
            </>
          ) : activePage === "Jobs" ? (
            <Jobs token={token} />
          ) : activePage === "Applications" ? (
            <Applications token={token} />
          ) : activePage === "Interviews" ? (
            <Interviews token={token} />
          ) : null}
        </section>
      </main>
    </div>
  );
}

export default App;
