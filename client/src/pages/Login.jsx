import { useAuth } from '../context/AuthContext'
import { useState } from 'react'
import api from '../services/api'
import { Link, useNavigate } from 'react-router-dom'
function Login() {
      const { setUser } = useAuth()
      const navigate = useNavigate()
      const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

    const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

    const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setLoading(true)

    try {
      const response = await api.post('/auth/login', formData)

      localStorage.setItem('token', response.data.token)

const userResponse = await api.get('/auth/me')
setUser(userResponse.data.user)
navigate('/dashboard')
    } catch (error) {
      setError(
        error.response?.data?.message || 'Login failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-sm border border-gray-100">

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            CampusConnect
          </h1>

          <p className="mt-2 text-gray-500">
            Welcome back. Sign in to your account.
          </p>
        </div>

       <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email address
            </label>

           <input
  type="email"
  name="email"
  value={formData.email}
  onChange={handleChange}
  placeholder="Enter your email"
  className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
/>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>

            <input
  type="password"
  name="password"
  value={formData.password}
  onChange={handleChange}
  placeholder="Enter your password"
  className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
/>
          </div>

          <button
  type="submit"
  disabled={loading}
  className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-60 disabled:cursor-not-allowed"
>
  {loading ? 'Signing in...' : 'Sign in'}
</button>

          {error && (
  <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
    {error}
  </p>
)}

        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Don't have an account?{' '}
         <Link
  to="/register"
  className="text-blue-600 font-semibold hover:text-blue-700"
>
  Create account
</Link>
        </p>

      </div>
    </div>
  )
}

export default Login
