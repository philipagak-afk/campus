
import { useEffect, useState } from 'react'
import {
  Users,
  Search,
  RefreshCw,
  ShieldCheck,
  ShieldOff,
} from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

function AdminUsers() {
  const { user: currentUser } = useAuth()

  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const fetchUsers = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/users')
      setUsers(response.data.users || [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to retrieve users.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const handleStatusChange = async (selectedUser) => {
    const newStatus = !selectedUser.isActive

    try {
      setUpdatingId(selectedUser._id)
      setError('')
      setSuccess('')

      const response = await api.put(
        `/users/${selectedUser._id}/status`,
        { isActive: newStatus }
      )

      setUsers((previousUsers) =>
        previousUsers.map((item) =>
          item._id === selectedUser._id
            ? { ...item, isActive: newStatus }
            : item
        )
      )

      setSuccess(response.data.message)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update this user account.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const filteredUsers = users.filter((item) => {
    const searchValue = search.toLowerCase()

    return (
      item.fullName?.toLowerCase().includes(searchValue) ||
      item.email?.toLowerCase().includes(searchValue) ||
      item.university?.name?.toLowerCase().includes(searchValue)
    )
  })

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold text-indigo-600">
          CAMPUSCONNECT ADMINISTRATION
        </p>

        <h1 className="mt-2 text-3xl font-bold text-[#172554]">
          User Management
        </h1>

        <p className="mt-2 text-gray-500">
          View and manage accounts registered on CampusConnect.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">
              Total Users
            </p>
            <Users className="text-indigo-600" size={22} />
          </div>

          <p className="mt-4 text-3xl font-bold text-[#172554]">
            {loading ? '...' : users.length}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">
              Active Accounts
            </p>
            <ShieldCheck className="text-green-600" size={22} />
          </div>

          <p className="mt-4 text-3xl font-bold text-[#172554]">
            {loading
              ? '...'
              : users.filter((item) => item.isActive).length}
          </p>
        </div>
      </div>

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

      <div className="rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#172554]">
              Registered Users
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {filteredUsers.length} users found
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
                placeholder="Search users..."
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:w-64"
              />
            </div>

            <button
              onClick={fetchUsers}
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
            Loading users...
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-10 text-center">
            <Users size={32} className="mx-auto text-gray-300" />
            <p className="mt-3 font-medium text-[#172554]">
              No users found
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Try searching with a different name or email.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-6 py-4 font-semibold">User</th>
                  <th className="px-6 py-4 font-semibold">University</th>
                  <th className="px-6 py-4 font-semibold">Role</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 text-right font-semibold">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredUsers.map((item) => {
                  const isCurrentUser =
                    item._id === currentUser?._id

                  return (
                    <tr key={item._id} className="transition hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-[#172554]">
                          {item.fullName}
                          {isCurrentUser && (
                            <span className="ml-2 text-xs font-medium text-indigo-600">
                              You
                            </span>
                          )}
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                          {item.email}
                        </p>
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {item.university?.abbreviation ||
                          item.university?.name ||
                          'Not provided'}
                      </td>

                      <td className="px-6 py-4">
                        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold capitalize text-indigo-700">
                          {item.role}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            item.isActive
                              ? 'bg-green-50 text-green-700'
                              : 'bg-red-50 text-red-700'
                          }`}
                        >
                          {item.isActive ? 'Active' : 'Deactivated'}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-right">
                        {isCurrentUser || item.role === 'admin' ? (
                          <span className="text-xs text-gray-400">
                            Protected account
                          </span>
                        ) : (
                          <button
                            onClick={() => handleStatusChange(item)}
                            disabled={updatingId === item._id}
                            className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition disabled:opacity-60 ${
                              item.isActive
                                ? 'bg-red-50 text-red-600 hover:bg-red-100'
                                : 'bg-green-50 text-green-700 hover:bg-green-100'
                            }`}
                          >
                            {item.isActive ? (
                              <ShieldOff size={15} />
                            ) : (
                              <ShieldCheck size={15} />
                            )}

                            {updatingId === item._id
                              ? 'Updating...'
                              : item.isActive
                                ? 'Deactivate'
                                : 'Activate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminUsers
