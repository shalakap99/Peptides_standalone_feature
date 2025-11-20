import React, { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import {
  Brain,
  CheckCircle,
  AlertCircle,
  Loader,
  User,
  Database,
  Zap,
  Activity,
  TrendingUp,
  Clock,
  Target,
  FileText
} from 'lucide-react'

interface UserData {
  userId: string
  genomicCount: number
  medicationsCount: number
  metabolomicsCount: number
  microbiomeCount: number
  labResultsCount: number
  surveysCount: number
  wearableCount: number
  pilotUserCount: number
}

interface Recommendation {
  name: string
  category: string
  dosage: string
  unit: string
  frequency: string
  timing: string
  form: string
  priority: string
  reasoning: string
  targetBiomarkers: string[]
  expectedOutcomes: string[]
  contraindications: string[]
  monitoringRequirements: string[]
  confidenceScore: number
}

interface RecommendationResponse {
  success: boolean
  recommendationId: string
  recommendations: {
    recommendations: Recommendation[]
    overallStrategy: string
    keyFindings: string[]
    warnings: string[]
    followUpRecommendations: string[]
  }
  profileSignals: any
  engine: string
}

export default function RecommendationTester() {
  const [userId, setUserId] = useState('')
  const [availableUsers, setAvailableUsers] = useState<string[]>([])
  const [userData, setUserData] = useState<UserData | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [result, setResult] = useState<RecommendationResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [connectionStatus, setConnectionStatus] = useState<'checking' | 'connected' | 'error'>('checking')

  useEffect(() => {
    checkConnection()
  }, [])

  const checkConnection = async () => {
    try {
      const { error } = await supabase.from('pilot_user_data').select('user_id').limit(1)
      if (error) throw error
      setConnectionStatus('connected')
      loadAvailableUsers()
    } catch (err: any) {
      console.error('Connection error:', err)
      setConnectionStatus('error')
      setError(`Database connection failed: ${err.message}`)
    }
  }

  const loadAvailableUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('pilot_user_data')
        .select('user_id, first_name, last_name')
        .limit(50)

      if (error) throw error

      const userIds = data?.map((row: any) => row.user_id).filter(Boolean) || []
      setAvailableUsers(userIds)
    } catch (err: any) {
      console.error('Error loading users:', err)
    }
  }

  const loadUserData = async (selectedUserId: string) => {
  setIsLoading(true)
  setError(null)
  setResult(null)

  try {
    // Fetch actual data to verify existence AND get counts
    const [
      genomic,
      medications,
      metabolomics,
      microbiome,
      labResults,
      surveys,
      wearable,
      pilotUser
    ] = await Promise.all([
      supabase.from('genomic_summary').select('*').eq('user_id', selectedUserId),
      supabase.from('medication_history').select('*').eq('user_id', selectedUserId),
      supabase.from('metabolomics_summary').select('*').eq('user_id', selectedUserId),
      supabase.from('microbiome_summary').select('*').eq('user_id', selectedUserId),
      supabase.from('structured_lab_results').select('*').eq('user_id', selectedUserId),
      supabase.from('surveys_adherence_logs').select('*').eq('user_id', selectedUserId),
      supabase.from('wearable_daily_aggregates').select('*').eq('user_id', selectedUserId),
      supabase.from('pilot_user_data').select('*').eq('user_id', selectedUserId)
    ])

    // Check for errors
    const errors = [
      genomic.error,
      medications.error,
      metabolomics.error,
      microbiome.error,
      labResults.error,
      surveys.error,
      wearable.error,
      pilotUser.error
    ].filter(Boolean)

    if (errors.length > 0) {
      throw new Error(`Database errors: ${errors.map(e => e?.message).join(', ')}`)
    }

    const userData: UserData = {
      userId: selectedUserId,
      genomicCount: genomic.data?.length || 0,
      medicationsCount: medications.data?.length || 0,
      metabolomicsCount: metabolomics.data?.length || 0,
      microbiomeCount: microbiome.data?.length || 0,
      labResultsCount: labResults.data?.length || 0,
      surveysCount: surveys.data?.length || 0,
      wearableCount: wearable.data?.length || 0,
      pilotUserCount: pilotUser.data?.length || 0
    }

    console.log('User data loaded:', userData)
    console.log('Sample metabolomics data:', metabolomics.data?.[0])
    
    setUserData(userData)

    const totalRecords = Object.values(userData)
      .filter(v => typeof v === 'number')
      .reduce((sum, count) => sum + count, 0)

    if (totalRecords === 0) {
      setError('No data found for this user. Please ensure the user has health data in the database.')
    }
  } catch (err: any) {
    console.error('Error loading user data:', err)
    setError(`Failed to load user data: ${err.message}`)
  } finally {
    setIsLoading(false)
  }
}

  const generateRecommendations = async () => {
    if (!userId) {
      setError('Please enter a user ID')
      return
    }

    setIsGenerating(true)
    setError(null)
    setResult(null)

    try {
      const { data, error } = await supabase.functions.invoke(
        'generate-recommendations',
        {
          body: { userId }
        }
      )

      if (error) throw error

      if (!data.success) {
        throw new Error(data.error || 'Failed to generate recommendations')
      }

      setResult(data)
    } catch (err: any) {
      console.error('Error generating recommendations:', err)
      setError(`Generation failed: ${err.message}`)
    } finally {
      setIsGenerating(false)
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'badge-error'
      case 'medium':
        return 'badge-warning'
      default:
        return 'badge-success'
    }
  }

  return (
    <div className="container">
      {/* Header */}
      <div className="header">
        <h1>🧬 Phoenix AI Recommendation Engine</h1>
        <p>Testing Interface for Edge Function Integration</p>
        <span className={`badge ${connectionStatus === 'connected' ? 'badge-success' : connectionStatus === 'error' ? 'badge-error' : 'badge-warning'}`}>
          {connectionStatus === 'connected' ? '✓ Connected to test_env' : 
           connectionStatus === 'error' ? '✗ Connection Failed' : 
           '⋯ Checking Connection'}
        </span>
      </div>

      {/* Connection Error */}
      {connectionStatus === 'error' && error && (
        <div className="alert alert-error">
          <AlertCircle size={20} />
          <div>
            <strong>Connection Error</strong>
            <p>{error}</p>
          </div>
        </div>
      )}

      {/* User Selection */}
      <div className="card">
        <div className="card-header">
          <User size={24} />
          <h2 className="card-title">Select User</h2>
        </div>

        <div className="input-group">
          <label htmlFor="userId">User ID</label>
          <input
            id="userId"
            type="text"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            placeholder="Enter user ID or select from dropdown"
            disabled={connectionStatus !== 'connected'}
          />
        </div>

        {availableUsers.length > 0 && (
          <div className="input-group">
            <label htmlFor="userSelect">Or select from available users</label>
            <select
              id="userSelect"
              onChange={(e) => {
                setUserId(e.target.value)
                if (e.target.value) {
                  loadUserData(e.target.value)
                }
              }}
              value={userId}
              disabled={connectionStatus !== 'connected'}
            >
              <option value="">-- Select a user --</option>
              {availableUsers.map((id) => (
                <option key={id} value={id}>
                  {id}
                </option>
              ))}
            </select>
          </div>
        )}

        <button
          className="button button-secondary"
          onClick={() => userId && loadUserData(userId)}
          disabled={!userId || isLoading || connectionStatus !== 'connected'}
        >
          {isLoading ? (
            <>
              <Loader className="spinner" size={16} />
              Loading Data...
            </>
          ) : (
            <>
              <Database size={16} />
              Load User Data
            </>
          )}
        </button>
      </div>

      {/* User Data Summary */}
      {userData && (
        <div className="card">
          <div className="card-header">
            <Activity size={24} />
            <h2 className="card-title">Data Summary for {userData.userId}</h2>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-value">{userData.pilotUserCount}</div>
              <div className="stat-label">User Profile</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{userData.labResultsCount}</div>
              <div className="stat-label">Lab Results</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{userData.wearableCount}</div>
              <div className="stat-label">Wearable Data</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{userData.genomicCount}</div>
              <div className="stat-label">Genomic Data</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{userData.metabolomicsCount}</div>
              <div className="stat-label">Metabolomics</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{userData.microbiomeCount}</div>
              <div className="stat-label">Microbiome</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{userData.medicationsCount}</div>
              <div className="stat-label">Medications</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{userData.surveysCount}</div>
              <div className="stat-label">Surveys</div>
            </div>
          </div>

          <button
            className="button button-primary"
            onClick={generateRecommendations}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <>
                <Loader className="spinner" size={16} />
                Generating AI Recommendations...
              </>
            ) : (
              <>
                <Brain size={16} />
                Generate Recommendations
              </>
            )}
          </button>
        </div>
      )}

      {/* Error Display */}
      {error && !result && (
        <div className="alert alert-error">
          <AlertCircle size={20} />
          <div>
            <strong>Error</strong>
            <p>{error}</p>
          </div>
        </div>
      )}

      {/* Results */}
      {result && (
        <>
          <div className="alert alert-success">
            <CheckCircle size={20} />
            <div>
              <strong>Recommendations Generated Successfully!</strong>
              <p>Engine: {result.engine} | Recommendation ID: {result.recommendationId}</p>
            </div>
          </div>

          {result.recommendations.overallStrategy && (
            <div className="card">
              <div className="card-header">
                <Target size={24} />
                <h2 className="card-title">Overall Strategy</h2>
              </div>
              <p>{result.recommendations.overallStrategy}</p>
            </div>
          )}

          {result.recommendations.keyFindings && result.recommendations.keyFindings.length > 0 && (
            <div className="card">
              <div className="card-header">
                <TrendingUp size={24} />
                <h2 className="card-title">Key Findings</h2>
              </div>
              <ul style={{ paddingLeft: '1.5rem', lineHeight: '1.8' }}>
                {result.recommendations.keyFindings.map((finding, idx) => (
                  <li key={idx}>{finding}</li>
                ))}
              </ul>
            </div>
          )}

          {result.recommendations.warnings && result.recommendations.warnings.length > 0 && (
            <div className="alert alert-warning">
              <AlertCircle size={20} />
              <div>
                <strong>Important Warnings</strong>
                <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
                  {result.recommendations.warnings.map((warning, idx) => (
                    <li key={idx}>{warning}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <div>
            <h2 className="section-title">
              <Zap size={24} style={{ display: 'inline', marginRight: '0.5rem' }} />
              Personalized Recommendations ({result.recommendations.recommendations.length})
            </h2>

            <div className="grid grid-2">
              {result.recommendations.recommendations.map((rec, idx) => (
                <div key={idx} className="recommendation-card">
                  <div className="recommendation-header">
                    <div>
                      <div className="recommendation-name">{rec.name}</div>
                      <div style={{ marginTop: '0.25rem' }}>
                        <span className={`badge ${getPriorityColor(rec.priority)}`}>
                          {rec.priority} priority
                        </span>
                        <span className="badge" style={{ marginLeft: '0.5rem', background: '#e0e7ff', color: '#3730a3' }}>
                          {rec.category}
                        </span>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Confidence</div>
                      <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#667eea' }}>
                        {Math.round(rec.confidenceScore * 100)}%
                      </div>
                    </div>
                  </div>

                  <div className="recommendation-details">
                    <div style={{ marginBottom: '0.75rem' }}>
                      <strong>Dosage:</strong> {rec.dosage} {rec.unit} • {rec.frequency} • {rec.timing}
                    </div>
                    <div style={{ marginBottom: '0.75rem' }}>
                      <strong>Form:</strong> {rec.form}
                    </div>
                    <div style={{ marginBottom: '0.75rem' }}>
                      <strong>Reasoning:</strong> {rec.reasoning}
                    </div>

                    {rec.targetBiomarkers.length > 0 && (
                      <div style={{ marginBottom: '0.75rem' }}>
                        <strong>Target Biomarkers:</strong>
                        <div className="tags">
                          {rec.targetBiomarkers.map((marker, i) => (
                            <span key={i} className="tag">{marker}</span>
                          ))}
                        </div>
                      </div>
                    )}

                    {rec.expectedOutcomes.length > 0 && (
                      <div style={{ marginBottom: '0.75rem' }}>
                        <strong>Expected Outcomes:</strong>
                        <ul style={{ paddingLeft: '1.25rem', marginTop: '0.25rem' }}>
                          {rec.expectedOutcomes.map((outcome, i) => (
                            <li key={i}>{outcome}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {rec.monitoringRequirements.length > 0 && (
                      <div>
                        <strong>Monitoring:</strong>
                        <ul style={{ paddingLeft: '1.25rem', marginTop: '0.25rem' }}>
                          {rec.monitoringRequirements.map((req, i) => (
                            <li key={i}>{req}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {result.recommendations.followUpRecommendations && result.recommendations.followUpRecommendations.length > 0 && (
            <div className="card">
              <div className="card-header">
                <Clock size={24} />
                <h2 className="card-title">Follow-up Recommendations</h2>
              </div>
              <ul style={{ paddingLeft: '1.5rem', lineHeight: '1.8' }}>
                {result.recommendations.followUpRecommendations.map((rec, idx) => (
                  <li key={idx}>{rec}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="card">
            <div className="card-header">
              <FileText size={24} />
              <h2 className="card-title">Raw API Response</h2>
            </div>
            <div className="json-viewer">
              <pre>{JSON.stringify(result, null, 2)}</pre>
            </div>
          </div>
        </>
      )}
    </div>
  )
}