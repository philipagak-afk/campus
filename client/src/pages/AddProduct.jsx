
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ImagePlus,
  X,
  Package,
  UploadCloud,
  CheckCircle2,
  Tag,
  MapPin,
} from 'lucide-react'
import api from '../services/api'

function AddProduct() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)

  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    condition: 'used',
    category: '',
    location: '',
  })

  const [categories, setCategories] = useState([])
  const [images, setImages] = useState([])
  const [loadingCategories, setLoadingCategories] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get('/categories')
        setCategories(response.data.categories || [])
      } catch (error) {
        setError(
          error.response?.data?.message ||
          'Unable to load product categories.'
        )
      } finally {
        setLoadingCategories(false)
      }
    }

    fetchCategories()
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }))
  }

  const handleImageChange = (event) => {
    const selectedFiles = Array.from(event.target.files || [])

    if (selectedFiles.length === 0) return

    const validFiles = selectedFiles.filter((file) =>
      file.type.startsWith('image/')
    )

    if (validFiles.length !== selectedFiles.length) {
      setError('Please select image files only.')
      event.target.value = ''
      return
    }

    if (images.length + validFiles.length > 5) {
      setError('You can only upload a maximum of 5 images.')
      event.target.value = ''
      return
    }

    setImages((currentImages) => [
      ...currentImages,
      ...validFiles,
    ])

    setError('')
    event.target.value = ''
  }

  const removeImage = (index) => {
    setImages((currentImages) =>
      currentImages.filter((_, imageIndex) => imageIndex !== index)
    )
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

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

    if (images.length === 0) {
      setError('Please upload at least one product image.')
      return
    }

    try {
      setSaving(true)

      const imageData = new FormData()

      images.forEach((image) => {
        imageData.append('images', image)
      })

      const uploadResponse = await api.post(
        '/upload/products',
        imageData
      )

      const uploadedImages = uploadResponse.data.images || []

      if (uploadedImages.length === 0) {
        throw new Error('No images were uploaded successfully.')
      }

      await api.post('/products', {
        title: form.title.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        condition: form.condition,
        category: form.category,
        location: form.location.trim(),
        images: uploadedImages,
      })

      navigate('/my-listings')
    } catch (error) {
      setError(
        error.response?.data?.message ||
        error.message ||
        'Unable to create your product. Please try again.'
      )
    } finally {
      setSaving(false)
    }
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
              Add Product
            </h1>

            <p className="text-slate-500 text-sm mt-1">
              Create a new listing for your campus community.
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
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
              Tell buyers what you're selling.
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
              placeholder="e.g. HP EliteBook Laptop"
              className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-[#172554] placeholder:text-slate-400"
            />
            <p className="text-xs text-slate-400 mt-2">
              Give your product a clear and descriptive name.
            </p>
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
              placeholder="Describe your product, its features and condition..."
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
              Set your price and choose where your product belongs.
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
              disabled={loadingCategories}
              className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 bg-white text-[#172554] disabled:bg-slate-100"
            >
              <option value="">
                {loadingCategories
                  ? 'Loading categories...'
                  : 'Select a category'}
              </option>

              {categories.map((category) => (
                <option key={category._id} value={category._id}>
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

        {/* Product Images */}
        <section className="space-y-5">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-[#172554]">
              Product Images
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Add clear pictures to help buyers see what you're selling.
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleImageChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex flex-col items-center justify-center gap-3 border-2 border-dashed border-indigo-200 bg-indigo-50/50 rounded-2xl p-8 sm:p-10 hover:bg-indigo-50 hover:border-indigo-400 transition"
          >
            <div className="w-14 h-14 rounded-2xl bg-white text-indigo-600 flex items-center justify-center shadow-sm">
              <UploadCloud size={29} />
            </div>

            <div className="text-center">
              <span className="block text-sm font-bold text-[#172554]">
                Click to select product images
              </span>

              <span className="block text-xs text-slate-500 mt-2">
                JPG, PNG or other image formats. Maximum 5 images.
              </span>
            </div>
          </button>

          {images.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-semibold text-[#172554]">
                  Selected Images
                </p>

                <span className="text-xs text-indigo-600 font-semibold">
                  {images.length} / 5
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                {images.map((image, index) => (
                  <div
                    key={`${image.name}-${index}`}
                    className="relative aspect-square rounded-xl overflow-hidden bg-slate-100 border border-indigo-100 group"
                  >
                    <img
                      src={URL.createObjectURL(image)}
                      alt={`Product preview ${index + 1}`}
                      className="w-full h-full object-cover"
                    />

                    {index === 0 && (
                      <span className="absolute bottom-0 left-0 right-0 bg-[#172554]/85 text-white text-[10px] text-center py-1.5 font-semibold">
                        Main Image
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-2 right-2 bg-white text-red-600 rounded-full p-1.5 shadow hover:bg-red-50 transition"
                      aria-label="Remove image"
                    >
                      <X size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <CheckCircle2 size={15} className="text-emerald-600" />
            {images.length} of 5 images selected.
          </div>
        </section>

        {/* Form Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-slate-100">
          <button
            type="submit"
            disabled={saving || loadingCategories}
            className="flex-1 bg-indigo-600 text-white py-3.5 rounded-xl font-semibold hover:bg-indigo-700 transition shadow-md shadow-indigo-200 disabled:opacity-50"
          >
            {saving ? 'Publishing Product...' : 'Publish Product'}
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

export default AddProduct
