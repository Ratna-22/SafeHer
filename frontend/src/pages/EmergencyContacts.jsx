
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import './EmergencyContacts.css'

function EmergencyContacts() {
  const [contacts, setContacts] = useState([])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const token =
    localStorage.getItem('safeher_token') ||
    sessionStorage.getItem('safeher_token')

  // Fetch contacts from MongoDB
  useEffect(() => {
    async function fetchContacts() {
      try {
        if (!token) {
          setMessage('Please login again to continue.')
          return
        }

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
          throw new Error(data.message || 'Unable to fetch contacts')
        }

        setContacts(data.contacts || [])

      } catch (error) {
        setMessage(error.message)
      } finally {
        setLoading(false)
      }
    }

    fetchContacts()
  }, [token])

  // Add contact to MongoDB
  async function addContact(e) {
    e.preventDefault()
    setMessage('')

    if (!/^[0-9]{10}$/.test(phone)) {
      setMessage('Please enter a valid 10-digit mobile number.')
      return
    }

    try {
      setSaving(true)

      const response = await fetch(
        'http://localhost:5000/api/auth/contacts',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            name: name.trim(),
            phone: phone.trim()
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to add contact')
      }

      setContacts(data.contacts || [])
      setName('')
      setPhone('')
      setMessage('Contact added successfully! 💗')

    } catch (error) {
      setMessage(error.message)
    } finally {
      setSaving(false)
    }
  }

  // Delete contact from MongoDB
  async function deleteContact(id) {
    setMessage('')

    try {
      const response = await fetch(
        `http://localhost:5000/api/auth/contacts/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete contact')
      }

      setContacts(data.contacts || [])
      setMessage('Contact deleted successfully!')

    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <div className="contacts-page">

      <nav className="contacts-nav">
        <Link to="/dashboard" className="contacts-logo">
          🛡️ Safe<span>Her</span>
        </Link>

        <Link to="/dashboard" className="back-btn">
          Back to Dashboard
        </Link>
      </nav>

      <main className="contacts-container">

        <h1>Emergency Contacts 👥</h1>

        <p>
          Add people you trust. Keep them ready for emergencies.
        </p>

        <form className="contact-form" onSubmit={addContact}>

          <label>Contact Name</label>

          <input
            type="text"
            placeholder="Enter full name"
            value={name}
            onChange={e => setName(e.target.value)}
            required
          />

          <label>Mobile Number</label>

          <input
            type="tel"
            placeholder="Enter 10-digit mobile number"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            maxLength={10}
            required
          />

          {message && (
            <p className="contact-error">{message}</p>
          )}

          <button type="submit" disabled={saving}>
            {saving ? 'Saving...' : '+ Add Contact'}
          </button>

        </form>

        <h2>My Trusted Contacts ({contacts.length})</h2>

        {loading ? (
          <p>Loading contacts...</p>
        ) : contacts.length === 0 ? (
          <p className="empty-contacts">
            No contacts added yet.
          </p>
        ) : (

          <div className="contact-list">

            {contacts.map(contact => (
              <div className="contact-item" key={contact._id}>

                <div>
                  <h3>{contact.name}</h3>
                  <p>📞 {contact.phone}</p>
                </div>

                <button
                  className="delete-contact"
                  onClick={() => deleteContact(contact._id)}
                >
                  Delete
                </button>

              </div>
            ))}

          </div>
        )}

      </main>
    </div>
  )
}

export default EmergencyContacts
