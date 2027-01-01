
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard,
  Search,
  PlusCircle,
  Package,
  Heart,
  MessageSquare,
  Bell,
  UserRound,
  LogOut,
  GraduationCap,
  ShieldCheck,
  Users,
  Tags,
  Flag,
} from 'lucide-react'

function MainLayout() {
  const { user, logout } = useAuth()

  const navigation = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Browse Products', path: '/products', icon: Search },
    { name: 'Add Product', path: '/add-product', icon: PlusCircle },
    { name: 'My Listings', path: '/my-listings', icon: Package },
    { name: 'Favourites', path: '/favourites', icon: Heart },
    { name: 'Messages', path: '/messages', icon: MessageSquare },
    { name: 'Notifications', path: '/notifications', icon: Bell },
    { name: 'My Profile', path: '/profile', icon: UserRound },
  ]

  const adminNavigation = [
    { name: 'Admin Dashboard', path: '/admin', icon: ShieldCheck },
    { name: 'User Management', path: '/admin/users', icon: Users },
    { name: 'Product Management', path: '/admin/products', icon: Package },
    { name: 'Category Management', path: '/admin/categories', icon: Tags },
    { name: 'Report Management', path: '/admin/reports', icon: Flag },
    { name: 'University Management', path: '/admin/universities', icon: GraduationCap },
  ]

  const mobileNavigation = [
    { name: 'Home', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Browse', path: '/products', icon: Search },
    { name: 'Add', path: '/add-product', icon: PlusCircle },
    { name: 'Saved', path: '/favourites', icon: Heart },
    { name: 'Messages', path: '/messages', icon: MessageSquare },
  ]

  return (
    <div className="min-h-screen bg-[#F5F3FF] flex">

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 bg-[#172554] text-white flex-col shrink-0 shadow-xl">

        <div className="px-6 py-7 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-indigo-500 flex items-center justify-center shadow-lg">
              <GraduationCap size={25} className="text-white" />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight">
                CampusConnect
              </h1>
              <p className="text-xs text-blue-200 mt-1">
                Your campus marketplace
              </p>
            </div>
          </div>
        </div>

        <div className="px-5 pt-7 pb-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-300">
            Main Menu
          </p>
        </div>

        <nav className="px-3 space-y-1.5">
          {navigation.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-950/30'
                      : 'text-blue-100 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon size={19} strokeWidth={1.9} />
                <span>{item.name}</span>
              </NavLink>
            )
          })}
        </nav>

        {/* Admin Navigation */}
        {user?.role === 'admin' && (
          <>
            <div className="px-5 pt-7 pb-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-300">
                Administration
              </p>
            </div>

            <nav className="px-3 space-y-1.5">
              {adminNavigation.map((item) => {
                const Icon = item.icon

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/admin'}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                        isActive
                          ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-950/30'
                          : 'text-blue-100 hover:bg-white/10 hover:text-white'
                      }`
                    }
                  >
                    <Icon size={19} strokeWidth={1.9} />
                    <span>{item.name}</span>
                  </NavLink>
                )
              })}
            </nav>
          </>
        )}

        {/* User Section */}
        <div className="mt-auto p-4 border-t border-white/10">
          <div className="flex items-center gap-3 bg-white/10 rounded-xl p-3">

            <div className="w-10 h-10 rounded-full bg-indigo-500 overflow-hidden flex items-center justify-center text-sm font-bold shrink-0">
              {user?.profilePicture ? (
                <img
                  src={user.profilePicture}
                  alt={user.fullName || 'Profile'}
                  className="w-full h-full object-cover"
                />
              ) : (
                user?.fullName?.charAt(0)?.toUpperCase() || 'S'
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold truncate">
                {user?.fullName || 'Student'}
              </p>
              <p className="text-xs text-blue-200 truncate">
                {user?.email}
              </p>
            </div>
          </div>

          <button
            onClick={logout}
            className="mt-4 w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-200 hover:bg-red-500/10 hover:text-red-100 transition"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>

      </aside>

      {/* Main Area */}
      <div className="flex-1 min-w-0 flex flex-col">

        <header className="bg-white/90 backdrop-blur-md border-b border-indigo-100 px-4 md:px-8 py-4 flex items-center justify-between gap-3 sticky top-0 z-40">

          <div>
            <h2 className="text-lg font-bold text-[#172554]">
              CampusConnect
            </h2>

            <p className="text-xs text-slate-500 mt-0.5">
              Welcome back, {user?.fullName || 'Student'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-full text-xs font-semibold">
              <GraduationCap size={16} />
              {user?.role === 'admin' ? 'Administrator' : 'Student Marketplace'}
            </div>

            <button
              onClick={logout}
              className="md:hidden flex items-center gap-2 text-sm font-medium text-red-600"
            >
              <LogOut size={17} />
              Logout
            </button>
          </div>

        </header>

        <main className="flex-1 p-4 md:p-8 pb-24 md:pb-8">
          <Outlet />
        </main>

      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#172554] border-t border-white/10 px-1 py-2 shadow-[0_-5px_20px_rgba(23,37,84,0.15)]">

        <div className="flex items-center justify-around">
          {mobileNavigation.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center flex-1 gap-1 py-2 text-[10px] font-medium transition ${
                    isActive ? 'text-white' : 'text-blue-200'
                  }`
                }
              >
                <Icon size={20} strokeWidth={2} />
                <span>{item.name}</span>
              </NavLink>
            )
          })}
        </div>

      </nav>

    </div>
  )
}

export default MainLayout
