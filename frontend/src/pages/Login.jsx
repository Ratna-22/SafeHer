
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Login.css'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)

  const navigate = useNavigate()

  async function handleLogin(e) {
    e.preventDefault()
    setMessage('')

    if (!email.trim() || !password.trim()) {
      setMessage('Please enter your email and password.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setMessage('Please enter a valid email address.')
      return
    }

    try {
      setLoading(true)

      const response = await fetch(
        'http://localhost:5000/api/auth/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: email.trim(),
            password
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Login failed.')
        return
      }

      // Save authentication token
      const storage = rememberMe ? localStorage : sessionStorage

      storage.setItem('safeher_token', data.token)
      storage.setItem('safeher_user', JSON.stringify(data.user))

      alert('Welcome to SafeHer! 💗')

      navigate('/dashboard')

    } catch (error) {
      console.error('Login Error:', error)
      setMessage('Cannot connect to server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">

        <Link to="/" className="login-logo">
          🛡️ Safe<span>Her</span>
        </Link>

        <h1>Welcome Back</h1>

        <p className="login-subtitle">
          Login to access your SafeHer account
        </p>

        <form onSubmit={handleLogin}>

          <div className="input-group">
            <label htmlFor="email">Email Address</label>

            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="password">Password</label>

            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          {message && (
            <p role="alert" className="login-message">
              {message}
            </p>
          )}

          <div className="login-options">

            <label>
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              Remember me
            </label>

            <button
              type="button"
              className="text-link"
              onClick={() =>
                setMessage('Password recovery will be added later.')
              }
            >
              Forgot Password?
            </button>

          </div>

          <button
            type="submit"
            className="login-submit"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>

        </form>

        <p className="signup-text">
          Don't have an account? <Link to="/signup">Create Account</Link>
        </p>

      </div>
    </div>
  )
}

export default Login
