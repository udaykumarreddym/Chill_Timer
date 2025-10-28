import { useEffect, useState } from "react";
// We will create/confirm these components exist next
import MoodRatingModal from "./MoodRatingModal";
import "./Modals.css"; // Make sure modal CSS is imported

const SessionHistory = () => {
  const [sessions, setSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // --- State to manage the modals ---
  const [selectedSession, setSelectedSession] = useState(null); // Which session to rate
  const [cooldownPrompt, setCooldownPrompt] = useState(""); // The prompt text from the API

  const fetchHistory = async () => {
    setIsLoading(true);
    const token = localStorage.getItem("accessToken");
    try {
      const response = await fetch("http://127.0.0.1:8000/work-sessions/all", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error("Failed to fetch session history.");

      const allSessions = await response.json();
      const now = new Date();
      // Filter for sessions that have already ended
      const pastSessions = allSessions.filter(
        (s) => new Date(s.end_time + "Z") < now
      );
      setSessions(pastSessions);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  // Function to call the backend when a mood is submitted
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
      setCooldownPrompt(result.cooldown_prompt); // Set state to show the cooldown prompt modal
      setSelectedSession(null); // Close the mood rating modal
      fetchHistory(); // Refresh the list to show the new mood rating
    } catch (err) {
      setError(err.message);
    }
  };

  if (isLoading) return <p>Loading history...</p>;
  if (error) return <p className="error-message">{error}</p>;

  return (
    <section className="app-section">
      <h2>Session History</h2>

      {/* --- MODAL 1: Display the Cooldown Prompt --- */}
      {cooldownPrompt && (
        <div className="modal-overlay" onClick={() => setCooldownPrompt("")}>
          <div
            className="card modal-content"
            onClick={(e) => e.stopPropagation()}
          >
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

      {/* --- MODAL 2: Input for Rating Mood --- */}
      {selectedSession && (
        <MoodRatingModal
          session={selectedSession}
          onClose={() => setSelectedSession(null)}
          onSubmit={handleMoodSubmit}
        />
      )}

      {sessions.length === 0 ? (
        <p>No past sessions found. Complete a work session to see it here.</p>
      ) : (
        sessions.map((session) => (
          <div
            key={session.id}
            className="card"
            style={{ marginBottom: "1rem" }}
          >
            <h4>{session.task_name}</h4>
            <p>Ended at: {new Date(session.end_time + "Z").toLocaleString()}</p>

            {/* Conditionally render the button or the saved rating */}
            {session.mood_rating === null ? (
              <button
                onClick={() => setSelectedSession(session)}
                className="btn btn--primary"
              >
                Rate Your Mood
              </button>
            ) : (
              <p>
                <strong>Your Mood:</strong> {session.mood_rating} / 5
              </p>
            )}
          </div>
        ))
      )}
    </section>
  );
};

export default SessionHistory;
