
import { Link } from 'react-router-dom'
import {
  Search,
  PlusCircle,
  Package,
  Heart,
  MessageSquare,
  ArrowRight,
  ShoppingBag,
  GraduationCap,
  Sparkles,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

function Dashboard() {
  const { user } = useAuth()

  const firstName = user?.fullName?.split(' ')[0] || 'Student'

  const stats = [
    {
      title: 'My Listings',
      value: 'Explore',
      description: 'Manage your products',
      icon: Package,
      color: 'bg-indigo-100 text-indigo-700',
      link: '/my-listings',
    },
    {
      title: 'Favourites',
      value: 'Discover',
      description: 'Your saved products',
      icon: Heart,
      color: 'bg-pink-100 text-pink-700',
      link: '/favourites',
    },
    {
      title: 'Messages',
      value: 'Connect',
      description: 'Talk to other students',
      icon: MessageSquare,
      color: 'bg-blue-100 text-blue-700',
      link: '/messages',
    },
  ]

  const quickActions = [
    {
      title: 'Browse Marketplace',
      description: 'Discover products from other students.',
      icon: Search,
      link: '/products',
      color: 'bg-indigo-600',
      hover: 'hover:bg-indigo-700',
    },
    {
      title: 'Sell an Item',
      description: 'Create a listing and reach student buyers.',
      icon: PlusCircle,
      link: '/add-product',
      color: 'bg-emerald-600',
      hover: 'hover:bg-emerald-700',
    },
  ]

  return (
    <div className="max-w-7xl mx-auto space-y-8">

      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#172554] via-[#263B86] to-[#4F46E5] p-7 md:p-10 text-white shadow-lg shadow-indigo-900/10">

        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-3 py-1.5 text-xs font-medium text-indigo-100 mb-5">
            <Sparkles size={14} />
            Your campus marketplace
          </div>

          <h1 className="text-3xl md:text-4xl font-bold tracking-tight leading-tight">
            Hello, {firstName}!
            <br />
            <span className="text-indigo-200">
              What are you looking for today?
            </span>
          </h1>

          <p className="mt-4 text-sm md:text-base text-blue-100 leading-relaxed max-w-lg">
            Buy, sell and connect with students around your campus.
            Everything your student marketplace needs, in one place.
          </p>

          <div className="flex flex-wrap gap-3 mt-7">
            <Link
              to="/products"
               className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-950 px-5 py-3 rounded-xl text-sm font-semibold hover:bg-white transition"
            >
              Explore Marketplace
              <ArrowRight size={17} />
            </Link>

            <Link
              to="/add-product"
              className="inline-flex items-center gap-2 bg-white/10 border border-white/30 text-white px-5 py-3 rounded-xl text-sm font-semibold hover:bg-white/20 transition"
            >
              <PlusCircle size={17} />
              Sell an Item
            </Link>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute -right-16 -top-20 w-72 h-72 rounded-full bg-indigo-400/20 blur-2xl" />
        <div className="absolute right-16 -bottom-32 w-72 h-72 rounded-full bg-blue-300/10 blur-2xl" />

        <div className="hidden lg:flex absolute right-16 top-1/2 -translate-y-1/2 w-48 h-48 rounded-full bg-white/10 border border-white/10 items-center justify-center">
          <div className="w-32 h-32 rounded-full bg-white/10 flex items-center justify-center">
            <GraduationCap size={76} strokeWidth={1.2} className="text-white" />
          </div>
        </div>

      </section>

      {/* Section Heading */}
      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-[#172554]">
            Your Campus Activity
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Quick access to your marketplace activities.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {stats.map((stat) => {
            const Icon = stat.icon

            return (
              <Link
                key={stat.title}
                to={stat.link}
                className="bg-white border border-indigo-100 rounded-2xl p-5 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      {stat.title}
                    </p>
                    <h3 className="text-2xl font-bold text-[#172554] mt-3">
                      {stat.value}
                    </h3>
                  </div>

                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}>
                    <Icon size={23} />
                  </div>
                </div>

                <div className="flex items-center justify-between mt-5">
                  <p className="text-xs text-slate-500">
                    {stat.description}
                  </p>
                  <ArrowRight size={17} className="text-indigo-500" />
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Quick Actions */}
      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-[#172554]">
            Get Started
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            What would you like to do today?
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {quickActions.map((action) => {
            const Icon = action.icon

            return (
              <Link
                key={action.title}
                to={action.link}
                className="bg-white border border-indigo-100 rounded-2xl p-6 flex items-center gap-5 shadow-sm hover:shadow-md transition"
              >
                <div className={`w-14 h-14 shrink-0 rounded-2xl ${action.color} ${action.hover} text-white flex items-center justify-center transition`}>
                  <Icon size={26} />
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-[#172554]">
                    {action.title}
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    {action.description}
                  </p>
                </div>

                <ArrowRight size={20} className="text-indigo-500 shrink-0" />
              </Link>
            )
          })}
        </div>
      </section>

      {/* Bottom Information */}
      <section className="bg-indigo-50 border border-indigo-100 rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-white text-indigo-600 flex items-center justify-center shrink-0">
          <ShoppingBag size={24} />
        </div>

        <div className="flex-1">
          <h3 className="font-bold text-[#172554]">
            Your next great find could be here.
          </h3>
          <p className="text-sm text-slate-600 mt-1">
            Explore products listed by students and find something useful for campus life.
          </p>
        </div>

        <Link
          to="/products"
          className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-700 hover:text-indigo-900 whitespace-nowrap"
        >
          Browse now
          <ArrowRight size={17} />
        </Link>
      </section>

    </div>
  )
}

export default Dashboard
