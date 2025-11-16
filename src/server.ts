import express from 'express'
import cors from 'cors'
import OpenAI from 'openai'

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

const app = express()
const PORT = 3001

app.use(cors())
app.use(express.json())

app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body

    const completion = await openai.chat.completions.create({
      model: 'gpt-5',
      messages: messages,
      max_completion_tokens: 8192,
    })

    res.json({
      message: completion.choices[0].message.content,
    })
  } catch (error: any) {
    console.error('Chat error:', error)
    res.status(500).json({ error: error.message })
  }
})

app.post('/api/vibe-coder', async (req, res) => {
  try {
    const { messages } = req.body

    const systemPrompt = `You are a professional software developer. When asked to create code:
1. Respond with a brief explanation of what you're building
2. Include the complete, production-ready code
3. Format code in markdown code blocks with the language specified
4. Include the filename in the format: \`\`\`typescript:filename.tsx

Always provide complete, working code that follows best practices.`

    const completion = await openai.chat.completions.create({
      model: 'gpt-5',
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages
      ],
      max_completion_tokens: 8192,
    })

    const response = completion.choices[0].message.content || ''
    
    const codeBlockRegex = /```(\w+)(?::(.+?))?\n([\s\S]+?)```/g
    const matches = [...response.matchAll(codeBlockRegex)]
    
    let code = null
    let fileName = null
    let language = null
    
    if (matches.length > 0) {
      const match = matches[0]
      language = match[1]
      fileName = match[2] || `component.${language}`
      code = match[3]
    }

    res.json({
      message: response,
      code,
      fileName,
      language,
    })
  } catch (error: any) {
    console.error('Vibe coder error:', error)
    res.status(500).json({ error: error.message })
  }
})

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 API server running on port ${PORT}`)
})
