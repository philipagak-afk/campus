
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Plus,
  Package,
  Pencil,
  Trash2,
  Eye,
  MapPin,
  Tag,
  RefreshCw,
} from 'lucide-react'
import api from '../services/api'

function MyListings() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  const fetchMyListings = async () => {
    try {
      const response = await api.get('/products/my-listings')
      setProducts(response.data.products || [])
      setError('')
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to load your listings. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMyListings()
  }, [])

  const getStatusStyle = (status) => {
    if (status === 'available') {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200'
    }

    if (status === 'sold') {
      return 'bg-indigo-50 text-indigo-700 border-indigo-200'
    }

    return 'bg-slate-100 text-slate-600 border-slate-200'
  }

  const handleDelete = async (productId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this listing? This action cannot be undone.'
    )

    if (!confirmed) return

    try {
      setDeletingId(productId)

      await api.delete(`/products/${productId}`)

      setProducts((currentProducts) =>
        currentProducts.filter(
          (product) => product._id !== productId
        )
      )
    } catch (error) {
      alert(
        error.response?.data?.message ||
        'Unable to delete this listing.'
      )
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-8">

      {/* Page Heading */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[#172554]">
            My Listings
          </h1>

          <p className="text-slate-500 mt-2">
            Keep track of the products you have posted on CampusConnect.
          </p>
        </div>

        <Link
          to="/add-product"
          className="inline-flex items-center justify-center gap-2 bg-indigo-600 text-white px-5 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition shadow-md shadow-indigo-200"
        >
          <Plus size={19} />
          Add Product
        </Link>
      </section>

      {/* Listing Summary */}
      {!loading && !error && (
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">

          <div className="bg-white border border-indigo-100 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Total Listings
                </p>

                <p className="text-3xl font-bold text-[#172554] mt-2">
                  {products.length}
                </p>
              </div>

              <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                <Package size={24} />
              </div>
            </div>
          </div>

          <div className="bg-white border border-indigo-100 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Available
                </p>

                <p className="text-3xl font-bold text-emerald-600 mt-2">
                  {products.filter((product) => product.status === 'available').length}
                </p>
              </div>

              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Tag size={23} />
              </div>
            </div>
          </div>

          <div className="bg-white border border-indigo-100 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Sold
                </p>

                <p className="text-3xl font-bold text-indigo-600 mt-2">
                  {products.filter((product) => product.status === 'sold').length}
                </p>
              </div>

              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Package size={23} />
              </div>
            </div>
          </div>

        </section>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-9 h-9 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin" />

          <p className="text-sm text-slate-500">
            Loading your listings...
          </p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
          <p className="text-red-600 text-sm">
            {error}
          </p>

          <button
            onClick={() => {
              setLoading(true)
              fetchMyListings()
            }}
            className="inline-flex items-center gap-2 mt-4 bg-white border border-red-200 text-red-600 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-100 transition"
          >
            <RefreshCw size={15} />
            Try Again
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && products.length === 0 && (
        <div className="bg-white border border-indigo-100 rounded-2xl p-10 sm:p-14 text-center shadow-sm">
          <div className="w-20 h-20 mx-auto bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
            <Package size={38} />
          </div>

          <h2 className="text-xl font-bold text-[#172554] mt-6">
            No listings yet
          </h2>

          <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto">
            You haven't posted any products. Add your first listing and let other students discover what you're selling.
          </p>

          <Link
            to="/add-product"
            className="inline-flex items-center gap-2 mt-6 bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition"
          >
            <Plus size={18} />
            Add Your First Product
          </Link>
        </div>
      )}

      {/* Product Listings */}
      {!loading && !error && products.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-bold text-[#172554]">
                Your Products
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                Manage your active and past listings.
              </p>
            </div>

            <span className="text-sm text-slate-500">
              {products.length} {products.length === 1 ? 'item' : 'items'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {products.map((product) => (
              <div
                key={product._id}
                className="group bg-white border border-indigo-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition duration-200"
              >
                {/* Product Image */}
                <div className="relative h-52 bg-slate-100 overflow-hidden">
                  {product.images?.length > 0 ? (
                    <img
                      src={product.images[0].url}
                      alt={product.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-2">
                      <Package size={35} />
                      <span className="text-sm">
                        No image available
                      </span>
                    </div>
                  )}

                  <span
                    className={`absolute top-3 right-3 text-xs font-semibold px-3 py-1.5 rounded-full border capitalize ${getStatusStyle(product.status)}`}
                  >
                    {product.status}
                  </span>
                </div>

                {/* Product Information */}
                <div className="p-5 space-y-4">

                  <div>
                    <h3 className="font-bold text-lg text-[#172554] truncate">
                      {product.title}
                    </h3>

                    <p className="text-sm text-slate-500 mt-1">
                      {product.category?.name || 'Other'}
                    </p>
                  </div>

                  <p className="text-xl font-bold text-indigo-700">
                    KSh {Number(product.price).toLocaleString('en-KE')}
                  </p>

                  {product.location && (
                    <p className="flex items-center gap-2 text-sm text-slate-500">
                      <MapPin size={15} className="text-indigo-500 shrink-0" />
                      <span className="truncate">
                        {product.location}
                      </span>
                    </p>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2 pt-4 border-t border-slate-100">
                    <Link
                      to={`/products/${product._id}`}
                      className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 border border-indigo-200 rounded-xl text-sm font-semibold text-indigo-700 hover:bg-indigo-50 transition"
                    >
                      <Eye size={16} />
                      View
                    </Link>

                    <Link
                      to={`/edit-product/${product._id}`}
                      className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition"
                    >
                      <Pencil size={15} />
                      Edit
                    </Link>

                    <button
                      onClick={() => handleDelete(product._id)}
                      disabled={deletingId === product._id}
                      className="w-11 flex items-center justify-center bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition disabled:opacity-50"
                      title="Delete listing"
                      aria-label={`Delete ${product.title}`}
                    >
                      {deletingId === product._id ? (
                        <RefreshCw size={17} className="animate-spin" />
                      ) : (
                        <Trash2 size={17} />
                      )}
                    </button>
                  </div>

                </div>
              </div>
            ))}
          </div>
        </section>
      )}

    </div>
  )
}

export default MyListings
