import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import { letterData } from './letter.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = Number(process.env.PORT) || 3001
const DATA_DIR = path.join(__dirname, 'data')
const REPLIES_FILE = path.join(DATA_DIR, 'replies.json')
const CLIENT_DIST = path.resolve(__dirname, '../client/dist')

const ALLOWED_MOODS = new Set(letterData.replySection.moods.map((m) => m.id))
const sseClients = new Set()

app.use(express.json({ limit: '16kb' }))

function broadcastEvent(eventName, payload) {
  const frame = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`
  for (const res of sseClients) {
    try {
      res.write(frame)
    } catch {
      sseClients.delete(res)
    }
  }
}

// Keep mobile & proxy SSE connections alive
const heartbeatTimer = setInterval(() => {
  for (const res of sseClients) {
    try {
      res.write(': ping\n\n')
    } catch {
      sseClients.delete(res)
    }
  }
}, 25000)
heartbeatTimer.unref()

async function readReplies() {
  try {
    const raw = await fs.readFile(REPLIES_FILE, 'utf8')
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    if (error.code === 'ENOENT') {
      return []
    }
    throw error
  }
}

async function writeReplies(replies) {
  await fs.mkdir(DATA_DIR, { recursive: true })
  const tempFile = `${REPLIES_FILE}.${crypto.randomUUID()}.tmp`
  await fs.writeFile(tempFile, JSON.stringify(replies, null, 2), 'utf8')
  await fs.rename(tempFile, REPLIES_FILE)
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', liveClients: sseClients.size })
})

app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache, no-transform')
  res.setHeader('Connection', 'keep-alive')
  res.setHeader('X-Accel-Buffering', 'no')
  res.flushHeaders?.()

  res.write(`event: connected\ndata: ${JSON.stringify({ ok: true, serverTime: new Date().toISOString() })}\n\n`)
  sseClients.add(res)

  req.on('close', () => {
    sseClients.delete(res)
  })
})

app.get('/api/letter', (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache')
  res.json(letterData)
})

app.get('/api/replies', async (_req, res, next) => {
  try {
    res.setHeader('Cache-Control', 'no-cache')
    const replies = await readReplies()
    res.json(replies)
  } catch (error) {
    next(error)
  }
})

app.post('/api/replies', async (req, res, next) => {
  try {
    const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : ''
    const rawFrom = typeof req.body?.from === 'string' ? req.body.from.trim() : ''
    const rawMood = typeof req.body?.mood === 'string' ? req.body.mood.trim() : 'smiling'

    if (!rawMessage) {
      res.status(400).json({ error: 'Please write a little note before sending.' })
      return
    }

    if (rawMessage.length > 1000) {
      res.status(400).json({ error: 'Keep your note under 1,000 characters.' })
      return
    }

    if (rawFrom.length > 60) {
      res.status(400).json({ error: 'Name must be 60 characters or fewer.' })
      return
    }

    const mood = ALLOWED_MOODS.has(rawMood) ? rawMood : 'smiling'

    const entry = {
      id: crypto.randomUUID(),
      from: rawFrom || letterData.envelope.recipient,
      mood,
      message: rawMessage,
      createdAt: new Date().toISOString(),
    }

    const existing = await readReplies()
    const updated = [entry, ...existing].slice(0, 100)
    await writeReplies(updated)

    broadcastEvent('reply-added', entry)

    res.status(201).json(entry)
  } catch (error) {
    next(error)
  }
})

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Not found' })
})

app.use(express.static(CLIENT_DIST))

app.use(async (req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    next()
    return
  }

  try {
    await fs.access(path.join(CLIENT_DIST, 'index.html'))
    res.sendFile(path.join(CLIENT_DIST, 'index.html'))
  } catch {
    res.status(200).send(
      '<!doctype html><html><body style="background:#070a1c;color:#f5dfa3;font-family:sans-serif;padding:40px;"><h1>Love Letter Express</h1><p>API is running. Run <code>npm run dev</code> or <code>npm run build</code> to view the frontend.</p></body></html>',
    )
  }
})

app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Invalid JSON payload.' })
    return
  }
  console.error(err)
  res.status(500).json({ error: 'Something went wrong on our end.' })
})

app.listen(PORT, () => {
  console.log(`Love Letter Express listening on http://localhost:${PORT}`)
})
