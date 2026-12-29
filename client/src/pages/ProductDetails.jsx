
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  User,
  Mail,
  Phone,
  Package,
  ShieldCheck,
  Tag,
} from 'lucide-react'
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
      <div className="bg-white border border-indigo-100 rounded-2xl py-20 text-center text-slate-500">
        Loading product details...
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="bg-white border border-indigo-100 rounded-2xl p-10 text-center max-w-2xl mx-auto">
        <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-500 flex items-center justify-center mx-auto">
          <Package size={30} />
        </div>

        <h2 className="text-xl font-bold text-[#172554] mt-5">
          Product unavailable
        </h2>

        <p className="text-slate-500 mt-2">
          {error || 'This product could not be found.'}
        </p>

        <Link
          to="/products"
          className="inline-flex items-center gap-2 mt-6 bg-indigo-600 text-white px-5 py-3 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition"
        >
          <ArrowLeft size={17} />
          Back to marketplace
        </Link>
      </div>
    )
  }

  const images = product.images || []
  const seller = product.seller || {}
  const university = product.university || {}

  return (
    <div className="max-w-7xl mx-auto space-y-7">

      {/* Back Navigation */}
      <Link
        to="/products"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-700 transition"
      >
        <ArrowLeft size={18} />
        Back to marketplace
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">

        {/* Product Images */}
        <section className="space-y-4">
          <div className="relative h-80 md:h-[480px] bg-white border border-indigo-100 rounded-3xl overflow-hidden shadow-sm">
            {images.length > 0 ? (
              <img
                src={images[activeImage]?.url}
                alt={product.title}
                className="w-full h-full object-contain p-3"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-indigo-300 gap-3">
                <Package size={55} strokeWidth={1.3} />
                <span className="text-sm">No image available</span>
              </div>
            )}

            <div className="absolute top-5 left-5 bg-white/95 text-indigo-700 px-3 py-1.5 rounded-full text-xs font-bold shadow-sm">
              {product.category?.name || 'Other'}
            </div>
          </div>

          {/* Image Thumbnails */}
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {images.map((image, index) => (
                <button
                  key={image.publicId || index}
                  onClick={() => setActiveImage(index)}
                  className={`w-20 h-20 shrink-0 bg-white border-2 rounded-xl overflow-hidden transition ${
                    activeImage === index
                      ? 'border-indigo-600 shadow-md'
                      : 'border-indigo-100 hover:border-indigo-300'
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
        <section className="space-y-6">

          {/* Title and Price */}
          <div className="bg-white border border-indigo-100 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 uppercase tracking-wide">
              <Tag size={15} />
              {product.category?.name || 'Other'}
            </div>

            <h1 className="text-2xl md:text-3xl font-bold text-[#172554] mt-3 leading-tight">
              {product.title}
            </h1>

            <p className="text-3xl md:text-4xl font-bold text-indigo-700 mt-5">
              KSh {Number(product.price).toLocaleString('en-KE')}
            </p>

            <div className="flex flex-wrap gap-3 mt-6">
              <span className="bg-indigo-50 text-indigo-700 px-3 py-2 rounded-lg text-xs font-semibold">
                Condition: {product.condition || 'Not specified'}
              </span>

              <span className="bg-emerald-50 text-emerald-700 px-3 py-2 rounded-lg text-xs font-semibold">
                {product.status === 'sold' ? 'Sold' : 'Available'}
              </span>
            </div>
          </div>

          {/* Product Description */}
          <div className="bg-white border border-indigo-100 rounded-2xl p-6 shadow-sm">
            <h2 className="font-bold text-[#172554] text-lg">
              Product Description
            </h2>

            <p className="text-slate-600 leading-7 mt-4 whitespace-pre-line text-sm">
              {product.description || 'No description provided.'}
            </p>
          </div>

          {/* Product Location */}
          <div className="bg-white border border-indigo-100 rounded-2xl p-6 shadow-sm">
            <h2 className="font-bold text-[#172554] text-lg mb-4">
              Product Location
            </h2>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <MapPin size={20} />
              </div>

              <div>
                <p className="font-semibold text-[#172554]">
                  {university.name || 'University not specified'}
                </p>

                <p className="text-sm text-slate-500 mt-1">
                  {university.location || product.location || 'Location not specified'}
                </p>
              </div>
            </div>
          </div>

          {/* Seller Information */}
          <div className="bg-white border border-indigo-100 rounded-2xl p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-[#172554] text-lg">
                Seller Information
              </h2>

              <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full">
                <ShieldCheck size={14} />
                Campus seller
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-indigo-100 text-indigo-700 rounded-2xl flex items-center justify-center shrink-0">
                <User size={27} />
              </div>

              <div>
                <p className="font-bold text-[#172554]">
                  {seller.fullName || 'Student seller'}
                </p>

                <p className="text-sm text-slate-500 mt-1">
                  CampusConnect seller
                </p>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-4">
              {seller.email && (
                <a
                  href={`mailto:${seller.email}`}
                  className="flex items-center gap-3 text-sm text-slate-600 hover:text-indigo-700 transition break-all"
                >
                  <Mail size={18} className="text-indigo-500 shrink-0" />
                  {seller.email}
                </a>
              )}

              {seller.phone && (
                <a
                  href={`tel:${seller.phone}`}
                  className="flex items-center gap-3 text-sm text-slate-600 hover:text-indigo-700 transition"
                >
                  <Phone size={18} className="text-indigo-500 shrink-0" />
                  {seller.phone}
                </a>
              )}
            </div>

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
              className={`flex items-center justify-center gap-2 w-full py-3.5 rounded-xl font-semibold text-sm transition ${
                seller.email || seller.phone
                  ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md shadow-indigo-200'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
              aria-disabled={!seller.email && !seller.phone}
            >
              Contact Seller
              <ArrowRight size={18} />
            </a>
          </div>

        </section>
      </div>
    </div>
  )
}

export default ProductDetails
