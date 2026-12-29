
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
  Star,
  Send,
} from 'lucide-react'
import api from '../services/api'

function ProductDetails() {
  const { id } = useParams()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [activeImage, setActiveImage] = useState(0)

  const [reviews, setReviews] = useState([])
  const [averageRating, setAverageRating] = useState(0)
  const [totalReviews, setTotalReviews] = useState(0)
  const [reviewsLoading, setReviewsLoading] = useState(false)

  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [submittingReview, setSubmittingReview] = useState(false)
  const [reviewError, setReviewError] = useState('')
  const [reviewSuccess, setReviewSuccess] = useState('')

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

  useEffect(() => {
    const fetchReviews = async () => {
      if (!product?.seller?._id) return

      try {
        setReviewsLoading(true)

        const response = await api.get(
          `/reviews/user/${product.seller._id}`
        )

        setReviews(response.data.reviews || [])
        setAverageRating(response.data.averageRating || 0)
        setTotalReviews(response.data.totalReviews || 0)
      } catch (error) {
        console.error('Unable to load seller reviews:', error)
      } finally {
        setReviewsLoading(false)
      }
    }

    fetchReviews()
  }, [product])

  const handleSubmitReview = async (e) => {
    e.preventDefault()

    if (!product?.seller?._id) return

    try {
      setSubmittingReview(true)
      setReviewError('')
      setReviewSuccess('')

      await api.post('/reviews', {
        reviewedUser: product.seller._id,
        product: product._id,
        rating,
        comment: comment.trim(),
      })

      setComment('')
      setRating(5)
      setReviewSuccess('Your review has been submitted successfully.')

      const response = await api.get(
        `/reviews/user/${product.seller._id}`
      )

      setReviews(response.data.reviews || [])
      setAverageRating(response.data.averageRating || 0)
      setTotalReviews(response.data.totalReviews || 0)
    } catch (error) {
      setReviewError(
        error.response?.data?.message ||
        'Unable to submit your review. Please try again.'
      )
    } finally {
      setSubmittingReview(false)
    }
  }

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
          to="/marketplace"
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

  const renderStars = (value, size = 17) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((number) => (
          <Star
            key={number}
            size={size}
            fill={number <= Math.round(value) ? 'currentColor' : 'none'}
            className={
              number <= Math.round(value)
                ? 'text-amber-400'
                : 'text-slate-300'
            }
          />
        ))}
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto space-y-7">

      {/* Back Navigation */}
      <Link
        to="/marketplace"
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

            {/* Seller Rating Summary */}
            <div className="bg-indigo-50 rounded-xl p-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#172554]">
                    Seller Rating
                  </p>

                  <div className="flex items-center gap-2 mt-2">
                    {renderStars(averageRating)}

                    <span className="font-bold text-[#172554]">
                      {averageRating.toFixed(1)}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 mt-1">
                    {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-3xl font-bold text-indigo-700">
                    {averageRating.toFixed(1)}
                  </p>
                  <p className="text-xs text-slate-500">
                    out of 5
                  </p>
                </div>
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

      {/* Seller Reviews */}
      <section className="bg-white border border-indigo-100 rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
        <div>
          <h2 className="text-xl font-bold text-[#172554]">
            Seller Reviews
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            See what other buyers think about this seller.
          </p>
        </div>

        {reviewsLoading ? (
          <p className="text-sm text-slate-500 py-5">
            Loading reviews...
          </p>
        ) : reviews.length === 0 ? (
          <div className="bg-indigo-50 rounded-xl p-6 text-center">
            <Star size={30} className="text-indigo-400 mx-auto" />

            <h3 className="font-semibold text-[#172554] mt-3">
              No reviews yet
            </h3>

            <p className="text-sm text-slate-500 mt-1">
              This seller hasn't received any reviews yet.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {reviews.map((review) => (
              <div
                key={review._id}
                className="border-b border-slate-100 pb-5 last:border-0 last:pb-0"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                      <User size={20} />
                    </div>

                    <div>
                      <p className="font-semibold text-[#172554] text-sm">
                        {review.reviewer?.fullName || 'CampusConnect user'}
                      </p>

                      <p className="text-xs text-slate-400 mt-1">
                        {new Date(review.createdAt).toLocaleDateString('en-KE', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>

                  {renderStars(review.rating, 15)}
                </div>

                {review.product?.title && (
                  <p className="text-xs text-indigo-600 mt-3">
                    Product: {review.product.title}
                  </p>
                )}

                {review.comment && (
                  <p className="text-sm text-slate-600 leading-6 mt-3">
                    {review.comment}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Write a Review */}
      <section className="bg-white border border-indigo-100 rounded-2xl p-6 md:p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
            <Star size={23} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-[#172554]">
              Write a Review
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Share your experience with this seller.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmitReview} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-[#172554] mb-3">
              Your Rating
            </label>

            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((number) => (
                <button
                  key={number}
                  type="button"
                  onClick={() => setRating(number)}
                  aria-label={`Rate ${number} out of 5`}
                  className="transition hover:scale-110"
                >
                  <Star
                    size={30}
                    fill={number <= rating ? 'currentColor' : 'none'}
                    className={
                      number <= rating
                        ? 'text-amber-400'
                        : 'text-slate-300'
                    }
                  />
                </button>
              ))}

              <span className="text-sm text-slate-500 ml-2">
                {rating} out of 5
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="review-comment"
              className="block text-sm font-semibold text-[#172554] mb-2"
            >
              Your Comment
            </label>

            <textarea
              id="review-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              maxLength={1000}
              rows={4}
              placeholder="Tell others about your experience with this seller..."
              className="w-full border border-indigo-100 rounded-xl p-4 text-sm text-[#172554] outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-y"
            />

            <p className="text-xs text-slate-400 text-right mt-1">
              {comment.length}/1000 characters
            </p>
          </div>

          {reviewError && (
            <div className="bg-red-50 border border-red-100 rounded-xl p-3 text-sm text-red-600">
              {reviewError}
            </div>
          )}

          {reviewSuccess && (
            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-sm text-emerald-700">
              {reviewSuccess}
            </div>
          )}

          <button
            type="submit"
            disabled={submittingReview}
            className="inline-flex items-center justify-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
          >
            <Send size={16} />
            {submittingReview ? 'Submitting...' : 'Submit Review'}
          </button>
        </form>

        <p className="text-xs text-slate-400 mt-4">
          You cannot review yourself or submit another review for the same product.
        </p>
      </section>

    </div>
  )
}

export default ProductDetails
