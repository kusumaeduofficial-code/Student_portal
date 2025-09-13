import React, { useEffect, useState } from "react";
import api from "../api/api";

export default function AdminFeedback() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [filters, setFilters] = useState({ course: "", rating: "", student: "" });

  const token = localStorage.getItem("token");
  api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

  const fetchFeedbacks = async () => {
    const params = new URLSearchParams(filters);
    const res = await api.get(`/feedback/admin/all?${params}`);
    setFeedbacks(res.data.feedbacks);
  };

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const handleExport = () => {
    window.open("http://localhost:5000/feedback/admin/export", "_blank");
  };

  return (
    <div>
      <h2>Admin Feedback Dashboard</h2>
      <div>
        <input placeholder="Student" value={filters.student} onChange={e => setFilters({...filters, student: e.target.value})} />
        <input placeholder="Rating" type="number" min="1" max="5" value={filters.rating} onChange={e => setFilters({...filters, rating: e.target.value})} />
        <input placeholder="Course" value={filters.course} onChange={e => setFilters({...filters, course: e.target.value})} />
        <button onClick={fetchFeedbacks}>Filter</button>
        <button onClick={handleExport}>Export CSV</button>
      </div>

      {feedbacks.map(f => (
        <div key={f._id} style={{ border: "1px solid gray", margin: "8px", padding: "8px" }}>
          <p><strong>Student:</strong> {f.student_name}</p>
          <p><strong>Course:</strong> {f.course}</p>
          <p><strong>Rating:</strong> {f.rating}</p>
          <p><strong>Message:</strong> {f.message}</p>
        </div>
      ))}
    </div>
  );
}
