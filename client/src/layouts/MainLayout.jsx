
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function MainLayout() {
  const { user, logout } = useAuth()

  const navigation = [
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'Browse Products', path: '/products' },
    { name: 'My Listings', path: '/my-listings' },
    { name: 'Favourites', path: '/favourites' },
    { name: 'Messages', path: '/messages' },
    { name: 'Notifications', path: '/notifications' },
    { name: 'My Profile', path: '/profile' },
  ]

  const mobileNavigation = [
    { name: 'Home', path: '/dashboard' },
    { name: 'Browse', path: '/products' },
    { name: 'Saved', path: '/favourites' },
    { name: 'Messages', path: '/messages' },
  ]

  return (
    <div className="min-h-screen bg-gray-50 flex">

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 bg-white border-r border-gray-200 flex-col shrink-0">

        <div className="px-6 py-6 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900">
            CampusConnect
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Your campus marketplace
          </p>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `block px-4 py-3 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`
              }
            >
              {item.name}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-200">
          <p className="text-sm font-semibold text-gray-900">
            {user?.fullName || 'Student'}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {user?.email}
          </p>

          <button
            onClick={logout}
            className="mt-4 w-full text-left text-sm font-medium text-red-600 hover:text-red-700"
          >
            Logout
          </button>
        </div>

      </aside>

      {/* Main Area */}
      <div className="flex-1 min-w-0">

        {/* Header */}
        <header className="min-h-16 bg-white border-b border-gray-200 px-4 md:px-8 py-4 flex items-center justify-between gap-3">

          <div>
            <h2 className="text-lg font-bold text-gray-900">
              CampusConnect
            </h2>

            <p className="text-xs text-gray-500">
              Welcome, {user?.fullName || 'Student'}
            </p>
          </div>

          {/* Mobile Logout */}
          <button
            onClick={logout}
            className="md:hidden text-sm font-medium text-red-600"
          >
            Logout
          </button>

        </header>

        {/* Page Content */}
        <main className="p-4 md:p-8 pb-24 md:pb-8">
          <Outlet />
        </main>

      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 px-2 py-2">

        <div className="flex items-center justify-around">
          {mobileNavigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center flex-1 py-2 text-xs font-medium ${
                  isActive
                    ? 'text-gray-900'
                    : 'text-gray-500'
                }`
              }
            >
              {item.name}
            </NavLink>
          ))}
        </div>

      </nav>

    </div>
  )
}

export default MainLayout
