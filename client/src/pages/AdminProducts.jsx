
import { useEffect, useState } from 'react'
import {
  Package,
  Search,
  RefreshCw,
  Eye,
  Trash2,
  Filter,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import api from '../services/api'

function AdminProducts() {
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalProducts, setTotalProducts] = useState(0)
  const [deletingId, setDeletingId] = useState(null)

  const fetchProducts = async () => {
    try {
      setLoading(true)
      setError('')

      const params = new URLSearchParams({
        page,
        limit: 10,
      })

      if (search.trim()) params.append('search', search.trim())
      if (status) params.append('status', status)

      const response = await api.get(
        `/products/admin/all?${params.toString()}`
      )

      setProducts(response.data.products || [])
      setTotalPages(response.data.totalPages || 1)
      setTotalProducts(response.data.totalProducts || 0)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to retrieve product listings.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [page, status])

  const handleSearch = (e) => {
    e.preventDefault()
    setPage(1)
    fetchProducts()
  }

  const handleDelete = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${product.title}"?`
    )

    if (!confirmed) return

    try {
      setDeletingId(product._id)
      setError('')

      await api.delete(`/products/admin/${product._id}`)

      setProducts((previousProducts) =>
        previousProducts.filter((item) => item._id !== product._id)
      )

      setTotalProducts((previousTotal) => previousTotal - 1)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to delete this product.'
      )
    } finally {
      setDeletingId(null)
    }
  }

  const getStatusStyle = (productStatus) => {
    if (productStatus === 'available') {
      return 'bg-green-50 text-green-700'
    }

    if (productStatus === 'sold') {
      return 'bg-blue-50 text-blue-700'
    }

    return 'bg-gray-100 text-gray-600'
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold text-indigo-600">
          CAMPUSCONNECT ADMINISTRATION
        </p>

        <h1 className="mt-2 text-3xl font-bold text-[#172554]">
          Product Management
        </h1>

        <p className="mt-2 text-gray-500">
          Review and manage all marketplace listings.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">
              Total Listings
            </p>
            <Package size={22} className="text-indigo-600" />
          </div>

          <p className="mt-4 text-3xl font-bold text-[#172554]">
            {loading ? '...' : totalProducts}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">
              Displayed Listings
            </p>
            <Eye size={22} className="text-indigo-600" />
          </div>

          <p className="mt-4 text-3xl font-bold text-[#172554]">
            {loading ? '...' : products.length}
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
              All Listings
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {totalProducts} listings found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <form onSubmit={handleSearch} className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search listings..."
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:w-56"
              />
            </form>

            <div className="relative">
              <Filter
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value)
                  setPage(1)
                }}
                className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-2.5 pl-9 pr-8 text-sm outline-none focus:border-indigo-500 sm:w-40"
              >
                <option value="">All statuses</option>
                <option value="available">Available</option>
                <option value="sold">Sold</option>
                <option value="hidden">Hidden</option>
              </select>
            </div>

            <button
              onClick={fetchProducts}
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
            Loading product listings...
          </div>
        ) : products.length === 0 ? (
          <div className="p-10 text-center">
            <Package size={32} className="mx-auto text-gray-300" />
            <p className="mt-3 font-medium text-[#172554]">
              No listings found
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-6 py-4 font-semibold">Product</th>
                  <th className="px-6 py-4 font-semibold">Seller</th>
                  <th className="px-6 py-4 font-semibold">Category</th>
                  <th className="px-6 py-4 font-semibold">Price</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {products.map((product) => (
                  <tr key={product._id} className="transition hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                          {product.images?.[0]?.url ? (
                            <img
                              src={product.images[0].url}
                              alt={product.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Package className="m-auto mt-3 text-gray-400" size={22} />
                          )}
                        </div>

                        <div>
                          <p className="font-semibold text-[#172554]">
                            {product.title}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            {product.university?.abbreviation || 'No university'}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-gray-700">
                        {product.seller?.fullName || 'Unknown seller'}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {product.seller?.email || ''}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {product.category?.name || 'Uncategorized'}
                    </td>

                    <td className="px-6 py-4 text-sm font-semibold text-[#172554]">
                      KSh {Number(product.price).toLocaleString()}
                    </td>

                    <td className="px-6 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(product.status)}`}>
                        {product.status}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/products/${product._id}`}
                          className="rounded-lg bg-indigo-50 p-2 text-indigo-600 transition hover:bg-indigo-100"
                          title="View product"
                        >
                          <Eye size={17} />
                        </Link>

                        <button
                          onClick={() => handleDelete(product)}
                          disabled={deletingId === product._id}
                          className="rounded-lg bg-red-50 p-2 text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                          title="Delete product"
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

        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-gray-100 p-5">
            <p className="text-sm text-gray-500">
              Page {page} of {totalPages}
            </p>

            <div className="flex gap-2">
              <button
                onClick={() => setPage((previous) => previous - 1)}
                disabled={page === 1}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40"
              >
                Previous
              </button>

              <button
                onClick={() => setPage((previous) => previous + 1)}
                disabled={page === totalPages}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminProducts
