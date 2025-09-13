import React, { useState, useEffect } from "react";
import api from "../api/api";
import UploadProfilePic from "./UploadProfilePic";
import { useNavigate } from "react-router-dom";

export default function Profile() {
  const [profile, setProfile] = useState({});
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  // Set JWT token in API headers
  const token = localStorage.getItem("token");
  if (!token) navigate("/login"); // redirect if not logged in

  api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

  const fetchProfile = async () => {
    try {
      const res = await api.get("/student/profile");
      setProfile(res.data);
    } catch (err) {
      console.error(err);
      setMessage("Failed to fetch profile. Please login again.");
      localStorage.removeItem("token");
      navigate("/login");
    }
  };

  useEffect(() => {
    fetchProfile();
    // eslint-disable-next-line
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div style={{ maxWidth: "500px", margin: "auto" }}>
      <h2>Profile</h2>

      {message && <p style={{ color: "red" }}>{message}</p>}

      {profile && (
        <div>
          <p><strong>Name:</strong> {profile.name}</p>
          <p><strong>Email:</strong> {profile.email}</p>

          <div>
            <strong>Profile Picture:</strong>
            {profile.profile_pic ? (
              <img
                src={profile.profile_pic}
                alt="Profile"
                style={{ width: "150px", borderRadius: "8px", display: "block", marginTop: "8px" }}
              />
            ) : (
              <p>No profile picture uploaded</p>
            )}
          </div>

          <div style={{ marginTop: "16px" }}>
            <UploadProfilePic onUpload={fetchProfile} />
          </div>

          <button
            style={{ marginTop: "16px" }}
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      )}
    </div>
  );
}
