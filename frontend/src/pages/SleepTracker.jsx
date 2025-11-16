import { useState, useEffect, useCallback } from 'react'
import { sleepAPI } from '../services/api'

const SleepTracker = ({ userId }) => {
  // Calculate default dates (sleep today, wake tomorrow)
  const getDefaultDates = () => {
    const today = new Date()
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    
    return {
      sleep_date: today.toISOString().split('T')[0],
      wake_date: tomorrow.toISOString().split('T')[0]
    }
  }
  
  const defaultDates = getDefaultDates()
  
  const [formData, setFormData] = useState({
    sleep_date: defaultDates.sleep_date,
    sleep_time: '23:00',
    sleep_period: 'PM',
    wake_date: defaultDates.wake_date,
    wake_time: '07:00',
    wake_period: 'AM',
    mood: 3,
    sleep_quality: 3,
    notes: ''
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [predictedQuality, setPredictedQuality] = useState(null)
  const [sleepDuration, setSleepDuration] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess(false)

    try {
      // Convert 12-hour time to 24-hour format and create ISO datetime
      const sleepDateTime = convertTo24Hour(formData.sleep_date, formData.sleep_time, formData.sleep_period)
      const wakeDateTime = convertTo24Hour(formData.wake_date, formData.wake_time, formData.wake_period)
      
      await sleepAPI.createLog({
        user_id: userId,
        sleep_time: sleepDateTime,
        wake_time: wakeDateTime,
        mood: parseInt(formData.mood),
        sleep_quality: parseInt(formData.sleep_quality),
        notes: formData.notes
      })
      
      setSuccess(true)
      // Reset form
      const newDates = getDefaultDates()
      setFormData({
        sleep_date: newDates.sleep_date,
        sleep_time: '23:00',
        sleep_period: 'PM',
        wake_date: newDates.wake_date,
        wake_time: '07:00',
        wake_period: 'AM',
        mood: 3,
        sleep_quality: 3,
        notes: ''
      })
      
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to log sleep data')
    } finally {
      setLoading(false)
    }
  }

  const convertTo24Hour = useCallback((date, time, period) => {
    let [hours, minutes] = time.split(':')
    hours = parseInt(hours)
    
    if (period === 'PM' && hours !== 12) {
      hours += 12
    } else if (period === 'AM' && hours === 12) {
      hours = 0
    }
    
    return `${date}T${hours.toString().padStart(2, '0')}:${minutes}:00`
  }, [])

  const calculateSleepDuration = useCallback(() => {
    try {
      const sleepDateTime = new Date(convertTo24Hour(formData.sleep_date, formData.sleep_time, formData.sleep_period))
      const wakeDateTime = new Date(convertTo24Hour(formData.wake_date, formData.wake_time, formData.wake_period))
      
      // Check if dates are valid
      if (isNaN(sleepDateTime.getTime()) || isNaN(wakeDateTime.getTime())) {
        return null
      }
      
      let durationMs = wakeDateTime - sleepDateTime
      
      // Handle negative duration (sleep time is after wake time, likely next day)
      if (durationMs < 0) {
        durationMs += 24 * 60 * 60 * 1000
      }
      
      const hours = durationMs / (1000 * 60 * 60)
      
      // Check if result is valid
      if (isNaN(hours) || hours < 0 || hours > 24) {
        return null
      }
      
      return Math.round(hours * 10) / 10 // Round to 1 decimal
    } catch (error) {
      console.error('Error calculating sleep duration:', error)
      return null
    }
  }, [formData.sleep_date, formData.sleep_time, formData.sleep_period, 
      formData.wake_date, formData.wake_time, formData.wake_period, convertTo24Hour])

  const predictSleepQuality = useCallback((hours) => {
    // Research-based sleep quality prediction
    // Optimal sleep: 7-9 hours
    // Quality factors: duration, sleep onset time
    
    if (hours < 4) return 1 // Very poor
    if (hours < 6) return 2 // Poor
    if (hours >= 7 && hours <= 9) return 5 // Excellent (optimal range)
    if (hours >= 6 && hours < 7) return 4 // Good
    if (hours > 9 && hours <= 10) return 4 // Good (slightly oversleeping)
    if (hours > 10) return 3 // Fair (oversleeping)
    return 3 // Default to fair
  }, [])

  // Calculate sleep duration and predict quality
  useEffect(() => {
    const duration = calculateSleepDuration()
    setSleepDuration(duration)
    
    if (duration !== null && !isNaN(duration) && duration > 0) {
      const predicted = predictSleepQuality(duration)
      setPredictedQuality(predicted)
    } else {
      setPredictedQuality(null)
    }
  }, [calculateSleepDuration, predictSleepQuality])

  const applySuggestedQuality = () => {
    if (predictedQuality !== null) {
      setFormData(prev => ({
        ...prev,
        sleep_quality: predictedQuality
      }))
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-white mb-6">Sleep Tracker</h1>

      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h2 className="text-xl font-semibold text-white mb-4">Log Your Sleep</h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Sleep Date */}
          <div>
            <label htmlFor="sleep_date" className="block text-sm font-medium text-slate-300 mb-2">
              Sleep Date
            </label>
            <input
              type="date"
              id="sleep_date"
              name="sleep_date"
              required
              value={formData.sleep_date}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* Sleep Time */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2 dark:text-slate-300">
              Sleep Time
            </label>
            <div className="flex gap-2">
              <input
                type="time"
                id="sleep_time"
                name="sleep_time"
                required
                value={formData.sleep_time}
                onChange={handleChange}
                className="flex-1 px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <select
                name="sleep_period"
                value={formData.sleep_period}
                onChange={handleChange}
                className="px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="AM">AM</option>
                <option value="PM">PM</option>
              </select>
            </div>
          </div>

          {/* Wake Date */}
          <div>
            <label htmlFor="wake_date" className="block text-sm font-medium text-slate-700 mb-2 dark:text-slate-300">
              Wake Date
            </label>
            <input
              type="date"
              id="wake_date"
              name="wake_date"
              required
              value={formData.wake_date}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* Wake Time */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2 dark:text-slate-300">
              Wake Time
            </label>
            <div className="flex gap-2">
              <input
                type="time"
                id="wake_time"
                name="wake_time"
                required
                value={formData.wake_time}
                onChange={handleChange}
                className="flex-1 px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <select
                name="wake_period"
                value={formData.wake_period}
                onChange={handleChange}
                className="px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="AM">AM</option>
                <option value="PM">PM</option>
              </select>
            </div>
          </div>

          {/* Sleep Duration Preview */}
          {sleepDuration !== null && (
            <div className="bg-slate-700 rounded-lg p-4 border border-slate-600">
              <div className="flex justify-between items-center">
                <span className="text-slate-300">Estimated Sleep Duration:</span>
                <span className="text-white font-semibold">{sleepDuration} hours</span>
              </div>
              
              {predictedQuality !== null && (
                <div className="mt-2 flex justify-between items-center">
                  <span className="text-slate-300">Suggested Quality Rating:</span>
                  <div className="flex items-center gap-2">
                    <span className="text-white font-semibold">{predictedQuality}/5</span>
                    <button
                      type="button"
                      onClick={applySuggestedQuality}
                      className="text-xs px-2 py-1 bg-primary-600 hover:bg-primary-700 text-white rounded transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Mood */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Morning Mood (1-5)
            </label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, mood: value }))}
                  className={`flex-1 py-2 rounded-md transition-colors ${
                    formData.mood === value
                      ? 'bg-primary-600 text-white'
                      : 'bg-slate-700 text-white hover:bg-slate-600 border border-slate-600'
                  }`}
                >
                  {value}
                </button>
              ))}
            </div>
          </div>

          {/* Sleep Quality */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Sleep Quality (1-5)
            </label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, sleep_quality: value }))}
                  className={`flex-1 py-2 rounded-md transition-colors ${
                    formData.sleep_quality === value
                      ? 'bg-primary-600 text-white'
                      : 'bg-slate-700 text-white hover:bg-slate-600 border border-slate-600'
                  }`}
                >
                  {value}
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label htmlFor="notes" className="block text-sm font-medium text-slate-300 mb-2">
              Notes (Optional)
            </label>
            <textarea
              id="notes"
              name="notes"
              rows={3}
              value={formData.notes}
              onChange={handleChange}
              placeholder="Anything notable about your sleep? (e.g., woke up multiple times, had caffeine late, etc.)"
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* Submit Button */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Logging Sleep Data...' : 'Log Sleep Data'}
            </button>
          </div>

          {/* Status Messages */}
          {success && (
            <div className="mt-4 p-4 bg-green-900/30 border border-green-800 rounded-md">
              <p className="text-green-400 text-center">Sleep data logged successfully!</p>
            </div>
          )}

          {error && (
            <div className="mt-4 p-4 bg-red-900/30 border border-red-800 rounded-md">
              <p className="text-red-400 text-center">{error}</p>
            </div>
          )}
        </form>
      </div>
    </div>
  )
}

export default SleepTracker
