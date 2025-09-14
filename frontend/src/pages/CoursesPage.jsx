import React, { useEffect, useState } from 'react'
import api from '../api/axios'
import { toast } from 'react-toastify'

const CoursesPage = () => {
  const [courses, setCourses] = useState([])
  const [name, setName] = useState('')
  const [editingId, setEditingId] = useState(null)

  const fetchCourses = async () => {
    try {
      const res = await api.get('/courses')
      setCourses(res.data.courses)
    } catch (err) {
      toast.error('Failed to fetch courses')
    }
  }

  useEffect(() => {
    fetchCourses()
  }, [])

  const handleAddOrUpdate = async () => {
    try {
      if (editingId) {
        await api.put(`/courses/${editingId}`, { name })
        toast.success('Course updated')
      } else {
        await api.post('/courses', { name })
        toast.success('Course added')
      }
      setName('')
      setEditingId(null)
      fetchCourses()
    } catch (err) {
      toast.error('Failed to add/update course')
    }
  }

  const handleEdit = (course) => {
    setName(course.name)
    setEditingId(course._id)
  }

  const handleDelete = async (id) => {
    try {
      await api.delete(`/courses/${id}`)
      toast.success('Course deleted')
      fetchCourses()
    } catch (err) {
      toast.error('Failed to delete course')
    }
  }

  return (
    <div className="container">
      <h2>Manage Courses</h2>
      <input type="text" placeholder="Course Name" value={name} onChange={(e) => setName(e.target.value)} />
      <button onClick={handleAddOrUpdate}>{editingId ? 'Update' : 'Add'}</button>

      <ul>
        {courses.map(c => (
          <li key={c._id}>
            {c.name}
            <button onClick={() => handleEdit(c)}>Edit</button>
            <button onClick={() => handleDelete(c._id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default CoursesPage
