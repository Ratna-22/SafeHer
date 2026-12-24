
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Dashboard.css'

function Dashboard() {
  const [showConfirm, setShowConfirm] = useState(false)
  const [sosActive, setSosActive] = useState(false)
  const [contacts, setContacts] = useState([])
  const [location, setLocation] = useState(null)
  const [sosMessage, setSosMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()

  function openSOS() {
    setShowConfirm(true)
  }

  // Convert phone number into SMS-friendly format
  function formatPhoneNumber(phone) {
    const digits = String(phone).replace(/\D/g, '')

    if (digits.length === 10) {
      return `+91${digits}`
    }

    if (digits.length === 12 && digits.startsWith('91')) {
      return `+${digits}`
    }

    if (digits.length === 11 && digits.startsWith('0')) {
      return `+91${digits.slice(1)}`
    }

    return digits ? `+${digits}` : ''
  }

  // Get current location using Promise
  function getCurrentLocation() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Location is not supported by your browser.'))
        return
      }

      navigator.geolocation.getCurrentPosition(
        position => resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        }),
        error => {
          if (error.code === 1) {
            reject(new Error('Location permission denied. Please allow location access.'))
          } else if (error.code === 2) {
            reject(new Error('Unable to detect your location.'))
          } else {
            reject(new Error('Location request timed out. Please try again.'))
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 0
        }
      )
    })
  }

  // Activate SOS
  async function handleSOS() {
    setShowConfirm(false)
    setSosActive(true)
    setLoading(true)
    setLocation(null)
    setContacts([])
    setSosMessage('Fetching your emergency contacts...')

    try {
      const token =
        localStorage.getItem('safeher_token') ||
        sessionStorage.getItem('safeher_token')

      if (!token) {
        throw new Error('Please login again to continue.')
      }

      // Fetch emergency contacts
      const response = await fetch(
        'http://localhost:5000/api/auth/contacts',
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch contacts.')
      }

      const savedContacts = data.contacts || []
      setContacts(savedContacts)

      // Detect location
      setSosMessage('Detecting your current location...')

      try {
        const currentLocation = await getCurrentLocation()

        setLocation(currentLocation)
        setSosMessage(
          'Your location is ready. You can now share it with your trusted contacts.'
        )
      } catch (locationError) {
        setSosMessage(
          `${locationError.message} You can still call emergency services or contact your trusted people.`
        )
      }

    } catch (error) {
      console.error('SOS Error:', error)
      setSosMessage(error.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  // Close SOS Panel
  function closeSOS() {
    setSosActive(false)
    setLocation(null)
    setContacts([])
    setSosMessage('')
    setLoading(false)
  }

  // Logout
  function handleLogout() {
    localStorage.removeItem('safeher_token')
    sessionStorage.removeItem('safeher_token')
    localStorage.removeItem('safeher_user')
    sessionStorage.removeItem('safeher_user')

    navigate('/login', { replace: true })
  }

  // Google Maps link
  const mapLink = location
    ? `https://www.google.com/maps?q=${location.latitude},${location.longitude}`
    : ''

  // Emergency SMS message
  const smsMessage = location
    ? `EMERGENCY! I need help. My current location is: ${mapLink}`
    : 'EMERGENCY! I need help. Please contact me immediately.'

  return (
    <div className="dashboard-page">

      {/* Navbar */}
      <nav className="dashboard-nav">
        <Link to="/" className="dashboard-logo">
          🛡️ Safe<span>Her</span>
        </Link>

        <button
          type="button"
          className="logout-btn"
          onClick={handleLogout}
        >
          Logout
        </button>
      </nav>

      <main className="dashboard-content">

        {/* Welcome Section */}
        <div className="dashboard-welcome">
          <p className="dashboard-tag">
            YOUR PERSONAL SAFETY SPACE
          </p>

          <h1>Welcome to SafeHer 💗</h1>

          <p className="dashboard-intro">
            Your safety matters. What would you like to do today?
          </p>
        </div>

        {/* Dashboard Cards */}
        <div className="dashboard-grid">

          {/* Emergency SOS */}
          <div className="dashboard-card sos-card">
            <div className="dashboard-icon">🚨</div>
            <h2>Emergency SOS</h2>

            <p>
              Get quick access to emergency calling and trusted contacts.
            </p>

            <button
              type="button"
              className="dashboard-action"
              onClick={openSOS}
            >
              Activate SOS
            </button>
          </div>

          {/* Live Location */}
          <div className="dashboard-card">
            <div className="dashboard-icon">📍</div>
            <h2>Live Location</h2>

            <p>
              View your current location on the map.
            </p>

            <Link to="/live-location" className="dashboard-action">
              Track My Location
            </Link>
          </div>

          {/* Emergency Contacts */}
          <div className="dashboard-card">
            <div className="dashboard-icon">👥</div>
            <h2>Emergency Contacts</h2>

            <p>
              Add and manage your trusted contacts.
            </p>

            <Link to="/emergency-contacts" className="dashboard-action">
              Manage Contacts
            </Link>
          </div>

          {/* AI Safety Assistant */}
          <div className="dashboard-card">
            <div className="dashboard-icon">🤖</div>
            <h2>AI Safety Assistant</h2>

            <p>
              Get smart safety guidance and helpful information.
            </p>

            <Link to="/safety-assistant" className="dashboard-action">
              Chat with Assistant
            </Link>
          </div>

          {/* Nearby Help */}
          <div className="dashboard-card">
            <div className="dashboard-icon">🗺️</div>
            <h2>Nearby Help</h2>

            <p>
              Find nearby hospitals, police stations,
              medical stores and safe places.
            </p>

            <Link to="/nearby-help" className="dashboard-action">
              Find Nearby Help
            </Link>
          </div>

        </div>

        {/* SOS Activated Panel */}
        {sosActive && (
          <section className="safety-tip sos-status-panel">

            <div className="safety-tip-icon">🚨</div>

            <div>
              <h3>Emergency SOS Activated</h3>

              <p>{sosMessage}</p>

              {loading && (
                <p>⏳ Please wait...</p>
              )}

              {/* Location */}
              {location && (
                <p>
                  📍{' '}
                  <a
                    href={mapLink}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View My Location on Google Maps
                  </a>
                </p>
              )}

              {/* Emergency Helpline */}
              <p>
                📞{' '}
                <a href="tel:112">
                  Call Emergency Helpline 112
                </a>
              </p>

              {/* Trusted Contacts */}
              <h3>Notify Your Trusted Contacts</h3>

              {!loading && contacts.length === 0 ? (
                <p>
                  No emergency contacts found.
                  Please add contacts first.
                </p>
              ) : (
                contacts.map(contact => {
                  const phone = formatPhoneNumber(contact.phone)

                  return (
                    <div
                      className="trusted-contact-item"
                      key={contact._id}
                    >
                      <p>
                        <strong>{contact.name}</strong>
                        {' '}({contact.phone})
                      </p>

                      {phone ? (
                        <a
                          className="sms-action-btn"
                          href={`sms:${phone}?body=${encodeURIComponent(smsMessage)}`}
                        >
                          <span>✉</span>
                          Send Emergency SMS
                        </a>
                      ) : (
                        <p>Invalid contact number.</p>
                      )}
                    </div>
                  )
                })
              )}

              {/* Close SOS */}
              <button
                type="button"
                className="dashboard-action"
                onClick={closeSOS}
                disabled={loading}
              >
                Close SOS Panel
              </button>

              <p className="sms-disclaimer">
                SMS is only prepared for you. Review the message
                and press Send in your messaging app.
                No alert is sent automatically.
              </p>
            </div>

          </section>
        )}

        {/* Safety Reminder */}
        <section className="safety-tip">
          <div className="safety-tip-icon">💗</div>

          <div>
            <h3>A Little Safety Reminder</h3>

            <p>
              Keep your emergency contacts updated and share
              your travel plans with someone you trust.
              Stay aware of your surroundings and keep your
              phone charged.
            </p>
          </div>
        </section>

      </main>

      {/* SOS Confirmation Popup */}
      {showConfirm && (
        <div className="sos-modal-overlay">
          <div className="sos-modal">

            <div className="dashboard-icon">🚨</div>

            <h2>Activate Emergency SOS?</h2>

            <p>
              This will fetch your emergency contacts and
              prepare your location and emergency contact
              options. No message will be sent automatically.
            </p>

            <div className="sos-modal-buttons">
              <button
                type="button"
                className="sos-cancel"
                onClick={() => setShowConfirm(false)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="sos-confirm"
                onClick={handleSOS}
              >
                Yes, Activate
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  )
}

export default Dashboard
