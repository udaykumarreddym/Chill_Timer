import "./Dashboard.css";
import { useEffect, useState } from "react";

const Dashboard = () => {
  // State to hold the report, plus loading and error states for better UX
  const [analytics, setAnalytics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAnalytics = async () => {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        setError("Please log in to view your dashboard.");
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch(
          "http://127.0.0.1:8000/work-sessions/analytics",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Could not fetch analytics data.");
        }

        const data = await response.json();

        // The backend sends snake_case, but the JSX expects camelCase.
        // We'll transform the data here for compatibility.
        const formattedAnalytics = {
          totalWorkTimeToday: data.total_work_time_today,
          sessionsCompletedToday: data.sessions_completed_today,
          averageSessionLength: data.average_session_length,
          isOverworking: data.is_overworking,
        };

        setAnalytics(formattedAnalytics);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalytics();
  }, []); // Empty dependency array means this runs only once on mount

  if (isLoading) {
    return (
      <section className="app-section">
        <p>Loading analytics...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="app-section">
        <p className="error-message">{error}</p>
      </section>
    );
  }

  if (!analytics) {
    return (
      <section className="app-section">
        <p>No analytics data available.</p>
      </section>
    );
  }

  // --- The JSX part remains the same as your original code ---
  return (
    <section id="dashboard" className="app-section">
      <h3 style={{ fontSize: "2.5rem", fontWeight: 800 }}>
        Your Productivity Dashboard
      </h3>
      <div className="dashboard-grid">
        <div className="dashboard-card card">
          <h4>Total Work Today</h4>
          <p
            style={{
              fontSize: "2rem",
              fontWeight: 700,
              color: "var(--color-primary)",
            }}
          >
            {analytics.totalWorkTimeToday}
            <span
              style={{
                fontSize: "1rem",
                marginLeft: "8px",
                color: "var(--color-text-medium)",
              }}
            >
              minutes
            </span>
          </p>
        </div>
        <div className="dashboard-card card">
          <h4>Sessions Today</h4>
          <p
            style={{
              fontSize: "2rem",
              fontWeight: 700,
              color: "var(--color-primary)",
            }}
          >
            {analytics.sessionsCompletedToday}
          </p>
        </div>
        <div className="dashboard-card card">
          <h4>Average Session</h4>
          <p
            style={{
              fontSize: "2rem",
              fontWeight: 700,
              color: "var(--color-primary)",
            }}
          >
            {analytics.averageSessionLength}
            <span
              style={{
                fontSize: "1rem",
                marginLeft: "8px",
                color: "var(--color-text-medium)",
              }}
            >
              minutes
            </span>
          </p>
        </div>
        <div
          className={`dashboard-card card ${
            analytics.isOverworking ? "overwork-alert" : ""
          }`}
        >
          <h4>Overwork Status</h4>
          <p
            style={{
              fontSize: "1.5rem",
              fontWeight: 700,
              color: analytics.isOverworking
                ? "#ef4444"
                : "var(--color-accent)",
            }}
          >
            {analytics.isOverworking
              ? "High Workload Detected"
              : "Looking Good!"}
          </p>
          {analytics.isOverworking && (
            <p style={{ marginTop: "8px" }}>
              Remember to take sufficient breaks.
            </p>
          )}
        </div>
      </div>
    </section>
  );
};

export default Dashboard;
