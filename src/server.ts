import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import OpenAI from 'openai'
import { exec } from 'child_process'
import { promisify } from 'util'
import fs from 'fs/promises'
import path from 'path'
import net from 'node:net'
import { v4 as uuidv4 } from 'uuid'

// --- Types ---
interface BrandMemory {
  id: string
  content: string
  embedding?: number[] // In a real app, this would be a float array
  type: 'guideline' | 'example' | 'tone'
}

interface ContentPlan {
  id: string
  type: 'video_clip' | 'carousel' | 'fake_text'
  brand_id: string
  status: 'planning' | 'generating' | 'assembling' | 'ready' | 'failed'
  request: string
  plan_json?: any
  artifacts: {
    video_path?: string
    audio_path?: string
    thumbnail_path?: string
    images?: string[]
    transcript?: string
  }
}

// --- Configuration ---
const execAsync = promisify(exec)
const app = express()
const PREFERRED_PORT = Number(process.env.PORT || process.env.BACKEND_PORT || 3001)
const STORAGE_ROOT = path.resolve('workspace/storage')

// Ensure storage exists
fs.mkdir(path.join(STORAGE_ROOT, 'temp'), { recursive: true }).catch(console.error)
fs.mkdir(path.join(STORAGE_ROOT, 'outputs'), { recursive: true }).catch(console.error)
fs.mkdir(path.join(STORAGE_ROOT, 'brand_memory'), { recursive: true }).catch(console.error)

// --- Middleware ---
app.use(cors())
app.disable('x-powered-by')
app.use(express.json({ limit: '50mb' }))

// --- OpenAI Client ---
const apiKey = process.env.OPENAI_API_KEY
const openai = apiKey ? new OpenAI({ apiKey }) : null

// --- Mock Vector Store (In-Memory for now, replacing FAISS for simplicity in this env) ---
// In a full python env, we'd call out to a python script using `sentence-transformers`
const brandMemories: BrandMemory[] = []

async function searchBrandMemory(query: string): Promise<string> {
  // Mock semantic search: just return all for now or filter by basic keyword matching
  // In production: Call Python script `search_memory.py` with query
  return brandMemories.map(m => m.content).join('\n')
}

// --- Worker Wrappers ---

// 1. Image Generation (Stable Diffusion)
async function generateImage(prompt: string, outputPath: string): Promise<void> {
  // In production: Call Python script `generate_image.py` using Diffusers
  // Fallback: Generate a placeholder color block using FFMPEG or ImageMagick if available, or just copy a generic asset
  console.log(`[Worker] Generating image for: "${prompt}" -> ${outputPath}`)
  // Mock: Write a placeholder text file for now, or use ffmpeg to make a color frame
  const cmd = `ffmpeg -f lavfi -i color=c=blue:s=1024x1024:d=1 -frames:v 1 -y "${outputPath}"`
  try {
    await execAsync(cmd)
  } catch (e) {
    console.error('Failed to generate image placeholder:', e)
    await fs.writeFile(outputPath, 'Image Placeholder') 
  }
}

// 2. Video Editing (FFMPEG/MoviePy)
async function processVideo(task: any): Promise<string> {
  console.log('[Worker] Processing video...', task)
  // Mock: Return a dummy path
  return `outputs/video_${Date.now()}.mp4`
}

// 3. TTS (Coqui/System)
async function generateTTS(text: string, outputPath: string): Promise<void> {
  // In production: Call `tts --text "..." --out_path ...`
  console.log(`[Worker] Generating TTS: "${text}" -> ${outputPath}`)
  // Fallback: Copy a dummy audio file or use system say if Mac
  try {
    if (process.platform === 'darwin') {
      await execAsync(`say -o "${outputPath}" --data-format=LEF32@22050 "${text}"`)
    } else {
      // Windows/Linux dummy
      await fs.writeFile(outputPath, 'Dummy Audio Content')
    }
  } catch (e) {
    console.error('TTS failed:', e)
  }
}

// --- Endpoints ---

// 1. Orchestration: Plan Content
app.post('/api/orchestrate/plan', async (req, res) => {
  try {
    const { request, type, brandId } = req.body
    
    // 1. Retrieve Brand Context
    const brandContext = await searchBrandMemory(request)
    
    // 2. Generate Plan with GPT
    const systemPrompt = `You are a professional Content Planner.
    Goal: Create a detailed JSON plan for a ${type} based on the user request.
    Brand Context: ${brandContext || 'Default professional tone.'}
    
    Return ONLY JSON matching the schema for the requested type.`
    
    let plan = {}
    if (openai) {
      const completion = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: request }
        ],
        response_format: { type: "json_object" }
      })
      plan = JSON.parse(completion.choices[0].message.content || '{}')
    } else {
      // Offline fallback plan
      plan = {
        title: "Offline Plan",
        segments: [{ text: "Scene 1", duration: 5 }]
      }
    }
    
    const contentId = uuidv4()
    // Store plan state (in memory for now)
    
    res.json({ id: contentId, plan, status: 'planning' })
  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
})

// 2. Orchestration: Execute/Generate
app.post('/api/orchestrate/generate', async (req, res) => {
  try {
    const { planId, plan } = req.body
    
    // This would typically trigger background jobs (BullMQ / Redis)
    // For this demo, we simulate the worker loop
    
    console.log(`[Orchestrator] Starting generation for ${planId}`)
    
    // Example: If plan has images, generate them
    if (plan.slides) {
      for (const [i, slide] of plan.slides.entries()) {
        const outPath = path.join(STORAGE_ROOT, 'temp', `${planId}_slide_${i}.png`)
        await generateImage(slide.image_prompt, outPath)
      }
    }
    
    // Example: If plan has script, generate TTS
    if (plan.script) {
      const outPath = path.join(STORAGE_ROOT, 'temp', `${planId}_audio.wav`)
      await generateTTS(plan.script, outPath)
    }
    
    res.json({ status: 'generating', message: 'Workers started' })
  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
})

// 3. Brand Memory Management
app.post('/api/brand/memory', async (req, res) => {
  try {
    const { content, type } = req.body
    const memory: BrandMemory = {
      id: uuidv4(),
      content,
      type
    }
    brandMemories.push(memory)
    // In production: Compute embedding and save to Vector DB
    res.json({ success: true, id: memory.id })
  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
})

// 4. System Check
app.get('/api/system/status', async (req, res) => {
  // Check tools
  const tools = {
    ffmpeg: false,
    python: false,
    gpu: false
  }
  
  try { await execAsync('ffmpeg -version'); tools.ffmpeg = true } catch { /* ignore */ }
  try { await execAsync('python3 --version'); tools.python = true } catch { /* ignore */ }
  // Check for NVIDIA SMI for GPU
  try { await execAsync('nvidia-smi'); tools.gpu = true } catch { /* ignore */ }
  
  res.json({ 
    tools, 
    openai: !!openai,
    storage: STORAGE_ROOT 
  })
})

// 5. Chat Endpoint (Standard)
app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body
    if (!openai) {
      return res.json({ message: "OpenAI API Key not configured. Using offline mode." })
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages,
    })

    res.json({ message: completion.choices[0].message.content })
  } catch (error: any) {
    console.error('Chat Error:', error)
    res.status(500).json({ error: error.message })
  }
})

// 6. AI Shorts Generation Endpoint
app.post('/api/ai-shorts/generate', async (req, res) => {
  try {
    const { type, topic } = req.body
    if (!openai) {
      return res.status(503).json({ error: "OpenAI API Key not configured." })
    }

    const prompt = type === 'text_story' 
      ? `Create a realistic SMS conversation about "${topic}". 
        The conversation should be between two people (sender 'me' and 'them'). 
        Format the output as a JSON object with a 'messages' key, which is an array of objects with 'sender' ('me' or 'them') and 'text' properties. 
        Keep it engaging and under 10 messages. 
        If the topic relates to real-world recent events, use accurate info.`
      : `Generate a 'Would You Rather' scenario about "${topic}".
        Return a JSON object with 'optionA', 'optionB', and 'percentageA' (an integer between 0 and 100 representing how many people typically choose option A).`;

    const responseFormat: any = { type: "json_object" }

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o', // Or gpt-3.5-turbo if preferred for speed/cost
      messages: [
          { role: 'system', content: 'You are a creative writer helper. Output valid JSON.' },
          { role: 'user', content: prompt }
      ],
      response_format: responseFormat
    })

    const content = completion.choices[0].message.content || '{}'
    res.json(JSON.parse(content))

  } catch (error: any) {
    console.error('AI Shorts Generation Error:', error)
    res.status(500).json({ error: error.message })
  }
})

// --- Start Server ---
async function findAvailablePort(startPort: number): Promise<number> {
  for (let i = 0; i < 10; i++) {
    const port = startPort + i
    const isFree = await new Promise<boolean>(resolve => {
      const server = net.createServer().listen(port, () => {
        server.close(() => resolve(true))
      }).on('error', () => resolve(false))
    })
    if (isFree) return port
  }
  return startPort
}

findAvailablePort(PREFERRED_PORT).then(port => {
  app.listen(port, '0.0.0.0', () => {
    console.log(`🚀 Orchestration Server running on port ${port}`)
    console.log(`📂 Storage Root: ${STORAGE_ROOT}`)
  })
})
