
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Package, Pencil, Trash2 } from 'lucide-react'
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
      return 'bg-green-100 text-green-700'
    }

    if (status === 'sold') {
      return 'bg-blue-100 text-blue-700'
    }

    return 'bg-gray-100 text-gray-600'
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
          <h1 className="text-2xl font-bold text-gray-900">
            My Listings
          </h1>

          <p className="text-gray-500 mt-2">
            Manage the products you have posted on CampusConnect.
          </p>
        </div>

        <Link
          to="/add-product"
          className="inline-flex items-center justify-center gap-2 bg-gray-900 text-white px-5 py-3 rounded-lg font-semibold hover:bg-gray-800 transition"
        >
          <Plus size={18} />
          Add Product
        </Link>
      </section>

      {/* Listing Count */}
      {!loading && !error && (
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <p className="text-sm text-gray-500">
            Total listings
          </p>

          <p className="text-2xl font-bold text-gray-900 mt-1">
            {products.length}
          </p>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <p className="text-center text-gray-500 py-12">
          Loading your listings...
        </p>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-5 text-red-600">
          {error}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && products.length === 0 && (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
          <Package
            size={40}
            className="mx-auto text-gray-400"
          />

          <h2 className="text-lg font-semibold text-gray-900 mt-4">
            You haven't listed any products yet
          </h2>

          <p className="text-sm text-gray-500 mt-2">
            Start selling by adding your first product.
          </p>

          <Link
            to="/add-product"
            className="inline-block mt-5 bg-gray-900 text-white px-5 py-3 rounded-lg font-semibold hover:bg-gray-800 transition"
          >
            Add Your First Product
          </Link>
        </div>
      )}

      {/* Product Listings */}
      {!loading && !error && products.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {products.map((product) => (
            <div
              key={product._id}
              className="bg-white border border-gray-200 rounded-xl overflow-hidden"
            >
              <div className="h-48 bg-gray-100">
                {product.images?.length > 0 ? (
                  <img
                    src={product.images[0].url}
                    alt={product.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    No image available
                  </div>
                )}
              </div>

              <div className="p-5 space-y-4">

                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-semibold text-gray-900 truncate">
                    {product.title}
                  </h2>

                  <span
                    className={`shrink-0 text-xs font-semibold px-3 py-1 rounded-full capitalize ${getStatusStyle(product.status)}`}
                  >
                    {product.status}
                  </span>
                </div>

                <p className="text-xl font-bold text-gray-900">
                  KSh {Number(product.price).toLocaleString('en-KE')}
                </p>

                <p className="text-sm text-gray-500">
                  {product.category?.name || 'Other'}
                </p>

                <div className="flex gap-3 pt-2 border-t border-gray-100">
                  <Link
                    to={`/products/${product._id}`}
                    className="flex-1 text-center py-2 border border-gray-300 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    View
                  </Link>

                  <button
                    disabled
                    className="flex items-center justify-center gap-2 px-3 py-2 bg-gray-100 text-gray-400 rounded-lg text-sm font-semibold cursor-not-allowed"
                    title="Editing will be added in the next step"
                  >
                    <Pencil size={15} />
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(product._id)}
                    disabled={deletingId === product._id}
                    className="flex items-center justify-center px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition disabled:opacity-50"
                    title="Delete listing"
                    aria-label={`Delete ${product.title}`}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  )
}

export default MyListings
