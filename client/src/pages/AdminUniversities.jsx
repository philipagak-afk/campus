
import { useEffect, useState } from 'react'
import {
  GraduationCap,
  Search,
  RefreshCw,
  Plus,
  Pencil,
  Power,
  X,
  Check,
  MapPin,
  Globe,
} from 'lucide-react'
import api from '../services/api'

function AdminUniversities() {
  const [universities, setUniversities] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [updatingId, setUpdatingId] = useState(null)

  const [formData, setFormData] = useState({
    name: '',
    abbreviation: '',
    location: '',
    type: 'university',
    website: '',
    logo: '',
  })

  const fetchUniversities = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/universities/admin/all')

      setUniversities(response.data.universities || [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to retrieve universities.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUniversities()
  }, [])

  const filteredUniversities = universities.filter((university) =>
    `${university.name} ${university.abbreviation} ${university.location}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const verifiedCount = universities.filter(
    (university) => university.isVerified
  ).length

  const inactiveCount = universities.length - verifiedCount

  const resetForm = () => {
    setFormData({
      name: '',
      abbreviation: '',
      location: '',
      type: 'university',
      website: '',
      logo: '',
    })

    setEditingId(null)
    setShowForm(false)
  }

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      if (editingId) {
        const response = await api.put(
          `/universities/${editingId}`,
          formData
        )

        setUniversities((previous) =>
          previous.map((university) =>
            university._id === editingId
              ? response.data.university
              : university
          )
        )

        setSuccess('University updated successfully.')
      } else {
        const response = await api.post(
          '/universities',
          formData
        )

        setUniversities((previous) =>
          [...previous, response.data.university].sort(
            (a, b) => a.name.localeCompare(b.name)
          )
        )

        setSuccess('University created successfully.')
      }

      resetForm()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to save university.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (university) => {
    setFormData({
      name: university.name || '',
      abbreviation: university.abbreviation || '',
      location: university.location || '',
      type: university.type || 'university',
      website: university.website || '',
      logo: university.logo || '',
    })

    setEditingId(university._id)
    setShowForm(true)
    setError('')
    setSuccess('')
  }

  const handleToggleStatus = async (university) => {
    const action = university.isVerified ? 'deactivate' : 'activate'

    const confirmed = window.confirm(
      `Are you sure you want to ${action} "${university.name}"?`
    )

    if (!confirmed) return

    try {
      setUpdatingId(university._id)
      setError('')
      setSuccess('')

      const response = await api.put(
        `/universities/${university._id}`,
        {
          isVerified: !university.isVerified,
        }
      )

      setUniversities((previous) =>
        previous.map((item) =>
          item._id === university._id
            ? response.data.university
            : item
        )
      )

      setSuccess(`University ${action}d successfully.`)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        `Unable to ${action} university.`
      )
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div className="space-y-8">

      {/* Page Heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-indigo-600">
            CAMPUSCONNECT ADMINISTRATION
          </p>

          <h1 className="mt-2 text-3xl font-bold text-[#172554]">
            University Management
          </h1>

          <p className="mt-2 text-gray-500">
            Add, update and manage universities and colleges on CampusConnect.
          </p>
        </div>

        <button
          onClick={() => {
            resetForm()
            setShowForm(true)
            setError('')
            setSuccess('')
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          <Plus size={18} />
          Add University
        </button>
      </div>

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-3">

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">
              Total Institutions
            </p>
            <GraduationCap size={22} className="text-indigo-600" />
          </div>

          <p className="mt-4 text-3xl font-bold text-[#172554]">
            {loading ? '...' : universities.length}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">
              Verified Institutions
            </p>
            <Check size={22} className="text-green-600" />
          </div>

          <p className="mt-4 text-3xl font-bold text-[#172554]">
            {loading ? '...' : verifiedCount}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">
              Deactivated Institutions
            </p>
            <Power size={22} className="text-gray-500" />
          </div>

          <p className="mt-4 text-3xl font-bold text-[#172554]">
            {loading ? '...' : inactiveCount}
          </p>
        </div>

      </div>

      {/* Messages */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* Add / Edit Form */}
      {showForm && (
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-[#172554]">
                {editingId ? 'Edit Institution' : 'Add Institution'}
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Enter the institution information below.
              </p>
            </div>

            <button
              onClick={resetForm}
              className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100"
              title="Close form"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            <div className="grid gap-5 sm:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Institution Name *
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="e.g. University of Nairobi"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Abbreviation
                </label>

                <input
                  type="text"
                  name="abbreviation"
                  value={formData.abbreviation}
                  onChange={handleChange}
                  placeholder="e.g. UON"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Location *
                </label>

                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Nairobi, Kenya"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Institution Type *
                </label>

                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="university">University</option>
                  <option value="college">College</option>
                  <option value="technical-institute">
                    Technical Institute
                  </option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Website
                </label>

                <input
                  type="url"
                  name="website"
                  value={formData.website}
                  onChange={handleChange}
                  placeholder="https://example.ac.ke"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Logo URL
                </label>

                <input
                  type="url"
                  name="logo"
                  value={formData.logo}
                  onChange={handleChange}
                  placeholder="https://example.com/logo.png"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Save Changes'
                    : 'Create Institution'}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>

          </form>
        </div>
      )}

      {/* Universities Table */}
      <div className="rounded-2xl border border-gray-100 bg-white shadow-sm">

        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h2 className="text-lg font-semibold text-[#172554]">
              All Institutions
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {filteredUniversities.length} institutions found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">

            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search institutions..."
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:w-56"
              />
            </div>

            <button
              onClick={fetchUniversities}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-[#172554] transition hover:bg-gray-50 disabled:opacity-60"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

          </div>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-gray-500">
            Loading institutions...
          </div>
        ) : filteredUniversities.length === 0 ? (
          <div className="p-10 text-center">
            <GraduationCap size={32} className="mx-auto text-gray-300" />

            <p className="mt-3 font-medium text-[#172554]">
              No institutions found
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Try another search or add a new institution.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">

              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-6 py-4 font-semibold">Institution</th>
                  <th className="px-6 py-4 font-semibold">Location</th>
                  <th className="px-6 py-4 font-semibold">Type</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredUniversities.map((university) => (
                  <tr
                    key={university._id}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-indigo-50">
                          {university.logo ? (
                            <img
                              src={university.logo}
                              alt={university.name}
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <GraduationCap
                              size={20}
                              className="text-indigo-500"
                            />
                          )}
                        </div>

                        <div>
                          <p className="font-semibold text-[#172554]">
                            {university.name}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {university.abbreviation || 'No abbreviation'}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin size={15} className="text-gray-400" />
                        {university.location}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-sm capitalize text-gray-600">
                      {university.type.replace('-', ' ')}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          university.isVerified
                            ? 'bg-green-50 text-green-700'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {university.isVerified ? 'Verified' : 'Deactivated'}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">

                        {university.website && (
                          <a
                            href={university.website}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-lg bg-gray-100 p-2 text-gray-600 transition hover:bg-gray-200"
                            title="Visit website"
                          >
                            <Globe size={17} />
                          </a>
                        )}

                        <button
                          onClick={() => handleEdit(university)}
                          className="rounded-lg bg-indigo-50 p-2 text-indigo-600 transition hover:bg-indigo-100"
                          title="Edit institution"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleToggleStatus(university)}
                          disabled={updatingId === university._id}
                          className={`rounded-lg p-2 transition disabled:opacity-50 ${
                            university.isVerified
                              ? 'bg-red-50 text-red-600 hover:bg-red-100'
                              : 'bg-green-50 text-green-600 hover:bg-green-100'
                          }`}
                          title={
                            university.isVerified
                              ? 'Deactivate institution'
                              : 'Activate institution'
                          }
                        >
                          <Power size={17} />
                        </button>

                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

      </div>
    </div>
  )
}

export default AdminUniversities
