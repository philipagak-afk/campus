
import { useEffect, useState } from 'react'
import {
  Users,
  Package,
  Tag,
  Flag,
  TrendingUp,
  RefreshCw,
} from 'lucide-react'
import api from '../services/api'

function AdminDashboard() {
  const [stats, setStats] = useState({
    users: 0,
    products: 0,
    categories: 0,
    reports: 0,
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchStats = async () => {
    try {
      setLoading(true)
      setError('')

      const [usersRes, productsRes, categoriesRes, reportsRes] =
        await Promise.all([
          api.get('/users'),
          api.get('/products?limit=1'),
          api.get('/categories'),
          api.get('/reports'),
        ])

      setStats({
        users: usersRes.data.count || 0,
        products: productsRes.data.totalProducts || 0,
        categories: categoriesRes.data.count || 0,
        reports: reportsRes.data.count || 0,
      })
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load admin dashboard statistics.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
  }, [])

  const cards = [
    {
      title: 'Total Users',
      value: stats.users,
      icon: Users,
    },
    {
      title: 'Available Products',
      value: stats.products,
      icon: Package,
    },
    {
      title: 'Categories',
      value: stats.categories,
      icon: Tag,
    },
    {
      title: 'Reports',
      value: stats.reports,
      icon: Flag,
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold text-indigo-600">
          CAMPUSCONNECT ADMINISTRATION
        </p>

        <h1 className="mt-2 text-3xl font-bold text-[#172554]">
          Admin Dashboard
        </h1>

        <p className="mt-2 text-gray-500">
          Monitor and manage your CampusConnect marketplace.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon

          return (
            <div
              key={card.title}
              className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                  {card.title}
                </p>

                <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                  <Icon size={21} />
                </div>
              </div>

              <p className="mt-5 text-3xl font-bold text-[#172554]">
                {loading ? '...' : card.value}
              </p>
            </div>
          )
        })}
      </div>

      <div className="rounded-2xl bg-gradient-to-r from-[#172554] to-[#4F46E5] p-7 text-white shadow-sm">
        <div className="flex items-center gap-3">
          <TrendingUp size={25} />

          <h2 className="text-xl font-semibold">
            Platform Overview
          </h2>
        </div>

        <p className="mt-3 max-w-2xl text-sm leading-6 text-indigo-100">
          Manage your marketplace, monitor activity and keep track
          of registered users and product listings.
        </p>

        <button
          onClick={fetchStats}
          disabled={loading}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50 disabled:opacity-60"
        >
          <RefreshCw size={16} />
          {loading ? 'Refreshing...' : 'Refresh Dashboard'}
        </button>
      </div>
    </div>
  )
}

export default AdminDashboard
