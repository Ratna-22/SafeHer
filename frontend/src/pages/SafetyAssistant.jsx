
import { useState } from 'react'
import { Link } from 'react-router-dom'
import './SafetyAssistant.css'

function SafetyAssistant() {
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const [chat, setChat] = useState([
    {
      sender: 'bot',
      text: 'Hi! 💗 I am SafeHer AI Safety Assistant. You can talk to me in Hindi or English about personal safety, travelling, harassment and emergencies.'
    }
  ])

  const suggestions = [
    'I feel unsafe while travelling',
    'What should I do if someone follows me?',
    'मुझे रास्ते में डर लग रहा है, क्या करूं?',
    'How can I stay safe at night?',
    'What should I do in an emergency?',
    'How can I protect myself online?'
  ]

  async function sendMessage(text = message) {
    const question = text.trim()

    if (!question || loading) return

    setChat(prev => [
      ...prev,
      { sender: 'user', text: question }
    ])

    setMessage('')
    setLoading(true)

    try {
      const history = chat
        .filter(item => item.sender === 'user' || item.sender === 'bot')
        .slice(-10)
        .map(item => ({
          role: item.sender === 'user' ? 'user' : 'model',
          text: item.text
        }))

      const response = await fetch(
        'http://localhost:5000/api/ai/chat',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            message: question,
            history
          })
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'AI response failed')
      }

      setChat(prev => [
        ...prev,
        { sender: 'bot', text: data.reply }
      ])

    } catch (error) {
      console.error('Chat Error:', error)

      setChat(prev => [
        ...prev,
        {
          sender: 'bot',
          text: 'Sorry! 💗 AI Assistant is temporarily unavailable. Please check your internet connection and try again. For immediate danger in India, call 112.'
        }
      ])

    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="assistant-page">

      <nav className="assistant-nav">
        <Link to="/dashboard" className="assistant-logo">
          🛡️ Safe<span>Her</span>
        </Link>

        <Link to="/dashboard" className="assistant-back">
          Back to Dashboard
        </Link>
      </nav>

      <main className="assistant-container">

        <div className="assistant-heading">
          <div className="assistant-avatar">🤖</div>

          <h1>AI Safety Assistant</h1>

          <p>Your personal safety companion 💗</p>

          <span className="assistant-status">
            ● Gemini AI Connected
          </span>
        </div>

        <div className="chat-box">

          <div className="chat-messages">

            {chat.map((item, index) => (
              <div
                key={index}
                className={`chat-message ${item.sender}`}
              >
                <div className="chat-avatar">
                  {item.sender === 'bot' ? '🤖' : '👩'}
                </div>

                <div className="chat-bubble">
                  {item.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="chat-message bot">
                <div className="chat-avatar">🤖</div>
                <div className="chat-bubble">
                  Thinking... 💗
                </div>
              </div>
            )}

          </div>

          <div className="suggestions">
            <p>Quick questions:</p>

            {suggestions.map((item, index) => (
              <button
                key={index}
                type="button"
                disabled={loading}
                onClick={() => sendMessage(item)}
              >
                {item}
              </button>
            ))}

          </div>

          <form
            className="chat-input-area"
            onSubmit={e => {
              e.preventDefault()
              sendMessage()
            }}
          >

            <input
              type="text"
              placeholder="Ask in Hindi or English..."
              value={message}
              onChange={e => setMessage(e.target.value)}
              disabled={loading}
            />

            <button type="submit" disabled={loading || !message.trim()}>
              {loading ? 'Please wait...' : 'Send ➤'}
            </button>

          </form>

        </div>

        <p className="assistant-disclaimer">
          AI-generated safety guidance may not always be accurate.
          This assistant does not provide real-time emergency monitoring.
          For immediate danger in India, call 112.
        </p>

      </main>
    </div>
  )
}

export default SafetyAssistant
