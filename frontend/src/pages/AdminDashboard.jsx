import React, { useEffect, useState } from 'react'
import api from '../api/axios'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'

const AdminDashboard = () => {
  const [stats, setStats] = useState({ total_feedback: 0, total_students: 0 })
  const navigate = useNavigate()

  const fetchStats = async () => {
    try {
      const res = await api.get('/admin/stats')
      setStats(res.data)
    } catch (err) {
      toast.error('Failed to fetch admin stats')
    }
  }

  useEffect(() => {
    fetchStats()
  }, [])

  return (
    <div className="container">
      <h2>Admin Dashboard</h2>
      <div>Total Students: {stats.total_students}</div>
      <div>Total Feedback: {stats.total_feedback}</div>

      <button onClick={() => navigate('/admin/students')}>Manage Students</button>
      <button onClick={() => navigate('/admin/courses')}>Manage Courses</button>
      <button onClick={() => navigate('/admin/feedback-trends')}>Feedback Trends</button>
      <button onClick={() => { localStorage.clear(); navigate('/') }}>Logout</button>
    </div>
  )
}

export default AdminDashboard
