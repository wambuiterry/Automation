import express from 'express'
import { createServer } from 'http'
import { Server as SocketIOServer } from 'socket.io'
import dotenv from 'dotenv'
import { createClient } from 'redis'
import * as Y from 'yjs'
import { DocumentManager } from './utils/documentManager'
import { setupSocketHandlers } from './handlers/socketHandlers'

dotenv.config()

const app = express()
const httpServer = createServer(app)
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
    methods: ['GET', 'POST'],
  },
  transports: ['websocket', 'polling'],
})

// Middleware
app.use(express.json())
app.use(express.static('public'))

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  })
})

app.get('/api/documents/:id', (req, res) => {
  const docManager = DocumentManager.getInstance()
  const doc = docManager.getDocument(req.params.id)
  if (doc) {
    res.json({
      id: req.params.id,
      content: doc.ytext.toString(),
      users: Array.from(doc.users.values()),
    })
  } else {
    res.status(404).json({ error: 'Document not found' })
  }
})

// Initialize Redis client
const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379',
})

redisClient.on('connect', () => {
  console.log('✅ Connected to Redis')
})

redisClient.on('error', (err) => {
  console.error('❌ Redis error:', err)
})

// Connect Redis
redisClient.connect().catch((err) => {
  console.error('Failed to connect to Redis:', err)
  process.exit(1)
})

// Initialize DocumentManager with Redis
const docManager = DocumentManager.getInstance()
docManager.setRedisClient(redisClient)

// Setup Socket.io event handlers
setupSocketHandlers(io, docManager, redisClient)

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err)
  res.status(500).json({ error: 'Internal server error' })
})

const PORT = process.env.PORT || 3001

httpServer.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║  🚀 Collaborative Editing Server Running                 ║
╠═══════════════════════════════════════════════════════════╣
║  Server: http://localhost:${PORT}                              ║
║  WebSocket: ws://localhost:${PORT}                              ║
║  Health Check: http://localhost:${PORT}/health              ║
╚═══════════════════════════════════════════════════════════╝
  `)
})

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully...')
  httpServer.close(() => {
    console.log('Server closed')
    process.exit(0)
  })
  await redisClient.quit()
})

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully...')
  httpServer.close(() => {
    console.log('Server closed')
    process.exit(0)
  })
  await redisClient.quit()
})

export { io, docManager }
