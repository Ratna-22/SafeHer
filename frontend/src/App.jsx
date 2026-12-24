
import './App.css'

import { Routes, Route, Link, Navigate } from 'react-router-dom'

import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import EmergencyContacts from './pages/EmergencyContacts'
import LiveLocation from './pages/LiveLocation'
import SafetyAssistant from './pages/SafetyAssistant'
import NearbyHelp from './pages/NearbyHelp'

// Protected Route
function ProtectedRoute({ children }) {
  const token =
    localStorage.getItem('safeher_token') ||
    sessionStorage.getItem('safeher_token')

  if (!token) {
    return <Navigate to="/login" replace />
  }

  return children
}

// Home Page
function Home() {
  return (
    <div className="safeher">

      <nav className="navbar">
        <div className="logo">
          🛡️ Safe<span>Her</span>
        </div>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>

          <Link to="/login">
            <button className="login-btn">Login</button>
          </Link>
        </div>
      </nav>

      <section className="hero-section" id="home">

        <div className="hero-content">
          <p className="tagline">
            YOUR SAFETY. OUR PRIORITY.
          </p>

          <h1>
            Stay Safe.
            <br />
            Stay <span>Connected.</span>
          </h1>

          <p className="hero-text">
            SafeHer is a smart women's safety platform
            designed to provide quick help, emergency
            support and safety assistance when you need it most.
          </p>

          <div className="hero-buttons">
            <Link to="/login">
              <button className="sos-btn">
                🚨 Emergency SOS
              </button>
            </Link>

            <a href="#features">
              <button className="explore-btn">
                Explore SafeHer
              </button>
            </a>
          </div>
        </div>

        <div className="hero-card">
          <div className="shield">🛡️</div>
          <h2>You are not alone.</h2>
          <p>Help is always just one tap away.</p>
        </div>

      </section>

      <section className="features" id="features">

        <p className="section-tag">SMART SAFETY</p>

        <h2>Everything you need to feel safer</h2>

        <div className="feature-grid">

          <div className="feature-card">
            <div className="feature-icon">🚨</div>
            <h3>Emergency SOS</h3>
            <p>
              Activate the emergency SOS feature
              from your dashboard.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">📍</div>
            <h3>Live Location</h3>
            <p>View your current location on a map.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🤖</div>
            <h3>AI Safety Assistant</h3>
            <p>Get safety guidance and helpful information.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">👥</div>
            <h3>Emergency Contacts</h3>
            <p>Manage your trusted emergency contacts.</p>
          </div>

        </div>
      </section>

      <section id="about" className="features">
        <p className="section-tag">ABOUT SAFEHER</p>
        <h2>Smart safety for every woman.</h2>
        <p>
          Our mission is to make everyday journeys
          safer through accessible technology.
        </p>
      </section>

      <footer>
        <div className="logo">
          🛡️ Safe<span>Her</span>
        </div>
        <p>Smart safety for every woman.</p>
      </footer>

    </div>
  )
}

// Main App
function App() {
  return (
    <Routes>

      <Route path="/" element={<Home />} />

      <Route path="/login" element={<Login />} />

      <Route path="/signup" element={<Signup />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/live-location"
        element={
          <ProtectedRoute>
            <LiveLocation />
          </ProtectedRoute>
        }
      />

      <Route
        path="/emergency-contacts"
        element={
          <ProtectedRoute>
            <EmergencyContacts />
          </ProtectedRoute>
        }
      />

      <Route
        path="/safety-assistant"
        element={
          <ProtectedRoute>
            <SafetyAssistant />
          </ProtectedRoute>
        }
      />

      <Route
        path="/nearby-help"
        element={
          <ProtectedRoute>
            <NearbyHelp />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />

    </Routes>
  )
}

export default App
