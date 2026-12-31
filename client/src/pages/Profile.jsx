
import { useEffect, useRef, useState } from 'react'
import {
  UserRound,
  Phone,
  GraduationCap,
  Save,
  CheckCircle2,
  Camera,
  ImagePlus,
} from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

function Profile() {
  const { setUser } = useAuth()
  const fileInputRef = useRef(null)

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    university: '',
    profilePicture: '',
  })

  const [universities, setUniversities] = useState([])
  const [selectedImage, setSelectedImage] = useState(null)
  const [preview, setPreview] = useState('')

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingPicture, setUploadingPicture] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const [profileResponse, universityResponse] = await Promise.all([
          api.get('/auth/me'),
          api.get('/universities'),
        ])

        const user = profileResponse.data.user

        setFormData({
          fullName: user.fullName || '',
          phone: user.phone || '',
          university: user.university?._id || user.university || '',
          profilePicture: user.profilePicture || '',
        })

        setUser((previousUser) => ({
          ...previousUser,
          ...user,
        }))

        setUniversities(universityResponse.data.universities || [])
      } catch (error) {
        setError('Unable to load your profile. Please refresh the page.')
      } finally {
        setLoading(false)
      }
    }

    fetchProfileData()
  }, [setUser])

  useEffect(() => {
    if (!selectedImage) {
      setPreview('')
      return
    }

    const imageUrl = URL.createObjectURL(selectedImage)
    setPreview(imageUrl)

    return () => URL.revokeObjectURL(imageUrl)
  }, [selectedImage])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })

    setError('')
    setSuccess('')
  }

  const handleImageChange = (e) => {
    const file = e.target.files?.[0]

    if (!file) return

    setError('')
    setSuccess('')

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.')
      e.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must not exceed 5 MB.')
      e.target.value = ''
      return
    }

    setSelectedImage(file)
  }

  const handlePictureUpload = async () => {
    if (!selectedImage) {
      setError('Please select an image first.')
      return
    }

    setUploadingPicture(true)
    setError('')
    setSuccess('')

    try {
      const imageData = new FormData()
      imageData.append('image', selectedImage)

      const uploadResponse = await api.post(
        '/upload/profile',
        imageData
      )

      const profilePicture = uploadResponse.data.profilePicture

      const response = await api.put('/auth/profile', {
        profilePicture,
      })

      setFormData((previousData) => ({
        ...previousData,
        profilePicture: response.data.user.profilePicture,
      }))

      setUser((previousUser) => ({
        ...previousUser,
        profilePicture: response.data.user.profilePicture,
      }))

      setSelectedImage(null)

      setSuccess('Profile picture updated successfully.')
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to upload your profile picture. Please try again.'
      )
    } finally {
      setUploadingPicture(false)

      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!formData.university) {
      setError('Please select your university.')
      return
    }

    setSaving(true)

    try {
      const response = await api.put('/auth/profile', {
        fullName: formData.fullName,
        phone: formData.phone,
        university: formData.university,
      })

      setUser((previousUser) => ({
        ...previousUser,
        ...response.data.user,
      }))

      setSuccess(response.data.message || 'Profile updated successfully.')
    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to update your profile. Please try again.'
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
          Loading your profile...
        </p>
      </div>
    )
  }

  const displayedPicture = preview || formData.profilePicture

  return (
    <div className="max-w-4xl mx-auto space-y-7">

      {/* Page Heading */}
      <div>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-indigo-100 text-indigo-700 rounded-2xl flex items-center justify-center">
            <UserRound size={25} />
          </div>

          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-[#172554]">
              My Profile
            </h1>

            <p className="text-sm text-slate-500 mt-1">
              Manage your personal and university information.
            </p>
          </div>
        </div>
      </div>

      {/* Profile Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[#172554] to-indigo-700 rounded-2xl p-6 sm:p-8 text-white">
        <div className="relative z-10 flex items-center gap-4">

          <div className="w-20 h-20 rounded-2xl bg-white/15 border border-white/20 overflow-hidden flex items-center justify-center shrink-0">
            {displayedPicture ? (
              <img
                src={displayedPicture}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            ) : (
              <UserRound size={38} />
            )}
          </div>

          <div>
            <p className="text-indigo-200 text-sm font-medium">
              Your CampusConnect Account
            </p>

            <h2 className="text-xl sm:text-2xl font-bold mt-1">
              {formData.fullName || 'Your Profile'}
            </h2>

            <p className="text-sm text-indigo-100 mt-1">
              Keep your information up to date.
            </p>
          </div>
        </div>

        <div className="absolute -right-10 -top-16 w-56 h-56 rounded-full bg-white/5" />
        <div className="absolute -right-4 -bottom-24 w-48 h-48 rounded-full bg-white/5" />
      </div>

      {/* Profile Picture */}
      <div className="bg-white border border-indigo-100 rounded-2xl p-5 sm:p-8 shadow-sm">

        <div className="border-b border-slate-100 pb-5 mb-6">
          <h2 className="text-lg font-bold text-[#172554]">
            Profile Picture
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Choose a picture that represents you on CampusConnect.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-6">

          <div className="w-28 h-28 rounded-full border-4 border-indigo-100 overflow-hidden bg-indigo-50 flex items-center justify-center shrink-0">
            {displayedPicture ? (
              <img
                src={displayedPicture}
                alt="Profile preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <UserRound size={48} className="text-indigo-400" />
            )}
          </div>

          <div className="flex-1 text-center sm:text-left space-y-3">

            <div>
              <p className="font-semibold text-[#172554]">
                Upload your photo
              </p>

              <p className="text-xs text-slate-500 mt-1">
                JPG, PNG or other image formats. Maximum size: 5 MB.
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />

            <div className="flex flex-wrap justify-center sm:justify-start gap-3">

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-indigo-200 text-indigo-700 font-semibold text-sm hover:bg-indigo-50 transition"
              >
                <Camera size={17} />
                Choose Photo
              </button>

              {selectedImage && (
                <button
                  type="button"
                  onClick={handlePictureUpload}
                  disabled={uploadingPicture}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700 transition disabled:opacity-50"
                >
                  <ImagePlus size={17} />
                  {uploadingPicture ? 'Uploading...' : 'Upload Photo'}
                </button>
              )}

            </div>

            {selectedImage && (
              <p className="text-xs text-indigo-600">
                Selected: {selectedImage.name}
              </p>
            )}

          </div>
        </div>
      </div>

      {/* Profile Form */}
      <div className="bg-white border border-indigo-100 rounded-2xl p-5 sm:p-8 shadow-sm">

        <div className="border-b border-slate-100 pb-5 mb-6">
          <h2 className="text-lg font-bold text-[#172554]">
            Personal Information
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Update the details associated with your account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Full Name */}
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-[#172554] mb-2">
              <UserRound size={16} className="text-indigo-600" />
              Full Name
            </label>

            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              required
              placeholder="Enter your full name"
              className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-[#172554] placeholder:text-slate-400"
            />
          </div>

          {/* Phone Number */}
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-[#172554] mb-2">
              <Phone size={16} className="text-indigo-600" />
              Phone Number
            </label>

            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter your phone number"
              className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-[#172554] placeholder:text-slate-400"
            />

            <p className="text-xs text-slate-400 mt-2">
              Buyers can use your contact information when communicating about your listings.
            </p>
          </div>

          {/* University */}
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-[#172554] mb-2">
              <GraduationCap size={17} className="text-indigo-600" />
              University
            </label>

            <select
              name="university"
              value={formData.university}
              onChange={handleChange}
              required
              className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white text-[#172554]"
            >
              <option value="">Select your university</option>

              {universities.map((university) => (
                <option key={university._id} value={university._id}>
                  {university.name}
                  {university.abbreviation
                    ? ` (${university.abbreviation})`
                    : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-start gap-2 text-sm text-red-600 bg-red-50 border border-red-200 p-4 rounded-xl">
              {error}
            </div>
          )}

          {/* Success */}
          {success && (
            <div className="flex items-center gap-2 text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 p-4 rounded-xl">
              <CheckCircle2 size={18} />
              {success}
            </div>
          )}

          {/* Save Button */}
          <div className="pt-5 border-t border-slate-100">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto bg-indigo-600 text-white px-7 py-3.5 rounded-xl font-semibold hover:bg-indigo-700 transition shadow-md shadow-indigo-200 disabled:opacity-50"
            >
              <Save size={18} />
              {saving ? 'Saving Changes...' : 'Save Changes'}
            </button>
          </div>

        </form>
      </div>
    </div>
  )
}

export default Profile
