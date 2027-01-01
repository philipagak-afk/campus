
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ImagePlus,
  X,
  Package,
  UploadCloud,
  CheckCircle2,
  Tag,
  MapPin,
  Images,
} from 'lucide-react'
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

    if (
      form.price === '' ||
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) < 0
    ) {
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
          imageData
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
      <div className="py-20 flex flex-col items-center justify-center gap-3">
        <div className="w-9 h-9 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin" />
        <p className="text-sm text-slate-500">
          Loading product information...
        </p>
      </div>
    )
  }

  if (error && !form.title) {
    return (
      <div className="max-w-3xl mx-auto space-y-5">
        <Link
          to="/my-listings"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-700 transition"
        >
          <ArrowLeft size={17} />
          Back to My Listings
        </Link>

        <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-5 text-sm">
          {error}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-7">

      {/* Page Heading */}
      <div>
        <Link
          to="/my-listings"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-700 transition mb-5"
        >
          <ArrowLeft size={17} />
          Back to My Listings
        </Link>

        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-indigo-100 text-indigo-700 rounded-2xl flex items-center justify-center">
            <Package size={25} />
          </div>

          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-[#172554]">
              Edit Product
            </h1>

            <p className="text-sm text-slate-500 mt-1">
              Update your product information and listing details.
            </p>
          </div>
        </div>
      </div>

      {/* Edit Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-indigo-100 rounded-2xl p-5 sm:p-8 shadow-sm space-y-8"
      >

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-4 text-sm">
            {error}
          </div>
        )}

        {/* Basic Information */}
        <section className="space-y-5">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-[#172554]">
              Basic Information
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Update the main details of your product.
            </p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#172554] mb-2">
              Product Title
            </label>

            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              maxLength={100}
              required
              placeholder="Enter product title"
              className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-[#172554] placeholder:text-slate-400"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#172554] mb-2">
              Description
            </label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              maxLength={2000}
              rows={5}
              required
              placeholder="Describe your product..."
              className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-y text-[#172554] placeholder:text-slate-400"
            />

            <p className="text-xs text-slate-400 mt-2">
              Maximum 2,000 characters.
            </p>
          </div>
        </section>

        {/* Pricing and Category */}
        <section className="space-y-5">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-[#172554]">
              Pricing and Category
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Manage your price, condition and product category.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-[#172554] mb-2">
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
                placeholder="Enter price"
                className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-[#172554] placeholder:text-slate-400"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#172554] mb-2">
                Product Condition
              </label>

              <select
                name="condition"
                value={form.condition}
                onChange={handleChange}
                required
                className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 bg-white text-[#172554]"
              >
                <option value="new">New</option>
                <option value="like-new">Like New</option>
                <option value="used">Used</option>
                <option value="fair">Fair</option>
              </select>
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-[#172554] mb-2">
              <Tag size={16} className="text-indigo-600" />
              Category
            </label>

            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              required
              className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 bg-white text-[#172554]"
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

          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-[#172554] mb-2">
              <MapPin size={16} className="text-indigo-600" />
              Location
            </label>

            <input
              type="text"
              name="location"
              value={form.location}
              onChange={handleChange}
              required
              placeholder="e.g. KCA University, Ruaraka"
              className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-[#172554] placeholder:text-slate-400"
            />
          </div>
        </section>

        {/* Listing Status */}
        <section className="space-y-4">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-[#172554]">
              Listing Status
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Choose whether your product should be visible in the marketplace.
            </p>
          </div>

          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            required
            className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 bg-white text-[#172554]"
          >
            <option value="available">Available</option>
            <option value="sold">Sold</option>
            <option value="hidden">Hidden</option>
          </select>

          <p className="text-xs text-slate-500">
            Hidden products will not appear in the public marketplace.
          </p>
        </section>

        {/* Current Images */}
        <section className="space-y-4">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#172554]">
              <Images size={19} className="text-indigo-600" />
              Current Product Images
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Remove any pictures you no longer want to display.
            </p>
          </div>

          {existingImages.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {existingImages.map((image, index) => (
                <div
                  key={image.publicId || index}
                  className="relative aspect-square rounded-xl overflow-hidden bg-slate-100 border border-indigo-100"
                >
                  <img
                    src={image.url}
                    alt={`Product ${index + 1}`}
                    className="w-full h-full object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => removeExistingImage(index)}
                    className="absolute top-2 right-2 bg-white text-red-600 rounded-full p-1.5 shadow hover:bg-red-50 transition"
                    aria-label="Remove image"
                  >
                    <X size={15} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-sm text-slate-500 text-center">
              No current images. You can upload new ones below.
            </div>
          )}
        </section>

        {/* Add New Images */}
        <section className="space-y-4">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-[#172554]">
              Add New Images
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Add more pictures to your listing.
            </p>
          </div>

          <label className="flex flex-col items-center justify-center gap-3 border-2 border-dashed border-indigo-200 bg-indigo-50/50 rounded-2xl p-8 sm:p-10 cursor-pointer hover:bg-indigo-50 hover:border-indigo-400 transition">
            <div className="w-14 h-14 rounded-2xl bg-white text-indigo-600 flex items-center justify-center shadow-sm">
              <UploadCloud size={29} />
            </div>

            <div className="text-center">
              <span className="block text-sm font-bold text-[#172554]">
                Click to select new images
              </span>

              <span className="block text-xs text-slate-500 mt-2">
                Image files only. Maximum 5 images in total.
              </span>
            </div>

            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageChange}
              className="hidden"
            />
          </label>

          {newImages.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#172554]">
                New Images
              </p>

              {newImages.map((image, index) => (
                <div
                  key={`${image.name}-${index}`}
                  className="flex items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center shrink-0">
                      <ImagePlus size={17} />
                    </div>

                    <span className="text-sm text-slate-700 truncate">
                      {image.name}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeNewImage(index)}
                    className="text-red-600 hover:text-red-700 shrink-0 p-1"
                    aria-label="Remove new image"
                  >
                    <X size={17} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="flex items-center gap-2">
              <CheckCircle2 size={15} className="text-emerald-600" />
              Images selected
            </span>

            <span className="font-semibold text-indigo-600">
              {existingImages.length + newImages.length} of 5
            </span>
          </div>
        </section>

        {/* Form Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-slate-100">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 bg-indigo-600 text-white py-3.5 rounded-xl font-semibold hover:bg-indigo-700 transition shadow-md shadow-indigo-200 disabled:opacity-50"
          >
            {saving ? 'Saving Changes...' : 'Save Changes'}
          </button>

          <Link
            to="/my-listings"
            className="flex-1 text-center border border-slate-200 text-slate-600 py-3.5 rounded-xl font-semibold hover:bg-slate-50 transition"
          >
            Cancel
          </Link>
        </div>

      </form>
    </div>
  )
}

export default EditProduct
