import React, { useState, useEffect } from 'react'
import api from '../api/axios'
import { toast } from 'react-toastify'

const ProfilePage = () => {
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    dob: '',
    address: '',
  })
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')

  const fetchProfile = async () => {
    try {
      const res = await api.get('/students/me')
      setProfile(res.data)
    } catch (err) {
      toast.error('Failed to fetch profile')
    }
  }

  useEffect(() => {
    fetchProfile()
  }, [])

  const handleUpdateProfile = async () => {
    try {
      await api.put('/students/me', profile)
      toast.success('Profile updated')
    } catch (err) {
      toast.error('Failed to update profile')
    }
  }

  const handleChangePassword = async () => {
    try {
      await api.post('/students/me/change-password', { current_password: currentPassword, new_password: newPassword })
      toast.success('Password changed')
      setCurrentPassword('')
      setNewPassword('')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password')
    }
  }

  return (
    <div className="container">
      <h2>Profile</h2>
      <input type="text" placeholder="Name" value={profile.name} onChange={(e) => setProfile({...profile, name: e.target.value})} />
      <input type="email" placeholder="Email" value={profile.email} readOnly />
      <input type="text" placeholder="Phone" value={profile.phone} onChange={(e) => setProfile({...profile, phone: e.target.value})} />
      <input type="date" value={profile.dob} onChange={(e) => setProfile({...profile, dob: e.target.value})} />
      <input type="text" placeholder="Address" value={profile.address} onChange={(e) => setProfile({...profile, address: e.target.value})} />
      <button onClick={handleUpdateProfile}>Update Profile</button>

      <h3>Change Password</h3>
      <input type="password" placeholder="Current Password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
      <input type="password" placeholder="New Password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
      <button onClick={handleChangePassword}>Change Password</button>
    </div>
  )
}

export default ProfilePage
