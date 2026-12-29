
import { useEffect, useState } from 'react'
import api from '../services/api'

function Profile() {
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    university: '',
  })

  const [universities, setUniversities] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const [profileResponse, universityResponse] = await Promise.all([
          api.get('/auth/me'),
          api.get('/universities'),
        ])

        const user = profileResponse.data.user

        setFormData({
          fullName: user.fullName || '',
          phone: user.phone || '',
          university: user.university?._id || user.university || '',
        })

        setUniversities(universityResponse.data.universities || [])
      } catch (error) {
        setError('Unable to load your profile. Please refresh the page.')
      } finally {
        setLoading(false)
      }
    }

    fetchProfileData()
  }, [])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!formData.university) {
      setError('Please select your university.')
      return
    }

    setSaving(true)

    try {
      const response = await api.put('/auth/profile', formData)

      setSuccess(response.data.message || 'Profile updated successfully.')
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to update your profile. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <p className="text-gray-500">Loading your profile...</p>
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
        <p className="text-sm text-gray-500 mt-2">
          Manage your personal and university information.
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Full name
            </label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone number
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              University
            </label>
            <select
              name="university"
              value={formData.university}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select your university</option>

              {universities.map((university) => (
                <option key={university._id} value={university._id}>
                  {university.name}
                  {university.abbreviation
                    ? ` (${university.abbreviation})`
                    : ''}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
              {error}
            </p>
          )}

          {success && (
            <p className="text-sm text-green-600 bg-green-50 p-3 rounded-lg">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default Profile
