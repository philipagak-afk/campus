
import { useEffect, useState } from 'react'
import {
  Flag,
  Search,
  RefreshCw,
  Eye,
  Trash2,
  Filter,
  X,
  Save,
  Clock,
  CheckCircle,
  AlertCircle,
  UserRound,
  Package,
} from 'lucide-react'
import api from '../services/api'

function AdminReports() {
  const [reports, setReports] = useState([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [reason, setReason] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedReport, setSelectedReport] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [newStatus, setNewStatus] = useState('pending')
  const [adminNote, setAdminNote] = useState('')

  const fetchReports = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/reports')

      setReports(response.data.reports || [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to retrieve reports.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReports()
  }, [])

  const filteredReports = reports.filter((report) => {
    const searchTerm = search.toLowerCase()

    const matchesSearch =
      report.reportedBy?.fullName?.toLowerCase().includes(searchTerm) ||
      report.reportedBy?.email?.toLowerCase().includes(searchTerm) ||
      report.reportedUser?.fullName?.toLowerCase().includes(searchTerm) ||
      report.reportedUser?.email?.toLowerCase().includes(searchTerm) ||
      report.reportedProduct?.title?.toLowerCase().includes(searchTerm) ||
      report.description?.toLowerCase().includes(searchTerm)

    const matchesStatus = !status || report.status === status
    const matchesReason = !reason || report.reason === reason

    return matchesSearch && matchesStatus && matchesReason
  })

  const openReport = (report) => {
    setSelectedReport(report)
    setNewStatus(report.status)
    setAdminNote(report.adminNote || '')
  }

  const handleUpdate = async (e) => {
    e.preventDefault()

    if (!selectedReport) return

    try {
      setSaving(true)
      setError('')

      const response = await api.put(
        `/reports/${selectedReport._id}`,
        {
          status: newStatus,
          adminNote,
        }
      )

      setReports((previousReports) =>
        previousReports.map((report) =>
          report._id === selectedReport._id
            ? response.data.report
            : report
        )
      )

      setSelectedReport(null)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update this report.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (report) => {
    const confirmed = window.confirm(
      'Are you sure you want to permanently delete this report?'
    )

    if (!confirmed) return

    try {
      setDeletingId(report._id)
      setError('')

      await api.delete(`/reports/${report._id}`)

      setReports((previousReports) =>
        previousReports.filter((item) => item._id !== report._id)
      )

      if (selectedReport?._id === report._id) {
        setSelectedReport(null)
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to delete this report.'
      )
    } finally {
      setDeletingId(null)
    }
  }

  const getStatusStyle = (reportStatus) => {
    if (reportStatus === 'pending') {
      return 'bg-yellow-50 text-yellow-700'
    }

    if (reportStatus === 'reviewed') {
      return 'bg-blue-50 text-blue-700'
    }

    if (reportStatus === 'resolved') {
      return 'bg-green-50 text-green-700'
    }

    return 'bg-gray-100 text-gray-600'
  }

  const getReasonLabel = (reportReason) => {
    return reportReason
      ?.split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ') || 'Unknown'
  }

  const pendingCount = reports.filter(
    (report) => report.status === 'pending'
  ).length

  const resolvedCount = reports.filter(
    (report) => report.status === 'resolved'
  ).length

  const dismissedCount = reports.filter(
    (report) => report.status === 'dismissed'
  ).length

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold text-indigo-600">
          CAMPUSCONNECT ADMINISTRATION
        </p>

        <h1 className="mt-2 text-3xl font-bold text-[#172554]">
          Report Management
        </h1>

        <p className="mt-2 text-gray-500">
          Review student reports and manage reported users and listings.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">
              Total Reports
            </p>
            <Flag size={22} className="text-indigo-600" />
          </div>
          <p className="mt-4 text-3xl font-bold text-[#172554]">
            {loading ? '...' : reports.length}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">
              Pending
            </p>
            <Clock size={22} className="text-yellow-600" />
          </div>
          <p className="mt-4 text-3xl font-bold text-[#172554]">
            {loading ? '...' : pendingCount}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">
              Resolved
            </p>
            <CheckCircle size={22} className="text-green-600" />
          </div>
          <p className="mt-4 text-3xl font-bold text-[#172554]">
            {loading ? '...' : resolvedCount}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">
              Dismissed
            </p>
            <AlertCircle size={22} className="text-gray-500" />
          </div>
          <p className="mt-4 text-3xl font-bold text-[#172554]">
            {loading ? '...' : dismissedCount}
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#172554]">
              All Reports
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {filteredReports.length} reports found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search reports..."
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:w-52"
              />
            </div>

            <div className="relative">
              <Filter
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-2.5 pl-9 pr-8 text-sm outline-none focus:border-indigo-500 sm:w-36"
              >
                <option value="">All statuses</option>
                <option value="pending">Pending</option>
                <option value="reviewed">Reviewed</option>
                <option value="resolved">Resolved</option>
                <option value="dismissed">Dismissed</option>
              </select>
            </div>

            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500 sm:w-44"
            >
              <option value="">All reasons</option>
              <option value="fraud">Fraud</option>
              <option value="fake-listing">Fake Listing</option>
              <option value="inappropriate-content">Inappropriate Content</option>
              <option value="harassment">Harassment</option>
              <option value="spam">Spam</option>
              <option value="other">Other</option>
            </select>

            <button
              onClick={fetchReports}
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
            Loading reports...
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="p-10 text-center">
            <Flag size={32} className="mx-auto text-gray-300" />
            <p className="mt-3 font-medium text-[#172554]">
              No reports found
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Reports will appear here when students submit them.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-6 py-4 font-semibold">Reported By</th>
                  <th className="px-6 py-4 font-semibold">Reported Item</th>
                  <th className="px-6 py-4 font-semibold">Reason</th>
                  <th className="px-6 py-4 font-semibold">Date</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredReports.map((report) => (
                  <tr key={report._id} className="transition hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-[#172554]">
                        {report.reportedBy?.fullName || 'Unknown user'}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {report.reportedBy?.email || ''}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      {report.reportedProduct ? (
                        <div className="flex items-center gap-2 text-sm text-gray-700">
                          <Package size={16} className="text-indigo-500" />
                          {report.reportedProduct.title}
                        </div>
                      ) : report.reportedUser ? (
                        <div className="flex items-center gap-2 text-sm text-gray-700">
                          <UserRound size={16} className="text-indigo-500" />
                          {report.reportedUser.fullName}
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400">
                          Not specified
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {getReasonLabel(report.reason)}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(report.createdAt).toLocaleDateString()}
                    </td>

                    <td className="px-6 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(report.status)}`}>
                        {report.status}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openReport(report)}
                          className="rounded-lg bg-indigo-50 p-2 text-indigo-600 transition hover:bg-indigo-100"
                          title="View report"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          onClick={() => handleDelete(report)}
                          disabled={deletingId === report._id}
                          className="rounded-lg bg-red-50 p-2 text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                          title="Delete report"
                        >
                          <Trash2 size={17} />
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

      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="text-xl font-bold text-[#172554]">
                  Report Details
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Review the report and record your decision.
                </p>
              </div>

              <button
                onClick={() => setSelectedReport(null)}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-gray-50 p-4">
                  <p className="text-xs font-medium uppercase text-gray-500">
                    Reported By
                  </p>
                  <p className="mt-2 font-semibold text-[#172554]">
                    {selectedReport.reportedBy?.fullName || 'Unknown user'}
                  </p>
                  <p className="mt-1 text-sm text-gray-500">
                    {selectedReport.reportedBy?.email || ''}
                  </p>
                </div>

                <div className="rounded-xl bg-gray-50 p-4">
                  <p className="text-xs font-medium uppercase text-gray-500">
                    Report Reason
                  </p>
                  <p className="mt-2 font-semibold text-[#172554]">
                    {getReasonLabel(selectedReport.reason)}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-gray-100 p-4">
                <p className="text-xs font-medium uppercase text-gray-500">
                  Reported User
                </p>
                <p className="mt-2 text-sm font-semibold text-[#172554]">
                  {selectedReport.reportedUser?.fullName || 'No user reported'}
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  {selectedReport.reportedUser?.email || ''}
                </p>
              </div>

              <div className="rounded-xl border border-gray-100 p-4">
                <p className="text-xs font-medium uppercase text-gray-500">
                  Reported Product
                </p>
                <p className="mt-2 text-sm font-semibold text-[#172554]">
                  {selectedReport.reportedProduct?.title || 'No product reported'}
                </p>
                {selectedReport.reportedProduct?.price !== undefined && (
                  <p className="mt-1 text-sm text-gray-500">
                    KSh {Number(selectedReport.reportedProduct.price).toLocaleString()}
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-gray-100 p-4">
                <p className="text-xs font-medium uppercase text-gray-500">
                  Description
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-700">
                  {selectedReport.description || 'No additional description provided.'}
                </p>
              </div>

              <form onSubmit={handleUpdate} className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#172554]">
                    Report Status
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  >
                    <option value="pending">Pending</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="resolved">Resolved</option>
                    <option value="dismissed">Dismissed</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#172554]">
                    Admin Note
                  </label>
                  <textarea
                    value={adminNote}
                    onChange={(e) => setAdminNote(e.target.value)}
                    rows={4}
                    maxLength={1000}
                    placeholder="Add an internal note about your investigation or decision..."
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                  <button
                    type="button"
                    onClick={() => setSelectedReport(null)}
                    className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
                  >
                    <Save size={16} />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminReports
