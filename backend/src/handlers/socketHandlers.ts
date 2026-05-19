import { Server as SocketIOServer, Socket } from 'socket.io'
import * as Y from 'yjs'
import { RedisClientType } from 'redis'
import { DocumentManager } from '../utils/documentManager'

export function setupSocketHandlers(
  io: SocketIOServer,
  docManager: DocumentManager,
  redisClient: RedisClientType
) {
  io.on('connection', (socket: Socket) => {
    console.log(`👤 New connection: ${socket.id}`)

    socket.on('join-document', async (data: { documentId: string; userId: string; userName: string }) => {
      const { documentId, userId, userName } = data

      try {
        // Load document from cache if needed
        await docManager.loadDocumentFromRedis(documentId)

        // Get or create document
        const doc = docManager.getOrCreateDocument(documentId)
        const user = docManager.addUserToDocument(documentId, userId, userName)

        // Join Socket.io room
        socket.join(`doc:${documentId}`)

        // Get initial state
        const state = docManager.getDocumentState(documentId)

        // Send sync step 1 (initial state)
        socket.emit('sync-step1', Array.from(state))

        // Broadcast user joined
        io.to(`doc:${documentId}`).emit('user-joined', user)

        // Send current users to new client
        const users = Array.from(doc.users.values())
        socket.emit('users', users)

        console.log(`✅ User ${userId} joined document ${documentId}`)
      } catch (error) {
        console.error('Error joining document:', error)
        socket.emit('error', 'Failed to join document')
      }
    })

    socket.on('sync-step0', (data: { documentId: string }) => {
      const { documentId } = data

      try {
        const state = docManager.getDocumentState(documentId)
        socket.emit('sync-step1', Array.from(state))
      } catch (error) {
        console.error('Error in sync-step0:', error)
      }
    })

    socket.on('update', (data: any) => {
      // Extract documentId from socket rooms
      const rooms = Array.from(socket.rooms)
      const docRoom = rooms.find((room) => room.startsWith('doc:'))

      if (!docRoom) return

      const documentId = docRoom.replace('doc:', '')

      try {
        const update = new Uint8Array(data)
        docManager.applyUpdate(documentId, update)

        // Broadcast update to all users in the document (except sender)
        socket.to(`doc:${documentId}`).emit('doc-update', Array.from(update))

        // Cache the update to Redis
        cacheUpdateToRedis(redisClient, documentId, data)
      } catch (error) {
        console.error('Error processing update:', error)
      }
    })

    socket.on('cursor-move', (data: { userId: string; cursor: { line: number; column: number } }) => {
      const { userId, cursor } = data
      const rooms = Array.from(socket.rooms)
      const docRoom = rooms.find((room) => room.startsWith('doc:'))

      if (!docRoom) return

      const documentId = docRoom.replace('doc:', '')

      try {
        docManager.updateUserCursor(documentId, userId, cursor)
        socket.to(`doc:${documentId}`).emit('cursor-update', { userId, cursor })
      } catch (error) {
        console.error('Error updating cursor:', error)
      }
    })

    socket.on('get-stats', () => {
      const rooms = Array.from(socket.rooms)
      const docRoom = rooms.find((room) => room.startsWith('doc:'))

      if (!docRoom) return

      const documentId = docRoom.replace('doc:', '')
      const stats = docManager.getDocumentStats(documentId)

      socket.emit('stats', stats)
    })

    socket.on('leave-document', () => {
      const rooms = Array.from(socket.rooms)
      const docRoom = rooms.find((room) => room.startsWith('doc:'))

      if (!docRoom) return

      const documentId = docRoom.replace('doc:', '')
      const userId = socket.handshake.query.userId as string

      if (userId) {
        docManager.removeUserFromDocument(documentId, userId)
        io.to(`doc:${documentId}`).emit('user-left', userId)
      }

      socket.leave(`doc:${documentId}`)
      console.log(`👋 User left document ${documentId}`)
    })

    socket.on('disconnect', () => {
      console.log(`👤 Disconnected: ${socket.id}`)

      // Remove user from all documents
      const rooms = Array.from(socket.rooms).filter((room) => room.startsWith('doc:'))
      rooms.forEach((docRoom) => {
        const documentId = docRoom.replace('doc:', '')
        const userId = socket.handshake.query.userId as string

        if (userId) {
          docManager.removeUserFromDocument(documentId, userId)
          io.to(docRoom).emit('user-left', userId)
        }
      })
    })

    socket.on('error', (error) => {
      console.error(`Socket error from ${socket.id}:`, error)
    })
  })
}

async function cacheUpdateToRedis(redisClient: RedisClientType, documentId: string, update: any) {
  try {
    await redisClient.lpush(`doc:updates:${documentId}`, JSON.stringify(update))
    await redisClient.expire(`doc:updates:${documentId}`, 86400) // 24 hours TTL
  } catch (error) {
    console.error('Error caching update to Redis:', error)
  }
}
