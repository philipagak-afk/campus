
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ImagePlus, X } from 'lucide-react'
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
    <div className="max-w-3xl mx-auto space-y-7">

      <div>
        <Link
          to="/my-listings"
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-gray-900 mb-5"
        >
          <ArrowLeft size={17} />
          Back to My Listings
        </Link>

        <h1 className="text-2xl font-bold text-gray-900">
          Add Product
        </h1>

        <p className="text-gray-500 mt-2">
          Create a new listing and make it available to other students.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-gray-200 rounded-xl p-5 sm:p-8 space-y-6"
      >

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-4 text-sm">
            {error}
          </div>
        )}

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
            placeholder="e.g. HP EliteBook Laptop"
            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-gray-900"
          />
        </div>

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
            placeholder="Describe your product..."
            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-gray-900 resize-y"
          />
        </div>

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
            placeholder="Enter price"
            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-gray-900"
          />
        </div>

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

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Category
          </label>

          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            required
            disabled={loadingCategories}
            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-gray-900 bg-white disabled:bg-gray-100"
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
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Location
          </label>

          <input
            type="text"
            name="location"
            value={form.location}
            onChange={handleChange}
            required
            placeholder="e.g. KCA University, Ruaraka"
            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-gray-900"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Product Images
          </label>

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
            className="w-full flex flex-col items-center justify-center gap-3 border-2 border-dashed border-gray-300 rounded-xl p-8 hover:bg-gray-50 transition"
          >
            <ImagePlus size={30} className="text-gray-400" />

            <span className="text-sm font-medium text-gray-700">
              Click to select product images
            </span>

            <span className="text-xs text-gray-500">
              Maximum 5 images
            </span>
          </button>

          {images.length > 0 && (
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-4">
              {images.map((image, index) => (
                <div
                  key={`${image.name}-${index}`}
                  className="relative h-32 rounded-lg overflow-hidden bg-gray-100"
                >
                  <img
                    src={URL.createObjectURL(image)}
                    alt={`Product preview ${index + 1}`}
                    className="w-full h-full object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-2 right-2 bg-white text-red-600 rounded-full p-1.5 shadow hover:bg-red-50"
                    aria-label="Remove image"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <p className="text-xs text-gray-500 mt-3">
            {images.length} of 5 images selected.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-5 border-t border-gray-200">
          <button
            type="submit"
            disabled={saving || loadingCategories}
            className="flex-1 bg-gray-900 text-white py-3 rounded-lg font-semibold hover:bg-gray-800 transition disabled:opacity-50"
          >
            {saving ? 'Publishing Product...' : 'Publish Product'}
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

export default AddProduct
