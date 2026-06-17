import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import { Activity, TrendingUp, Clock, AlertCircle, CheckCircle } from 'lucide-react'

const Dashboard = () => {
  const { user } = useAuth()
  const [stats, setStats] = useState({
    totalPredictions: 0,
    lastPrediction: null,
    accountCreated: null
  })
  const [formData, setFormData] = useState({
    Age: '',
    Sex: 'M',
    ChestPainType: 'ATA',
    RestingBP: '',
    Cholesterol: '',
    FastingBS: 'No',
    RestingECG: 'Normal',
    MaxHR: '',
    ExerciseAngina: 'No',
    Oldpeak: '',
    ST_Slope: 'Up'
  })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const [recordsRes, userRes] = await Promise.all([
        api.get('/records'),
        api.get('/auth/me')
      ])
      
      const records = recordsRes.data
      setStats({
        totalPredictions: records.length,
        lastPrediction: records[0] || null,
        accountCreated: userRes.data.createdAt
      })
    } catch (err) {
      console.error('Failed to fetch stats:', err)
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setResult(null)
    setLoading(true)

    try {
      const response = await api.post('/predict', formData)
      setResult(response.data)
      await fetchStats() // Refresh stats after prediction
    } catch (err) {
      setError(err.response?.data?.error || 'Prediction failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Dashboard
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Welcome back, {user?.name}! Make a prediction or view your history.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Total Predictions
              </p>
              <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                {stats.totalPredictions}
              </p>
            </div>
            <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900 rounded-lg flex items-center justify-center">
              <Activity className="w-6 h-6 text-primary-600 dark:text-primary-400" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Last Prediction
              </p>
              <p className="mt-2 text-lg font-semibold text-gray-900 dark:text-white">
                {stats.lastPrediction ? (
                  <span className={`inline-flex items-center space-x-2 ${
                    stats.lastPrediction.prediction === 'High Risk' 
                      ? 'text-red-600 dark:text-red-400' 
                      : 'text-green-600 dark:text-green-400'
                  }`}>
                    {stats.lastPrediction.prediction === 'High Risk' ? (
                      <AlertCircle className="w-5 h-5" />
                    ) : (
                      <CheckCircle className="w-5 h-5" />
                    )}
                    <span>{stats.lastPrediction.prediction}</span>
                  </span>
                ) : (
                  'No predictions yet'
                )}
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Account Created
              </p>
              <p className="mt-2 text-lg font-semibold text-gray-900 dark:text-white">
                {formatDate(stats.accountCreated)}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Prediction Form */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
            Heart Attack Risk Prediction
          </h2>

          {error && (
            <div className="mb-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Age</label>
                <input
                  type="number"
                  name="Age"
                  value={formData.Age}
                  onChange={handleChange}
                  className="input-field"
                  required
                  min="1"
                  max="120"
                />
              </div>

              <div>
                <label className="label">Sex</label>
                <select
                  name="Sex"
                  value={formData.Sex}
                  onChange={handleChange}
                  className="input-field"
                >
                  <option value="M">Male</option>
                  <option value="F">Female</option>
                </select>
              </div>
            </div>

            <div>
              <label className="label">Chest Pain Type</label>
              <select
                name="ChestPainType"
                value={formData.ChestPainType}
                onChange={handleChange}
                className="input-field"
              >
                <option value="ATA">ATA</option>
                <option value="NAP">NAP</option>
                <option value="ASY">ASY</option>
                <option value="TA">TA</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Resting BP (mm Hg)</label>
                <input
                  type="number"
                  name="RestingBP"
                  value={formData.RestingBP}
                  onChange={handleChange}
                  className="input-field"
                  required
                  min="0"
                />
              </div>

              <div>
                <label className="label">Cholesterol (mg/dl)</label>
                <input
                  type="number"
                  name="Cholesterol"
                  value={formData.Cholesterol}
                  onChange={handleChange}
                  className="input-field"
                  required
                  min="0"
                />
              </div>
            </div>

            <div>
              <label className="label">Fasting Blood Sugar &gt; 120 mg/dl?</label>
              <select
                name="FastingBS"
                value={formData.FastingBS}
                onChange={handleChange}
                className="input-field"
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
              </select>
            </div>

            <div>
              <label className="label">Resting ECG</label>
              <select
                name="RestingECG"
                value={formData.RestingECG}
                onChange={handleChange}
                className="input-field"
              >
                <option value="Normal">Normal</option>
                <option value="ST">ST</option>
                <option value="LVH">LVH</option>
              </select>
            </div>

            <div>
              <label className="label">Max Heart Rate</label>
              <input
                type="number"
                name="MaxHR"
                value={formData.MaxHR}
                onChange={handleChange}
                className="input-field"
                required
                min="0"
                max="220"
              />
            </div>

            <div>
              <label className="label">Exercise Angina</label>
              <select
                name="ExerciseAngina"
                value={formData.ExerciseAngina}
                onChange={handleChange}
                className="input-field"
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Oldpeak</label>
                <input
                  type="number"
                  step="0.1"
                  name="Oldpeak"
                  value={formData.Oldpeak}
                  onChange={handleChange}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="label">ST Slope</label>
                <select
                  name="ST_Slope"
                  value={formData.ST_Slope}
                  onChange={handleChange}
                  className="input-field"
                >
                  <option value="Up">Up</option>
                  <option value="Flat">Flat</option>
                  <option value="Down">Down</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full mt-6"
            >
              {loading ? 'Predicting...' : 'Predict Risk'}
            </button>
          </form>
        </div>

        {/* Results */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
            Prediction Result
          </h2>

          {result ? (
            <div className="space-y-4">
              <div className={`
                p-6 rounded-lg text-center
                ${result.prediction === 'High Risk' 
                  ? 'bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800' 
                  : 'bg-green-50 dark:bg-green-900/20 border-2 border-green-200 dark:border-green-800'
                }
              `}>
                <div className="flex justify-center mb-4">
                  {result.prediction === 'High Risk' ? (
                    <AlertCircle className="w-16 h-16 text-red-600 dark:text-red-400" />
                  ) : (
                    <CheckCircle className="w-16 h-16 text-green-600 dark:text-green-400" />
                  )}
                </div>
                <h3 className={`text-3xl font-bold mb-2 ${
                  result.prediction === 'High Risk' 
                    ? 'text-red-700 dark:text-red-400' 
                    : 'text-green-700 dark:text-green-400'
                }`}>
                  {result.prediction}
                </h3>
                <p className="text-lg text-gray-700 dark:text-gray-300">
                  Probability: <span className="font-bold">{result.probability}%</span>
                </p>
              </div>

              <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Prediction saved to your records. You can view all your predictions in the Records page.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-400 dark:text-gray-500">
              <div className="text-center">
                <Activity className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p>Submit the form to see prediction results</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard

