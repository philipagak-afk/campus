
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, MapPin, User, Mail, Phone } from 'lucide-react'
import api from '../services/api'

function ProductDetails() {
  const { id } = useParams()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [activeImage, setActiveImage] = useState(0)

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await api.get(`/products/${id}`)
        setProduct(response.data.product)
      } catch (error) {
        setError(
          error.response?.data?.message ||
          'Unable to load product details.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchProduct()
  }, [id])

  if (loading) {
    return (
      <div className="py-20 text-center text-gray-500">
        Loading product details...
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-8 text-center">
        <h2 className="text-xl font-semibold text-gray-900">
          Product unavailable
        </h2>

        <p className="text-gray-500 mt-2">
          {error || 'This product could not be found.'}
        </p>

        <Link
          to="/products"
          className="inline-block mt-5 text-sm font-semibold text-gray-900 underline"
        >
          Back to marketplace
        </Link>
      </div>
    )
  }

  const images = product.images || []
  const seller = product.seller || {}
  const university = product.university || {}

  return (
    <div className="space-y-6">

      <Link
        to="/products"
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft size={18} />
        Back to marketplace
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* Product Images */}
        <section>
          <div className="h-80 md:h-[450px] bg-white border border-gray-200 rounded-xl overflow-hidden">
            {images.length > 0 ? (
              <img
                src={images[activeImage]?.url}
                alt={product.title}
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">
                No image available
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-3 mt-4 overflow-x-auto">
              {images.map((image, index) => (
                <button
                  key={image.publicId || index}
                  onClick={() => setActiveImage(index)}
                  className={`w-20 h-20 shrink-0 border-2 rounded-lg overflow-hidden ${
                    activeImage === index
                      ? 'border-gray-900'
                      : 'border-gray-200'
                  }`}
                >
                  <img
                    src={image.url}
                    alt={`${product.title} ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Product Information */}
        <section className="space-y-5">

          <div>
            <p className="text-sm text-gray-500">
              {product.category?.name || 'Other'}
            </p>

            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mt-2">
              {product.title}
            </h1>

            <p className="text-3xl font-bold text-gray-900 mt-4">
              KSh {Number(product.price).toLocaleString('en-KE')}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 text-sm">
            <span className="bg-gray-100 text-gray-700 px-3 py-2 rounded-lg">
              Condition: {product.condition || 'Not specified'}
            </span>

            <span className="bg-gray-100 text-gray-700 px-3 py-2 rounded-lg">
              Available
            </span>
          </div>

          <div className="border-t border-gray-200 pt-5">
            <h2 className="font-semibold text-gray-900">
              Product Description
            </h2>

            <p className="text-gray-600 leading-7 mt-3 whitespace-pre-line">
              {product.description || 'No description provided.'}
            </p>
          </div>

          <div className="border-t border-gray-200 pt-5 space-y-3">
            <h2 className="font-semibold text-gray-900">
              Product Location
            </h2>

            <div className="flex items-start gap-3 text-gray-600">
              <MapPin size={19} className="mt-1 shrink-0" />

              <div>
                <p>
                  {university.name || 'University not specified'}
                </p>

                {university.location && (
                  <p className="text-sm text-gray-500 mt-1">
                    {university.location}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Seller Information */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
            <h2 className="font-semibold text-gray-900">
              Seller Information
            </h2>

            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-gray-100 rounded-full flex items-center justify-center">
                <User size={21} className="text-gray-600" />
              </div>

              <div>
                <p className="font-semibold text-gray-900">
                  {seller.fullName || 'Student seller'}
                </p>

                <p className="text-xs text-gray-500">
                  CampusConnect seller
                </p>
              </div>
            </div>

            {seller.email && (
              <a
                href={`mailto:${seller.email}`}
                className="flex items-center gap-3 text-sm text-gray-600 hover:text-gray-900"
              >
                <Mail size={17} />
                {seller.email}
              </a>
            )}

            {seller.phone && (
              <a
                href={`tel:${seller.phone}`}
                className="flex items-center gap-3 text-sm text-gray-600 hover:text-gray-900"
              >
                <Phone size={17} />
                {seller.phone}
              </a>
            )}

            <a
              href={
                seller.email
                  ? `mailto:${seller.email}?subject=${encodeURIComponent(
                      `Enquiry about ${product.title}`
                    )}`
                  : seller.phone
                    ? `tel:${seller.phone}`
                    : undefined
              }
              className={`block w-full text-center py-3 rounded-lg font-semibold transition ${
                seller.email || seller.phone
                  ? 'bg-gray-900 text-white hover:bg-gray-800'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
              aria-disabled={!seller.email && !seller.phone}
            >
              Contact Seller
            </a>
          </div>

        </section>
      </div>
    </div>
  )
}

export default ProductDetails
