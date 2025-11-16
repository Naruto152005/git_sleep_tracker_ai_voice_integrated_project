import { useState, useEffect } from 'react'
import { sleepAPI, productivityAPI, coachAPI } from '../services/api'
import { Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
)

const Dashboard = ({ userId }) => {
  const [sleepAnalytics, setSleepAnalytics] = useState(null)
  const [sleepLogs, setSleepLogs] = useState([])
  const [recommendation, setRecommendation] = useState(null)
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState(7) // Default 7 days
  const [showClearModal, setShowClearModal] = useState(false)
  const [clearLoading, setClearLoading] = useState(false)

  useEffect(() => {
    fetchDashboardData()
  }, [userId, dateRange])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      
      // Fetch recommendation first (fastest)
      const recRes = await coachAPI.getRecommendation(userId).catch(() => ({ 
        data: { recommendation: 'Welcome! Start tracking your sleep to get personalized recommendations.' } 
      }))
      
      // Set recommendation immediately for better UX
      setRecommendation(recRes.data.recommendation)
      
      // Fetch analytics and logs in parallel
      const [analyticsRes, logsRes] = await Promise.all([
        sleepAPI.getAnalytics(userId, dateRange).catch(err => {
          console.error('Analytics error:', err)
          return { data: { analytics: null } }
        }),
        sleepAPI.getLogs(userId, dateRange).catch(err => {
          console.error('Logs error:', err)
          return { data: { logs: [] } }
        })
      ])

      console.log('Analytics:', analyticsRes.data.analytics)
      console.log('Logs:', logsRes.data.logs)
      console.log('Logs with dates:', logsRes.data.logs.map(log => ({ date: log.date, created_at: log.created_at })))

      setSleepAnalytics(analyticsRes.data.analytics)
      setSleepLogs(logsRes.data.logs || [])
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const chartData = {
    labels: sleepLogs.slice().reverse().map(log => {
      // Use the actual date field from the log, or fall back to created_at
      const dateStr = log.date || log.created_at
      const date = new Date(dateStr)
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    }),
    datasets: [
      {
        label: 'Sleep Duration (hours)',
        data: sleepLogs.slice().reverse().map(log => log.duration_hours),
        backgroundColor: 'rgba(14, 165, 233, 0.7)',
        borderColor: 'rgb(14, 165, 233)',
        borderWidth: 2,
      },
      {
        label: 'Sleep Quality (1-5)',
        data: sleepLogs.slice().reverse().map(log => log.sleep_quality),
        backgroundColor: 'rgba(139, 92, 246, 0.7)',
        borderColor: 'rgb(139, 92, 246)',
        borderWidth: 2,
      },
    ],
  }

  const chartOptions = {
    responsive: true,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top',
        labels: { 
          color: '#e2e8f0',
          padding: 15,
          font: { size: 12 }
        }
      },
      title: {
        display: true,
        text: `Last ${dateRange} Days Sleep Trends`,
        color: '#e2e8f0',
        font: { size: 18, weight: 'bold' },
        padding: 20
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        titleColor: '#e2e8f0',
        bodyColor: '#cbd5e1',
        borderColor: '#475569',
        borderWidth: 1,
        padding: 12,
        displayColors: true
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { 
          color: '#94a3b8',
          font: { size: 11 }
        },
        grid: { 
          color: '#334155',
          lineWidth: 1
        }
      },
      x: {
        ticks: { 
          color: '#94a3b8',
          font: { size: 11 }
        },
        grid: { 
          color: '#334155',
          lineWidth: 1
        }
      }
    }
  }

  const handleClearData = async () => {
    try {
      setClearLoading(true)
      
      // Clear both sleep and productivity data
      await Promise.all([
        sleepAPI.clearLogs(userId),
        productivityAPI.clearLogs(userId)
      ])
      
      // Refresh dashboard data
      await fetchDashboardData()
      
      setShowClearModal(false)
      alert('All data cleared successfully!')
    } catch (error) {
      console.error('Error clearing data:', error)
      alert('Failed to clear data. Please try again.')
    } finally {
      setClearLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          
          <div className="flex flex-wrap items-center gap-3">
            {/* Date Range Selector Skeleton */}
            <div className="flex items-center gap-2">
              <div className="text-sm text-slate-300 bg-slate-700 rounded animate-pulse h-6 w-12"></div>
              <div className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-md animate-pulse h-10 w-32"></div>
            </div>
            
            {/* Clear Data Button Skeleton */}
            <div className="px-4 py-2 bg-slate-700 rounded-md animate-pulse h-10 w-32"></div>
          </div>
        </div>

        {/* Recommendation Card Skeleton */}
        <div className="bg-gradient-to-r from-primary-600/30 to-purple-600/30 rounded-lg p-6 shadow-lg animate-pulse">
          <div className="h-6 bg-slate-700 rounded w-1/3 mb-4"></div>
          <div className="h-6 bg-slate-700 rounded w-full"></div>
        </div>

        {/* Stats Grid Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((item) => (
            <div key={item} className="bg-slate-800 rounded-lg p-6 border border-slate-700 animate-pulse">
              <div className="h-4 bg-slate-700 rounded w-2/3 mb-4"></div>
              <div className="h-8 bg-slate-700 rounded w-1/2 mb-2"></div>
              <div className="h-4 bg-slate-700 rounded w-1/3"></div>
            </div>
          ))}
        </div>

        {/* Chart Skeleton */}
        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700 animate-pulse">
          <div className="h-64 bg-slate-700 rounded w-full"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        
        <div className="flex flex-wrap items-center gap-3">
          {/* Date Range Selector */}
          <div className="flex items-center gap-2">
            <label htmlFor="dateRange" className="text-sm text-slate-300">
              View:
            </label>
            <select
              id="dateRange"
              value={dateRange}
              onChange={(e) => setDateRange(Number(e.target.value))}
              className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value={7}>Last 7 days</option>
              <option value={14}>Last 14 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
            </select>
          </div>
          
          {/* Clear Data Button */}
          {sleepLogs.length > 0 && (
            <button
              onClick={() => setShowClearModal(true)}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded-md transition-colors flex items-center gap-2"
            >
              <span>🗑️</span>
              <span>Clear All Data</span>
            </button>
          )}
        </div>
      </div>

      {/* AI Recommendation Card */}
      {recommendation && (
        <div className="bg-gradient-to-r from-primary-600 to-purple-600 rounded-lg p-6 shadow-lg">
          <h2 className="text-xl font-semibold text-white mb-2 flex items-center">
            <span className="mr-2">✨</span>
            Today's AI Recommendation
          </h2>
          <p className="text-white text-lg">{recommendation}</p>
        </div>
      )}

      {/* Stats Grid */}
      {sleepAnalytics && sleepAnalytics.total_entries > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <h3 className="text-slate-400 text-sm font-medium">Average Sleep Duration</h3>
            <p className="text-3xl font-bold text-white mt-2">{sleepAnalytics.average_duration}h</p>
            <p className="text-sm text-slate-400 mt-1">Last {dateRange} days</p>
          </div>

          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <h3 className="text-slate-400 text-sm font-medium">Average Sleep Quality</h3>
            <p className="text-3xl font-bold text-white mt-2">{sleepAnalytics.average_quality}/5</p>
            <p className="text-sm text-slate-400 mt-1">Quality rating</p>
          </div>

          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <h3 className="text-slate-400 text-sm font-medium">Consistency Score</h3>
            <p className="text-3xl font-bold text-white mt-2">{sleepAnalytics.consistency_score}%</p>
            <p className="text-sm text-slate-400 mt-1">Sleep pattern consistency</p>
          </div>
        </div>
      )}

      {/* Chart */}
      {sleepLogs.length > 0 && (
        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <Bar data={chartData} options={chartOptions} />
        </div>
      )}

      {sleepLogs.length === 0 && (
        <div className="bg-slate-800 rounded-lg p-12 border border-slate-700 text-center">
          <p className="text-slate-400 text-lg">No sleep data yet. Start tracking your sleep to see insights!</p>
        </div>
      )}

      {/* Clear Data Confirmation Modal */}
      {showClearModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-lg p-6 max-w-md w-full border border-slate-700">
            <h3 className="text-xl font-bold text-white mb-4">⚠️ Clear All Data?</h3>
            <p className="text-slate-300 mb-6">
              This will permanently delete all your sleep and productivity logs. This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowClearModal(false)}
                disabled={clearLoading}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-md transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleClearData}
                disabled={clearLoading}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md transition-colors disabled:opacity-50"
              >
                {clearLoading ? 'Clearing...' : 'Yes, Clear All'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard
