
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  ShoppingBag,
  SlidersHorizontal,
  Package,
  Heart,
} from 'lucide-react'
import api from '../services/api'

const banners = [
  {
    title: 'Everything You Need for Campus',
    description: 'Discover affordable products from students around you.',
    button: 'Explore Products',
    background: 'from-[#172554] via-[#263B86] to-[#4F46E5]',
    link: '#products',
  },
  {
    title: 'Find Great Deals on Electronics',
    description: 'Shop laptops, phones, headphones and more.',
    button: 'Shop Electronics',
    background: 'from-[#312E81] via-[#4338CA] to-[#6366F1]',
    link: '#categories',
  },
  {
    title: 'Give Your Items a New Home',
    description: 'Sell what you no longer need to other students.',
    button: 'Start Selling',
    background: 'from-[#172554] via-[#1E40AF] to-[#2563EB]',
    link: '/add-product',
  },
]

function Marketplace() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [categories, setCategories] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('')
  const [searchTerm, setSearchTerm] = useState('')

  const [activeBanner, setActiveBanner] = useState(0)

  const [favouriteIds, setFavouriteIds] = useState([])
  const [favouritesLoading, setFavouritesLoading] = useState(true)
  const [updatingFavourite, setUpdatingFavourite] = useState([])

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.get('/products')
        setProducts(response.data.products || [])
      } catch (error) {
        setError('Unable to load products. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get('/categories')
        setCategories(response.data.categories || [])
      } catch (error) {
        console.error('Unable to load categories:', error)
      }
    }

    fetchCategories()
  }, [])

  useEffect(() => {
    const fetchFavourites = async () => {
      try {
        const response = await api.get('/favourites')

        const ids = (response.data.favourites || [])
          .filter((favourite) => favourite.product)
          .map((favourite) => favourite.product._id)

        setFavouriteIds(ids)
      } catch (error) {
        console.error('Unable to load favourites:', error)
      } finally {
        setFavouritesLoading(false)
      }
    }

    fetchFavourites()
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveBanner((current) => (current + 1) % banners.length)
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  const nextBanner = () => {
    setActiveBanner((current) => (current + 1) % banners.length)
  }

  const previousBanner = () => {
    setActiveBanner((current) =>
      current === 0 ? banners.length - 1 : current - 1
    )
  }

  const currentBanner = banners[activeBanner]

  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      !selectedCategory ||
      String(product.category?._id) === String(selectedCategory)

    const searchValue = searchTerm.toLowerCase().trim()

    const matchesSearch =
      (product.title || '').toLowerCase().includes(searchValue)

    return matchesCategory && matchesSearch
  })

  const clearFilters = () => {
    setSearchTerm('')
    setSelectedCategory('')
  }

  const handleToggleFavourite = async (e, productId) => {
    e.preventDefault()
    e.stopPropagation()

    if (updatingFavourite.includes(productId)) return

    setUpdatingFavourite((current) => [...current, productId])

    const isFavourite = favouriteIds.includes(productId)

    try {
      if (isFavourite) {
        await api.delete(`/favourites/${productId}`)

        setFavouriteIds((current) =>
          current.filter((id) => id !== productId)
        )
      } else {
        await api.post('/favourites', { productId })

        setFavouriteIds((current) => [...current, productId])
      }
    } catch (error) {
      alert(
        error.response?.data?.message ||
        'Unable to update favourites. Please try again.'
      )
    } finally {
      setUpdatingFavourite((current) =>
        current.filter((id) => id !== productId)
      )
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-9">

      {/* Marketplace Heading */}
      <section className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-700 bg-indigo-100 px-3 py-1.5 rounded-full mb-3">
            <ShoppingBag size={14} />
            CAMPUS MARKETPLACE
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-[#172554]">
            Discover Products
          </h1>

          <p className="text-slate-500 mt-2">
            Find what you need from students around your campus.
          </p>
        </div>

        <Link
          to="/add-product"
          className="inline-flex items-center justify-center gap-2 bg-indigo-600 text-white px-5 py-3 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition shadow-md shadow-indigo-200"
        >
          <Package size={18} />
          Sell an Item
        </Link>
      </section>

      {/* Search Bar */}
      <section>
        <div className="relative max-w-3xl">
          <Search
            size={21}
            className="absolute left-5 top-1/2 -translate-y-1/2 text-indigo-400"
          />

          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search for laptops, books, clothes..."
            className="w-full pl-14 pr-5 py-4 bg-white border border-indigo-100 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm text-[#172554] placeholder:text-slate-400"
          />
        </div>
      </section>

      {/* Promotional Carousel */}
      <section
        className={`relative overflow-hidden rounded-3xl bg-gradient-to-r ${currentBanner.background} p-8 md:p-12 text-white shadow-lg shadow-indigo-900/10 min-h-[280px] flex flex-col justify-between`}
      >
        <div className="relative z-10 max-w-xl">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-3 py-1.5 text-xs font-medium mb-5">
            CampusConnect Deals
          </div>

          <h2 className="text-2xl md:text-4xl font-bold tracking-tight leading-tight">
            {currentBanner.title}
          </h2>

          <p className="mt-4 text-white/80 leading-relaxed max-w-md">
            {currentBanner.description}
          </p>

          {currentBanner.link === '/add-product' ? (
            <Link
              to={currentBanner.link}
              className="inline-flex items-center gap-2 mt-7 bg-indigo-100 text-indigo-950 px-6 py-3 rounded-xl font-semibold text-sm hover:bg-white transition"
            >
              {currentBanner.button}
              <ArrowRight size={17} />
            </Link>
          ) : (
            <a
              href={currentBanner.link}
              className="inline-flex items-center gap-2 mt-7 bg-indigo-100 text-indigo-950 px-6 py-3 rounded-xl font-semibold text-sm hover:bg-white transition"
            >
              {currentBanner.button}
              <ArrowRight size={17} />
            </a>
          )}
        </div>

        <div className="absolute -right-20 -top-24 w-80 h-80 rounded-full bg-white/10" />
        <div className="absolute right-20 -bottom-40 w-80 h-80 rounded-full border-[40px] border-white/5" />

        <button
          onClick={previousBanner}
          aria-label="Previous banner"
          className="absolute left-3 md:left-5 top-1/2 -translate-y-1/2 bg-white/15 hover:bg-white/30 p-2.5 rounded-full transition z-20"
        >
          <ChevronLeft size={22} />
        </button>

        <button
          onClick={nextBanner}
          aria-label="Next banner"
          className="absolute right-3 md:right-5 top-1/2 -translate-y-1/2 bg-white/15 hover:bg-white/30 p-2.5 rounded-full transition z-20"
        >
          <ChevronRight size={22} />
        </button>

        <div className="relative z-10 flex justify-center gap-2 mt-8">
          {banners.map((banner, index) => (
            <button
              key={banner.title}
              onClick={() => setActiveBanner(index)}
              aria-label={`Show banner ${index + 1}`}
              className={`h-2 rounded-full transition-all ${
                activeBanner === index
                  ? 'w-8 bg-white'
                  : 'w-2 bg-white/50'
              }`}
            />
          ))}
        </div>
      </section>

      {/* Product Categories */}
      <section id="categories">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-bold text-[#172554]">
              Browse Categories
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Find products by category.
            </p>
          </div>

          <button
            onClick={() => setSelectedCategory('')}
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
          >
            View All
          </button>
        </div>

        {categories.length === 0 ? (
          <div className="bg-white border border-indigo-100 rounded-2xl p-6 text-sm text-slate-500">
            No categories available yet.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {categories.map((category) => (
              <button
                key={category._id}
                onClick={() => setSelectedCategory(category._id)}
                className={`border rounded-2xl p-4 min-h-20 text-center transition-all duration-200 hover:shadow-md hover:-translate-y-1 ${
                  selectedCategory === category._id
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-200'
                    : 'bg-white border-indigo-100 text-[#172554] hover:border-indigo-300'
                }`}
              >
                <span className="font-semibold text-sm">
                  {category.name}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Featured Products */}
      <section id="products">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-xl font-bold text-[#172554]">
              Featured Products
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Discover products listed by students.
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-slate-500">
            <SlidersHorizontal size={16} />
            {filteredProducts.length} products found
          </div>
        </div>

        {loading ? (
          <div className="bg-white border border-indigo-100 rounded-2xl text-slate-500 text-center py-16">
            Loading products...
          </div>
        ) : error ? (
          <div className="bg-white border border-red-100 rounded-2xl text-red-500 text-center py-16">
            {error}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white border border-indigo-100 rounded-2xl p-10 text-center">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-500 flex items-center justify-center mx-auto">
              <Search size={28} />
            </div>

            <h3 className="font-bold text-[#172554] mt-4">
              No products found
            </h3>

            <p className="text-sm text-slate-500 mt-2">
              Try another search or select a different category.
            </p>

            <button
              onClick={clearFilters}
              className="mt-5 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {filteredProducts.slice(0, 8).map((product) => {
              const isFavourite = favouriteIds.includes(product._id)
              const isUpdating = updatingFavourite.includes(product._id)

              return (
                <div
                  key={product._id}
                  className="group relative bg-white border border-indigo-100 rounded-2xl overflow-hidden hover:shadow-xl hover:shadow-indigo-900/5 hover:-translate-y-1 transition-all duration-300"
                >
                  <Link
                    to={`/products/${product._id}`}
                    className="block"
                  >
                    <div className="h-40 sm:h-48 bg-indigo-50 overflow-hidden relative">
                      {product.images?.length > 0 ? (
                        <img
                          src={product.images[0].url}
                          alt={product.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-indigo-300 gap-2">
                          <Package size={32} strokeWidth={1.5} />
                          <span className="text-xs">No image available</span>
                        </div>
                      )}

                      <div className="absolute top-3 left-3 bg-white/95 text-indigo-700 text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm">
                        {product.category?.name || 'Other'}
                      </div>
                    </div>

                    <div className="p-4">
                      <h3 className="font-semibold text-[#172554] truncate group-hover:text-indigo-600 transition">
                        {product.title}
                      </h3>

                      <p className="text-lg font-bold text-indigo-700 mt-2">
                        KSh {Number(product.price).toLocaleString('en-KE')}
                      </p>

                      <p className="text-xs text-slate-500 mt-2 truncate">
                        {product.university?.abbreviation ||
                          product.university?.name ||
                          product.location ||
                          'Campus marketplace'}
                      </p>

                      <div className="border-t border-slate-100 mt-4 pt-3 flex items-center justify-between">
                        <span className="text-xs text-slate-400">
                          View details
                        </span>
                        <ArrowRight size={16} className="text-indigo-500 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </Link>

                  {/* Favourite Button */}
                  <button
                    type="button"
                    onClick={(e) => handleToggleFavourite(e, product._id)}
                    disabled={isUpdating || favouritesLoading}
                    aria-label={
                      isFavourite
                        ? 'Remove from favourites'
                        : 'Add to favourites'
                    }
                    title={
                      isFavourite
                        ? 'Remove from favourites'
                        : 'Add to favourites'
                    }
                    className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-white/95 shadow-md flex items-center justify-center text-slate-500 hover:text-red-500 transition disabled:opacity-50"
                  >
                    <Heart
                      size={19}
                      fill={isFavourite ? 'currentColor' : 'none'}
                      className={isFavourite ? 'text-red-500' : ''}
                    />
                  </button>
                </div>
              )
            })}
          </div>
        )}

      </section>

    </div>
  )
}

export default Marketplace
