import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Profile.css";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [placementStatus, setPlacementStatus] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    usn: "",
    semester: "",
    backlog: "",
    cgpa: "",
    email: "",
  });

  // Move fetchPlacementStatus here so it can be called anywhere inside the component
 const fetchPlacementStatus = async (usn) => {
  try {
    const response = await axios.get(`http://localhost:5000/api/placement-status/${usn}`);
    if (response.data && response.data.placed === true) {
      setPlacementStatus("Placed");
    } else {
      setPlacementStatus("Not Placed");
    }
  } catch (error) {
    console.error("Error fetching placement status:", error.response ? error.response.data : error.message);
    setPlacementStatus("Not Placed");
  }
};


  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/profile");
        if (response.data) {
          setUser(response.data);
          setFormData(response.data);
          fetchPlacementStatus(response.data.usn);
        } else {
          setShowForm(true);
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
        setShowForm(true);
      }
    };

    fetchUserProfile();
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { name, usn, semester, backlog, cgpa, email } = formData;

    if (!name || !usn || !semester || !backlog || !cgpa || !email) {
      alert("Please fill out all fields.");
      return;
    }

    try {
      const response = await axios.post("http://localhost:5000/api/profile", formData);
      setUser(response.data);
      setShowForm(false);
      fetchPlacementStatus(response.data.usn);
    } catch (error) {
      console.error("Error saving profile:", error);
    }
  };

  return (
    <div className="profile-container">
      <h2>My Profile</h2>

      {showForm ? (
        <form className="profile-form" onSubmit={handleSubmit}>
          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={formData.name}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="usn"
            placeholder="USN"
            value={formData.usn}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="semester"
            placeholder="Semester"
            value={formData.semester}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="backlog"
            placeholder="Backlogs (Yes/No)"
            value={formData.backlog}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="cgpa"
            placeholder="CGPA"
            value={formData.cgpa}
            onChange={handleChange}
            required
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <button type="submit">Save Profile</button>
        </form>
      ) : (
        user && (
          <div className="profile-card">
            <img
              src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
              alt="Profile"
              className="profile-pic"
            />
            <div className="profile-details">
              <p><strong>Name:</strong> {user.name}</p>
              <p><strong>USN:</strong> {user.usn}</p>
              <p><strong>Semester:</strong> {user.semester}</p>
              <p><strong>Backlog:</strong> {user.backlog}</p>
              <p><strong>CGPA:</strong> {user.cgpa}</p>
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>Placement Status:</strong> {placementStatus || "Loading..."}</p>
            </div>
            <button onClick={() => setShowForm(true)}>Update Profile</button>
          </div>
        )
      )}
    </div>
  );
};

export default Profile;
