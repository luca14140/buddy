import { useState } from 'react'
import API from '../api'

interface LoginProps {
  onLogin: (user: any) => void
}

export default function Login({ onLogin }: LoginProps) {
  const [role, setRole] = useState('parent')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const demoCredentials: Record<string, { email: string; password: string }> = {
    parent: { email: 'sarah@example.com', password: 'parent123' },
    driver: { email: 'john@busbuddy.com', password: 'driver123' },
    admin: { email: 'admin@busbuddy.com', password: 'admin123' },
  }

  const fillDemo = () => {
    const creds = demoCredentials[role]
    setEmail(creds.email)
    setPassword(creds.password)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await API.post('/login/', { email, password, role })
      localStorage.setItem('access_token', res.data.access)
      localStorage.setItem('refresh_token', res.data.refresh)
      onLogin(res.data.user)
    } catch (err: any) {
      setError(err.response?.data?.error || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-logo">🚌</div>
        <h1 className="login-title">
          <span>Bus</span><span>Buddy</span>
        </h1>
        <p className="login-subtitle">Child Safety Tracking System</p>

        <div className="role-tabs">
          {[
            { key: 'parent', icon: '👨‍👧', label: 'Parent' },
            { key: 'driver', icon: '🚐', label: 'Driver' },
            { key: 'admin', icon: '⚙️', label: 'Admin' },
          ].map(tab => (
            <button
              key={tab.key}
              className={`role-tab ${role === tab.key ? 'active' : ''}`}
              onClick={() => { setRole(tab.key); setError('') }}
            >
              <span className="icon">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {error && <div className="login-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="email@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
            <p className="demo-hint">Demo: <a onClick={fillDemo}>{demoCredentials[role].email}</a></p>
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
            <p className="demo-hint">Demo password: {demoCredentials[role].password}</p>
          </div>
          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In Securely'} 🔒
          </button>
        </form>
      </div>
    </div>
  )
}
