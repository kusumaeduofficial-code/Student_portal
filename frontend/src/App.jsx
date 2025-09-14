import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import Dashboard from './pages/Dashboard'
import FeedbackPage from './pages/FeedbackPage'
import ProfilePage from './pages/ProfilePage'
import CoursesPage from './pages/CoursesPage'
import AdminDashboard from './pages/AdminDashboard'
import { ToastContainer } from 'react-toastify'

function App() {
  const isAuthenticated = !!localStorage.getItem('access_token')
  const role = localStorage.getItem('role')

  return (
    <>
      <ToastContainer />
      <Routes>
        <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" /> : <LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/dashboard" element={isAuthenticated ? <Dashboard /> : <Navigate to="/" />} />
        <Route path="/profile" element={isAuthenticated ? <ProfilePage /> : <Navigate to="/" />} />
        <Route path="/feedback" element={isAuthenticated ? <FeedbackPage /> : <Navigate to="/" />} />
        <Route path="/courses" element={isAuthenticated && role === 'admin' ? <CoursesPage /> : <Navigate to="/" />} />
        <Route path="/admin" element={isAuthenticated && role === 'admin' ? <AdminDashboard /> : <Navigate to="/" />} />
      </Routes>
    </>
  )
}

export default App
