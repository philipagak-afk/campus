
import { useEffect, useState } from 'react'
import {
  Tags,
  Search,
  RefreshCw,
  Plus,
  Pencil,
  Power,
  X,
  Check,
} from 'lucide-react'
import api from '../services/api'

function AdminCategories() {
  const [categories, setCategories] = useState([])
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
    description: '',
    image: '',
  })

  const fetchCategories = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/categories/admin/all')

      setCategories(response.data.categories || [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to retrieve categories.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  const filteredCategories = categories.filter((category) =>
    `${category.name} ${category.description}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const activeCount = categories.filter(
    (category) => category.isActive
  ).length

  const inactiveCount = categories.length - activeCount

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      image: '',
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
          `/categories/${editingId}`,
          formData
        )

        setCategories((previous) =>
          previous.map((category) =>
            category._id === editingId
              ? response.data.category
              : category
          )
        )

        setSuccess('Category updated successfully.')
      } else {
        const response = await api.post(
          '/categories',
          formData
        )

        setCategories((previous) =>
          [...previous, response.data.category].sort(
            (a, b) => a.name.localeCompare(b.name)
          )
        )

        setSuccess('Category created successfully.')
      }

      resetForm()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to save category.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (category) => {
    setFormData({
      name: category.name || '',
      description: category.description || '',
      image: category.image || '',
    })

    setEditingId(category._id)
    setShowForm(true)
    setError('')
    setSuccess('')
  }

  const handleToggleStatus = async (category) => {
    const action = category.isActive ? 'deactivate' : 'activate'

    const confirmed = window.confirm(
      `Are you sure you want to ${action} "${category.name}"?`
    )

    if (!confirmed) return

    try {
      setUpdatingId(category._id)
      setError('')
      setSuccess('')

      const response = await api.put(
        `/categories/${category._id}`,
        {
          isActive: !category.isActive,
        }
      )

      setCategories((previous) =>
        previous.map((item) =>
          item._id === category._id
            ? response.data.category
            : item
        )
      )

      setSuccess(
        `Category ${action}d successfully.`
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
        `Unable to ${action} category.`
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
            Category Management
          </h1>

          <p className="mt-2 text-gray-500">
            Create and manage marketplace product categories.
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
          Add Category
        </button>
      </div>

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-3">

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">
              Total Categories
            </p>
            <Tags size={22} className="text-indigo-600" />
          </div>

          <p className="mt-4 text-3xl font-bold text-[#172554]">
            {loading ? '...' : categories.length}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">
              Active Categories
            </p>
            <Check size={22} className="text-green-600" />
          </div>

          <p className="mt-4 text-3xl font-bold text-[#172554]">
            {loading ? '...' : activeCount}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">
              Inactive Categories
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
                {editingId ? 'Edit Category' : 'Create Category'}
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Enter the category information below.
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

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Category Name *
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="e.g. Electronics"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Description
              </label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="3"
                placeholder="Describe what products belong in this category..."
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Image URL
              </label>

              <input
                type="url"
                name="image"
                value={formData.image}
                onChange={handleChange}
                placeholder="https://example.com/category-image.jpg"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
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
                    : 'Create Category'}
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

      {/* Categories Table */}
      <div className="rounded-2xl border border-gray-100 bg-white shadow-sm">

        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h2 className="text-lg font-semibold text-[#172554]">
              All Categories
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {filteredCategories.length} categories found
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
                placeholder="Search categories..."
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:w-56"
              />
            </div>

            <button
              onClick={fetchCategories}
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
            Loading categories...
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="p-10 text-center">
            <Tags size={32} className="mx-auto text-gray-300" />

            <p className="mt-3 font-medium text-[#172554]">
              No categories found
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Try another search or create a new category.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">

              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-6 py-4 font-semibold">Category</th>
                  <th className="px-6 py-4 font-semibold">Description</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredCategories.map((category) => (
                  <tr
                    key={category._id}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-indigo-50">
                          {category.image ? (
                            <img
                              src={category.image}
                              alt={category.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Tags size={20} className="text-indigo-500" />
                          )}
                        </div>

                        <p className="font-semibold text-[#172554]">
                          {category.name}
                        </p>
                      </div>
                    </td>

                    <td className="max-w-sm px-6 py-4 text-sm text-gray-600">
                      {category.description || 'No description'}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          category.isActive
                            ? 'bg-green-50 text-green-700'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {category.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">

                        <button
                          onClick={() => handleEdit(category)}
                          className="rounded-lg bg-indigo-50 p-2 text-indigo-600 transition hover:bg-indigo-100"
                          title="Edit category"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleToggleStatus(category)}
                          disabled={updatingId === category._id}
                          className={`rounded-lg p-2 transition disabled:opacity-50 ${
                            category.isActive
                              ? 'bg-red-50 text-red-600 hover:bg-red-100'
                              : 'bg-green-50 text-green-600 hover:bg-green-100'
                          }`}
                          title={
                            category.isActive
                              ? 'Deactivate category'
                              : 'Activate category'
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

export default AdminCategories
