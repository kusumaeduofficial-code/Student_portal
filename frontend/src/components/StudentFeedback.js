import React, { useState, useEffect } from "react";
import api from "../api/api";

const COURSES = ["Python Basics", "Data Science", "ReactJS", "Flask API", "MongoDB"];

export default function StudentFeedback() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [form, setForm] = useState({ course: COURSES[0], rating: 5, message: "" });
  const [page, setPage] = useState(1);

  const token = localStorage.getItem("token");
  api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

  const fetchFeedbacks = async () => {
    const res = await api.get(`/feedback?page=${page}`);
    setFeedbacks(res.data.feedbacks);
  };

  useEffect(() => {
    fetchFeedbacks();
  }, [page]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post("/feedback", form);
    setForm({ course: COURSES[0], rating: 5, message: "" });
    fetchFeedbacks();
  };

  return (
    <div>
      <h2>Submit Feedback</h2>
      <form onSubmit={handleSubmit}>
        <select name="course" value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })}>
          {COURSES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <input type="number" min="1" max="5" value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} />
        <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}></textarea>
        <button type="submit">Submit</button>
      </form>

      <h3>Your Feedbacks</h3>
      {feedbacks.map(f => (
        <div key={f._id} style={{ border: "1px solid gray", margin: "8px", padding: "8px" }}>
          <p><strong>Course:</strong> {f.course}</p>
          <p><strong>Rating:</strong> {f.rating}</p>
          <p><strong>Message:</strong> {f.message}</p>
          {/* Implement edit/delete buttons calling PUT/DELETE endpoints */}
        </div>
      ))}
      <button disabled={page===1} onClick={() => setPage(page-1)}>Prev</button>
      <button onClick={() => setPage(page+1)}>Next</button>
    </div>
  );
}
