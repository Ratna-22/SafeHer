
import { useState } from 'react'
import { Link } from 'react-router-dom'
import './LiveLocation.css'

function LiveLocation() {
  const [location, setLocation] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function getLocation() {
    setError('')
    setLoading(true)

    if (!navigator.geolocation) {
      setError('Your browser does not support location tracking.')
      setLoading(false)
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy
        })
        setLoading(false)
      },
      (err) => {
        setError(
          err.code === 1
            ? 'Location permission denied. Please allow location access.'
            : 'Unable to get your location. Please try again.'
        )
        setLoading(false)
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      }
    )
  }

  const mapUrl = location
    ? `https://www.google.com/maps?q=${location.latitude},${location.longitude}`
    : ''

  return (
    <div className="location-page">

      <nav className="location-nav">
        <Link to="/dashboard" className="location-logo">
          🛡️ Safe<span>Her</span>
        </Link>

        <Link to="/dashboard" className="location-back">
          Back to Dashboard
        </Link>
      </nav>

      <main className="location-container">

        <div className="location-heading">
          <span>📍</span>
          <h1>Live Location</h1>
          <p>Know where you are. Stay connected and safe.</p>
        </div>

        <div className="location-card">

          <div className="location-icon">🌍</div>

          <h2>Your Current Location</h2>

          <p>
            Allow location access to find your current position.
          </p>

          <button
            className="location-button"
            onClick={getLocation}
            disabled={loading}
          >
            {loading ? 'Getting Location...' : '📍 Get My Location'}
          </button>

          {error && (
            <p className="location-error" role="alert">
              {error}
            </p>
          )}

          {location && (
            <div className="location-details">

              <h3>📌 Location Found!</h3>

              <p>
                <strong>Latitude:</strong> {location.latitude}
              </p>

              <p>
                <strong>Longitude:</strong> {location.longitude}
              </p>

              <p>
                <strong>Accuracy:</strong> Approximately
                {Math.round(location.accuracy)} metres
              </p>

              <a
                href={mapUrl}
                target="_blank"
                rel="noreferrer"
                className="map-link"
              >
                Open Location in Google Maps ↗
              </a>

              <iframe
                title="Your current location on map"
                className="location-map"
                src={`https://maps.google.com/maps?q=${location.latitude},${location.longitude}&z=15&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />

            </div>
          )}

          <p className="location-note">
            🔒 Your location is displayed on this page.
            It is not automatically shared with anyone.
          </p>

        </div>

      </main>
    </div>
  )
}

export default LiveLocation
