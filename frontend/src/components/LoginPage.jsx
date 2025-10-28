import { useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./LoginPage.css";
const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation(); // Used to receive messages from other pages (like register)
  const { login } = useAuth();

  // This effect checks if we were redirected from the register page with a success message
  useEffect(() => {
    if (location.state?.message) {
      setSuccessMessage(location.state.message);
    }
  }, [location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccessMessage("");

    // The login endpoint expects 'application/x-www-form-urlencoded' data.
    // URLSearchParams is the perfect tool for creating this.
    const body = new URLSearchParams();
    body.append("username", email);
    body.append("password", password);

    try {
      const response = await fetch("http://127.0.0.1:8000/auth/login", {
        method: "POST",
        headers: {
          // IMPORTANT: The browser will set the correct Content-Type automatically
          // when you use URLSearchParams. Do NOT set it to 'application/json'.
        },
        body: body,
      });

      const result = await response.json();

      if (!response.ok) {
        // Use the 'detail' field from FastAPI's error response
        throw new Error(result.detail || "Login failed.");
      }

      // On successful login, use the 'login' function from your AuthContext
      // to save the token and update the application state.
      console.log("Login successful! Token received:", result.access_token);

      login(result.access_token);

      navigate("/dashboard"); // Redirect to the dashboard on success
    } catch (err) {
      setError(err.message || "An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="app-section">
      <div className="card login-card">
        <h2>Welcome Back</h2>
        <p className="login-subtitle">
          Enter your credentials to access your dashboard.
        </p>

        <form onSubmit={handleSubmit} className="login-form">
          {error && <p className="error-message">{error}</p>}
          {successMessage && (
            <p className="success-message">{successMessage}</p>
          )}

          <div className="input-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="use 'fail' to see an error"
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn--primary login-btn"
            disabled={loading}
          >
            {loading ? "Logging In..." : "Login"}
          </button>
        </form>

        <p className="signup-link">
          Don't have an account? <Link to="/register">Sign Up</Link>
        </p>
      </div>
    </section>
  );
};
export default LoginPage;
