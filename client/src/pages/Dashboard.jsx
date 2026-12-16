
import { useAuth } from '../context/AuthContext'

function Dashboard() {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-screen bg-gray-50">

      <header className="bg-white border-b border-gray-200 px-8 py-5 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">
          CampusConnect
        </h1>

        <button
          onClick={logout}
          className="text-sm font-semibold text-red-600 hover:text-red-700"
        >
          Logout
        </button>
      </header>

      <main className="max-w-7xl mx-auto px-8 py-10">

        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900">
            Welcome, {user?.fullName || 'Student'}!
          </h2>

          <p className="mt-2 text-gray-500">
            Welcome to your campus marketplace.
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-8">
          <h3 className="text-xl font-semibold text-gray-900">
            Your Dashboard
          </h3>

          <p className="mt-2 text-gray-500">
            This is where you'll manage your marketplace activities.
          </p>
        </div>

      </main>

    </div>
  )
}

export default Dashboard
