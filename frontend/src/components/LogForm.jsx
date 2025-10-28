import { useState } from "react";
import { useNavigate } from "react-router-dom";
import CustomTimePicker from "./CustomTimePicker";
import "./LogForm.css";

const LogForm = ({ onCancel }) => {
  const navigate = useNavigate();
  const [taskName, setTaskName] = useState("");
  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);

  // --- NEW: State for handling API feedback ---
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); // Clear previous errors
    setLoading(true);

    // --- Validation Logic (No Changes) ---
    if (!startTime || !endTime || !taskName) {
      setError("Please fill in all fields.");
      setLoading(false);
      return;
    }

    const convertToISOString = (timeObject) => {
      let hour = parseInt(timeObject.hour, 10);
      const minute = parseInt(timeObject.minute, 10);
      if (timeObject.meridiem === "PM" && hour !== 12) hour += 12;
      if (timeObject.meridiem === "AM" && hour === 12) hour = 0;
      const date = new Date();
      date.setHours(hour, minute, 0, 0);
      return date.toISOString();
    };

    const isoStartTime = convertToISOString(startTime);
    const isoEndTime = convertToISOString(endTime);

    if (new Date(isoStartTime) <= new Date()) {
      setError("Start time must be in the future.");
      setLoading(false);
      return;
    }
    if (new Date(isoEndTime) <= new Date(isoStartTime)) {
      setError("End time must be after start time.");
      setLoading(false);
      return;
    }

    // --- START OF REPLACEMENT LOGIC ---

    // 1. Get the authentication token from localStorage
    const token = localStorage.getItem("accessToken");
    if (!token) {
      setError("You are not logged in. Please log in to create a session.");
      setLoading(false);
      return;
    }

    // 2. Prepare the data for the backend
    const sessionData = {
      task_name: taskName, // Note: Python uses snake_case
      start_time: isoStartTime,
      end_time: isoEndTime,
    };

    try {
      // 3. Send the data to the FastAPI backend
      const response = await fetch("http://127.0.0.1:8000/work-sessions/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // Include the auth token
        },
        body: JSON.stringify(sessionData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to create the session.");
      }

      // 4. On success, navigate to the active timers page
      navigate("/active-timers");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
    // --- END OF REPLACEMENT LOGIC ---
  };

  return (
    <form onSubmit={handleSubmit} className="card log-form-card log-form-dark">
      <div className="form-header">
        <h2>Log Your Work Session</h2>
      </div>

      <div className="form-body">
        {/* --- NEW: Display API errors here --- */}
        {error && <p className="error-message">{error}</p>}

        <div className="input-group">
          <label htmlFor="task-name">Task Name</label>
          <input
            type="text"
            id="task-name"
            className="text-input"
            value={taskName}
            onChange={(e) => setTaskName(e.target.value)}
            placeholder="e.g., Design user dashboard"
            required
          />
        </div>

        <div className="form-row">
          <div className="input-group">
            <label htmlFor="start-time">Start Time</label>
            <CustomTimePicker value={startTime} onChange={setStartTime} />
          </div>
          <div className="input-group">
            <label htmlFor="end-time">End Time</label>
            <CustomTimePicker value={endTime} onChange={setEndTime} />
          </div>
        </div>
      </div>

      <div className="log-form-buttons">
        <button type="button" onClick={onCancel} className="btn btn--cancel">
          Cancel
        </button>
        <button type="submit" className="btn btn--primary" disabled={loading}>
          {loading ? "Saving..." : "Start Timer"}
        </button>
      </div>
    </form>
  );
};

export default LogForm;
