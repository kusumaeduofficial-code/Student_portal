import React, { useState, useEffect } from 'react'
import api from '../api/axios'
import { toast } from 'react-toastify'

const FeedbackPage = () => {
  const [feedbacks, setFeedbacks] = useState([])
  const [courses, setCourses] = useState([])
  const [courseId, setCourseId] = useState('')
  const [rating, setRating] = useState(5)
  const [message, setMessage] = useState('')

  const fetchCourses = async () => {
    try {
      const res = await api.get('/courses')
      setCourses(res.data.courses)
    } catch (err) {
      toast.error('Failed to fetch courses')
    }
  }

  const fetchFeedbacks = async () => {
    try {
      const res = await api.get('/feedback')
      setFeedbacks(res.data.feedbacks)
    } catch (err) {
      toast.error('Failed to fetch feedbacks')
    }
  }

  useEffect(() => {
    fetchCourses()
    fetchFeedbacks()
  }, [])

  const handleSubmit = async () => {
    try {
      await api.post('/feedback', { course_id: courseId, rating, message })
      toast.success('Feedback submitted')
      setMessage('')
      fetchFeedbacks()
    } catch (err) {
      toast.error('Failed to submit feedback')
    }
  }

  const handleDelete = async (id) => {
    try {
      await api.delete(`/feedback/${id}`)
      toast.success('Feedback deleted')
      fetchFeedbacks()
    } catch (err) {
      toast.error('Failed to delete feedback')
    }
  }

  return (
    <div className="container">
      <h2>Feedback</h2>
      <select value={courseId} onChange={(e) => setCourseId(e.target.value)}>
        <option value="">Select Course</option>
        {courses.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
      </select>
      <input type="number" min="1" max="5" value={rating} onChange={(e) => setRating(e.target.value)} />
      <textarea placeholder="Message" value={message} onChange={(e) => setMessage(e.target.value)} />
      <button onClick={handleSubmit}>Submit Feedback</button>

      <h3>My Feedbacks</h3>
      <ul>
        {feedbacks.map(f => (
          <li key={f._id}>
            {f.course_name} - {f.rating} - {f.message}
            <button onClick={() => handleDelete(f._id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default FeedbackPage
