import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

// --- UPDATED: Helper function now defaults to 'dark' ---
const getInitialTheme = () => {
  const savedTheme = localStorage.getItem("theme");
  // If the saved theme is one of our two valid options, use it.
  // Otherwise, default to 'dark'. This handles cases where old 'light' theme is stored.
  if (savedTheme === "dark" || savedTheme === "ocean") {
    return savedTheme;
  }
  return "ocean";
};

const Navbar = () => {
  const [theme, setTheme] = useState(getInitialTheme);
  const { isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    document.body.setAttribute("data-theme", theme);
    if (isMenuOpen) {
      document.body.classList.add("no-scroll");
    } else {
      document.body.classList.remove("no-scroll");
    }
  }, [theme, isMenuOpen]);

  const handleLogout = () => {
    setIsMenuOpen(false);
    logout();
    navigate("/login");
  };

  // --- NEW: A single function to toggle between the two themes ---
  const toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === "dark" ? "ocean" : "dark"));
  };

  return (
    <nav className="navbar">
      <Link
        to="/"
        className="navbar-brand"
        onClick={() => setIsMenuOpen(false)}
      >
        ChillTimer
      </Link>

      {/* --- Desktop Navigation --- */}
      <div className="desktop-nav">
        <div className="navbar-links">
          {isLoggedIn ? (
            <>
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/log">Log Time</Link>
              <Link to="/active-timers">Active Timers</Link>
              <Link to="/feedback">Feedback</Link>
              <button onClick={handleLogout} className="logout-btn">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Sign Up</Link>
            </>
          )}
        </div>
        {/* --- UPDATED: Single theme toggle button --- */}
        <div style={{ marginLeft: "2rem" }} className="theme-switcher">
          <button
            onClick={toggleTheme}
            title={
              theme === "dark"
                ? "Switch to Ocean Theme"
                : "Switch to Dark Theme"
            }
          >
            {/* Show the icon for the theme you will switch TO */}
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
        </div>
      </div>

      {/* --- Hamburger Menu Button --- */}
      <button
        className="hamburger-btn"
        onClick={() => setIsMenuOpen(!isMenuOpen)}
      >
        {isMenuOpen ? (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        ) : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
            />
          </svg>
        )}
      </button>

      {/* --- Mobile Menu Overlay --- */}
      <div className={`mobile-menu ${isMenuOpen ? "open" : ""}`}>
        <div className="mobile-navbar-links">
          {isLoggedIn ? (
            <>
              <Link to="/dashboard" onClick={() => setIsMenuOpen(false)}>
                Dashboard
              </Link>
              <Link to="/log" onClick={() => setIsMenuOpen(false)}>
                Log Time
              </Link>
              <Link to="/active-timers" onClick={() => setIsMenuOpen(false)}>
                Active Timers
              </Link>
              <Link to="/feedback" onClick={() => setIsMenuOpen(false)}>
                Feedback
              </Link>
              <button
                onClick={handleLogout}
                className="logout-btn mobile-logout-btn"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setIsMenuOpen(false)}>
                Login
              </Link>
              <Link to="/register" onClick={() => setIsMenuOpen(false)}>
                Sign Up
              </Link>
            </>
          )}
        </div>
        {/* --- UPDATED: Single theme toggle button for mobile menu --- */}
        <div className="theme-switcher">
          <button
            onClick={toggleTheme}
            title={
              theme === "dark"
                ? "Switch to Ocean Theme"
                : "Switch to Dark Theme"
            }
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
