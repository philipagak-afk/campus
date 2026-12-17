
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ImagePlus, X } from 'lucide-react'
import api from '../services/api'

function EditProduct() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    condition: 'used',
    category: '',
    location: '',
    status: 'available',
  })

  const [categories, setCategories] = useState([])
  const [existingImages, setExistingImages] = useState([])
  const [newImages, setNewImages] = useState([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchProductData = async () => {
      try {
        const [listingsResponse, categoriesResponse] =
          await Promise.all([
            api.get('/products/my-listings'),
            api.get('/categories'),
          ])

        const product = listingsResponse.data.products.find(
          (item) => item._id === id
        )

        if (!product) {
          setError('Product not found in your listings.')
          return
        }

        setCategories(categoriesResponse.data.categories || [])

        setForm({
          title: product.title || '',
          description: product.description || '',
          price: product.price?.toString() || '',
          condition: product.condition || 'used',
          category: product.category?._id || product.category || '',
          location: product.location || '',
          status: product.status || 'available',
        })

        setExistingImages(product.images || [])
      } catch (error) {
        setError(
          error.response?.data?.message ||
          'Unable to load product information.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchProductData()
  }, [id])

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }))
  }

  const handleImageChange = (event) => {
    const selectedFiles = Array.from(event.target.files || [])

    if (existingImages.length + newImages.length + selectedFiles.length > 5) {
      setError('You can only have a maximum of 5 product images.')
      event.target.value = ''
      return
    }

    const validFiles = selectedFiles.filter((file) =>
      file.type.startsWith('image/')
    )

    if (validFiles.length !== selectedFiles.length) {
      setError('Please select image files only.')
    } else {
      setError('')
    }

    setNewImages((currentImages) => [
      ...currentImages,
      ...validFiles,
    ])

    event.target.value = ''
  }

  const removeExistingImage = (index) => {
    setExistingImages((currentImages) =>
      currentImages.filter((_, imageIndex) => imageIndex !== index)
    )
  }

  const removeNewImage = (index) => {
    setNewImages((currentImages) =>
      currentImages.filter((_, imageIndex) => imageIndex !== index)
    )
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (existingImages.length + newImages.length > 5) {
      setError('You can only have a maximum of 5 product images.')
      return
    }

    if (!form.title.trim() || !form.description.trim()) {
      setError('Please complete all required fields.')
      return
    }

    if (!form.category) {
      setError('Please select a product category.')
      return
    }

    if (!form.location.trim()) {
      setError('Please enter the product location.')
      return
    }

    if (Number(form.price) < 0 || form.price === '') {
      setError('Please enter a valid product price.')
      return
    }

    try {
      setSaving(true)

      let uploadedImages = []

      // Upload newly selected images
      if (newImages.length > 0) {
        const imageData = new FormData()

        newImages.forEach((image) => {
          imageData.append('images', image)
        })

        const uploadResponse = await api.post(
          '/upload/products',
          imageData,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          }
        )

        uploadedImages = uploadResponse.data.images || []
      }

      // Keep existing images and add newly uploaded images
      const finalImages = [
        ...existingImages,
        ...uploadedImages,
      ]

      // Update the product
      await api.put(`/products/${id}`, {
        title: form.title.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        condition: form.condition,
        category: form.category,
        location: form.location.trim(),
        status: form.status,
        images: finalImages,
      })

      navigate('/my-listings')
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to update your product. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="py-16 text-center text-gray-500">
        Loading product information...
      </div>
    )
  }

  if (error && !form.title) {
    return (
      <div className="space-y-5">
        <Link
          to="/my-listings"
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft size={17} />
          Back to My Listings
        </Link>

        <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-5">
          {error}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto space-y-7">

      {/* Page Heading */}
      <div>
        <Link
          to="/my-listings"
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-gray-900 mb-5"
        >
          <ArrowLeft size={17} />
          Back to My Listings
        </Link>

        <h1 className="text-2xl font-bold text-gray-900">
          Edit Product
        </h1>

        <p className="text-gray-500 mt-2">
          Update your product information and listing details.
        </p>
      </div>

      {/* Edit Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-gray-200 rounded-xl p-5 sm:p-8 space-y-6"
      >

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-4 text-sm">
            {error}
          </div>
        )}

        {/* Product Title */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Product Title
          </label>

          <input
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
            maxLength={100}
            required
            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-gray-900"
            placeholder="Enter product title"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Description
          </label>

          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            maxLength={2000}
            rows={5}
            required
            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-gray-900 resize-y"
            placeholder="Describe your product..."
          />
        </div>

        {/* Price */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Price (KSh)
          </label>

          <input
            type="number"
            name="price"
            value={form.price}
            onChange={handleChange}
            min="0"
            step="0.01"
            required
            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-gray-900"
            placeholder="Enter price"
          />
        </div>

        {/* Condition */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Product Condition
          </label>

          <select
            name="condition"
            value={form.condition}
            onChange={handleChange}
            required
            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-gray-900 bg-white"
          >
            <option value="new">New</option>
            <option value="like-new">Like New</option>
            <option value="used">Used</option>
            <option value="fair">Fair</option>
          </select>
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Category
          </label>

          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            required
            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-gray-900 bg-white"
          >
            <option value="">Select a category</option>

            {categories.map((category) => (
              <option
                key={category._id}
                value={category._id}
              >
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {/* Location */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Location
          </label>

          <input
            type="text"
            name="location"
            value={form.location}
            onChange={handleChange}
            required
            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-gray-900"
            placeholder="e.g. KCA University, Ruaraka"
          />
        </div>

        {/* Listing Status */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Listing Status
          </label>

          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            required
            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-gray-900 bg-white"
          >
            <option value="available">Available</option>
            <option value="sold">Sold</option>
            <option value="hidden">Hidden</option>
          </select>

          <p className="text-xs text-gray-500 mt-2">
            Hidden products will not appear in the public marketplace.
          </p>
        </div>

        {/* Existing Images */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Current Product Images
          </label>

          {existingImages.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {existingImages.map((image, index) => (
                <div
                  key={image.publicId || index}
                  className="relative h-32 rounded-lg overflow-hidden bg-gray-100"
                >
                  <img
                    src={image.url}
                    alt={`Product ${index + 1}`}
                    className="w-full h-full object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => removeExistingImage(index)}
                    className="absolute top-2 right-2 bg-white text-red-600 rounded-full p-1.5 shadow hover:bg-red-50"
                    aria-label="Remove image"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">
              No existing images. You can upload new ones below.
            </p>
          )}
        </div>

        {/* New Images */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Add New Images
          </label>

          <label className="flex flex-col items-center justify-center gap-3 border-2 border-dashed border-gray-300 rounded-xl p-8 cursor-pointer hover:bg-gray-50 transition">
            <ImagePlus size={30} className="text-gray-400" />

            <span className="text-sm font-medium text-gray-700">
              Click to select product images
            </span>

            <span className="text-xs text-gray-500">
              Maximum 5 images in total
            </span>

            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageChange}
              className="hidden"
            />
          </label>

          {newImages.length > 0 && (
            <div className="mt-4 space-y-2">
              {newImages.map((image, index) => (
                <div
                  key={`${image.name}-${index}`}
                  className="flex items-center justify-between gap-3 bg-gray-50 border border-gray-200 rounded-lg p-3"
                >
                  <span className="text-sm text-gray-700 truncate">
                    {image.name}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeNewImage(index)}
                    className="text-red-600 hover:text-red-700 shrink-0"
                  >
                    <X size={17} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <p className="text-xs text-gray-500 mt-3">
            {existingImages.length + newImages.length} of 5 images selected.
          </p>
        </div>

        {/* Form Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-5 border-t border-gray-200">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 bg-gray-900 text-white py-3 rounded-lg font-semibold hover:bg-gray-800 transition disabled:opacity-50"
          >
            {saving ? 'Saving Changes...' : 'Save Changes'}
          </button>

          <Link
            to="/my-listings"
            className="flex-1 text-center border border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-50 transition"
          >
            Cancel
          </Link>
        </div>

      </form>
    </div>
  )
}

export default EditProduct
