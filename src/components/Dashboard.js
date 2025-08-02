import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

const Dashboard = () => {
  const [isMenuActive, setIsMenuActive] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false); // Profile dropdown
  const navigate = useNavigate();

  const toggleMenu = () => {
    setIsMenuActive(!isMenuActive);
  };

  const toggleProfile = () => {
    setIsProfileOpen(!isProfileOpen);
  };

  const handleLogout = () => {
    // clear user session or token if implemented
    navigate("/login");
  };

  return (
    <div className="dashboard-container">
      {/* Navbar */}
      <nav className="navbar">
        <h2 className="logo">Placement Portal</h2>

        {/* Hamburger icon */}
        <div className={`navbar-toggle ${isMenuActive ? "active" : ""}`} onClick={toggleMenu}>
          <div></div>
          <div></div>
          <div></div>
        </div>

        {/* Navbar Links */}
        <div className={`nav-links ${isMenuActive ? "active" : ""}`}>
          <button onClick={() => navigate("/dashboard")}>Dashboard</button>
          <button onClick={() => navigate("/placementprediction")}>Placement Prediction</button>
          <button onClick={() => navigate("/Assessment")}>Assessment</button>
          
          <button onClick={() => navigate("/upcoming-placements")}>Upcoming Placements</button>
          <button onClick={() => navigate("/interview")}>Interview Assistant</button>
          <button onClick={() => navigate("/feedback")}>Share Experiences</button>
        </div>

        {/* Profile Section */}
        <div className="profile-section">
          <img
            src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
            alt="profile"
            className="profile-icon"
            onClick={toggleProfile}
          />
          {isProfileOpen && (
            <div className="profile-dropdown">
              <p onClick={() => navigate("/profile")}>👤 My Profile</p>
              <p onClick={handleLogout}>🚪 Logout</p>
            </div>
          )}
        </div>
      </nav>

      {/* Dashboard Cards */}
      <h1>Welcome to Placement Portal</h1>
      <div className="dashboard-grid">
        <div className="dashboard-card" onClick={() => navigate("/placementprediction")}>
          <h3>Placement Prediction</h3>
          <p>Check your eligibility based on your skills and resume.</p>
        </div>

        <div className="dashboard-card" onClick={() => navigate("/Assessment")}>
          <h3>Assessment</h3>
          <p>Take assessments to evaluate your skills.</p>
        </div>

        

        <div className="dashboard-card" onClick={() => navigate("/upcoming-placements")}>
          <h3>Upcoming Placements</h3>
          <p>Check upcoming placement opportunities.</p>
        </div>

        <div className="interview-card" onClick={() => navigate("/interview")}>
          <h3>Interview Assistant</h3>
          <p>Check your communication and interview cracking skills.</p>
        </div>

        <div className="dashboard-card" onClick={() => navigate("/feedback")}>
          <h3>Share Experiences</h3>
          <p>Help juniors by sharing your placement journey and interview tips.</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
