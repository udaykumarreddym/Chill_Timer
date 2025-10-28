import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

// Page Components
import Home from "./components/Home";
import Dashboard from "./components/Dashboard";
import LogPage from "./components/LogPage";
import ActiveTimers from "./components/ActiveTimers";
import LoginPage from "./components/LoginPage";
import RegisterPage from "./components/RegisterPage";
import SessionHistory from "./components/SessionHistory"; // <-- IMPORT THE NEW PAGE
import Feedback from "./components/Feedback";

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-container">
          <Navbar />
          <main>
            <Routes>
              {/* --- PUBLIC ROUTES --- */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />{" "}
              {/* <-- ADD THE ROUTE */}
              {/* --- PROTECTED ROUTES --- */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/log"
                element={
                  <ProtectedRoute>
                    <LogPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/active-timers"
                element={
                  <ProtectedRoute>
                    <ActiveTimers />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/feedback"
                element={
                  <ProtectedRoute>
                    <Feedback />
                  </ProtectedRoute>
                }
              />
              <Route path="/history" element={<SessionHistory />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
