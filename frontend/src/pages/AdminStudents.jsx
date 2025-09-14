import React, { useEffect, useState } from 'react'
import api from '../api/axios'
import { toast } from 'react-toastify'

const AdminStudents = () => {
  const [students, setStudents] = useState([])

  const fetchStudents = async () => {
    try {
      const res = await api.get('/admin/students')
      setStudents(res.data.students)
    } catch (err) {
      toast.error('Failed to fetch students')
    }
  }

  const toggleBlock = async (id) => {
    try {
      await api.post(`/admin/students/${id}/block`)
      toast.success('Student status updated')
      fetchStudents()
    } catch (err) {
      toast.error('Failed to update student')
    }
  }

  const deleteStudent = async (id) => {
    try {
      await api.delete(`/admin/students/${id}`)
      toast.success('Student deleted')
      fetchStudents()
    } catch (err) {
      toast.error('Failed to delete student')
    }
  }

  useEffect(() => {
    fetchStudents()
  }, [])

  return (
    <div className="container">
      <h2>Manage Students</h2>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Blocked</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.map(s => (
            <tr key={s._id}>
              <td>{s.name}</td>
              <td>{s.email}</td>
              <td>{s.is_blocked ? 'Yes' : 'No'}</td>
              <td>
                <button onClick={() => toggleBlock(s._id)}>{s.is_blocked ? 'Unblock' : 'Block'}</button>
                <button onClick={() => deleteStudent(s._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default AdminStudents
