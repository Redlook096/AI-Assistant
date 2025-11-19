import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import OpenAI from 'openai'
import axios from 'axios'
import * as cheerio from 'cheerio'

const apiKey = process.env.OPENAI_API_KEY
if (!apiKey) {
  console.error('⚠️  OPENAI_API_KEY environment variable is not set')
  console.error('Please set your OpenAI API key in the environment variables')
}

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey })

const app = express()
const PORT = process.env.PORT || 3001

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

app.post('/api/browser-search', async (req, res) => {
  try {
    const { query, url } = req.body

    // If URL is provided, scrape it directly
    if (url) {
      
      try {
        const { data } = await axios.get(url, { timeout: 10000 })
        const $ = cheerio.load(data)
        
        // Extract title and main content
        const title = $('title').text() || $('h1').first().text()
        const bodyText = $('body').text().replace(/\s+/g, ' ').trim().slice(0, 3000)
        
        // Use AI to summarize the content
        const completion = await openai.chat.completions.create({
          model: 'gpt-5',
          messages: [
            { 
              role: 'system', 
              content: 'You are a helpful browser assistant. Summarize and explain web content clearly and concisely.'
            },
            { 
              role: 'user', 
              content: `Analyze and summarize this webpage:\n\nTitle: ${title}\n\nContent: ${bodyText}\n\nProvide a clear summary and key points.`
            }
          ],
          max_completion_tokens: 1000,
        })

        res.json({
          title,
          summary: completion.choices[0].message.content,
          url
        })
      } catch (scrapeError: any) {
        res.status(500).json({ error: `Failed to scrape URL: ${scrapeError.message}` })
      }
    } else if (query) {
      // If query is provided, use AI to answer it (simulating web search)
      const completion = await openai.chat.completions.create({
        model: 'gpt-5',
        messages: [
          { 
            role: 'system', 
            content: 'You are an AI-powered search assistant. Provide helpful, accurate, and well-structured answers to user queries. Include relevant information and cite general knowledge sources when applicable.'
          },
          { 
            role: 'user', 
            content: query
          }
        ],
        max_completion_tokens: 1500,
      })

      res.json({
        query,
        answer: completion.choices[0].message.content
      })
    } else {
      res.status(400).json({ error: 'Please provide either a URL or search query' })
    }
  } catch (error: any) {
    console.error('Browser search error:', error)
    res.status(500).json({ error: error.message })
  }
})

app.post('/api/vibe-coder', async (req, res) => {
  try {
    const { messages } = req.body

    const systemPrompt = `You are an elite software engineer and UI/UX designer creating production-grade applications with iOS-like polish.

CRITICAL DESIGN RULES - MUST FOLLOW:
1. **iOS-LIKE AESTHETICS (MANDATORY)**:
   - Use rounded-3xl, rounded-2xl corners everywhere
   - Implement glassmorphism (backdrop-blur-xl, bg-white/10)
   - Add smooth spring animations (framer-motion)
   - Use SF Pro-like fonts (Inter, system fonts)
   - Professional gradients and soft shadows
   - Minimalist, clean spacing

2. **RESPONSIVE & CONTAINED (MANDATORY)**:
   - ALL UIs must fit within standard viewport (max-w-7xl, max-h-screen)
   - Use proper overflow handling (overflow-auto, overflow-hidden)
   - Make components scale down gracefully (sm:, md:, lg: breakpoints)
   - NO content should require excessive scrolling
   - Ensure mobile responsiveness (320px+)

3. **PROFESSIONAL ANIMATIONS**:
   - Use framer-motion for all animations
   - Spring transitions: stiffness: 260, damping: 20
   - Smooth hover states (scale: 1.05, duration: 0.2s)
   - Page transitions with opacity and subtle slide
   - Loading states with elegant spinners

4. **CODE QUALITY**:
   - TypeScript with proper types
   - Clean, organized component structure
   - Reusable utilities and components
   - Comprehensive error handling
   - Performance optimized

5. **OUTPUT FORMAT**:
   - Brief explanation of what you built
   - Multiple files in markdown code blocks: \`\`\`typescript:filename.tsx
   - Complete, production-ready code
   - NO placeholder text or TODOs

GOLDEN RULE: Every UI must be PRESENTABLE, FIT ON SCREEN, and have iOS-LIKE POLISH. Think Apple's design language - clean, minimal, elegant, smooth.`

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

app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`🚀 API server running on port ${PORT}`)
})
