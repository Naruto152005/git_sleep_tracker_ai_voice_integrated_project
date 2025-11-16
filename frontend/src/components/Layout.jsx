import { Link, useLocation } from 'react-router-dom'
import { 
  HomeIcon, 
  MoonIcon, 
  ChartBarIcon, 
  SparklesIcon,
  ArrowRightOnRectangleIcon 
} from '@heroicons/react/24/outline'

const Layout = ({ children, user, onLogout }) => {
  const location = useLocation()

  const navigation = [
    { name: 'Dashboard', href: '/', icon: HomeIcon },
    { name: 'Sleep Tracker', href: '/sleep', icon: MoonIcon },
    { name: 'Productivity', href: '/productivity', icon: ChartBarIcon },
    { name: 'AI Coach', href: '/coach', icon: SparklesIcon },
  ]

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Navigation */}
      <nav className="bg-slate-800 border-b border-slate-700" role="navigation" aria-label="Main navigation">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <MoonIcon className="h-8 w-8 text-primary-400" aria-hidden="true" />
                <span className="ml-2 text-xl font-bold text-white">Sleep Coach</span>
              </div>
              <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                {navigation.map((item) => {
                  const Icon = item.icon
                  const isActive = location.pathname === item.href
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={`${
                        isActive
                          ? 'border-primary-500 text-white'
                          : 'border-transparent text-slate-300 hover:border-slate-500 hover:text-white'
                      } inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors`}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <Icon className="h-5 w-5 mr-1" aria-hidden="true" />
                      {item.name}
                    </Link>
                  )
                })}
              </div>
            </div>
            <div className="flex items-center">
              <span className="text-slate-300 mr-4">Welcome, {user.name}</span>
              <button
                onClick={onLogout}
                className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
                aria-label="Logout"
              >
                <ArrowRightOnRectangleIcon className="h-5 w-5 mr-1" aria-hidden="true" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  )
}

export default Layout
