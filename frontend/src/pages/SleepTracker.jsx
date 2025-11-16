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
            <label className="block text-sm font-medium text-slate-300 mb-2">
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
                className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="AM">AM</option>
                <option value="PM">PM</option>
              </select>
            </div>
          </div>

          {/* Wake Date */}
          <div>
            <label htmlFor="wake_date" className="block text-sm font-medium text-slate-300 mb-2">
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
            <label className="block text-sm font-medium text-slate-300 mb-2">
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
                className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="AM">AM</option>
                <option value="PM">PM</option>
              </select>
            </div>
          </div>

          {/* Sleep Duration Display */}
          {sleepDuration !== null && !isNaN(sleepDuration) && sleepDuration > 0 && (
            <div className="bg-slate-700/50 rounded-lg p-4 border border-slate-600">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">Calculated Sleep Duration</p>
                  <p className="text-2xl font-bold text-white mt-1">
                    {sleepDuration} hours
                  </p>
                </div>
                <div className="text-4xl">😴</div>
              </div>
            </div>
          )}

          {/* Sleep Quality */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="sleep_quality" className="block text-sm font-medium text-slate-300">
                Sleep Quality: {formData.sleep_quality}/5
              </label>
              {predictedQuality !== null && formData.sleep_quality !== predictedQuality && (
                <button
                  type="button"
                  onClick={applySuggestedQuality}
                  className="text-xs px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
                >
                  ✨ Use Suggested ({predictedQuality}/5)
                </button>
              )}
            </div>
            {predictedQuality !== null && (
              <div className="mb-2 text-xs text-slate-400">
                💡 Based on {sleepDuration}h duration, we suggest: <strong className="text-blue-400">{predictedQuality}/5</strong>
                {predictedQuality === 5 && " (Optimal sleep duration!)"}
                {predictedQuality === 4 && " (Good sleep duration)"}
                {predictedQuality === 3 && " (Could be better)"}
                {predictedQuality === 2 && " (Insufficient sleep)"}
                {predictedQuality === 1 && " (Very low sleep duration)"}
              </div>
            )}
            <input
              type="range"
              id="sleep_quality"
              name="sleep_quality"
              min="1"
              max="5"
              value={formData.sleep_quality}
              onChange={handleChange}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
            />
            <div className="flex justify-between text-xs text-slate-400 mt-1">
              <span>Poor</span>
              <span>Excellent</span>
            </div>
          </div>

          {/* Mood */}
          <div>
            <label htmlFor="mood" className="block text-sm font-medium text-slate-300 mb-2">
              Morning Mood: {formData.mood}/5
            </label>
            <input
              type="range"
              id="mood"
              name="mood"
              min="1"
              max="5"
              value={formData.mood}
              onChange={handleChange}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
            />
            <div className="flex justify-between text-xs text-slate-400 mt-1">
              <span>😞 Bad</span>
              <span>😊 Great</span>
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
              rows="3"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Any observations about your sleep..."
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="rounded-md bg-red-900/50 border border-red-700 p-3">
              <p className="text-sm text-red-200">{error}</p>
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="rounded-md bg-green-900/50 border border-green-700 p-3">
              <p className="text-sm text-green-200">Sleep data logged successfully!</p>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Logging...' : 'Log Sleep Data'}
          </button>
        </form>
      </div>

      {/* Tips Card */}
      <div className="mt-6 bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h3 className="text-lg font-semibold text-white mb-3">💡 Sleep Tracking Tips</h3>
        <ul className="space-y-2 text-slate-300">
          <li>• We automatically suggest sleep quality based on your sleep duration</li>
          <li>• Optimal sleep is 7-9 hours for most adults</li>
          <li>• You can adjust the suggested quality based on how you actually feel</li>
          <li>• Track consistently to identify your personal sleep patterns</li>
          <li>• Add notes about factors that affected your sleep quality</li>
        </ul>
      </div>
    </div>
  )
}

export default SleepTracker
