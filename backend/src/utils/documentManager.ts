import * as Y from 'yjs'
import { RedisClientType } from 'redis'

interface User {
  id: string
  name: string
  color: string
  cursor: { line: number; column: number }
}

interface Document {
  id: string
  ydoc: Y.Doc
  ytext: Y.Text
  users: Map<string, User>
  createdAt: Date
  lastModified: Date
}

export class DocumentManager {
  private static instance: DocumentManager
  private documents: Map<string, Document> = new Map()
  private redisClient: RedisClientType | null = null
  private userColors: string[] = [
    '#FF6B6B',
    '#4ECDC4',
    '#45B7D1',
    '#FFA07A',
    '#98D8C8',
    '#F7DC6F',
    '#BB8FCE',
    '#85C1E2',
  ]
  private colorIndex: number = 0

  private constructor() {}

  static getInstance(): DocumentManager {
    if (!DocumentManager.instance) {
      DocumentManager.instance = new DocumentManager()
    }
    return DocumentManager.instance
  }

  setRedisClient(client: RedisClientType): void {
    this.redisClient = client
  }

  getOrCreateDocument(id: string): Document {
    if (this.documents.has(id)) {
      return this.documents.get(id)!
    }

    const ydoc = new Y.Doc()
    const ytext = ydoc.getText('shared-text')

    const doc: Document = {
      id,
      ydoc,
      ytext,
      users: new Map(),
      createdAt: new Date(),
      lastModified: new Date(),
    }

    this.documents.set(id, doc)
    this.cacheDocumentToRedis(doc)

    return doc
  }

  getDocument(id: string): Document | null {
    return this.documents.get(id) || null
  }

  addUserToDocument(docId: string, userId: string, userName: string): User {
    const doc = this.getOrCreateDocument(docId)
    const color = this.userColors[this.colorIndex % this.userColors.length]
    this.colorIndex++

    const user: User = {
      id: userId,
      name: userName,
      color,
      cursor: { line: 0, column: 0 },
    }

    doc.users.set(userId, user)
    return user
  }

  removeUserFromDocument(docId: string, userId: string): void {
    const doc = this.getDocument(docId)
    if (doc) {
      doc.users.delete(userId)
    }
  }

  updateUserCursor(docId: string, userId: string, cursor: { line: number; column: number }): void {
    const doc = this.getDocument(docId)
    if (doc) {
      const user = doc.users.get(userId)
      if (user) {
        user.cursor = cursor
      }
    }
  }

  getDocumentState(docId: string): Uint8Array {
    const doc = this.getOrCreateDocument(docId)
    return Y.encodeStateAsUpdate(doc.ydoc)
  }

  applyUpdate(docId: string, update: Uint8Array): void {
    const doc = this.getOrCreateDocument(docId)
    Y.applyUpdate(doc.ydoc, update)
    doc.lastModified = new Date()

    // Cache to Redis
    this.cacheDocumentToRedis(doc)
  }

  private async cacheDocumentToRedis(doc: Document): Promise<void> {
    if (!this.redisClient) return

    try {
      const state = Y.encodeStateAsUpdate(doc.ydoc)
      const cacheData = {
        id: doc.id,
        state: Array.from(state),
        users: Array.from(doc.users.values()),
        lastModified: doc.lastModified.toISOString(),
      }

      await this.redisClient.set(
        `doc:${doc.id}`,
        JSON.stringify(cacheData),
        { EX: 86400 } // 24 hours TTL
      )
    } catch (error) {
      console.error('Error caching document to Redis:', error)
    }
  }

  async loadDocumentFromRedis(docId: string): Promise<void> {
    if (!this.redisClient) return

    try {
      const cachedData = await this.redisClient.get(`doc:${docId}`)
      if (cachedData) {
        const data = JSON.parse(cachedData)
        const doc = this.getOrCreateDocument(docId)
        Y.applyUpdate(doc.ydoc, new Uint8Array(data.state))
      }
    } catch (error) {
      console.error('Error loading document from Redis:', error)
    }
  }

  getDocumentStats(docId: string) {
    const doc = this.getDocument(docId)
    if (!doc) return null

    return {
      id: docId,
      userCount: doc.users.size,
      contentLength: doc.ytext.toString().length,
      createdAt: doc.createdAt,
      lastModified: doc.lastModified,
      users: Array.from(doc.users.values()).map((u) => ({
        id: u.id,
        name: u.name,
        color: u.color,
        cursor: u.cursor,
      })),
    }
  }
}
