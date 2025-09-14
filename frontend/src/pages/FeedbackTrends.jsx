import React, { useEffect, useState } from 'react'
import api from '../api/axios'
import { toast } from 'react-toastify'

const FeedbackTrends = () => {
  const [trends, setTrends] = useState([])

  const fetchTrends = async () => {
    try {
      const res = await api.get('/admin/feedback/trends')
      setTrends(res.data.trends)
    } catch (err) {
      toast.error('Failed to fetch feedback trends')
    }
  }

  useEffect(() => {
    fetchTrends()
  }, [])

  return (
    <div className="container">
      <h2>Feedback Trends</h2>
      <table>
        <thead>
          <tr>
            <th>Course ID</th>
            <th>Average Rating</th>
            <th>Total Feedbacks</th>
          </tr>
        </thead>
        <tbody>
          {trends.map(t => (
            <tr key={t._id}>
              <td>{t._id}</td>
              <td>{t.average_rating.toFixed(2)}</td>
              <td>{t.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default FeedbackTrends
