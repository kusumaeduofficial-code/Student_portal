import React from 'react'
import { useNavigate } from 'react-router-dom'

const Dashboard = () => {
  const navigate = useNavigate()

  return (
    <div className="container">
      <h2>Student Dashboard</h2>
      <button onClick={() => navigate('/feedback')}>My Feedback</button>
      <button onClick={() => navigate('/profile')}>Profile</button>
      <button onClick={() => { localStorage.clear(); navigate('/') }}>Logout</button>
    </div>
  )
}

export default Dashboard
