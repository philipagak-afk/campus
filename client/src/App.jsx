
import { useEffect, useState } from 'react'
import api from './services/api'

function App() {
  const [message, setMessage] = useState('Connecting to server...')
  const [error, setError] = useState('')

  useEffect(() => {
    const checkBackend = async () => {
      try {
        const response = await api.get('/health')

        setMessage(response.data.message)
      } catch (error) {
        setError('Unable to connect to the backend server.')
        console.error(error)
      }
    }

    checkBackend()
  }, [])

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-10 rounded-xl shadow-sm text-center max-w-lg w-full">
        <h1 className="text-3xl font-bold text-gray-900">
          CampusConnect
        </h1>

        <p className="mt-3 text-gray-500">
          Your campus marketplace starts here.
        </p>

        <div className="mt-8 p-4 rounded-lg bg-gray-50">
          <p className="text-sm font-semibold text-gray-700">
            Backend connection status
          </p>

          {error ? (
            <p className="mt-2 text-red-600">{error}</p>
          ) : (
            <p className="mt-2 text-green-600">{message}</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
