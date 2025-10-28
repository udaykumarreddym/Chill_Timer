import { useEffect, useState } from "react";
// Removed unused import statement

// A simple, reusable sub-component for the star rating input.
// Clicking a star will immediately trigger the onRate function.
const StarRatingInput = ({ onRate }) => {
  const [hoverRating, setHoverRating] = useState(0);
  const [currentRating, setCurrentRating] = useState(0);

  const handleRate = (rate) => {
    setCurrentRating(rate);
    onRate(rate); // Immediately submit the rating when a star is clicked
  };

  return (
    <div className="star-rating">
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={
            star <= (hoverRating || currentRating)
              ? "star-filled"
              : "star-empty"
          }
          onClick={() => handleRate(star)}
          onMouseEnter={() => setHoverRating(star)}
          onMouseLeave={() => setHoverRating(0)}
        >
          &#9733; {/* Star character */}
        </span>
      ))}
    </div>
  );
};

const Feedback = () => {
  const [sessions, setSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // --- Function to fetch all sessions and filter for ones with prompts ---
  const fetchFeedbackSessions = async () => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      setError("Please log in to view feedback.");
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:8000/work-sessions/all", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch sessions.");
      }

      const allSessions = await response.json();

      // Filter for sessions that have a cooldown prompt to display
      const sessionsWithPrompts = allSessions.filter((s) => s.cooldown_prompt);
      setSessions(sessionsWithPrompts);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // --- Run the fetch function when the component mounts ---
  useEffect(() => {
    fetchFeedbackSessions();
  }, []);

  // --- Function to submit the rating for a specific session ---
  const handleRatingSubmit = async (sessionId, rating) => {
    setMessage("");
    setError("");
    const token = localStorage.getItem("accessToken");

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/work-sessions/${sessionId}/prompt-feedback`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ prompt_feedback_rating: rating }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to submit feedback.");
      }

      setMessage("Thank you for your feedback!");

      // Refresh the list to update the UI from input to display text
      fetchFeedbackSessions();
    } catch (err) {
      setError(err.message);
    }
  };

  // --- Render loading and error states ---
  if (isLoading) {
    return (
      <section className="app-section">
        <p>Loading feedback history...</p>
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

  // --- Main render logic ---
  return (
    <section className="app-section">
      <h2>Rate Prompt Helpfulness</h2>
      {message && <p className="success-message">{message}</p>}

      {sessions.length === 0 ? (
        <p>No prompts to rate yet. Complete a session to get a suggestion!</p>
      ) : (
        sessions.map((session) => (
          <div
            key={session.id}
            className="card"
            style={{ marginBottom: "1rem" }}
          >
            <h4>{session.task_name}</h4>
            <p>
              <em>Suggestion given: "{session.cooldown_prompt}"</em>
            </p>

            {session.prompt_feedback_rating === null ? (
              <div>
                <p>How helpful was this suggestion?</p>
                <StarRatingInput
                  onRate={(rating) => handleRatingSubmit(session.id, rating)}
                />
              </div>
            ) : (
              <p>
                <strong>Your Rating:</strong> {session.prompt_feedback_rating} /
                5
              </p>
            )}
          </div>
        ))
      )}
    </section>
  );
};

export default Feedback;
