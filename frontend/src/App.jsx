import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import SleepTracker from './pages/SleepTracker'
import ProductivityTracker from './pages/ProductivityTracker'
import AICoach from './pages/AICoach'
import Login from './pages/Login'
import LandingPage from './pages/LandingPage'
import './App.css'

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showLanding, setShowLanding] = useState(true)

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token')
    const userId = localStorage.getItem('userId')
    const userName = localStorage.getItem('userName')

    if (token && userId) {
      setUser({ id: userId, name: userName, token })
      setShowLanding(false)
    }
    setLoading(false)
  }, [])

  const handleLogin = (userData) => {
    const user = {
      id: userData.user_id,
      name: userData.name,
      token: userData.token
    }
    setUser(user)
    setShowLanding(false)
    localStorage.setItem('token', userData.token)
    localStorage.setItem('userId', userData.user_id)
    localStorage.setItem('userName', userData.name)
  }

  const handleLogout = () => {
    setUser(null)
    localStorage.removeItem('token')
    localStorage.removeItem('userId')
    localStorage.removeItem('userName')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="text-white text-xl">Loading...</div>
      </div>
    )
  }

  if (!user) {
    if (showLanding) {
      return <LandingPage onGetStarted={() => setShowLanding(false)} />
    }
    return <Login onLogin={handleLogin} />
  }

  return (
    <Router>
      <Layout user={user} onLogout={handleLogout}>
        <Routes>
          <Route path="/" element={<Dashboard userId={user.id} />} />
          <Route path="/sleep" element={<SleepTracker userId={user.id} />} />
          <Route path="/productivity" element={<ProductivityTracker userId={user.id} />} />
          <Route path="/coach" element={<AICoach userId={user.id} />} />
        </Routes>
      </Layout>
    </Router>
  )
}

export default App
