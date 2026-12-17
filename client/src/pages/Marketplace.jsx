
import { useEffect, useState } from 'react'
import { Search, ChevronLeft, ChevronRight } from 'lucide-react'
import api from '../services/api'

const banners = [
  {
    title: 'Everything You Need for Campus',
    description: 'Discover affordable products from students around you.',
    button: 'Explore Products',
    background: 'bg-blue-900',
  },
  {
    title: 'Find Great Deals on Electronics',
    description: 'Shop laptops, phones, headphones and more.',
    button: 'Shop Electronics',
    background: 'bg-purple-900',
  },
  {
    title: 'Give Your Items a New Home',
    description: 'Sell what you no longer need to other students.',
    button: 'Start Selling',
    background: 'bg-emerald-900',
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

  // Fetch Products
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

  // Fetch Categories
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

  // Automatic Banner Movement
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

  // Filter Products
  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      !selectedCategory ||
      String(product.category?._id) === String(selectedCategory)

    const searchValue = searchTerm.toLowerCase().trim()

    const matchesSearch =
      (product.title || '').toLowerCase().includes(searchValue)

    return matchesCategory && matchesSearch
  })

  // Clear Search and Category Filters
  const clearFilters = () => {
    setSearchTerm('')
    setSelectedCategory('')
  }

  return (
    <div className="space-y-8">

      {/* Marketplace Heading */}
      <section>
        <h1 className="text-2xl font-bold text-gray-900">
          Discover Products
        </h1>

        <p className="text-gray-500 mt-2">
          Find what you need from students around your campus.
        </p>
      </section>

      {/* Search Bar */}
      <section>
        <div className="relative max-w-2xl">
          <Search
            size={20}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search for laptops, books, clothes..."
            className="w-full pl-12 pr-4 py-4 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
          />
        </div>
      </section>

      {/* Promotional Carousel */}
      <section
        className={`relative overflow-hidden rounded-2xl p-8 md:p-12 text-white transition-colors duration-500 ${currentBanner.background}`}
      >
        <div className="max-w-xl">
          <h2 className="text-2xl md:text-4xl font-bold">
            {currentBanner.title}
          </h2>

          <p className="mt-4 text-white/80">
            {currentBanner.description}
          </p>

          <button className="mt-6 bg-white text-gray-900 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition">
            {currentBanner.button}
          </button>
        </div>

        {/* Previous Button */}
        <button
          onClick={previousBanner}
          aria-label="Previous banner"
          className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 p-2 rounded-full"
        >
          <ChevronLeft size={22} />
        </button>

        {/* Next Button */}
        <button
          onClick={nextBanner}
          aria-label="Next banner"
          className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 p-2 rounded-full"
        >
          <ChevronRight size={22} />
        </button>

        {/* Carousel Indicators */}
        <div className="flex justify-center gap-2 mt-8">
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
      <section>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-gray-900">
            Browse Categories
          </h2>

          <button
            onClick={() => setSelectedCategory('')}
            className="text-sm font-semibold text-gray-600 hover:text-gray-900"
          >
            View All
          </button>
        </div>

        {categories.length === 0 ? (
          <p className="text-sm text-gray-500">
            No categories available yet.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((category) => (
              <button
                key={category._id}
                onClick={() => setSelectedCategory(category._id)}
                className={`border rounded-xl p-5 text-center transition-all duration-300 hover:shadow-md hover:-translate-y-1 ${
                  selectedCategory === category._id
                    ? 'bg-gray-900 text-white border-gray-900'
                    : 'bg-white border-gray-200 text-gray-800'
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
      <section>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Featured Products
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              Discover popular items from students.
            </p>
          </div>

          <button
            onClick={clearFilters}
            className="text-sm font-semibold text-gray-600 hover:text-gray-900"
          >
            View All
          </button>
        </div>

        {loading ? (
          <p className="text-gray-500 text-center py-10">
            Loading products...
          </p>
        ) : error ? (
          <p className="text-red-500 text-center py-10">
            {error}
          </p>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-10 text-center">
            <h3 className="font-semibold text-gray-900">
              No products found
            </h3>

            <p className="text-sm text-gray-500 mt-2">
              Try another search or select a different category.
            </p>

            <button
              onClick={clearFilters}
              className="mt-5 text-sm font-semibold text-gray-900 underline"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {filteredProducts.slice(0, 8).map((product) => (
              <div
                key={product._id}
                className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer"
              >
                <div className="h-40 bg-gray-100 overflow-hidden">
                  {product.images?.length > 0 ? (
                    <img
                      src={product.images[0].url}
                      alt={product.title}
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                      No image available
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 truncate">
                    {product.title}
                  </h3>

                  <p className="text-lg font-bold text-gray-900 mt-2">
                    KSh {Number(product.price).toLocaleString('en-KE')}
                  </p>

                  <p className="text-xs text-gray-500 mt-2">
                    {product.university?.abbreviation ||
                      product.university?.name ||
                      product.location ||
                      'Campus marketplace'}
                  </p>

                  <p className="text-xs text-gray-400 mt-1">
                    {product.category?.name || 'Other'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  )
}

export default Marketplace
