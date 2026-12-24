
import { useState } from 'react'
import { Link } from 'react-router-dom'
import './NearbyHelp.css'

const SEARCH_RADIUS = 35000

const categories = [
  { id: 'police station', name: 'Police Stations', icon: '🚓' },
  { id: 'hospital', name: 'Hospitals', icon: '🏥' },
  { id: 'medical store', name: 'Medical Stores', icon: '💊' },
  { id: 'safe public places', name: 'Public Parks', icon: '🌳' }
]

const OVERPASS_SERVERS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter'
]

function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) ** 2

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function getFilter(category) {
  switch (category) {
    case 'police station':
      return '["amenity"="police"]'

    case 'hospital':
      return '["amenity"~"hospital|clinic|doctors"]'

    case 'medical store':
      return '["amenity"="pharmacy"]'

    case 'safe public places':
      return '["leisure"="park"]'

    default:
      return '["amenity"="hospital"]'
  }
}

function getPlaceName(tags, category) {
  return (
    tags.name ||
    tags['name:en'] ||
    categories.find(item => item.id === category)?.name ||
    'Nearby Place'
  )
}

function getAddress(tags) {
  const parts = [
    tags['addr:housenumber'],
    tags['addr:street'],
    tags['addr:suburb'],
    tags['addr:city']
  ].filter(Boolean)

  return parts.length
    ? parts.join(', ')
    : 'Address not available'
}

function NearbyHelp() {
  const [location, setLocation] = useState(null)
  const [loading, setLoading] = useState(false)
  const [loadingPlaces, setLoadingPlaces] = useState(false)
  const [error, setError] = useState('')
  const [placesError, setPlacesError] = useState('')
  const [places, setPlaces] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('hospital')

  // Fetch nearby places with server fallback
  async function fetchNearbyPlaces(latitude, longitude, category) {
    setLoadingPlaces(true)
    setPlacesError('')
    setPlaces([])

    const filter = getFilter(category)

    const query = `
      [out:json][timeout:35];
      (
        node(around:${SEARCH_RADIUS},${latitude},${longitude})${filter};
        way(around:${SEARCH_RADIUS},${latitude},${longitude})${filter};
        relation(around:${SEARCH_RADIUS},${latitude},${longitude})${filter};
      );
      out center tags;
    `

    let data = null
    let lastError = null

    for (const server of OVERPASS_SERVERS) {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 45000)

      try {
        const response = await fetch(server, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8'
          },
          body: `data=${encodeURIComponent(query)}`,
          signal: controller.signal
        })

        if (!response.ok) {
          throw new Error(`Server returned ${response.status}`)
        }

        data = await response.json()
        break

      } catch (err) {
        lastError = err
        console.error(`Overpass server failed: ${server}`, err)

      } finally {
        clearTimeout(timeoutId)
      }
    }

    if (!data) {
      setPlacesError(
        lastError?.name === 'AbortError'
          ? 'Search timed out. Please try again.'
          : 'Nearby places service is temporarily unavailable. Please try again later.'
      )
      setLoadingPlaces(false)
      return
    }

    try {
      const results = (data.elements || [])
        .map(item => {
          const lat = item.lat ?? item.center?.lat
          const lon = item.lon ?? item.center?.lon

          if (lat == null || lon == null) return null

          const tags = item.tags || {}

          const distance = getDistance(
            latitude,
            longitude,
            lat,
            lon
          )

          return {
            id: `${item.type}-${item.id}`,
            name: getPlaceName(tags, category),
            address: getAddress(tags),
            distance,
            lat,
            lon
          }
        })
        .filter(Boolean)
        .filter(place => place.distance <= SEARCH_RADIUS / 1000)
        .sort((a, b) => a.distance - b.distance)

      // Remove duplicate places with same coordinates and name
      const seen = new Set()

      const uniqueResults = results.filter(place => {
        const key = `${place.name.toLowerCase()}-${place.lat.toFixed(4)}-${place.lon.toFixed(4)}`

        if (seen.has(key)) return false

        seen.add(key)
        return true
      })

      setPlaces(uniqueResults)

      if (uniqueResults.length === 0) {
        setPlacesError(
          'No listed places found in this category within 35 km. Try another category.'
        )
      }

    } catch (err) {
      console.error('Places processing error:', err)
      setPlacesError('Unable to process nearby places. Please try again.')
    }

    setLoadingPlaces(false)
  }

  // Detect current location
  function getLocation() {
    if (!navigator.geolocation) {
      setError('Your browser does not support location services.')
      return
    }

    setLoading(true)
    setError('')
    setPlacesError('')
    setPlaces([])

    navigator.geolocation.getCurrentPosition(
      position => {
        const newLocation = {
          lat: position.coords.latitude,
          lon: position.coords.longitude
        }

        setLocation(newLocation)
        setLoading(false)

        fetchNearbyPlaces(
          newLocation.lat,
          newLocation.lon,
          selectedCategory
        )
      },
      err => {
        setLoading(false)

        if (err.code === 1) {
          setError('Location permission denied. Please allow location access.')
        } else if (err.code === 2) {
          setError('Your location is currently unavailable.')
        } else {
          setError('Location request timed out. Please try again.')
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      }
    )
  }

  // Change category
  function handleCategoryChange(category) {
    setSelectedCategory(category)

    if (location) {
      fetchNearbyPlaces(location.lat, location.lon, category)
    }
  }

  // Open Google Maps
  function openGoogleMaps() {
    if (!location) return

    const url = `https://www.google.com/maps/search/?api=1&query=${location.lat},${location.lon}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  // Get directions
  function openDirections(place) {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lon}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  function formatDistance(distance) {
    if (distance < 1) {
      return `${Math.round(distance * 1000)} m`
    }

    return `${distance.toFixed(1)} km`
  }

  const mapQuery = location
    ? `${location.lat},${location.lon}`
    : 'Raebareli'

  const mapUrl =
    `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=14&output=embed`

  return (
    <div className="nearby-page">

      {/* Navbar */}
      <nav className="nearby-nav">
        <Link to="/dashboard" className="nearby-back">
          ← Dashboard
        </Link>

        <h2>SafeHer</h2>

        <span>Nearby Help</span>
      </nav>

      <main className="nearby-container">

        {/* Header */}
        <section className="nearby-header">
          <h1>Find Help Near You</h1>

          <p>
            Find nearby police stations, hospitals, medical stores
            and public parks within 35 km.
          </p>

          <button
            className="location-btn"
            type="button"
            onClick={getLocation}
            disabled={loading || loadingPlaces}
          >
            {loading
              ? 'Detecting Location...'
              : '📍 Detect My Location'}
          </button>

          {error && (
            <p className="nearby-error">{error}</p>
          )}

          {location && (
            <p className="location-success">
              ✅ Your location detected successfully!
            </p>
          )}
        </section>

        {/* Categories */}
        <section className="nearby-categories">
          <h2>Select Category</h2>

          <div className="category-buttons">
            {categories.map(category => (
              <button
                key={category.id}
                type="button"
                disabled={loadingPlaces}
                className={
                  selectedCategory === category.id
                    ? 'category-btn active'
                    : 'category-btn'
                }
                onClick={() => handleCategoryChange(category.id)}
              >
                <span>{category.icon}</span>
                {category.name}
              </button>
            ))}
          </div>
        </section>

        {/* Map */}
        <section className="nearby-map-section">
          <div className="nearby-section-heading">
            <h2>Your Location on Map</h2>

            {location && (
              <button
                type="button"
                className="map-open-btn"
                onClick={openGoogleMaps}
              >
                Open Google Maps
              </button>
            )}
          </div>

          <iframe
            title="Nearby Help Map"
            src={mapUrl}
            width="100%"
            height="350"
            style={{ border: 0, borderRadius: '14px' }}
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          />
        </section>

        {/* Results */}
        <section className="nearby-results">
          <h2>
            {categories.find(
              category => category.id === selectedCategory
            )?.icon}{' '}
            Nearby Places
          </h2>

          <p className="nearby-radius">
            Search radius: 35 km
          </p>

          {!location && (
            <p>
              Detect your location first to find nearby places.
            </p>
          )}

          {loadingPlaces && (
            <p className="nearby-loading">
              Searching nearby places... Please wait.
            </p>
          )}

          {placesError && (
            <p className="nearby-error">
              {placesError}
            </p>
          )}

          <div className="nearby-results-list">
            {places.map(place => (
              <div
                className="nearby-result-card"
                key={place.id}
              >
                <div className="nearby-place-info">
                  <h3>{place.name}</h3>

                  <p>{place.address}</p>

                  <span>
                    📍 {formatDistance(place.distance)} away
                  </span>
                </div>

                <button
                  type="button"
                  className="nearby-directions-btn"
                  onClick={() => openDirections(place)}
                >
                  Get Directions
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Safety Reminder */}
        <section className="nearby-safety-note">
          <h3>Safety Reminder</h3>

          <p>
            In an emergency, call 112 (India emergency helpline).
            Public parks are not verified safe zones.
            Always check the surroundings before visiting.
          </p>

          <p>
            Nearby listings are provided by OpenStreetMap
            and may be incomplete or outdated.
          </p>
        </section>

      </main>
    </div>
  )
}

export default NearbyHelp
