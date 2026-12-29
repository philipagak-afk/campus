
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Heart,
  Package,
  Trash2,
  Eye,
  MapPin,
  RefreshCw,
} from 'lucide-react'
import api from '../services/api'

function Favourites() {
  const [favourites, setFavourites] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [removingId, setRemovingId] = useState(null)

  const fetchFavourites = async () => {
    try {
      const response = await api.get('/favourites')
      setFavourites(response.data.favourites || [])
      setError('')
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to load your favourites. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchFavourites()
  }, [])

  const handleRemove = async (productId) => {
    const confirmed = window.confirm(
      'Remove this product from your favourites?'
    )

    if (!confirmed) return

    try {
      setRemovingId(productId)

      await api.delete(`/favourites/${productId}`)

      setFavourites((current) =>
        current.filter(
          (favourite) => favourite.product?._id !== productId
        )
      )
    } catch (error) {
      alert(
        error.response?.data?.message ||
        'Unable to remove this favourite.'
      )
    } finally {
      setRemovingId(null)
    }
  }

  // Only show favourites whose products still exist.
  const savedProducts = favourites.filter(
    (favourite) => favourite.product
  )

  return (
    <div className="space-y-8">

      {/* Page Heading */}
      <section>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center">
            <Heart size={25} />
          </div>

          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-[#172554]">
              My Favourites
            </h1>

            <p className="text-slate-500 text-sm mt-1">
              Products you've saved for later.
            </p>
          </div>
        </div>
      </section>

      {/* Favourites Count */}
      {!loading && !error && (
        <div className="bg-white border border-indigo-100 rounded-2xl p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500">
              Saved Products
            </p>

            <p className="text-3xl font-bold text-[#172554] mt-1">
              {savedProducts.length}
            </p>
          </div>

          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
            <Heart size={24} />
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-9 h-9 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin" />

          <p className="text-sm text-slate-500">
            Loading your favourites...
          </p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
          <p className="text-sm text-red-600">
            {error}
          </p>

          <button
            onClick={() => {
              setLoading(true)
              fetchFavourites()
            }}
            className="inline-flex items-center gap-2 mt-4 bg-white border border-red-200 text-red-600 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-100 transition"
          >
            <RefreshCw size={15} />
            Try Again
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && savedProducts.length === 0 && (
        <div className="bg-white border border-indigo-100 rounded-2xl p-10 sm:p-14 text-center shadow-sm">
          <div className="w-20 h-20 mx-auto bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
            <Heart size={38} />
          </div>

          <h2 className="text-xl font-bold text-[#172554] mt-6">
            No favourites yet
          </h2>

          <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto">
            You haven't saved any products yet. Browse the marketplace and save products you're interested in.
          </p>

          <Link
            to="/marketplace"
            className="inline-flex items-center gap-2 mt-6 bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition"
          >
            <Package size={18} />
            Explore Marketplace
          </Link>
        </div>
      )}

      {/* Favourite Products */}
      {!loading && !error && savedProducts.length > 0 && (
        <section>
          <h2 className="text-lg font-bold text-[#172554] mb-5">
            Saved Products
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {savedProducts.map((favourite) => {
              const product = favourite.product
              const productId = product._id

              return (
                <div
                  key={favourite._id}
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

                    <div className="absolute top-3 right-3 bg-white/95 text-red-500 w-9 h-9 rounded-full flex items-center justify-center shadow-sm">
                      <Heart size={19} fill="currentColor" />
                    </div>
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

                    {product.description && (
                      <p className="text-sm text-slate-600 line-clamp-2">
                        {product.description}
                      </p>
                    )}

                    {product.location && (
                      <p className="flex items-center gap-2 text-sm text-slate-500">
                        <MapPin size={15} className="text-indigo-500 shrink-0" />
                        <span className="truncate">
                          {product.location}
                        </span>
                      </p>
                    )}

                    <div className="flex gap-2 pt-4 border-t border-slate-100">
                      <Link
                        to={`/products/${productId}`}
                        className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition"
                      >
                        <Eye size={16} />
                        View Product
                      </Link>

                      <button
                        onClick={() => handleRemove(productId)}
                        disabled={removingId === productId}
                        className="w-11 flex items-center justify-center bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition disabled:opacity-50"
                        title="Remove from favourites"
                        aria-label={`Remove ${product.title} from favourites`}
                      >
                        {removingId === productId ? (
                          <RefreshCw size={17} className="animate-spin" />
                        ) : (
                          <Trash2 size={17} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}

    </div>
  )
}

export default Favourites
