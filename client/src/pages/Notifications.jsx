
import { useEffect, useState } from 'react'
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  RefreshCw,
  MessageSquare,
  Package,
  Info,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

function Notifications() {
  const navigate = useNavigate()

  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionLoading, setActionLoading] = useState(false)

  const fetchNotifications = async () => {
    try {
      setLoading(true)

      const response = await api.get('/notifications')

      setNotifications(response.data.notifications || [])
      setUnreadCount(response.data.unreadCount || 0)
      setError('')
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to load notifications.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchNotifications()
  }, [])

  const displayedNotifications =
    filter === 'unread'
      ? notifications.filter((notification) => !notification.isRead)
      : notifications

  const formatDate = (date) => {
    if (!date) return ''

    return new Date(date).toLocaleString('en-KE', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getNotificationIcon = (type) => {
    if (type === 'new-message') {
      return MessageSquare
    }

    if (type === 'new-product' || type === 'product-update') {
      return Package
    }

    return Info
  }

  const handleMarkAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`)

      setNotifications((current) =>
        current.map((notification) =>
          notification._id === id
            ? { ...notification, isRead: true }
            : notification
        )
      )

      setUnreadCount((current) => Math.max(0, current - 1))
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to mark notification as read.'
      )
    }
  }

  const handleMarkAllAsRead = async () => {
    try {
      setActionLoading(true)

      await api.put('/notifications/read-all')

      setNotifications((current) =>
        current.map((notification) => ({
          ...notification,
          isRead: true,
        }))
      )

      setUnreadCount(0)
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to mark notifications as read.'
      )
    } finally {
      setActionLoading(false)
    }
  }

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this notification?'
    )

    if (!confirmed) return

    try {
      await api.delete(`/notifications/${id}`)

      const notification = notifications.find(
        (item) => item._id === id
      )

      setNotifications((current) =>
        current.filter((item) => item._id !== id)
      )

      if (notification && !notification.isRead) {
        setUnreadCount((current) => Math.max(0, current - 1))
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to delete notification.'
      )
    }
  }

  const handleDeleteAll = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to delete all notifications? This cannot be undone.'
    )

    if (!confirmed) return

    try {
      setActionLoading(true)

      await api.delete('/notifications/delete-all')

      setNotifications([])
      setUnreadCount(0)
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to delete notifications.'
      )
    } finally {
      setActionLoading(false)
    }
  }

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      await handleMarkAsRead(notification._id)
    }

    if (
      notification.type === 'new-message' &&
      notification.relatedConversation?._id
    ) {
      navigate('/messages')
      return
    }

    if (notification.relatedProduct?._id) {
      navigate(`/products/${notification.relatedProduct._id}`)
    }
  }

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[#172554]">
            Notifications
          </h1>

          <p className="text-sm text-slate-500 mt-2">
            Stay updated on activity across CampusConnect.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-3 rounded-xl">
          <Bell size={18} />

          <span className="text-sm font-semibold">
            {unreadCount} unread
          </span>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-4 text-sm flex items-center justify-between gap-3">
          <span>{error}</span>

          <button
            onClick={() => {
              setError('')
              fetchNotifications()
            }}
            className="font-semibold underline shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* Notification Controls */}
      <div className="bg-white border border-indigo-100 rounded-2xl p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">

          <div className="flex items-center gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
                filter === 'all'
                  ? 'bg-[#172554] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-indigo-50'
              }`}
            >
              All ({notifications.length})
            </button>

            <button
              onClick={() => setFilter('unread')}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
                filter === 'unread'
                  ? 'bg-[#172554] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-indigo-50'
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleMarkAllAsRead}
              disabled={unreadCount === 0 || actionLoading}
              className="inline-flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <CheckCheck size={16} />
              Mark all read
            </button>

            <button
              onClick={handleDeleteAll}
              disabled={notifications.length === 0 || actionLoading}
              className="inline-flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Trash2 size={16} />
              Delete all
            </button>
          </div>
        </div>
      </div>

      {/* Notifications List */}
      <div className="bg-white border border-indigo-100 rounded-2xl shadow-sm overflow-hidden">

        {loading ? (
          <div className="flex justify-center py-16">
            <RefreshCw size={24} className="animate-spin text-indigo-600" />
          </div>
        ) : displayedNotifications.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-500 flex items-center justify-center mx-auto">
              <Bell size={30} />
            </div>

            <h2 className="text-lg font-bold text-[#172554] mt-5">
              {filter === 'unread'
                ? 'You are all caught up'
                : 'No notifications yet'}
            </h2>

            <p className="text-sm text-slate-500 mt-2 max-w-sm mx-auto">
              {filter === 'unread'
                ? 'You have no unread notifications at the moment.'
                : 'Notifications about messages and other activity will appear here.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {displayedNotifications.map((notification) => {
              const Icon = getNotificationIcon(notification.type)

              return (
                <div
                  key={notification._id}
                  className={`p-4 sm:p-5 flex items-start gap-3 sm:gap-4 transition ${
                    !notification.isRead
                      ? 'bg-indigo-50/50'
                      : 'bg-white'
                  }`}
                >
                  <button
                    onClick={() => handleNotificationClick(notification)}
                    className="flex flex-1 min-w-0 items-start gap-3 sm:gap-4 text-left"
                  >
                    <div className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center ${
                      !notification.isRead
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'bg-slate-100 text-slate-500'
                    }`}>
                      <Icon size={20} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-sm text-[#172554]">
                          {notification.sender?.fullName
                            ? notification.sender.fullName
                            : 'CampusConnect'}
                        </p>

                        {!notification.isRead && (
                          <span className="w-2 h-2 rounded-full bg-indigo-600" />
                        )}
                      </div>

                      <p className="text-sm text-slate-600 mt-1">
                        {notification.message}
                      </p>

                      {notification.relatedProduct?.title && (
                        <p className="text-xs text-indigo-600 font-medium mt-2">
                          Product: {notification.relatedProduct.title}
                        </p>
                      )}

                      <p className="text-xs text-slate-400 mt-2">
                        {formatDate(notification.createdAt)}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    {!notification.isRead && (
                      <button
                        onClick={() => handleMarkAsRead(notification._id)}
                        title="Mark as read"
                        className="p-2 rounded-lg text-indigo-600 hover:bg-indigo-100 transition"
                      >
                        <Check size={17} />
                      </button>
                    )}

                    <button
                      onClick={() => handleDelete(notification._id)}
                      title="Delete notification"
                      className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

    </div>
  )
}

export default Notifications
