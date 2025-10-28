import { useEffect, useState } from "react";
import MoodRatingModal from "./MoodRatingModal";
import "./Modals.css";
import "./ActiveTimers.css";

const ActiveTimers = () => {
  const [sessions, setSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentTime, setCurrentTime] = useState(new Date());

  // State for the new mood rating flow
  const [sessionToRate, setSessionToRate] = useState(null);
  const [ratedSessionIds, setRatedSessionIds] = useState([]); // Prevents re-prompting
  const [cooldownPrompt, setCooldownPrompt] = useState("");

  const fetchSessions = async () => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      setError("Please log in to view your timers.");
      setIsLoading(false);
      return;
    }
    try {
      const response = await fetch("http://127.0.0.1:8000/work-sessions/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error("Failed to fetch sessions.");
      const data = await response.json();
      setSessions(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Initial fetch when the component mounts
  useEffect(() => {
    fetchSessions();
  }, []);

  // This effect is the "detector". It runs every second to check for completed sessions.
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);

      // Find the first session that just ended and hasn't been prompted for rating yet
      const sessionThatJustEnded = sessions.find(
        (s) =>
          new Date(s.end_time + "Z") < now && !ratedSessionIds.includes(s.id)
      );

      if (sessionThatJustEnded) {
        setSessionToRate(sessionThatJustEnded); // Trigger the mood modal
        setRatedSessionIds((prev) => [...prev, sessionThatJustEnded.id]); // Mark as prompted to avoid re-triggering
      }
    }, 1000); // Check every second

    return () => clearInterval(interval);
  }, [sessions, ratedSessionIds]); // Re-evaluate if sessions list or rated IDs change

  const handleMoodSubmit = async (sessionId, moodRating) => {
    const token = localStorage.getItem("accessToken");
    try {
      const response = await fetch(
        `http://127.0.0.1:8000/work-sessions/${sessionId}/mood`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ mood_rating: moodRating }),
        }
      );
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || "Failed to submit mood.");
      }
      const result = await response.json();

      setSessionToRate(null); // Close the mood modal
      setCooldownPrompt(result.cooldown_prompt); // Set state to show the cooldown prompt modal

      // The session is now "past", so we can remove it from this view
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    } catch (err) {
      setError(err.message);
      setSessionToRate(null); // Close modal on error too
    }
  };

  // --- Helper functions for formatting time ---
  const formatTimeLeft = (endTime) => {
    const diff = new Date(endTime + "Z") - currentTime;
    if (diff <= 0) return "00:00:00";
    const hours = String(Math.floor(diff / 3600000)).padStart(2, "0");
    const minutes = String(Math.floor((diff % 3600000) / 60000)).padStart(
      2,
      "0"
    );
    const seconds = String(Math.floor((diff % 60000) / 1000)).padStart(2, "0");
    return `${hours}:${minutes}:${seconds}`;
  };

  const formatStartsIn = (startTime) => {
    const diff = new Date(startTime + "Z") - currentTime;
    if (diff <= 0) return "Starting now...";
    const hours = String(Math.floor(diff / 3600000)).padStart(2, "0");
    const minutes = String(Math.floor((diff % 3600000) / 60000)).padStart(
      2,
      "0"
    );
    const seconds = String(Math.floor((diff % 60000) / 1000)).padStart(2, "0");
    return `${hours}:${minutes}:${seconds}`;
  };

  // --- Filtering Logic ---
  const now = currentTime.getTime();
  const activeSessions = sessions.filter(
    (s) =>
      new Date(s.start_time + "Z").getTime() <= now &&
      new Date(s.end_time + "Z").getTime() > now
  );
  const upcomingSessions = sessions.filter(
    (s) => new Date(s.start_time + "Z").getTime() > now
  );

  // --- Conditional Rendering for Loading/Error States ---
  if (isLoading) {
    return (
      <section className="app-section">
        <p>Loading timers...</p>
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

  // --- Main JSX to Render ---
  return (
    <section className="app-section">
      {/* MODAL 1: Cooldown Prompt */}
      {cooldownPrompt && (
        <div className="modal-overlay">
          <div className="card modal-content">
            <h3>Cooldown Suggestion</h3>
            <p style={{ fontSize: "1.2rem", margin: "2rem 0" }}>
              {cooldownPrompt}
            </p>
            <button
              onClick={() => setCooldownPrompt("")}
              className="btn btn--primary"
            >
              Got it!
            </button>
          </div>
        </div>
      )}

      {/* MODAL 2: Mood Rating */}
      {sessionToRate && (
        <MoodRatingModal
          session={sessionToRate}
          onClose={() => setSessionToRate(null)}
          onSubmit={handleMoodSubmit}
        />
      )}

      {/* Main Page Content */}
      <div className="timers-page-container">
        {/* --- ACTIVE TIMERS SECTION --- */}
        <div className="timers-list">
          <h2>Active Timers</h2>
          {activeSessions.length === 0 ? (
            <p className="no-timers-message">No active work sessions.</p>
          ) : (
            activeSessions.map((session) => (
              <div key={session.id} className="card timer-card active">
                <h4 className="task-name">{session.task_name}</h4>
                <p>
                  <strong>Ends:</strong>{" "}
                  {new Date(session.end_time + "Z").toLocaleTimeString()}
                </p>
                <p className="time-left">
                  Time Left: {formatTimeLeft(session.end_time)}
                </p>
              </div>
            ))
          )}
        </div>

        {/* --- UPCOMING TIMERS SECTION --- */}
        <div className="timers-list">
          <h2>Upcoming</h2>
          {upcomingSessions.length === 0 ? (
            <p className="no-timers-message">No upcoming sessions scheduled.</p>
          ) : (
            upcomingSessions.map((session) => (
              <div key={session.id} className="card timer-card upcoming">
                <h4 className="task-name">{session.task_name}</h4>
                <p>
                  <strong>Starts:</strong>{" "}
                  {new Date(session.start_time + "Z").toLocaleTimeString()}
                </p>
                <p className="time-starts-in">
                  Starts In: {formatStartsIn(session.start_time)}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
};

export default ActiveTimers;
