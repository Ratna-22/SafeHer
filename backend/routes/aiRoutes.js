
import express from 'express'
import { GoogleGenAI } from '@google/genai'

const router = express.Router()

router.post('/chat', async (req, res) => {
  try {
    const { message, history = [] } = req.body

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a message.'
      })
    }

    // API key is read when the request arrives
    const apiKey = process.env.GEMINI_API_KEY

    if (!apiKey) {
      console.error('GEMINI_API_KEY is missing from environment')
      return res.status(500).json({
        success: false,
        message: 'Gemini API key is not configured.'
      })
    }

    const ai = new GoogleGenAI({
      apiKey: apiKey
    })

    const safeHistory = Array.isArray(history)
      ? history
          .filter(item =>
            ['user', 'model'].includes(item.role) &&
            typeof item.text === 'string'
          )
          .slice(-10)
      : []

    const prompt = [
      ...safeHistory.map(item => ({
        role: item.role,
        parts: [{ text: item.text }]
      })),
      {
        role: 'user',
        parts: [{ text: message.trim() }]
      }
    ]

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: prompt,
      config: {
        systemInstruction: `
You are SafeHer AI Safety Assistant.
Help users with personal safety, travel safety,
harassment, cyber safety and emergencies.
Reply in Hindi or English according to the user.
Give practical, calm and clear guidance.
If someone is in immediate danger in India,
tell them to call 112 and move to a safer
public place if possible.
Never claim that you contacted emergency services.
`
      }
    })

    return res.status(200).json({
      success: true,
      reply: response.text ||
        'Sorry, I could not generate a response.'
    })

  } catch (error) {
    console.error('Gemini API Error:', error)

    return res.status(500).json({
      success: false,
      message: 'AI assistant is temporarily unavailable.'
    })
  }
})

export default router
