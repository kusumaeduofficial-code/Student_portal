import React, { useState } from "react";
import api from "../api/api";

// Extract these from your Cloudinary account
const CLOUD_NAME = "direyswcf";         // from your CLOUDINARY_URL
const UPLOAD_PRESET = "Student_portal"; // create an unsigned upload preset in Cloudinary dashboard

export default function UploadProfilePic({ onUpload }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setFile(e.target.files[0]);

  const handleUpload = async () => {
    if (!file) return alert("Please select a file");

    setLoading(true);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", UPLOAD_PRESET);

    try {
      // Upload image to Cloudinary
      const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      console.log("Uploaded URL:", data.secure_url);

      if (!data.secure_url) {
        alert("Upload failed");
        setLoading(false);
        return;
      }

      // Send URL to backend to save in MongoDB
      await api.post("/student/profile/upload", { profile_pic: data.secure_url });

      alert("Profile picture updated!");
      onUpload(); // refresh profile
    } catch (err) {
      console.error(err);
      alert("Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <input type="file" onChange={handleChange} />
      <button onClick={handleUpload} disabled={loading}>
        {loading ? "Uploading..." : "Upload Profile Pic"}
      </button>
    </div>
  );
}
