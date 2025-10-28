import { useState } from "react";
import { Link } from "react-router-dom"; // Import Link for navigation
import { useAuth } from "../context/AuthContext"; // Import the useAuth hook
import LogForm from "./LogForm";
import "./Home.css";

const Home = () => {
  const [showForm, setShowForm] = useState(false);
  const { isLoggedIn } = useAuth(); // Get the current authentication state

  return (
    <section id="home" className="app-section">
      {/* The LogForm will only be shown if a logged-in user clicks the button */}
      {isLoggedIn && showForm ? (
        <LogForm onCancel={() => setShowForm(false)} />
      ) : (
        <div className="home-content">
          <h1>Your Smart Break Companion</h1>
          <p>
            ChillTimer helps you avoid burnout by tracking work sessions,
            analyzing patterns, and suggesting breaks intelligently—tailored to
            your habits.
          </p>

          {/* --- DYNAMIC CALL TO ACTION --- */}
          {isLoggedIn ? (
            // If the user IS logged in:
            <>
              <p className="home-cta-text">
                Ready to start your next task? Click below to log your session.
              </p>
              <button
                onClick={() => setShowForm(true)}
                className="btn btn--secondary" // A more prominent button style
              >
                Log Task
              </button>
            </>
          ) : (
            // If the user IS NOT logged in:
            <>
              <p className="home-cta-text">
                Log in or create an account to start tracking your sessions and
                get smart recommendations.
              </p>
              <Link to="/login" className="btn btn--secondary">
                Get Started
              </Link>
            </>
          )}
        </div>
      )}
    </section>
  );
};

export default Home;
