import React, { useState, useEffect } from 'react'
import api from '../utils/api'
import { History, Trash2, AlertCircle, CheckCircle, Calendar } from 'lucide-react'

const Records = () => {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchRecords()
  }, [])

  const fetchRecords = async () => {
    try {
      setLoading(true)
      const response = await api.get('/records')
      setRecords(response.data)
      setError('')
    } catch (err) {
      setError('Failed to load records. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (recordId) => {
    if (!window.confirm('Are you sure you want to delete this record?')) {
      return
    }

    try {
      await api.delete(`/records/${recordId}`)
      setRecords(records.filter(r => r.id !== recordId))
    } catch (err) {
      alert('Failed to delete record. Please try again.')
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading records...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Prediction Records
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          View your complete prediction history
        </p>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {records.length === 0 ? (
        <div className="card text-center py-12">
          <History className="w-16 h-16 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            No records yet
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Start making predictions to see them here
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {records.map((record) => (
            <div key={record.id} className="card">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-4">
                    {record.prediction === 'High Risk' ? (
                      <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
                    ) : (
                      <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
                    )}
                    <h3 className={`text-xl font-bold ${
                      record.prediction === 'High Risk' 
                        ? 'text-red-700 dark:text-red-400' 
                        : 'text-green-700 dark:text-green-400'
                    }`}>
                      {record.prediction}
                    </h3>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {record.probability}% probability
                    </span>
                  </div>

                  <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400 mb-4">
                    <Calendar className="w-4 h-4" />
                    <span>{formatDate(record.timestamp)}</span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Age</p>
                      <p className="font-semibold text-gray-900 dark:text-white">{record.inputs.Age}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Sex</p>
                      <p className="font-semibold text-gray-900 dark:text-white">{record.inputs.Sex}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Resting BP</p>
                      <p className="font-semibold text-gray-900 dark:text-white">{record.inputs.RestingBP}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Cholesterol</p>
                      <p className="font-semibold text-gray-900 dark:text-white">{record.inputs.Cholesterol}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Max HR</p>
                      <p className="font-semibold text-gray-900 dark:text-white">{record.inputs.MaxHR}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Chest Pain</p>
                      <p className="font-semibold text-gray-900 dark:text-white">{record.inputs.ChestPainType}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Exercise Angina</p>
                      <p className="font-semibold text-gray-900 dark:text-white">{record.inputs.ExerciseAngina}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">ST Slope</p>
                      <p className="font-semibold text-gray-900 dark:text-white">{record.inputs.ST_Slope}</p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleDelete(record.id)}
                  className="ml-4 p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors duration-200"
                  title="Delete record"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Records

